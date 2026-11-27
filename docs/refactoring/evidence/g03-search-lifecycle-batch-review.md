<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03 批次四十复核：search 与 storage lifecycle

日期：2026-11-27。

复核 HEAD：`0bc6799e5d172709edd6fb5cbcf623a3e4ce8afb`（本 worktree，批次三十九校正提交）。
产品树基线：`Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`。

范围：

- C140 `crates/screenpipe-db/src/db/search.rs`
- C145 `crates/screenpipe-db/src/storage/lifecycle.rs`

限制：只做静态阅读、`rg` caller/测试检索与 git blob 核对。未运行 Cargo、SQLite、HTTP、MCP、模型、录制、凭据、OS 授权、App native、TS/Vitest/React/Tauri/Windows/Linux。两个候选的 acceptance 仍是 `not-run`；本批未建 spec/branch/worktree，未改产品代码。

## 结论

- **C140 reviewed + refactor**：文件同时承担搜索查询/计数/标签与按 id/chunk/时间范围直接读取帧/媒体两个 job。帧读取组与搜索组不共享本文件私有 helper，caller 基本不重叠；把 12 个帧/媒体读取方法迁入私有 `db/frame_media.rs`，是 Locality-only 切片。搜索组内部继续保留，不按行数拆。
- **C145 reviewed + refactor**：只把 SQLite 物理 copy/compact 三件套（`compact_candidate`、`live_index_bytes`、`copy_sqlite`）迁入私有 `storage/sqlite_copy.rs`。该组与 journal/migration/parity/manager 方法零交叉，唯一 caller 是 `storage/maintenance.rs`，且已是 `pub(super)`；不需要改 `storage/mod.rs` re-export 或放宽可见性。migration 与 parity 相互依赖，保留原文件。

两项都只登记计划，不提升 implementation/acceptance/integration。

---

## C140 `crates/screenpipe-db/src/db/search.rs`

### 版本与文件事实

- 2518 行，blob `aad0c5c1837b41927e73ce920dc11057434fe6e2`，与 `Master-2` 和 queue `current.blob` 相同；无 drift。
- 文件头为 3 行版权 header，第 5 行 `use super::*;`。
- 唯一 `impl DatabaseManager` 块（`:15`），无独立 free fn/const。
- 私有 `#[derive(sqlx::FromRow)] struct BackgroundAudioSearchRow`（`:7-13`），只服务 `search_background_audio`。
- 文件内无 `#[cfg(test)]` 测试。

### 职责

1. **搜索查询/计数/标签**
   - 搜索 facade：`search`、`search_with_tags`、`search_with_tags_ordered`、`search_with_tags_ordered_lightweight`，共用私有 `search_with_tags_ordered_projection`。
   - OCR 搜索：`search_ocr_browse_page`、`into_ocr_results`、`search_ocr`，共用 `OCRResultRaw`/`hydrate_ocr_rows`/heavy-read permit。
   - 音频搜索：`search_audio`、`search_audio_ordered`、`search_background_audio`、`search_live_meeting_transcripts`、`count_live_meeting_transcript_results`，共用 audio FTS、speaker/diarization 投影与 live meeting 分支。
   - 计数：`count_search_results`、`count_search_results_with_tags`、`count_search_results_with_tags_filtered`，与搜索 facade 保持同一过滤/分页语义。
   - 标签：`related_tags`，跨 `vision_tags`/`audio_tags`/`memories.tags` 聚合共现标签。
2. **按 id/chunk/时间范围直接读取帧/媒体**
   - `get_frame`、`get_frame_timestamp`、`get_frame_ids_in_range`。
   - `get_frame_preview_candidates`、`get_video_chunk_path`、`get_video_chunk_time_range`。
   - `get_frames_in_range_for_export`、`get_frames_near`。
   - `get_frame_ocr_text_json`、`get_frame_accessibility_data`、`get_frame_text_positions`。
   - `get_latest_timestamps`。

### Interface

- 22 个 `pub async fn`：10 个搜索/计数/标签方法 + 12 个帧/媒体读取方法。
- 6 个私有 `async fn`：`search_with_tags_ordered_projection`、`search_ocr_browse_page`、`search_ocr`、`search_background_audio`、`search_live_meeting_transcripts`、`count_live_meeting_transcript_results`。
- 1 个私有 assoc fn：`into_ocr_results`。
- 1 个私有 `FromRow` struct：`BackgroundAudioSearchRow`。
- 无 free fn、无 const、无 re-export；所有方法都是 `DatabaseManager` 的 inherent 方法，公共路径不依赖本文件模块名。

### Caller

搜索面：

