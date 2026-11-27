<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05 批次十九：MCP server HTTP 边界与音频重转写路由职责复核

基线：当前计划分支 HEAD `3b2066193f95f87d45bc9bd7689ba4025c60a23c`；产品树 `Master-2@e81e5e300`。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C162/C177 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C162 / C177 reviewed + keep**。本次是静态结构复核，未运行 Cargo、Axum、reqwest、SQLite、ffmpeg、STT、React、Tauri 或真实 OAuth/音频处理；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/mcp_servers_api.rs` 999 行（19 项文件内测试）、`crates/screenpipe-engine/src/routes/retranscribe.rs` 1021 行（4 项文件内测试）。
- C162 另核对 `crates/screenpipe-connect/src/mcp_servers.rs` 的 store 合同与 17 项测试、`server.rs:1255-1264` 的顶层挂载、`server.rs:340-347` 的 auth 豁免、`server.rs:1720-1750` 的豁免窄测、前端 settings/connections/registry 调用与 `e2e/specs/pipes-mcp-connections.spec.ts` 的 PUT/DELETE 流程。
- C177 另核对 `server.rs:801` 与 `server.rs:1039-1049` 的路由注册、`routes/mod.rs:26`、DB `audio.rs`/`meetings.rs` 的被调方法、前端 `recording-settings.tsx:423/604/641` 与 `note-view.tsx:1193`，以及 `crates/screenpipe-engine/tests/tags_test.rs:176-205` 的 OpenAPI 路径断言和 `e2e/specs/meeting-summary-recovery.spec.ts` 的静态引用。
- caller 用根目录 `rg` 核对 Rust crate、App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Axum、reqwest、SQLite、ffmpeg、STT、OAuth 或真实音频处理。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C162 `crates/screenpipe-engine/src/mcp_servers_api.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`SharedMcpServerStore`（`:28`）、`McpServersState`（`:31`）、`UpsertBody`（`:37`）、`ProbeBody`（`:63`）、`CallBody`（`:82`）、`RegistryQuery`（`:89`）、`OAuthStartBody`（`:103`）、`router`（`:735`）。handler 与纯 helper 均为模块私有：`list_servers`/`get_server`/`upsert_server`/`delete_server`、`test_server`/`test_ad_hoc`、`list_tools`/`call_tool`、`oauth_status`/`oauth_start`/`oauth_callback`/`oauth_disconnect`、`list_registry`、`validate_headers`（`:273`）、`normalise_supplied`（`:319`）、`merge_headers`（`:335`）、`flatten_registry_entry`（`:600`）、`mcp_oauth_redirect_uri`（`:715`）、`mcp_server_allowed`（`:655`）。
- 路由：`GET /`、`GET/PUT/DELETE /:id`、`POST /test`、`POST /:id/test`、`GET /:id/tools`、`POST /:id/call`、`GET /:id/oauth/status`、`POST /:id/oauth/start`、`GET /:id/oauth/callback`、`POST /:id/oauth/disconnect`、`GET /registry`；`server.rs:1255-1264` 以 `Router::nest("/mcp-servers", ...)` 挂载并注入 `McpSessionAccessRegistry`。
- 生产 caller：App settings 的 `custom-mcp-card.tsx`、`registry-browser.tsx`、`connections-section.tsx`、`inline-connect.ts`、`composio.ts`、`chat/mcp-connections.ts`、`pipe-connections.ts`、`use-hardcoded-tiles.ts`、`post-install-connections-modal.tsx`；pi 扩展 `mcp-bridge.ts` 与 `connection-gate.ts`；`deeplink-handler.tsx:252` 转发 OAuth callback；e2e `pipes-mcp-connections.spec.ts`。
- 测试：文件内 19 项（merge 保留/覆盖/删除/占位符/重复名、normalise 去空名与保留值空白、CRLF/NUL/非法 header 名、OAuth redirect 编码与 app_scheme 精确匹配、`OAuthStartBody` 拒绝客户端 `redirect_uri`、session allowlist、registry `_meta` flatten 与畸形行跳过）；store 另有 17 项但测的是 `McpServerStore`（upsert/delete/URL 校验/render_context/并发串行/secret 往返），不直接覆盖本文件 handler；HTTP 层外部只有 `server.rs` 的 auth 豁免窄测与 e2e 源码，静态计数未运行。

