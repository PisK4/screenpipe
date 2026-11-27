<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03 批次：maintenance 删除/保留组与 setup 启动生命周期职责复核

## 版本与结论

2026-11-27。完整读取 `crates/screenpipe-db/src/db/maintenance.rs`（2492 行，blob `f7b34556690efcd6aa81ff072eb4581ba0cc92ba`）与 `crates/screenpipe-db/src/db/setup.rs`（1612 行，blob `9cf8b89909c14ff1bf24ac97fa934fe6bc5a667b`），并核对 `db/mod.rs`、`storage/mod.rs`、`storage/sealing.rs`、`db/privacy_release.rs`、`db/privacy_exports.rs`、engine `retention.rs`/routes、App/Tauri 健康检查 caller、`tests/sqlite_architecture_invariants_test.rs` 与测试文件。

**结论：C136 `maintenance.rs` reviewed + refactor（有界切片 planned，未实施）；C142 `setup.rs` reviewed + keep。**

- 两 blob 均等于产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`；本分支复核 HEAD 为 `526d9923f9eea7ce47c5871f8d207501aa0f2f8b`。
- 本批不建 spec/branch/worktree，不改产品代码、依赖、配置、迁移或测试；两候选 `implementation` 仍 not-started，`acceptance` 仍 not-run，`integration` 仍 not-integrated。
- 全部测试数字都是静态计数，未运行 Cargo、SQLite、HTTP、Tauri、App 或真实录制；不把 refactor/keep 结论或静态计数写成功能验收。

## 证据范围与限制

- 主线程完整阅读两个候选文件；caller 用根目录 `rg` 覆盖 Rust、engine、App/Tauri、capture、audio、SDK、redact、examples 与测试目录。
- C136 另核对 `storage/mod.rs:200-209` 的 HybridStorage 公开字段（`gate`/`leases`/`history`/`file_job`/`closing`）、`storage/sealing.rs:19` 的 `pub(crate) strip_archived_frame_details`、`storage/bulk::mutate_retention_elements`、`db/mod.rs:78-123` 的三个结果类型，以及 `tests/sqlite_architecture_invariants_test.rs:75-97` 对两个文件路径的文本断言。
- C142 另核对 `write_queue.rs` 的写入协调器/健康槽、`storage/lifecycle.rs`/`storage/validation.rs`/`storage/maintenance.rs` 的 `new_with_storage` caller、`screenpipe-sqlite-coordinator` 的 lease/quarantine 语义，以及 App `main.rs`/`recording` 的健康与重启 hook。
- 未读取真实录制、凭据或用户数据；未启动采集、模型、HTTP 服务或 App。

## C136 `crates/screenpipe-db/src/db/maintenance.rs` — reviewed + refactor（切片计划）

**Interface 与职责**

文件没有自己的公开类型，使用 `super::*` 中的 `DatabaseManager`、`DateTime<Utc>`、`SqlxError`、`DeleteTimeRangeResult`（`db/mod.rs:78`）、`EvictMediaResult`（`:105`）、`StripTextResult`（`:119`）等。`DatabaseManager` 上有 25 个 `pub` 方法、1 个 `pub(crate)` 方法、1 个 `pub(super)` 方法、4 个私有方法，另有 3 个 free WAL helper：

- Raw SQL 访问：`query_raw_sql`（`:63-70`）、`query_activity_summary_sql`（`:75-89`）、`execute_raw_sql_write`（`:93-107`）、私有 `raw_sql_on_pool`（`:109-120`）、`pub(super) raw_sql_rows`（`:122-158`）。
- 内容生命周期删除/保留：`delete_time_range`（`:160-364`）、`delete_time_range_local`（`:370-572`）、`evict_media_in_range`（`:583-712`）、`strip_heavy_text_in_range`（`:736-865`）、`estimate_evictable_bytes`（`:871-935`）、`delete_time_range_batch`（`:944-952`）、`delete_retention_time_slice`（`:956-964`）、私有 `delete_time_range_batch_inner`（`:966-1194`）、`cleanup_orphaned_chunks`（`:1200-1235`）、`next_retention_timestamp`（`:1240-1279`）、`get_oldest_timestamp`（`:1283-1299`）、`delete_by_machine_id`（`:1304-1381`）、`count_by_machine_id`（`:1384-1407`）。
- 云归档上传跟踪：`get_unuploaded_video_chunks`（`:1415-1436`）、`get_unuploaded_snapshots`（`:1441-1460`）、`mark_video_chunk_uploaded`（`:1463-1476`）、`mark_snapshot_uploaded`（`:1479-1492`）。
- 数据库健康/维护：`repair_database`（`:1494-1498`）、私有 `planner_diagnostics_root`（`:1500-1516`）、`maintain_planner_statistics`（`:1521-1530`）、`start_wal_maintenance`（`:1539-1620`）、私有 `startup_integrity_pool`（`:1631-1638`）、`pub(crate) spawn_startup_integrity_check`（`:1640-1722`）、`wal_checkpoint`（`:1727-1736`）、`backup_to`（`:1740-1754`）、`compact`（`:1773-1789`）。
- free helper：`WAL_BACKLOG_WARNING_PAGES`（`:8`）、`report_wal_checkpoint`（`:10-38`）、`run_routine_wal_checkpoint`（`:40-49`）、`run_guarded_routine_wal_checkpoint`（`:51-59`）。

删除/保留组的 13 个方法共享同一套 anchor 迁移、NULL 防御、`begin_immediate_with_retry` 与 orphan 清理 helper；它们不调用 raw SQL、云上传、WAL/planner/integrity/backup/compact 项。raw SQL 组依赖 `release_owner` 隐私门控、`consistent_read`/`acquire_read` 与 `storage::sql::validate_resident_query`；健康组依赖 `write_semaphore`、`write_queue_health`、`close_token`、`persistent_failure_hook` 与 `planner_stats`。三组 caller 也不重叠。

**生产 caller**

- Raw SQL：`routes/content.rs:741` 调 `query_raw_sql`；`routes/activity_summary.rs:851/864/866-868` 调 `query_activity_summary_sql`；`retention.rs:689` 调 `execute_raw_sql_write("PRAGMA incremental_vacuum(1000)")`。`raw_sql_rows` 被 `db/privacy_release.rs:1169`、`db/privacy_exports.rs:595/626` 在同一 impl 内使用。
- 删除/保留：`engine/retention.rs:379` 调 `get_oldest_timestamp`、`:483` 调 `next_retention_timestamp`、`:508` 调 `delete_retention_time_slice`、`:550/591` 调 `evict_media_in_range`、`:621` 调 `strip_heavy_text_in_range`、`:674` 调 `cleanup_orphaned_chunks`；`routes/data.rs:60` 调 `delete_time_range_local`、`:63` 调 `delete_time_range`、`:153` 调 `evict_media_in_range`、`:292` 调 `estimate_evictable_bytes`、`:316` 调 `count_by_machine_id`、`:357` 调 `delete_by_machine_id`。`delete_time_range_batch` 在生产侧零 caller，只由 `storage_snapshots.rs`、`orphan_chunk_null_poisoning_test.rs` 使用；`delete_retention_time_slice` 是 retention 调度对 batch 单片的封装。
- 健康/维护：`routes/data.rs:398`、`cli/backup.rs:32` 调 `wal_checkpoint`；`routes/data.rs:464`、`cli/backup.rs:75`、`storage/command.rs:62` 调 `backup_to`；`routes/data.rs:579` 调 `compact`；`setup.rs:618` 调 `spawn_startup_integrity_check`、`:624` 调 `start_wal_maintenance`。
- 云归档上传 4 个方法全仓零引用（含测试、App、MCP、benches）。
- `repair_database` 全仓零 caller；`maintain_planner_statistics` 只有 `planner_stats_tests.rs:623` 直接调用（后台任务在 `start_wal_maintenance` 内直接走 `planner_stats::run_and_report`）。

**测试面（静态计数，未运行）**

- 文件内联 10 项：9 默认 + 1 `#[ignore]`（`production_scheduler_preserves_recording_through_reader_pinned_wal`）；无测试级平台 `cfg`。其中 4 项属于删除/保留组（`retention_oversized_*` 两项经 `check_retention_large_tree` helper，另两项直接调 `delete_retention_time_slice`/`next_retention_timestamp`），2 项属于 raw SQL，4 项属于 WAL/健康。
- 直接调用候选方法的测试函数 174 项，`#[ignore]` 18 项；其中 145 项只是把 `execute_raw_sql_write` 当 fixture（INSERT/UPDATE 测试数据），不是 raw SQL 或本候选行为的验收。
- 删除/保留组直接相关 20 项：外部 16 项（`orphan_chunk_null_poisoning_test` 7、`evict_media_null_chunk_test` 2、`semantic_storage_test` 2、`storage_snapshots.rs` 2、`retention_lean_test` 2、`hybrid_storage.rs` 1）+ 文件内联 4 项，0 ignored。`privacy_release`、`hybrid_storage`、`in_place_migration` 等还有多组测试经 fixture 间接覆盖。
- raw SQL 相关：内联 2 项 + `cancellable_query.rs` 1 项 + `routes/activity_summary.rs` 12 项直接调用/断言；其余多数是 fixture。
- WAL/健康相关：`wal_checkpoint` 9 项、`backup_to` 3 项、`compact` 4 项、`maintain_planner_statistics` 1 项、`start_wal_maintenance` 1 项，另有内联 WAL 4 项（含 1 ignored）。

