# Feature Specification: UI 录制配置职责归位

**Feature Branch**: `feature/refactor-084-ui-config`
**Baseline**: `f8f9d8e3f6e720cf69f01c163a27c9193f52e099`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## 背景

`UiRecorderConfig` 的 29 个公开字段、`Default` 实现与 `to_ui_config()` 转换占据 `ui_recorder.rs` 开头 153 行；它定义采集开关、隐私持久化开关、批量参数与 a11y 提取线程策略。字段默认值与转换逻辑与录制热循环、状态、worker 共处一个 1778 行文件，维护者改配置默认值时必须穿过运行时实现。4 项配置单元测试也留在通用 `tests` 模块。

## 用户场景

维护者调整录制默认值（如滚动 burst、键盘/剪贴板持久化、输入延迟优先）或新增配置字段时，可以在私有 `ui_recorder/config.rs` 找到唯一的字段清单、默认值与 `UiCaptureConfig` 映射；`ui_recorder.rs` 保留热循环、状态/worker、触发判定、滚动 burst、tree walker 接线与其余测试。外部构造 `UiRecorderConfig` 的 caller 路径不变。

## 功能需求

- **FR-001**：把 `ui_recorder.rs` 第 46-198 行（`UiRecorderConfig` 文档/struct、`Default` impl、`to_ui_config()` 及全部原有注释，153 行含行尾空行）原文迁入新建私有 `ui_recorder/config.rs`。
- **FR-002**：把父 `tests` 模块开头 1508-1561 行（4 项配置测试与空行，54 行）原文迁入子模块自己的 `#[cfg(test)] mod tests`；父 `tests` 保留其余 10 项。
- **FR-003**：父文件只新增 `mod config;` 与 `pub use config::UiRecorderConfig;`，保持 `crate::ui_recorder::UiRecorderConfig` 与 `lib.rs` 重导出路径；父 import 从 `screenpipe_a11y::{ExtractionThreadPriority, UiCaptureConfig, UiRecorder}` 收缩为 `screenpipe_a11y::UiRecorder`。子模块零 `pub(super)`/`pub(crate)`、零新增公共名、零抽象。
- **FR-004**：迁移前后 `ui_recorder::` 过滤集合均为 65 项、65 passed、0 ignored、0 failed。迁移前父 52（15 + 20 + 17）+ scroll 13；迁移后父 45（15 + 20 + 10）+ `config::tests` 4 + `tree_walker::tests` 3 + scroll 13。4 项测试只增加 `config::` 路径前缀，短名、断言与顺序逐字不变。
- **FR-005**：不改变任何字段默认值、`capture_window_focus=true` 强制、剪贴板持久化/检测分离、批量参数、线程优先级策略、过滤缓存刷新与 `UiCaptureConfig` 映射；不改外部 caller、依赖、feature 或 TS 绑定。
- **FR-006**：用可复算 runner 冻结完整父/子正文、迁移前后 65 项全名映射与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志；runner 拒绝在非本 worktree 根写入。
- **FR-007**：不启动 App/engine、不产生真实 UI 事件/数据库写入；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后测试命令均为 65 项声明、65 passed、0 ignored、0 failed；迁移后名单恰为 61 项同名 + 4 项 `ui_recorder::tests::X` → `ui_recorder::config::tests::X`。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销接线与 import 收缩并装回两段原文可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 1778 行降到 1574 行；子模块 220 行，只含文件头、中文模块文档、必要 import、迁移原文与 4 项测试；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C187 顶层状态不提升，039 不关闭。

## 边界

- 不迁移状态/worker、热循环、触发判定、滚动 burst、tree walker 或其余测试；不改 `start_ui_recording`、`recording_config.rs`、`cli/mod.rs`、`lib.rs` 的字节。
- 不覆盖真实 engine/App、真实采集权限/事件、Windows/Linux、性能/RSS。