**职责与关键不变量**

- 单一 job：用户自定义 MCP server 的 HTTP 边界。它把 App/pi 扩展的请求变成对 `McpServerStore` 的 CRUD、probe/call、OAuth 与官方 registry 代理调用，并在此处集中做 header 卫生、secret 合并、session allowlist 与错误映射；真正的持久化、secret store、HTTP/stdio JSON-RPC 与 OAuth token 交换在 `screenpipe-connect`。
- 凭证合同：GET list/detail 永不返回 header value；header name 存在公开 JSON，value 只在 `SecretStore`。`upsert` 对 HTTP transport 始终传 `Some(merged)`，删除最后一个 header 会真正清掉 secret；空 value 表示“保留已存值”，非空才覆盖（`:197-227/335-359`）。切到 stdio 时传 `Some(vec![])` 清掉遗留 HTTP secret（`:248-249`）。
- Header 卫生合同：`validate_headers` 拒绝 name/value 中的 CR/LF/NUL，且 name 必须符合 RFC 7230 token 字符集；值是任意可打印/扩展 ASCII（`:273-315`）。`normalise_supplied` 只 trim name、保留 value 原样（`:319-328`）。
- OAuth 合同：`OAuthStartBody` 用 `deny_unknown_fields` 拒绝客户端注入 `redirect_uri`；`app_scheme` 只接受 `screenpipe` / `screenpipe-enterprise` 精确值（`:715-729`）。`/oauth/callback` 是 API auth 豁免路径，浏览器重定向可无 bearer 到达；callback 必须匹配 path 中的 server id，否则 400（`:482-519/340-347`）。
- Session allowlist 合同：`list` 过滤不可见 server；`get`/`tools`/`call` 在读取或转发前检查 `McpSessionAccessRegistry`；`session_access=None` 时全部放行（`:121-151/394-424/655-672`）。`upsert`/`delete`/`test`/OAuth 不经过该 allowlist，依赖 API bearer 与 pipe endpoint 权限；这是产品边界，不是本文件的 GUI 来源验证。
- Registry 代理合同：`GET /registry` 以 15s 超时请求官方 registry，`limit` clamp 1..=100，search/cursor 去空后转发；响应只提取 `servers` 与 `metadata.nextCursor`，`flatten_registry_entry` 把官方 `_meta` 的 `status`/`isLatest` 提升到顶层，畸形行跳过而不毒化整页（`:541-615`）。
- 错误合同：store 失败在 CRUD/list 映射为 500 或 400，probe/call/registry 映射为 502；未知 id 为 404；session 不允许为 403；OAuth callback 用 HTML 结果页而不是 JSON（`:621-700`）。

**Depth / deletion test**

- 删除该 Module 会把路由表、header 合并/卫生、OAuth redirect 编码、session allowlist、registry 代理与错误映射推回 `server.rs`、`screenpipe-connect` 或每个前端调用点；这些 handler 共享同一份 `McpServersState` 与 secret 合并规则，分散后容易出现“某个入口把空值写成空 secret”或“某个入口漏校验 CRLF”。
- 19 项文件内测试通过私有纯函数与 session allowlist 固定了最容易静默回归的合并/卫生/redirect 语义；store 17 项固定持久化与并发，但它们不是 HTTP handler 测试。文件长来自一个 HTTP 边界上的多个端点族，不是多个不相关 owner；registry 代理约 80 行且与前者共享 reqwest/错误映射，单独拆出只增加跳转，不增加 depth。

