<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03/G05 批次十八：隐私释放收据 owner 与录制配置转换边界职责复核

基线：当前计划分支 HEAD `277a06c5e131a9eabaaa34d00eef36669ec443fe`；产品树 `Master-2@e81e5e300`。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C139/C168 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C139 / C168 reviewed + keep**。本次是静态结构复核，未运行 Cargo、SQLite、Axum、serde、redact worker、React、Tauri 或真实隐私处理；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-db/src/db/privacy_release.rs` 1302 行（0 项文件内测试，49 项外部测试见下）、`crates/screenpipe-engine/src/recording_config.rs` 980 行（19 项文件内测试）。
- C139 另核对 `lib.rs:86`、`db/mod.rs:472` 的导出、`screenpipe-redact/src/worker/release.rs:166-228` 与 `image/worker.rs:399-482` 的 worker 调用、`routes/privacy_release.rs` 的 HTTP 中间件/状态/分页、`routes/frames.rs:81-91`、`routes/search.rs:1176-1200/1661/1688`、`activity_*`、`server.rs:588-620`、App `server_core.rs:510`/`diagnostic_logs.rs:678`、engine binary `:850`；C168 另核对 App `store.rs:2341-2344`、`permissions.rs:1660`、`skills.rs:1091`、`capture_session.rs:141/268/515`、`server_core.rs:573` 与 engine binary/CLI 的调用。
- C139 外部测试：`crates/screenpipe-redact/tests/privacy_release.rs` 43 项（其中 3 项 `#[ignore]` benchmark）、`crates/screenpipe-db/tests/snapshot_compaction_test.rs` 4 项、`crates/screenpipe-engine/src/routes/privacy_release.rs` 2 项 HTTP 端到端（普通 + hybrid）。数量为静态计数，未运行。
- caller 用根目录 `rg` 核对 Rust crate、App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、SQLite、Axum、redact worker、真实隐私处理或构建。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C139 `crates/screenpipe-db/src/db/privacy_release.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`ReleasePolicy`（`:12`，identity/text/images）、`ReleaseJob`（`:19`，kind/id/revision/policy/values/storage_generation）、`ReadyChange`（`:29`）、`ReleasePage`（`:1027`）、`ReleaseQueueStatus`/`ReleaseSurfaceStatus`（`:1224/1232`）、`is_audio_surface`（`:121`）、`text_release_kinds`（`:126`）；受控面 `Surface`/`SURFACES`（`:36/44`）、`certify`（`:969`）。
- 公共方法（按职责分组）：配置/策略 `configure_release`（`:169`）、`release_policy`（`:408`）、`release_policy_generation`（`:1086`）、`release_revocation`（`:920`）、`release_epoch`（`:957`）；工作发现/取件 `release_pending`（`:429`）、`release_pending_aged`（`:437`）、`release_pending_ordered`（`:449`）、`release_job_current`（`:650`）、`defer_release`（`:989`）；发布 `publish_release`（`:657`）、`publish_image_release`（`:1003`）；读取/同步 `release_ready`（`:759`）、`ready_changes`（`:764`）、`protected_reads_enabled`（`:785`）、`protected_reads`（`:791`）、`activity_sources_ready`（`:932`）；导出 `release_export_page`（`:1036`）、`release_export_range_page`（`:1047`）、`refresh_release_export_selection`（`:1103`）；状态 `release_queue_status`（`:1241`）。私有：`schedule_image_maturity`（`:560`）、`discover_release_work`（`:586`）、`protected_read_adapter`（`:900`）、`hydrate_release_export`（`:1164`）、`export_surface`（`:1294`）。
- 生产 caller：redact 文本 worker `screenpipe-redact/src/worker/release.rs:166-228`（current/pending/defer/publish），图片 worker `image/worker.rs:399-482`（aged pending/defer/publish_image）；engine `routes/privacy_release.rs`（status/ready page/middleware）、`routes/frames.rs:81-91`（image readiness）、`routes/search.rs:1176-1200/1661/1688`（epoch/privacy）、`routes/activity_ledger.rs:145/186`、`routes/activity_summary.rs:437/461`、`routes/websocket.rs:290`、`server.rs:588-620`；storage `storage/reader.rs:151/165`；启动配置 App `server_core.rs:510`、`diagnostic_logs.rs:678`、engine binary `:850`。
- 测试：文件内 0 项；外部 49 项（43 redact 隐私释放、4 snapshot compaction、2 HTTP 端到端），其中 3 项 `#[ignore]` benchmark。覆盖 discovery 公平性/有界分页、持久 pending 与晚到完成、编辑/策略变化拒绝陈旧检测、regex 不能冒充模型、导出准入、hybrid sealing、图片年龄/未来时间戳、删除后 id 复用、发布写失败回滚、随机 revision/policy 序列、部分多字段工作跨重启、activity 结构保留、descriptor/本地派生视图、legacy identity 迁移等。