- `crates/screenpipe-engine/src/routes/search.rs:1272` 调 `search_with_tags_ordered_lightweight`，`:1299` 调 `count_search_results_with_tags_filtered`，`:1433` 调 `related_tags`。
- `crates/screenpipe-db/src/storage/validation.rs:368` 调 `search_with_tags_ordered_lightweight`，`:393` 调 `count_search_results`。
- `crates/screenpipe-engine/src/cli/search.rs:58` 调 `search`。
- `crates/screenpipe-audio-eval/src/bin/pipeline_replay.rs:392/426` 调 `search_audio`。
- `search_with_tags_ordered` 只由 `crates/screenpipe-db/tests/db.rs:134` 与 `tests/query_plan_test.rs:443/609/699` 使用；`search_with_tags` 与 `count_search_results_with_tags` 只由测试/bench 使用。
- 其余直接测试分布在 `tests/db.rs`、`tests/fts_dots_test.rs`、`tests/search_ocr_snapshot_test.rs`、`tests/query_plan_test.rs`、`tests/heavy_read_test.rs`、`tests/hybrid_storage.rs`、`tests/audio_*`、`tests/untranscribed_chunks_test.rs`、`tests/tag_filter_bench.rs` 等。

帧/媒体面：

- `crates/screenpipe-engine/src/routes/frames.rs` 约 20 个调用点：`:60` timestamp、`:402` preview candidates、`:487` chunk time range、`:503` chunk path、`:644`/`:990`/`:1826` `get_frame`、`:702`/`:1209`/`:1301` `get_frames_near`、`:997` OCR text_json、`:1001`/`:1360` timestamp、`:1004`/`:1438`/`:1666`/`:1713` accessibility、`:1554`/`:1656`/`:1805` text positions。
- `crates/screenpipe-engine/src/meeting_export.rs:160` 调 `get_frames_in_range_for_export`。
- `crates/screenpipe-engine/src/routes/elements.rs:855` 调 `get_frame_timestamp`。
- `crates/screenpipe-capture/src/paired_capture.rs:1195/2208` 调 `get_frame`；`:1199/1226/1330/1650/2178` 调 `get_frame_accessibility_data`。
- `crates/screenpipe-redact/src/image/worker.rs:408` 调 `get_frame_timestamp`。
- `get_frame_ids_in_range` 与 `get_latest_timestamps` 全仓零 caller（生产与测试均无）。

两组 caller 基本不重叠；只有少量集成测试同时把搜索与帧读取当 fixture，不构成共享私有 helper。

### 测试

静态计数（测试声明数，参数化未展开；未运行）：

- 直接调用搜索方法的测试声明 70 项，其中 `#[ignore]` 11 项；分布：`db.rs` 24、`fts_dots_test.rs` 8、`hybrid_storage.rs` 13、`search_ocr_snapshot_test.rs` 4、`query_plan_test.rs` 3、`heavy_read_test.rs` 2、`tag_filter_bench.rs` 2、`untranscribed_chunks_test.rs` 2、`audio_search_speaker_join_test.rs` 1、`audio_segment_search_test.rs` 1、`continuous_audio_recall_test.rs` 2、`endpoint_test.rs` 4、`cli_search_storage.rs` 2、`privacy_stress.rs` 2。
- 直接调用帧/媒体读取方法的测试声明 13 项，其中 `#[ignore]` 1 项；分布：`paired_capture.rs` 4、`db/tests.rs` 1、`range_export_frame_sources_test.rs` 3、`snapshot_compaction_test.rs` 3、`endpoint_test.rs` 1、`privacy_stress.rs` 1（ignored）。
- 两组可能重叠（同一集成测试可同时调用搜索与帧读取），不能相加当独立测试总数。
- `db/tests.rs:720/735` 的 `frame_preview_candidates_are_bucketed_indexed_and_reuse_existing_media` 覆盖 preview 候选的 10 秒 bucket/域名过滤。

### Depth 与 deletion test

- **搜索组**：删除后 `routes/search.rs`、`cli/search.rs`、`storage/validation.rs`、`audio-eval` 与大量测试都要重实现 ContentType 分派、FTS 拼装与 sanitize、tag ALL 语义、speaker/diarization 投影、count 与分页一致性、live meeting 合并。Depth 成立。
- **帧读取组**：删除后 `routes/frames.rs`、`meeting_export.rs`、`capture/paired_capture.rs`、`redact/image/worker.rs` 都要重实现 snapshot/video_chunk 二选一、`cloud://` 排除、preview 10 秒 bucket、export 的 snapshot 优先级、`consistent_read` + `frame_payloads` 投影、text positions 解析。Depth 成立。
- 两个 Module 的 Interface 都是 `DatabaseManager` 上的 inherent 方法，移动文件不改变 callers 或测试路径。

### 为什么 refactor，而不是 keep 或继续拆搜索