**Behavior clues（不在本项修复）**

- C162-B1：GET list/detail 永不返回 header value；空 value 是“保留已存 secret”的 wire 约定，不是“清空”。把空值直接写入 secret store 会清掉用户已有凭证。
- C162-B2：`upsert` 先写公开 JSON、再写 secret；secret 写失败时配置已存在但 header 值缺失，UI 会显示 auth missing。恢复靠重新输入，不是事务回滚公开文件。
- C162-B3：切到 stdio 必须传 `Some(vec![])` 清掉遗留 HTTP secret；传 `None` 会保留旧值。
- C162-B4：`validate_headers` 只拦 CR/LF/NUL 与非法 name；value 里的其他控制字节/非 ASCII 不会被拒绝，这是当前边界。
- C162-B5：`OAuthStartBody` 的 `deny_unknown_fields` 是阻止客户端自带 `redirect_uri` 的核心；新增字段必须显式建模，不能打开 passthrough。
- C162-B6：无 `app_scheme` 时 redirect 写死 `http://localhost:3030/mcp-servers/{id}/oauth/callback`；引擎端口可由 CLI `-p` 改，这是固定端口与可配端口的偏差，手动 client_id 流程依赖桌面默认 3030。
- C162-B7：`app_scheme` 只接受两个精确值；`screenpipe://`、`https` 等都会被拒绝，不要把前缀匹配当成校验。
- C162-B8：`/oauth/callback` 是 auth 豁免路径，但 handler 仍校验 state/code 与 path server id；不要因为豁免就跳过 `complete_oauth` 的匹配检查。
- C162-B9：session allowlist 只门控 list/get/tools/call；upsert/delete/test/OAuth 依赖 API bearer 与 pipe endpoint 权限。这是已记录的产品边界，不要把它写成“session 已完全隔离”。
- C162-B10：registry 代理是引擎唯一外网 egress 的白名单路径；它自己无 registry 鉴权，且把官方 `_meta` flatten 后原样转发其余字段。不要在渲染进程另开直连。
- C162-B11：`merge_headers` 对重复 supplied name 会保留两条非空值（与 reqwest 重复 `.header()` 一致）；不要假设名字唯一。
- C162-B12：OAuth callback 返回 HTML 结果页，失败也是 HTML；调用方不能用 JSON error 解析该路径。

**风险与下一步**

