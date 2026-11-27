<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03/G06 批次十五：音频持久化、通知路由与进程退出职责复核

基线：当前计划分支 HEAD `311d8485faf66de7c124609a10b10274f7e3cd49`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C133/C061/C068 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C133 / C061 / C068 reviewed + keep**。本次是静态结构复核，未运行 Cargo、SQLite、Tauri、Axum、macOS AppKit/objc、子进程或真实音频；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-db/src/db/audio.rs` 1054 行（0 项文件内测试）、`apps/screenpipe-app-tauri/src-tauri/src/notifications/routes.rs` 1090 行（27 项文件内 `#[test]`）、`apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs` 1060 行（6 项文件内 `#[test]`，其中 2 项 macOS-only、1 项依赖子进程环境变量）。
- C133 另核对 `screenpipe-audio` 的 live/reconciliation 调用、engine `routes/retranscribe.rs`/`health.rs`/`speakers.rs` 与 `meeting_export.rs`，以及外部测试文件；C061 另核对 `server.rs:345-359` 注册、`notifications/workflow.rs` 对 `NotifyPayload` 与 `prepare` 的使用、`store.rs` 与 `gate` 的分工；C068 另核对 `main.rs`、`tray.rs`、`updates.rs`、`search_only.rs`、`permissions.rs`、`db_recovery_notifications.rs`、`recording/db_wedge.rs`、`commands.rs`、`manual_handoff/macos.rs` 的调用。
- caller 用根目录 `rg` 核对 Rust crate、App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Axum、SQLite、音频、macOS 原生对话框或子进程。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C133 `crates/screenpipe-db/src/db/audio.rs` — reviewed + keep

**Interface 与调用方**

- 公共面（`impl DatabaseManager`）：`insert_audio_chunk`（`:33`）、`find_audio_chunk_id`（`:64`）、`get_or_insert_audio_chunk`（`:71`）、`get_untranscribed_chunks`（`:85`）、`get_reconciliation_candidate_chunks`（`:112`）、`get_reconciliation_candidate_chunk_by_id`（`:144`）、`get_reconciliation_backlog_summary`（`:172`）、`audio_chunk_processing_snapshot`（`:198`）、`has_recent_output_audio`（`:231`）、`get_recent_transcriptions_without_speaker`（`:254`）、`delete_audio_chunk`（`:277`）、`audio_chunk_exists`（`:292`）、`delete_audio_chunks_batch`（`:308`）、`count_audio_transcriptions`（`:341`）、`insert_audio_transcription`（`:355`）、`insert_audio_chunk_and_transcription`（`:427`）、`update_audio_transcription`（`:583`）、`replace_audio_transcription`（`:631`）、`replace_audio_transcriptions`（`:669`）、`record_chunk_outcome`（`:719`）、`reset_chunk_for_retranscription`（`:877`）、`insert_diarization_run_with_segments`（`:898`）、`get_audio_chunks_in_range`（`:981`）、`get_audio_chunks_in_range_for_export`（`:1007`）、`get_audio_chunks_by_ids`（`:1027`）。
- 私有 helper：`duplicate_words`（`:9`）、`speech_interval`（`:19`）、`get_audio_chunk_id`（`:52`）、`has_duplicate_from_other_device`（`:535`）。共享类型/常量来自 `super::*`：`MAX_TRANSCRIPTION_ATTEMPTS`、`DEDUP_TIME_WINDOW_SECS`、`PRE_READ_ATTEMPTS`、`ChunkOutcome`、`ReplacementAudioTranscription`、`UntranscribedChunk`、`AudioChunkInfo`、`AudioChunkProcessingSnapshot`、`NewDiarizationSegment`。
- 生产 caller：
  - live 音频路径 `screenpipe-audio/src/transcription/transcription_result.rs:158/193` 写 chunk+transcription 与 diarization；`handle_new_transcript.rs:45/46` 用 `find_audio_chunk_id` + `record_chunk_outcome`；`audio_manager/manager.rs:1621/2833/2921/3065/3197/3229` 写 chunk、读计数/候选；
  - reconciliation `audio_manager/reconciliation.rs:319/504/545/1013/1051/1072/1162/1220` 走候选、状态机、替换与 diarization；
  - engine `routes/retranscribe.rs:166/249/274/286/517`、`routes/health.rs:1136`、`routes/speakers.rs:246`、`meeting_export.rs:176` 读候选/区间/按 id 与删除 chunk。