**为什么 refactor**

文件同时承担四个互不共享 helper 的 job：raw SQL 访问、内容生命周期删除/保留、云归档上传跟踪、数据库健康维护。删除/保留组约占 1250 行、13 个方法，拥有封闭的 anchor 迁移/display_layout/NULL 防御/bulk retention/orphan 清理知识；其 caller 是 engine retention 调度与 data 路由，而 raw SQL caller 是 content/activity-summary 路由，健康组由 setup/backup/诊断路由触发。把删除/保留组迁到私有 `db/retention.rs` 是 Locality 收益：保留/删除 SQL、NULL-in-NOT-IN 防御、逐批 display_layout 规则与 retention 游标集中在一个文件；`maintenance.rs` 保留 raw SQL、云上传历史面与健康维护。Interface 不变，不新增抽象、不缩小公共面。

**Depth / deletion test**

删除 `maintenance.rs` 会把隐私门控的 raw SQL、时间范围/设备级删除事务、媒体驱逐、重文本剥离、retention 游标、WAL PASSIVE 维护、启动 quick_check、backup/VACUUM 与 online repair 拒绝推回 engine 路由、retention 调度、App 与 backup CLI；caller 不会复制同一套 SQL/事务/健康 latch，Depth 成立。切片不改变 Depth，只把删除/保留 job 的 Locality 从混合文件中分离。

