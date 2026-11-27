# Feature Specification: UI 录制状态职责归位

**Feature Branch**: `feature/refactor-085-ui-status`
**Baseline**: `9b1d0ef69d68250365961fc86c36302d24024178`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## 背景

`UiRecorderMode`/`UiRecorderStatus` 两个公开类型、7 个原子状态、`set_ui_recorder_state`、`record_ui_event_flush` 与 `ui_recorder_status_snapshot` 占据 `ui_recorder.rs` 开头 131 行；它们共同定义 `/health` 的一次性状态读取与批量写入后的累计计数。状态转换、模式派生与热循环、worker、触发判定共处一个 1574 行文件，维护者改状态字段或模式派生时必须穿过录制实现。1 项状态测试也留在通用 `tests` 模块。

## 用户场景

维护者调整 `/health` 状态字段、模式派生（off/reduced/full）或事件累计语义时，可以在私有 `ui_recorder/status.rs` 找到唯一的类型、原子、写入函数与读取快照；`ui_recorder.rs` 保留配置接线、热循环、状态/worker、触发判定、滚动 burst、tree walker 与其余测试。外部经 `crate::ui_recorder::*` 读取状态的路径不变，`flush.rs` 的累计入口不变。

## 功能需求

- **FR-001**：把 `ui_recorder.rs` 第 49-179 行（`UiRecorderMode` 与 `UiRecorderStatus` 文档/定义、7 个原子、`set_ui_recorder_state`、`record_ui_event_flush`、`ui_recorder_status_snapshot` 及全部原有注释，131 行含行尾空行）原文迁入新建私有 `ui_recorder/status.rs`。
- **FR-002**：把父 `tests` 模块 1390-1446 行的 `ui_recorder_status_reflects_state_and_flush`（57 行含尾空行）原文迁入子模块自己的 `#[cfg(test)] mod tests`；父 `tests` 保留其余 9 项。
- **FR-003**：父文件只新增 `mod status;`、`pub use status::{ui_recorder_status_snapshot, UiRecorderMode, UiRecorderStatus};` 与私有 `use status::{clear_running_flags, record_ui_event_flush, set_ui_recorder_state};`；`record_ui_event_flush` 经父私有绑定继续满足 `flush.rs` 的 `use super::record_ui_event_flush;`，`flush.rs` 字节不变。父 import 移除 `AtomicU64`。子模块原子保持私有，3 个函数为 `pub(super)`，零 `pub(crate)`、零新增顶层 `pub`。
- **FR-004**：父热循环收尾原 3 行原子清零改为一次 `status::clear_running_flags()`；helper 只清零 `UI_RECORDER_RUNNING`/`UI_RECORDER_INPUT_TAP`/`UI_RECORDER_APP_EVENTS`，保留 `CONFIGURED`/`CLIPBOARD` 与累计计数/时间戳。
- **FR-005**：迁移前后 `ui_recorder::` 过滤集合均为 65 项、65 passed、0 ignored、0 failed。迁移前父 45（15 + 20 + 10）+ `config::tests` 4 + `tree_walker::tests` 3 + scroll 13；迁移后父 44（15 + 20 + 9）+ `status::tests` 1 + `config::tests` 4 + `tree_walker::tests` 3 + scroll 13。1 项测试只增加 `status::` 路径前缀，短名、断言与顺序逐字不变。
- **FR-006**：不改变模式派生、`last_event_at` 0/非 0 语义、累计计数、原子 ordering、字段顺序与 serde/oasgen derive；不改外部 caller、依赖、feature 或 TS 绑定。
- **FR-007**：用可复算 runner 冻结完整父/子正文、迁移前后 65 项全名映射与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志；runner 拒绝在非本 worktree 根写入。
- **FR-008**：不启动 App/engine、不产生真实 UI 事件/数据库写入；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后测试命令均为 65 项声明、65 passed、0 ignored、0 failed；迁移后名单恰为 64 项同名 + 1 项 `ui_recorder::tests::ui_recorder_status_reflects_state_and_flush` → `ui_recorder::status::tests::...`。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销接线、import 收缩与收尾 helper 调用并装回两段原文可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 1574 行降到 1388 行；子模块 207 行，只含文件头、中文模块文档、必要 import、迁移原文（含 1 个 `pub(super)` helper）与 1 项测试；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C187 顶层状态不提升，039 不关闭。

## 边界

- 不迁移 worker/`UiRecorderHandle`、热循环主体、配置、触发判定、滚动 burst、tree walker 或其余测试；不改 `start_ui_recording` 除收尾 3→1 行外的字节、`flush.rs`、`recording_coverage.rs`、`routes/health.rs`、`vision_manager/watchdog.rs`。
- 不覆盖真实 engine/App、真实采集权限/事件、Windows/Linux、性能/RSS。