**职责与关键不变量**

- 单一 job：隐私释放收据 owner。它定义 `_privacy_policy`/`_privacy_release`/`_privacy_work`/`_privacy_ready`/`_privacy_discovery` 的 schema 与触发器，负责把“源行被检测完成”变成持久的按 revision 收据，并让所有受保护读取/导出只看到当前策略下已认证的数据。
- 收据合同：`receipt_key` 是本地策略代际；完整模型 identity 只在 policy 行存一次。`configure_release` 只在 identity/text/images 变化时递增 receipt_key 并清 scan/source/discovery；同一策略重启保持收据。`certify` 写入当前 receipt_key、推进 epoch、重建 `_privacy_ready` 行。
- 触发器合同：每个 surface 的 INSERT/UPDATE/DELETE 触发器在释放需求开启或已有收据时把行入 `_privacy_release`（revision+1、policy NULL）并重建 work 行；UPDATE 只监听内容列 + 时间列（exports 的 source_version/template_json/timestamp；memory 的 created_at；bulk elements 的 `_archive_deleted`）；删除把收据置 NULL 并递增 revision；exports 删除直接移除收据。触发器 SQL 未变时不重建，避免无谓 schema lock。
- 契约变更合同：已安装触发器 SQL 变化时 `changed_contract` 会把该 surface 的收据全部置 NULL、revision+1、清 discovery 并推进 epoch/revocation；同一策略下不会误伤。hybrid 的 `_bulk_element_rows` 只在物理表类型为 `table` 时安装触发器；`elements` 虚拟表保持关闭直到 adapter 认证。
- 图片合同：图片收据独立；compaction 的 `snapshot_path` 重定位不使收据失效，但改名或时间变化会失效；`schedule_image_maturity` 把年轻/未来时间戳图片移到未来 deadline，避免忙循环；`publish_image_release` 只接受 `kind=="image"`，先重查 identity/revision/image_required，再写 `image_redacted_at` 并 certify。
- 取件合同：`release_pending_ordered` 先检查策略开关，再按 `_privacy_work` 索引取 ≤256 条；音频 surface（audio/segments）忽略旧 retry deadline（已完成收据簿记，不等旧检测器失败）；图片按年龄过滤并把年轻项推后；frame surface 在 hybrid 下额外读取 storage payload 的 generation/text；返回值必须带 revision 与 policy。
- 发布合同：`publish_release` 要求 values 恰好覆盖 surface 全部列；图片必须走 `publish_image_release`；hybrid frames 必须走 `replace_frame_payload_with_release`，不得直接 UPDATE 归档 payload；事务内重查 identity、未发布 revision、text_required，任一变化返回 false 且整体回滚；成功后为 audio/input/elements 写 `redacted_at`，exports 从 template+text 恢复 released_json，最后 `certify`。
- 读保护合同：`protected_reads` 建立 query_only 适配器池，每个连接安装 temp view；未认证行返回占位文本（activity 任务/动作保留结构，frames 的图片列按 image 收据门控，本地派生 surface 用 `released_json` 字段）。`protected_reads_enabled` 为 true 时原始内部 worker 仍用 owner 读取；消费者读到的是过滤后的适配器。
- 同步/导出门合同：`release_ready` 只认当前 receipt_key 的收据；`ready_changes` 按 `_privacy_ready.sequence` 增量返回；`activity_sources_ready` 要求范围内 frames/input 全部已认证；导出必须由 protected adapter 执行，`export_surface` 只服务 frames/audio/input/memory，派生 surface 走 `privacy_exports`；`refresh_release_export_selection` 只刷新选中 id，不登记新捕获。
- 重试合同：`defer_release` 仅在 kind/id/revision/policy 仍匹配时递增 attempts，retry_at=now+min(3600,30*(attempts+1))，并同步 work deadline；`release_job_current` 是恢复前的廉价有效性检查，原子发布仍会重复验证。

**Depth / deletion test**

- 删除该 Module 会把 schema/触发器、收据 revision、discovery 游标、取件公平性、protected read 视图、导出准入与重试退避推回 redact worker、engine 路由、storage reader 与 App 启动配置；这些调用方共享同一份 `_privacy_policy`/`_privacy_release` 状态，分散后无法保证“未认证数据永不出现在消费者读取中”。
- 49 项外部测试通过同一套 DatabaseManager 公共方法覆盖了取件/发布/策略/导出/重启/混合存储的成功与失败路径；文件内 0 项不代表缺测试，而是测试放在 redact/engine 的跨模块集成层。文件长来自一个持久状态机的完整合同，不是多个不相关 job；没有第二种隐私收据实现需要 seam。