**有界切片计划（planned，未实施）**

- 目标布局：新建私有 `crates/screenpipe-db/src/db/retention.rs`（保留仓库 header），`db/mod.rs` 增加 `mod retention;`；`maintenance.rs` 保留其余方法。
- 迁入 `retention.rs`：`maintenance.rs:160-364` 的 `delete_time_range`、`:370-572` 的 `delete_time_range_local`、`:583-712` 的 `evict_media_in_range`、`:736-865` 的 `strip_heavy_text_in_range`、`:871-935` 的 `estimate_evictable_bytes`、`:944-952` 的 `delete_time_range_batch`、`:956-964` 的 `delete_retention_time_slice`、`:966-1194` 的私有 `delete_time_range_batch_inner`、`:1200-1235` 的 `cleanup_orphaned_chunks`、`:1240-1279` 的 `next_retention_timestamp`、`:1283-1299` 的 `get_oldest_timestamp`、`:1304-1381` 的 `delete_by_machine_id`、`:1384-1407` 的 `count_by_machine_id`，以及只服务它们的 import。
- 同时迁入内联测试：`LARGE_RETENTION_FIXTURE` 静态、`retention_oversized_archived_group_keeps_capture_durable`、`retention_oversized_anchor_keeps_identity_and_capture_durable`、`check_retention_large_tree` helper、`retention_preserves_external_parent_references_on_failure`、`retention_cursor_uses_all_streams_and_preserves_time_spelling`，在新文件内组成 `#[cfg(test)] mod retention_tests`。
- 可见性：13 个方法保持原有 `pub`/私有；`retention.rs` 作为 `db` 的子模块，可直接访问 `DatabaseManager` 私有字段与 `storage.history`（`storage/mod.rs:204` 为 `pub`）等公开字段；`begin_immediate_with_retry`、`storage::bulk::mutate_retention_elements`、`strip_archived_frame_details` 均为 `pub`/`pub(crate)`。不需要放宽任何可见性。
- `maintenance.rs` 保留：raw SQL 三件套与 `raw_sql_on_pool`/`raw_sql_rows`（`raw_sql_rows` 是 `pub(super)`，被 privacy release/exports 使用，不迁）、4 个零 caller 的云上传方法（死面，不删不迁）、`repair_database`（架构不变量测试要求该文件仍含 “online SQLite repair is disabled”）、planner 统计、整块 WAL/启动完整性/checkpoint 与三个 free WAL helper、`backup_to`、`compact`。
- 非目标：不改任何删除/驱逐/剥离 SQL、事务顺序、NULL-in-NOT-IN 防御、anchor 迁移、display_layout 保留最新一条、bulk retention 路径、`history` 等待、retention 游标与错误；不移动 raw SQL/云上传/健康维护；不删除死方法；不新增 trait/抽象/配置；不改 schema/migration/依赖。
- 验收前置（接手 Agent 在独立 worktree 执行，本批 not-run）：
  1. `cargo check -p screenpipe-db`
  2. `cargo test -p screenpipe-db --test orphan_chunk_null_poisoning_test`
  3. `cargo test -p screenpipe-db --test evict_media_null_chunk_test`
  4. `cargo test -p screenpipe-db --test semantic_storage_test`
  5. `cargo test -p screenpipe-db --test storage_snapshots`
  6. `cargo test -p screenpipe-db --test hybrid_storage lean_retention_replaces_archived_details_and_preserves_search`
  7. `cargo test -p screenpipe-db --lib db::retention`
  8. `cargo test -p screenpipe-engine --test retention_lean_test`
  9. `cargo test -p screenpipe-engine --lib retention::`
  10. `cargo test -p screenpipe-db --test sqlite_architecture_invariants_test`
  11. `git diff --check`；`git status --porcelain` 只应有 `db/maintenance.rs`（修改）、`db/retention.rs`（新增）、`db/mod.rs`（+`mod retention;`），caller/依赖/配置不应有 diff。
