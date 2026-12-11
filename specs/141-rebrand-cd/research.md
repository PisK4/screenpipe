# Research：Rebrand C＋D

**核对基线**：`Master@f928bab7f4f9d297081f80024f34e9909774b18d`（2026-12-03）
**核对类型**：源码与现行规格静态阅读；未运行产品、未访问真实凭据或第三方授权服务。
**工作区**：`feature/rebrand-cd`；本规格目录 `specs/141-rebrand-cd/`。

## 1. C：连接授权与回调

### 1.1 普通 Connector OAuth：17 个 provider

**源码事实**：`crates/screenpipe-connect/src/connections/mod.rs` 注册 66 个 integrations，其中 17 个实现 `oauth_config()`。统一回调常量是 `http://localhost:3030/connections/oauth/callback`（`crates/screenpipe-connect/src/oauth.rs`）；回调通过进程内待处理 state 唤醒授权流程，不经 OAuth exchange broker。Calendly、QuickBooks、Slack、Zendesk、Zoom 五家覆盖为旧 HTTPS callback，其余 12 家使用 localhost。

| Provider | 当前 callback | 多实例语义 | 证据入口 |
|---|---|---|---|
| google_docs | localhost | 支持 | `crates/screenpipe-connect/src/connections/google_docs.rs` |
| google_calendar | localhost | 支持 | `crates/screenpipe-connect/src/connections/google_calendar.rs` |
| outlook_email | localhost | 支持 | `crates/screenpipe-connect/src/connections/outlook_email.rs` |
| teams | localhost | 支持 | `crates/screenpipe-connect/src/connections/teams.rs` |
| microsoft365 | localhost | 支持 | `crates/screenpipe-connect/src/connections/microsoft365.rs` |
| hubspot | localhost | 不支持，默认槽 | `crates/screenpipe-connect/src/connections/hubspot.rs` |
| supabase | localhost | 不支持，默认槽 | `crates/screenpipe-connect/src/connections/supabase.rs` |
| vercel | localhost | 支持 | `crates/screenpipe-connect/src/connections/vercel.rs` |
| calcom | localhost | 支持 | `crates/screenpipe-connect/src/connections/calcom.rs` |
| notion | localhost | 不支持，默认槽 | `crates/screenpipe-connect/src/connections/notion.rs` |
| jira | localhost | 不支持，默认槽 | `crates/screenpipe-connect/src/connections/jira.rs` |
| github_issues | localhost | 支持 | `crates/screenpipe-connect/src/connections/github_issues.rs` |
| zendesk | 旧官方 HTTPS callback | 支持 | `crates/screenpipe-connect/src/connections/zendesk.rs` |
| zoom | 旧官方 HTTPS callback | 支持 | `crates/screenpipe-connect/src/connections/zoom.rs` |
| calendly | 旧官方 HTTPS callback | 支持 | `crates/screenpipe-connect/src/connections/calendly.rs` |
| slack | 旧官方 HTTPS callback | 支持 | `crates/screenpipe-connect/src/connections/slack.rs` |
| quickbooks | 旧官方 HTTPS callback | 不支持，默认槽 | `crates/screenpipe-connect/src/connections/quickbooks.rs` |

基线中所有 17 家的 code exchange 与 refresh 都经 `EXCHANGE_PROXY_URL = https://screenpi.pe/api/oauth/exchange`：交换入口 `oauth.rs::exchange_code`，刷新入口 `oauth.rs::refresh_token_instance`。T003 后五家可显式配置自带 app 直连，见下节；未配置的新授权及无 app 标记的旧 token 仍走上述 broker。后台刷新调度器每 15 分钟扫描一次，调用相同 refresh 链，按 token 的 app 标记选路。客户端源码没有服务端代码，无法证明旧服务端实际持有 secret 的实现、服务可用性或供应商账户注册条件。

实例凭据按 `oauth:<integration_id>[:<instance>]` 保存；实例身份优先显式值，否则 Slack 从 team id、其他 provider 从 email 推导。写入及默认槽协调包含刷新 generation 与并发保护。该数据语义需保留。`chatgpt_oauth.rs` 是独立的 OpenAI OAuth/PKCE 实现，不属于这 17 个 Connector，不据此扩大本规格普通 OAuth 清单。

**需外部核实，而非源码事实**：供应商当前是否允许桌面 public client、PKCE、localhost redirect、用户自行注册 app、client secret 的分发限制及 revoke endpoint；上述五家旧 redirect 在供应商后台是否还能使用。已有 refresh token 属于旧 client；代码没有证明可迁移。

### 1.1.1 T003 自带 app 机制切片（2026-12-04）

按 [自带 app 实施合同](contracts/oauth-user-app.md) 已补机制实现：只覆盖运行期 id `google-docs`、`google-calendar`、`outlook-email`、`teams`、`microsoft365`，不接受路线表中的下划线源码文件名作为别名、不迁移旧键。复用 SecretStore 的独立 `oauth-app:` 键，不把 app 配置混为账户凭据。固定 provider endpoint、S256 PKCE、flow 快照、token app 指纹、owner-only HTTP 配置接口与无回退失败语义已接入 connect、engine 路由及 Tauri start／exchange；无 UI、tenant 或任意 endpoint 输入，不改变 Tauri 命令签名。设计先以 `fe07da983` 独立提交，产品／测试／现行文档作为后续同一切片提交。