**Behavior clues（不在本项修复）**

- C139-B1：`receipt_key` 是压缩后的本地代际，不是模型 identity；不要把完整 identity 写进每条收据或索引。
- C139-B2：同一 identity/text/images 重启保持收据；只有策略变化才清 discovery 和 scan。把“每次启动都重置”当作安全会让全历史重跑。
- C139-B3：触发器 SQL 变更会主动使旧收据失效；这是覆盖新字段/新触发条件的正确性要求，不是可省略的优化。
- C139-B4：图片的 snapshot_path 重定位刻意不失效收据；改名或时间变化才失效。把 relocation 当内容变化会让compaction 反复触发全量图片重跑。
- C139-B5：图片年龄过滤与 `schedule_image_maturity` 必须在 LIMIT 前生效；否则连续捕获会让成熟积压永远取不到。
- C139-B6：audio/segments 不做 AI 文本释放，worker 仍完成 revision 簿记；不要把音频塞回模型队列。
- C139-B7：发布必须重查 identity/revision/policy；直接 UPDATE 会把策略切换期间检测出的旧结果写回。
- C139-B8：hybrid frames 必须走 generation-aware replacement；直接 UPDATE 会绕过归档 payload/trigger。
- C139-B9：protected read 视图是消费者唯一入口；`release_owner` 为 None 的内部 worker 才能看原始行。不要给 API 路由直接 owner pool。
- C139-B10：导出必须由 protected adapter 执行且只从 `_privacy_ready` 当前收据取数；`refresh_release_export_selection` 不得顺手登记新捕获。
- C139-B11：`defer_release` 的 revision/policy 匹配是防止旧工作覆盖新结果的保护；无条件 `attempts+1` 会让已失效 job 延迟新工作。
- C139-B12：`activity_sources_ready` 是刷新 activity 的前置，不是完整历史的全局保证；它只检查请求范围内 frames/input 的当前收据。

**风险与下一步**