- 停止/重开条件：若需要放宽任何可见性；若 `maintenance.rs` 剩余代码仍引用被移项；若公开方法路径或 caller 必须改动；若 `sqlite_architecture_invariants_test` 因路径断言失败（不得把 `repair_database` 或 `wal_checkpoint(RESTART)` 字样带进/带出 `maintenance.rs`）；若测试筛选无法稳定命中；若出现非纯搬运的行为 diff——停止并退回 keep 或重新评审边界。
- 当前状态：`slice.spec`/`branch`/`worktree` 均为 null；`implementation` 仍 not-started，candidate acceptance 仍 not-run、integration 仍 not-integrated。

**Behavior clues（不在本项修复）**

- C136-B1：四个删除入口（`delete_time_range`、`delete_time_range_local`、`strip_heavy_text_in_range`、`delete_time_range_batch_inner`）各自内联同一套 anchor 迁移：把被范围外帧引用的范围内 anchor 的元素移到 `MIN(id)` 引用帧，重写 `elements_ref_frame_id` 再清空新 anchor 的 ref。`delete_time_range_batch_inner` 在 bulk storage 下改走 `mutate_retention_elements`，其余入口直接 SQL。
- C136-B2：所有范围反连接都显式排除 NULL 的 `frames.video_chunk_id` / `audio_transcriptions.audio_chunk_id`；注释引用 #4843，说明一个范围内 NULL chunk 帧会把 `NOT IN` 子查询整体变成 UNKNOWN，导致删除/估算静默返回 0 文件。搬移必须逐字保留。
- C136-B3：`delete_time_range_batch_inner` 只在 `storage.is_some()` 时等待 `storage.history.write()`（`closing` 取消时返回 `PoolClosed`），用于自动 retention/archive；显式用户删除/本地删除/媒体驱逐不等待历史读页。bulk 路径按帧 id 集合走 `mutate_retention_elements`，非 bulk 路径逐帧 `DELETE`。
- C136-B4：`display_layout` 删除范围内行但保留范围内最新一条；`delete_retention_time_slice` 把 `range_start` 作为 layout 起点，使整个 retention 处理范围只保留最新布局，而其他表仍按批次删除。
- C136-B5：`strip_heavy_text_in_range` 先调 `storage/sealing.rs:19` 的 `strip_archived_frame_details`，再删 elements、清 `accessibility_tree_json`/`text_json`、删 `ui_events`；保留 `full_text`/转录/memories，FTS 由删除触发器同步，清空两个 JSON 不触发 `frames_au`。`frames_stripped` 包含 archived 计数。
- C136-B6：`evict_media_in_range` 只驱逐“所有帧都在范围内”的 chunk，写 `file_path=''` 与 `evicted_at=CURRENT_TIMESTAMP`，快照写 `snapshot_path=NULL`；返回路径由 caller 删除文件。跨越范围的 chunk 保持原样。
- C136-B7：`estimate_evictable_bytes` 对收集到的路径逐个 `tokio::fs::metadata` 求和，只统计存在的文件；SQL 过滤与 `evict_media_in_range` 相同（含 NULL 防御）。
- C136-B8：`delete_time_range` 只收集已上传云（`cloud_blob_id IS NOT NULL` 或 `cloud://`）的 video/snapshot 与本地 audio 文件；`delete_time_range_local` 收集全部本地文件；`delete_time_range_batch` 按 `collect_all_files` 在两种 video 过滤间切换，并把孤儿 chunk 清理推迟到 `cleanup_orphaned_chunks`。
- C136-B9：`next_retention_timestamp` 用 `%Y-%m-%dT%H:%M:%S` 文本范围 + `julianday` 包络取 frames/audio/ui_events 的最小时间，若结果不前进返回 `Protocol` 错误；`get_oldest_timestamp` 只取 frames+audio。
- C136-B10：`delete_by_machine_id` 在一个事务内按 elements→frames→该机器孤儿 video_chunks→按 chunk 删 audio_transcriptions→该机器孤儿 audio_chunks→ui_events 顺序删除，返回空文件列表；`count_by_machine_id` 分别统计 frames 与 audio_chunks 后合并。
- C136-B11：所有删除/驱逐/清理都在 `begin_immediate_with_retry` 的单 writer 事务内提交，失败自动回滚且不触碰文件；`cleanup_orphaned_chunks` 同时触发 semantic orphan cleanup；`accessibility_deleted` 恒为 0（表已被迁移删除）。
- C136-B12：raw SQL 的隐私门控：`query_raw_sql` 在 `release_owner.is_some()` 时直接拒绝；`query_activity_summary_sql` 只在无 release owner 且启用 storage 时校验 `validate_resident_query`；`execute_raw_sql_write` 在 bulk storage 下用 `begin_immediate_with_retry`，否则走 `coordinated_writer`。`repair_database` 永远返回 offline recover 指引；例行 WAL 只用 PASSIVE，启动 RESTART 在 `setup.rs` 恰好一处。

