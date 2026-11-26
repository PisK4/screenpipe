# 第三批：共享控制与生命周期证据

## 基线与范围

- 日期：2026-11-26；研究分支 `feature/user-context-inventory`，固定 HEAD `75133e3e37ff6157fbe3511f182074cbb4b600d3`。正文见[共享控制与生命周期](../../controls-lifecycle.md)。
- 主线程亲读下列认证、Pipe、历史、release、search-only、存储维护及迁移关键路径；各对象生命周期矩阵复用已分组调查的正文／证据，不冒称主线程重新逐行审完全部能力。
- 仅 macOS 与其共享代码；只读源码、配置、已有测试。没有运行 App、引擎、构建或产品测试，没有请求 API、读取真实录制／设置／凭据，也没有执行备份、checkpoint、compact、迁移、恢复或删除。
- 产物只有 `docs/features/` Markdown；没有实施规格、产品修复、stage、commit、merge、push、安装或 PR。下文源码行号只对固定基线成立。

<a id="g01"></a>
## G01 HTTP 装配、认证与 Vault

主线程亲读：

- `crates/screenpipe-engine/src/server.rs:337–360`：免认证路径实际判定与 token 判据。API key 相等，或活跃注册表内 `sp_pipe_*` 才合法；不是任意同前缀 token 都合法。
- `crates/screenpipe-engine/src/server.rs:1329–1461`：实际 router 层装配；包括 search-only、release、storage snapshot、Pipe backpressure／permissions、Vault、timestamp 与 API auth。后追加的外层认证在请求进入内层前生效，不按源码从上往下误读为请求执行顺序。
- `crates/screenpipe-engine/src/server.rs:1352–1458`：`api_auth=false` 跳过此层；开启时按 Bearer、cookie、query 优先序取 token，无效身份 403。认证豁免不等于免 handler 或其他中间件检查。
- `crates/screenpipe-engine/src/routes/vault.rs:90–110`：锁定时除 `/vault/` 前缀与 `/health` 外返回 423；此处只读 HTTP 门，不据此声称所有文件或 CLI 读取均受相同机制控制。

注意：认证层也接受 cookie／query，Pipe 权限层只提取 Authorization Bearer，见 G02；只登记静态提取差异，没有做安全运行测试或漏洞定性。

<a id="g02"></a>
## G02 Pipe 权限、上下文与背压

主线程亲读 `crates/screenpipe-engine/src/pipe_permissions_middleware.rs:54–118,127–216`：

- 仅 Bearer `sp_pipe_*` 进入本层查注册表；命中后检查端点、speaker 音频权限并附权限上下文。
- 未命中在本层继续；必须结合 G01 外层认证。开启 API auth 时，不合法 token 已被拒绝，不能将局部继续分支描述成任意匿名／伪造身份都有用户权限。
- 无 Pipe 上下文的普通用户／App 请求不受 Pipe 查询 semaphore 限制。
- Pipe 查询没有容量立即 503；普通请求 30 秒超时，特定 workflow mutation 150 秒且不占源查询槽；超时返回 504。

各类型 handler 是否消费应用、时间、内容和 privacy 限制，由能力证据分别证明；有同一个 middleware 不代表所有读取投影等价。

<a id="g03"></a>
## G03 历史年龄策略与当前桌面装配

- `crates/screenpipe-engine/src/history_access.rs:11–68` 主线程亲读：原子秒数 0 为不限；24 小时为可选策略；`cutoff`、`allows`、`clamp_start` 按请求时刻计算。
- `crates/screenpipe-engine/src/server.rs:379`：engine 默认初始化为 `unrestricted()`。
- `apps/screenpipe-app-tauri/src-tauri/src/main.rs:675–686` 主线程亲读：桌面生产 `RecordingState` 的 history_access 显式 `unrestricted()`。
- `apps/screenpipe-app-tauri/src-tauri/src/recording.rs:1920` 定位：另一状态构造同样 unrestricted；不是将此定位替代 main 生产装配。
- `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:59,351` 定位：接收并传递 policy 的结构和参数。

本轮命令在 App native 与 engine `src` 的 Rust 文件检索 `HistoryAccessPolicy|set_last_24_hours`，生产装配未找到打开年龄限制的调用。`last_24_hours` 构造器及测试存在，不能复活旧账号／套餐行为，也不等于证明未来或其他二进制永远不能注入 policy。

<a id="g04"></a>
## G04 退出后 history-only

主线程亲读 `crates/screenpipe-engine/src/search_only.rs:13–88`：

- `finish_in_flight_mutations` 用写锁等待已准入非历史 mutation 完成；请求用读锁协调。
- suspended 时，不在 `history_request` 白名单的请求返回 409 `search_only`；OPTIONS 放行；POST 只有显式列出的 raw_sql、chats/search、vision tags 批读、export 与 vault lock/unlock。
- GET／HEAD 包含 search、starred、elements、activity、artifacts、tag autocomplete 与 frames／speakers／meetings／memories 前缀等。`/stream/frames` 不在这份白名单。
- 这不是时间年龄 policy，也不跳过 release、认证或 handler 权限。只说明此门的准入；未运行退出／重开或 WebSocket。

<a id="g05"></a>
## G05 最终隐私 policy 与全局 release 准入

主线程亲读：

- `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:510–529`：最终 ReleasePolicy 的 `text = require_pii_completion && async_pii_redaction`、`images = require_pii_completion && async_image_pii_redaction`，以及非异步文本策略初始化。没有读取用户实际值。
- `crates/screenpipe-db/src/db/privacy_release.rs:785–810`：`protected_reads_enabled` 由 release_owner 判断；两类 policy 均 false 时 `protected_reads()` 可返回原 manager。
- `crates/screenpipe-engine/src/routes/privacy_release.rs:14–100`：全局 release middleware、pending 响应、status 与 ready-page 入口。
- `crates/screenpipe-engine/src/server.rs:1331–1336`：该中间件实际装配，不只存在于独立模块。

