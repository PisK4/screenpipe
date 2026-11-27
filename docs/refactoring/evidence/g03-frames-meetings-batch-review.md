<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03 批次：frames 时间线读模型与 meetings 转录桥职责复核

## 版本与结论

2026-11-27。完整读取 `crates/screenpipe-db/src/db/frames.rs`（1588 行，blob `f362eaf137268f56f24fcf64e91e4e3109a46f5a`）与 `crates/screenpipe-db/src/db/meetings.rs`（1715 行，blob `325d5dafdc2c3a4b2c43be72d32b25d6068b785a`），并核对 `db/mod.rs`、`write_queue.rs`、`storage/reader.rs`、`storage/snapshot.rs`、`storage/validation.rs`、engine routes/worker/cache、audio meeting streaming/reconciliation、App/Tauri caller、迁移与测试文件。

**结论：C135 `frames.rs` reviewed + refactor（有界切片 planned，未实施）；C137 `meetings.rs` reviewed + refactor（有界切片 planned，未实施）。**

- 两 blob 均等于产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`；本分支复核 HEAD 为 `9deb4c810517129547d2f0c5670a464dceacb4b2`。
- 本批不建 spec/branch/worktree，不改产品代码、依赖、配置、迁移或测试；两候选 `implementation` 仍 not-started，`acceptance` 仍 not-run，`integration` 仍 not-integrated。
- 全部测试数字都是静态计数，未运行 Cargo、SQLite、HTTP、Tauri、App、音频或真实录制；不把 refactor 结论或静态计数写成功能验收。

## 证据范围与限制

- 主线程完整阅读两个候选文件；caller 用根目录 `rg` 覆盖 Rust、engine、audio、App/Tauri、benches、examples 与测试目录。
- C135 另核对 `db/mod.rs:343-457` 的 `Level0Row`/`flush_level0_bulk`/`AxRow`/`flush_ax_bulk`、`db/elements.rs` 的 elements 查询面、`storage/reader.rs:232` 的 `pub(crate) frame_payload_previews`、`storage/snapshot.rs:237` 的 `pub(crate) acquire_read`、`write_queue.rs:1854/1860/2230` 的事务内元素写入，以及 `routes/streaming.rs`、`hot_frame_cache.rs`、`video_cache.rs`、`hd_recorder.rs`、`paired_capture.rs`。
- C137 另核对 `meeting_transcript_segments` 迁移（`20260514000000` 的 FK `ON DELETE CASCADE` 与 UNIQUE、`20260603120000` 的 `speaker_id`、`20260719000000` 的 `julianday(captured_at)` 索引、`20260828143000` 的 `session_speaker_id`/`stream_id`）、audio `meeting_streaming/controller.rs`、`audio_manager/reconciliation.rs:716`、engine `meeting_watcher`/`meeting_summary`/routes、App `recording.rs`/`calendar/reminders.rs`。
- 未读取真实录制、音频、凭据或用户数据；未启动采集、模型、HTTP 服务或 App。

## C135 `crates/screenpipe-db/src/db/frames.rs` — reviewed + refactor（切片计划）

**Interface 与职责**

文件没有自己的公开类型，使用 `super::*` 中的 `DatabaseManager`、`FrameWindowData`、`OcrEngine`、`OcrTextBlock`、`TimeSeriesChunk`、`FrameData`、`OCREntry`、`AudioEntry`、`Order` 等。`DatabaseManager` 上有 18 个方法：

- 采集写入：`insert_video_chunk`（`:62-69`）、`insert_video_chunk_with_fps`（`:71-90`）、`insert_frame`（`:99-162`）、`insert_hd_index_frame`（`:171-191`）、`insert_snapshot_frame`（`:200-235`）、`insert_snapshot_frame_with_ocr`（`:696-806`）、`get_next_frame_offset`（`:810-833`）、`insert_frames_with_ocr_batch`（`:921-999`）、`insert_multi_frames_with_ocr_batch`（`:1006-1119`）。
- 元素双写：`pub(crate) insert_ocr_elements`（`:252-433`）、`pub(crate) insert_accessibility_elements`（`:448-684`）；两者依赖 `db/mod.rs:343-457` 的私有行结构与 bulk flusher。
- 迟到 OCR：`insert_ocr_text`（`:840-893`）、`update_frame_text_source`（`:896-914`）。
- 时间线读模型：`find_video_chunks`（`:1128-1140`）、`find_video_chunks_limited`（`:1142-1501`），以及私有 `timeline_audio_range`（`:10-59`）、`DEFAULT_TIMELINE_CHUNK_LIMIT`/`TIMELINE_PREVIEW_CHARS`/`bounded_timeline_limit`（`:1121-1126`）。
- 导入/命名：`create_video_with_frames`（`:1503-1559`）、`update_frame_name`（`:1562-1571`）、`update_video_chunk_frames_names`（`:1574-1587`）。

三个 job 的 helper 无交叉：元素 bulk 行结构只服务元素写入；`timeline_audio_range`/两个常量/`bounded_timeline_limit` 只服务时间线读取；写侧依赖 `write_queue` 与 `replace_frame_payload`，读侧依赖 `consistent_read`、`heavy_read_semaphore`、`frame_payload_previews`。

**生产 caller**

- 写入：`hd_recorder.rs:505` 调 `insert_video_chunk_with_fps`、`:667` 调 `insert_hd_index_frame`；`snapshot_compaction.rs:737` 调 `insert_video_chunk_with_fps`；`paired_capture.rs:750` 调 `insert_snapshot_frame_with_ocr`；`db/accessibility.rs:590` 的封装调 `insert_snapshot_frame_with_ocr`；`routes/content.rs:428` 调 `insert_frame`、`:441` 调 `insert_ocr_text`、`:554` 调 `insert_video_chunk`；`write_queue.rs:1854/1860/2230` 与 `storage/validation.rs:166/169` 在写入事务内静态调用两个元素方法。
- 时间线读取：`routes/streaming.rs:531/858` 调 `find_video_chunks_limited`；`hot_frame_cache.rs:316` 与 `video_cache.rs:494` 调 `find_video_chunks`。
- App/Tauri 没有生产 frames 调用；`e2e/seeds.rs` 的 7 处属于打包 E2E 测试支撑。
- `insert_frames_with_ocr_batch` 在生产侧无 caller，只有 `privacy_stress.rs`、`ocr_elements_bulk_test.rs`、`fts_contention_test.rs` 与 benches 使用；当前采集主路径走 `insert_snapshot_frame_with_ocr`/write queue。

**死公共面**

- `create_video_with_frames`、`update_frame_name`、`update_video_chunk_frames_names`、`update_frame_text_source` 全仓零引用（含测试、App、MCP、benches）。
- `insert_snapshot_frame`（`:198-199`）与 `insert_snapshot_frame_with_ocr`（`:688/695`）有重复的 `#[allow(clippy::too_many_arguments)]`。
- 这些是公共兼容面/历史线索，不在本项删除；结构判断不依赖它们是否有 caller。