三支共享红测曾实际断言失败（overlay 覆盖 app 标记、无匹配 app 仍可写 token、带标记缺配置仍走 broker），随后修复根因；当前 `oauth::` 先列举 65 项再实跑 65 passed。测试使用内存 SecretStore、隔离数据目录和 loopback 假 provider；覆盖 public／secret form、S256、错误不回显、307／308 不跟随、app 改删与坏配置零写入、旧 token 不被新 app 接管、刷新保留实例和 app 标记，以及同步重试不跨 app。engine 的配置路由测试首次在离线 ORT 链接期 exit 101，未进入执行；随后在 `19de377a7` 使用本机既有 arm64 ONNX Runtime 1.24.2 静态库，以命令级 `ORT_LIB_PATH` 先列举 9 项再实跑，9 passed、0 failed。静态库实测 SHA-256 为 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`；缓存目录名 `612739f7…` 对应 dist 表声明的下载归档摘要，不是库文件摘要，未在本轮复核归档字节。该复验使用内存 SecretStore、临时目录与 tower `oneshot`，不是仓内固定 ORT 供给或分发验收。官方 `test:tauri` 仍在 MCP SDK 解析失败的 prebuild 阶段 exit 1，未进入 Tauri Rust 编译或测试收集。不安装依赖、不改 feature／lock、项目配置或 workflow，不裸跑 Tauri Cargo 绕过；精确命令与证据边界见 acceptance。

官方协议资料仅证明 form／PKCE 等请求形态，不证明用户 app 已注册或接受现行 localhost callback。机制落地但无人配置时默认仍走旧 broker，C 未完成。T003–T006 和 FR-001／SC-001 保持原状态；逐 provider 的新 client、后台 redirect、用户重新授权仍是外部前提。旧 token 不因保存 app 而迁移；带绑定 token 缺 app 或身份不匹配时拒绝直连刷新、不删除凭据、不退回 broker。新配置接口在无非空 owner key 时不可用；支持五家的桌面授权在 SecretStore 不可用时直接失败，只有正常读到“未配置”才走旧授权路线。

### 1.1.2 T004 四家协议分化（2026-12-05）

按 [T004 实施合同](contracts/oauth-user-app.md#t004-四家协议扩展2026-12-04实施合同) 扩展九家显式自带 app；不把 T003 五家的 form／S256／refresh_token 形态套用于全部 provider：

| Provider | 已查官方资料与实现选择 | 仍待核实 |
|---|---|---|
| HubSpot | v3 token endpoint，form body 发送 client_id／必需 secret；refresh_token grant；文档未提 PKCE，保守不发送，不等于证明不支持 | 真实 app／callback／scopes 与授权续签 |
| Supabase | Management API integration，非 Supabase Auth 登录；HTTP Basic + form，不重复 body 凭据；官方推荐 S256 | OpenAPI 仅列 grant 与 refresh_token，无条件式 required；完整续签条件与 TTL 未验 |
| Cal.com | 官方接受 form；public 用 S256、不带 secret，confidential 带 secret、不发 PKCE；两类都使用 refresh_token | 是否强制字面 code_challenge_method 参数、真实后台配置未验 |
| Vercel | Integration OAuth，非 Sign in with Vercel；code exchange 取得 installation_id 后立即用 Basic + client_credentials 取首个短期 token，不使用初始 access token、不带 scope 或 refresh_token | 新 app 是否已启用可用路线、真实 callback／授权／续签未验；不执行不可逆后台切换 |

官方资料链接与精确字段见合同。复用旧 `user-app-v1` 指纹，不加入 secret 摘要，保留同 app secret 轮换；缺必需 secret 的配置在保存前返回固定 400。新绑定 Vercel 使用 installation_id 区分实例、按实际 1–3600 秒 expires_in 校验；过期后仍可恢复并按需续签，不改无绑定旧 token 的键／身份，不启无 refresh_token 的后台保活。同进程、同一 SecretStore 的槽位／installation 以异步锁协调，重读后复用已更新有效 token；不声明跨进程锁或原子 compare-and-set。

12 支入口红测先全部失败；engine 新四家回归另实际捕获 HubSpot 缺 secret 返回 503 而非 400，再将 handler 接到 provider-aware 校验。最终 connect `oauth::` 先列举 77 项再实跑 77 passed，engine 配置路由先列举 10 项再实跑 10 passed；不与 T003 历史 65／9 相加。内存 SQLite、loopback wiremock／tower oneshot、隔离数据目录；engine 借既有本机 ORT，不是固定分发供给。当前源码摘要与精确命令见 [T004 验收](acceptance.md#t004-四家协议扩展2026-12-05)。四家新 client、后台 redirect／scopes、用户重新授权均仍逐家 blocked，T004 保持未勾选，FR／SC 不提升；未配置新 app 时默认旧 broker 仍在，C 未完成。

### 1.1.3 T005 三家协议分化（2026-12-05）

按 [T005 实施合同](contracts/oauth-user-app.md#t005-三家协议扩展2026-12-05实施合同) 扩展到十二家显式自带 app。运行期 id 为 `notion`、`jira`、`github`；`github_issues.rs` 是源文件名，配置接口不接受 `github_issues` 别名，不重命名旧键。三家都要求用户自带 secret，不将桌面 SecretStore 等同于 confidential server。

| Provider | 已查官方资料与实现选择 | 仍待核实 |
|---|---|---|
| Notion | JSON + HTTP Basic，body 不重复凭据；token 请求固定 `Notion-Version: 2026-12-01`；授权 URL 始终带 redirect_uri，交换保留同值；不发未核实 PKCE；refresh 轮换，逐层投影 workspace／bot／owner／模板 metadata | 普通 authorization_code／refresh schema 未列 TTL，不伪造有效期；真实 app／localhost redirect／权限／授权和轮换未验；内容 API 版本仍为原 `2022-06-28` |
| Jira | JSON body client_id／必需 secret，无 Basic、不发未核实 PKCE；保留 audience／prompt／offline_access；轮换新 refresh，保留既有 cloud_id／workspace_name | 90 天 inactivity、10 分钟 reuse leeway 不作本地并发保证；真实 app／callback／scopes／accessible-resources 与轮换未验 |
| GitHub | form body 凭据 + S256 verifier，web flow 仍要求 secret；交换不发送文档未列的 grant_type，显式 Accept 取 JSON；保持 repo read:org，不加 offline_access；兼容长期无 refresh 与实际返回的过期／轮换形态 | 不把 OAuth App 与 GitHub App 行为等同；真实新 app／callback／PKCE 交换／login 实例和可选刷新未验；推荐 IP loopback 不证明当前 localhost 被允许 |

扩展唯一 token_request 的编码、header 与响应投影，旧九家请求形态及 `user-app-v1` 指纹不变；未知回显、嵌套 secret／code 和伪造绑定不落盘，null 不用于清除 metadata。三家刷新以同进程同一 SecretStore 的精确槽位锁协调，锁内重读后复用有效结果，写回前重查 app／槽位；断开、重连或同步替换时拒绝覆盖，不宣称跨进程锁或数据库原子 CAS。仅 invalid_grant 且精确槽出现同绑定的不同 refresh token 时重试一次。长期 GitHub token 保持可读、可枚举且不制造后台刷新；旧无绑定 token 即使配置新 app 仍走原 broker。

15 支新增测试先收集后实际入口红；实现后首次运行 13 passed／2 failed，失败是测试共享高水位键造成的代次污染，单独并发用例通过后改用独占测试槽位，保留精确 1→2／2→3 断言，未改生产代次逻辑。随后定向 15 项、完整共享 OAuth 92 项及配置路由 11 项分别先列举再实跑通过；使用内存 SQLite、loopback wiremock／tower oneshot、每次新建数据目录，engine 只借既有本机 ORT。精确命令、六项源码摘要与失败历史见 [T005 验收](acceptance.md#t005-三家协议扩展2026-12-05)，不与旧结果相加。未注册或授权真实 app，三家外部前提分别 blocked，T005 保持未勾选、FR／SC 不提升；默认旧 broker 未退出，C 未完成。

**T005 静态复核后的本地补测（2026-12-05）**：基于机制提交 `de4acf023`，仅新增三支测试，不改产品接口或固定端点。三家坏绑定经生产刷新／读取入口在请求前拒绝并保留原字节；同 app secret 原地轮换后以新凭据完成 mock 刷新，再从生产有效缓存读取入口取新 token；`Arc::ptr_eq` 直接验证锁对象只按精确 store／provider／instance／installation 身份复用。新测试与完整共享 OAuth 均先列举再运行，分别 3 项与 95 项通过（95 项含 18 支三家测试）；engine 未重跑，历史 15／92／11 证据保留。非 loopback HTTP 请求导向绑定但不监听的本地代理端口，loopback mock 直连，不是 OS 级断网证明。成功生产直连刷新、scheduler 整链与三家真实授权仍未覆盖，T005 保持 `[ ]`，FR／SC 不提升；详见 [本地补测验收](acceptance.md#t005-本地边界补测2026-12-05)。

### 1.1.4 T006 五家取证与 Slack public-client 切片（2026-12-05）

五家不能统一改成本地 callback；逐家事实、官方链接和解除条件见 [T006 合同](contracts/oauth-user-app.md#t006-slack-用户令牌切片2026-12-05实施合同)。本片仅实施 Slack public-client S256、user_scope 和用户 token，拒绝配置 secret；通用 rotation 页的 confidential-client secret 规定不覆盖 PKCE 页明确的 desktop 无 secret 例外。启用 PKCE 是用户后台的一次性不可逆操作，本工具不代办；localhost desktop redirect 禁 bot scopes。PKCE app 的 refresh token 30 天过期；轮换 access 的文档 TTL 为 43200 秒，实现采用真实响应，不伪造有效期。真实 app 是否接受现行 localhost URI 仍须用户重新授权验证。

已下载的 Slack 官方原页（ignored 本机证据）：`target/t006-slack-pkce.WLbWRa/page.html` 58668 B，SHA-256 `fcdb52242d352e34813e2651be72e3252bfde10ab303474cd6de6ea4a2496c03`；`target/t006-slack-access.fuEyR6/page.html` 96575 B，`46b8ef1c4cd228fd06c81ad7f761b9c21e36bed62f52e6c172725238cd928f03`；`target/t006-slack-rotation.3DijVn/page.html` 69854 B，`f2fafedef9f32176f733da9742da0e5da21f8e00945c944c461401cdd5880b52`。分别核对 PKCE／desktop 例外、嵌套 authed_user／team、平铺用户刷新与轮换；定向摘录不是逐页全文审查，不能依据缺失推出不支持。Calendly 创建 app 原页 `target/t006-calendly-app.uYbA5N/page.html` 169104 B，`ac3104116a13c1ba20e1c6ff0d8c7649d0ba494a3393690acc69c1d730d6711f`。Zoom 原页 curl 404，目录为空；WebFetch／检索摘录另列，不冒充原页已保存。

Slack 新 token 按白名单重建用户字段，内部同步顶层 token／refresh／expiry 与 authed_user，复用 scheduler、generation 与精确槽位协调；请求前读取覆盖 test／send／read，不改变旧无绑定 token／webhook。另四家本片不新增配置支持：Zoom 缺按 provider 的数字 loopback／监听合同；Calendly 生产要求 HTTPS，native／server 认证与数值 TTL 另核；Zendesk 缺客户子域 endpoint／指纹及生产 callback 合同；QuickBooks 生产 HTTPS 与环境凭据路线未解。五家真实注册、后台配置与重新授权均仍 blocked，T006 不勾选，默认 broker 仍存在，C／SC-001 未完成。Tauri 回调优先级与 3030 守卫需官方队列测试；AB 仅确认没有占用，不构成原生测试时段授权。

**T006 实施与本地验证（2026-12-05）**：在 `44ae07798` 基线上扩展到十三家可选自带 app，T005 当时的十二家口径保留为历史。Slack 只投影 user token，顶层与嵌套字段同步，刷新拒绝用户／team 身份改变；仅精确 `invalid_grant`／`invalid_refresh_token` 且同绑定、同身份同步到不同 refresh token 时重试一次。原始 JSON 消费会绕过 app／expiry 检查，15 分钟 scheduler 扫描与提前 10 分钟窗口也不能保证永不过期，因此新增只针对绑定 token 的窄读取，覆盖 test／send／read，并按实际读到的 effective instance 刷新；无绑定旧 token／webhook 不接管。先记录 14 支入口红与消费组 1 passed／5 failed，再实现并验证；去重后的最终五组分别先列举再运行，Slack 20 项、共享 OAuth 115 项（已含 20 项）、连接测试 3 项、engine 配置 12 项、Slack 接口 5 项均合成通过。桌面已实现新 app localhost 优先及 3030 前置守卫，但两支 Tauri 源码测试未获官方队列排期、未运行；无真实授权，另四家不加配置支持，T006 与 FR／SC 不提升。十一项身份与历史红绿记录见 [Slack 验收](acceptance.md#t006-slack-用户令牌切片2026-12-05)。

### 1.1.5 T006 Zoom public-client 与一次性数字回环（2026-12-05）

后续改用大写 [PKCE 原页 URL](https://developers.zoom.us/docs/integrations/PKCE/) 成功保存 `target/t006-zoom-pkce-source.OSt8Ro/page.html`（593358 B，SHA-256 `db839b376d05cd8ed1b6492d4391941ccc88d8033939215cb90777ab3d00f723`）；上节 Slack 期的小写 URL 404、空目录与摘录记录保持原样。原页明确要求数字 `127.0.0.1`／`[::1]` 而非 localhost、只绑回环、每次授权选新临时端口、收到授权响应立即关闭监听；注册匹配只忽略端口，换码仍须使用授权时的同一个完整 redirect_uri。public app 必须 S256，交换和刷新均不发 secret 或 Authorization；用户须自行启用 Use Public Client OAuth，登记 numeric loopback allow list／权限并重新授权，不由工具操作真实后台。

**决定与排除方案**：既有引擎是常驻服务，`recording_config.rs` 的 listen_on_lan 可使其绑定 0.0.0.0，因此不能仅改为 `127.0.0.1:3030` 或复用引擎 callback。connect crate 以既有 Tokio／reqwest 实现一次性 `127.0.0.1:0` 监听，不加依赖；只在 AddrInUse 时重试一次。实际完整 URI 仅记录在本次 UserAppFlow，不进入持久 app 指纹；任何 host／port／path／scheme／query／fragment 差异均在换码请求前拒绝。一次 accept 后立即关闭监听；读取最多 16 KiB／10 秒、响应写入最多 2 秒且均受整体 OAuth timeout 约束，校验 GET HTTP/1.1、精确 Host／path、唯一且同值 state、互斥且无歧义的 code／error；取消、超时、drop、abort、坏请求与浏览器打开失败均释放，不保留常驻任务，页面不回显授权材料或原始 provider 错误。

**实现与保真**：固定 `https://zoom.us/oauth/token`，public form 五字段交换／三字段刷新，不扩 scope、不发 Basic／secret。响应只投影 access／refresh／bearer／实际正数且不溢出的 TTL 及可选 scope，拒不完整轮换；缓存尚有效也先校验绑定与存储形状。刷新沿用同进程同一 SecretStore 精确槽位协调、锁内重读与写前 app／slot 比对，保留账号 metadata；Zoom 非 2xx 不进入同步轮换重试，不宣称跨进程锁或原子 CAS。配置沿用 owner-only／拒 Pipe，带 secret 固定 400，DELETE 只删 app。桌面仅新 Zoom app 用一次性回调，不登记 PENDING_OAUTH、不过 3030 守卫；无 app 的旧 HTTPS relay、无绑定 token 的旧 broker、12h keep_alive 与其他十三家协议／指纹保持不变。

