# Feature Specification: UI 录制 worker 职责归位

**Feature Branch**: `feature/refactor-086-ui-worker`
**Baseline**: `fa6b8fe406a6a6f87d1a0d52933e43834fd8e487`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## 背景

`UiRecorderHandle` 的停止标志/任务句柄、5 个方法、`spawn_ui_recorder_worker` 的阻塞线程与取消守卫，以及 9 项 worker/句柄生命周期测试留在 `ui_recorder.rs`；它们与录制热循环共用文件，维护者改停止语义或取消安全时必须穿过 1155 行热循环。生产块被 `ui_event_is_ignored` 过滤 helper 分成两段。

## 用户场景

维护者调整停止标志传播、`join` 顺序、阻塞 worker 的取消安全或测试时，可以在私有 `ui_recorder/worker.rs` 找到唯一句柄与 worker 启动实现；`ui_recorder.rs` 保留过滤 helper 与录制热循环。外部 `capture_session.rs`/`lib.rs` 经 `crate::ui_recorder::UiRecorderHandle` 使用句柄的路径不变。

## 功能需求

- **FR-001**：把 `ui_recorder.rs` 第 53-59 行（`UiRecorderHandle` 文档/struct，7 行含行尾空行）与 76-140 行（`impl UiRecorderHandle` 5 方法、`spawn_ui_recorder_worker` 与注释，65 行含行尾空行）原文迁入新建私有 `ui_recorder/worker.rs`。
- **FR-002**：把父 `#[cfg(test)] mod tests`（1225-1388 行，164 行含前导空行）整体迁入子模块自己的 `#[cfg(test)] mod tests`；9 项测试正文、断言与顺序逐字不变，父文件不再保留空 `tests` 模块。
- **FR-003**：父文件只新增 `mod worker;`、`pub use worker::UiRecorderHandle;` 与私有 `use worker::spawn_ui_recorder_worker;`；子模块内 3 个字段与 `spawn_ui_recorder_worker` 为 `pub(super)` 以保持父构造/调用，零 `pub(crate)`、零新增顶层 `pub`。
- **FR-004**：迁移前后 `ui_recorder::` 过滤集合均为 65 项、65 passed、0 ignored、0 failed。迁移前父 44（15 + 20 + 9）+ config 4 + status 1 + tree walker 3 + scroll 13；迁移后父 35（15 + 20）+ `worker::tests` 9 + config 4 + status 1 + tree walker 3 + scroll 13。9 项测试只增加 `worker::` 路径前缀。
- **FR-005**：不改变停止标志 `SeqCst`/`Relaxed` ordering、`join` 先 task 后 tree walker 的顺序、`StopOnDrop` 取消守卫、`spawn_blocking` + runtime `block_on` 结构、错误日志文案或 `new_for_test` 行为；不改外部 caller、依赖、feature 或 TS 绑定。
- **FR-006**：用可复算 runner 冻结完整父/子正文、迁移前后 65 项全名映射与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志；runner 拒绝在非本 worktree 根写入。
- **FR-007**：不启动 App/engine、不产生真实 UI 事件/数据库写入；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后测试命令均为 65 项声明、65 passed、0 ignored、0 failed；迁移后名单恰为 56 项同名 + 9 项 `ui_recorder::tests::X` → `ui_recorder::worker::tests::X`。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销接线/可见性调整并装回两段生产与 tests 模块可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 1388 行降到 1155 行；子模块 245 行，只含文件头、中文模块文档、必要 import、迁移生产与 9 项测试；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C187 顶层状态不提升，039 不关闭。

## 边界

- 不迁移 `ui_event_is_ignored`、`start_ui_recording` 热循环、`should_record_input_event`、`capture_trigger_kind` 包装或 `event_batch_tests`/`capture_trigger_kind_tests`；不改 `capture_session.rs`、`flush.rs`、`status.rs`、`config.rs` 等固定文件。
- 不覆盖真实 engine/App、真实采集权限/事件、Windows/Linux、性能/RSS。