**测试面（静态计数，未运行）**

- 文件内联 0 项。
- 直接调用候选方法的测试函数 115 项，其中 `#[ignore]` 7 项（`endpoint_test.rs` 3、`routes/frames.rs` 1、`memory_pressure_test.rs` 1、`db/tests.rs` 1、`timeline_performance_test.rs` 1），默认可运行 108 项。`endpoint_test.rs` 的 `exact_frame_read_error_is_retryable_and_recovers_without_substitution` 带 `#[cfg(unix)]`，默认 macOS 计入，Windows 不计。
- 按职责分：时间线行为（`timeline_performance_test` 12、`timeline_frameless_audio_test` 4、`timeline_live_meeting_test` 3、`timeline_live_meeting_index_test` 1、`timeline_refresh_bug_test` 5、`query_plan_test` 3、`stream_frames_test` 2、`routes/streaming.rs` 1）；元素双写（`ocr_elements_bulk_test` 4、`db/tests.rs` 3、`on_screen_filter_test` 1、`read_schema.rs` 1）；帧/快照写入与压实（`db.rs` 11、`frame_offset_sync_test` 6、`snapshot_compaction_test` 4、`suggestions_frames_table_test` 2、`range_export_frame_sources_test` 2、`storage_snapshots` 1、`semantic_storage_test` 6、`planner_stats_tests` 4、`memory_pressure_test` 1、`fts_contention_test` 1、`db_config_test` 1、`bulk/tests.rs` 1）；搜索/路由以候选写入为 fixture（`endpoint_test` 13、`fts_dots_test` 10、`search_ocr_snapshot_test` 4、`routes/frames.rs` 3、`retention.rs` 3、`semantic_worker.rs` 2）。