- 文件确实含两个 job；搜索组与帧读取组之间没有共享的本文件私有 helper、私有类型或同一组 FTS/投影装配。
- 帧读取组 hidden knowledge 明确：snapshot 直出 vs video_chunk + offset、`cloud://` 排除、preview bucket、export 顺序、payload 投影；这些知识只服务直接读取，不服务搜索。
- 把帧读取组迁入 `db/frame_media.rs` 只改变 Locality，不新增抽象、不缩小 Interface、不改 SQL。
- 搜索组内部（`search_ocr`/`search_background_audio`/`search_live_meeting_transcripts`/count 分支）共享 FTS/tag/speaker/分页知识，按 job 再拆会把同一组过滤语义分散，故不拆。
- `search.rs` 文件名不再覆盖帧读取职责；切出后文件名与剩余职责更一致。

### 有界切片

**新增** `crates/screenpipe-db/src/db/frame_media.rs`，保留 3 行 header，`use super::*;`。

**`db/mod.rs`**：在 `mod search;`（`:476`）旁增加 `mod frame_media;`，不增加 `pub use`。

**迁入**（逐字保留 doc/属性/签名/SQL/绑定顺序）：

- `search.rs:1506-1546` `get_frame`
- `:1548-1560` `get_frame_timestamp`
- `:1562-1576` `get_frame_ids_in_range`
- `:1578-1690` `get_frame_preview_candidates`
- `:1692-1699` `get_video_chunk_path`
- `:1701-1712` `get_video_chunk_time_range`
- `:1714-1747` `get_frames_in_range_for_export`
- `:1749-1794` `get_frames_near`
- `:1796-1825` `get_frame_ocr_text_json`
- `:1827-1852` `get_frame_accessibility_data`
- `:1854-1869` `get_frame_text_positions`
- `:2396-2417` `get_latest_timestamps`

新文件约 386 行；`search.rs` 约剩 2130 行。12 个方法保持 `pub`；无需放宽可见性；无 re-export/caller 改动。

**`search.rs` 保留**：搜索 facade 与 `search_with_tags_ordered_projection`、`search_ocr`、`search_ocr_browse_page`、`into_ocr_results`、audio/live、`count_search_results*`、`related_tags`，以及 `count_search_results` 前的三个 `#[allow(clippy::too_many_arguments)]` 声明。`into_ocr_results`/`search_ocr_browse_page` 是搜索组私有 helper，明确不随帧读取迁走。

**非目标**：

- 不改任何 SQL、FTS 查询、tag 语义、排序/分页、`include_text_json` 投影、`cloud://` 排除、payload 投影、错误或日志。
- 不拆搜索组内部；不移动 `BackgroundAudioSearchRow`。
- 不删除 `get_frame_ids_in_range`/`get_latest_timestamps` 两个零 caller 方法；删除另开产品/清理决定。
- 不新增 trait/抽象/配置；不改 schema/migration/依赖。

**验收前置（接手 Agent 执行）**：

```sh
cargo check -p screenpipe-db
cargo test -p screenpipe-db --lib frame_preview_candidates
cargo test -p screenpipe-db --test snapshot_compaction_test
cargo test -p screenpipe-db --test range_export_frame_sources_test
cargo test -p screenpipe-db --test search_ocr_snapshot_test
cargo test -p screenpipe-db --test query_plan_test
cargo test -p screenpipe-db --test db
cargo test -p screenpipe-db --test heavy_read_test
cargo test -p screenpipe-db --test fts_dots_test
cargo test -p screenpipe-db --test memory_pressure_test
cargo test -p screenpipe-db --test audio_search_speaker_join_test
cargo test -p screenpipe-db --test continuous_audio_recall_test
cargo test -p screenpipe-capture paired_capture
cargo test -p screenpipe-engine --test endpoint_test exact_frame_survives_compaction_with_original_frame_id
cargo test -p screenpipe-engine --test cli_search_storage
cargo test -p screenpipe-redact --test privacy_stress
git diff --check
git status --porcelain   # 只应有 db/search.rs、db/frame_media.rs、db/mod.rs
```

**停止条件**：

- 需要改任一被移方法的可见性、签名或公共路径。
- `search.rs` 剩余代码仍引用被移方法。
- `frame_media.rs` 需要搜索组的私有 helper/类型。
- caller 或测试路径必须改动。
- 测试筛选无法稳定命中。
- 出现非纯搬运行为 diff。

### 行为线索 C140-B1..B13