- 测试：本文件 0 项 `#[test]`；覆盖在外部：`crates/screenpipe-db/tests/output_audio_liveness_test.rs` 8 项、`continuous_audio_recall_test.rs` 11 项、`speaker_reassignment_test.rs` 29 项、`audio_segment_search_test.rs` 1 项，以及 `screenpipe-audio/src/audio_manager/reconciliation.rs` 测试模块 30 项（静态计数，非全部只测本文件）；另有 benches 与 stress 测试调用写入面。

**职责与关键不变量**

- 单一 job：`audio_chunks`/`audio_transcriptions`/`diarization_*` 的持久化 owner。chunk 的创建/查找/删除、reconciliation 候选与 backlog、转录写入漏斗、状态机、跨设备去重与导出区间读取都在同一张表的同一 owner 后面。
- 写入漏斗合同：所有转录结果最终经过 `record_chunk_outcome`；它在同一事务里写 `audio_transcriptions` 并翻转 `audio_chunks.transcription_status`，避免 sweep 在“行已写入、状态未更新”之间重拾 chunk。
- 状态机合同：`Transcribed` 删除旧行后 `INSERT OR IGNORE` 新段并把状态置 `transcribed`；`Silent` → `silent`，`Duplicate` → `transcribed`（另一设备已转写）；`Failed` 递增 attempts，达到 `MAX_TRANSCRIPTION_ATTEMPTS` 才转 `failed`；`FailedPermanent` 直接 `failed`。
- 空结果合同：空/全空白转录不等于成功 no-op，而是 `Silent`；这是旧 “zombie chunk loop” 的修复，不能回退成 `Ok(0)`。
- 去重合同：`has_duplicate_from_other_device` 用捕获时间 ±`DEDUP_TIME_WINDOW_SECS`、不同设备、最多 50 行；只有词序列完全一致且已知语音区间重叠才判重；偏移缺失允许捕获时间回退，部分/非法偏移不构成删除语音的证据。
- 录制优先合同：`insert_audio_chunk_and_transcription` 的 chunk-id 预读在 read pool 上有界重试；跨设备去重失败 fail open（保留转录），因为丢转录比留一条重复更糟。
- reconciliation 合同：候选只取 `transcription_status='pending'`、`attempts < MAX_TRANSCRIPTION_ATTEMPTS`、时间窗内、非 `cloud://`，按时间升序；`get_untranscribed_chunks` 保留 newest-first 的用户面语义，二者不能合并。
- 规模合同：批量删除每 500 个 id 一组，单事务两组语句，避免 SQLite 变量上限与逐条往返。
- 导出合同：`get_audio_chunks_in_range_for_export` 每个物理 chunk 一行，不 join transcription，避免同一文件被重复混入。

**Depth / deletion test**

- 删除该 Module 会把 chunk/transcription 写入漏斗、状态机、去重、reconciliation 查询、diarization 与批量删除推回 `screenpipe-audio` 的 live/reconciliation 路径以及 engine 的 retranscribe/health/speakers/export；这些调用方共享同一套状态列与 `MAX_TRANSCRIPTION_ATTEMPTS`，分散后无法保证漏斗唯一。
- 文件确实叠了三组 job（chunk 增删读、reconciliation 查询、转录写入漏斗 + diarization + 导出读取），但它们是同一张表的单 owner，`record_chunk_outcome` 是唯一写入漏斗；拆文件会把漏斗与查询分开、迫使私有 helper 与常量跨模块导出，且没有第二 consumer。外部集成测试与 reconciliation 测试直接覆盖这一 Interface，测试面与调用面一致。

**Behavior clues（不在本项修复）**