**为什么 refactor**

文件同时承担“采集写入 + 元素双写 + 时间线投影读取 + 导入/命名”四类 job，其中时间线读取与写侧没有任何 helper 交叉、caller 也完全不重叠：写侧是 `hd_recorder`/`content`/`paired_capture`/`accessibility`/`snapshot_compaction`，读侧是 `routes/streaming`/`hot_frame_cache`/`video_cache`。把 `find_video_chunks*`、`timeline_audio_range` 与三个时间线私有项迁到 `db/timeline.rs` 是 Locality 收益：时间线的音频区间容错、±15 秒 pad、live/background 去重与 synthetic audio-only frame 规则集中在一个文件；捕获写入与元素双写仍在 `frames.rs`。Interface 不变，不新增抽象、不缩小公共面。

**Depth / deletion test**

删除 `frames.rs` 会把 `write_queue` 提交、snapshot+元素事务、video chunk 查找、时间线三查询与合成帧推回 capture/engine 的各个 caller；它们不会复制同一套 SQL 与事务，Depth 成立。切片不改变 Depth，只把时间线读 job 的 Locality 从写文件中分离。

**有界切片计划（planned，未实施）**

- 目标布局：新建私有 `crates/screenpipe-db/src/db/timeline.rs`（保留仓库 header），`db/mod.rs` 增加 `mod timeline;`；`frames.rs` 保留其余方法。不建目录模块，不改 `db/mod.rs` re-export（本文件没有 crate 级类型 re-export）。
- 迁入 `timeline.rs`：
  - `frames.rs:10-59` 的 `timeline_audio_range`；
  - `:1121-1126` 的 `DEFAULT_TIMELINE_CHUNK_LIMIT`、`TIMELINE_PREVIEW_CHARS`、`bounded_timeline_limit`；
  - `:1128-1140` 的 `find_video_chunks` 与 `:1142-1501` 的 `find_video_chunks_limited`，以及只服务它们的 import。
- 可见性：两个方法是 `pub`、常量/helper 为私有 inherent 项；`timeline.rs` 作为 `db` 的子模块，可直接访问 `DatabaseManager` 的私有字段 `heavy_read_semaphore`（`db/mod.rs:321`）与 `pub(crate)` 的 `consistent_read`/`acquire_read`/`frame_payload_previews`。不需要放宽任何可见性。
- `frames.rs` 保留：全部写入方法、两个 `pub(crate)` 元素方法、`insert_ocr_text`/`update_frame_text_source`、`get_next_frame_offset`、`insert_frames_with_ocr_batch`/`insert_multi_frames_with_ocr_batch`、导入/命名方法与 `db/mod.rs` 的元素 helper 引用关系。
- 非目标：不改时间线 SQL/音频区间/去重/合成帧语义；不移动 `insert_ocr_text` 或 `get_next_frame_offset`；不把元素写入迁去 `elements.rs`；不删除死方法；不新增 trait/抽象/配置；不改 schema/migration/依赖。
- 验收前置（接手 Agent 在独立 worktree 执行，本批 not-run）：
  1. `cargo check -p screenpipe-db`
  2. `cargo test -p screenpipe-db --test timeline_performance_test`
  3. `cargo test -p screenpipe-db --test timeline_frameless_audio_test`
  4. `cargo test -p screenpipe-db --test timeline_live_meeting_test`
  5. `cargo test -p screenpipe-db --test frame_offset_sync_test`
  6. `cargo test -p screenpipe-engine --lib routes::streaming::tests::timeline_fetch_downsamples_after_bounded_db_fetch`
  7. `cargo test -p screenpipe-engine --test timeline_refresh_bug_test`
  8. `git diff --check`；`git status --porcelain` 只应有 `db/frames.rs`（修改）、`db/timeline.rs`（新增）、`db/mod.rs`（+`mod timeline;`），caller/依赖/配置不应有 diff。
- 停止/重开条件：若需要放宽任何可见性（含 `heavy_read_semaphore`）；若 `frames.rs` 剩余代码仍引用被移项；若公开方法路径或 caller 必须改动；若测试筛选无法稳定命中；若出现非纯搬运的行为 diff——停止并退回 keep 或重新评审边界。
- 当前状态：`slice.spec`/`branch`/`worktree` 均为 null；`implementation` 仍 not-started，candidate acceptance 仍 not-run、integration 仍 not-integrated。

