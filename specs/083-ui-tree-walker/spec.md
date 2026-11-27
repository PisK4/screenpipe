# Feature Specification: UI tree walker 指标职责归位

**Feature Branch**: `feature/refactor-083-ui-tree-walker`
**Baseline**: `18d125954b0c7969acaaad0840c60732fd426334`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## 背景

无障碍树遍历（tree walker）的公开快照类型、结果枚举、累计器、全局静态与读写入口集中在 `ui_recorder.rs` 中段的 201 行生产区。它们服务三个互不相关的使用面：父 crate 的采集循环与 `/health` 路由通过父模块公共路径读取，累计器自身的 3 项单元测试却留在父 `tests` 模块里，直接访问私有字段。维护者要同时看懂录制热循环与指标累计逻辑才能修改其中一部分。

## 用户场景

维护者排查 `ax_*` 计数器为何增长、`/health` 的 accessibility 快照为何为空、tree walk 超时/饱和如何归类时，可以在私有 `ui_recorder/tree_walker.rs` 找到唯一的快照类型、累计器与两个公共入口；3 项累计器单元测试与累计器同处一个模块。`ui_recorder.rs` 保留配置、热循环、状态/worker、触发判定、滚动 burst 与其余测试。

## 功能需求

- **FR-001**：把 `ui_recorder.rs` 第 196-396 行（`TreeWalkerSnapshot`、`TreeWalkOutcome`、`TreeWalkerAccumulator`、`TREE_WALKER_METRICS`、`record_tree_walk`、`tree_walker_snapshot` 及全部原有注释，201 行含行尾空行）原文迁入新建私有 `ui_recorder/tree_walker.rs`。
- **FR-002**：把父 `tests` 模块尾部 1976-2114 行（空行 + `apply` 助手 + 3 项 `tree_walker_accumulator_*` 测试，138 行）原文迁入子模块自己的 `#[cfg(test)] mod tests`；父 `tests` 模块保留其余 14 项。
- **FR-003**：子模块内 `TreeWalkerSnapshot`、`TreeWalkOutcome` 与两个函数保持 `pub`，累计器、静态与字段保持私有；父文件只新增 `mod tree_walker;` 与一条 `pub use tree_walker::{record_tree_walk, tree_walker_snapshot, TreeWalkOutcome, TreeWalkerSnapshot};`，保持 `crate::ui_recorder::{...}` 公共路径不变。零新增公共名、零 `pub(super)`/`pub(crate)`、零抽象与 wrapper。
- **FR-004**：迁移前后 `ui_recorder::` 过滤集合均为 65 项、65 passed、0 ignored、0 failed。迁移前父 52（`event_batch_tests` 15、`capture_trigger_kind_tests` 20、`tests` 17）+ `scroll_burst_tests` 13；迁移后父 49（`tests` 14）+ `tree_walker::tests` 3 + `scroll_burst_tests` 13。3 项测试只增加 `tree_walker::` 路径前缀，短名、断言、顺序与 `apply` 助手逐字不变。
- **FR-005**：不改变累计规则、整数平均、截断率、超时/饱和归类、全局静态 Mutex 语义与空快照默认值；不改 `event_driven_capture.rs`、`routes/health.rs`、依赖、feature、TS 绑定或任何调用方字节。
- **FR-006**：用可复算 runner 冻结完整父/子正文、迁移前后 65 项全名映射与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志；runner 拒绝在非本 worktree 根写入。
- **FR-007**：不启动 App/engine、不产生真实 UI 事件/数据库写入；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后测试命令均为 65 项声明、65 passed、0 ignored、0 failed；迁移前名单 65 项，迁移后名单 65 项，且恰为 62 项同名 + 3 项 `ui_recorder::tests::X` → `ui_recorder::tree_walker::tests::X`。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销接线并装回两段原文可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 2115 行降到 1778 行；子模块 350 行，只含文件头、中文模块文档、迁移原文与迁移测试；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C187 顶层状态不提升，039 不关闭。

## 边界

- 不迁移配置、热循环、状态/worker、触发判定、滚动 burst 或其余测试；不改 `apply` 助手与 `record_tree_walk` 的重复实现关系（本片只做原文移动，不合并）。
- 不覆盖真实 engine/App、真实 AX 树遍历、真实 `/health` HTTP、权限/显示/睡眠、Windows/Linux、性能/RSS。