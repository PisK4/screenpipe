<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C183 本地服务器装配完整静态复核

日期：2026-11-29。调查基线：`8170d6a0a8d718a9a9dceed0540913c5d2b3932b`。分支：`feature/refactor-c183-server-review`。

## 1. 范围、身份与结论

完整阅读 `crates/screenpipe-engine/src/server.rs` 全部 1796 行；生产启动/关闭调用方、副作用 owner 和测试按下文范围定向核对，不冒称通读全部依赖。本候选没有历史 slice。本次仅静态调查与四份文档入账，不改产品、历史 spec、runner、冻结证据或主 checkout 的九条 `docs/features` WIP；不运行编译、测试、router 构造、服务、App、真实数据库、设备、凭据、模型、安装或下载。

| 文件 | 物理行数 | 字节 | Git blob | SHA-256 |
| --- | ---: | ---: | --- | --- |
| `crates/screenpipe-engine/src/server.rs` | 1796 | 81689 | `46ddb1a97388cdade7d61119fe5a6ecadcffe70d` | `7ca78502cb059af21356fa9e9c0114dda06b249b8d3fc9ccf1ecb6f6c6bcd13f` |

Git blob 已通过 `git rev-parse 8170d6a0a8d718a9a9dceed0540913c5d2b3932b:crates/screenpipe-engine/src/server.rs` 复算，与 queue 原登记一致；SHA-256 单列为工作树字节身份，不与 Git blob 混写。保留原 current baseline/blob/drift，另加 reviewed 身份。

结论：**reviewed + keep**，不新增产品 slice。路由/状态装配、层序与 listener/连接生命周期各有实际职责，CORS、认证豁免、token 授权和查询准入已有具名函数；DB/cache/history/Pipe/privacy 的具体规则已有相邻 owner。认证闭包可另建私有 Module，启动副作用也可重新建模，但前者在当前证据下主要改变位置，后者需要单独界定所有权、重复构造与回滚行为，不能冒充无行为变化的迁文件。本次未找到足以实施的净 Depth/Locality 收益；不是因为行数、单 caller 或缺少运行结果而 keep。keep 不表示已登记行为正确、已修复或已通过运行验收。

## 2. 职责与 Interface 穷举

以下区间均指 `crates/screenpipe-engine/src/server.rs`。

| 区间 | 职责、策略与调用合同 |
| --- | --- |
| 1–155 | imports、公共兼容 re-export、listener Adapter 与缓存别名/预算。`bind_listener` 在 Windows 用 socket2 设置 reuse/nonblocking/listen 1024，其他平台用 tokio bind；不能据本机静态阅读宣称多平台通过。search/thumbnail 各 64 MiB，thumbnail TTL 为 5 分钟。 |
| 156–238 | `search_query_concurrency` 用 `(read_pool_max.saturating_sub(1) / 4).clamp(1, 2)` 保守配额；`AppState` 聚合 protected DB、history、音频、缓存/指标/信号量、权限、hot cache、retention、Vault、会议/browser/auth/cloud/secret/HD/vision 等依赖。字段公开不等于 server 拥有各字段的业务规则。 |
| 240–307、364–447 | `SCServer` 配置、`new` 与 builder/共享 handle；默认 history unrestricted、auth false、timeline false，可注入 PipeManager/MCP/high-FPS，cloud token 由共享 handle 热更新。不读取真实 token。 |
| 308–360 | mDNS 非 loopback 判断、本地 CORS origin 判断、auth 豁免与 API key/active Pipe token 授权。这里是传输/身份策略，不是全部权限或历史访问策略。 |
| 449–499 | `start` 先 build 后 bind，可非致命启动 mDNS；`start_with_listener` 使用现成 listener，不走该 mDNS 路径；普通 serve wrapper 传入永不完成的 shutdown future。 |
| 501–571 | `serve_router_with_listener_graceful` 新建并注入 `WebSocketLifecycle`，JoinSet 跟踪 HTTP 连接，accept 失败等待 50ms 再试；显式 shutdown 时 cancel lifecycle、释放 listener、终止并等待连接任务、再 `close_and_wait`。这不是让所有 HTTP 请求自然完成的承诺。 |
| 573–727 | fallible/panic 兼容入口；创建 protected read adapter、sampler/finalizer/hot cache/warmup、AppState、缓存/信号量与 browser 依赖，启动 artifact backfill。**不是纯注册函数**；失败转换不自动撤销此前副作用。 |
| 729–902 | CORS 配置、oasgen 链、OpenAPI YAML/JSON 与 freeze。集中注册 search/semantic/audio/vision/tags/frames/health/raw SQL/add/speakers/meetings/export/memories/artifacts/workflows/starred/activity/Vault/retention/data 等。相同路径不同 method、`/ocr` 兼容别名与同 handler 复用不等于重复策略实现。 |
| 904–1065 | 合并 oasgen Router 后追加 raw Axum 路由：privacy/chat/agent/structured outputs/feedback/liveviews、speaker sample、metrics/diagnostics/HD/reconciliation/retranscribe/transcription/connect broker 等。`/v1/audio/transcriptions` 的 250 MiB body limit 是局部 route 合同，不是全局 body 上限。raw 路由不因此自动进入 oasgen schema。 |
| 1067–1215 | 可选 PipeManager 路由、PipeStreamHub 与 output callback 接线，Pipe CRUD/install/create/schedule/activity/execution/history/session/store、stream 与 local chat；PipeManager/hub 使用各自 state，secret store 可选 Extension。 |
| 1217–1279 | ConnectionManager/WhatsApp、MCP 与可选 power state 装配；存在 session 且后台未 suspended 时可能在构造中自动 reconnect，不能把 build 当作无安装/进程副作用的探针。 |
| 1281–1329 | 六条 raw WS（frames/events/health/meeting overlay/status/metrics）、browser 兼容 aliases 与 canonical connection 路径接线、WorkflowCatalogSource Extension。升级 Response 与 detached callback 生命周期分离。 |
| 1330–1465 | state 与 middleware 接线，含内联 auth token 承载解析/403 响应。层序本身是 Interface 的一部分，不能机械交换；详见下一节。 |
| 1469–1484 | `catch_router_build_panic` 对 future catch_unwind，把字符串或未知 panic 转为 `io::Error`；兼容 `create_router` 会重新 panic。没有已启动资源的事务/回滚机制。 |
| 1486–1796 | 13 项测试声明，验证面见第 5 节；测试数量与实际运行分开。 |