**Behavior clues（不在本项修复）**

- C135-B1：`insert_frame` 在写事务外读“最新 video_chunk”与 `MAX(offset_index)+1`，再在事务内插入（`:109-159`）；`get_next_frame_offset` 复用同一读法（`:810-833`）。并发 chunk/帧插入时 offset 可能重复，行为保持现状。
- C135-B2：`insert_snapshot_frame_with_ocr` 的 `full_text`：`text_source='hybrid'` 时把 a11y 与 OCR 以换行拼接，否则优先 a11y、回退 OCR；元素写入通过 `tokio::spawn` 提交 `InsertDeferredElements`（`:782-803`），frame 先可用，元素失败只记日志。
- C135-B3：`insert_ocr_elements` 对 Apple Native level-0 按 80 行批量 flush，对 Tesseract level 1-5 逐行 `RETURNING id` 维持 page→block→paragraph→line→word 层级；解析/写入错误都被吞掉，不阻塞主 OCR 路径（`:252-433`）。
- C135-B4：`insert_accessibility_elements` 从 `sqlite_sequence` 预留连续 id 段，依赖写队列单连接串行；`on_screen` 三态写 0/1/NULL 以兼容 partial index；AX 树按 depth stack 解析 parent，70 行一块插入（`:448-684`）。
- C135-B5：`insert_ocr_text` 在 hybrid storage 下最多重试 3 次 `replace_frame_payload`，generation 改变返回 `storage_error("late OCR generation changed; retry")`；非 storage 路径只在非空时更新 `full_text`/`text_json`；`ocr_engine` 已不再持久化（`:840-893`）。
- C135-B6：`insert_frames_with_ocr_batch` 为空窗口直接返回空；无 video chunk 时 warn 并返回空；`insert_multi_frames_with_ocr_batch` 用单事务写多帧，空 windows 仍插一条 bare frame，同一事务内直接调用 `insert_ocr_elements`；后者忽略 `ocr_engine`（表已退役）（`:921-1119`）。
- C135-B7：时间线三查询并行：frames 限 `clamp(1..=10_000)`，audio/live 限 `clamp((limit*4).max(250))`；三者都排除 `cloud://`，live 段来自 `meeting_transcript_segments` 且 `audio_chunk_id=-id`（`:1166-1289`）。
- C135-B8：live 行与 background 行按时间 ±15 秒去重；音频按 `[audio_start-15s, audio_end+15s]` 贴到所有覆盖帧；窗口内无帧时插入 `offset_index=i64::MIN`、`frame_id=-timestamp_ms` 的 synthetic audio-only frame（`:1351-1487`）。
- C135-B9：`timeline_audio_range` 对非法/缺失 offset 回退到 chunk timestamp + duration（duration 无效再回退 5 秒），不回写源行；`is_live` 时以 timestamp 为 start、`end-start` 为偏移（`:10-59`）。
- C135-B10：`insert_video_chunk` 默认 fps 0.5；`insert_hd_index_frame` 写 `focused=1` 且 `snapshot_path=NULL`，让时间线从 `video_chunks.file_path` + offset 解码（`:62-90`、`:171-191`）。

**风险与下一步**

- 真实 SQLite、write queue、Hybrid storage、时间线并发与合成帧边界均未验证；115 项直接测试为静态计数，acceptance 仍 not-run。
- 切分可能漏 import 或改变私有字段访问；切片要求纯搬移，公开面与 caller 零变化。
- 本批不建 spec/branch/worktree，不证明切分后可用；若出现任何可见性放宽或行为 diff，退回 keep。
- 下一步：接手 Agent 从最新 `Master-2` 建独立 worktree，按上述边界实施并写 spec/验收；不顺手修 B1..B10。

## C137 `crates/screenpipe-db/src/db/meetings.rs` — reviewed + refactor（切片计划）

**Interface 与职责**

文件没有自己的公开类型，使用 `super::*` 中的 `DatabaseManager`、`MeetingRecord`、`MeetingTranscriptSegment`、`NewMeetingTranscriptSegment`（定义在 `db/mod.rs:92`）、`DateTime<Utc>`、`SqlxError` 等。`DatabaseManager` 上有 33 个 `pub async fn`：