**本地证据与边界**：七支入口行为红后实现转绿，再补至 16 支协议／真实 loopback 生命周期测试。共享组首次 130 passed／1 failed 来自旧 Slack 测试仍拒合法 zoom；仅把该拒绝值改为非法别名 zoom:injected，未改 Slack 产品代码或放宽断言。最终三组分别先列举再执行：Zoom 16 项、共享 OAuth 131 项（已含 16 项及 Slack 20 项）、engine 配置 13 项均通过，各组和历史结果不相加、不改绑；十二项源码身份与精确命令见 [Zoom 验收](acceptance.md#t006-zoom-public-client-切片2026-12-05)。代理变量守卫不是 OS 级断网；engine 仅借本机 ORT。Tauri 四支 t006_ 源码测试未获官方队列排期、未编译／执行，真实 Zoom 授权、固定生产端点与 scheduler 整链未验；Calendly／Zendesk／QuickBooks 结构性路线仍各自 blocked，T006 保持 `[ ]`，FR／SC 与默认 broker 状态不提升。

### 1.1.6 T006 Zendesk 租户绑定与完整消费快照（2026-12-05）

**官方依据**：注册页允许 localhost／127.0.0.1 使用 HTTP，public client 必须 PKCE；PKCE 页明确 secret 可省略而非禁止。Grant API 接受 JSON 或 form、要求 scope、声明 refresh 单次使用并立即替换旧 access／refresh；TTL 是秒，旧 client 可以返回 null。因此保留现行 `http://localhost:3030/connections/oauth/callback` 及登记 pending 前的 3030 守卫，不照搬 Zoom 临时监听；采用 JSON＋S256＋既有 `read write`，secret 可选，不发 Basic／Authorization。四份原页路径和 SHA-256 见 [Zendesk 合同](contracts/oauth-user-app.md#t006-zendesk-租户绑定切片2026-12-05实施合同)；完整 URI／端口匹配和真实 client 接受性未核实。

**决定与保真**：`UserOAuthApp` 仍只有 client_id／可选 secret，同一 global app 可服务多个租户；不把子域加入 app 配置，也不接受任意 URL。严格小写子域在本次 flow 绑定一次，静态 provider 模板与可执行 endpoint 分离；app 指纹保留模板，token 另绑定 app 指纹＋完整租户 endpoint，旧十四家指纹不变。授权地址、换码地址、token 子域与保存槽一致；桌面 metadata 只核对、不改绑。刷新端点只从已存 token 子域生成；同进程、同一 SecretStore 精确槽位锁内重读、复用有效结果、写前重查 app／slot，只有 400／401 JSON 精确 invalid_grant 且同步到同绑定／租户的不同 refresh 才重试一次。不宣称跨进程锁或数据库原子 CAS。

**消费与有效期**：严格投影有效 access／refresh／bearer、scope 和非 null 正整数 TTL，拒绝溢出；缺失／null access TTL 清旧 expires_in／expires_at，缺 refresh TTL 清旧字段，不伪造期限。Test 与 proxy 共用完整快照 loader，显式 instance／非空手工子域冲突、坏绑定、歧义及存储读取错误固定失败，不降级 Basic；刷新后只精确重读原槽，地址与 Bearer 来自同一份 JSON。通用 resolve_base_url 仍是手工凭据优先，Zendesk loader 在此前拒绝冲突，不冒称全局解析优先级已改。无绑定旧 OAuth、纯手工凭据和未配置 app 的旧 relay／broker 均保留。

**本地证据与边界**：八支入口行为红后实现；消费组 11 passed／2 failed 暴露子域实例身份／写槽及坏候选 JSON 被吞问题，补根因后扩至 17 支。重复模块 E0428、后续 subdomain 可见性 E0603 是编译失败，另立记录，不冒充行为红；check2 的 17／148／15／14／5／22 保留原身份。独立审查发现未选中 OAuth 时，无关租户的手工连接被其他绑定账号误拒；新增两支定向测试先得到 1 passed／1 failed，仅修无结果分支后 2 passed。只有非空手工子域不匹配任何绑定槽名／token 子域才可走原 Basic，匹配、缺失／空值、存储错误仍拒绝；已选中 token 的校验不变，唯一账号被 Fallback B 选中后与其他手工子域冲突仍报错。最终 review3 六组分别先列举再实跑，Zendesk 19、共享 OAuth 150（含这 19 支及 Zoom 16／Slack 20）、scheduler 15、engine 配置 14／proxy 5／解析 22 项通过，各组不相加；相对 check2 仅 Zendesk loader／测试两项摘要改变。二十项身份与命令见 [Zendesk 验收](acceptance.md#t006-zendesk-租户绑定切片2026-12-05)。四支 proxy 拒绝路由和一支成功快照解析不能写成成功外部代理整链；代理变量守卫不是 OS 级断网，engine 只借本机 ORT。Tauri 六支 t006_（新增 Zendesk 两支）未获官方队列排期、未编译／执行，真实 app／后台配置／重新授权、生产端点与 scheduler 整链均未验。Calendly／QuickBooks 路线仍各自 blocked，T006 保持 `[ ]`，默认 broker、C／FR／SC 不提升。

### 1.2 MCP OAuth：两种 redirect 合同

**源码事实**：`crates/screenpipe-engine/src/mcp_servers_api.rs` 的 OAuth start 请求接受可选 `app_scheme`，不接受用户任意指定 `redirect_uri`。

- 不传 scheme：redirect 为本机 `http://localhost:3030/mcp-servers/{server_id}/oauth/callback`。
- `app_scheme=screenpipe` 或 `screenpipe-enterprise`：redirect 指向旧 `screenpi.pe` relay；relay 到桌面 scheme callback 后，再由 `components/deeplink-handler.tsx` 转交本机 MCP callback。
- 其他 scheme 被拒绝。`lib/connections/mcp-oauth.ts` 当前返回 `screenpipe`；手工 client id 的连接流程走 localhost。最终 scheme 的新身份属于后续 E，不在本轮发明替代值。
- MCP provider token exchange 与 refresh 直接 POST provider discovery 得到的 `token_endpoint`，不走普通 Connector broker。

**需外部核实**：旧 relay 的线上实现、域名/应用注册控制权及各 MCP provider 的真实回调限制。本规格不把 MCP token exchange 描述成经普通 OAuth broker。

### 1.3 Composio：用户 consumer MCP

**源码与现行文档事实**：`apps/screenpipe-app-tauri/lib/composio.ts` 将用户提供的 `ck_` consumer key 配置到 `https://connect.composio.dev/mcp`，header 为 `x-consumer-api-key`；先测试 endpoint，再保存通用 MCP 配置与 SecretStore 引用。生产客户端不再调用旧 `/api/composio` relay。现行合同保留旧 relay 条目和 secret，不覆盖用户条目、不自动删除；这源于 `specs/134-composio-account-decoupling/spec.md` 的 FR-002/006 与 Story 3。

**验收边界**：134 的真实 consumer 授权、真实只读工具调用、进程重启与撤权仍为 blocked（无安全测试账户）；mock 不能关闭该项。本轮继承此限制，不访问现有用户凭据，也不批量迁移旧 MCP/Pipe 配置。

## 2. D：默认运行与构建供给

以下是对基线 `f928bab7f` 的静态代码盘点；外网可用性记录是有限时点抽查，不构成长期 SLA、分发许可或来源所有权证明。未创建远端仓库、未上传制品，也未运行真实安装/模型下载。

### 2.1 D1 Skills registry 与 bundled 内容

**基线事实与修正**：基线 `f928bab7f` 的桌面目录有 14 项，以 `include_str!` 嵌入，但运行时优先读取旧发行方 GitHub `main`，失败才回 bundle；安装空 ref 默认 `main`，并先删除同名目标再 rename，不能保证既有用户修改保真。此前“子树未见逐条许可证据”的盘点不准确：2026-12-03 固定内容审计确认 **14 个子树全部含 `LICENSE.txt`**，根目录没有 LICENSE 不等于子树没有许可。

**T008 采用的固定合同**：目录只读随包 `skills-registry.json`，不请求远程 registry、不回退分支/tag。Anthropic 9 项固定 `6e83444ffacecd38b93d1be8381967de84a427f6`，OpenAI 5 项固定 `49f948faa9258a0c61caceaf225e179651397431`。私有 `skills-registry-lock.json` 记录精确 tuple、文件集合、子树 SHA-256、可执行文件及 LICENSE/NOTICE/OFL 路径和校验值。聚合算法为相对路径统一 `/`、按 UTF-8 字节排序，逐行连接 `path\t小写文件SHA256\n` 后再 SHA-256；不是归档整体 hash。安装须匹配目录，下载实际字节限额仍为 300 文件／单文件 10 MiB／总计 40 MiB；完整集合、内容、许可及 Git mode 验证通过后，才以原子 no-replace 落地。已有目录、文件或符号链接一律拒绝且不联网，不自动更新或删除；本次失败只清理自己的 staging。

**固定来源审计证据**：两份 codeload 归档分别为 4,289,149 bytes／SHA-256 `093b2096af342407d3db2c1d803103146eea267d9bd366490d45d2f498a9da4d` 与 1,451,583 bytes／SHA-256 `d0610c3eb29cfede17ba5aca1544817b317a03915a82037942958e2f54007ddf`。用 `git fetch --depth 1 --filter=blob:none origin <固定SHA>`、`git ls-tree -r FETCH_HEAD` 核对文件集合、mode 与 `sha1("blob <size>\0" + bytes)`；14/14 一致，共 357 文件、10,126,537 bytes、22 个 `100755`，无 `120000` 链接、hardlink、submodule 或特殊项。逐项集合/hash 与许可校验值在随包 lock 中，不依赖临时审计目录恢复。

**上游声明与发布边界**：Notion Meeting Intelligence 是 MIT（Notion Labs, Inc.）；其余 13 项为 Apache-2.0。Playwright 还带 Microsoft 派生署名 `NOTICE.txt`；Canvas Design 另有 27 份字体 OFL-1.1，均在 lock 中。PDF／Excel／Word／PowerPoint／Sentry 的 Apache 附录仍为上游占位版权行，Frontend Design 无填写版权行；原样保留、不虚构权利人。Anthropic 根 `THIRD_PARTY_NOTICES.md` 提及 imageio／FFmpeg，但九个子树未包含或引用这些组件，未纳入安装集合；未来引入时须重核。内容/声明核对不是独立法律审查，也不把第三方重新许可为项目 MIT；对外分发的权利审查仍 blocked，解除需针对具体内容与衍生要求的可核验材料。未核验许可的新条目不得加入可安装集合。

MCP 的只读 `screenpipe-skills` 工具另从仓内生成的 bundled skills 暴露 22 条内容，不联网，不与桌面第三方技能目录混同。离线可浏览目录和保留既有安装，首次下载失败明确报错，不暗中替换来源。真实逐技能安装与 Windows/Linux 原生行为仍需分开验收。

### 2.2 D2 第一方 MCP 包与预热

**基线事实**：基线 `f928bab7f` 的 `crates/screenpipe-core/src/agents/acp/runtime.rs` 以 `screenpipe-mcp@latest` 构造会话 spawn；桌面 `src-tauri/src/pi.rs` 每次启动以 `bun x screenpipe-mcp@latest` 预热，最长等待 120 秒，没有用户关闭开关。预热失败只记录诊断，不等待其完成后才启动，不把录制绑在此下载上。Pi 本体 `@earendil-works/pi-coding-agent@0.84.1` 是另一项固定版本第三方依赖，不与第一方 MCP 混同。

**外部时点证据及风险**：盘点时 npm `latest` 指向 `screenpipe-mcp@0.22.0`，仓内 `packages/screenpipe-mcp/package.json` 为 `0.20.4`。因此当前代码实际执行内容可能不同于 checkout 源码。该 tarball 内 `LICENSE.md` 标作 `SEE LICENSE IN LICENSE.md`，正文为 Screenpipe Commercial License；仓内根许可后来已切换为 MIT，但该发布早于切换。npm 同一时点发现 `screenpipe@0.4.58` 与 `@screenpipe/sdk@0.4.3` tarball 也带商业许可正文。此为发布制品快照，不代表本轮重新发布或已确定法律结论。

**T009 已实施源码、未完成验收**：采用仓内 package 本地 Bun build，不发 npm、不 install、不 `bun x`。`stage-mcp-bundle.ts` 暂存完整 dist、package.json、README 与许可证据；专用 `screenpipe-mcp.bundle.json` 包含 schema/name/version/固定入口、源码 commit/输入摘要/Bun 版本、排序后的逐文件 size/SHA-256。指纹命中仍验内容，坏包重建失败即停止；同盘独立 staging 与唯一 backup 保护旧包，替换失败尝试恢复。pre_build、前端缓存早退前及原生 dev 都接入；五份 resources 明确声明 `mcp`，不改变轻量 dev:web。

core 共用 `resolve_in/from_env/stdio_args/http_args`，固定逻辑身份 `screenpipe-mcp@0.20.4` 不再当包管理器参数。App build.rs 校验 stage 并把 manifest 原始字节 SHA/version 编入 App；main 在 hidden mode 前用 `env!` 覆盖身份，只由 Tauri 资源目录提供正常启动 root。core 环境变量只是传输，不能以资源 manifest 自证可信。预热独立线程与 ACP stdio/HTTP 使用同一绝对本地入口；缺包/坏包省略第一方 MCP，不回退 registry，不删除用户 MCP/companion。三条路径设置 local-only，包内 client 和 HTTP 只用显式本地 key；独立 package 的旧非 local-only discovery 保留。校验到执行之间的文件系统竞态仍在，Unix O_NOFOLLOW 不构成对可改写二进制/构建机攻击者的防护。

**局部证据与阻塞**：历史 core bundle 8、runtime 66、stage/前端构建入口 18、client/bundled skills 38 项通过及 SDK 加载／真实 stage 失败记录保留在 acceptance。2026-12-04 按一次性授权执行 MCP 独立包的 frozen-lock／ignore-scripts 恢复，202 包安装成功，package／lock 字节未变；SDK `1.27.1`、顶层 zod `3.25.76`、SDK 嵌套 zod `4.3.5` 精确解析通过，没有扩装仓根或 App 依赖。修复许可收集后，stage 14 项、定向 MCP 7 files／91 tests、包 typecheck 通过；联合前端入口命令仍因 App 缺 `@generaltranslation/icu` 加载失败，不能说本轮前端 7 项重跑通过。真实 stage 生成 98 文件，manifest SHA-256 `20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91`，输入指纹 `b17b3059193dea8ed41c3d9c1a66c103ebd810c48c49cacdaba13dfbbc4c218c`。实际 staged 入口由 Bun 1.4.5 在临时 HOME、空 PATH／NODE_PATH、`--no-install --no-env-file` 下完成有 key／缺 key stdio 与 HTTP 握手；stdio 为 32 工具／3 resources，HTTP 为 3 工具／无 resources 能力并可读取 22 项内置技能。预加载审计未见认证发现子进程，属于应用级观测、不是 OS 级断网证明。共享 sccache 4226 拒绝连接只是历史探测，本次未重探或占用原生队列；App 编译／预热／资源复制仍未验，T009 不勾选，CLI/UI 待 T010/T011。仓内 0.20.4 不等同 npm 同号 tarball，与 0.22.0 的工具／错误合同等价性仍 not-run。

**许可与分发边界**：stage 原样复制根 MIT 与能定位的已安装依赖 LICENSE/NOTICE，缺项列 distribution blocked，缓存复用保留该列表。许可收集以静态 bare import 为根沿已安装声明依赖图遍历，跳过 Node 内置模块；按声明者目录解析、按真实安装位置防环，按 name@version 合并许可，同身份正文／声明冲突即失败，不覆盖旧 bundle。真实产物同时保留 zod `3.25.76`／`4.3.5` 原文；`@hono/node-server@1.19.9` 安装包仅有 README／dist／package.json，没有 LICENSE／NOTICE 正文，仍是分发阻塞项，不代上游补写。该收集不等于 Bun 实际内联成分的完整清单或权利审查，镜像 lock 下载也不等于上游来源核验，不把根 MIT 覆盖第三方。MCP bundled skills 的 22 项正文与 canonical 文件一致；陈旧 CLI 生成物依据既有 `81a566ace` 原文在 `e18df84c2` 单独同步，本次生成物摘要未变。新旧结果分别见 acceptance，不覆盖历史失败。

**T009 Hono 上游复核（2026-12-05）**：对 `@hono/node-server@1.19.9` 补查 npm 官方元数据／归档与 `v1.19.9` 固定源码。归档 SHA-512 与现有镜像 lock 相同，54 个文件与本机安装包逐字节一致；该包的内容身份得到独立比对，不扩展为其他依赖的上游证明。npm `gitHead` 与 tag 解引用同为 `26f5e89da0abd87752da1f35dc01010f1d428648`，源码 package.json 为相同名称／版本。固定提交的 LICENSE 请求返回 404，未截断递归树 66 项也无许可命名文件，README 只有 `MIT`；归档亦无正文。因此不加“上游补齐”回退，不改收集器／通知或旧 bundle，不用另一版本、第一方 MIT 或手写标准文本代替。解除仍需可绑定该内容的权利方原始正文／归属材料及审核，详见 [补证验收](acceptance.md#t009-hono-固定来源与许可缺口复核2026-12-05)。本轮仅公开来源取证，无产品测试／原生执行，T009／T025／FR／SC 不提升。

#### T010 前置核查：standalone CLI 没有本地 MCP 供给（2026-12-03）

在 T009 检查点 `923c11181` 上重新核实，CLI 不能只替换 `agent.rs` 的四处字符串：

- `crates/screenpipe-engine/build.rs` 仅配置 macOS Swift rpath 和 Windows 栈大小，没有读取 MCP manifest 或编入预期摘要／版本。App build.rs 的 `cargo:rustc-env` 不会传给这个 crate。`src/bin/screenpipe-engine.rs` 在 public CLI 解析前进入 hidden ACP，也没有像 App main 那样先覆盖供给身份。
- `.github/workflows/release-cli.yml` 的部署归档与 npm 平台包复制步骤未纳入 MCP 目录、manifest 或 Bun。`packages/cli/screenpipe/package.json` 只有四个平台 CLI optionalDependencies；`packages/cli/npm-e2e/lib/stage.ts` 目前检查二进制和既有 Linux payload，没有 MCP/Bun 必需项。构建机上安装过 Bun 不等于用户收到的 CLI 包携带 Bun。
- `cli_launch_config()` 仍生成 `npx -y screenpipe-mcp@latest`。`setup()` 当前先安装 skills，再构造／写 MCP；改成可失败的本地解析时，必须先验证完整 launch，再写任何配置或 skill。remove 与独立 install_skills 不应被 bundle 缺失阻断。
- 同文件的 `desktop_launch_config()` 由桌面 `skills/auto_connect.rs` 的 reconciler 使用，仍生成 `bun x screenpipe-mcp@latest`。这是 T011 必须覆盖的桌面配置生成面，不属于已替换的 T009 ACP spawn；仅修改两个前端文件会遗漏它。
- `crates/screenpipe-engine/src/cli/mcp.rs` 是另一条入口：`screenpipe mcp setup` 从 GitHub `main` 递归下载 `packages/screenpipe-mcp`，生成 `uv ... run screenpipe-mcp` 配置。原 T010 清单漏列此路径；其 update／purge 还会删除所选目录，迁移时不得静默删除旧内容。本次只读源码，未运行这些命令。
- core 的 `find_bun_executable()` 虽是公开函数，但 Windows 无 AVX2 分支会进入 baseline Bun 供给路径；不能未核实下载／CPU／校验合同就拿来充当 CLI 的零下载 resolver。CLI 录制配置解析中的本地 key 读取也不是 MCP setup 已具备安全 key 供给的证明。

**实施拆分**：新增 T025 承接 CLI 本地构建／出包前提，仍属已决定的 D2-local，不新增 npm 源、不运行 release workflow。复用 T009 的 stage／manifest 格式，将相同 MCP 内容和适配目标平台的 Bun 纳入 CLI 归档、npm 平台包与本地 staging 必需清单；Bun 固定来源、版本、完整性和许可证据按实际内容记录。engine 编译期身份来自已验证 stage，运行资源根由自身二进制位置确定，不写死 `/Applications`，不信任调用方 env 自报的摘要。普通非 MCP 开发构建可以不带该能力，但正式含 MCP 的出包检查必须拒绝缺失身份／payload，不能只靠可选编译值把残缺包放行。

**T025 engine 切片进度（2026-12-03）**：新增 `cli/mcp_bundle.rs`、build.rs 门禁及 CLI main 的启动前身份覆盖。未请求供给时编入空身份，普通开发构建可用；`SCREENPIPE_CLI_MCP_REQUIRED=1` 缺目录或显式目录不合法／损坏时构建失败。摘要由 build.rs 计算并经 core 校验，版本绑定仓内 package.json；资源根由二进制相邻 `mcp/` 确定，shell 自报运行身份被清理／覆盖。无身份与带合成身份各收集 10 项且全部通过，既有 agent 配置 49 项回归通过；真实 Cargo 无供给 `--bin screenpipe` 检查通过，required 缺目录以预期错误 exit 101。合成 manifest 不是实际 MCP 制品；真实 stage、平台 Bun、归档／npm 必需清单与端到端运行未完成，精确命令和边界见 acceptance。此切片不修改两条 setup 消费路径。

**T025 出包布局补核（2026-12-04）**：以 `d57988a4da0ba5b744cd565b51543f4812388b10` 为只读核对版本。`cli/mcp_bundle.rs::bundle_root()` 固定取 `current_exe().parent()/mcp`；npm wrapper 的 `getBinaryPath()` 返回 `<platform-package>/bin/screenpipe[.exe]`，因此包内 MCP 根必须是 **`<platform-package>/bin/mcp/`**，不是桌面 Resource 根或 npm 包根的 `mcp/`。`.github/workflows/release-cli.yml` 未设置 `SCREENPIPE_CLI_MCP_BUNDLE_DIR`／`SCREENPIPE_CLI_MCP_REQUIRED`；其 npm 准备步骤中 macOS／Windows 按文件复制，不会带入相邻 MCP 目录。Linux 的 `prepare-linux-release` 递归复制整个 bin 目录，若源目录未来包含 MCP 可随之复制，但 `validateLinuxPayload()` 仍只检查既有三项，不能证明 MCP／Bun 供给。`validateStage()` 同样没有对应门禁；已发布 tarball 的现行验证只有 Linux 内容校验，其他平台只检查可获取，且该步骤晚于平台包发布，不能作为发布前的完整性门禁。本轮不改 workflow，不增加无人调用的可选开关或长期失败测试；真实 stage 与固定平台 Bun 到位后，须先在本地按上述相邻布局验收，再覆盖发布前的构建身份、归档／npm 内容校验及解包复验，不能只往包根复制一个目录。

**T025 本地 payload 校验切片（2026-12-04）**：在 `078be672b8e27bbeb73dd2f6adf77d95c9cd12a9` 加本次差异上，新增 `npm-e2e/lib/mcp-payload.ts` 复用桌面 `verifyMcpBundle()`，不复制 manifest／hash 算法；补八项必需文件非空、无符号链接与通知末尾唯一标准无缺项声明。四个平台的已有 `bin/mcp/` 均须验证，普通无 MCP 开发包仍可用；显式 `validate-mcp-package` 则要求存在。host staging 在清理旧 stage／状态前只预检本次 binary 相邻 MCP，通过才复制；模板的 bin/mcp 被排除，不继承仓内旧供给，其他平台不生成假 MCP。Linux prepare 在源验证后清理目标旧 MCP，再复制本次供给；源无 MCP 时也不残留，目标 bin 符号链接与 canonical 源／目标重叠先拒绝，其他 sidecar 保持原复制合同。异步等待已覆盖 stage、serve、e2e setup 与 Linux prepare／validate。定向红测先暴露四平台放过坏包、host 漏复制、源许可失败未保护旧 stage 和 Linux prepare 覆盖坏包等 7 项；首轮实现后 39 项通过。独立审查再发现旧 MCP 合并残留，追加三项残留红测及一项重叠保护红测后修复；最终 payload 两文件 43 项与既有 stage 14 项通过，不将首轮与最终计数相加。复制与替换仅在 macOS Bun 实跑，Windows／Linux 原生未验；源 bundle 及直接父目录均拒绝符号链接，未放宽路径别名边界。四个平台 npm pack／解包测试使用合成 bundle，不执行包内代码；真实 98 文件 bundle 另被许可缺项门禁拒绝，manifest 摘要不变。CLI `tsc` 因缺少 `bun`／`node` 类型定义 exit 2，未扩装依赖，不能称类型检查通过。该切片不改 release workflow，不验证 CLI 编译身份与 payload 一致、随包 Bun 或完整分发权；正式出包必需门禁和真实平台运行仍 blocked，T025 不勾选。精确命令与边界见 acceptance 新节，不覆盖上段历史静态结论。

**T025 调用方预期身份校验切片（2026-12-04）**：在 `bedb3f8d069e52041890c5be91b627786efe6433` 加本次差异上，显式校验命令消费成对的 `--expect-mcp-manifest-sha256`／`--expect-mcp-version`；共享 `verifyMcpBundle()` 比较同次读取的 manifest 原始字节摘要与版本，拒绝不完整／无效参数、错身份、同版本重封及 JSON 字节变化，不传时保留既有内容与许可门禁。stage 另外在清理旧输出前比对仓内 MCP package 版本。初始红测验证参数会被接收但忽略，并非 unknown argument；最终 payload 56 项／188 expect 与共享 stage 16 项／94 expect 通过，精确失败轨迹与源码摘要另见 acceptance 新节。调用方持有的期望值不是已核实的宿主编译身份；不改 workflow、不重建真实 stage，不解除固定 Bun、真实材料、平台运行或分发阻塞，T025／FR／SC 状态不提升。

T025 供给成立后再实施 T010 的 agent setup 与 `screenpipe mcp setup` 切换：共用经校验本地入口，local-only 且只接受显式本地 key；缺 bundle／Bun／必要认证时先失败，不写配置或 skills，也不回退 registry／GitHub 分支／uv 或包内 discovery。保留 JSON/JSONC/TOML/YAML、其他 MCP、用户修改、owner-only 权限、备份／原子替换／并发保护和无 bundle 时仍可解绑。本段前置设计时尚未改 CLI setup／桌面自动连接消费代码；后续 Rust 桌面切片进展见下段，CLI 两条消费路径仍浮动，T010/T011/T025 均未完成。2026-12-11：两条 CLI 入口已改为固定上游 `screenpipe-mcp@0.20.4`，local-only 与显式本地认证未接入，T010 仍未完成；见 tasks T010 检查点。T009 的真实 bundle 和原生阻塞不因这份设计解除。

**T011 Rust 桌面后台配置切片（2026-12-05）**：上方 2026-12-03／`923c11181` 的静态条目保留历史含义；当前 `desktop_launch_config()` 已改为 `mcp_bundle::stdio_args()`，不再生成 `bun x @latest`。宿主一次性后台校验后传入 `Option<McpBundle>`，缺失／损坏时不写配置或 skills；local-only、显式本地 key、client 与 API URL 保留。六格式先解析识别归属，再复用原写入器保注释／加锁／比较／备份／原子替换；预检和写入器读取的快照分别检查，用户自定义和禁用条目计 `preserved`，不报连接成功。OpenClaw 两处键都保护，Hermes 本地解绑要求当前可信入口，无供给仍允许历史默认解绑；未验证的相似路径不取得归属。专项 8 项与包含这 8 项的 Agent 57 项通过，不相加，精确命令和十四项身份见 [T011 验收](acceptance.md#t011-rust-桌面后台配置切片2026-12-05)。新增 engine workspace `toml = "0.8"` 直接依赖；根 lock 的 `toml 0.8.23` 经 `--locked` 验证，Tauri lock 仅手工补其已锁定的 `toml 0.8.2` 引用，未执行其 Cargo／原生验证。TS 生成／迁移、持久 opt-out 的 Tauri 测试、实际 Bun／MCP 运行与分发仍未由本切片证明；本会话成功缓存不会每轮重读用户编辑，路径／URL 等不再匹配时保留旧条目而不自动改绑。

**T011 保留条目诊断增补（2026-12-05）**：独立审查指出旧 localhost 端口变更会被保守归属守卫留下；现有数据无法区分本项目旧端口与用户手改的另一个实例，因此保持 `managed_mcp.rs` 字节不变，不自动改绑。新增 `preserved_entries` 固定工具名／检查提示，不回显 key、URL 值或路径；预检和写入器两处保留共用计数／诊断，不计成功／失败。Tauri 源码逐条告警并按上一轮报告去重，未编译／执行。重复端口测试已合并，修正无 skills 目录工具的夹具取值，保留六格式旧端口零写入、安全诊断、稳定报告、opt-out／缺供给分流的全部断言。专项 9 项及含这 9 项的 Agent 58 项通过，不相加；历史 8／57、红测与 green1／green2 失败记录不改绑，详见 [诊断增补验收](acceptance.md#t011-保留条目诊断增补2026-12-05)。这不解决端口变化后的自动恢复，也不替代 TS／CLI／原生验收，T011 仍 `[ ]`。

**T011 UI 配置生成盘点（2026-12-05）**：基线 `81d56ab6acdb7d6c531a25ff5208ac2a663c70a3`。`lib/ai-tools-mcp.ts::buildMcpConfig()` 仍按 `bunCheck()` 结果生成 `bun x` 或回退 `npx -y`；`forceNpx` 仅见注释、类型字段和分支，仓内未发现传入它的调用，注释不能证明存在必须保留的外部使用合同。Rust 已有 `mcp_bundle::from_env()`／`stdio_args()`，`main.rs` 绑定编译期 manifest 摘要／版本并设置资源目录，但尚未向 TS 暴露可信 launch；Bun 路径查询不能代替 bundle 校验。该函数还被 `buildPerplexitySetupCommand()` 与 `connections-section.tsx` 两处共用，不能只测配置安装器。`package.json` 证实绑定生成和检查都经官方原生测试队列；AB 联系窗口仅确认自身无冲突，明确不能确认全机时段，历史 idle 观测也不是排期。因此 UI 切换 **blocked**，本次不加 command、不改绑定或运行代码。后续按既定零 registry 回退目标处理未调用选项，并保留 `KNOWN_DEFAULT_MCP_ARGS` 四条历史识别，详见 [待实现合同](contracts/supply-resources.md#t011-ui-可信启动接口待实现)；不是新增产品例外或原生通过证据。

### 2.3 D3 模型与二进制

| 资源 | 当前来源与固定性 | 校验/缓存/失败行为（源码事实） | 许可/来源证据状态 |
|---|---|---|---|
| Speaker segmentation 与 embedding ONNX | T012 将 `speaker/models.rs` 固定到旧方仓库 commit `478fb051e7aa1d36537a08afe5443407e8e54646`；该 commit 的旧路径为 `screenpipe-audio/models/pyannote/`，无 `crates/` 前缀；已核验 URL 返回实体而非 LFS pointer | 首次磁盘缓存与下载临时文件均校验 size/SHA-256，通过前不返回路径；后台校验后记忆化，后续只查存在性。唯一临时文件校验后才 rename，已有正确文件不替换；错误／不可读缓存保留。ORT 加载失败但内容正确时保留并返回错误；仅清理失效内存记录，不删除模型 | 内容身份已固定，size/hash/blob 及局部测试见 acceptance；仍依赖旧方仓库可访问，不代表来源自主。pyannote MIT／wespeaker CC-BY-4.0 仅为线索，ONNX 导出版本／来源、模型专用 LICENSE/NOTICE 与 attribution 缺证，分发仍 blocked |
| PII 文本 ONNX `v50_distilled6l` | T013 固定 HF `screenpipe/pii-redactor` commit `5c907008e2a2ad394712496a26819ad28dd44662`，保留 `v50_distilled6l/` 子路径（仓库根另有不同 config） | 原 4 项 SHA-256 与版本常量 7 不变；共用私有 `text_model_files::ensure_files`，拒绝占位摘要、目录／链接与缓存读取错误，流式下载校验后逐文件原子落盘；失败保留旧文件，只清理自己的临时文件。ONNX→OPF→正则的既有回退不变；合并特征 lib 222 项通过，不是实际推理证据 | card 与 LICENSE 均为 CC-BY-NC-4.0；LICENSE 声称基于 OpenAI Privacy Filter，README 却否认是其微调；引用的 `LICENSE.upstream-apache2.txt` 在固定 revision 根目录缺失。LICENSE 与固定 opf-rs 的文本字节相同，详见 acceptance。来源仍依赖旧方 HF，权利／声明缺口与分发保持 blocked |
| PII 文本 OPF `v6` | T013 固定 HF `screenpipe/pii-text-redactor` commit `d0a9bdccc59f07df074123ec4266a574e56a6206`；`opf-rs` rev `e725ad5e8a89ae46e4cb38022a26e746c37329b6` 未变 | 原 2 项 SHA-256 与版本常量 6 不变；同一 helper 校验缓存与流式下载约 2.8 GB 权重，不再将读取错误降级为摘要不符；保留好文件与其他下载者的临时文件。没有跨进程锁，检查至 rename 仍有竞态 | 固定 v6 revision 无 README／LICENSE／NOTICE；仓库 card 标 `cc-by-nc-4.0`、`deprecated`，训练摘要指向 privacy_filter 基座。`opf-rs` 原 LICENSE／NOTICE／上游 Apache 文本未改；engine 默认依赖链接 NC-4.0 crate，并有运行期获取 NC-4.0 权重的路径，不证明权重随包。兼容性、归属与平台缺证，分发 blocked |
| PII 图像 ONNX RF-DETR v38 | T014 固定 HF `screenpipe/pii-image-redactor` commit `fa63646b0e67b216a59fe1cd22c8d9b6447af905` 的 `rfdetr_v38.onnx` | 原 SHA-256 与版本 38 不变；复用 `text_model_files::ensure_file`，完整目标路径不变，缓存／下载均流式校验；非普通文件与 IO 错误拒绝，失败保留原文件和他人 partial。桌面与 engine 默认走 ONNX，不更改推理或 release policy | LFS 元数据为 59,870,201 B，未下载实体重算；LICENSE 声称 OPF 衍生作，NOTICE 则归属 RF-DETR，引用的上游 Apache 文本缺失。内容固定不代表来源自主、权利或真实运行通过，Task／分发 blocked |
| PII 图像 MLX v9 | 固定同仓库历史 commit `7494c46e333daa2df9cda56271c9dd254dfcdd52` 的 `rfdetr_v9.safetensors`；当前 main 已删除该文件，旧 URL 返回 404 | 原 SHA-256 与版本 9 不变；同一单文件入口保留自定义缓存名；不支持的平台仍在磁盘操作前返回 Unavailable。仅 engine 编入 MLX 且开启实验开关时尝试，失败再试 ONNX；不可用仅告警，不修改受保护读取的释放条件 | 元数据为 107,334,688 B，未下载实体重算；此 revision 的 LICENSE／NOTICE 均声称 OPF 衍生作，与 README 的 RF-DETR 图像说明不符，上游 Apache 文本缺失；不能套用当前 NOTICE，分发 blocked |
| MLX metallib v0.2.0 | 旧方 GitHub release tag `mlx-metallib-v0.2.0`；App pre_build／build.rs、CLI 归档及 npm darwin-arm64 均消费 | App 仅 minSize 1,000,000，无 SHA-256；App pre_build 失败会中断构建，build.rs 兜底和 CLI 下载失败仅警告；不是录制线程中的下载。不改变此路径；既有 sidecar 布局测试不证明内容身份 | 未定位到该资产的产出提交、构建记录或随包 LICENSE/NOTICE；tag／最小体积不足以建立内容身份，运行期缺失安全性与实际 MLX 加载未验，blocked |
| 实际涉及的 ONNX Runtime | Rust `ort`／`ort-sys` 均 `=2.0.0-rc.12`；arm64 macOS／Linux 默认用 pyke 1.24.2 预构建；Intel macOS 为 `ORT_DYLIB_PATH` 或固定 Homebrew blob；Windows CI 为 ORT DirectML 1.24.2 + DirectML 1.15.4，本地 audio build 仍 1.22.0 | pyke dist 表含 SHA-256 校验；Homebrew URL 含 blob 摘要，但项目未独立验证下载字节；环境库仅大小判断；NuGet 与本地 1.22.0 下载无内容摘要门禁。`ORT_STRATEGY` 不被 rc.12 读取，实际用 `ORT_LIB_LOCATION`／`ORT_PREFER_DYNAMIC_LINK`。平台链接／复制与 API 24 兼容未验 | ort／ort-sys crate 自带 MIT/Apache 双许可不覆盖 Microsoft 运行库；metallib／ORT／DirectML 的随包原始声明未闭合。Homebrew 对应版本与环境库身份未知，本地 Windows 1.22.0 存在 API 24 不兼容风险；本切片只盘点、不改工作流或运行库，分平台 blocked |
| Bun runtime | build 脚本 pin 1.3.10；npm 与 oven-sh releases | bundled/system 检测；Windows 无 AVX2 时运行期另下载 baseline zip | 第三方来源，非 D4 旧方补丁依赖；需保留许可证与平台验证 |
| Silero VAD 模型 | T026 固定到 `snakers4/silero-vad@57053ec6ef95ab4704d380e3ff5b98c2f093586c`（v6.3）的 ONNX 实体，保留 `silero_vad_v5.onnx` 缓存名；2,204,103 B／SHA-256 `f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31` | 复用共享下载器，首次磁盘缓存与下载均校验 size／SHA，通过后记忆化；唯一临时文件、失败保留旧字节、好文件不替换。AudioManager 立即 WebRTC，后台有界等待与 blocking 加载，整块持锁防帧长／阈值串扰，只在块开始接入 Silero | 同提交 MIT 原文 1,075 B／SHA-256 `2e63e9a38b6e8fc0c7bc37ce174caca1862870856c6daf5697cfb785e925520b` 已原样保存至 `crates/screenpipe-audio/models/silero/LICENSE`；隔离推理接口通过不证明语音精度、平台或完整分发权利；vad-rs／ORT 独立门禁不变 |
| ffmpeg / Whisper | 多个第三方 upstream/release；有固定或浮动版本，见 `crates/screenpipe-core/src/ffmpeg.rs`、audio downloaders 与桌面 pre-build | 有缓存与退避/平台 fallback；下载可能是采集或转写能力依赖，逐项失败语义需按调用点确认 | 第三方能力不能仅因品牌字样删除；版本、归属和许可须逐项复核，不由 T026 覆盖 |

**许可与产品风险事实**：有限外部元数据抽查看到三个 redact 模型仓库均标 CC-BY-NC-4.0；`opf-rs` checkout 中 LICENSE 为 CC BY-NC 4.0，NOTICE 对商业用途另有说明。此许可事实与模型/代码如何随产品构建、分发的兼容性是**发布门禁决策**，不能由换下载 URL 或用测试通过替代。若暂不处理来源权/许可决定，对应 D3 Task 保持 blocked，不以推测的镜像或替换权重作为计划承诺。

**T014 图像供给切片（2026-12-03）**：v38 ONNX 与 v9 safetensors 分别绑定可提供对应内容的 commit；当前 `main` 已无 v9 safetensors，不能将两条 URL 固定到同一 revision。复用 T013 私有模块，抽出接受完整目标路径／完整 URL 的 `ensure_file`，保留 `model_path` 自定义文件名；内容门禁仍为原 SHA-256，size 仅记录固定 revision 元数据，不新增可选尺寸参数或改动文本多文件清单。清单全量前置校验保留，共用流式校验、独占临时文件和失败保护，不另造下载框架；好缓存现在先验证再建目录。metallib／ORT 本切片仅按实际平台消费者补齐静态证据，未改下载／出包代码，缺内容／许可／原生结果的子项继续 blocked，不能用图像模型的局部通过覆盖。

**T026 Silero 固定供给与恢复（2026-12-05）**：先用显式临时模型路径确认固定 v6.3 与当前 vad-rs 的 16 kHz／512 样本连续推理和 reset 接口兼容，再落固定来源与共享校验，不读取真实缓存。共享下载器首次磁盘命中仍异步校验，而 AudioManager 原先仅在启动时选择一次 VAD，因此只替换下载函数会令温缓存启动永久保留 WebRTC。本切片新增仅限 VAD 的恢复包装器：立即返回 WebRTC，后台等待已验证路径并在 blocking 线程构建，只有完整块开始才接入新引擎。整块持锁防止并发设备混用 480／512 帧长与输出阈值；代价是同一 manager 的 VAD 分析串行，未做性能压力测试。设置切换到 WebRTC／禁用会替换包装器，未变的有效选择复用当前引擎；包装器释放取消等待，不声称取消已开始的 blocking／ORT 原生工作或共享下载器的独立任务。失败不在包装器内重启加载，确定性坏摘要由单例在进程内保留。精确命令、17 项输入摘要、红测与最终局部结果见 [T026 验收](acceptance.md#t026-silero-固定供给与后台恢复2026-12-05)；真实语音、TESTING §4、manager 最后释放的直接验收、平台及完整分发审核仍缺，T026 保持 `[ ]`，T012／T022 历史记录不改写。

### 2.4 D4 八个旧方 Git 依赖

下面列的是评估中识别的八个 manifest 依赖。rev 与 Cargo.lock 对应记录从当前 checkout 核对；license 证据是该固定 checkout 可读到的 manifest/文件，不代表确认了完整版权链或再分发授权。

| 依赖 | 当前 manifest / 用途 | 固定 rev 与 lock | 可读 license 证据与未确认项 |
|---|---|---|---|
| `cpal` | SDK recorder 使用 Git `01b68e60c80a59bbc1cac3629e725cf3bb2e4901`；主 audio／App 使用 `vendor/cpal`，已比对为 `aa6b20a265bd1d9e240f11db26824b531546395b` + cidre pin，另省略两项非编译文件 | 根／App lock 为 path 包、cidre `0.16.1@8d0f730`；SDK／SDK example 的同一 cpal rev 分别锁到无 rev 约束的 cidre `0.15.1@7049fbf`／`0.15.1@8481f3f`；example 的 screenpipe-screen 条目还滞后当前 manifest | 三处 Apache-2.0 LICENSE 同字节；SDK 与 vendor 基线相差 7 个提交、12 个文件，含 VPIO／SCK／WASAPI 行为，不等价。正式上游等价与平台未验；T015 只完成离线取证，仍 blocked，未切来源／改 lock |
| `eventkit-rs` | connect 的 macOS target 与 App 无条件依赖；两处均关闭默认 features、启用 `events`；SDK 经 screenpipe-screen → screenpipe-connect 传递使用 | `9dd52787c8435d734ed443e2d5641f45b0177cae`／0.5.6；根、App、SDK 与 SDK example 四份 lock 同 rev、无 checksum；固定 archive 与 checkout 的 25 文件／执行位／字节一致，内容树 SHA-256 `ae65bb22caec5aeb24f40b825692386bb6135f9808d7cc1b4f38cf8631182c20` | Apache-2.0 LICENSE 10,772 B，版权 WeekendSuperhero LLC，无 NOTICE；消费地址为 screenpipe fork，manifest repository 为 weekendsuperhero-io。顶端 `reset()` 补丁正被产品调用；`events`／`reminders` 不裁剪 imp.rs；产品前置门禁后，库内读取仍调用 ensure_authorized，其 WriteOnly 分支返回 Ok，真实行为未验。本地无上游 tag 或 registry 制品，正式上游与补丁归属、完整声明、macOS/TCC 未验；T016 只补离线取证，不切来源／改 lock，仍 blocked，详见 acceptance |
| `muda` | 仅 App `[patch.crates-io]`，由 tauri／tray-icon 间接消费；两者关闭 muda 默认 features，分别请求 serde＋gtk／gtk，实际解析未跑 | Git `327f3f8198b0ecdc3d58d7be85dfb83b2fa0d05d`／0.19.3，固定 archive／checkout 59 文件、522,246 B、模式／字节全等；App lock Git 无 checksum；SDK 根为 registry 0.19.2，example 与陈旧 plugin lock 为 registry 0.19.1，根 lock 无 muda。独立消费者已分别核对 | 三份原始 LICENSE-APACHE／LICENSE-MIT／LICENSE.spdx 与本机 0.19.2 归档内容一致，代码声明 Apache-2.0 OR MIT，SPDX DataLicense CC0 不替代代码许可。固定点含 Rc 生命周期修复及后续子菜单功能补丁；新注册 API 无产品调用，但通用子菜单构建路径已变，不能判为全休眠。0.19.2 另差既有 Windows 解绑修复；0.20.0 有同类 Rc 机制但 API／feature／版本范围不同，非直接替换。正式 0.19.3 制品／tag、补丁归属与平台未验；T017 仅离线取证，不切来源／改 lock，仍 blocked，详见 acceptance |
| `opf-rs` | 仅 redact 的通用／macOS 两处声明；基础关闭默认 features，macOS 省略 default-features 并显式请求 metal；engine 无条件请求 opf-text，App 另直接请求，SDK 无此消费链 | `e725ad5e8a89ae46e4cb38022a26e746c37329b6`／opf 0.1.0；固定 archive／两份展开树／checkout 的 28 文件、2,105,613 B、均 100644、字节全等，树 SHA-256 `eb1ee0d1c947c5b56ea8c994242a7ac1a131a9cf0d2c33f874a6083a86655a72`；根／App lock 同 rev、无 checksum、唯一直接消费者 redact；其余四份产品 lock 无 opf／redact／engine | LICENSE 3,748 B、NOTICE 1,726 B 明确 Rust runtime 为 CC BY-NC 4.0，上游 Apache 文本 11,357 B 确实存在；模型衍生与原创 runtime 的声明适用范围待澄清，不以根 MIT 覆盖。库只从本地载入，产品另下载 v6；固定点前 Viterbi 默认与 UTF-8 边界修复正在被消费，顶端仅加示例。Candle 0.10.2 的 metal_is_available 只检查编译 feature，设备创建失败无库内 CPU 重试；8 项自带 parity 缺模型会返回 Ok，本轮均未运行。本机仅单 commit ref、无 tag／registry 制品，正式候选等价、运行时代码与 golden／词表及传递依赖归属、实际 target／feature／平台仍 blocked；T018 仅离线取证，不切来源／改 lock，详见 acceptance |
| `rusty-tesseract` | screen 的通用 dependencies，无 optional／feature 开关；engine／App 与 SDK recorder 传递消费。平台默认 macOS AppleNative、Windows WindowsNative、Linux Tesseract，不等于只在 Linux 声明 | `08346c1de08d122c7121425abc79081c30dbf778`／1.1.10；固定 archive／checkout 全量 17 文件、68,519 B、均 100644、字节全等，树 SHA-256 `07779611167736cbe4211dceb4d12734bb8c2d1375edc9eeac308d0be841c41b`。根／App／SDK／SDK example 四份 lock 同 rev、无 checksum、唯一直接消费者 screenpipe-screen；另两份产品 lock 无此链 | MIT LICENSE 1,069 B、版权 thomasgruebl、无 NOTICE，固定 manifest 无 features 表；repository 指向 thomasgruebl，消费 URL 为 screenpipe fork。顶端 2 文件 100+/5-，新增产品直接调用的 find_tesseract_path，多路径发现及缺路径 unwrap 改变行为，同号版本不能替换。产品缓存发现结果并捕获 OCR panic／错误返回空哨兵，但子进程 wait_with_output 无超时。wrapper MIT 不覆盖外部 Tesseract／traineddata／静态链接归属；Linux App 浮动 main 语言数据＋体积校验，CLI 固定 4.1.0＋SHA，非同一供给合同。静态断言 exit 0，本地无正式 tag／registry 制品，正式候选等价、完整归属、实际 Cargo 解析与三平台 OCR 未验；T019 仅离线取证，不切来源／改 lock，仍 blocked，详见 acceptance |
| `sck-rs` | 仅 screen 的 macOS target 直接声明，未指定 features／default-features；engine／App 与 SDK recorder 传递消费。固定库 default=[]，但其 cidre 未关闭 default=full，七项显式 features 不是完整启用面 | `62d79abed212015eb9beaa03138002807f61f59a`／0.1.0；固定 archive／两份展开树／checkout 全量 14 文件、172,944 B、均 100644、字节一致，树 SHA-256 `ac7a61c5ff45beaecf5a01abad088c6334fa54a9de31f9377625d8fbbe67540b`。根／App／SDK／SDK example 四份 lock 同 rev、无 checksum、直接消费者仅 screenpipe-screen；另两份无此链。sck-rs 独立引入 cidre 0.16.1 `9c20f5ee`；产品直接依赖 `8d0f730`，SDK／example 仍有旧 cidre，example 的 screen→cidre 边与当前 manifest 不符 | manifest 与 README 声明 MIT，但固定树无 LICENSE／NOTICE，也无 Cargo.lock／build.rs；repository 指 louis030195，消费地址是 screenpipe fork，不代上游补许可。cidre 自身 MIT 1,063 B 不能补 sck-rs 权利；9c20 的 Status::result 为显式分支，不是旧 transmute，但未作完整安全评估。顶端 2 文件 86+/38- 保留健康显示器；两本地 ref 间 7 提交、7 文件 969+/396- 涉及异步取消、idle liveness、Retina、fresh／排除与像素转换，不是已核实 fork／上游边界。产品依赖可取消枚举、物理／逻辑尺寸分离、OS 排除非空时禁止 CG 回退、typed 健康状态与 HD 流；超时只限制等待，不能杀死 OS 调用。最终静态断言 exit 0，本机仅两 commit refs、无 tag／0.1.0 registry 缓存；正式候选等价、来源控制、完整许可／归属、实际 feature 解析、macOS 权限／热插拔／持续采集未验，T020 仍 blocked，不切来源／改 lock，详见 acceptance |
| `tauri-helper` | App build-dependencies 与 dependencies 两处同 rev，均未指定 features／default-features；固定库 default=[]，tracing 转发给 macros，实际 feature 未解析。build.rs 扫描生成双清单，main.rs 分别消费 array／specta／handler 宏 | `e25ff1d2c5026189305a0251a1e06788efe1d2b3`；archive／展开树／checkout 全量 11 文件、41,470 B、全 100644、字节一致，树 SHA-256 `3ba3ba4e6b2cf228e8bfb9dfeb1aa0b3995601349074fcb87fb93063ef5bfc1a`。仅 App lock 含 helper 0.2.1／core 0.2.1／macros 0.1.4 三包，同 rev、无 checksum；另五份产品 lock 无此链。固定树自带 Cargo.lock 不等于 App 的解析图 | 完整 MIT LICENSE 1,064 B、SHA-256 `6a89271ae49a9fce933bac036e55fa633422708b37bbc48fa1b561be7411e493`、版权 RiadYan，无 NOTICE；三份 manifest 均 MIT、repository 指 RiadYan，消费 URL 为 screenpipe fork。顶端 1 文件 26+/5- 支持标准 name-value path 属性；本地三提交累计 8 文件 455+/538-，含自动收集、双清单、稳定排序及删除 auto_collect_command／collect_all，不是已核实上游边界。源码读／解析失败可能跳过命令，空集不清旧清单，宏缺清单可退空 handler；产品有 root member、哨兵及非空门禁但不证明完整性。静态断言 exit 0，本机仅单 commit ref，无 tag／三包同号 registry 缓存；正式候选等价、逐补丁／传递依赖归属、实际 Cargo feature 与目标平台构建／绑定未验，T021 仍 blocked。不切来源／改 lock，不执行原生或 bindings，详见 acceptance |
| `vad-rs-1` | 仅 `crates/screenpipe-audio/Cargo.toml:50` 普通依赖直接声明，`default-features=false`、无显式 features／target 门控；固定库 default=[helpers]，含可选 ebur128／samplerate，但其 ort／ort-sys 字符串声明未关闭默认 features，实际合并面未解析 | `260252c122c752c8c2da7e86caff7e706aace025`／vad-rs 0.2.0；archive／两份展开树／checkout 全量 17 文件、113,546 B、全 100644、字节一致，树 SHA-256 `7abd09fdb2b8f1335b52f6b54c257d55db076024b814d76cc6e515c5a3923a31`。六份产品 lock 中仅根／App 有同 rev、无 checksum，唯一直接消费者 screenpipe-audio 0.4.58；依赖 eyre、ndarray 0.17.2、ort／ort-sys rc.12、ringbuffer。固定树自带两份旧 lock 分别停在 ORT rc.10／rc.5，不是产品解析证据 | manifest 仅声明 MIT，无 LICENSE／NOTICE、repository／authors，134 B README 也无许可／版权；源码注释的 WenqingZong/Silero_VAD 只是待核来源线索，不代上游补许可。顶端 ORT 适配 3 文件 28+/15-；旧本地点到固定点 4 文件 344+/216-，历史含回滚，不是已核实上游边界。crate 不内嵌模型，产品另从浮动 master 获取 Silero ONNX，仅按存在性复用缓存，无状态码／摘要／尺寸核验；固定临时名清理在单飞判定之前。初始化 30 秒 watchdog 不取消底层线程，失败回退 WebRTC；compute 无超时，错误帧忽略，后台积压可导致采集入队超时丢段。最终静态断言 exit 0，正式候选等价、缺失许可／完整归属、模型实体与 ORT 供给、实际 Cargo 解析及三平台音频仍 blocked；T022 不勾选、不切来源／改 lock，详见 acceptance |

> 注：`opf-rs` rev 的精确 SHA 应直接以基线 manifest/lock 为权威；上表短写须在规格落定前由只读脚本校正，不能拿这里的录入错误作实现值。八项的完整 manifest 路径和 lock 配对、tree/patch 比较、目标平台 feature 由 `plan.md`/`tasks.md` 逐项列出。GitHub API 受限，远端 fork/archived/license 信息未完整核实；固定 rev 仍依赖旧方仓库可访问。

**D4 边界**：未经用户明确授权不建远端镜像、不上传/vendor 新内容；改上游正式版也必须证明实际补丁、target/feature 与 license 保持，必要平台未验证就记录 blocked。`Cargo.lock` 必须按根与桌面分别核对，SDK lock 仅在其消费者需要时纳入。

## 3. 必须保持的系统边界

- 本地 API auth、用户 Provider key、第三方 OAuth/Composio 凭据和 provider/组织自身授权不是产品账号清理对象。
- 不改写已执行 migration，不清空/迁移真实用户配置、SecretStore、OAuth token、Pipe、workflow 或历史。
- 录制持续写入优先，后台来源下载/预热不得阻塞已授权录制；SQLite 单 writer。
- 历史 034 OAuth 直连评估、134 Composio 规格和 AB 140 只作为证据来源；它们的历史状态不能覆盖本基线，也不能代替本轮运行验证。
- `specs/140-rebrand-ab-cleanup/acceptance.md` 的 T020、T021 仍未关闭；本轮 acceptance 必须明确引用持续采集/查询、运行期 writer 与资源、完整配置和撤回后运行等前置缺口。