- **C140-B1**：`search_with_tags_ordered_projection` 是唯一分派点；`focused` 或 `browser_url` 存在时强制 `ContentType::OCR`；`ContentType::All` 对每个子查询取 `limit+offset`、offset=0，合并排序后再 `skip(offset).take(limit)` 一次；app/window/frame_name 任一存在时跳过 audio 腿。
- **C140-B2**：tag 过滤对 `Input`/`Accessibility` 直接返回空（无 tag 表）；OCR/audio 用 junction 表 `GROUP BY id HAVING COUNT(DISTINCT name)=json_array_length(...)` 实现 ALL 语义；Memory 走 `memories.tags` JSON 数组。
- **C140-B3**：无 query、无 app/window/frame/browser/focused/device/machine/tag 的 OCR 浏览走 `search_ocr_browse_page`：`candidates AS MATERIALIZED` 先按 timestamp/id 取一页，再 join tags；`include_text_json=false` 时投影 `'' as text_json`，避免读取大 JSON；随后 `hydrate_ocr_rows` 补 sealed payload。
- **C140-B4**：`search_ocr` 把 app/window/browser 变成 `value_to_fts5_column_query` 的 FTS 片段，query 经 `sanitize_fts5_query`；focused/frame_name 是 SQL 谓词；占位符固定为 `?1` FTS、`?2/?3` 时间、`?4/?5` 长度、`?6` device、`?7` machine、`?8` focused、`?9` frame_name、`?10/?11` limit/offset、`?12` tags JSON。
- **C140-B5**：`search_background_audio` 排除 `cloud://%` 与 hallucination speaker；按 `audio_transcriptions.id` 分组（不是 chunk+offset），避免同一 chunk 多段共享 offset 时丢语音；speaker 由主查询 LEFT JOIN + 5 个 diarization 子查询投影；tag/ speaker_ids 用 JSON `json_each`。
- **C140-B6**：live meeting 搜索在 tag 非空、`machine_id` 存在或非空 `speaker_ids` 时直接返回空；用 LIKE/julianday 而非 FTS；`audio_chunk_id = -id`、`file_path = live://meeting/{meeting_id}/transcript/{id}`、tags 固定 `["meeting","live"]`、source=`live`；count 分支同样排除 tag/speaker-id。
- **C140-B7**：count 路径与 search 对齐：focused/browser_url 强制 OCR；Input/Accessibility 的 tag 计数为 0；`on_screen` 对 Accessibility 走 `count_accessibility_visible`，对 All 组合 AX+audio；All 的普通计数把 frames 只按 OCR 分支数一次再加 audio，避免 OCR/Accessibility 双计。
- **C140-B8**：`related_tags` 用 `input`/`n` CTE 去重输入标签，vision/audio/memory 三腿都要求 ALL 输入标签；memory 腿用 `CASE WHEN json_valid(m.tags)` 防坏 JSON；输出排除输入标签，按 count DESC、name ASC，limit 绑定。
- **C140-B9**：`get_frame` 先读 `snapshot_path`：非空返回 `(path,0,true)`；否则 join `video_chunks` 返回 `(file_path, offset_index,false)`；frame 不存在返回 None。snapshot 直出与 legacy ffmpeg 提取的分支是媒体服务合同。
- **C140-B10**：`get_frame_preview_candidates` 合并 focused frame 与“frame app 为空但最近 ui_event 有 app”的帧；按 10 秒 bucket 取每个 bucket 第一条；有 `browser_domain` 时每个 URL 保留一条；排除 `cloud://`；视频偏移秒数 = `offset_index / MAX(COALESCE(fps,0.5),0.001)`。
- **C140-B11**：`get_frames_in_range_for_export` 与 `get_frames_near` 都要求 `COALESCE(snapshot_path, video_chunk.file_path)` 非空且非 `cloud://`；export 按 timestamp ASC，`get_frames_near` 按 frame id 而不是 timestamp 前进/后退；snapshot 优先。
- **C140-B12**：`get_frame_ocr_text_json`/`get_frame_accessibility_data` 在 `storage.is_some()` 时走 `consistent_read` + `frame_payloads`（Detail/All），否则读 `frames` 列；`get_frame_text_positions` 解析 `text_json` 的 `OcrTextBlock` 并调用 `parse_all_text_positions`。
- **C140-B13**：`get_frame_ids_in_range` 与 `get_latest_timestamps` 全仓零 caller；前者按 timestamp ASC 取闭区间 id，后者返回最新 frame/audio timestamp 与固定 None；本切片只搬移，不删除。

### 风险

- 真实 SQLite/FTS、hybrid payload、HTTP 路由、capture/redact、音频与 UI 未运行；所有测试数字是静态声明计数，acceptance 仍 `not-run`。
- 搜索组仍是 2100+ 行的大文件；本切片只按 job 移出帧读取，不承诺搜索内部更小。
- 两个零 caller 方法随组搬移但保留；删除需另开产品/清理决定。
- 本批未建 spec/branch/worktree，implementation/acceptance/integration 未提升。

---

## C145 `crates/screenpipe-db/src/storage/lifecycle.rs`

### 版本与文件事实

- 1907 行，blob `3bab6e72c0e4ebfd2e1fba111fc64900b790f08b`，与 `Master-2` 和 queue `current.blob` 相同；无 drift。
- 两个 `impl DatabaseManager` 块：`:1219-1303` 与 `:1765-1907`；因此文件中间出现 `use sqlx::Connection;`（`:1763`），不能按普通“导入都在顶部”假设重排。
- 文件内 `#[cfg(test)] mod tests`（`:16-269`）4 项测试：3 active + 1 `#[ignore]`。