- 会议生命周期/日历身份：`insert_meeting`（`:28-37`）、`insert_meeting_with_calendar`（`:45-62`）、`insert_meeting_with_calendar_at`（`:66-101`）、`meeting_id_for_calendar_event`（`:131-142`）、`meeting_calendar_event_id`（`:147-160`）、`meeting_end_reason`（`:164-173`）、`bind_calendar_event`（`:184-218`）、`end_meeting`（`:226-263`）、`reopen_meeting`（`:460-468`）、`close_orphaned_meetings`（`:470-491`）、`has_active_meeting`（`:493-522`）、`get_active_meeting_by_id`（`:524-558`）、`get_most_recent_active_meeting_id`（`:560-589`）、`get_most_recent_active_meeting`（`:591-622`）、`list_meetings`（`:624-692`）、`get_meeting_by_id`（`:694-725`）、`delete_meeting`（`:1377-1386`）、`update_meeting`（`:1389-1455`）、`merge_meetings`（`:1469-1604`）、`split_meeting`（`:1617-1670`）、`find_recent_meeting_for_app`（`:1688-1714`）。
- 会议结束上下文：`get_meeting_typed_text`（`:267-324`）、`get_meeting_edited_files`（`:339-377`）、`end_meeting_with_typed_text`（`:386-452`）。
- 转录段与 live/background 桥：`insert_meeting_transcript_segment`（`:728-754`）、`insert_meeting_transcript_segment_with_identity`（`:757-803`）、`delete_meeting_transcript_segments`（`:805-817`）、`replace_meeting_transcript_segments`（`:819-861`）、`mark_chunks_covered_by_live`（`:878-921`）、`mirror_live_meeting_to_audio_transcriptions`（`:945-1081`）、`backfill_meeting_segment_speakers`（`:1087-1145`）、`count_meeting_transcript_segments`（`:1250-1261`）、`list_meeting_transcript_segments`（`:1263-1375`），以及私有 `resolve_live_segment_chunk_links`（`:1155-1245`）。

私有实现：`is_calendar_event_conflict`（`:9-17`）、`try_insert_meeting`（`:103-128`）。转录段块（`:727-1375`）不调用生命周期方法或 `normalize_timestamp_for_range_query`/`MEETING_END_REASON_*`；生命周期方法也不调用转录段方法。`delete_meeting` 对 segments 的删除依赖迁移 `20260514000000` 的 `ON DELETE CASCADE`。

**生产 caller**

- `meeting_watcher/audio_process`：`mod.rs:128` 调 `close_orphaned_meetings`、`:141` 调 `get_most_recent_active_meeting`、`:317` 调 `meeting_calendar_event_id`；`lifecycle.rs:111/157/175/199/203/207/259/294/353/533/576` 调生命周期与结束上下文；`events.rs:91` 调 `end_meeting_with_typed_text`。
- `meeting_watcher/ui_scan`：`mod.rs:101/110`、`lifecycle.rs:44/241/317/329/338/341/417`、`events.rs:68` 同组调用。
- `meeting_watcher/shared`：`events.rs:40/52` 调 `get_meeting_by_id`/`count_meeting_transcript_segments`；`calendar.rs:410` 调 `meeting_id_for_calendar_event`、`:489` 在 `insert_new_meeting` 调 `insert_meeting_with_calendar`；`:441` 是 `#[cfg(feature = "e2e")]` 的打包 E2E 路径。
- `meeting_summary`：`notes.rs:103/111/114` 调 `get_meeting_by_id`/`update_meeting`；`finalizer.rs:163/338` 调 `get_meeting_by_id`、`:195` 调 `list_meeting_transcript_segments`。
- 路由：`routes/meetings.rs` 30 处调用（含 `get_meeting_by_id` 10、`update_meeting` 3、`list_meetings`/`delete_meeting`/`merge_meetings`/`split_meeting`/`bind_calendar_event`/`reopen_meeting` 等）；`routes/retranscribe.rs:478` 调 `get_meeting_by_id`、`:710` 调 `replace_meeting_transcript_segments`；`routes/websocket.rs:495` 调 `list_meeting_transcript_segments`；`meeting_export.rs:70` 调 `get_meeting_by_id`。
- audio：`meeting_streaming/controller.rs:153/508/516/544/608` 调 `get_most_recent_active_meeting`/`get_meeting_by_id`/`mark_chunks_covered_by_live`/`mirror_live_meeting_to_audio_transcriptions`/`insert_meeting_transcript_segment_with_identity`；`audio_manager/reconciliation.rs:716` 调 `backfill_meeting_segment_speakers`。
- App/Tauri：`recording.rs:456/527` 调 `get_active_meeting_by_id`、`calendar/reminders.rs:408` 调 `get_most_recent_active_meeting`；`e2e/commands.rs:284/375` 是打包 E2E 支撑。
- `screenpipe-audio-eval` 的 `pipeline_replay.rs:603/606` 调 `insert_meeting`/`insert_meeting_transcript_segment`。