## 3. 路由、认证、层序与副作用 owner

### 三种清单不是同一份知识

oasgen 链决定进入 schema 的 method/path/handler；raw Axum 链决定未由 oasgen 承载的运行路由；`is_api_auth_exempt_path` 决定身份豁免。三者目的不同，不能仅因均含路径字符串而认定重复实现，也不能生成一个泛化清单后假定消除了所有权限合同。豁免包括 health/WS health、设备状态、OAuth callbacks、browser pairing/notify 及 Pipe store 前缀；它不等于 Vault、Pipe、history 或隐私 release 的豁免。已有函数测试固定部分名单，但没有从全部实际路由/回调声明自动核对漂移的完整合同测试。

### 入站层序与身份承载

`.layer` 声明由内到外，入站为 **Trace → CORS → auth → timezone → Vault → Pipe permissions → Pipe backpressure → storage snapshot → privacy release → history_only → handler**（1330–1465）。各 owner 为 `routes/vault.rs`、`pipe_permissions_middleware.rs`、`routes/search/middleware.rs`、`routes/privacy_release.rs`、`search_only.rs`；HTTP upgrade 的 middleware 作用域不等于整条 detached socket 寿命，不推断整连接持有 MUTATIONS 锁。

auth 关闭时直接放行；开启时 localhost 也校验，不能照 `AppState` 的 non-localhost 注释概括实现。豁免先于 token 解析。承载优先级为精确 `Bearer ` 前缀的 header、`screenpipe_auth` cookie、原始 query 的 `token`；`header_token.or(cookie_token).or(query_token)` 意味着高优先级已提供但错误的值不回退到低优先级好值，query 不做 URL decode。授权接受匹配 API key 或 registry 中 active `sp_pipe_` token；失败返回真实 HTTP 403 JSON，WS 请求只降低日志等级，不放宽认证。

`pipe_permissions_middleware.rs:54–119` 另从 Bearer header 提取 Pipe token、查权限并插入 Extension；backpressure 依赖该 Extension，普通用户请求跳过。它与 server 支持 cookie/query 的承载范围不同。此为静态合同差异，未通过真实 HTTP 证明具体绕过，不把本轮调查写成漏洞复现或修复。

### 构造副作用的真实 owner

