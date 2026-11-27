# 082 调查：C187 批量写入生产簇

基线 `8b3156a5d098367d897e9fa8bceb6a5e24437694`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（2201 行，blob `fa9359df2cee796f2bf31d37d2cecabb802f68e0`）。只读调查，不修改产品。

## 候选切分

一段连续生产代码：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A | 1016-1103 | `flush_batch` 函数全文（含成功/失败分支与内部注释）、行尾空行 | `async fn flush_batch(` / `#[cfg(test)]\nfn capture_trigger_kind(` |

前接 `should_record_input_event`，后接父 `#[cfg(test)]` 触发判定包装与测试模块。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| `flush_batch` | `DatabaseManager`、`EventBatch`、`LinkerSender`/`LinkerMessage`/`EventPersisted`、`record_ui_event_flush`、`tracing` | 父热循环 883/898/967；`event_batch_tests` 的失败保留/成功清批 2 项测试 |
| `record_ui_event_flush` | 父原子计数 static | 子模块 1 处；父 `tests` 2 项测试；父 `ui_recorder_status_snapshot` 读同一组 static |

`flush_batch` 直接读写 `EventBatch` 的 `is_empty`/`clear`/`events`/`correlation_ids`（081 已提升为 `pub(super)`）。迁移后父不再以代码使用 `EventPersisted`（仅注释）与 `LinkerMessage`（仅 flush 使用），需删除/收缩对应 import；`LinkerSender` 仍被 `start_ui_recording` 与热循环使用。

## 跨文件引用

`git grep -l -E "flush_batch|record_ui_event_flush"` 对 `*.rs` 只命中 `ui_recorder.rs` 与两个既有私有子模块的注释；无外部代码依赖。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 项数 |
|---|---|
| `ui_recorder::event_batch_tests` | 15（含 flush 失败保留/成功清批 2 项） |
| `ui_recorder::capture_trigger_kind_tests` | 20 |
| `ui_recorder::tests` | 17（含 `record_ui_event_flush` 2 项） |
| `ui_recorder::scroll_burst::scroll_burst_tests`（本片不改） | 13 |
| 合计 | 65；0 ignored |

测试全部留在原位，迁移前后全名与结果必须完全一致。

## 可见性、导入与文档结论

- 子模块私有；2 处 `pub(super)`：`flush_batch` 与父 `record_ui_event_flush`。
- 子 imports：`std::sync::Arc`、`screenpipe_db::DatabaseManager`、`tracing::{debug, error, warn}`、`super::event_batch::EventBatch`、`super::record_ui_event_flush`、`crate::frame_linker::EventPersisted`、`crate::frame_linker_actor::{LinkerMessage, LinkerSender}`。
- 父接线：`mod flush;` + `use flush::flush_batch;`，插在 `event_batch` use 后；父删除 `EventPersisted` import，`LinkerMessage` 从组合 import 移除。
- 不改文档文字，不新增/删除注释。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证 import/可见性目标可编译且 65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未产生真实 DB 停摆/linker 压力或真实 UI 事件。