**风险与下一步**

- 真实 SQLite、write queue、Hybrid storage、sealing、retention 调度与并发 reader 均未验证；直接测试为静态计数，acceptance 仍 not-run。
- 切分可能漏 import 或改变私有字段访问；切片要求纯搬移，公开面与 caller 零变化。
- `sqlite_architecture_invariants_test.rs:75-97` 按文件路径断言 `maintenance.rs`/`setup.rs` 的文本；边界必须避开它（repair 拒绝语留在 maintenance，RESTART 只在 setup 一次）。
- 本批不建 spec/branch/worktree，不证明切分后可用；若出现任何可见性放宽或行为 diff，退回 keep。
- 下一步：接手 Agent 从最新 `Master-2` 建独立 worktree，按上述边界实施并写 spec/验收；不顺手修 B1..B12，不删除云上传死面。

## C142 `crates/screenpipe-db/src/db/setup.rs` — reviewed + keep

**Interface 与职责**

文件没有自己的公开类型，使用 `super::*` 中的 `DatabaseManager`、`DbConfig`、`SqlxError`、`ImmediateTx`、`HardFaultReporter`、`WAL_SAFETY_PRAGMAS` 等。接口由 1 个 `pub(crate) fn register_sqlite_extensions`（`:84-105`）、5 个私有 preflight helper（`:9-82`）与 `impl DatabaseManager` 上的 11 个 `pub`/`pub(crate)` 方法与 10 个私有方法组成：