**死公共面与仅测试方法**

- `has_active_meeting`、`delete_meeting_transcript_segments` 全仓零引用（含测试、App、MCP）。
- `get_meeting_typed_text`、`get_meeting_edited_files` 只有 `meeting_context_test.rs:102/110` 使用；生产只通过 `end_meeting_with_typed_text` 间接调用。
- 这些是公共兼容面/历史线索，不在本项删除。

**测试面（静态计数，未运行）**

- 文件内联 0 项。
- 直接调用候选方法的测试函数 89 项，其中 `#[ignore]` 2 项（`memory_pressure_test.rs` 1、`db/maintenance.rs` 1），默认可运行 87 项；无测试级平台 `cfg`。
- 按职责分：生命周期/日历/结束语义（`meeting_end_reason_test` 11、`single_open_meeting_invariant_test` 3、`meeting_context_test` 1、`meeting_end_generation_test` 1、`audio_process/tests.rs` 17、`ui_scan/tests.rs` 1、`shared/events.rs` 1、`routes/meetings.rs` 1、`endpoint_test.rs` 1）；转录桥（`timeline_live_meeting_test` 12、`live_coverage_marker_test` 7、`untranscribed_chunks_test` 6、`speaker_reassignment_test` 6、`speaker_identity_eval` 4、`meeting_playback_regression_test` 2、`meeting_transcript_dedup_test` 1、`timeline_live_meeting_index_test` 1）；总结/通知消费（`finalizer.rs` 9、`notes.rs` 1、`audio controller` 1）；压力（`memory_pressure_test` 1 ignored、`maintenance.rs` 1 ignored）。

**为什么 refactor**

文件同时承担“会议行生命周期 + 结束上下文 + 转录段持久化/live 桥”三类 job。生命周期块与转录块没有共享私有 helper：日历冲突重试、end/reopen/merge/split、active 查询与 read-retry 包装只服务会议行；`mark_chunks_covered_by_live`、`mirror_live_meeting_to_audio_transcriptions`、`backfill_meeting_segment_speakers`、`list_meeting_transcript_segments` 与私有 `resolve_live_segment_chunk_links` 共同维护 live↔background 的精确匹配、去重、覆盖标记与设备方向约束。两组 caller 也分属 meeting_watcher/summary/App 与 audio streaming/reconciliation/websocket/retranscribe。把转录块迁到 `db/meeting_transcripts.rs` 是 Locality 收益；Interface 不变，不新增抽象、不缩小公共面。

**Depth / deletion test**

删除 `meetings.rs` 会把会议行事务/日历身份、end/reopen/merge/split、live 覆盖标记、audio mirror、speaker backfill 与转录 list 的 SQL 推回 meeting_watcher、meeting_summary、routes、audio controller 与 App；caller 不会复制同一套 SQL/事务，Depth 成立。切片不改变 Depth，只把 live/background 桥的 Locality 从会议生命周期文件中分离。

**有界切片计划（planned，未实施）**