### 职责

1. **迁移 journal/阶段与编排**：`Phase`/`Journal`、`read_journal`、`reconcile_migration_source`、`migrate`/`migrate_with_progress`/`migrate_observed`、`resume_legacy_migration`、`recover_interrupted_migration*`/`recover_observed`、`pause_interrupted_migration`、`cancel_migration`、`MigrationOptions`/`MigrationReport`/`MigrationProgress`/`RetainedSourceIdentity`、`MIGRATION_SEARCH`/`migration_search_term`、`migration_report`、`migration_requires_resume`、`migration_is_paused`、`migration_recording_ready`。
2. **Parity/receipt 流式校验**：`TableParity`、`source_identity`、`verify_integrity`、`hash_value`、`logical_tables`、`verification_frame_batch`、`table_receipts`、`directory_bytes`。
3. **SQLite 物理 copy/compact helper**：`compact_candidate`、`live_index_bytes`、`copy_sqlite`。
4. **DatabaseManager 的 storage 生命周期方法**：`storage_descriptor`、`retained_migration_source_bytes`、`delete_migration_source`、`verify_storage`、`new_hybrid`。
5. **文件内 legacy receipt oracle 测试**：冻结的旧 receipt reader/codec、UTF-8/UTF-16le、最小 rowid、领域 payload 列、ignored 百万行 throughput benchmark。

### Interface

- `storage/mod.rs:33-38` re-export：8 个公开 free fn（`cancel_migration`、`migrate`、`migrate_with_progress`、`migration_report`、`migration_requires_resume`、`pause_interrupted_migration`、`recover_interrupted_migration`、`recover_interrupted_migration_with_progress`）+ 3 个公开类型（`MigrationOptions`、`MigrationProgress`、`MigrationReport`）。
- 5 个 `pub struct`：上述 3 个 + `TableParity`/`RetainedSourceIdentity`。后两者是 `pub`，但 `lifecycle` 是私有模块，外部只能经 `MigrationReport.tables`/`source_identity` 字段间接使用，没有可命名路径。
- 9 个 `pub(super)` free fn：`migration_is_paused`、`migration_recording_ready`、`verify_integrity`、`compact_candidate`、`live_index_bytes`、`hash_value`、`logical_tables`、`table_receipts`、`copy_sqlite`。
- 1 个 `pub(super)` assoc fn：`MigrationProgress::phase`（`:716`）。
- 10 个私有 free fn：`source_identity`、`read_journal`、`reconcile_migration_source`、`recover_observed`、`migrate_observed`、`migration_search_term`、`resume_legacy_migration`、`quote`、`verification_frame_batch`、`directory_bytes`。
- 2 个 `impl DatabaseManager` 块共 5 个 `pub` 方法：`storage_descriptor`、`retained_migration_source_bytes`、`delete_migration_source`、`verify_storage`、`new_hybrid`。
- 私有 `enum Phase`、私有 `struct Journal`、`const MIGRATION_SEARCH`。
- 文件内 4 项测试声明（3 active + 1 ignored）。

### Caller

迁移 API：

- `migrate_with_progress`：App `storage_migration.rs:847`；db 测试 `in_place_migration.rs:401/497/1064/1137`、`hybrid_storage.rs:1191`。
- `recover_interrupted_migration`：App `server_core.rs:398`；测试 `migration_foreign_keys.rs:161`、`migration_source_recovery.rs`、`hybrid_storage.rs`、`in_place_migration.rs`。
- `recover_interrupted_migration_with_progress`：App `storage_migration.rs:322`；测试 `in_place_migration.rs:1275/1316`。
- `migration_report`：App `diagnostic_logs.rs:175`、`storage_migration.rs:6/345/558`；测试 `migration_foreign_keys.rs:72`。
- `migration_requires_resume`：`storage/mod.rs:290/469`、App `storage_migration.rs:264/565`；测试 `bulk_storage.rs:415`、`in_place_migration.rs:665/1103/1162`、`hybrid_storage.rs:848`。
- `cancel_migration`：`storage/command.rs:27`、App `storage_migration.rs:992`；测试 `hybrid_storage.rs:1057`。
- `migrate` 与 `pause_interrupted_migration`：主要由测试/App 测试使用；生产桌面走 `migrate_with_progress`。
- `migration_is_paused`/`migration_recording_ready`：仅 `storage/mod.rs:291/305/470`。
- `MigrationProgress` 由 App `storage_migration.rs:6` 使用；`MigrationOptions` 由 App 测试与 db 测试使用。

Parity/manager：