- 构造/关闭：`new`（`:118-127`）、`pub(crate) new_with_storage`（`:129-642`）、`coordinated_writer`（`:110-116`）、`close`（`:655-692`）。
- schema：私有 `sqlx_migrator`（`:694-698`）、`run_migrations`（`:700-746`）、`log_pending_heavy_migrations`（`:751-820`）、`fix_migration_checksums`（`:825-844`）、`ensure_event_driven_columns`（`:850-893`）、`ensure_memories_sync_columns`（`:899-921`）、`ensure_speaker_tables`（`:931-993`）。
- writer 事务入口：`begin_immediate_with_retry`（`:1006-1125`）与私有 `is_nested_transaction_error`/`is_busy_error`（`:1189-1202`）。
- 健康/诊断出口：`pool_stats`（`:1129-1136`）、`pool_limits`（`:1139-1144`）、`write_queue_health`（`:1151-1153`）、`set_database_restart_hook`（`:1158-1165`）、`set_persistent_failure_hook`（`:1168-1170`）、`report_sqlite_error`（`:1176-1178`）、私有 `hard_fault_reporter`（`:1180-1186`）。

文件按严格顺序承担一次性启动所有权：header preflight → manager lease/quarantine reserve → journal 模式转换 → 读/写池 → 启动 RESTART checkpoint → migrations/self-heal → 后台任务 → `close`。`begin_immediate_with_retry` 与 `close`/健康出口共享 `write_semaphore`、`close_token`、`write_queue_health` 与 `persistent_failure_hook`；`run_migrations` 等私有方法被同文件 `shutdown_tests`（`:1231`）直接调用。

**生产 caller**

- `new`：engine/App/capture/audio/SDK/test fixture 共 420 处 `DatabaseManager::new`/`new_with_storage` 文本引用；代表性生产入口 `server_core.rs:452`、`recording.rs:1668`、`recorder-core/platform/recorder.rs:887`、`audio_manager/manager.rs`、`cli/db.rs`。
- `new_with_storage`（`pub(crate)`）：`storage/lifecycle.rs:632/788/900/1020/1084/1152/1182/1343/1887`、`storage/validation.rs:146/226/270/280`、`storage/maintenance.rs:27`、`db/planner_stats_tests.rs:136/158/390/658`。
- `begin_immediate_with_retry`：全仓 174 处，覆盖 `write_queue.rs`、`db/frames.rs`/`audio.rs`/`speakers.rs`/`memories.rs`/`privacy_release.rs`/`privacy_exports.rs`/`tags.rs`/`semantic.rs`/`activity_ledger.rs` 等所有写路径。
- `close`：engine `routes/privacy_release.rs:622`、App `storage_migration.rs:1221/1244`、db 测试 support、`cancellable_query.rs:373` 等。
- `coordinated_writer`：`storage/sealing.rs:101/110/623`、`storage/backup.rs:51`、`storage/maintenance.rs:99/296`、`db/privacy_release.rs:388`、redact `image/worker.rs:642`/`worker/backlog_tests.rs:17`、多组测试。
- 健康出口：`routes/health.rs:1423/1442/2082` 与 `routes/diagnostics.rs:49-50` 调 `pool_stats`/`pool_limits`；App `main.rs:1769`、`recording.rs:1483`、`recording/db_wedge.rs:178` 调 `write_queue_health`/`set_database_restart_hook`；engine bin `screenpipe-engine.rs:865` 调 `set_persistent_failure_hook`；e2e seeds 调 `report_sqlite_error`。
- `register_sqlite_extensions` 只由 `db/mod.rs:479` `pub(crate) use` 后在 `new_with_storage` 内调用；`repair_database` 零生产 caller。