- 真实 Axum 路由、reqwest probe/call、stdio 子进程、OAuth PKCE/token 交换、secret store、registry 外网访问与 Windows/macOS e2e 未运行；19 项文件内测试与 store 17 项均为静态核对，HTTP handler 无直接单测，acceptance 仍 not-run。
- 保持单一 MCP server HTTP 边界；若未来 registry 代理需要独立限流/缓存、OAuth 流程拆成独立服务，或 session allowlist 需要覆盖写操作，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C177 `crates/screenpipe-engine/src/routes/retranscribe.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`RetranscribeRequest`（`:26`）、`RetranscribeChunkResult`（`:49`）、`RetranscribeResponse`（`:56`）、`MeetingRetranscribeVocabularyEntry`（`:62`）、`MeetingRetranscribeRequest`（`:68`）、`MeetingRetranscribeResponse`（`:78`）、`AudioReconciliationBacklogItem`（`:93`）、`AudioReconciliationBacklogResponse`（`:104`）、`AudioReconciliationDropResponse`（`:110`）、三个 handler：`audio_reconciliation_backlog_handler`（`:162`）、`drop_audio_reconciliation_chunk_handler`（`:220`）、`retranscribe_handler`（`:267`）、`retranscribe_meeting_handler`（`:473`，`#[oasgen]`）。私有：`ChunkDevice`/`PendingMeetingSegment`、`parse_meeting_timestamp`（`:797`）、`dedupe_audio_chunks`（`:815`）、`meeting_retranscribe_max_batch_duration_secs`（`:827`）、`group_meeting_chunks`（`:837`）、`chunk_device`/`extract_device_from_path`/`strip_capture_timestamp`（`:867-915`）。
- 路由：`POST /audio/retranscribe`、`GET /audio/reconciliation/backlog`、`DELETE /audio/reconciliation/backlog/:audio_chunk_id`、`POST /meetings/:id/retranscribe`；注册见 `server.rs:801/1039-1049`。
- 生产 caller：App `recording-settings.tsx:423/604/641`（backlog/drop/普通重转写）与 `meeting-notes/note-view.tsx:1193`（会议重转写）；DB 方法 `get_reconciliation_backlog_summary`/`get_reconciliation_candidate_chunks`/`get_reconciliation_candidate_chunk_by_id`/`delete_audio_chunk`/`get_audio_chunks_by_ids`/`get_audio_chunks_in_range`/`replace_audio_transcription`/`replace_meeting_transcript_segments`；转写经 `TranscriptionEngine`/`ffmpeg::read_audio_from_file`；会议完成后发 `meeting_summary_refresh_requested` 事件。
- 测试：文件内 4 项（从带时间戳路径提取设备与 input/output、按设备/间隔/时长分组、Parakeet 强制 30s 批次、OpenAI-compatible 批次上限与 reconciliation 一致）；外部 `tests/tags_test.rs:176-205` 只断言 OpenAPI 含 meeting retranscribe 路径；`meeting-summary-recovery.spec.ts` 只有静态引用。三个 handler 的 DB/ffmpeg/STT/事件路径没有直接单测，静态计数未运行。

**职责与关键不变量**

- 单一 job：音频重转写与 reconciliation 的 HTTP 边界。它把用户选择的 chunk/时间范围/会议转成 DB 查询、STT 调用与写回，并把后台 reconciliation 的待处理/丢弃暴露给设置页；不拥有音频采集、转写引擎实现或 DB 事务，只做请求编排与有界批次。
- 普通重转写合同：优先用 `audio_chunk_ids`，只有显式 ID 缺失且 start+end 同时存在才走时间范围；两者都没有返回 400；空结果返回 200 与零计数。按 `id` 去重，跳过文件不存在、解码失败、空样本、session/转写失败；每个成功 chunk 用 `replace_audio_transcription` 替换该 chunk 全部旧行，engine 解析失败回退 audio manager 当前 engine；prompt 按词拆成 vocabulary bias（`:267-470`）。
- 会议重转写合同：会议必须已结束（无 `meeting_end` 返回 409），时间戳接受 RFC3339、` UTC` 后缀与 naive 三种格式；时长必须 >0 且 ≤2h（超过 413）；无 chunk 返回零计数且 engine `"none"`；Disabled engine 返回 400。chunk 先去重按时间排序，再按设备/60s 间隔/批次时长分组；每批在 `spawn_blocking` 中解码并拼接，空/失败 chunk 跳过，整批失败不写库；成功批次生成 `meeting-retranscribe:{input|output}:{first_chunk_id}:{sequence}` 的稳定 item_id，全部批次成功后一次性 `replace_meeting_transcript_segments`（`:473-765`）。
- 批次合同：批次上限按 chunk 数 × `ASSUMED_AUDIO_CHUNK_SECS=30` 估算，不按真实解码时长；Parakeet/ParakeetMlx 固定 30s，其余复用 audio manager 的 `max_batch_duration_secs`（`:129-135/827-865`）。设备优先取 DB 的 `device` 字段，缺失时从文件名 `(input)`/`(output)` 与时间戳后缀推断（`:867-915`）。
- 摘要刷新合同：替换成功后生成 `transcript_updated_at`，并用 `transcript_updated_at + uuid` 作为 `summary_generation`，保证同一毫秒两次成功替换也不会被 scheduler 误判为同一代；事件发送失败只记录日志并返回 `summary_refresh_event_emitted=false`，不回滚已写入的 transcript（`:731-764`）。
- Reconciliation 合同：backlog 查询 7 天 lookback、10 分钟 freshness 延迟、最多 100 条；`likely_empty` 是文件缺失或 `<32KiB` 的提示，不是自动删除；drop 先按同一窗口与 id 重新验证候选，已不等待的 chunk 返回 409 而不是删除；删除成功返回 `{dropped:true}`（`:155-265`）。