- `verify_integrity`：`storage/backup.rs:216`。
- `table_receipts`：`storage/validation.rs:305-306`、`storage/maintenance.rs:315/317`。
- `TableParity`：`storage/parity.rs:8`、`storage/diagnostics.rs:170`。
- `hash_value`/`logical_tables`：仅本文件内部使用。
- `verify_storage`、`new_hybrid`：被 App、engine、db、redact 大量使用（测试 fixture 与生产入口），`rg` 直接调用声明 101 项（ignored 9）。
- `storage_descriptor`：App `storage_migration.rs:402/590/699`、engine 测试、db 测试。
- `retained_migration_source_bytes`/`delete_migration_source`：App `storage_migration.rs:593/1033`；测试 `hybrid_storage.rs`。

Copy/compact：

- `live_index_bytes`：`storage/maintenance.rs:286`。
- `compact_candidate`：`storage/maintenance.rs:329`。
- `copy_sqlite`：`storage/maintenance.rs:397`。
- 全仓无其他 caller；无直接测试声明（`pub(super)` 只对 storage 内可见）。

### 测试

静态计数（测试声明数，参数化未展开；未运行）：

- 直接调用迁移 API（`migrate*`、`recover*`、`cancel_migration`、`migration_report`、`migration_requires_resume`、`retained_migration_source_bytes`、`delete_migration_source`）的声明 43 项，其中 `#[ignore]` 4 项；主要分布：`in_place_migration.rs` 21、`hybrid_storage.rs` 7、`migration_source_recovery.rs` 8、`bulk_storage.rs` 3、`hybrid_recovery.rs` 1、`migration_foreign_keys.rs` 1、`timeline_parquet_test.rs` 1、engine `retention.rs` 1。
- 直接调用 `new_hybrid`/`verify_storage`/`storage_descriptor` 的声明 101 项，其中 `#[ignore]` 9 项；这是大量 fixture 级使用，不能当作迁移专项验收。
- 直接调用 `compact`/`export_sqlite`（间接进入 copy 组）的声明 8 项，其中 `#[ignore]` 2 项；另有 `storage_compaction.rs` 6 项 compact/recovery 测试（2 ignored）经 `recover_interrupted_compaction` 覆盖同一路径，未计入这 8 项。
- 文件内 4 项：`migration_search_term_uses_fts_safe_unicode_words`、`parity_throughput`（ignored）、`parity_includes_domain_payload_columns_and_minimum_rowids`、`streaming_parity_matches_existing_receipts_for_every_storage_class`；后 3 项使用 `table_receipts`，第 1 项只测 `migration_search_term`。没有内联测试直接调用 copy/compact 三件套。
- 三组声明之间有重叠（同一测试可同时使用迁移 API 与 manager fixture），不能相加当独立测试总数。

### Depth 与 deletion test

- **迁移编排**：删除后 App `storage_migration.rs`/`server_core.rs`、`storage/mod.rs`、`command.rs` 与全部迁移/恢复测试要重实现 journal 阶段、源身份、lease、rename、恢复顺序、descriptor 发布与 completion receipt。Depth 成立；且它依赖 parity helper，不能单独拆走。
- **Parity/receipt**：删除后 migrate/recover/verify_storage/maintenance 都要重实现流式 128 行批次、sealed payload hydration、哈希编码、逻辑表选择、integrity check。Depth 成立；与迁移编排相互依赖。
- **SQLite copy/compact**：删除后 `maintenance.rs` 要重实现 SQLite backup FFI、锁句柄、256 页步进、deadline、VACUUM INTO、live page 估算、disk reserve、WAL/DELETE 切换与 sync。Depth 成立，且与 migration/parity 零交叉。
- **DatabaseManager 方法**：删除后 App/engine 要重实现 descriptor 投影、迁移源保留/删除前置检查、verify 编排与 fresh hybrid 初始化。Depth 成立；与迁移/parity 共享状态，保留。

### 为什么只拆 copy/compact 组

- 文件确实含多个 job，但 migration 与 parity 相互调用：`migrate_observed`/`recover_observed`/`cancel_migration`/`resume_legacy_migration` 使用 `verify_integrity`/`table_receipts`/`source_identity`；`verify_storage` 使用 `verification_frame_batch`。把 parity 拆出需要把 `source_identity`/`verification_frame_batch` 等私有 helper 放宽到 `pub(super)`，并改多个 sibling import，接口扰动大于收益。
- copy/compact 三件套有清晰边界：只被 `storage/maintenance.rs` 使用；不调用 journal/migration/parity helper；已是 `pub(super)`；迁入私有 `storage/sqlite_copy.rs` 不需要改 `storage/mod.rs` re-export，也不需要放宽可见性。
- 这是按 job 的 Locality 切片，不是按行数拆；剩余 lifecycle 仍是迁移/parity/manager 的单一 owner 文件。

### 有界切片

**新增** `crates/screenpipe-db/src/storage/sqlite_copy.rs`，保留 3 行 header。

**`storage/mod.rs`**：在 `pub(crate) mod sql;`（`:27`）后增加 `mod sqlite_copy;`；不增加/修改 `pub use lifecycle::{...}`（`:33-38`）。