**测试面（静态计数，未运行）**

- 文件内联 7 项，0 ignored：6 项跨平台 + `duplicate_manager_cannot_drop_unix_excl_process_lock` 仅 macOS；macOS 默认 7 项，Linux/Windows 默认 6 项。覆盖 header preflight、双池写屏障、manager lease、启动 hard fault、disk-full 恢复与并发 close。
- 直接调用 setup 专属方法的测试函数 70 项，ignored 13 项，默认 57 项；按方法：`begin_immediate_with_retry` 39、`coordinated_writer` 30、`set_database_restart_hook` 3、`new_with_storage` 2、`report_sqlite_error` 1（存在多方法重叠，唯一函数 70）。
- 另有 242 项测试以 `DatabaseManager::new` 作间接构造；它们是 setup 构造接口的广泛消费面，不代表逐项验证了启动/preflight/migration 语义。
- 多数 setup 语义测试需要真实 SQLite 文件、lease、WAL 与故障注入；本批全部未运行。

**为什么 keep**

`setup.rs` 是 `DatabaseManager` 物理打开/关闭的唯一 owner：启动阶段严格有序且共享同一组状态（关闭 token、writer semaphore、health latch、persistent failure slot、manager lease），任何一步失败都要先把已建池/已取 lease 收回。按 job 拆分（例如把 migrations/self-heal 或 writer 事务入口移出）会把这段启动叙事切成跨文件来回调用，并且 `run_migrations`/`sqlx_migrator`/`ensure_*` 是私有 inherent 方法、被同文件 `shutdown_tests` 直接调用；迁出必须改成 `pub(super)`，与各批约定的“需要放宽可见性即停止”冲突。删除测试失败：删除后所有 caller 都要重新实现 preflight/lease/WAL pragma/checkpoint/migration 顺序/close 的并发关池与 hard-fault latch，Depth 明确成立。`ensure_*` self-heal 与 migrations 未来若继续增长，可作为独立切片重新评审，但当前没有收益覆盖私有 API 与测试耦合代价。

**Depth / deletion test**

接口只有构造/关闭、事务入口、池统计与健康 hook 这几个动作，背后是 VFS/平台选择、WAL safety pragma、单 manager lease、启动 RESTART、sqlx migration、schema self-heal、失败 latch 与并发关池。caller 只需 `DatabaseManager::new`、`close` 与 `begin_immediate_with_retry` 即可获得全部行为；删除模块会把上述知识复制到 engine、App、capture、audio 与 tests。Depth 成立，拆分不增加 leverage。

**Behavior clues（不在本项修复）**