- 真实 SQLite schema/trigger 迁移、query_only 连接、redact worker、HTTP 中间件、导出分页、策略切换与重启未运行；49 项外部测试为静态核对（含 3 项 ignored），acceptance 仍 not-run。
- 保持单一隐私释放收据 owner；若未来出现第二种策略后端、收据需要跨设备同步，或 protected reads 拆成独立服务，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C168 `crates/screenpipe-engine/src/recording_config.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`RecordingConfig`（`:28`，约 90 个字段）、`from_settings`（`:281`，唯一 `RecordingSettings → RecordingConfig` 转换点）、`to_ui_recorder_config`（`:451`）、`to_audio_manager_builder`（`:495`）、`to_vision_manager_config`（`:526`）；私有 `single_language_code`（`:569`）与 `MIN_CAPTURE_MAX_WIDTH=1280`（`:23`）。
- 生产 caller：App `store.rs:2341-2344`、`permissions.rs:1660`、`skills.rs:1091` 调 `from_settings`；`capture_session.rs:141/268/515` 与 `server_core.rs:573` 调三个 builder；engine binary `:923/941/1104` 与 `cli/mod.rs:1352/2341` 同样经 `from_settings`/builder 启动采集。前端不直接导入本文件。
- 文件内 19 项测试（`:580-980`）：recording detail 只改滚动节奏、默认 loopback、semantic context opt-in、LAN 绑定与强制 auth、AEC 单后端、隐私开关到 UI recorder、clipboard 触发与行持久化分离、键盘 opt-in、click 默认与行关闭、vision 过滤/监控/截图/间隔、focused window screenshots、每个 video quality 都原生宽度、capture_max_width 地板、单语言/多语言/未知语言。

**职责与关键不变量**

- 单一 job：settings → 引擎类型化配置的唯一转换边界。它把扁平、字符串化的 `RecordingSettings` 转成 enum/Option/PathBuf，并从同一份配置派生 UI recorder、audio builder 与 vision manager 配置；三个 builder 共享同一组字段与默认值。
- 录音开关合同：`disable_audio` 同时覆盖 `disable_audio` 设置与 `audio_capture_mode=="disabled"`；`disable_timeline` 用 `timeline_cache_disabled()`；`disable_screenshots` 保留 a11y/UI 事件采集，只跳截图/OCR 兜底。
- 引擎映射合同：transcription engine 解析失败回退 `WhisperLargeV3Turbo`；`transcription_mode` 的 smart/batch → Batch，其余 → Realtime；`audio_capture_mode` 的 meetings_only/meetings-only → MeetingsOnly，其余 → Always；`batch_max_duration_secs` 过滤 0；device_tier 解析失败用默认 `DbConfig`/`ChannelConfig`。
- 语言合同：`languages` 去掉 `"default"` 并逐个 parse；live meeting keyterms 来自 vocabulary；`single_language_code` 只在恰好一门可解析语言时强制该语言并规范化为 ISO code，多语言/未知/空都回退多语言。
- 网络合同：`api_auth = settings.api_auth || settings.listen_on_lan`；`listen_on_lan` 绑定 `0.0.0.0`，否则 `127.0.0.1`；即使手改 settings 关闭 api_auth，只要 LAN 打开就强制开启。`api_auth_key` 在转换层为 None，`encrypt_secrets` 为 false（桌面 keychain 由 Tauri 处理）。
- 采集宽度合同：`capture_max_width=0` 保持原生；任何非 0 值至少 1280；`video_quality` 预设不缩小 capture 宽度（OCR 读取捕获帧，不能因存储预设丢字）。
- AEC 合同：`effective_aec_flags()` 把 legacy 布尔和 `aec_mode` 解析成恰好一个有效后端；Screenpipe/macOS/Windows 三路互斥，legacy 冲突时全部关闭。
- UI recorder 合同：钩子保持活着以唤醒 event-driven capture，行持久化按开关关闭——`capture_text/keystrokes` 与 `record_keyboard_events` 分离，clipboard 触发可开而行内容可关，click 钩子恒开而行可关，window focus 恒开；`capture_scroll`、线程优先级、input 后暂停、scroll cadence 来自 recording_detail 或显式 override。
- Vision/audio builder 合同：filters/monitors/incognito/DRM/screenshots/semantic/intervals 原样传递；`capture_on_keystroke` 强制 `Some(true)`；audio builder 传 disabled、chunk duration、Silero VAD、languages、engine、devices、system default、实验/AEC 标志、PII、music filter、modes、meeting streaming、vocabulary、batch duration 与 channel config。
- HD 合同：`hd_recording_default` 三值映射 always/never/其余 Ask；`hd_recording_interval_ms` 原样传入，控制器再做 ≥33ms clamp。

**Depth / deletion test**

- 删除该 Module 会把字符串→enum、LAN 安全默认、AEC 单后端、采集宽度地板、隐私开关到 UI recorder 的分离、语言规范化与 device-tier 默认推回 App 的 store/capture_session/server_core 与 engine binary/CLI；这些调用方共享同一份 settings 语义，分散后会出现多套默认值和互相矛盾的开关组合。
- 19 项测试通过 `from_settings` 与三个 builder 的公共 interface 固定了最容易静默回归的安全/隐私/宽度/语言语义；文件长来自一个配置转换边界，不是多个不相关 job；没有第二种 recording config 实现需要 seam。

**Behavior clues（不在本项修复）**

- C168-B1：`listen_on_lan` 必须强制 `api_auth`，这是防止手改 settings 或旧前端把未认证 API 暴露到局域网的保险；不要在前端或转换层拆开。
- C168-B2：`capture_max_width=0` 是原生，不是“未设置”；非 0 地板 1280 防止 1 像素帧丢录制。
- C168-B3：`video_quality` 不得缩小 capture 宽度；OCR 读取捕获图，低画质预设只影响存储/编码路径。
- C168-B4：`disable_audio` 同时受 capture mode disabled 影响；只改一个布尔会让 UI 与引擎状态不一致。
- C168-B5：UI recorder 的“钩子活、行可关”是 event-driven capture 的前提；把 `capture_keystrokes`/`capture_clicks` 跟着行开关一起关会丢唤醒。
- C168-B6：clipboard 触发与 clipboard 行内容是两个开关；`capture_on_clipboard=true` 可以在 `disable_clipboard_capture=true` 时独立生效。
- C168-B7：`single_language_code` 只在恰好一门可解析语言时强制；多语言用户必须保留自动检测。
- C168-B8：AEC 必须恰好一个后端；legacy 冲突时全部关闭，不要“尽量启用两个”。
- C168-B9：`from_settings` 会同步 `record_while_locked` 到全局原子标志；这是音频循环无配置引用的读取点，不能删。
- C168-B10：`api_auth_key`/`encrypt_secrets` 在引擎侧的固定值依赖桌面 keychain 路径；CLI 侧另有自己的填充逻辑，不要在此猜测密钥来源。

**风险与下一步**

- 真实 App 启动、CLI 启动、采集会话、UI recorder、audio/vision builder 与 settings 反序列化未运行；19 项测试为静态核对，acceptance 仍 not-run。
- 保持单一配置转换边界；若未来出现第二种设置模型（例如远端下发/企业策略）、builder 需要独立版本化，或前端直接构造引擎配置，再以具体变化重定 seam；B1..B10 不在本项顺手修。