| server 接线 | 相邻 owner 证据 | 构造/失败/重复调用的限制 |
| --- | --- | --- |
| 596 coverage sampler | `recording_coverage.rs:194` 直接 spawn 5 秒 interval 循环，无 once guard、无返回句柄 | 每次 build 均可启动一份；本次未运行，不声称已观测资源泄漏。 |
| 606 summary finalizer | `meeting_summary/finalizer.rs:53`，`SPAWNED.swap(true, Ordering::SeqCst)` | 每进程一次，捕获首个 DB；不是每 router 新建，也不因后续 build panic 重置。 |
| 609–628 hot cache/warmup | `hot_frame_cache.rs:225–244,310` 的 skip/wait/warm owner | protected 模式不用原始共享 hot cache；timeline disabled/protected 可 skip，其他路径后台 warm。cache 的查询/覆盖规则不复制到 server。 |
| 727 artifact backfill | `routes/artifacts.rs:296–320` 直接 spawn，循环处理缺索引项 | 无 once guard/返回句柄；可有 DB/文件工作，调查未构造 router 或读取真实 artifact。 |
| 1072 Pipe output callback | `screenpipe-core/src/pipes/mod.rs:3425` take 旧 callback 后先 previous 再 cb | 不是替换或幂等注册；同一 manager 重复 build 会组合 consumer，未证明运行泄漏。 |
| 1235 WhatsApp reconnect | `screenpipe-connect/src/whatsapp/mod.rs:166–229` | `start_pairing` 可 stop 旧进程、ensure_deps、spawn gateway/watchdog；缺依赖时会 `bun add`。本次绝不调用、不读 session、不安装。 |

`try_create_router` 只把 build panic 变为启动错误，不表示撤回上述 spawn、callback、DB 或进程副作用。重新设计幂等性/rollback 是独立行为任务，不能夹在本候选的结构 keep 文档中实施。

## 4. 真实调用方、启动与关闭合同

| 调用方 | 已核路径与限制 |
| --- | --- |
| native `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:648–682,1015–1134` | 构造/注入配置；先 `bind_listener_with_retry`（仅 AddrInUse 重试），再 `try_create_router`；失败记录 boot/recording 错误并关 DB/secret pools，未见对 router 已 spawn 副作用统一回滚；成功后启动 graceful serve，再宣布 ready。 |
| native 同文件 1435–1510 | 关闭时先 mDNS/redact/scheduler/同步等，再发送 HTTP shutdown；等 serve task 最多 3 秒，超时 abort 后未再次 await；之后停 owned tasks/audio、关 DB/pools。注释意图是先停 HTTP/WS 再关池，但超时路径不能据此宣称已完成 drain。 |
| CLI `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1215–1237,1350,1679–1705` | 注入 hot cache/auth/Pipe registry；先 build 后 bind，与 native 先后不同；调用普通 `serve_router_with_listener`，其 shutdown 为 pending，不是 native 的显式 watch graceful 入口。 |
| CLI 同文件 2041–2110 | select 在 stop/DB failure/recording/server 结果间退出，再发其他工作使用的 shutdown channel 并做最长 15 秒 teardown；未看到将该信号接入 pending serve wrapper，也未显式等待该 server future drain 后再关 DB。不据 wrapper 存在宣称 CLI 已 graceful drain。 |
| `crates/screenpipe-engine/src/lib.rs:117` | re-export `SCServer`，保留公共及兼容入口；仓内未定位其他生产调用不等于不存在外部用户。 |
| 测试调用方 | `tests/router_contract_test.rs`、`routes/streaming.rs:1027–1042`、`routes/privacy_release.rs:193–207`、`routes/frames/frame_media.rs:1201–1211` 等真实构造 router；完整构造会经过上述副作用路径，不称纯函数。测试数据与生产运行分列。 |

`docs/features/user-context/controls-lifecycle.md` 的身份/Vault/Pipe/history/release 分层与承载差异已有文字记录，本轮只定向核对；功能文档及主 WIP 不改。`routes/websocket.rs:118–206` 的 TaskTracker/lifecycle owner 负责升级 callback 和 detached 工作的共享 shutdown；本候选只接线，不把 detached 生命周期误写为 HTTP handler 生命周期。

## 5. 测试声明、验证面与缺口

父文件 **13 项 = 10 sync +3 `#[tokio::test]`，0 ignored，全部未运行**。下表行号为测试函数声明行。