受保护读取开启时，路径 `/raw_sql`、`/export`、`/chats/search`、`/frames/preview-media/*`、`/artifacts*`、`/data/backup`、`/stream/frames`，以及 POST `/frames/*/ocr`／`text`，直接返回 503 `privacy_surface_unavailable`、`retryable=false`。不是等队列完成即可自动放行，也不由请求中的 persist=false 绕开。

其余路径前后读取 revocation epoch；错误或变化返回 503 `privacy_pending`、Retry-After 5；一致则附完整性 unknown 与 privacy status 头。该 epoch 检查不自动证明所有对象都有内容级 release 适配。parsed 与 memory 投影另沿各自 DB 调用核对，不借“全局有中间件”补齐。

### 对第二批的补核

第二批 D09 主要追 reader 构造与各 handler，未把全局拒绝名单叠入 `/stream/frames`、HTTP export、按需 OCR 等说明。第三批据上述实际装配补正 `screen-context.md`、`interaction-events.md` 与第二批证据；保留第二批原检查历史，不把本次新结论伪写成当时已验证。

<a id="g06"></a>
## G06 Storage 设置、显式迁移与旧库删除

主线程亲读：

- `apps/screenpipe-app-tauri/components/settings/storage-section.tsx:55–170`：选择并 validate 目录、保存 dataDir、停止／启动与固定等待后的成功提示。UI 说明 changing directory starts fresh recordings；不是搬迁旧目录的实现。
- `apps/screenpipe-app-tauri/components/settings/storage-migration-card.tsx:18–191`：每秒状态轮询；pending／blocked／error／completed／using_new_storage；命令返回 status 检查；旧库永久删除确认与 root／generation。
- `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs:154–172`：selected root canonicalize 与 expected root 比较。
- `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs:775–899`：取得生命周期锁前后复核 root；防睡眠 guard 与持久失败标记先于暂停；保存 capture intent；停止、迁移、重启、verify running；错误保存和恢复。
- `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs:914–969`：失败后确认 root、server／capture readiness、按原意图恢复；持久迁移错误仍保留，恢复后移除不该覆盖后续用户暂停的旧偏好。
- `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs:974–1035`：取消的互斥／状态门；删除旧库要求显式确认、root 匹配、可删除状态、新存储运行，再调用 `delete_migration_source(generation)`。

`verify_running` 与 `delete_migration_source` 内部所有物理校验未全审；本文只声称已经读到的 native 门与调用。不执行迁移，不把固定等待成功 toast 当实际引擎健康证据。

<a id="g07"></a>
## G07 备份、compact 与 MP4 导出

主线程亲读：

- `crates/screenpipe-engine/src/cli/backup.rs:10–88`：resolve_database_path，checkpoint 忙／不全退出失败；backup 拒绝已有目标，默认目标随 Hybrid／legacy 不同；DatabaseManager::new 后 backup_to，失败清理目标。未装配 HTTP protected reader。
- `crates/screenpipe-db/src/db/maintenance.rs:1738–1786`：backup_to 的 Hybrid 分流及普通 SQLite 的 write semaphore + VACUUM INTO；compact 也显式协调 writer。
- `crates/screenpipe-db/src/storage/backup.rs:26–135,148–156`：同父临时目录，storage_read_token 固定代际；coordinated writer 下备份索引，读取索引引用 payload；拷贝与 checksum／bytes manifest、sync、rename；restore 拒绝覆盖已有目的地。
- `crates/screenpipe-engine/src/cli/export.rs:24–112`：meeting id 或显式 start/end，直开 DB，调用 MP4 导出；未逐行审 renderer、媒体读取及隐私组合。

已读 backup 是 DB 索引和引用 payload bundle，没有据此证明聊天、所有媒体、制品、密钥和外部目录都被打包。HTTP backup／export 受 G05 全局拒绝名单约束，CLI 为另一条合同。显式维护的暂停／writer 协调不能被写成普通后台工作可任意阻塞已授权捕获。

<a id="g08"></a>
## G08 跨对象生命周期引用与阅读强度

共享正文的对象矩阵不新增无证据的全局清理结论：

| 对象 | 已有深读与证据 |
|---|---|
| frames／elements／input／录制媒体、retention 与 delete-range | [屏幕](../../screen-context.md)、[交互](../../interaction-events.md)、[第二批 D05／D10](../2026-11-26-batch-02/sources.md#d10) |
| 会议、音频与日历 | [会议](../../meetings.md)、[日历](../../calendar-context.md)、[M18／C15](meetings-calendar.md#m18) |
| 聊天、星标标签、memory 与出站目的地 | [会话](../../conversations.md)、[标注](../../annotations.md)、[记忆](../../memories.md)、[C06／A05／M05–06](conversations-explicit.md#c06) |
| semantic、activity、artifact／feedback／workflow／Live View | [语义](../../semantic-context.md)、[活动](../../activity-context.md)、[生成内容](../../generated-context.md)、[派生证据](derived-context.md) |
| 外部服务、浏览器及显式 add | [外部服务](../../external-context.md)、[浏览器](../../browser-context.md)、[X06](external-browser.md#x06) |

主线程通读分组正文并核对承重接缝，调查者逐链阅读各自源码；不将分工产物表述为主线程逐行重审。运行完整率、质量、所有安全组合和彻底删除不在本轮已验证结果内。

<a id="checks"></a>
## 文档检查

最终整合的精确命令与结果统一记录在[第三批检查](checks.md)。只检查 Markdown、链接、源码行号范围与变更范围，不替代产品测试或运行验收。
