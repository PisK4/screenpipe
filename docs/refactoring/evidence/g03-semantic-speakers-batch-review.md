<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03 批次：semantic 投影/actor 与 speakers 持久化职责复核

## 版本与结论

2026-11-27。完整读取 `crates/screenpipe-db/src/db/semantic.rs`（1402 行，blob `91528824db5234ac67a8d18706a4135c123a581c`）与 `crates/screenpipe-db/src/db/speakers.rs`（1526 行，blob `022e2c8b3e30c6a44e00dc4ba40f5e89929d4431`），并核对 `db/mod.rs`、`crate::lib.rs`、engine 路由/worker/隐私导出/维护路径、audio 调用方与相关测试文件。

**结论：C141 `semantic.rs` reviewed + refactor（有界切片 planned，未实施）；C143 `speakers.rs` reviewed + keep。**

- 两 blob 均等于产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`；本分支复核 HEAD 为 `58727eabb44b42bcc231c8bc373cc16717b94ddd`。
- 本批不建 spec/branch/worktree，不改产品代码、依赖、配置、迁移或测试；两候选 `implementation` 仍 not-started，`acceptance` 仍 not-run，`integration` 仍 not-integrated。
- 全部测试数字都是静态计数，未运行 Cargo、SQLite、HTTP、Tauri、App、ONNX、真实音频或真实录制；不把 keep 或静态计数写成功能验收。

## 证据范围与限制

- 主线程完整阅读两个候选文件；caller 用根目录 `rg` 覆盖 Rust、engine、audio、App/Tauri、examples 与测试目录。
- C141 另核对 `db/mod.rs:477-494` 的模块声明与 re-export、`lib.rs:52-55` 的 crate 级 re-export、`semantic_worker.rs` 的写入/附加/读取路径、`routes/search.rs`、`routes/activity_summary.rs`、`routes/semantic.rs`、`privacy_exports.rs`、`maintenance.rs` 与 `endpoint_test.rs`。
- C143 另核对 `routes/speakers.rs`、`calendar_speaker_id.rs`、`server.rs`、audio 的 `audio_manager/manager.rs`、`audio_manager/reconciliation.rs`、`transcription/transcription_result.rs` 与主要测试文件；`speaker/segment.rs` 的同名 `get_speaker_from_embedding` 是 audio 本地函数，不是 DB 方法 caller。
- 未读取真实录制、音频、凭据或用户数据；未启动采集、模型、HTTP 服务或 App。

## C141 `crates/screenpipe-db/src/db/semantic.rs` — reviewed + refactor（切片计划）

**Interface 与职责**

文件内有 8 个公开类型：

- 投影/查询结果：`SemanticProjectionWriteResult`（`:23-28`）、`SemanticAttachResult`（`:35-38`）、`SemanticCleanupResult`（`:41-44`）、`SemanticFrameContext`（`:47-68`）、`SemanticContextQuery`（`:71-88`）。
- actor 身份：`SemanticActorAlias`（`:90-96`）、`SemanticActor`（`:98-106`）、`SemanticActorReference`（`:108-116`）。

`DatabaseManager` 上有 13 个 `pub async fn`：

- 投影写入/附加/清理：`store_semantic_projection`（`:206-369`）、`attach_semantic_runs_to_frames`（`:381-452`）、`cleanup_orphaned_semantic_data`（`:912-919`）。
- 上下文读取/搜索：`get_frame_semantic_context`（`:454-551`）、`search_semantic_context`（`:555-585`）、`count_semantic_context`（`:589-602`）。
- actor 身份/纠正：`search_semantic_actors`（`:607-641`）、`get_semantic_actor`（`:643-662`）、`create_semantic_actor`（`:664-676`）、`update_semantic_actor_name`（`:678-702`）、`merge_semantic_actors`（`:704-753`）、`reassign_semantic_item_actor`（`:755-802`）、`reassign_semantic_actor_alias`（`:803-861`）。

其余为私有实现：`semantic_search_term`（`:922-930`）、`semantic_context_query_builder`（`:932-1001`）、`ensure_semantic_actor_assignment_in_tx`（`:1003-1076`）、`validated_actor_name`（`:1078-1086`）、`normalize_actor_label`（`:1088-1094`）、`semantic_actor_source_key`（`:1096-1132`）、`semantic_actor_source_label`（`:1134-1142`）、`browser_host`（`:1144-1156`）、`is_directional_actor_label`（`:1158-1163`）、`should_scope_actor_to_conversation`（`:1165-1168`）、`cleanup_orphaned_semantic_data_in_tx`（`:1170-1196`）、`stored_item`（`:1198-1237`）、source-node 编解码（`:1239-1261`）、平台/kind/quality 编解码（`:1263-1324`）与 `duration_micros_i64`（`:1326-1328`）。`cleanup_orphaned_semantic_data_in_tx` 是 `pub(super)`，被 `maintenance.rs:287/492/1219/1324` 在维护事务中直接调用。

**caller**

- 投影写入：`semantic_worker.rs:370` 调用 `store_semantic_projection`；`endpoint_test.rs:1054` 用合成投影做 `/search` 路由测试。
- 运行批附加：`semantic_worker.rs:185` 调用 `attach_semantic_runs_to_frames`。
- 上下文读取：`privacy_exports.rs:612` 在 parsed 导出路径调用 `get_frame_semantic_context`；`search_semantic_context`/`count_semantic_context` 被 `routes/search.rs:1257/1259` 与 `routes/activity_summary.rs:1174/388` 消费。
- actor 纠正：`routes/semantic.rs:78/92/107/125/140` 等调用 7 个 actor 方法；`server.rs:741-750` 注册 `/semantic/actors/*` 路由。
- `cleanup_orphaned_semantic_data` 公开包装没有生产 caller；维护路径只走 `_in_tx` 版本。
- `db/mod.rs:490-494` re-export 8 个公开类型（包括 `SemanticProjectionWriteResult`）；`lib.rs:52-55` 继续向 crate 外导出。没有 App/Tauri 直接调用。

**测试面（静态计数，未运行）**

- 文件内联 1 项：`parsed_sync_does_not_scan_unparsed_capture_history`（`:1334-1401`），用 10,000 行合成 frame、`EXPLAIN QUERY PLAN` 验证 `idx_frames_parsed_timestamp`，并删索引/迁移记录后重开验证 migration 恢复。
- `crates/screenpipe-db/tests/semantic_storage_test.rs` 13 项：4 项超时释放连接、投影去重、缺 frame 回滚、替换投影清理旧 run、actor 启发式可纠正且持久、方向标签按会话隔离、存储增长、批量附加 3 项。
- `semantic_worker.rs` 内联 3 项：`pending_slot_keeps_only_latest_frame`、`unchanged_screen_stores_once_and_batches_later_frames`、`supported_capture_is_parsed_redacted_and_persisted`；后两者直接调用 `get_frame_semantic_context` 校验写入。
- `endpoint_test.rs` 1 项：`test_search_route_returns_parsed_data_without_a_second_read_endpoint`。

**为什么 refactor**

三个职责中，投影写入/附加/清理与上下文读取/搜索共享同一套 schema 编解码：source-node 编解码、`semantic_kind_name`/`parse_semantic_kind`、`identity_quality_name`/`parse_identity_quality`、`platform_name`/`parse_platform` 分别服务写入与读取；`stored_item`、`FrameRunRow`/`StoredItemRow` 又把读路径绑在同一条 JOIN 合同上。按读/写再拆会把成对的 encode/decode 与行结构分到两处，不增加深度。

actor 身份组则是另一条完整合同：`search_semantic_actors`/`get_semantic_actor`/`create_semantic_actor`/`update_semantic_actor_name`/`merge_semantic_actors`/`reassign_semantic_item_actor`/`reassign_semantic_actor_alias` 与 `SemanticActor*` 类型、`hydrate_semantic_actors`、`validated_actor_name`、`normalize_actor_label`、`semantic_actor_source_key`、`semantic_actor_source_label`、`browser_host`、`is_directional_actor_label`、`should_scope_actor_to_conversation` 共同维护“别名 source_key 建立 → 未来观察解析 → 用户纠正”的闭环。把启发式赋值 `ensure_semantic_actor_assignment_in_tx` 留在这组之外，会让该闭环被拆成两个文件；把它留在原文件又需要放宽多个 helper 的可见性。因此切片把整组 actor 身份代码一起搬到私有子模块，只保留一个跨模块入口。

**Depth / deletion test**

删除该文件会把投影 fingerprint/去重/事务、item 版本 fingerprint、run 附加批量、orphan 清理、FTS/partial-index 查询构造、actor alias source_key 与纠正语义推回 `semantic_worker`、`routes/search`、`routes/activity_summary`、`routes/semantic`、`privacy_exports` 与 `maintenance`。这些 caller 不会各自复制同一套 SQL；Depth 成立。切片不改变 Interface，只把 actor 身份 job 的 Locality 集中到一个子模块。

**有界切片计划（planned，未实施）**

- 目标布局：把 `crates/screenpipe-db/src/db/semantic.rs` 改为目录模块 `crates/screenpipe-db/src/db/semantic/mod.rs`，新建私有子模块 `crates/screenpipe-db/src/db/semantic/actors.rs`。`db/mod.rs` 的 `mod semantic;` 与 `pub use self::semantic::{...}` 保持原样；`semantic/mod.rs` 增加 `mod actors;` 并 `pub use self::actors::{SemanticActor, SemanticActorAlias, SemanticActorReference};`，因此 `db/mod.rs` 与 `lib.rs` 的公开路径不变。
- 迁入 `actors.rs`：
  - `semantic.rs:90-96` 的 `SemanticActorAlias`、`:98-106` 的 `SemanticActor`、`:108-116` 的 `SemanticActorReference`；
  - `:181-188` 的 `SemanticActorRow`、`:190-197` 的 `SemanticActorAliasRow`；
  - `:607-861` 的 7 个 actor 公开方法与 `:863-908` 的 `hydrate_semantic_actors`；
  - `:1003-1076` 的 `ensure_semantic_actor_assignment_in_tx`；
  - `:1078-1142` 的 `validated_actor_name`/`normalize_actor_label`/`semantic_actor_source_key`/`semantic_actor_source_label`；
  - `:1144-1168` 的 `browser_host`/`is_directional_actor_label`/`should_scope_actor_to_conversation`；
  - 只服务上述代码的 import（`OaSchema`、`QueryBuilder`、`Sqlite`、`HashMap`、`normalize_e164`、`normalize_email`、`FromRow` 等）。
  - `ensure_semantic_actor_assignment_in_tx` 在新文件中标 `pub(super)`，供 `semantic/mod.rs` 的 `store_semantic_projection` 跨子模块调用。
- `semantic/mod.rs` 保留：`SemanticProjectionWriteResult`、`SemanticAttachResult`、`SemanticCleanupResult`、`SemanticFrameContext`、`SemanticContextQuery`、`FrameRunRow`、`StoredItemRow`、`store_semantic_projection`、`attach_semantic_runs_to_frames`、`get_frame_semantic_context`、`search_semantic_context`、`count_semantic_context`、`cleanup_orphaned_semantic_data`、`semantic_search_term`、`semantic_context_query_builder`、`cleanup_orphaned_semantic_data_in_tx`、`stored_item`、source-node/枚举编解码、`platform_name`/`duration_micros_i64` 与内联测试。`stored_item` 通过 `pub use` 已导入的 `SemanticActorReference` 继续构造引用。
- 唯一的反向依赖：`actors.rs` 需要 `super::platform_name`（`semantic/mod.rs:1263-1269` 的私有 `const fn`）。因为它作为 `semantic` 的子模块，子模块可以访问父模块私有项，所以不需要把 `platform_name` 改成 `pub(super)`。
- 公开面：13 个方法、8 个类型的签名/可见性/错误类型/SQL/事务语义全部不变；`db/mod.rs`、`lib.rs` 与所有 caller 零改动。
- 非目标：不改 actor source_key/normalization/会话隔离语义；不改投影去重、附加、清理或查询构造；不改 `search_semantic_context` 的 N+1 读取、`offset` clamp 或 `cleanup_orphaned_semantic_data` 公开包装；不删除现有公开方法；不新增 trait/抽象/配置；不改 schema/migration/依赖。
- 验收前置（由接手 Agent 在独立 worktree 执行，本批 not-run）：
  1. `cargo check -p screenpipe-db`
  2. `cargo test -p screenpipe-db --lib parsed_sync_does_not_scan_unparsed_capture_history`
  3. `cargo test -p screenpipe-db --test semantic_storage_test`
  4. `cargo test -p screenpipe-engine --lib semantic_worker::tests::`
  5. `cargo test -p screenpipe-engine --test endpoint_test test_search_route_returns_parsed_data_without_a_second_read_endpoint -- --exact`
  6. `git diff --check`；`git status --porcelain` 只应有 `db/semantic.rs`（删除）、`db/semantic/mod.rs`（新增）、`db/semantic/actors.rs`（新增）；`db/mod.rs`、`lib.rs`、caller 与依赖不应有 diff。
- 停止/重开条件：若除 `ensure_semantic_actor_assignment_in_tx` 外还需要放宽第二个项的可见性；若 `super::platform_name` 不可达或需要改父模块可见性；若公开 re-export 路径或 `lib.rs` 必须改变；若剩余代码仍引用被移 helper；若测试筛选无法稳定命中；若出现非纯搬运的行为 diff——停止并退回 keep 或重新评审边界。
- 当前状态：`slice.spec`/`branch`/`worktree` 均为 null；`implementation` 仍 not-started，candidate acceptance 仍 not-run、integration 仍 not-integrated。

**Behavior clues（不在本项修复）**

- C141-B1：`search_semantic_context` 先取页内 frame id，再对每个 frame 调用 `get_frame_semantic_context`（`:578-583`）；一页最多 `MAX_PAGE_SIZE=100`，因此最多 100 次额外读取，且每次调用 `acquire_search_read()` 是独立读取，不是同一快照。
- C141-B2：`limit` 被 clamp 到 `1..=MAX_PAGE_SIZE`，`offset` 直接绑定未 clamp；`count_semantic_context` 复用同一 where 构造但忽略 limit/offset，保持分页总数语义。`SemanticContextQuery::default()` 的 limit=0 会被 clamp 成 1，`Order` 默认 descending。
- C141-B3：`attach_semantic_runs_to_frames` 先查 live run ids，再按 256 个 frame 一块 UPDATE；`missing_run_ids` 在 UPDATE 之后由同一 `run_ids` 计算，因此已删除 run 只报告、不写入，不产生悬空引用；空 attachments 直接返回默认值，不取得写事务。
- C141-B4：`store_semantic_projection` 只在 frame 已有旧 run 且旧 run 与新 run 不同时调用全局 orphan 清理；首次附加不清理。命中 `ON CONFLICT(input_fingerprint)` 的 reused run 会跳过整个 item 插入与 actor 赋值循环，`items_reused` 直接设为条目数。
- C141-B5：`semantic_actor_source_key` 的 app key 依次取 browser host、app_id、executable、display name；故意不包含 parser 选择，避免 exact parser 退化为 family parser 时把同一来源拆成两个 actor。方向性标签或非 email/phone 标签会追加会话 `item_key`；缺父条目时按自身 `item_key` 隔离，key 截断到 1024 字符。
- C141-B6：`merge_semantic_actors` 只迁移 alias 的 `actor_id` 与 item assignment，不合并两个 actor 下同名 alias；`semantic_actor_aliases` 的 UNIQUE 是 `(source_key, normalized_label)`，迁移 actor_id 不触发该唯一键，但保留的 actor 可能同时拥有多个 observed_label 相同的 alias。
- C141-B7：`reassign_semantic_actor_alias` 只把 `assignment_source='heuristic'` 的 item assignment 迁到新 actor，显式 reconciled 的 item 保持；同时更新旧/新 actor 的 `updated_at`。`reassign_semantic_item_actor` 要求 item 存在 observed actor，否则返回 RowNotFound/Protocol，并把 assignment 置为 reconciled。
- C141-B8：`get_frame_semantic_context` 的 frame/run 行与 item 行来自两次独立的 `acquire_search_read()`，不是单一读事务快照；writer 在两读之间提交时，两者可能来自不同代际。
- C141-B9：`semantic_context_query_builder` 显式写出 `f.semantic_run_id IS NOT NULL AND sr.status='handled'` 以命中 partial index；FTS 只在 `q` 经 trim + `sanitize_fts5_query` 后非空时 join；`COUNT(DISTINCT f.id)` 与 `SELECT DISTINCT f.id` 保持分页一致。
- C141-B10：内联测试不是一般功能测试，而是查询计划与 migration 恢复测试：它用 raw SQL 插入 10,000 行、DROP INDEX、删除 `_sqlx_migrations` 记录并重开数据库。
- C141-B11：`ensure_semantic_actor_assignment_in_tx` 在 item 已有 assignment 时直接返回；malformed actor label 被静默跳过，保留 item 的不可变 observed actor，不让整条投影失败；只有新插入/复用 item 且 run 为新时才走 alias 创建。
- C141-B12：`search_semantic_actors` 的 `item_count` 统计 `semantic_item_actors` 行数（不是 distinct run），排序为 `item_count DESC, name COLLATE NOCASE, id`；空查询匹配所有 actor，alias 只按 `observed_label` LIKE 匹配。

**风险与下一步**

- 真实 SQLite、FTS、partial index、迁移、并发读写与 PII 边界均未验证；13+1+3+1 项测试为静态核对，acceptance 仍 not-run。
- 目录模块搬移可能漏 import、改变测试模块路径或破坏 `pub use` 链；切片要求纯搬移，公开面与 caller 零变化。
- 本批不建 spec/branch/worktree，不证明切分后可用；若出现第二个可见性放宽或任何行为 diff，退回 keep。
- 下一步：接手 Agent 从最新 `Master-2` 建独立 worktree，按上述边界实施并写 spec/验收；不顺手修 B1..B12。

## C143 `crates/screenpipe-db/src/db/speakers.rs` — reviewed + keep

**Interface 与 caller**

文件没有自己的公开类型，使用 `super::*` 中的 `DatabaseManager`、`Speaker`、`SpeakerEmbeddingMatch`、`AudioChunksResponse`、`ActiveSpeaker`、`ReassignScope`、`SpeakerReassignment` 等类型。`DatabaseManager` 上有 29 个 `pub async fn`：

- 身份/嵌入生命周期：`insert_speaker`（`:127-158`）、`get_speaker_from_embedding`（`:183-192`）、`match_speaker_from_embedding`（`:200-255`）、`add_embedding_to_speaker`（`:260-329`）、`update_speaker_centroid`（`:334-386`）、`get_named_speakers_with_centroids`（`:390-416`）、`get_all_speakers_with_centroids`（`:421-450`）、`get_active_speakers_in_timerange`（`:455-483`）、`get_dominant_unnamed_input_speaker`（`:489-531`）、`match` 相关的 `find_speaker_by_name`（`:947-954`）、`count_embeddings_for_speaker`（`:957-965`）、`get_embedding_id_for_audio_chunk`（`:968-990`）、`move_embedding`（`:993-1006`）、`find_similar_embedding_ids`（`:1099-1130`）。
- 读取/展示：`get_speaker_by_id`（`:175-181`）、`update_speaker_metadata`（`:160-173`）、`update_speaker_name`（`:533-542`）、`get_audio_chunks_for_speaker`（`:544-571`）、`get_unnamed_speakers`（`:574-672`）、`search_speakers`（`:692-695`）、`search_speakers_limited`（`:697-795`）、`get_similar_speakers`（`:857-931`）、`mark_speaker_as_hallucination`（`:933-942`）。
- 纠正/合并/删除：`merge_speakers`（`:674-690`）、`delete_speaker`（`:797-855`）、`create_speaker_with_name`（`:1081-1095`）、`update_transcriptions_speaker`（`:1012-1078`）、`reassign_speaker`（`:1147-1472`）、`undo_speaker_reassign`（`:1478-1525`）。

私有实现只有 4 个 helper 与 2 个常量：`SPEAKER_REF_TABLES`（`:17-23`，5 张引用表）、`SPEAKER_MATCH_MAX_DISTANCE=0.55`/`SPEAKER_MATCH_MIN_MARGIN=0.08`（`:27-28`）、`classify_speaker_candidates`（`:32-52`）、`repoint_speaker_refs`（`:56-76`）、`record_speaker_undo`（`:80-100`）、`delete_speaker_if_unreferenced`（`:103-124`）。

**生产 caller**

- `routes/speakers.rs`：`get_unnamed_speakers`（`:142`）、`update_speaker_name`（`:179`）、`update_speaker_metadata`（`:190`）、`get_speaker_by_id`（`:200`）、`search_speakers_limited`（`:220`）、`get_audio_chunks_for_speaker`（`:398`）、`delete_speaker`（`:407`）、`mark_speaker_as_hallucination`（`:441`）、`merge_speakers`（`:463`）、`get_similar_speakers`（`:485`）、`reassign_speaker`（`:504`）、`undo_speaker_reassign`（`:555`）。
- `calendar_speaker_id.rs`：`get_similar_speakers`（`:386/452`）、`count_embeddings_for_speaker`（`:403/404/473/474`）、`merge_speakers`（`:421/494`）、`update_speaker_name`（`:497/587/690`）、`update_speaker_metadata`（`:723`）、`get_dominant_unnamed_input_speaker`（`:583`）、`get_active_speakers_in_timerange`（`:676`）、`get_named_speakers_with_centroids`（`:435`）。
- audio：`audio_manager/manager.rs:2529` 调 `get_all_speakers_with_centroids`；`audio_manager/reconciliation.rs:1700` 调 `update_transcriptions_speaker`；`transcription/transcription_result.rs:358/372/375/394` 调 `match_speaker_from_embedding`/`update_speaker_centroid`/`add_embedding_to_speaker`/`insert_speaker`。
- `server.rs:773-781` 注册 speakers 路由；没有 App/Tauri 直接调用 DB 方法。

**死公共面与同名函数**

- `get_embedding_id_for_audio_chunk`、`move_embedding`、`find_similar_embedding_ids` 全仓零引用（含 apps/MCP/HTTP 路径），只存在于本文件。
- `search_speakers` 只有 `tests/db.rs` 使用；生产路由走 `search_speakers_limited`。
- DB 的 `get_speaker_from_embedding` 只有 `tests/db.rs` 与 ignored 的真实音频测试使用；`screenpipe-audio/src/speaker/segment.rs:463` 是另一个同名本地函数，不计入 DB caller。
- 这些是公开能力/兼容面线索，不在本项删除；结构判断不依赖它们是否有 caller。

**测试面（静态计数，未运行）**

- 文件内联 0 项。
- 专用/直接文件：`speaker_reassignment_test.rs` 29 项、`speaker_delete_test.rs` 3 项、`tests/db.rs` 中 13 项（共 42 项）、`audio_search_speaker_join_test.rs` 1 项、`speaker_identity_eval.rs` 4 项、`speaker_identity_gate_test.rs` 11 项、`speaker_identity_gate_real_audio_test.rs` 4 项（全部 `#[ignore]`，需 pyannote/CAM++ ONNX 模型）。
- 间接 fixture：`untranscribed_chunks_test.rs` 1 项、`timeline_live_meeting_test.rs` 3 项、`bulk_storage.rs` 1 项（`speaker_reassignment_matches_sealed_transcripts_inside_transaction`，默认可运行，不在 `storage-fault-injection` cfg 内）。
- `tests/db.rs` 的 13 项覆盖插入/匹配、metadata、by-id、改名、未命名列表与 id 过滤、merge、search 两档、delete 共享 chunk、hallucination、similar。

**职责与关键不变量**

- 单文件是 speaker 持久化 facade：嵌入匹配/质心更新、命名与 hallucination 标记、未命名/相似/活跃 speaker 查询、会议段与转录纠正、merge/delete/undo。
- 最重的不变量是“speaker 行必须活到最后一条引用消失”：`SPEAKER_REF_TABLES` 覆盖 `audio_transcriptions`、`meeting_transcript_segments`、`speaker_embeddings`、`diarization_segments`、`speaker_identity_evidence`；`repoint_speaker_refs` 在 merge/reassign/传播中统一迁移，`delete_speaker_if_unreferenced` 只有在 5 张表都清空后才删 speaker。`reassign_speaker` 的 Phase 4 同一规则避免把仍有转录行的 speaker 删掉。
- 匹配不变量：`classify_speaker_candidates` 取最近两个不同 speaker 的最佳样本；best distance >= 0.55 返回 NoMatch，runner-up margin < 0.08 返回 Ambiguous；`get_speaker_from_embedding` 为历史只读 caller 把 Ambiguous 也映射为 Some(best)，writer 走 `match_speaker_from_embedding` 并在 Ambiguous 时 abstain。
- 写入不变量：所有公开写方法用 `begin_immediate_with_retry` 取得单 writer 事务；`reassign_speaker` 分 Phase 1 改名/纠正、Phase 2 只读统计、Phase 3 吸收相似 speaker、Phase 4 清理旧 speaker；undo payload 只记录 `audio_transcriptions` 与 `meeting_transcript_segments` 的旧 speaker id，undo 会在需要时重建被删的 speaker 行。
- 查询不变量：未命名/相似/搜索列表排除 `cloud://` 与空/`.` 路径，优先最近 3 个音频样本；pick 查询用 `hallucination` 过滤；`search_speakers_limited(false)` 按 name 分组取 MIN(id) 并返回空 metadata；`include_samples=true` 通过 named CTE + 最近 3 条转录构造 `audio_samples` JSON。
- 嵌入不变量：schema 约束 embedding 为 512 维 float blob；`update_speaker_centroid` 用 capped effective count 50 做指数衰减；`add_embedding_to_speaker` 达到上限时替换离质心最近的样本以保持多样性。

**Depth / deletion test**

删除该文件会把 speaker 的事务、5 张引用表迁移顺序、delete-if-unreferenced、undo 重建、嵌入匹配阈值、质心更新、picker 的音频样本 JSON 与会议段同步推回 `routes/speakers`、`calendar_speaker_id`、`screenpipe-audio` 与每个 caller。29 个方法宽，但它们是同一个持久化 facade 的操作，不是多个浅 wrapper：调用方只需知道方法与语义，不需要知道 SQL、FK、合并顺序或 undo 结构；测试也通过同一 inherent Interface 驱动。Depth 成立。

选择 keep 的依据不是行数，而是当前没有 C134 那种“文件名与调用方指向错误责任面、helper 完全不交叉”的证据：speaker 身份、纠正与查询共享 speaker 行/引用表/名称与 hallucination 约定；`SPEAKER_REF_TABLES` 与 delete/repoint helper 横跨 merge、reassign、传播与 undo，拆成多个文件会把同一张引用表清单与删除顺序知识分散，增加导航成本而不增加深度。若未来出现第二个存储 adapter、独立 caller seam，或把 picker/纠正拆成真正不同的 Module，再以具体变化重定。

**Behavior clues（不在本项修复）**

- C143-B1：`delete_speaker`（`:797-855`）内联自己的三表删除清单（`audio_transcriptions`、`speaker_embeddings`、`speakers`），不引用 `SPEAKER_REF_TABLES`，也不处理 `meeting_transcript_segments`、`diarization_segments`、`speaker_identity_evidence`。`meeting_transcript_segments.speaker_id` 是无 FK 的列（迁移 `20260603120000` 注释明确说明），直接删 speaker 后可能留下悬空 speaker_id；`diarization_segments` 声明 `ON DELETE SET NULL`、`speaker_identity_evidence` 声明 `ON DELETE CASCADE`，依赖连接是否启用 FK。该直接删除路径比 merge/reassign 的安全删除覆盖更窄，未在本项修。
- C143-B2：`hallucination` 列由 `20241127220428` 以 `BOOLEAN DEFAULT FALSE` 添加，可空但正常插入为 0。`get_unnamed_speakers`/`search_speakers_limited`/`find_speaker_by_name`/`get_similar_speakers` 使用 `hallucination = 0`（显式 NULL 会被排除），而 `get_named_speakers_with_centroids`/`get_all_speakers_with_centroids`/`get_active_speakers_in_timerange`/`get_dominant_unnamed_input_speaker` 使用 `IS NULL OR = 0`/`COALESCE(...,0)=0`；只有显式写入 NULL 时才会分歧。
- C143-B3：`SPEAKER_MATCH_MAX_DISTANCE=0.55` 只被 `classify_speaker_candidates` 引用；`reassign_speaker` Phase 2 的 `threshold=0.55` 与 `get_similar_speakers` 的 `threshold=0.8` 是独立字面量；`min_absorption_ratio=0.5` 也是局部常量。调整相似度策略必须同时核对这几处。
- C143-B4：`reassign_speaker` 的 undo payload 只覆盖转录与会议段；`repoint_speaker_refs` 迁移的 embedding、diarization_segments 与 speaker_identity_evidence 不在 undo 中恢复。Phase 2 在 `self.pool` 上只读统计，Phase 3 另开写事务，两次之间没有重新校验候选集合。
- C143-B5：`reassign_speaker` 的会议段同步按 exact transcript + `ABS(julianday(timestamp)-julianday(captured_at)) <= 2/86400` 匹配，可能一次更新多个 segment；只选择 `speaker_id IS NULL OR <> target` 的行，避免覆盖已同步值。
- C143-B6：`merge_speakers` 没有 `keep == merge` 的防护，路由也未拒绝相同 id；相同 id 时 repoint 变成 no-op，`delete_speaker_if_unreferenced` 若发现无引用会删除该 speaker，随后 `get_speaker_by_id` 返回错误；有引用时则保留。该边界未在本项修。
- C143-B7：`add_embedding_to_speaker` 达到 `max_stored` 且 speaker 质心为 NULL 时既不插入也不替换，静默 no-op；`update_speaker_centroid` 只有 512×4 字节的旧质心才走衰减，否则把新 embedding 当首样本并把 count 重置为 1；若 embedding 长度不是 512，`zip` 会截断并写出更短的 blob。
- C143-B8：`get_similar_speakers` 必须命中 `RecentAudioPaths`（本地非 cloud、最近 3 条转录），且 `s.hallucination = 0`，所以没有近期本地音频的 speaker 不会出现在结果；`speaker_embedding` 子查询在有多条 embedding 时取任意一条；threshold 是距离 `< 0.8`。
- C143-B9：`get_dominant_unnamed_input_speaker` 只看最近 7 天，要求该窗口内恰好一个 distinct input speaker、非 live engine、总时长 >=2s、没有任何 output 观测、且不在 meeting 时间窗内，并且 distinct audio chunks >= min_count；`calendar_speaker_id` 的自动命名循环随后调用 `update_speaker_name` 并按名字去重。
- C143-B10：`get_unnamed_speakers` 用 `speaker_ids` 长度生成占位符（ids 是整数，值仍 bind），基础查询要求 `hallucination=0`、排除 cloud/空路径、按 speaker 取最近 3 个 timestamp；metadata 用 `json_group_array(DISTINCT json_object(...))` 生成 `audio_samples`。`search_speakers_limited(false)` 按 name 分组并取 MIN(id)，metadata 固定 `'{}'`。
- C143-B11：`update_transcriptions_speaker` 只给 `speaker_id IS NULL` 的 chunk 行填值；若 chunk 已有不同 speaker、diarization 有 overlap/不同 speaker、或多 provider label，它 abstain；live 行还要求所有 live evidence 解析到唯一 identity。唯一生产 caller 是 audio reconciliation。
- C143-B12：`get_speaker_from_embedding` 的 Ambiguous→Some(best) 是历史只读行为；writer 使用 `match_speaker_from_embedding` 并 abstain。两者不能合并成同一语义，除非同步修改 audio 的写入决策。
- C143-B13：`get_all_speakers_with_centroids` 按 id DESC 限 N，未命名 speaker 用 `speaker_{id}` 作为 seed 名；`get_named_speakers_with_centroids` 只返回非空 name、非 hallucination、512×4 质心。`insert_speaker` 创建的 speaker name 为 NULL，但返回的 `Speaker.name` 是空字符串。

**风险与下一步**

- 真实 SQLite、FK 行为、sealed/hybrid 存储、会议段、diarization、ONNX 音频匹配与并发 writer 均未验证；所有测试为静态计数，acceptance 仍 not-run。
- 保持 29 个公开方法、事务边界、`SPEAKER_REF_TABLES` 语义、undo payload、阈值/hallucination 过滤与 caller 不变；不因死公共面或行数删除/拆分。
- B1..B13 不在本项顺手修；若未来要收敛删除路径或清理死方法，应另开有界 cleanup/产品决定，并先确认公共兼容面与迁移历史。
- 下一步：保持 keep；若出现第二个存储 adapter、独立 caller seam 或名称/职责错配，再以具体变化重评。

## 批次结论

- C141 为 **reviewed + refactor**，有界切片计划已写入 queue（planned，未实施）：actor 身份/别名闭环迁入 `db/semantic/actors.rs`，`semantic.rs` 改为 `db/semantic/mod.rs`，公开路径与 caller 不变。
- C143 为 **reviewed + keep**：speaker 持久化 facade 的引用安全/事务/undo 不变量跨多个操作，按 job 拆会分散同一引用表知识；行数与宽 Interface 不构成拆分理由。
- 本批不新增 spec/branch/worktree，不改产品代码/依赖/配置/迁移；C141 的 `slice.spec`/`branch`/`worktree` 仍为 null，两候选 `implementation` 仍 not-started，`acceptance` 仍 not-run，`integration` 仍 not-integrated。
- 真实 Cargo/SQLite/HTTP/Tauri/App/ONNX/音频验收均 not-run；不把静态测试计数或 keep 结论写成功能验收。
