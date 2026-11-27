# 083 调查：C187 tree walker 生产簇

基线 `18d125954b0c7969acaaad0840c60732fd426334`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（2115 行，blob `a6d7d8481bbf094cabdd6c953718b7664c985b6f`）。只读调查，不修改产品。

## 候选切分

两段连续文本，中间隔着配置、热循环、状态/worker、触发判定与滚动 burst：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A | 196-396 | `TreeWalkerSnapshot` 文档/struct、`TreeWalkOutcome` 文档/enum、`TreeWalkerAccumulator` 文档/struct/impl、`TREE_WALKER_METRICS` 静态、`record_tree_walk`、`tree_walker_snapshot`、行尾空行（201 行） | `/// Point-in-time snapshot of tree walker health metrics` / `/// Coarse-grained UI-recorder state` |
| B | 1977-2114 | `apply` 助手与 3 项 `tree_walker_accumulator_*` 测试（138 行，父 `tests` 模块尾部） | `    /// Apply one outcome to a local accumulator` / 文件末模块 `}` 前 |
| B 前空行 | 1976 | 保留测试 `test_handle_is_send` 与 B 之间的空行，随 B 删除，模块 `}` 直接跟在保留测试后 | — |

A 前接 `UiRecorderConfig::to_ui_config()` 的结束 `}` 与空行；A 后接 `UiRecorderMode` 文档。B 前接 `test_handle_is_send` 的 `}`。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| `TreeWalkerSnapshot`/`TreeWalkOutcome`/两个入口 | `std::sync::{LazyLock, Mutex}`（全限定）、`serde`/`oasgen` derive | `event_driven_capture.rs` 3654-3758（`record_tree_walk` + 6 类 outcome）；`routes/health.rs` 26/147/1231（`tree_walker_snapshot` + 快照字段） |
| `TreeWalkerAccumulator`/`TREE_WALKER_METRICS` | 仅 A 内部 | 无外部代码引用 |
| `apply`/3 项测试 | `TreeWalkerAccumulator`、`TreeWalkOutcome`、`matches!` | 仅 B 内部；刻意不碰全局静态以避免测试并发 |

父生产区无 `use` 依赖（`std::sync` 全限定），子模块无需 import 段。父 `pub use` 是保持 `crate::ui_recorder::{record_tree_walk, tree_walker_snapshot, TreeWalkOutcome, TreeWalkerSnapshot}` 路径的唯一接线。

## 跨文件引用

`git grep -n -E "record_tree_walk|tree_walker_snapshot|TreeWalkerSnapshot|TreeWalkOutcome|TreeWalkerAccumulator|TREE_WALKER_METRICS" -- '*.rs'` 在 `crates/` 命中：`ui_recorder.rs`（本片源）、`event_driven_capture.rs`（2 类入口调用）、`routes/health.rs`（快照入口）、`recording_coverage.rs`（仅注释提及全局模式，不改）。无其他代码依赖，无 TS 绑定或 feature 引用。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 迁移前 | 迁移后 |
|---|---|---|
| `ui_recorder::event_batch_tests` | 15 | 15 |
| `ui_recorder::capture_trigger_kind_tests` | 20 | 20 |
| `ui_recorder::tests` | 17 | 14 |
| `ui_recorder::tree_walker::tests` | — | 3（原名多一层前缀） |
| `ui_recorder::scroll_burst::scroll_burst_tests`（本片不改） | 13 | 13 |
| 合计 | 65；0 ignored | 65；0 ignored |

迁移的 3 项：

- `ui_recorder::tests::tree_walker_accumulator_derives_averages_and_rates` → `ui_recorder::tree_walker::tests::...`
- `ui_recorder::tests::tree_walker_accumulator_distinguishes_worker_failures` → 同上
- `ui_recorder::tests::tree_walker_accumulator_empty_is_all_zero` → 同上

其余 62 项全名不变。测试正文、断言、顺序与 `apply` 助手逐字迁移，不新增/删除/改写。

## 可见性与文档结论

- 子模块私有；内部 4 个 `pub` 名（2 类型 + 2 函数）与基线一致；零 `pub(super)`/`pub(crate)`；父无 getter/wrapper。
- 父接线：`mod tree_walker;` + 单行 `pub use tree_walker::{record_tree_walk, tree_walker_snapshot, TreeWalkOutcome, TreeWalkerSnapshot};`，插在 `use flush::flush_batch;` 后。
- 子文件头沿用既有私有模块格式；模块文档一行中文；生产区与测试正文不改一字。
- 不改文档文字，不新增/删除注释；`apply` 与 `record_tree_walk` 的重复逻辑保留原状。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证父 `pub use` 路径、子模块编译与 65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未产生真实 AX 遍历或 `/health` 响应；未覆盖权限/显示/睡眠、Windows/Linux、性能/RSS。