- C133-B1：`record_chunk_outcome` 是唯一转录写入漏斗；任何绕过它的写入都会让 `transcription_status` 与 `audio_transcriptions` 分叉，sweep 会重拾或漏拾 chunk。
- C133-B2：空转录必须变成 `Silent`；返回成功 no-op 会重新制造永不被处理完的 pending chunk。
- C133-B3：`Duplicate` 记为 `transcribed`，因为本设备虽然跳过了写入，但另一设备已保存文本；不要把它降级成 `silent`。
- C133-B4：`insert_audio_chunk_and_transcription` 的去重失败刻意 fail open；read pool 饱和时丢转录比留一条重复更严重。
- C133-B5：跨设备去重只在词序列完全一致且语音区间重叠时成立；数字、否定或更长句子必须保留。
- C133-B6：`get_untranscribed_chunks`（newest-first）与 reconciliation 候选（oldest-first、状态过滤）是两种语义，不能合并成一个查询。
- C133-B7：chunk 与 transcription 的删除是显式两条语句（无依赖 FK cascade）；批量删除走单事务 500/组，改分批大小要重新核对 SQLite 变量上限。
- C133-B8：导出读取按物理 chunk 不 join transcription；改成 join 会让同一音频文件多次混入 MP4。

**风险与下一步**

- 真实 SQLite、write_queue、read pool 饱和、reconciliation sweep、跨设备去重、diarization 与 MP4 导出未运行；本文件 0 项测试、外部覆盖为静态计数，acceptance 仍 not-run。
- 保持单一音频表 owner；若未来出现第二套音频存储后端、reconciliation 迁到独立服务，或转录写入漏斗被非 live 路径复用，再以具体变化重定 seam；B1..B8 不在本项顺手修。

## C061 `apps/screenpipe-app-tauri/src-tauri/src/notifications/routes.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`send_notification`（`:150`）、`list`（`:608`）、`mark_read`（`:613`）、`clear`（`:622`）、`mark_one_read`（`:634`）、`dismiss`（`:655`）、`NotifyPayload`（`:678`，含 announcement 与 source 字段）、`ANNOUNCEMENT_SURFACES`（`:741`）。
- 私有 helper：`pipe_notifications_enabled(_from_extra)`（`:23/34`）、`pipe_muted(_from_extra)`（`:51/60`）、`pipe_config_denies_notify`（`:79`）、`safe_pipe_dir_name`（`:110`）、`pipe_config_denies_notify_for_producer`（`:129`）、`resolve_transient`（`:494`）、`resolve_notification_source_metadata`（`:519`）、`pipe_name_from_session_id`（`:561`）、`emit_notification_source_marker`（`:571`）、`announcement_from_payload`（`:747`）。
- 生产 caller：`server.rs:345-359` 注册 `POST /notify`、`GET/POST/DELETE /notifications`、`POST /notifications/:id/read`、`DELETE /notifications/:id`；`notifications/workflow.rs:6/49/225/279` 导入 `NotifyPayload` 并调用 `prepare`；`notifications/store.rs` 提供 history 读写与去重插入；`notifications/gate.rs` 提供 master/snooze/quiet 与 repeat 抑制；`commands::deliver_notification_panel` 是共享投递 choke point。
- 文件内 27 项测试（`:768-1090`，静态计数）：pipe 通知开关的 fail-open/显式值、per-pipe mute、pipe.md deny/reader/无规则、native workflow 显式 mute、路径穿越、transient 分类、announcement surface/anchor/survey/cta 透传、source metadata 解析。

**职责与关键不变量**

