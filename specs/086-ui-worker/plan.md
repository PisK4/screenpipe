# Implementation Plan: UI 录制 worker 职责归位

**Feature**: `specs/086-ui-worker/spec.md`
**Branch**: `feature/refactor-086-ui-worker`
**Baseline**: `fa6b8fe406a6a6f87d1a0d52933e43834fd8e487`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-086-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（1388 行，blob `47646dc447b34e3998016d43209df876ae32ec9e`）；子新增 `crates/screenpipe-engine/src/ui_recorder/worker.rs`。
- 固定外部 caller：`apps/screenpipe-app-tauri/src-tauri/src/capture_session.rs` 与 `lib.rs` 使用 `UiRecorderHandle` 类型/重导出，不改；父热循环三处 struct literal 只经字段可见性保持。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：移动两段生产原文与整个 `tests` 模块；只调整 3 个字段与 1 个函数的可见性，不新增抽象、测试或 getter，不改语义。
- 录制写入与本地数据：停止标志、取消守卫、阻塞 worker 与 join 顺序逐字保留；不触碰采集、DB 写入、单 writer、授权或暂停/过滤。
- 公共接口：`UiRecorderHandle` 经父 `pub use` 保持路径；子字段与 spawn 为 `pub(super)`，零 `pub(crate)`、零新增顶层 `pub`。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；日志文案逐字保留。

无违反项。

## Phase 0 — 调查结论

1. 句柄 struct 位于 53-59 行（7 行）；`ui_event_is_ignored` 60-74 行留在父；impl 76-111 行与 `spawn_ui_recorder_worker` 113-139 行（连同注释与尾空行 65 行）构成第二段。
2. 父热循环在 163/216/508 三处构造 `UiRecorderHandle` literal，并在 285 调用 `spawn_ui_recorder_worker`；字段改 `pub(super)` 后父可继续构造，spawn 改 `pub(super)` 后父可继续调用。
3. 外部 caller：`capture_session.rs:45` 存 `Option<screenpipe_engine::UiRecorderHandle>`，`lib.rs:121` 重导出；不改。无字段直接访问。
4. 父 `#[cfg(test)] mod tests` 的 9 项测试全部只使用 `UiRecorderHandle`、`spawn_ui_recorder_worker`、`Arc`/`AtomicBool`/`Ordering`/`Duration` 与 tokio 通道；父其余测试模块 `event_batch_tests` 15 项与 `capture_trigger_kind_tests` 20 项不依赖它们。
5. 测试集合：迁移前 65 = 父 44（15 + 20 + 9）+ config 4 + status 1 + tree walker 3 + scroll 13；迁移后 65 = 父 35（15 + 20）+ worker 9 + config 4 + status 1 + tree walker 3 + scroll 13；0 ignored。
6. 父删除 `tests` 模块后不再有 `mod tests {`；`capture_trigger_kind` 包装与两个具名测试模块保留。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删两段生产与整个 tests 模块；新增 `mod worker;` + `pub use` + 私有 `use` | 过滤 helper、录制热循环、其余 35 项测试 |
| `crates/screenpipe-engine/src/ui_recorder/worker.rs` | 新增 | 句柄、5 方法、阻塞 worker 启动与 9 项生命周期测试 |

### 接口

- 子模块私有；`UiRecorderHandle` 保持 `pub`，父 `pub use` 保持外部路径。
- 子可见性：3 个字段与 `spawn_ui_recorder_worker` 为 `pub(super)`；方法保持 `pub`；零 `pub(crate)`。
- 父接线（在 `use status::{...};` 后）：
  ```rust
  mod worker;
  pub use worker::UiRecorderHandle;
  use worker::spawn_ui_recorder_worker;
  ```
- 子 imports：`use std::sync::atomic::{AtomicBool, Ordering};`、`use std::sync::Arc;`、`use std::time::Duration;`、`use tracing::error;`。
- 子文件 = 文件头 + 中文模块文档 + import + struct + impl + spawn + `#[cfg(test)] mod tests`（`use super::*;` + 原 tests 模块正文）。
- 父 tests 模块删除；文件以 `capture_trigger_kind_tests` 的 `}` 与单个换行结束。

### 测试合同

- 迁移前：父 `ui_recorder::tests::{9 名}` + event_batch 15 + trigger 20 + `config::tests` 4 + `status::tests` 1 + `tree_walker::tests` 3 + scroll 13；0 ignored。
- 迁移后：`ui_recorder::worker::tests::{同 9 名}` + 其余 56 项同名；0 ignored。
- 前后均 65 项声明、65 passed、0 failed；`names.json` 冻结 9 条 before/after 映射与 56 项同名。

### 迁移机制

runner 从基线机械构造（不改测试正文）：

1. 父 = 基线删 `[句柄 struct + 空行)`、`[impl + spawn + 空行)` 与 `[前导空行 + 整个 tests 模块)`；插入 `mod worker;`、`pub use` 与私有 `use`。
2. 子 = 文件头 + 中文模块文档 + import + 两段生产（3 字段与 spawn 提为 `pub(super)`）+ tests 模块正文（去掉模块外壳与模块收尾 `}`）。
3. 可逆性：撤销接线与可见性调整、装回两段生产、补回 `\n#[cfg(test)] mod tests` 外壳，应逐字节回到基线；子生产/测试必须逐字节等于构造目标。runner 在 `verify_baseline`/`verify_manifest` 断言 worktree 根与当前分支。
4. 伪造输出拒绝覆盖：空跑、错名、乱序、重复、缺行、伪 passed/ignored、9 条迁移映射漂移。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 前后名单映射、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log before`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明、9 项新前缀）→ `audit-log after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未验证真实 tokio runtime 取消、真实采集线程或 App 持有句柄路径；worker 行为只由既有 9 项测试与编译保证。
- 未覆盖 Windows/Linux、真实 a11y/输入事件、性能/RSS。
- 可见性从私有改为 `pub(super)` 的 3 个字段是父继续构造 literal 的最小改动；若后续把父热循环也迁入子模块，可再评估字段可见性。
- 父 `tests` 模块随 9 项测试整体迁出，父文件不再有通用测试模块；后续新增测试应直接进对应子模块。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。