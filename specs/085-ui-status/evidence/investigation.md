# 085 调查：C187 状态生产簇

基线 `9b1d0ef69d68250365961fc86c36302d24024178`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（1574 行，blob `3cfcf3b59b3b041563a25177f62809a6604f0872`）。只读调查，不修改产品。

## 候选切分

两段连续文本：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A | 49-179 | `UiRecorderMode` 3 变体、`UiRecorderStatus` 8 字段、7 个原子、`set_ui_recorder_state`、`record_ui_event_flush`、`ui_recorder_status_snapshot`、行尾空行（131 行） | `/// Coarse-grained UI-recorder state — the one-field summary the UI cares` / `/// Handle for managing the UI recorder` |
| B | 1390-1446 | `ui_recorder_status_reflects_state_and_flush` 测试与尾空行（57 行） | `    #[test]\n    fn ui_recorder_status_reflects_state_and_flush()` / `    #[tokio::test]\n    async fn recorder_idle_wait_does_not_starve_frame_linker()` |

A 前接 `SCROLL_CAPTURE_SETTLE_DELAY` 常量与空行；A 后接 `UiRecorderHandle` 文档。B 前接 `test_stop_flag_propagates_to_shared_clone` 与其空行，B 后接 `recorder_idle_wait_does_not_starve_frame_linker`。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| 状态类型/快照 | `serde`/`oasgen` derive（全限定）、`chrono`（全限定）、`std::sync::atomic` | `routes/health.rs:26/151/1239`、`recording_coverage.rs:161`、`vision_manager/watchdog.rs:220` 经父路径读取 |
| `set_ui_recorder_state` | 7 个原子 | 父热循环 289/342/387/396；迁移测试 1395/1424/1431/1443 |
| `record_ui_event_flush` | `EVENTS_INSERTED`/`LAST_EVENT_UNIX` | `flush.rs:12/32` 经 `super::record_ui_event_flush`；迁移测试 1405/1413 |
| 父收尾清零 | `RUNNING`/`INPUT_TAP`/`APP_EVENTS` | 父热循环 631-633 |

父热循环不直接读状态快照或读写其余原子。`flush.rs` 的 `use super::record_ui_event_flush;` 可通过父私有 `use status::record_ui_event_flush;` 继续解析，无需改 `flush.rs`。

## 跨文件引用

`git grep -n "ui_recorder_status_snapshot\|UiRecorderMode\|UiRecorderStatus"` 在 `crates/` 命中：`ui_recorder.rs`（本片源）、`routes/health.rs`（导入与 `/health` 字段）、`recording_coverage.rs`（状态读取）、`vision_manager/watchdog.rs`（状态读取）。父 `pub use` 保持 `crate::ui_recorder::*` 后这些路径与产品字节不变。`lib.rs` 不重导出状态类型。无 TS 绑定直接引用。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 迁移前 | 迁移后 |
|---|---|---|
| `ui_recorder::event_batch_tests` | 15 | 15 |
| `ui_recorder::capture_trigger_kind_tests` | 20 | 20 |
| `ui_recorder::tests` | 10 | 9 |
| `ui_recorder::status::tests` | — | 1（原名多一层前缀） |
| `ui_recorder::config::tests` | 4 | 4 |
| `ui_recorder::tree_walker::tests` | 3 | 3 |
| `ui_recorder::scroll_burst::scroll_burst_tests` | 13 | 13 |
| 合计 | 65；0 ignored | 65；0 ignored |

迁移的 1 项：

- `ui_recorder::tests::ui_recorder_status_reflects_state_and_flush` → `ui_recorder::status::tests::...`

其余 64 项全名不变。测试正文、断言与顺序逐字迁移，不新增/删除/改写。

## 可见性与文档结论

- 子模块私有；`UiRecorderMode`/`UiRecorderStatus`/`ui_recorder_status_snapshot` 保持 `pub`；`set_ui_recorder_state` 由私有提为 `pub(super)`，`record_ui_event_flush` 沿用 `pub(super)`；新增 `clear_running_flags` 为 `pub(super)`；7 个原子私有；零 `pub(crate)`。
- 父接线：`mod status;`、`pub use status::{ui_recorder_status_snapshot, UiRecorderMode, UiRecorderStatus};` 与私有 `use status::{clear_running_flags, record_ui_event_flush, set_ui_recorder_state};`，插在 `pub use config::UiRecorderConfig;` 后。
- 父收尾 631-633 三行原语清零改为 `status::clear_running_flags();`，helper 只清 3 个运行标志。
- 父 import 移除 `AtomicU64`；子 imports `use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};`。
- 子文件头沿用既有私有模块格式；模块文档一行中文；状态区除可见性与 helper 外不改一字，测试正文不改一字。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证父 `pub use`/私有 `use` 路径、子模块编译、65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未验证 `/health` 响应、采集权限/事件、Windows/Linux、性能/RSS。