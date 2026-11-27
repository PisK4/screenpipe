# Implementation Plan: UI 录制配置职责归位

**Feature**: `specs/084-ui-config/spec.md`
**Branch**: `feature/refactor-084-ui-config`
**Baseline**: `f8f9d8e3f6e720cf69f01c163a27c9193f52e099`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-084-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（1778 行，blob `7e4241bda40d9f28bd91c8590b197a03dd55eec9`）；子新增 `crates/screenpipe-engine/src/ui_recorder/config.rs`。
- 固定外部 caller：`recording_config.rs`、`cli/mod.rs`、`lib.rs` 对 `crate::ui_recorder::UiRecorderConfig` 的路径与构造不改。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文、4 项测试与必要接线/import 收缩，不新增抽象、测试或 getter，不改语义。
- 录制写入与本地数据：所有持久化/隐私开关默认值与映射逐字保留；不触碰采集、DB 写入、单 writer、授权或暂停/过滤。
- 公共接口：`UiRecorderConfig` 经父 `pub use` 保持路径；子模块私有，零新增公共名、零 `pub(super)`/`pub(crate)`。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；字段文档与日志文案逐字保留。

无违反项。

## Phase 0 — 调查结论

1. 配置区为 46-198 行（153 行含末尾空行）：29 字段 struct、`Default`（采集默认、Linux 滚动例外、批量 100/1000ms、tree walker 默认开、线程优先级 `BelowNormal`、150ms 输入暂停）与 `to_ui_config()`（剪贴板检测/持久化分离、`capture_window_focus` 强制 true、过滤缓存刷新）。
2. 依赖只有 `screenpipe_a11y::{ExtractionThreadPriority, UiCaptureConfig}` 与 `std::sync::Arc`；`DomainRule`/`UrlRule`/`WindowPattern` 与配置区无关，仍由父热循环使用。
3. 4 项配置测试连续位于父 `tests` 开头（1508-1560）：`window_focus_capture_is_always_enabled`、`tree_walks_disabled_by_default_through_to_ui_config`、`clipboard_trigger_detection_does_not_require_clipboard_storage`、`to_ui_config_refreshes_filter_caches`；其余 10 项不引用配置。
4. 外部 caller：`lib.rs` 重导出、`recording_config.rs` 与 `cli/mod.rs` 的 `to_ui_recorder_config` 构造 struct literal；字段与 `Default` 保持 pub 即可，无需改 caller。
5. 测试集合：迁移前 65 = 父 52（15 event_batch + 20 trigger + 17 tests）+ scroll 13；迁移后 65 = 父 45（15 + 20 + 10）+ config 4 + tree_walker 3 + scroll 13；4 项 moved 只加模块前缀，0 ignored。
6. 父生产不再使用 `ExtractionThreadPriority`/`UiCaptureConfig`；迁移后必须收缩 `screenpipe_a11y` import。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删配置区与 4 项测试；新增 `mod config;` + `pub use`；收缩 a11y import | 状态/worker、热循环、触发判定、滚动 burst、tree walker 接线、其余 45 项测试 |
| `crates/screenpipe-engine/src/ui_recorder/config.rs` | 新增 | 29 字段配置、默认值、`to_ui_config()` 与 4 项单元测试 |

### 接口

- 子模块私有；`UiRecorderConfig` 保持 `pub`，`Default` 与 `to_ui_config` 可见性不变；零 `pub(super)`/`pub(crate)`。
- 父接线（在 `use crate::frame_linker_actor::...` 后、`mod scroll_burst;` 前）：
  ```rust
  mod config;
  pub use config::UiRecorderConfig;
  ```
- 子 imports：`use screenpipe_a11y::{ExtractionThreadPriority, UiCaptureConfig};`、`use std::sync::Arc;`。
- 子文件 = 文件头 + 中文模块文档 + import + 配置原文 46-198 + `#[cfg(test)] mod tests`（`use super::*;` + 原文 1508-1561）。

### 测试合同

- 迁移前：`ui_recorder::tests::{17 名}`，开头 4 项为 moved；0 ignored。
- 迁移后：父 `ui_recorder::tests::{10 名}` + 子 `ui_recorder::config::tests::{同 4 名}` + `tree_walker::tests` 3 + scroll 13；0 ignored。
- 前后均 65 项声明、65 passed、0 failed；`names.json` 冻结 4 条 before/after 映射与 61 项同名，名单排序后写入。

### 迁移机制

runner 从基线机械构造（不改测试正文）：

1. 父 = 基线删 `[配置区)` 与 `[moved 测试 + 尾空行)`；`screenpipe_a11y` import 收缩；插入 `mod config;` + `pub use`。
2. 子 = 文件头 + 中文模块文档 + 两条 import + 配置原文 + `#[cfg(test)] mod tests { use super::*; }` 包裹的测试原文（去掉最后一个空行）。
3. 可逆性：撤销接线、恢复 import、装回配置区与 tests 原文，应逐字节回到基线；子生产/测试必须逐字节等于基线切片。runner 在 `verify_baseline`/`verify_manifest` 断言 worktree 根与当前分支。
4. 伪造输出拒绝覆盖：空跑、错名、乱序、重复、缺行、伪 passed/ignored、4 条迁移映射漂移。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 前后名单映射、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log before`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明、4 项新前缀）→ `audit-log after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未验证真实采集权限、滚动/键盘/剪贴板行为或原生线程优先级；默认值与映射只由既有 4 项测试与编译保证。
- 未覆盖 Windows/Linux 的默认差异运行、真实 a11y 提取、性能/RSS。
- 配置字段是对外公开 struct；本片只迁文件与测试，不改字段/默认值，但后续增删字段仍需同步 external caller 与 TS/CLI 文档。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。