**迁入**（逐字保留 doc/签名/SQL/锁/同步/日志）：

- `lifecycle.rs:1395-1449` `compact_candidate`（含 doc）
- `:1451-1459` `live_index_bytes`（含 doc）
- `:1687-1761` `copy_sqlite`（含 doc）

新文件约 140 行；`lifecycle.rs` 约剩 1767 行。三个函数保持 `pub(super)`。

**新文件导入**：`storage_error`、`sync_directory`、`HybridStorage`、`sqlx::{Connection, SqlitePool}`、`std::path::PathBuf`；保留 `super::bulk`、`super::faults`、`super::sync_file` 路径。`Connection` 用于 `compact_candidate` 的 `SqliteConnection::close()`。

**旧文件导入保留**：`lifecycle.rs` 中部的 `use sqlx::Connection;`（迁移前 `:1763`）不能删。迁出后，`reconcile_migration_source`、`migrate_observed`、Paused 重试路径与 `new_hybrid` 仍对 `SqliteConnection` 调用 `.close()`，依赖该 trait 导入；它不是被迁组的残留。

**`storage/maintenance.rs`**：

- `use super::{..., lifecycle, sqlite_copy, ...}` 增加 `sqlite_copy`。
- `:286` `lifecycle::live_index_bytes` → `sqlite_copy::live_index_bytes`。
- `:329` `lifecycle::compact_candidate` → `sqlite_copy::compact_candidate`。
- `:397` `lifecycle::copy_sqlite` → `sqlite_copy::copy_sqlite`。
- `:315/:317` 的 `lifecycle::table_receipts` 保持不变。

**非目标**：

- 不移动/拆分 migration 或 parity；不改 `storage/mod.rs` 的 8 fn + 3 type re-export。
- 不放宽任何函数可见性；不改 SQL、事务、阶段顺序、journal/descriptor 写入、锁、sync、错误、日志。
- 不删除任何方法；不新增 trait/抽象/配置；不改 schema/migration/依赖。

**验收前置（接手 Agent 执行）**：

```sh
cargo check -p screenpipe-db
cargo test -p screenpipe-db --lib storage::lifecycle
cargo test -p screenpipe-db --test storage_compaction
cargo test -p screenpipe-db --test hybrid_storage
cargo test -p screenpipe-db --test bulk_storage
cargo test -p screenpipe-db --test in_place_migration
cargo test -p screenpipe-engine --test storage_compaction_api
cargo test -p screenpipe-engine --test retention_lean_test compact_returns_free_pages_to_the_os_after_deletion
git diff --check
git status --porcelain   # 只应有 storage/lifecycle.rs、storage/sqlite_copy.rs、storage/mod.rs、storage/maintenance.rs
```

`--lib storage::lifecycle` 默认跳过 ignored 的百万行 `parity_throughput`；该 benchmark 不在本切片常规验收内，除非另行证明隔离与资源。

**停止条件**：

- 需要改 `storage/mod.rs` re-export 或任何函数可见性。
- `lifecycle.rs` 剩余代码仍引用被移项。
- `maintenance.rs` 改动超出 import 与三处调用。
- 测试筛选无法稳定命中。
- 出现非纯搬运行为 diff。

### 行为线索 C145-B1..B13