- 单一 job：App 内通知的 HTTP 边界。`/notify` 负责来源解析、workflow 记账、announcement 短路、投递闸门、按 pipe 过滤、持久化与面板投递；其余 route 只做 history CRUD。
- 顺序合同（`send_notification` 的实际顺序）：来源解析 → workflow WRITER 锁与 ledger/candidates → announcement 短路 → 解析 type/priority/source → `gate::suppressed_now` → `gate::repeat_suppressed_peek` → pipe 通知开关 → pipe.md deny → per-pipe mute → 文件链接重写 → transient 分类 → workflow ledger 落盘 → history 持久化（失败回滚 ledger）→ emit source marker → 异步 `deliver_notification_panel`（5 秒超时）。这个顺序是行为合同，不是实现细节。
- workflow 合同：workflow pipe 的请求在 `WRITER` 下读 catalog/ledger、计算 candidates、按 suppression 规则提前成功返回，并在用户已在 workflow 界面时消费建议但不占用每日打断额度；ledger 在 history 写入失败时回滚到前一份。
- announcement 合同：payload 带合法 `surface`（modal/banner/card/bubble/sidebar）时只 emit `announcement` 事件并返回，不写 history、不受 pipe 开关/master/snooze/quiet 闸门与 repeat 抑制影响；这是第一方产品通信的刻意豁免。
- 闸门合同：master-off/snooze/quiet 在任何 history 写入前丢弃，返回 success=true + “notifications paused”；重复抑制只 `peek`，真正 check-and-record 由 `show_notification_panel` 唯一负责；pipe 通知开关与 mute/deny 都在 history 写入前丢弃。
- fail-open 合同：settings 缺失/解析失败、mutedPipes 缺失/非数组、pipe.md 不可读/不可解析都按“允许通知”处理；宁可多弹一次，不可静默吞掉 pipe 警报。
- 持久化合同：非 transient 先 `store::push` 再投递；重复 id 的 `inserted=false` 返回 “already sent”；transient 只投递不写 inbox 行；priority 只组织 inbox，不允许把通知降级为仅 inbox。
- 投递合同：真正展示在 `tokio::spawn` 中带 5 秒超时调用共享 `deliver_notification_panel`，日志记录真实 `delivery.as_str()`，不假定已展示。

**Depth / deletion test**

- 删除该 Module 会把 `/notify` 的顺序合同、workflow 记账、announcement 短路、四类闸门、pipe 权限/mute 解析、source metadata 与 history CRUD 推回 `server.rs`、`workflow.rs`、`store.rs` 与前端；这些调用方共享同一套顺序与 fail-open 语义，分散后无法保证“何时写 history、何时只投递”。
- 27 项测试固定了最容易静默回归的纯 helper 语义，但 `send_notification` 的顺序本身没有直接测试；这正说明模块应保持集中，而不是拆成多个小文件让顺序更难看出。

**Behavior clues（不在本项修复）**