- 目标布局：新建私有 `crates/screenpipe-db/src/db/meeting_transcripts.rs`（保留仓库 header），`db/mod.rs` 增加 `mod meeting_transcripts;`；`meetings.rs` 保留生命周期与结束上下文。
- 迁入 `meeting_transcripts.rs`：`meetings.rs:727-1375` 的 9 个公开方法与私有 `resolve_live_segment_chunk_links`，即 `insert_meeting_transcript_segment`、`insert_meeting_transcript_segment_with_identity`、`delete_meeting_transcript_segments`、`replace_meeting_transcript_segments`、`mark_chunks_covered_by_live`、`mirror_live_meeting_to_audio_transcriptions`、`backfill_meeting_segment_speakers`、`count_meeting_transcript_segments`、`list_meeting_transcript_segments` 与 `resolve_live_segment_chunk_links`，以及只服务它们的 import。
- 可见性：9 个方法保持 `pub`；私有 helper 留在新文件。`NewMeetingTranscriptSegment` 是 `db/mod.rs:92` 的 `pub struct`，`MeetingTranscriptSegment` 由 `db/mod.rs` 导入，`use super::*;` 即可取得；不需要放宽任何可见性。
- `meetings.rs` 保留：全部插入/日历绑定/end/reopen/close/active/list/get/delete/update/merge/split/find_recent 方法，以及 `get_meeting_typed_text`/`get_meeting_edited_files`/`end_meeting_with_typed_text`；`end_meeting_with_typed_text` 继续在生命周期文件内调用后两者。
- 非目标：不改 live/background 去重、±15 秒窗口、设备方向匹配、mirror 的同一设备回退、speaker backfill 的 exact timestamp/text 语义；不改 SQL/事务/错误；不把结束上下文迁出；不合并或删除方法；不新增 trait/抽象/配置；不改 schema/migration/依赖。
- 验收前置（接手 Agent 在独立 worktree 执行，本批 not-run）：
  1. `cargo check -p screenpipe-db`
  2. `cargo test -p screenpipe-db --test meeting_end_reason_test`
  3. `cargo test -p screenpipe-db --test live_coverage_marker_test`
  4. `cargo test -p screenpipe-db --test timeline_live_meeting_test`
  5. `cargo test -p screenpipe-db --test untranscribed_chunks_test`
  6. `cargo test -p screenpipe-engine --lib meeting_watcher::audio_process::tests::`
  7. `cargo test -p screenpipe-audio meeting_streaming::controller::tests::persisted_live_finals_notify_timeline_with_distinct_turn_ids`
  8. `git diff --check`；`git status --porcelain` 只应有 `db/meetings.rs`（修改）、`db/meeting_transcripts.rs`（新增）、`db/mod.rs`（+`mod meeting_transcripts;`），caller/依赖/配置不应有 diff。
- 停止/重开条件：若需要放宽任何可见性；若 `meetings.rs` 剩余代码仍引用被移 helper/方法；若公开方法路径或 caller 必须改动；若测试筛选无法稳定命中；若出现非纯搬运的行为 diff——停止并退回 keep 或重新评审边界。
- 当前状态：`slice.spec`/`branch`/`worktree` 均为 null；`implementation` 仍 not-started，candidate acceptance 仍 not-run、integration 仍 not-integrated。

**Behavior clues（不在本项修复）**