| 行 | 测试名 | 静态验证面 |
| ---: | --- | --- |
| 1500 | `graceful_shutdown_tears_down_live_connections_and_frees_port` | 自建 `/ping`、60 秒 `/hang` Router，127.0.0.1:0 真实 TCP；断言 shutdown 在 2 秒内终止连接并释放端口，不构造完整产品 router。 |
| 1571 | `graceful_shutdown_waits_for_upgraded_websocket_cleanup` | 自建 `/ws`、真实 tungstenite、lifecycle 与 Drop 标记；断言 callback 清理及端口释放，不验证所有生产 WS。 |
| 1645 | `router_build_panics_become_startup_errors` | 仅合成 future panic 与错误字符串；**不建 listener、不走 TCP、不构造完整 router**，也不测试副作用回滚。 |
| 1661 | `search_admission_scales_conservatively_with_read_pool` | 纯配额函数。 |
| 1668 | `cors_exposes_retry_after_for_browser_backoff` | exposed header 常量，不是浏览器 CORS 请求。 |
| 1673 | `mdns_advertising_skips_loopback_binds` | loopback 判断，不启动 mDNS。 |
| 1685 | `mdns_advertising_runs_for_lan_binds` | LAN 判断，不发布网络服务。 |
| 1697 | `cors_allows_exact_local_origins` | 纯 origin 判断。 |
| 1712 | `cors_rejects_localhost_prefix_origins` | 纯 origin 反例。 |
| 1726 | `chat_and_frame_routes_are_not_api_auth_exempt` | 纯豁免路径函数。 |
| 1742 | `pipe_stream_is_not_api_auth_exempt` | 纯豁免路径函数。 |
| 1747 | `api_auth_exemptions_stay_narrow` | 部分豁免/非豁免名单，不枚举全部 route。 |
| 1765 | `api_auth_accepts_only_active_pipe_tokens` | 纯授权函数与内存 registry，不经过真实 middleware/token 承载解析。 |

簇外 `crates/screenpipe-engine/tests/router_contract_test.rs` 全部 85 行已读，唯一 async `full_router_exposes_openapi_and_private_axum_routes` 使用内存 DB、disabled AudioManager、临时输出和真实 `try_create_router`，通过 oneshot 断言 `/openapi.json` 200 及两条 internal telemetry 路径非 404/405；**没有 listener**，也不完整核 schema、全部注册或权限链。streaming/privacy_release 的合成真实 router/WS 测试及 frame_media 的 fixture 不是完整启动/关闭或生产数据验收，全部未运行。

局部纯函数有测试不等于 auth 闭包无缺口：token 优先级/URL decode、403 response、真实 middleware 层序、route/exemption 漂移与上述重复构造/rollback 没有由这 13 项直接覆盖。反过来，也不能把它写成 auth 完全无测试。

## 6. Depth、Locality、deletion test 与实施代价

| 评估簇 | 删除后复杂度去向、可行替代与决定 |
| --- | --- |
| router/状态装配 | 删除 SCServer 后，替代服务器 owner 仍须接齐 route/state/Extension/feature 可选项/层序，native、CLI 和完整 router fixture 需要同一装配入口；不是声称现有客户端已经复制这些实现。拆一个继续透传完整 AppState 的注册包装只改变位置，未隐藏新的必知约束。保留集中 owner。 |
| oasgen/raw/auth 三清单 | 分别描述 schema、运行接线、身份政策；合并成通用元数据还需表示 method/handler/state/Extension/feature/豁免及 oasgen 差异，Interface 可能比当前声明更重。路径漂移值得独立合同验证，但不把不同知识误判为三份重复实现。 |
| 认证私有 Module | 技术上可将解析、判定与拒绝响应封装为私有 middleware，测试可经同一 Interface 发合成请求；并非因单 caller 就拒绝。现有路径/授权知识已具名集中，移动闭包后 state/registry 及各层语义仍需装配方掌握，当前未见第二份承载实现或规则分叉。新增模块、可见性、state 绑定和测试接线的代价，尚不足以由已证明的结构收益抵偿；测试缺口单独登记，不把新增测试伪装成深度收益。 |
| listener/graceful lifecycle | 两个生产调用方、多个合成测试复用服务器入口，隐藏平台 bind、HTTP JoinSet、WS cancel/wait 的顺序。删除后替代 owner 必须重建这些机制，现有 Interface 有 Leverage。平台 bind 与生命周期可分文件，但目前均在服务器 owner 内，机械外移未减少调用约束。 |
| router 启动副作用 | sampler/finalizer/cache/backfill/Pipe/WhatsApp 各有 owner，server 决定启动时机；重构为可回滚/幂等资源集合可能改变所有权和失败行为，不是单纯迁文件。未做运行基线，不据本次 keep 为重复构造背书；另立行为任务才可实施。 |
| AppState/测试外移 | 将状态结构另放文件仍公开同组依赖，不自动隐藏 handler 业务知识；现有测试直接命中生产小策略和 serve/panic Interface。只搬类型或测试不会修复承载层/真实 router 缺口，反而增加导入与可见性接线。 |