- C061-B1：`send_notification` 的步骤顺序是合同；workflow ledger、announcement、闸门、pipe 过滤、持久化、投递的先后决定副作用，重排会改变行为。
- C061-B2：repeat 抑制刻意只 `peek`，不在这里记录；`show_notification_panel` 是唯一 check-and-record 点。改成双重记录会把自己的条目当成重复并丢弃高优先级 HTTP 通知。
- C061-B3：announcement 不写 history、不受通知开关/master/snooze/quiet/repeat 约束；这是第一方通信与 pipe 警报的刻意分流。
- C061-B4：settings 与 pipe.md 的读取失败全部 fail open；本地路径检查还会拒绝 `..`、`/`、`\`，不要把失败改成拒绝通知。
- C061-B5：pipe 通知开关只拦 `type=pipe`，per-pipe mute/deny 只要来源解析出 pipe 名就生效；两类过滤范围不同。
- C061-B6：workflow ledger 在 history 写入失败时回滚，但投递阶段失败不回滚已持久化的 inbox 行；历史已写即视为已送达语义。
- C061-B7：transient 由类型/优先级分类，payload 显式 `transient` 可双向覆盖；transient 仍投递，只是不占 inbox 行。
- C061-B8：`store::push` 返回 false 表示重复 id 已存在，route 仍返回 success “already sent”；重复投递不是错误。
- C061-B9：投递日志报告 `delivery.as_str()` 的真实结果，不把 “已请求” 写成 “已展示”；5 秒超时只影响日志，不影响已持久化历史。
- C061-B10：`NotifyPayload` 的 announcement 字段由前端 `parseAnnouncement` 再校验；route 只做 surface 白名单与透传，不在这里决定 cta 合法性。

**风险与下一步**

- 真实 Axum 路由、Tauri emit、settings store、pipe.md 解析、workflow catalog/ledger、history 磁盘与面板投递未运行；27 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 `/notify` 顺序边界；若未来出现第二个投递入口、通知历史换存储后端，或 announcement 与 pipe 通知彻底分流成两个服务，再以具体变化重定 seam；B1..B10 不在本项顺手修。

## C068 `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`run_pre_exit_teardown`（`:179`）、`run_blocking_pre_exit_teardown`（`:211`）、`force_process_exit`（`:235`）、`force_app_relaunch`（`:346`）、`request_app_relaunch`（`:469`）、`request_recovery_relaunch`（`:479`）、`request_prepared_app_relaunch`（`:490`）、`try_recovery_relaunch`（`:457`）、`confirm_and_request_app_quit`（macOS `:711`，其他平台 `:875`）、`request_app_quit`（`:881`）、`request_full_app_quit`（`:890`）、`setup_terminate_interceptor`（macOS `:575`）、`os_session_is_ending`（macOS `:531`）、`home_window_visible`（`:305`）、`take_relaunch_home_visibility`（`:317`）、`configure_relaunch_home`（`:323`）、`is_orderly_shutdown_panic`（`:147`）、`panic_thread_label`（`:155`）、`latch_e2e_sck_relaunch_race`（`:124/144`）、`macos_updater_relaunch_command`（macOS/test `:58`）。
- 状态：`QUIT_REQUESTED`（`:166`）、`OS_SESSION_ENDING`（`:167`）、`QUIT_TEARDOWN_STARTED`（`:170`）、`PENDING_RESTART`（`:175`）、macOS `QUIT_CONFIRM_SHOWING`（`:522`）、`MACOS_UPDATER_RELAUNCH_SETTLE=3s`（`:33`）。
- 生产 caller：`main.rs:378/391/584/592/1038/2021/2036/2039/2054/2062/2064/2067`（启动消费、panic 分类、菜单退出、terminate 拦截、RunEvent::Exit 的 teardown/relaunch/force exit）、`tray.rs:2129/2320`、`updates.rs:142/654/1712`、`server.rs:757`、`search_only.rs:474/510`、`permissions.rs:136/151`、`db_recovery_notifications.rs:143/152/232`、`recording/db_wedge.rs:217/280/287`、`commands.rs:3996`、`manual_handoff/macos.rs:300/413`、`recording.rs:931`。
- 文件内 6 项测试（`:927-1060`，静态计数）：quit 文案 disclose（macOS-only）、relaunch home 子进程往返（依赖 `SCREENPIPE_TEST_RELAUNCH_HOME`）、跨进程只消费一次、Info.plist 提取、updater helper 保留含空格参数（macOS-only）、旧进程存活时取消替换并写诊断（macOS-only）。

**职责与关键不变量**

- 单一 job：进程退出、重启与退出前 teardown 的唯一 owner。所有用户退出、更新重启、恢复重启、OS session 结束与强制退出都从这里汇合。
- `_exit` 合同：Unix 上 `force_process_exit` 直接 `_exit`，绕过 C/C++ atexit/`__cxa_finalize`；原因是 ggml/whisper Metal 全局析构与 ort 环境释放会在 Tauri/TLS 拆除后 abort。非 Unix 回退 `std::process::exit`。
- teardown 合同：先停 capture、再停内嵌 server、最后清 Pi sidecar；`run_blocking_pre_exit_teardown` 在独立线程上用 `PRE_EXIT_TEARDOWN_TIMEOUT` 有界等待，超时仍强制退出；重复 quit 由 `QUIT_TEARDOWN_STARTED` latch 吞掉。
- 重启合同：`force_app_relaunch` 先尝试 spawn 替换进程，失败仍退出；替换进程使用独立进程组，避免 launchd 随旧 job 杀死组；`SCREENPIPE_DATA_DIR` 显式指向原 settings 数据目录；macOS staged update 在最后一刻安装，随后用 3 秒 settle helper 等待旧进程退出，旧进程 100×50ms 内仍存活则 exit 75 取消替换并写 `update-install.log`。
- 窗口状态合同：`SCREENPIPE_RELAUNCH_HOME_VISIBLE` 只被新进程消费一次，普通启动不会继承上一次恢复的窗口偏好；recovery relaunch 保留“用户关掉 home 就不重新弹出”。
- quit 合同：用户 quit 在 `search_only::keep_after_quit` 为真时进入仅搜索模式；否则走完整退出。macOS 的 `applicationShouldTerminate:` 被 swizzle 到 tao delegate：已确认 quit/重启中/OS session 结束时返回 Now，否则取消并路由到 `confirm_and_request_app_quit`。确认框只在有录制意图时出现，提供 Quit / Minimize to Tray / Cancel。
- 恢复保护合同：数据库受保护修复激活时，quit 与 recovery relaunch 都被拒绝并提示，避免在修复中杀进程。
- panic 分类合同：shutdown 期的 Tokio/TLS panic 被识别为有序关闭噪声；线程标签获取用 `catch_unwind`，避免 TLS 已拆除时二次 panic。