**Depth / deletion test**

- 删除该 Module 会把音频重转写的请求校验、chunk 去重/解码/分批、会议 transcript 整段替换、摘要刷新事件与 reconciliation 列表/丢弃推回 `server.rs`、DB audio/meetings 模块或前端；这些 handler 共享 `AppState` 的音频 manager、转写引擎构造与同一套 reconciliation 窗口，分散后会出现多套批次规则与不一致的“可丢弃”判断。
- 4 项测试通过纯 helper 固定了设备推断与分批边界；handler 的 DB/ffmpeg/STT/事件路径没有直接单测，文件长来自一个音频修复 HTTP 边界的完整编排，不是多个不相关 job；reconciliation 与转写共享 audio chunk 查询窗口，单独拆出只增加跳转，不增加 depth。

**Behavior clues（不在本项修复）**

- C177-B1：普通重转写显式 ID 优先于时间范围；`audio_chunk_ids: Some([])` 不会回退时间范围，会直接返回零结果。
- C177-B2：普通重转写按 chunk id 去重并替换该 chunk 的全部 transcription 行；不要按 `(timestamp, device)` 合并，否则会漏掉同秒多行。
- C177-B3：会议重转写整段替换 transcript，provider 固定 `"retranscribe"`；没有成功批次时不删除旧 transcript。
- C177-B4：`batches_processed` 实际写的是 `inserted` segment 数，不是批次个数；这是既有响应字段语义，改名前先确认前端/客户端没有按名字理解。
- C177-B5：批次上限按 `ASSUMED_AUDIO_CHUNK_SECS=30` 估算，短/长 chunk 的真实时长不影响分组；需要精确上限时不能只看这个值。
- C177-B6：Parakeet/ParakeetMlx 忽略用户 batch override，固定 30s；其它引擎才读 `max_batch_duration_secs`。
- C177-B7：会议时长上限 2h、批次间隔 60s、batch 设备切换即切批；这些是资源边界，不是可随手放宽的优化。
- C177-B8：摘要刷新事件失败不回滚 transcript，只把 `summary_refresh_event_emitted` 置 false；调用方必须能接受“转写成功但摘要未刷新”。
- C177-B9：reconciliation drop 有 TOCTOU 式二次验证：查询时仍是候选才允许删除；跨过 freshness/状态门后返回 409，不要把它当成 404。
- C177-B10：`strip_capture_timestamp` 的 `_2` 回退是 legacy 文件名容错；设备名本身含 `_2` 时可能截断，这是已知启发式边界。
- C177-B11：普通重转写内联的 prompt→vocabulary 循环与 `effective_vocabulary` 重复；改这段时优先复用 helper，不要为它拆模块。
- C177-B12：`parse_meeting_timestamp` 把无时区字符串按 UTC 解释；跨时区历史会议依赖数据库存储的字符串形状，不要改成 local time。

**风险与下一步**

- 真实 Axum handler、SQLite 查询/替换、ffmpeg 解码、STT 引擎、事件总线与设置/会议 UI 未运行；4 项测试为纯 helper 静态核对，handler 路径无直接单测，acceptance 仍 not-run。
- 保持单一音频重转写 HTTP 边界；若未来 reconciliation 独立成后台服务、会议转写需要流式进度，或普通/会议重转写需要不同的 engine 生命周期，再以具体变化重定 seam；B1..B12 不在本项顺手修。