- **C145-B1**：journal 阶段为 `Building`/`Ready`/`Paused`/`Active`/`Complete`；`read_journal` 只接受 format 1/2，并校验 descriptor。`durable_json` 先于 rename/activation 的关键点写入，用于中断恢复。
- **C145-B2**：`source_identity` 记录 `db.sqlite` 的 bytes、mtime 与 Unix `(dev,ino)`；migrate/retry/cancel 用它与 journal.snapshot 比较，内容或身份变化则保留双文件并报错。
- **C145-B3**：`reconcile_migration_source` 在打开 manager 前检查 index/active descriptor；对旧重试/凭据 writer 重建的 `db.sqlite`，在 `BEGIN EXCLUSIVE` 下扫描所有非 shadow/非 `sqlite_*`/非 `_sqlx_migrations` 表，只有空库或仅 `secrets` 才允许回收；先调 `SecretStore::recover_legacy_source`，再 `PRAGMA journal_mode=DELETE` 证明无 WAL/reader，写 Paused journal 后才 rename 到 `recovered-{secrets|empty}-source-{uuid}.sqlite`。
- **C145-B4**：`migrate_observed` 对 format 1 的旧 journal，若已有 active descriptor 走 `resume_legacy_migration`，否则 `cancel_migration`；新迁移持 `.storage.lock`、校验 budget、`verify_protection`、检查 working space、打开源库冻结事务取 integrity/receipts/search probes、用 exclusive 连接探测外部 reader、写 `Building` journal、rename 源到 index、`in_place::convert`、置 `Ready`、打开 verification manager 做 `verify_storage` + receipts + search parity、写 report/`storage.json`/`Active`、reopen probe、写 completion receipt、删 journal。
- **C145-B5**：Paused 重试会先 `in_place::recover_recording`（若 index 存在），重新打开当前逻辑数据集、重算 receipts/search probes；若源尚未 rename 且内容已变，则要求 receipts 仍等于 journal.source，否则保留源。之后刷新 journal 再回到 `Building`。
- **C145-B6**：`recover_observed` 先取 `.storage.lock`、`reconcile_migration_source`；若 `db.sqlite` 仍在且 index/descriptor 冲突则报错；否则把 journal 置 Paused，或对已有 index 走 `in_place::recover_recording`、打开 manager probe、再按 journal→descriptor 顺序发布。`pause_interrupted_migration` 只处理未发布 active descriptor 的 format 1 journal。
- **C145-B7**：`cancel_migration` 拒绝已激活 storage；若存在 `storage-maintenance.json` 转 `maintenance::cancel_locked`；只允许 format 1 的 Building/Ready/Paused；校验源库 integrity 与 receipts/snapshot，删 generation 目录与 journal，sync root。
- **C145-B8**：parity 的 `logical_tables` 排除 `sqlite_%` FTS/虚拟表，但保留 `elements`；hybrid `frames` 去掉 5 个 payload 长度/存在列；bulk 表用 `id` 作 key，其余用 `rowid`；按 128 行批次流式读取，sealed frame 经 `frame_payloads(Projection::All)` hydration；哈希编码为 N/I/R/T/B + 长度/字节，行尾 `E`；`verify_integrity` 要求 `PRAGMA integrity_check` 恰好 `ok`，允许旧的悬空 FK。
- **C145-B9**：`compact_candidate` 用 `VACUUM INTO` 生成 `.compacting.sqlite`，先以 live page 数 + `disk_reserve_bytes` 检查可用空间；打开时 `journal_mode=DELETE`，避免旧 WAL 回放到压实后的页布局；关闭连接后 `sync_file`、rename、sync 目录；失败保留源。
- **C145-B10**：`copy_sqlite` 用 SQLite backup API：在 blocking 线程持有 source `LockedSqliteHandle`，256 页一步、deadline 超时返回 `SQLITE_INTERRUPT`，完成后 `sync_file` + sync 目录；目标文件由本线程独占，源连接不跨 await 泄漏。
- **C145-B11**：`new_hybrid` 用 `storage-init.json` 记录未发布 descriptor；若 `storage.json` 已存在则校验一致并删 init 后打开 `db.sqlite`；否则要求空 root，检测 `_hybrid_migrations` catalog，删除不完整 index/-wal/-shm，`new_with_storage` 构造、verify、发布 descriptor、删 init、打开普通 `db.sqlite`。
- **C145-B12**：`retained_migration_source_bytes` 要求 manager 未关闭、无 migration journal、active descriptor 与当前 storage 一致、completion report 的 database_id/generation 匹配、source identity 匹配、且无 `db.sqlite-wal`/`db.sqlite-journal`；`delete_migration_source` 再取 `.storage.lock` 与 manager lease、跑一次 live query、二次核对后删源。
- **C145-B13**：内联测试的 `legacy_receipt` 是冻结的旧 reader/hash oracle，只用于测试与 benchmark；`streaming_parity_matches_existing_receipts_for_every_storage_class` 覆盖 UTF-8/UTF-16le、负数/极值 rowid、TEXT/BLOB/REAL/NULL、`_archive_` 列排除与空表；`parity_throughput` 是 ignored 百万行 benchmark。

### 风险

- 真实 SQLite 迁移、恢复、compaction、lease、ENOSPC、平台文件系统与崩溃恢复未运行；所有测试数字是静态声明计数，acceptance 仍 `not-run`。
- lifecycle.rs 仍约 1767 行，migration 与 parity 仍耦合在同一文件；本切片只移出 copy/compact 组。
- 内联 `parity_throughput` 是 ignored 百万行 benchmark，未运行；不能据此宣称性能或恢复通过。
- 本批未建 spec/branch/worktree，implementation/acceptance/integration 未提升。

---

## 批次结论

- C140：reviewed + refactor；切片 `db/frame_media.rs`，12 个帧/媒体读取方法，约 386 行；搜索组内部保留。
- C145：reviewed + refactor；切片 `storage/sqlite_copy.rs`，3 个 copy/compact helper，约 140 行；migration/parity/manager 保留。
- 两项均未改产品代码、未运行测试、未建 worktree；queue 只提升 investigation/decision，slice 写计划，implementation/acceptance/integration 保持原状。
- 批次四十后 queue 计数：investigation pending 111 / reviewed 129；decision undecided 111 / keep 111 / refactor 18；implementation not-started 235 / implemented 5；acceptance not-run 235 / passed 4 / blocked 1；integration not-integrated 236 / integrated 4。