**Depth / deletion test**

- 删除该 Module 会把 `_exit`、teardown 顺序、超时、重启进程组、staged update 时机、macOS terminate swizzle、quit 确认与 recovery 保护推回 `main.rs`、`tray.rs`、`updates.rs`、`search_only.rs` 等十余个调用方；这些路径共享同一组原子标志与 teardown 顺序，分散后无法保证“只退出一次、先清理后 `_exit`”。
- 6 项测试固定了 relaunch 环境变量、helper 参数保真与旧进程存活取消等最容易静默回归的语义；quit 文案测试固定了搜索保留披露。测试面与 interface 一致。

**Behavior clues（不在本项修复）**

- C068-B1：`force_process_exit` 在 Unix 必须走 `_exit`；换回 `std::process::exit` 会重新触发 ggml Metal/ort 在 atexit 阶段的 SIGABRT。
- C068-B2：teardown 超时后仍强制退出是刻意行为；不要让“等待清理完成”阻塞用户退出。
- C068-B3：重启替换进程必须独立进程组；launchd 会在旧 job 退出时杀掉整个继承组。
- C068-B4：macOS staged update 只在最后时刻安装；提前安装会让运行中的 bundle 成为孤儿并丢 TCC 归属。
- C068-B5：updater helper 的 3 秒 settle 与 exit 75 取消是防新旧实例重叠的合同；旧进程存活时必须放弃替换并留下诊断。
- C068-B6：`applicationShouldTerminate:` 是 swizzle 到 tao delegate 的；tao 0.35 不实现该 delegate 方法，移除拦截会让 dock/AppleScript quit 无确认直接杀进程。
- C068-B7：OS shutdown/restart/logout 必须直接允许退出；在这里弹确认框会阻塞系统会话结束。
- C068-B8：`QUIT_REQUESTED`/`PENDING_RESTART`/`QUIT_TEARDOWN_STARTED`/`OS_SESSION_ENDING` 各有分工；合并或重用标志会改变 ExitRequested 与 terminate 的分支。
- C068-B9：数据库受保护修复激活时 quit/recovery relaunch 被拒绝；这是防止修复中被杀的保护，不是普通错误。
- C068-B10：`SCREENPIPE_RELAUNCH_HOME_VISIBLE` 只能消费一次；`take_relaunch_home_visibility` 在启动早期调用，漏掉会让恢复重启继承错误窗口状态。
- C068-B11：6 项测试中 2 项仅 macOS、1 项依赖子进程环境；非 macOS 或未设置环境时它们不构成同等覆盖。

**风险与下一步**

- 真实 App 退出、`_exit`、macOS AppKit/objc swizzle、NSAlert、launchd 进程组、staged update、子进程 spawn 与 updater helper 未运行；6 项测试为静态核对，acceptance 仍 not-run。
- 保持单一退出/重启 owner；若未来出现第二套退出路径（如独立 helper 进程负责重启）、Qt/非 Tauri 宿主，或 staged update 拆成独立服务，再以具体变化重定 seam；B1..B11 不在本项顺手修。
