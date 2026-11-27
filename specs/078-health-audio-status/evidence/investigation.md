# 078 调查：C175 音频状态分类生产簇

基线 `018edec7513176191140c98b07baa8796ed5e71e`，源 `crates/screenpipe-engine/src/routes/health.rs`（2941 行，blob `bc3fb260931be23a9c8d5d8ba079217cb302bd7e`）。只读调查，不修改产品。

## 候选切分

`health.rs` 的 67-371 行是连续生产块，边界由两个唯一锚点确定：

- 起点：`/// Decide whether the audio transcription backlog should be flagged as a real`（67 行）
- 终点：`use screenpipe_screen::monitor::{`（373 行）

块内依次为：

| 项 | 行 | 父依赖 |
|---|---|---|
| `audio_backlog_is_stalled` | 82 | `AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS`、`AUDIO_TRANSCRIPTION_NO_PROGRESS_SECS` |
| `suspected_stall_cause` | 110 | 无 |
| `SILENT_AUDIO_RMS_THRESHOLD` | 122 | 无 |
| `STREAM_TIMEOUT_RECENCY_SECS` | 133 | 无 |
| `has_unrecovered_recent_stream_timeout` | 138 | `HashMap`、上方常量 |
| `MeetingsOnlyAudioIdleState` | 155 | 无 |
| `effective_audio_capture_mode` | 160 | `AudioCaptureMode` |
| `meetings_only_audio_idle_state` | 176 | 无 |
| `input_device_is_available` | 195 | 无 |
| `classify_audio_status` | 215 | 无 |
| `capture_status` | 270 | `CaptureStatusInfo`、`SILENT_AUDIO_RMS_THRESHOLD` |

块后紧接 `use screenpipe_screen::monitor::{…}`，无被夹在中间的其他项。块内没有测试、handler、数据库访问或 `cfg`。

## 父文件保留项与引用

- 常量 `AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS`（51 行）被父 handler（806）与父测试（2537）使用，必须留父。
- 常量 `AUDIO_TRANSCRIPTION_NO_PROGRESS_SECS`（65 行）被迁出函数与父测试（2539）使用；留父，子模块通过 `use super::…` 引用。
- `CaptureStatusInfo`（496 行，`pub struct`）定义在生产簇之后，子模块通过 `use super::CaptureStatusInfo` 引用。
- `HashMap` 被父生产（603、885）与父测试（2621 起）使用，父 import 保留；子模块自带 import。
- `AudioCaptureMode` 在父生产的唯一使用（160-182）随簇迁出；父 import 收窄为 `TranscriptionMode`，测试模块显式导入 `AudioCaptureMode`（2302、2306、2310 三处）。
- 父 handler 读取 `meetings_only_idle.waiting_for_meeting`（1034）与 `.detector_unavailable`（1035）；父测试构造 struct 字面量（2375、2382）并比较。故 struct 与两个字段必须 `pub(super)`。
- 父测试直接使用 `STREAM_TIMEOUT_RECENCY_SECS`（2734、2785）；故该常量必须 `pub(super)`。
- `SILENT_AUDIO_RMS_THRESHOLD` 只在迁出 `capture_status` 内使用，保持子模块私有。

## 跨文件引用

`git grep -E` 对 12 个簇名/常量检索 `*.rs`：

- `crates/screenpipe-engine/src/routes/health.rs`（本片源）
- `crates/screenpipe-engine/src/routes/retranscribe.rs`（133、158）——这是 `retranscribe.rs` 自己的本地 `const AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS`，不引用 `health.rs`，本片只固定其字节。

`crates/screenpipe-engine` 之外无 Rust 引用；未发现 TS/绑定引用。

## 测试覆盖合同

`routes::health::` 过滤集合：

| 模块 | 项数 |
|---|---|
| `routes::health::tests`（父） | 37 |
| `routes::health::vision::persistence_startup_regression` | 3 |
| `routes::health::vision::vision_stall_classification_tests` | 8 |
| `routes::health::vision::vision_reason_tests` | 11 |
| 合计 | 59；0 ignored |

父 37 项直接调用 `capture_status`、`classify_audio_status`、`has_unrecovered_recent_stream_timeout`、`audio_backlog_is_stalled`、`effective_audio_capture_mode`、`meetings_only_audio_idle_state`、`input_device_is_available` 并使用两个阈值；vision 22 项覆盖 `vision.rs`，不依赖本簇，但同属 `routes::health::` 过滤集合，因此一并作为 59 项精确合同。测试全部留在原位，不迁移。

## 可见性与导入结论

- 子模块私有；12 处 `pub(super)`：8 个函数、1 个 struct、2 个字段、1 个常量。
- 子模块 imports：`std::collections::HashMap`、`screenpipe_audio::audio_manager::builder::AudioCaptureMode`、`super::{AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS, AUDIO_TRANSCRIPTION_NO_PROGRESS_SECS, CaptureStatusInfo}`。
- 父接线：`mod audio_status;` 与 `use audio_status::{8 个函数};`，插在 vision `use` 块后。
- 父测试补：`AudioCaptureMode`、`super::audio_status::{MeetingsOnlyAudioIdleState, STREAM_TIMEOUT_RECENCY_SECS}`。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证 import/可见性目标可编译且 59 项通过，再从干净基线冻结。
- 未启动真实 `/health`、未读真实设备/数据库/录制。