- C142-B1：打开既有文件前只读 100 字节 header：空文件放行；校验 magic、page size（1 表示 65536）、文件长度整除、读写版本、payload fractions、schema format ≤4、encoding ≤3；失败按 hard-fault code 写 coordinator quarantine 并保持源文件不变。
- C142-B2：非内存库先取进程级 manager lease，重复 manager 被拒绝；打开前 arm quarantine reserve，新文件创建后再按物理身份刷新；`recovery::verify_database_before_reopen` 在接纳写入前诊断旧连接代。
- C142-B3：journal 模式在单连接、持有 `write_semaphore` 时预转换；网络卷用 DELETE journal，macOS 非网络卷用 `unix-excl` VFS；所有连接应用 `WAL_SAFETY_PRAGMAS`，storage 或网络卷强制 `synchronous=FULL`；读池 `query_only=ON`，非 macOS 另加 `read_only`；storage 读池最少 2 连接，bootstrap 时读池 lazy、写池 1 连接。
- C142-B4：write queue 以 `write_semaphore`、health、persistent failure slot、close token 与 storage admission gate 启动；迁移前执行恰好一次 `PRAGMA wal_checkpoint(RESTART)`，hard fault 时 latch + close + 返回，普通错误只 warn 继续。
- C142-B5：schema 块：无 storage 时若存在 `_hybrid_migrations` 直接报错；无 storage 或 bootstrap 时跑 sqlx migrations；bootstrap 用 `temp_store=FILE`、progress handler 按 `disk_reserve_bytes` 中止并恢复 temp_store；随后 verify schema、运行 pending feature migrations、`upgrade_resident_frames`/`upgrade_recording`/`ensure_cleanup_indexes`/read hooks/table hooks、catalog verify；hook 变化时重新触达每个写连接；任何 hard fault 都 latch + close。
- C142-B6：后台任务按条件启动：启动 quick_check 仅限非内存文件库；PASSIVE WAL 维护由 `background` 开启；storage maintenance 只在 `background && !bootstrap_storage` 且不存在 `storage-migration.json` 时启动（迁移恢复态不自动重试转换）。
- C142-B7：`close` 在 `release_owner` 分支只关读池；其他分支 cancel `close_token`、锁 storage gate 并 cancel `storage.closing`、取 file_job/leases 后并发关闭写池/读池/protected 池，最后释放 manager lease。
- C142-B8：`run_migrations` 使用 `set_ignore_missing(true)`；checksum mismatch 时更新所有已应用迁移的 checksum 后重跑；随后 self-heal event-driven columns、memories sync columns、speakers/speaker_embeddings 与两个索引；speaker_embeddings 的 `vec_length` CHECK 依赖 sqlite-vec 已注册。
- C142-B9：`begin_immediate_with_retry` 先以 10 秒超时取 writer semaphore（PoolTimedOut），再取 storage admission gate；最多 3 次、每次 3 秒 acquire 写连接；hard fault 立即上报返回；嵌套事务错误先 ROLLBACK 重试，ROLLBACK 失败才 detach；busy 退避 `50ms * attempt`；连接回收类错误 detach 后重试。返回的 `ImmediateTx` 持有 semaphore 与 admission guard。
- C142-B10：`write_queue_health`/`persistent_failure_hook` 按 database path 创建；`set_database_restart_hook` 覆盖 hook，若已 hard-faulted 立即以 `SqliteHardFault` 触发；`report_sqlite_error` 只把 IOERR/CORRUPT/FULL/NOTADB 当作 hard fault；`set_persistent_failure_hook` 兼容旧 write-wedge 名称。
- C142-B11：`register_sqlite_extensions` 注册 bulk hash 扩展，并把 `sqlite3_vec_init` 通过 transmute 适配 SQLite 三参数扩展 ABI；任何失败返回 protocol error。
- C142-B12：`new` 对 `:memory:`/`mode=memory` 跳过路径解析与磁盘 lease；文件库走 `resolve_database_path` 与 `HybridStorage::for_index`。`new_with_storage` 是 storage lifecycle/validation/maintenance 的内部构造入口。

**风险与下一步**

- 真实 SQLite、lease、WAL、迁移、崩溃恢复与平台 VFS 均未验证；所有测试为静态计数，acceptance 仍 not-run。
- 文件 1612 行、启动序列与私有 API 仍是维护成本；当前没有可分离且 caller 不重叠的 job，强拆会要求 `pub(super)` 并打散顺序。
- 下一步：保持 keep；若未来 migrations/self-heal 明显增长或出现独立调用方，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## 批次结论

- C136 为 **reviewed + refactor**，有界切片计划已写入 queue（planned，未实施）：内容生命周期删除/保留组（13 个方法 + 5 项内联测试/helper）迁入私有 `db/retention.rs`，`maintenance.rs` 保留 raw SQL、云上传死面与健康维护，公开方法与 caller 不变。
- C142 为 **reviewed + keep**：有序启动单 owner，私有 migration API 与测试直接耦合，强行拆分需要放宽可见性并打散启动顺序；deletion test 明确成立，暂不拆分。
- 本批不新增 spec/branch/worktree，不改产品代码/依赖/配置/迁移；C136 `slice.spec`/`branch`/`worktree` 仍为 null，`implementation` 仍 not-started，两候选 `acceptance` 仍 not-run、`integration` 仍 not-integrated。
- 真实 Cargo/SQLite/HTTP/Tauri/App 验收均 not-run；不把静态测试计数或结构结论写成功能验收。
