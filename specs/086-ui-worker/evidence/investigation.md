# 086 调查：C187 worker/句柄生产簇

基线 `fa6b8fe406a6a6f87d1a0d52933e43834fd8e487`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（1388 行，blob `47646dc447b34e3998016d43209df876ae32ec9e`）。只读调查，不修改产品。

## 候选切分

三段文本：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A1 | 53-59 | `UiRecorderHandle` 文档/struct（3 字段）与行尾空行（7 行） | `/// Handle for managing the UI recorder` / `fn ui_event_is_ignored(` |
| A2 | 76-140 | `impl UiRecorderHandle` 5 方法、`spawn_ui_recorder_worker`、2 行注释与行尾空行（65 行） | `impl UiRecorderHandle {` / `/// Start UI event recording.` |
| B | 1225-1388（含前导空行 1224） | 父 `#[cfg(test)] mod tests` 的 9 项 worker/句柄测试（164 行） | `\n#[cfg(test)]\nmod tests {` / EOF |

A1/A2 之间隔着 `ui_event_is_ignored`（60-74，父热循环与 `capture_trigger_kind_tests` 使用），本片不迁。B 前接 `capture_trigger_kind_tests` 的 `}` 与空行。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| `UiRecorderHandle`/5 方法 | `Arc`、`AtomicBool`、`Ordering`、tokio | 外部 `capture_session.rs:45`、`lib.rs:121`；父热循环 163/216/508 构造 literal |
| `spawn_ui_recorder_worker` | `tokio::task`、`tracing::error` | 父热循环 285；父 tests 6 处；`StopOnDrop` 取消守卫 |
| 9 项 tests | `UiRecorderHandle`、spawn、tokio 通道、`Duration` | 父 `tests` 模块；其余测试模块不依赖 |

父构造 literal 需要 3 个字段在子模块 `pub(super)`；`spawn_ui_recorder_worker` 改 `pub(super)`。外部 caller 只用方法，不用字段。

## 跨文件引用

`git grep -n "UiRecorderHandle"` 命中 `ui_recorder.rs`、`lib.rs:121`（重导出）、`apps/screenpipe-app-tauri/src-tauri/src/capture_session.rs:45`（字段类型）；`git grep spawn_ui_recorder_worker` 仅父文件。父 `pub use worker::UiRecorderHandle;` 保持 `crate::ui_recorder::UiRecorderHandle` 与 App 路径不变。无 TS 绑定直接引用。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 迁移前 | 迁移后 |
|---|---|---|
| `ui_recorder::event_batch_tests` | 15 | 15 |
| `ui_recorder::capture_trigger_kind_tests` | 20 | 20 |
| `ui_recorder::tests` | 9 | —（模块整体迁出） |
| `ui_recorder::worker::tests` | — | 9（同短名，多一层前缀） |
| `ui_recorder::config::tests` | 4 | 4 |
| `ui_recorder::status::tests` | 1 | 1 |
| `ui_recorder::tree_walker::tests` | 3 | 3 |
| `ui_recorder::scroll_burst::scroll_burst_tests` | 13 | 13 |
| 合计 | 65；0 ignored | 65；0 ignored |

迁移的 9 项：`test_stop_flag_sets_on_stop`、`test_stop_flag_propagates_to_shared_clone`、`recorder_idle_wait_does_not_starve_frame_linker`、`cancelling_recorder_owner_stops_idle_worker`、`cancelling_recorder_before_first_poll_stops_worker`、`test_spawn_channel_pattern_clean_shutdown`、`test_spawn_channel_pattern_success`、`test_spawn_channel_runtime_shutdown_no_panic`、`test_handle_is_send`，均由 `ui_recorder::tests::X` → `ui_recorder::worker::tests::X`。其余 56 项全名不变。

## 可见性与文档结论

- 子模块私有；`UiRecorderHandle` 保持 `pub`，方法保持 `pub`；3 字段与 spawn 为 `pub(super)`；零 `pub(crate)`、零新增顶层 `pub`。
- 父接线：`mod worker;`、`pub use worker::UiRecorderHandle;` 与私有 `use worker::spawn_ui_recorder_worker;`，插在 status 私有 `use` 后。
- 子 imports：`use std::sync::atomic::{AtomicBool, Ordering};`、`use std::sync::Arc;`、`use std::time::Duration;`（tests 使用）、`use tracing::error;`。
- 子文件 = 文件头 + 中文模块文档 + import + A1 + A2 + `#[cfg(test)] mod tests`（`use super::*;` + B 正文）。
- 父 tests 模块删除，文件以 `capture_trigger_kind_tests` 的 `}` 与单换行结束；其余注释与日志文案不改。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证父 `pub use`/私有 `use`、字段构造、子模块编译与 65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未验证真实 tokio 取消/采集线程、Windows/Linux、性能/RSS。