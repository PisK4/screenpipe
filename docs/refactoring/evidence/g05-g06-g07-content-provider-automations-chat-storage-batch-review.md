<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05/G06/G07 批次十四：内容 HTTP 表面、Provider 调度投影与聊天文件存储职责复核

基线：当前计划分支 HEAD `b1b3a0948`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C172/C069/C040 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C172 / C069 / C040 reviewed + keep**。本次是静态结构复核，未运行 Cargo、Vitest、React、Tauri、SQLite、ffmpeg、ACP、真实 provider 目录、真实聊天文件或 App；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/routes/content.rs` 852 行（8 项文件内测试）、`apps/screenpipe-app-tauri/src-tauri/src/provider_automations.rs` 1029 行（7 项文件内测试）、`apps/screenpipe-app-tauri/lib/chat-storage.ts` 911 行（3 个直接测试文件共 46 项 Vitest）。
- C172 另核对 `server.rs:31-33/131/752-755/771-772/813-814`、`routes/search.rs:73/424/1024/1673/2766`、`routes/artifacts.rs:20/843/889/903/921/1099`、`routes/memories.rs:15/67/282`、`routes/frames.rs:2029`、`lib.rs:116`；C069 另核对 `main.rs:104/348/382`、`pi.rs:6461`、core `agents/acp/mod.rs:35/78` 与 `runtime.rs:1036/1059/1061/1088/1104`，以及前端面板/绑定/browser mock；C040 另核对 19 个非测试导入方与 `chat-storage.test.ts`、`chat-storage-concurrency.test.ts`、`external-chat-storage.test.ts`。
- caller 用根目录 `rg` 核对 Rust crate、App、packages 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、SQLite、ffmpeg、ACP、真实 provider 目录或真实聊天文件。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C172 `crates/screenpipe-engine/src/routes/content.rs` — reviewed + keep

**Interface 与调用方**

- 公共 DTO 面：`ContentItem`（`:32`，含 `OCR`/`Audio`/`UI`/`Input`/`Memory`/`Parsed`）、`ParsedContent`（`:47`）、`ParsedItem`（`:71`）、`ParsedActorReference`（`:89`）、`MemoryContent`（`:99`）、`TagAutocompleteRequest`（`:115`）、`OCRContent`（`:122`）、`AudioContent`（`:148`）、`UiContent`（`:178`）、`InputContent`（`:195`）、`PaginatedResponse`（`:221`）、`PaginationInfo`（`:227`）、tag 请求/响应（`:234-252`）、`GetTagsBatchRequest/Response`（`:335/340`）、`AddContentRequest`/`AddContentData`/`ContentData`/`FrameContent`/`OCRResult`/`AudioTranscription`/`AddContentResponse`（`:371-418`）、`RawSqlQuery`（`:628`）。
- 路由 handler：`autocomplete_tags`（`:254`）、`add_tags`（`:277`）、`remove_tags`（`:306`）、`get_tags_batch`（`:347`）、`add_to_database`（`:531`）、`execute_raw_sql`（`:722`）、`merge_frames_handler`（`:764`）、`validate_media_handler`（`:783`）。
- 私有 helper：`add_frame_to_db`（`:420`）、`encode_frame_from_file_path`（`:459`）、`write_frames_to_video`（`:466`）、`add_transcription_to_db`（`:494`）、`contains_aggregate`（`:639`）、`validate_raw_sql`（`:660`）；常量 `MAX_SQL_LIMIT=10_000`（`:633`）。
- 生产 caller：`server.rs:31-33` 导入 8 个 handler，`:752-755` 注册 tag 路由，`:771-772` 注册 `/raw_sql` 与 `/add`，`:813-814` 注册 merge/validate；`:131` re-export `ContentItem`/`PaginatedResponse`，`lib.rs:116` re-export `PaginatedResponse`。DTO 被 `search.rs:73`（`AudioContent`/`ContentItem`/`InputContent`/`MemoryContent`/`OCRContent`/`PaginationInfo`）、`artifacts.rs:20`、`memories.rs:15`（`PaginationInfo`）跨路由复用；`frames.rs:2029` re-export `FrameContent`。`rg` 未发现 `add_frame_to_db`/`write_frames_to_video`/`add_transcription_to_db`/`encode_frame_from_file_path` 在本文件之外的 caller。
- 文件内 8 项测试（`:797-852`，静态计数）：无 LIMIT 行查询拒绝、有 LIMIT 允许、无 LIMIT 的 bounded aggregate 允许、GROUP BY 仍要求 LIMIT、EXPLAIN 允许、写语句拒绝、LIMIT 上限、聚合词边界（`ACCOUNT(` 不算 `COUNT(`）。

**职责与关键不变量**

- 单一 job：engine 的内容 HTTP 表面。它把搜索/记忆/工件路由共享的内容 DTO、tag 维护、`/add` 摄取、`/raw_sql` 只读校验与 experimental merge/validate 放在同一路由模块；DTO 是跨路由合同，handler 都挂在同一份 `AppState` 上。
- DTO 合同：`ContentItem`/`PaginationInfo` 被搜索、工件、记忆三个路由复用；`PaginatedResponse` 同时由 `server.rs:131` 与 `lib.rs:116` re-export；字段名、serde tag、`text_source`/`event_source`/`UI` 的弃用说明都是对外 JSON 合同，不能随拆分改。
- `/add` 合同：frames 先插入 video chunk 行，再把帧写成 MP4，最后逐帧入库；video chunk 插入失败直接 500，MP4 写失败也 500，但逐帧 DB 插入失败只记日志并仍返回成功消息。transcription 在 `state.use_pii_removal` 时先 `remove_pii`，然后插入空文件路径的 dummy audio chunk（offset `-1`、设备类型 `Input`）。
- `/raw_sql` 安全合同：history access restricted 时 403（`code=history_access_limited`）；只允许以 SELECT/WITH/EXPLAIN 开头；去掉 `--` 注释行后做大小写不敏感文本检查；EXPLAIN 与无 GROUP BY 的聚合查询不强制 LIMIT；显式 LIMIT 必须 ≤10_000；SQLite 数据库错误返回 400，其他错误 500。
- tag 合同：`content_type` 只接受 `vision`/`audio`，否则 400；autocomplete limit 默认 50，clamp 到 1..100；batch 查询把 i64 key 转字符串。
- media 合同：merge 输出到 `screenpipe_dir/videos`；validate 用查询参数，失败返回 417。

**Depth / deletion test**

- 删除该 Module 会把内容 DTO 推回 `search.rs`/`artifacts.rs`/`memories.rs`/`frames.rs`，把 8 个 handler 推回 `server.rs`，并需要重做 `server.rs:131`、`lib.rs:116` 与 `frames.rs:2029` 的 re-export；`/raw_sql` 的校验是安全边界，分散后无法保证同样顺序与上限。
- 文件确实包含三组不同 job（共享 DTO、`/add` 摄取、`/raw_sql` 安全校验），但三组都只服务同一个 engine 内容 HTTP 表面，没有第二个 consumer；按 job 拆文件会移动共享 DTO 与 re-export，接口面积变大而不增加 leverage。8 项测试通过 `validate_raw_sql`/`contains_aggregate` 固定了最容易被顺手放宽的安全语义。

**Behavior clues（不在本项修复）**

- C172-B1：`/add` frames 先写 video chunk 行再生成 MP4；MP4 写失败返回 500，但已插入的 chunk 行不会回滚。
- C172-B2：MP4 写成功后逐帧入库失败只记日志，响应仍是 “Frames added successfully”；这是部分成功语义，不是全有或全无。
- C172-B3：`/add` transcription 的 PII 清洗以 `state.use_pii_removal` 为准；写入的是空文件路径、offset `-1` 的 dummy chunk，不对应真实音频文件。
- C172-B4：`/raw_sql` 的校验是文本启发式，不是 SQL 解析器；字符串字面量或标识符里的 `LIMIT`/聚合词也可能被计入，放宽前必须保留 10_000 上限与写语句拒绝。
- C172-B5：`contains_aggregate` 用 token 边界避免把 `ACCOUNT(` 误判为 `COUNT(`；无 GROUP BY 的聚合查询是刻意免 LIMIT。
- C172-B6：tag 路由的 `content_type` 只有 `vision`/`audio`；新增类型需要同时改 `TagContentType` 与两处 400 分支。
- C172-B7：`ContentItem::UI` 已标记 deprecated，文本走 Vision/OCR、事件走 Input；`OCRContent.text_source` 区分 accessibility 与 ocr 主/兜底路径。
- C172-B8：merge 输出目录固定在 `screenpipe_dir/videos`，validate 失败用 417，不是 400/500。

**风险与下一步**

- 真实 HTTP 路由、SQLite 查询、ffmpeg 合并、图片解码、PII 清洗与前端/browser mock 调用未运行；8 项测试为静态核对，acceptance 仍 not-run。
- 保持单一内容 HTTP 表面；若未来 DTO 出现非路由 consumer、`/add` 被新的摄取服务替代，或 `raw_sql` 校验迁到独立安全服务，再以具体变化重定 seam；B1..B8 不在本项顺手修。

## C069 `apps/screenpipe-app-tauri/src-tauri/src/provider_automations.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`ProviderAutomation`（`:25`，key/provider/native_id/name/schedule/status/execution_scope/manageability/available_actions/revision 等）、Tauri 命令 `list_provider_automations`（`:787`）与 `manage_provider_automation`（`:799`）、`ProviderAutomationObserver`（`:618`）、`begin_provider_session`（`:393`）、`end_provider_session`（`:413`）、`observe_provider_schedule_tool`（`:603`）。
- 内部结构：projection 根目录（`:88-102`，`<data_dir>/provider-automations` 下的 control-sessions/claude-session/claude-roots）、control session 读写与进程校验（`:111-179`）、安全文件名（`:181-192`）、1 MiB/1000 上限（`:20-21`、`:194-200`）、Codex manifest 读取（`:229-268`）、Claude durable 文件读取（`:270-323`）、Claude session projection（`:325-391`）、CronCreate/CronDelete/CronList 观察（`:425-615`）、进程开始时间（`:649-660`）、控制能力协商（`:680-734`）、聚合列表（`:736-782`）。
- 生产 caller：`main.rs:104` 声明模块，`:348` 注册 `ProviderAutomation` specta 类型，`:382` 把 `ProviderAutomationObserver` 注入 `screenpipe_core::agents::acp::run_hidden_mode`；`manage_provider_automation` 经 `pi.rs:6461` 的 `pi_acp_manage_provider_schedule` 落到 ACP。core 侧接口是 `runtime.rs:1036` 的 `ProviderSessionObserver`（另有 `NoopProviderSessionObserver` 与 `run_hidden_mode` 默认实现）；前端经生成的 `lib/utils/tauri.ts:1003/1121` 与 `provider-automations-panel.tsx` 调用，browser mock 提供同形命令。
- 文件内 7 项测试（`:843-1028`，静态计数）：Codex manifest 变只读任务、live control 只开放状态合适动作、Claude create/list/delete 更新同一投影、durable 文件优先、项目根注册去重、旧 runtime 不能删除已被接管的 session、PID 复用被拒绝；另 `provider-automations-panel.test.tsx` 11 项 Vitest 覆盖面板。

**职责与关键不变量**

- 单一 job：桌面侧的 provider 调度投影与协商变更闸门。Codex/Claude 仍是任务权威；本 Module 只读 provider 文件、把元数据归一化，并只在 live ACP 广告 schedule 扩展时暴露变更。
- 只读合同：provider 文件（`~/.codex/automations/*/automation.toml`、`.claude/scheduled_tasks.json`）从不在本 Module 写入；写入只发生在 `<data_dir>/provider-automations` 下的 control session、Claude root marker 与 session projection。
- 控制会话合同：control session 必须在 `actions` 非空、记录 PID 的 `process_start_time` 与当前进程一致时才算 live；`end_control_session_in` 只有当前 PID 能删除。进程 ID 被复用但开始时间不同则该会话失效。
- 变更合同：`manage_provider_automation` 先解析操作、拒绝 `Update`，再重新列出任务并检查 `available_actions`、live control 与 `revision`；任何一步消失都 fail closed。`pause` 只对 active 开放、`resume` 只对 paused 开放、`delete` 总是开放、`update` 保留但始终为 false。
- session 归属合同：`session` scope（Claude 临时任务）按 key 的第二段匹配 ACP session id；durable/local 任务接受该 provider 的任意 live control。
- 键合同：key 始终带 provider 命名空间；durable 用 `claude:<id>`/`codex:<id>`，session 用 `claude:<session>:<id>`。
- 规模/容错合同：manifest 与 projection 读取上限 1 MiB、任务上限 1000；不可读/非法文件跳过；显示名取首个非空行、压缩空白、76 字符后加省略号。
- 根目录合同：`~/.claude` 总是扫描，另有 ACP session 注册过的项目根；重复根去重后按路径排序。

**Depth / deletion test**

- 删除该 Module 会把 Codex manifest/Claude JSON 解析、PID+开始时间的 session 归属、control session 生命周期、能力协商与 Tauri 命令推回 `main.rs`、`pi.rs` 或 core；core 的 `ProviderSessionObserver` 是 trait seam，本文件是桌面侧唯一 Adapter，`Noop` 只服务无桌面宿主。
- 7 项文件内测试固定了投影/控制/进程复用最容易静默回归的语义，11 项面板测试固定了 UI 合同；没有第二种 provider 投影实现或第二个宿主需要内部 seam。

**Behavior clues（不在本项修复）**

- C069-B1：provider 文件从不是变更 API；`manage` 只经 live ACP 转发，投影写入失败被忽略（best-effort），不应据此认为 provider 任务已改变。
- C069-B2：control session 以 PID + 进程开始时间双重校验；只比 PID 会在 PID 复用时误授权。
- C069-B3：`update` 在 wire 合同里保留，但当前始终不可用；UI 不应展示编辑入口。
- C069-B4：session scope 必须匹配 ACP session id；durable/local 接受同 provider 的任意 live control，这是 provider 自有任务没有“会话归属”的刻意选择。
- C069-B5：Claude session 投影 key 含 session id，durable key 不含；改 key 形状会改变 control 归属匹配。
- C069-B6：`~/.claude/scheduled_tasks.json` 同时从 home 与已注册项目根读取，按 key 去重；home 根始终加入是兼容“从 home 启动 Claude”的路径。
- C069-B7：被新 runtime 接管的 session 投影不能被旧进程删除；`process_started_at_s` 比较是防误删的核心。
- C069-B8：1 MiB/1000 上限与静默跳过是刻意的防御；损坏 manifest 不应让整个列表失败。
- C069-B9：`manage` 依赖列表时的 `revision`；provider 在列表与变更之间更新任务时，ACP 侧应以 revision 冲突失败，而不是盲写。

**风险与下一步**

- 真实 Tauri 命令、ACP `run_hidden_mode`、Codex/Claude 目录、PID/开始时间跨进程语义、前端面板与 browser mock 未运行；7+11 项测试为静态核对，acceptance 仍 not-run。
- 保持桌面侧单一投影 Adapter；若未来出现第二个 provider 宿主、核心自己承接调度投影，或 schedule 扩展需要独立服务，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C040 `apps/screenpipe-app-tauri/lib/chat-storage.ts` — reviewed + keep

**Interface 与调用方**

- 公共常量：`CHAT_CONTENT_SEARCH_SCAN_LIMIT=500`（`:39`）、`CHAT_HISTORY_INITIAL_LIMIT=50`（`:45`）、`CHAT_SEARCH_RESULT_LIMIT=50`（`:46`）。re-export `CHAT_PROCESSING_PLACEHOLDER`/`CONVERSATION_DEDUP_WINDOW_MS`/`conversationDedupIdentity`/`conversationDedupKey`（`:52-57`）；测试重置入口 `__resetChatStorageCachesForTests`（`:59`）、`__resetConversationWriteQueuesForTests`（`:209`）。
- 公共类型：`ConversationListOptions`（`:64`）、`ConversationMeta`（`:327`）、`ConversationDedupCandidate`（`:574`）。
- 公共函数：`ensureChatsDir`（`:101`）、`saveConversationFile`（`:229`）、`loadConversationFile`（`:283`）、`deleteConversationFile`（`:298`）、`markConversationFileChanged`（`:314`）、`invalidateConversationListCache`（`:323`）、`conversationMetaFromJson`（`:472`）、`dedupeConversationMetas`（`:603`）、`listConversations`（`:642`）、`getCachedRecentChats`（`:693`）、`clearRecentChatsCache`（`:703`）、`prefetchRecentChats`（`:707`）、`searchConversations`（`:725`）、`updateConversationFlags`（`:786`）、`reassignConversationAgent`（`:811`）、`loadAllConversations`（`:826`）、`migrateFromStoreBin`（`:867`）。
- 私有核心：`getChatsDir`（`:82`）、文件名清洗（`:112`）、失败提示（`:121`）、`withConversationLock`（`:173`）、`persistWithMerge`（`:215`）、原子写（`:243`）、排序/缓存（`:382-470`）、选项过滤与分页（`:533-554`）、dedupe 选择（`:585-640`）、搜索匹配（`:717-723`）。
- 生产 caller：19 个非测试文件直接导入，覆盖 `chat-store.ts:25`、`pi-event-router.ts:62`、`pipe-run-recorder.ts:45`、`external-chat-import.ts:13`、`use-chat-conversations.ts:44`、`chat-history-view.tsx:41`、`chat-sidebar.tsx:77`、`browser-sidebar.tsx:54`、`standalone-chat.tsx:9/59`、`search-modal.tsx:33`、`pipes-section.tsx:128`、`app/(main)/home/page.tsx:34`、`app/search/page.tsx:16` 等，另有 e2e 与 browser mock 调用路径。
- 测试：`lib/__tests__/chat-storage.test.ts` 777 行 36 项、`lib/__tests__/chat-storage-concurrency.test.ts` 294 行 8 项、`lib/chat/external-chat-storage.test.ts` 174 行 2 项，共 3 个文件 46 项 Vitest，均直接导入 `../chat-storage` 或 `@/lib/chat-storage`。

**职责与关键不变量**

- 单一 job：每个会话一个 JSON 文件的本地持久化 owner。目录解析、原子写、跨窗口/跨进程合并、加载/删除、列表/搜索元数据、读时去重、搜索窗缓存与 store.bin 迁移都在这一个 Module 后面。
- 目录合同：优先用 native `getChatsDir`（跟随 `SCREENPIPE_DATA_DIR`/迁移后的数据目录），非 Tauri 上下文回退 `~/.screenpipe/chats`；会话 id 中非法文件名字符（含 Windows `:`）替换为 `_`。
- 单 writer 合同：`withConversationLock` 用 Web Locks 做同源跨 webview 串行，模块内 promise 队列兜底；`persistWithMerge` 在锁内读磁盘 `rev`，磁盘 rev 更高时用 `mergeConversations` 合并，写入 `max(diskRev, baseRev)+1`。未跟踪 rev 的调用方读作 0，因此总是合并。
- 原子写合同：唯一 `.tmp` 文件名 + `rename`；rename 失败清理 tmp 并重抛；保存失败只提示一次 toast，但错误仍抛给调用方。
- 更新合同：`updateConversationFlags` 的读取在锁内完成，避免用旧副本覆盖新消息；`reassignConversationAgent` 也只在锁内检查并保留 `agentBinding: fixed`。
- 列表/搜索合同：默认列表 limit 50；有条目缓存与 native `listChatEntriesByMtime` 快速路径，失败回退逐文件 `stat`；内容搜索只扫最近 500 个文件，标题匹配也要通过正文/标题匹配函数；损坏文件跳过。
- 去重合同：只在 `dedupKey` 相同、两侧 `createdAt` 都非零且差值 ≤ `CONVERSATION_DEDUP_WINDOW_MS` 时合并；优先保留有完成回复的副本，其次消息数多，最后 `updatedAt` 新；管道运行、空会话、无稳定身份的旧文件不合并。
- 迁移合同：`migrateFromStoreBin` 只在 `chatHistory.conversations` 非空且未标记 `_migratedToFiles` 时运行；逐条保存失败只 warn，最后写入清空的 `chatHistory` 标记完成。

**Depth / deletion test**

- 删除该 Module 会把目录布局、原子写、Web Locks/CAS 合并、读时去重、分页搜索与迁移推回 19 个调用方；这些调用方共享同一份文件布局与并发合同，分散后每个 autosave/侧边栏/路由写入都可能重新引入丢失更新。
- 46 项测试通过公共函数与组件式文件系统 mock 固定了并发合并、缓存/分页、去重与迁移语义；`chat-dedup`/`chat-merge` 已按可复用纯逻辑拆出，本文件保留 I/O 与锁，seam 已在该在的位置。

**Behavior clues（不在本项修复）**

- C040-B1：默认数据目录跟随 native `getChatsDir`；回退到 `~/.screenpipe/chats` 只用于测试/SSR/旧绑定，不是第二套生产布局。
- C040-B2：会话 id 的非法字符替换是 Windows 管道会话（`pipe:<name>:<execId>`）能落盘的原因；不要把文件名逻辑改成直接使用 id。
- C040-B3：保存失败 toast 每个模块生命周期只出现一次，但每次失败仍会 `console.error` 并重抛；吞掉重抛会让调用方误以为已保存。
- C040-B4：`rev` 缺失按 0 处理，所以旧调用方总是走合并而非覆盖；这是安全默认，不应改成“缺失即最新”。
- C040-B5：内容搜索只覆盖最近 500 个会话，且先做整文件小写包含预过滤；更老的会话刻意不做正文搜索，这是防 15k 文件 IPC 卡死的边界。
- C040-B6：去重只在读时折叠，且要求 `createdAt` 真实且接近；跨窗口写竞争仍在，本项不修。
- C040-B7：`updateConversationFlags` 的读取必须在锁内；先读后锁会重新引入“侧边栏旧副本覆盖新回复”的丢失更新。
- C040-B8：崩溃可能留下 `.tmp` 孤儿文件；列表只认 `.json`，孤儿不影响读取，但不要把它当成会话数据。
- C040-B9：`migrateFromStoreBin` 的 `_migratedToFiles` 是幂等标记；迁移失败保留原 `chatHistory`，下次启动重试。

**风险与下一步**

- 真实 Tauri 文件系统、Web Locks、跨 webview 并发、native `listChatEntriesByMtime`、搜索窗缓存与 store.bin 迁移未运行；46 项测试为静态核对，acceptance 仍 not-run。
- 保持单一聊天文件存储 owner；若未来出现第二种会话存储后端、跨设备同步接管文件布局，或锁/合并语义被非聊天写入复用，再以具体变化重定 seam；B1..B9 不在本项顺手修。
