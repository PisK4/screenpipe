# 096 调查：数据库音频搜索职责边界（C140 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@4d84f0635918b2e44e0c25a5b26827a46ea87d63`（095 登记后）；`crates/screenpipe-db/src/db/search.rs` 2228 行，blob `6d0422e981ddcb638090a6f7753b0f917a043c32`，SHA256 `c4ed75314786da38be9d55d83dfa7f871f8abd33b261b9287fbe7a7332f6949d`。
- 050 已把帧媒体定位 8 方法迁入私有 `db/frame_media.rs`；本片处理父文件剩余的音频搜索簇。

## 本次边界

`search.rs` 中连续的两段：

- 文件头 `BackgroundAudioSearchRow`（7–12 行）：`#[derive(sqlx::FromRow)]`，`audio: AudioResultRaw` 展平 + `speaker_name`/`speaker_metadata`，只被音频搜索块使用。
- `impl DatabaseManager` 内 938–1506 行连续方法（约 568 行）：
  - `search_audio`（FTS + 时间/长度/说话人/设备/标签过滤，转发 `search_audio_ordered`）。
  - `search_audio_ordered`（语义检索分支与基础检索分支、标签过滤、分页）。
  - `search_background_audio`（后台音频行查询、`BackgroundAudioSearchRow`、hydration）。
  - `search_live_meeting_transcripts`（实时会议转录段合并、`search_audio_ordered` 复用）。
  - `count_live_meeting_transcript_results`（实时会议计数；被父文件 `count_search_results_with_tags_filtered` 调用）。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `crates/screenpipe-engine` HTTP/查询层 | `DatabaseManager::search_audio` / `search_audio_ordered` 等公开方法 | 方法仍在 `impl DatabaseManager`（新私有子模块内），crate 外路径不变 |
| `search.rs:2086` | `self.count_live_meeting_transcript_results(...)` | 子模块内改 `pub(super)`，父模块可调用 |
| `search_background_audio` / `search_live_meeting_transcripts` | 仅被本簇内部调用 | 子模块私有 |
| `BackgroundAudioSearchRow` | 仅本簇使用 | 随簇迁入子模块，保持私有 |

## import 与路径

- `search.rs` 顶部只有 `use super::*;`；子模块同样以 `use super::*;` 取得 `DateTime/Utc`、`sqlx`、`AudioResultRaw`、`DatabaseManager` 与父文件其余 import 绑定（已用 stable rustc 1.98 最小样例验证 glob 穿透）。
- 唯一正文内联调整：`async fn count_live_meeting_transcript_results(` → `pub(super) async fn count_live_meeting_transcript_results(`（父模块调用所需，与 094 的 `pub(super)` 同构）。
- 父级新增 `mod audio;`，不新增 `pub use`；所有公开方法仍在 `DatabaseManager` 上，无接口变化。

## 同组验证

集成测试二进制（临时 SQLite，无模型/网络）：

- `tests/audio_search_speaker_join_test.rs`：1 项。
- `tests/audio_segment_search_test.rs`：1 项。
- `tests/continuous_audio_recall_test.rs`：12 项声明，9 常规 + 3 ignored（`measure_continuous_transcript_insert_latency`、`cross_device_interval_eval_sweep`、`concurrent_echo_retention_probe`）。
- `tests/query_plan_test.rs`：19 项（含 `test_search_audio_with_time_range_uses_index`）。
- `tests/untranscribed_chunks_test.rs`：14 项（含 `test_search_audio_finds_live_meeting_transcripts`）。

合计 47 项声明、44 常规、3 ignored；命令 `cargo test --offline --locked -p screenpipe-db --test ... -- --test-threads=1`。

## 边界结论

零交叉：被迁块只依赖 `use super::*` 带入的既有名字与自身 struct；父文件保留检索/OCR/计数等其余方法与 `use super::*`；`db/mod.rs`、engine 调用方、SQL、排序、hydration、标签过滤与隐私合同均不改。迁移后父文件 1654 行、子文件 583 行；撤销 `mod audio;` 并合回两段可逐字节还原基线。
