# Implementation Plan: UI 录制状态职责归位

**Feature**: `specs/085-ui-status/spec.md`
**Branch**: `feature/refactor-085-ui-status`
**Baseline**: `9b1d0ef69d68250365961fc86c36302d24024178`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-085-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（1574 行，blob `3cfcf3b59b3b041563a25177f62809a6604f0872`）；子新增 `crates/screenpipe-engine/src/ui_recorder/status.rs`。
- 固定外部 caller：`recording_coverage.rs`、`routes/health.rs`、`vision_manager/watchdog.rs` 与 `flush.rs` 不改；`flush.rs` 的 `use super::record_ui_event_flush;` 依赖父私有导入绑定。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：移动状态原文与 1 项测试；父收尾 3 行原语清零改为调用同一 helper；不新增抽象、测试或 getter，不改语义。
- 录制写入与本地数据：状态原子、累计计数、时间戳与 `/health` 读取逐字保留；不触碰采集、DB 写入、单 writer、授权或暂停/过滤。
- 公共接口：`UiRecorderMode`/`UiRecorderStatus`/`ui_recorder_status_snapshot` 经父 `pub use` 保持路径；子原子私有，仅 3 个 `pub(super)` 函数，零 `pub(crate)`。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；字段文档与日志文案逐字保留。

无违反项。

## Phase 0 — 调查结论

1. 状态区为 49-179 行（131 行含末尾空行）：`UiRecorderMode` 3 变体、`UiRecorderStatus` 8 字段、7 个原子（5 bool + 2 u64）、`set_ui_recorder_state`、`record_ui_event_flush`、`ui_recorder_status_snapshot`。父热循环只在 289/342/387/396 调状态 setter，在 631-633 清零 3 个运行标志。
2. `flush.rs` 仅经父模块绑定使用 `record_ui_event_flush`；把函数迁入子模块并在父保留私有 `use` 即可继续满足 `use super::record_ui_event_flush;`，无需改 `flush.rs`。
3. 外部 caller：`recording_coverage.rs:161`、`routes/health.rs:26/151/1239`、`vision_manager/watchdog.rs:220` 只读 `ui_recorder_status_snapshot` 与 `UiRecorderStatus`；`lib.rs` 不重导出状态类型。父 `pub use` 保持路径。
4. 1 项状态测试 `ui_recorder_status_reflects_state_and_flush` 只使用状态区符号，位于父 `tests` 中部，前后分别是 `test_stop_flag_propagates_to_shared_clone` 与 `recorder_idle_wait_does_not_starve_frame_linker`。
5. 测试集合：迁移前 65 = 父 45（15 event_batch + 20 trigger + 10 tests）+ config 4 + tree_walker 3 + scroll 13；迁移后 65 = 父 44（15 + 20 + 9）+ status 1 + config 4 + tree_walker 3 + scroll 13；0 ignored。
6. 父 import 在迁移后不再使用 `AtomicU64`；`AtomicBool`/`Ordering` 仍用于 handle、worker 与测试。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删状态区与 1 项测试；新增 `mod status;` + `pub use` + 私有 `use`；收尾 3 行改 1 行；移除 `AtomicU64` import | 配置接线、热循环、状态/worker、触发判定、滚动 burst、tree walker 接线、其余 44 项测试 |
| `crates/screenpipe-engine/src/ui_recorder/status.rs` | 新增 | 模式/快照类型、7 个原子、状态 setter、累计入口、收尾 helper、`/health` 快照与 1 项测试 |

### 接口

- 子模块私有；`UiRecorderMode`/`UiRecorderStatus`/`ui_recorder_status_snapshot` 保持 `pub`，父 `pub use` 保持外部路径。
- 子函数可见性：`set_ui_recorder_state`（原私有 → `pub(super)`）、`record_ui_event_flush`（沿用 `pub(super)`）、新增 `clear_running_flags`（`pub(super)`）；7 个原子保持私有。
- 父接线（在 `pub use config::UiRecorderConfig;` 后）：
  ```rust
  mod status;
  pub use status::{ui_recorder_status_snapshot, UiRecorderMode, UiRecorderStatus};
  use status::{clear_running_flags, record_ui_event_flush, set_ui_recorder_state};
  ```
- 收尾 helper：
  ```rust
  /// 会话结束时清除运行标志；configured/clipboard 与累计计数保留。
  pub(super) fn clear_running_flags() {
      UI_RECORDER_RUNNING.store(false, Ordering::Relaxed);
      UI_RECORDER_INPUT_TAP.store(false, Ordering::Relaxed);
      UI_RECORDER_APP_EVENTS.store(false, Ordering::Relaxed);
  }
  ```
  父热循环原三行替换为 `status::clear_running_flags();`。
- 子 imports：`use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};`。
- 子文件 = 文件头 + 中文模块文档 + import + 状态原文（含可见性调整与 helper） + `#[cfg(test)] mod tests`（`use super::*;` + 原文测试）。

### 测试合同

- 迁移前：父 `ui_recorder::tests::{10 名}` + `config::tests` 4 + `tree_walker::tests` 3 + scroll 13；0 ignored。
- 迁移后：父 `ui_recorder::tests::{9 名}` + `status::tests` 1 + `config::tests` 4 + `tree_walker::tests` 3 + scroll 13；0 ignored。
- 前后均 65 项声明、65 passed、0 failed；`names.json` 冻结 1 条 before/after 映射与 64 项同名，名单排序后写入。

### 迁移机制

runner 从基线机械构造（不改测试正文）：

1. 父 = 基线删 `[状态区)` 与 `[状态测试 + 尾空行)`；`AtomicU64` import 收缩；三行收尾改 helper 调用；插入 `mod status;`、`pub use` 与私有 `use`。
2. 子 = 文件头 + 中文模块文档 + import + 状态原文（`set_ui_recorder_state` 提为 `pub(super)`，插入 `clear_running_flags` helper）+ 测试原文（去掉最后一个空行）。
3. 可逆性：撤销接线、恢复 import、把 helper 调用还原为三行、装回两段原文，应逐字节回到基线；子生产/测试必须逐字节等于构造目标。runner 在 `verify_baseline`/`verify_manifest` 断言 worktree 根与当前分支。
4. 伪造输出拒绝覆盖：空跑、错名、乱序、重复、缺行、伪 passed/ignored、1 条迁移映射漂移。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 前后名单映射、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log before`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明、1 项新前缀）→ `audit-log after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未验证真实 `/health` 响应、真实采集权限或原生状态；模式派生与累计语义只由既有 1 项测试与编译保证。
- 未覆盖 Windows/Linux、真实 a11y/输入事件、性能/RSS。
- 状态原子是进程级全局；测试随模块迁移仍在同一测试进程，未改并发假设。
- 父私有 `use` 绑定是 `flush.rs` 的唯一入口；若后续迁 flush 或状态模块，需重新评估私有再绑定与路径假设。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。