- C137-B1：`insert_meeting_with_calendar_at` 在唯一键冲突时丢弃 title/attendees/calendar id 重插一次（`:66-101`）；`bind_calendar_event` 以“事务后是否拥有该事件”为返回值，owner 重复绑定是幂等成功，空 id 返回 false（`:184-218`）。
- C137-B2：`end_meeting` 先在事务内读 `meeting_end IS NULL` 作为 `newly_ended`，再用 `COALESCE(meeting_end, ?1)` 保留第一次结束时间；`end_reason` 允许 `explicit_stop` 升级、不允许降级；重复结束返回 false 但仍可能升级原因（`:226-263`）。
- C137-B3：`end_meeting_with_typed_text` 只有 `newly_ended && append_typed_text` 才追加后缀；typed text 取会议窗口内 `event_type='text'` 的前 5000 行拼接后按字符截断 5000；edited files 取 `frames.document_path` DISTINCT 200 行；后缀追加在已有 note 后（`:386-452`）。
- C137-B4：`reopen_meeting` 同时清空 `meeting_end` 与 `end_reason`；`close_orphaned_meetings` 关闭所有 non-manual 开放会议，以及开始超过 30 分钟的 manual 会议，统一标 `auto_end`（`:460-491`）。
- C137-B5：六个 active/list/get 读取方法各自内联 3 次重试 + `should_recycle_sqlite_connection` 时 `conn.detach()` 并退避 50ms×attempt；`list_meetings` 动态拼 WHERE，query 对 title/attendees/note/meeting_app 四个 LIKE 绑定同一小写模式（`:493-725`）。
- C137-B6：`merge_meetings` 以最小 id 为 survivor；start 取 MIN、end 取 MAX（NULL 视为 start）、title 优先 survivor、attendees 大小写不敏感去重、notes 按时间拼接；losers 在同一事务删除，提交后另用读池取回 survivor（`:1469-1604`）。
- C137-B7：`split_meeting` 的 `at` 必须严格落在原 start/end 之间；原行保留元数据并把 end 缩短，新行 `detection_source='split'` 且无 title/attendees/note；事务提交后两次 `get_meeting_by_id` 返回（`:1617-1670`）。
- C137-B8：`find_recent_meeting_for_app` 排除 `explicit_stop` 与 `room_changed`，按 `meeting_end DESC` 取最近一条；生产 caller 固定 120 秒窗口（`:1688-1714`）。
- C137-B9：`mark_chunks_covered_by_live` 只更新会议窗口内、`pending`、且文件名同时含设备名与 `(input|output)` 的 chunk，且附近有 live segment；open meeting 用 now 作为 end；写入 `transcribed`、attempt 时间并清 failure reason；代价是这些 chunk 不再产生 `audio_transcriptions` 行/全局 speaker 证据（`:878-921`）。
- C137-B10：`mirror_live_meeting_to_audio_transcriptions` 在内存中按设备/方向匹配 chunk，优先窗口内，否则回退到最近同设备 chunk 而不丢弃；`INSERT OR IGNORE` 依赖 UNIQUE(audio_chunk_id, transcription)；timestamp 用 segment 的真实 captured_at，speaker_id 保持 NULL；没有同设备 chunk 的 segment 跳过（`:945-1081`）。
- C137-B11：`backfill_meeting_segment_speakers` 只接受 exact julianday timestamp + text + device + direction 且该 segment 无重复候选的 live 行，`COUNT(DISTINCT speaker_id)=1` 才更新；每轮 500 条，索引包络用 0.001 秒抵消毫秒取整；不改已有 speaker_id（`:1087-1145`）。
- C137-B12：`list_meeting_transcript_segments` 用 `meeting_window` CTE 把 live 段与会议窗口内 background 行 UNION；background 行按同设备/同方向/同文本 ±15 秒被 live 抑制，并过滤 hallucination 与 `cloud://`；排序 `captured_at`、live 优先、id（`:1263-1375`）。
- C137-B13：`resolve_live_segment_chunk_links` 只对 `source='live'` 且无 chunk link 的段，在 ±2 秒内按 `(is_input, text)` 匹配 mirror 行，取最近时间差，回填 chunk id/path/start offset；读路径一次批量候选，不回写 segment（`:1155-1245`）。

**风险与下一步**

- 真实 SQLite、FK 级联、live/background 并发写入、speaker identity 与 audio controller 均未验证；89 项直接测试为静态计数，acceptance 仍 not-run。
- 切分可能漏 import 或改变遗留 note 的顺序；切片要求纯搬移，公开面与 caller 零变化。
- 本批不建 spec/branch/worktree，不证明切分后可用；若出现任何可见性放宽或行为 diff，退回 keep。
- 下一步：接手 Agent 从最新 `Master-2` 建独立 worktree，按上述边界实施并写 spec/验收；不顺手修 B1..B13。

## 批次结论

- C135 为 **reviewed + refactor**，有界切片计划已写入 queue（planned，未实施）：时间线读模型迁入 `db/timeline.rs`，`frames.rs` 保留写入/元素双写，公开方法与 caller 不变。
- C137 为 **reviewed + refactor**，有界切片计划已写入 queue（planned，未实施）：转录段/live 桥迁入 `db/meeting_transcripts.rs`，`meetings.rs` 保留会议生命周期与结束上下文，公开方法与 caller 不变。
- 本批不新增 spec/branch/worktree，不改产品代码/依赖/配置/迁移；两候选 `slice.spec`/`branch`/`worktree` 仍为 null，`implementation` 仍 not-started，`acceptance` 仍 not-run，`integration` 仍 not-integrated。
- 真实 Cargo/SQLite/HTTP/Tauri/App/音频验收均 not-run；不把静态测试计数或 refactor 结论写成功能验收。