以上保留的是已有深 Interface 和必要装配，不以文件长短衡量 Depth，也不为假设的第二 Adapter 新建抽象。

## 7. 行为线索（只登记，不修复）

- **C183-B1**：Windows socket2 与其他平台 bind 不同；mDNS 仅非 loopback，`start` 与 `start_with_listener`/调用方手工 serve 的发布责任不同，多平台/真实网络 not-run。
- **C183-B2**：search 并发由 read pool 饱和减法后除 4、夹到 1..2；search/thumbnail 内存预算与 TTL 各自生效，不是全进程资源上限。
- **C183-B3**：`try_create_router` 非纯函数；coverage sampler/artifact backfill 每次 spawn，finalizer once 绑定首 DB，panic→io::Error 不回滚已发生副作用。
- **C183-B4**：同一 PipeManager 的 output callback take-then-chain，重复 build 叠加 consumer；未通过运行证明泄漏或消息次数。
- **C183-B5**：有 WhatsApp session 且未 suspended 的构造可能 reconnect，包含依赖安装/进程与 watchdog；本次未触发、不读 session、不安装。
- **C183-B6**：auth 开启时 localhost 也受校验，和 non-localhost 注释不完全一致；header→cookie→raw query 优先级不回退坏的高优先级值，query 不 URL decode。
- **C183-B7**：API key/active Pipe token 授权不等于完整 Pipe 权限；后者仅 Bearer 提取并插入 Extension，cookie/query 的合同差异未通过真实 HTTP 验证，不冒称已复现绕过。
- **C183-B8**：认证豁免/实际回调/raw route/oasgen 各有职责；现有纯名单测试不保证所有路径与前缀永不漂移。失败是真实 403，WS 只改日志等级。
- **C183-B9**：入站层序固定为 Trace/CORS/auth/timezone/Vault/Pipe/backpressure/snapshot/privacy/history；HTTP upgrade 返回不等于 callback 结束，不推断整连接锁或热变更效果。
- **C183-B10**：native 先 bind 后 build，CLI 与 `start` 先 build 后 bind；两种失败路径可能留下已启动 owner 工作，未验证统一 rollback。
- **C183-B11**：graceful 入口显式 cancel、终止并等待连接、等待 WS tracker；native 3 秒超时 abort 后未 await，不能宣称超时后一定先完全停服务再关池。
- **C183-B12**：CLI pending shutdown wrapper 与主 select/teardown 信号分离，未显式等待 server drain 再关 DB；本次未运行，不据名称推断 graceful。
- **C183-B13**：oasgen 与 raw Axum 的 schema 覆盖不同；250 MiB body limit 局部，CORS exposed header 断言不证明浏览器访问或完整 OpenAPI 正确。
- **C183-B14**：父 13 项只有两项真实 TCP/WS、一个纯 panic future，簇外完整 router oneshot 会走构造副作用；全部未运行，不能用声明数代替产品启动/关闭验收。

## 8. 入账与未运行

queue 仅更新 C183 的 reviewed 身份、investigation、decision、行为线索、risks 和 next；origin、旧 current baseline/blob/drift、slice、invariants、implementation、acceptance、integration、task_commits 原样。由 pending/undecided 推进 reviewed/keep 后，240 项应为 **90 pending /150 reviewed**；decision **89 undecided /126 keep /25 refactor**。运行三维仍为 **235 not-started /5 implemented**、**235 not-run /1 blocked /4 passed**、**236 not-integrated /4 integrated**。

静态文件/JSON/身份/范围校验不算运行验收。真实 router/HTTP/WS、认证/Vault/Pipe/history/privacy 全链及热变更、OpenAPI 生成、构造副作用/重复调用/失败回滚、drain/超时/关闭次序、WhatsApp/Pipe/mDNS、App/native、多平台/性能均 not-run；C183 顶层仍 not-started/not-run/not-integrated，文档本地合入不提升。133 保持 blocked，不重试服务/换端口/放宽隔离/宿主回退；043/C125 不重试。039 未完成，继续其他独立 pending 候选。
