# 081 调查：C187 UI 事件批容器生产簇

基线 `33e944e08cb1c9c7ae0d53403736501d6a3e69a0`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（2337 行，blob `682bf92274d1ab7b1ff1b5f1bf6715146935a7e7`）。只读调查，不修改产品。

## 候选切分

两段连续生产代码，各自由唯一锚点确定：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A | 38-162 | `EventBatch` 文档/struct/impl（7 方法）与 5 个合并 helper、行尾空行 | `/// A batched UI event plus an optional correlation id. Events that` / `/// Configuration for UI event capture` |
| B | 1138-1151 | `cap_retained_batch` 文档与函数、行尾空行 | `/// Drop the oldest events so at most `max_retained` remain, returning how many` / `async fn flush_batch(` |

两段之间是保留的热循环、flush、滚动 burst、触发判定与测试模块。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| `EventBatch` + 2 字段 | `InsertUiEvent`、`CorrelationId` | 热循环 884/926/1004/1019/1067/1071/1073/1088；`flush_batch` 1154-1203；测试 15 项直接构造并读两列 |
| `try_merge_click_context` | 5 个合并 helper | 热循环 926；6 项点击合并测试 |
| `cap_retained_batch` | `EventBatch::len/drain_oldest` | 热循环 1057；2 项测试 |
| 5 个合并 helper | 无（纯函数） | 只被 `try_merge_click_context` 使用 |

`flush_batch` 直接借出 `batch.events` slice 并 zip `batch.correlation_ids`；测试直接断言两列长度，故字段需 `pub(super)`。

## 跨文件引用

`git grep -E` 对 `EventBatch|merge_optional|is_click_context_enrichment|click_context_merge_candidate|compatible_text_context|click_enrichment_follows_candidate|cap_retained_batch` 检索 `*.rs`：仅 `ui_recorder.rs`。子模块可重新导入 `screenpipe_db::InsertUiEvent` 与 `crate::frame_linker::CorrelationId`。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 项数 |
|---|---|
| `ui_recorder::event_batch_tests` | 15（含 2 项 `cap_retained_batch`） |
| `ui_recorder::capture_trigger_kind_tests` | 20 |
| `ui_recorder::tests` | 17 |
| `ui_recorder::scroll_burst::scroll_burst_tests`（`scroll_burst.rs`，本片不改） | 13 |
| 合计 | 65；0 ignored |

测试全部留在原位，迁移前后全名与结果必须完全一致。

## 可见性、导入与文档结论

- 子模块私有；11 处 `pub(super)`：`EventBatch`、2 个字段、7 个方法、`cap_retained_batch`；5 个 helper 私有。
- 子 imports：`use screenpipe_db::InsertUiEvent;`、`use crate::frame_linker::CorrelationId;`。
- 父接线：`mod event_batch;` + `use event_batch::{cap_retained_batch, EventBatch};`，插在 `trigger` use 块后。
- 父 import 收缩：迁移后 `CorrelationId` 只被 A 段（子模块）使用，父 `use crate::frame_linker::{CorrelationId, EventPersisted};` 需改为 `use crate::frame_linker::EventPersisted;`，否则产生 unused import。
- 不改文档文字，不新增/删除注释。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证 import/可见性目标可编译且 65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未产生真实 UI 事件/截图或数据库写入。