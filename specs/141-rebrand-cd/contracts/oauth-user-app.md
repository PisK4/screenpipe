# T003 用户自带 OAuth app 实施计划与合同

**Goal:** 为 Google／Microsoft 五个普通 Connector 增加显式自带 app、S256 PKCE 和 provider 直连机制，不接管旧 token。

**Architecture:** 复用现有 SecretStore、授权 state/oneshot、令牌实例与刷新合并；新增 `oauth::user_app` 小模块集中管理 app、固定端点、流程快照及直连请求。桌面命令签名与 HTTP callback 不变；配置通过 owner API key 保护的独立 HTTP 接口维护。

**Tech Stack:** 现有 Rust、reqwest form、serde、sha2、base64、getrandom、axum、wiremock；不新增依赖。

**Spec:** [../spec.md](../spec.md)、[oauth-provider-routes.md](oauth-provider-routes.md)。前半部分记录 T003 的五家机制切片；T004 的四家扩展另见末节，不把旧五家规则无条件套用于新 provider。本合同不是供应商迁移验收。

## 全局约束

- 不安装依赖、不触碰真实凭据或用户档案、不注册真实 app、不执行真实授权；不 push／merge／发布／安装／重启 App。
- 不新增数据库表或 migration；不将 app 混入 `cred:`、Agent/Pipe 配置或 token JSON，不改 Tauri 命令签名／生成绑定。
- **机制落地但无人配置时默认仍走旧 broker，C 未完成。** T003–T006、FR-001／SC-001 不因本机制通过而解除。
- 新 client、供应商后台 redirect／scopes、用户重新授权三项外部前提仍按 provider 独立 blocked。真实平台与完整档案验收不由 fixture 代替。

## 协议依据与范围

2026-12-04 阅读官方协议资料（只读文档，未授权）：

- [Google 安装型 app](https://developers.google.com/identity/protocols/oauth2/native-app)：授权地址 `https://accounts.google.com/o/oauth2/v2/auth`，token 地址 `https://oauth2.googleapis.com/token`；authorization_code／refresh_token 使用 form；PKCE S256。桌面 public client 不因持有生成的 secret 而具备可靠保密能力。
- [Microsoft v2 authorization code](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow)：本切片沿用 `https://login.microsoftonline.com/common/oauth2/v2.0/authorize` 与同主机 `/common/oauth2/v2.0/token`；public app 不传 secret，用户自管 confidential Web app 可按其注册类型传 `client_secret`，不得将本地存储误称服务端保密。S256 推荐于两种类型。

T003 切片只支持运行期 id `google-docs`、`google-calendar`、`outlook-email`、`teams`、`microsoft365`。规格路线表的 `google_docs`／`google_calendar`／`outlook_email` 是源码文件名，不是 API id，不接受其别名、不迁移旧键。每个 integration 独立配置；不跨 integration 自动共享或覆盖。无 tenant 输入、无自定义 endpoint、无 scope 输入、无新 relay／scheme、无 UI 表单。T004 仅按末节增加四家，未列入的其余八家保持原行为。

固定 callback 仍为 `http://localhost:3030/connections/oauth/callback`，不更改既有服务监听合同。本源码不能证明新 app 接受该 URI：尤其 Google 桌面资料推荐 IP loopback，当前 localhost URI 必须在真实注册中单独确认，不从协议文档推导后台已配置。

## 存储与接口合同

- `UserOAuthApp { client_id: String, client_secret: Option<String> }`：拒绝未知字段、空 client id、空 secret、控制字符及过长值；只保存到 `oauth-app:{integration_id}`。无 SecretStore 时明确失败，不回落到文件或 `connections.json`。
- 沿用 SecretStore 现有可选加密模式，不创建 key、不切换用户加密设置；“存入 SecretStore”不等于所有配置下都已加密。
- `GET /connections/:id/oauth-app` 返回 `configured`、非密 `client_id`、`has_client_secret`，永不回显 secret。
- `PUT /connections/:id/oauth-app` 替换完整 app 配置；`DELETE` 仅删除 app 键，不删除 OAuth token、实例或连接墓碑，不声称远端 revoke。
- 三个方法均逐 handler 校验配置的非空 owner `api_auth_key`，拒绝缺失／错误 bearer、所有 `sp_pipe_` token；不加入 API auth 豁免表。即使 Pipe 被授权 `GET /connections/*` 或自定义写权限也不能维护 app。
- 未知／不支持的 integration 返回 404；无 store 或存储失败返回无敏感正文的 503；输入错误返回固定 400。配置写入不把连接标成 connected。

## 授权与 token 绑定

1. 支持的五家在打开浏览器前严格读取 app：读取错误或 store 不可用直接失败，不将故障解释为“未配置”。正常读到无配置才保持旧路线。
2. `UserAppFlow` 仅在本次 `oauth_connect` future 内持有 client id、app 指纹与 verifier，不持有 secret、不实现 Debug。它与该 state 的 oneshot receiver 一起创建、取消或超时一起丢弃；`PendingOAuth` 和 callback 消息不增加 secret／verifier 字段。
3. verifier 由 32 字节 OS 随机数转为无填充 base64url，长度 43；challenge 为 SHA-256 后无填充 base64url，授权带 `code_challenge_method=S256`。scope／prompt 等继续来自现有 provider 白名单。
4. 指纹覆盖版本、integration、client id、固定 token endpoint 和是否使用 secret，不包含 secret 原文／摘要。secret 原地轮换不改变 app 身份；public／secret 模式切换视为需重授权。
5. 回调交换前重新读取同一 app，指纹不符／配置删除／读取失败则拒绝且不写 token；secret 此时从 SecretStore 获取。直连 form 带 client_id、code、redirect_uri、grant_type、code_verifier，以及显式配置的可选 client_secret。
6. 成功 token 添加内部字段 `_screenpipe_oauth_app`（指纹），不含 client_secret/verifier。只接收 OAuth token 响应字段；provider 回显的 app／code／secret 等未知字段不落盘。最终写入前再次校验绑定，拒绝授权途中换 app 后覆盖旧 token。
7. 刷新由**已存 token**选路线：无内部字段的旧 token 继续原 broker（即使用户刚配置新 app）；有字段时仅用匹配 app 直连，缺配置／不匹配／读取失败明确要求重新授权，不删 token、不回退 broker。畸形字段不是旧 token。
8. 保留原 effective instance、metadata merge、rotation generation 与 invalid_grant 后只重试并发送达的不同 refresh token；不同 app 标记的并发结果不得跨路线重试。内部绑定字段不允许被 provider 响应覆盖。
9. 直连 HTTP 客户端 10 秒连接／30 秒总超时，禁止重定向，避免 307／308 把 form 凭据转发到其他地址。直连错误只报告安全的操作／HTTP 状态，不包含原始上游正文或底层带 URL 的错误链；这比仅字面替换覆盖编码回显及未知新 token 更明确。

## 文件与接口

| 文件 | 责任 |
|---|---|
| `crates/screenpipe-connect/src/oauth/user_app.rs` | app 读写／安全状态、provider 白名单／端点、flow／指纹／PKCE、直连交换与刷新、wiremock 回归 |
| `crates/screenpipe-connect/src/oauth.rs` | 导出子模块；刷新按 token 标记选路；写入前验证；合并保留绑定；旧无配置路径回归 |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | owner-only GET／PUT／DELETE、固定错误与合成路由测试 |
| `crates/screenpipe-engine/src/connections_api.rs` | 接入 app 路由；不改普通连接／callback 合同 |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | start 解析 app／持有无 secret flow；授权参数与 exchange 选路；既有身份补全与实例写入沿用 |
| `docs/features/data-connector.md`、`docs/features/README.md` | 同实现提交写清可配置机制、无 UI、旧 token 路线与真实验收边界 |
| 本目录 `research.md`、`tasks.md`、`acceptance.md` | 设计、执行结果／命令／测试版本、未验边界；不改历史 134／140 |

接口均在 `oauth::user_app`：`save_user_app(&SecretStore, &str, UserOAuthApp) -> Result<()>`；`user_app_status(&SecretStore, &str) -> Result<UserOAuthAppStatus>`；`delete_user_app(&SecretStore, &str) -> Result<()>`；`begin_user_app_oauth(&SecretStore, &str) -> Result<Option<UserAppFlow>>`；`exchange_user_app_code(&SecretStore, &str, &UserAppFlow, &str, &str) -> Result<Value>`。刷新／绑定校验只向父模块提供所需内部接口，不扩展 `get_valid_token_instance` 的公共签名。

## Review Focus 与实施步骤

最易遗漏的五类输入：授权期间改 app、旧 token 与新 app 并存、坏配置与存储错误、provider 重定向或回显任意秘密、刷新响应／并发同步改变绑定。以下测试逐一锁定，不把“有 app”误当“账户已连接”。

### T003 机制切片（原 Task 保持未勾选）

- [ ] 写红测：五 provider 固定端点；未知／恶意字段、空值拒绝且零写；status 无 secret、删除 app 保留 token；`oauth-app:` 不被 token 扫描／sweep 识别。
- [ ] 写红测并实跑失败：S256 参数／verifier；public 无 secret、可选 secret form；2xx 缺 access_token、错误／坏 JSON、307／308 均失败且不回退 broker；错误正文不含原样／编码哨兵。
- [ ] 写红测：app A→B／删除／损坏时 exchange 或 tagged refresh 拒绝；旧 token 原始字节不变；换 secret 不改 client 身份；不同 app 的并发 refresh token 不跨路线重试；merge 保留标记／身份，provider 不得覆盖标记；无配置和无标记旧 token 仍使用原 broker。
- [ ] 实现上述 connect 接口与共享选路，运行 `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true cargo test --locked --offline -p screenpipe-connect --lib oauth:: -- --list`，确认非零后跑同过滤器；`SCREENPIPE_DATA_DIR` 指向新建隔离目录，避免 generation／tombstone 等既有 helper 接触 HOME。
- [ ] 接入 engine owner-only 路由并测试缺／错 owner key、Pipe token、无 store、输入错、保存／状态／删除；接入 Tauri start／exchange，保持命令签名和所有既有 caller 不变。
- [ ] engine 先 `-- --list` 再定向测试；若仍 ORT 链接阻塞，记录实际 exit，不下载或改 feature 绕过。Tauri 测试必须先与 AB 协调并走官方队列，无法排期则 blocked；不裸 Cargo、不安装 App。
- [ ] 同提交更新现行 feature 文档与索引、acceptance 和 T003 机制执行记录；`git diff --check`，显式暂存本切片文件、独立 commit，结尾规定 attribution；durable 后 advisor 复核。真实五 provider 仍 blocked，不把部分 eval 当 Task 完成。

## T004 四家协议扩展（2026-12-04，实施合同）

### 协议依据与决定

本节只扩展显式自带 app 机制；四家逐 provider 的新 client、后台 callback／scope 与用户重新授权仍独立 **blocked**。本机存储用户自带 secret 不等于桌面具备 confidential server 的保密能力；不内置或分发共享 secret。固定 callback 沿用 `http://localhost:3030/connections/oauth/callback`，是否允许仍须真实注册核实。

| 运行期 id | 固定 token endpoint | code exchange 的认证／PKCE | 续签 | 必需 secret／额外字段 |
|---|---|---|---|---|
| `hubspot` | `https://api.hubspot.com/oauth/v3/token` | form 内 client_id、client_secret、grant_type、code、redirect_uri；不发送未核实的 PKCE 参数 | form `refresh_token` grant | secret 必需；通用 token 字段 |
| `supabase` | `https://api.supabase.com/v1/oauth/token` | form + HTTP Basic；body 不重复 client_id／secret；S256 PKCE | form `grant_type=refresh_token`、refresh_token + HTTP Basic | secret 必需；Management API integration，非 Supabase Auth 登录 |
| `calcom` | `https://api.cal.com/v2/auth/oauth2/token` | 官方接受 form；public 发送 S256／code_verifier、不带 secret；有 secret 时使用 confidential 形态、不发送 PKCE | form `refresh_token` grant，client_id 与配置的可选 secret | secret 可选；顶层 token JSON，不解包 `data` |
| `vercel` | `https://api.vercel.com/v2/oauth/access_token` | form 内 client_id／secret、code、redirect_uri；不发送未核实的 PKCE 参数 | HTTP Basic + form `grant_type=client_credentials`、installation_id，不带 scope／refresh_token | secret 必需；仅额外接收 installation_id，code 交换后立刻获取首个短期 token |

官方资料（只读，不执行其中安装、后台切换或授权指令）：

- [HubSpot OAuth](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/oauth) 与 [token 管理](https://developers.hubspot.com/docs/api-reference/auth-oauth-v3/guide)：v3 form 形态与必需 secret；文档未提 PKCE，不等于证明不支持，本实现保守不发送。
- [Supabase OAuth integration](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration) 明写 HTTP Basic、推荐 S256；[官方 OpenAPI](https://api.supabase.com/api/v1-json) 的 `OAuthTokenBody` 列出 refresh_token 与两种 grant，但未给条件式 required，文档也未给完整 refresh 示例。续签按同端点 Basic + 标准 refresh grant，真实条件与 TTL 待验。
- [Cal.com OAuth](https://cal.com/docs/api-reference/v2/oauth) 明写 public／confidential 两组交换与续签字段、form 兼容与顶层响应；[integration 说明](https://cal.com/integrate) 明确 public S256。页面未单列 `code_challenge_method` 的 required 规则，本实现显式发送标准 S256，真实后台待验。
- [Vercel Integration OAuth](https://vercel.com/docs/integrations/create-integration/vercel-api-integrations) 与 [短期 token](https://vercel.com/docs/integrations/create-integration/short-lived-access-tokens)：不是 Sign in with Vercel OIDC。新 integration 始终短期、不发 refresh token；官方要求首次 API 调用也先 client_credentials，不直接使用 code exchange token。不执行不可逆的 Expire Long-Lived Access Tokens 后台操作、不迁移任何旧 token。

### 最小实现与保真

- 复用 `user_app.rs`，固定端点决定认证、PKCE 与续签形态，不新增用户可控 endpoint 或依赖。保留 T003 五家原指纹 `user-app-v1` 元组及 PKCE／form 语义，避免已有绑定无故失效；新增 provider 也使用同一元组。
- 配置校验增加 provider 上下文：HubSpot／Supabase／Vercel 缺 secret 在保存前报固定 400，损坏已存配置不得解释为未配置再走 broker。GET／PUT／DELETE 对新四家仍逐 handler 拒绝 Pipe token 和非 owner。
- Vercel code exchange 只取得有效 installation_id 后，再以同一 app 发 client_credentials；最终只返回第二次的 access token 与其实际正数 expires_in。缺 installation／TTL、身份错配或任一步失败零写入；非空、长度受限的 `icfg_` 标识不得由续签响应换成另一 installation。其余 provider 不因未知响应字段而扩大白名单。
- 带 app 绑定的 Vercel token 即使已过期也可凭 installation 续签；`oauth.rs` 的实例 fallback、connected 过滤和旧默认槽协调都复用 provider-aware 恢复判断。仅新绑定 Vercel 使用 installation_id 作为稳定实例键，防止同一邮箱的两个 installation 相互覆盖；无绑定旧 token 的 email／instance 语义不变，不重命名已存键。
- Vercel 按需续签，不为无 refresh_token 的 installation 启用后台保活；同一进程内按 token 槽与 installation 协调并发，进入临界区后重读 app／token，其他调用已更新则复用有效缓存，不跨 SecretStore／app／installation 复用。失败保留原字节，不自动重试 invalid_client／invalid_grant；跨进程协调不在本切片声明范围。
- 继承 10s connect／30s request timeout、禁止重定向、1 MiB 响应上限与固定错误；不把 Basic、body、verifier、provider 正文或未知回显写日志。不更改 Tauri 命令签名或 callback，也不接管旧无绑定 token／broker 路线。

### 红绿与交付步骤

1. 逐家 wiremock 红测固定端点、必需 secret、授权 URL 保留 state／scope、body／Basic／PKCE 形态与 refresh；四家分别可辨认，不用一项通过代替其他家。
2. Vercel 红测双请求首调、响应字段／TTL／installation 严格检查、失败零写、过期默认与 named 槽仍可恢复、installation 实例隔离和并发只发一次续签；旧五家指纹与无绑定旧 token 回归。
3. 先 `cargo test --locked --offline -q -p screenpipe-connect --lib oauth:: -- --list` 再实跑相同过滤器；Rust 1.94，`SCREENPIPE_DATA_DIR` 指向本次新建隔离目录。engine 仅用命令级既有 ORT 缓存，先列举 owner-only 路由再实跑；不可用记录 blocked，不新增安装或下载。
4. 同提交更新 feature／索引、research／plan／tasks／acceptance，记录精确命令、exit、当前源码摘要与 mock 边界；Task T004 保持 `[ ]`、FR／SC 不提升。显式暂存、独立 commit 后再 advisor；不占用原生队列或声称 App／真实授权通过。

## T005 三家协议扩展（2026-12-05，实施合同）

### 协议依据与决定

只扩展显式自带 app；运行期 id 是 `notion`、`jira`、`github`，`github_issues` 是源码文件名，不接受该别名，不重命名已存键。三家都要求用户自带 secret；不内置共享 secret，不将本地存储等同 confidential server 保密。callback 仍为 `http://localhost:3030/connections/oauth/callback`，三家的新 client、后台 redirect／权限配置和用户重新授权仍分别 **blocked**。

| 运行期 id | 固定 token endpoint | 交换 | 刷新与响应 |
|---|---|---|---|
| `notion` | `https://api.notion.com/v1/oauth/token` | JSON + HTTP Basic；不在 body 重复凭据；`grant_type=authorization_code`、code、redirect_uri；不发未核实 PKCE | 同端点 JSON `grant_type=refresh_token`、refresh_token + Basic；轮换新 access／refresh；保留已声明 workspace、bot、owner 与模板 metadata |
| `jira` | `https://auth.atlassian.com/oauth/token` | JSON body 中 client_id／secret、grant_type、code、redirect_uri；不发未核实 PKCE；保留 audience、prompt 与 offline_access scope | 同端点 JSON body 凭据 + refresh_token grant；换发的 refresh token 覆盖旧值；合并保留 cloud_id／workspace_name |
| `github` | `https://github.com/login/oauth/access_token` | form body 凭据、code、redirect_uri、S256 code_verifier；不额外发送未列出的 authorization_code grant_type；`Accept: application/json` | 支持长期无 refresh token，以及实际返回 expires_in／refresh_token 的轮换形态；refresh form 含 grant_type 与凭据，不发 scope／verifier |

2026-12-05 只读官方资料：

- [Notion authorization](https://developers.notion.com/docs/authorization)、[create token](https://developers.notion.com/reference/create-a-token.md)、[refresh token](https://developers.notion.com/reference/refresh-a-token.md)：JSON、Basic、刷新产生新 access／refresh。`redirect_uri` 在授权 URL 含该参数时交换必需；本 app 始终在授权 URL 带此参数，故交换保留，不新增无 redirect 的模式。token 请求固定 `Notion-Version: 2026-12-01`（API schema 列出的版本），不更改既有内容代理的 `2022-06-28`。普通 authorization_code／refresh 响应 schema 未列 TTL，不据此伪造固定有效期，也不把 token-exchange grant 的 TTL 当本路线合同。未列 PKCE 不等于证明不支持。
- [Atlassian 3LO](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)：JSON body secret、`offline_access` 获取 refresh token；轮换返回新 refresh，需替换旧值；90 天 inactivity、10 分钟 reuse leeway 不等于本地可依赖的并发安全保证。未列 PKCE，不擅发。既有桌面 accessible-resources 补全 cloud_id／workspace_name 沿用。
- [GitHub OAuth App web flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)：S256、code_verifier，web flow 的 client_secret 仍标 required；显式 Accept 取得 JSON。默认现有 scope `repo read:org` 不扩权、不自动加 offline_access；官方支持可选过期／刷新形态，实际响应为准。运行期多实例继续用既有桌面 login 身份补全。GitHub 推荐 IP loopback，不等于现有 localhost callback 已获后台允许。

### 最小实现与保真

- 复用固定 provider 策略与单一 token_request，只增加 JSON／form 编码选择、必要 header 与 provider 专用响应投影，不复制 HTTP 请求器、不新增依赖或用户输入项；旧九家指纹元组、请求形态与 token 路线保持。
- Notion 仅扩充声明的 workspace_id／name／icon、bot_id、duplicated_template_id，以及按官方结构逐层投影的 owner；未知嵌套回显、client_secret、code 和伪造 app 标记不落盘。GitHub 仅额外保留数值 refresh_token_expires_in。类型错误失败、null 不清除已存 metadata。
- 三家刷新在同进程、同一 SecretStore 的精确槽位锁内重读；后到调用复用已更新的有效 access token。成功写回前再核对 app 与槽位，断开／重连／同步改变期间不复活或覆盖；轮换的新 refresh token 与既有 generation 合同沿用。仅在 invalid_grant 且精确槽出现同绑定的不同 refresh token 时有一次有界重试，不跨 app／instance 重试；不宣称跨进程锁或原子 CAS。
- 长期无 expires_at 的有效 GitHub token 继续可读／可枚举，不为其制造刷新请求。带过期与 refresh 的形态走既有自动刷新；保留 Notion workspace metadata、Jira cloud_id 与 GitHub 具名实例，不迁移任何旧无绑定 token。
- 三家缺 secret 的 PUT 在保存前固定 400；owner-only／拒 Pipe、DELETE 只删 app、10s connect／30s request／禁重定向／1 MiB／固定错误全部继承。无 app 正常返回旧路线，坏配置不能降级为旧 broker。

### 红绿与交付步骤

1. 先写并列举新测试，再实跑入口红：固定 endpoint／运行期 id、secret 必需、保留授权参数与 PKCE 分化、JSON／form／Basic／Accept、轮换与 metadata、长期 GitHub、多实例隔离、并发复用、失败／换 app／断开零覆盖及错误不泄密；owner-only 路由新增三家和别名拒绝。
2. 实现后先列举再实跑 connect `oauth::` 与 engine `connections_api::oauth_app::tests`；Rust 1.94、locked／offline、新隔离 SCREENPIPE_DATA_DIR，engine 只借命令级既有 ORT。不占原生队列、不跑 App 或真实授权。
3. 同提交同步 feature／索引、research／plan／tasks／acceptance，记录精确命令、exit、源码摘要与 mock 边界，保留历史 T003／T004／FR 表。T005 保持 `[ ]`，三家外部前提逐家 blocked，SC-001 不提升；单独 commit，不 push。

### T005 静态复核后的本地补测

以机制提交 `de4acf023231fe4131a9588262c9d4aa40de17e6` 为基线，仅补三支回归，不改产品接口或增加 endpoint 注入：生产刷新入口对三家错误类型／错配 app 绑定在请求前拒绝，保留原字节且不请求 broker；同 app 原地轮换 secret 后绑定不变，使用新 secret 完成 mock 刷新并可从生产缓存读取入口取得新 token；锁对象在同一 SecretStore／provider／槽位内复用，不跨 store、provider、槽位或 installation 共享。新测试使用独占实例名，不影响既有精确代次断言。

先列举再运行新测试及完整共享 OAuth；各次使用新的隔离数据目录和记录名，保留原 15／92／11 项证据及摘要。测试进程将非 loopback HTTP 请求导向不可用的本地代理，允许 loopback mock；这不是 OS 级断网证明。成功的生产直连刷新、scheduler 整链与真实三家授权仍未覆盖，T005／FR／SC 状态不提升。

## T006 Slack 用户令牌切片（2026-12-05，实施合同）

### 逐家路线与外部前提

本片只实现 `slack` 的用户自带 public app／S256 PKCE，另外四家不增加配置支持、不改旧 callback。五家的真实新 client、供应商后台 callback／权限配置和用户重新授权均仍 blocked；T006 保持 `[ ]`，默认 broker 未退出，C／SC-001 不提升。

| Provider | 官方资料与当前限制 | 本片决定／解除条件 |
|---|---|---|
| Slack | [PKCE](https://docs.slack.dev/authentication/using-pkce/) 明确启用后 app 变为 public client，localhost 按 desktop redirect；desktop 不可申请 bot scopes，交换及 desktop 刷新不带 secret；[oauth.v2.access](https://docs.slack.dev/reference/methods/oauth.v2.access/) 给出嵌套 authed_user；[rotation](https://docs.slack.dev/authentication/using-token-rotation/) 给出用户刷新形态 | 仅 user_scope，保留 send／read_write 两档；用户须自行启用 PKCE 并登记现行 localhost URI。通用 rotation 页的 secret 要求不覆盖 PKCE 页明确的 desktop public-client 例外；不代用户修改不可逆的后台设置 |
| Zoom | [PKCE](https://developers.zoom.us/docs/integrations/pkce/)／[loopback](https://developers.zoom.us/changelog/platform/pkce-loopback/) 要求数字 loopback，而非 localhost；公开客户端 form 不带 Basic／secret | blocked：另行设计按 provider 选择数字 loopback 与监听／端口合同；搜索与页面摘录不等于已保存原页，本机原页下载仍 404 |
| Calendly | [创建 app](https://developer.calendly.com/docs/authentication/creating-an-oauth-app) 要求 S256，HTTP localhost 只列 Sandbox，Production 仅 HTTPS；[token](https://developer.calendly.com/api-docs/calendly-o-auth/o-auth/post-oauth-refresh-token) 与[轮换](https://developer.calendly.com/docs/authentication/refresh-token-rotation-guide) 另有认证／单次刷新合同 | blocked：先解决生产 callback，澄清 native／server 的 client_id body 与 Basic 组合及数值 TTL；不把 sandbox 支持冒充生产可用 |
| Zendesk | [refresh token](https://developer.zendesk.com/documentation/authentication/refresh-token/) 的 JSON token endpoint 位于客户子域，刷新立即替换旧 access／refresh；本地测试 callback 例子不代表 global client 的生产许可 | blocked：新 client、子域校验与 endpoint／指纹身份合同、生产 callback 独立承接；不引入任意 URL |
| QuickBooks | [OAuth](https://static.developer.intuit.com/output_html/qbo/docs/develop/authentication-and-authorization/oauth-2.0.html) 的固定 token endpoint 使用 Basic＋form，realmId 来自 callback；[FAQ](https://static.developer.intuit.com/output_html/qbo/docs/develop/authentication-and-authorization/faq.html)／官方支持区分 sandbox localhost 与生产 HTTPS、禁止 IP | blocked：生产 HTTPS callback 与 environment 凭据先解决；不把 SPA 无正文或 sandbox 资料写成生产成功 |

### Slack 的最小完整实现

- 固定 token endpoint `https://slack.com/api/oauth.v2.access`，form body；交换带 client_id、code、同值 redirect_uri、grant_type=authorization_code、code_verifier，刷新带 client_id、grant_type=refresh_token、refresh_token，不带 Basic、client_secret、scope 或 PKCE 参数。配置存在 secret 时保存前固定 400，已有 app／token 字节不变；坏存储不能被当作未配置。
- 新 app flow 优先使用 `http://localhost:3030/connections/oauth/callback`，并在登记 pending／开浏览器前检查有效 API 端口为 3030。无 app 时仍用 Slack 原 HTTPS relay；不删除静态 override，不改另外四家的路线、不改 Tauri 命令签名／绑定。
- 授权 URL 只保留既有 user_scope，删除可能遗留的 bot scope；不扩 send／read_write 权限。必须验证 JSON `ok:true`，包括 HTTP 200 的 `ok:false` 也用固定错误拒绝；只有精确 `invalid_grant`／`invalid_refresh_token` 可进入既有同绑定同步轮换的一次有界重试；同步到的新令牌还须保持相同用户与 workspace 身份。
- 按白名单重建 user／team：交换要求 authed_user 的有效 user token、user id 和 team id；忽略顶层 bot token、incoming_webhook 及所有未知回显。刷新接受嵌套 authed_user 或明确 token_type=user 的平铺用户响应，不接受 bot-only／app-level 响应。过期和 refresh 字段成对校验，采用实际 expires_in，不凭前缀猜 TTL；无过期／refresh 的初始用户令牌可保持长期形态。
- 内部保存同步的顶层 access_token／refresh_token／expires_in 与嵌套 authed_user，以复用既有有效期、scheduler、generation 和同步重试，不改变这些共享规则。刷新合并保留 user id、team、workspace／channel metadata，响应身份错配时零写入。仅同进程同一 SecretStore 精确槽位协调，不声称跨进程锁或原子 CAS。
- Slack test、send 与 read 共用新绑定 token 的请求前校验／按需刷新读取；保留 authed_user、team、workspace 与 channel 兼容形状。无绑定旧 token／webhook 原样读取，不迁移、不经 oauth.v2.exchange 转换、不新增后台保活。
- 继承 10s connect／30s request、禁重定向、1 MiB 上限、固定安全错误、owner-only／拒 Pipe、DELETE 只删 app 和最后有效凭据保真。旧十二家指纹与请求协议保持不变。

### 红绿与交付

先新增并列举 Slack 回归再实跑入口红；实现后先列举再实跑定向组、共享 oauth:: 与 engine 配置／Slack 消费读取组。每次使用新证据记录名和隔离 SCREENPIPE_DATA_DIR，Rust 1.94、locked／offline，loopback mock 以代理变量守卫避免意外外联（不宣称 OS 级断网）。engine 仅借命令级既有 ORT，不构成其分发验收。同步 feature／索引、research／plan／tasks／acceptance，精确记录命令、exit、摘要与 mock 边界，单独提交、不 push。

Tauri 回调优先级与端口守卫另有源码测试，仅可经获准的官方 test:tauri 队列执行；AB 无占用不是机器级授权，未获排期则如实记 blocked，不裸 Cargo／Tauri 绕行。不执行真实注册／授权、App 运行、安装或其他平台验证。

## T006 Zoom public-client 切片（2026-12-05，实施合同）

### 依据与范围

[Zoom PKCE 原页](https://developers.zoom.us/docs/integrations/PKCE/) 已保存到独占空目录 `target/t006-zoom-pkce-source.OSt8Ro/page.html`（593358 B，SHA-256 `db839b376d05cd8ed1b6492d4391941ccc88d8033939215cb90777ab3d00f723`）。小写 URL 早前返回 404 的目录不改写。原页要求 numeric loopback、只绑定回环、每次授权使用新临时端口、收到响应立即关闭监听；注册匹配只忽略端口，换码仍须使用授权时相同的完整 redirect_uri。既有引擎可由 listen_on_lan 设置绑定 0.0.0.0，且为常驻服务，因此不能复用其 3030 监听器。

本片仅增加 `zoom` 的可选 public app；用户自行在后台启用 Use Public Client OAuth、使用 public client ID、在 public redirect 或共享 allow list 登记 `http://127.0.0.1/connections/oauth/callback`（注册匹配忽略端口），并配置所需权限、重新授权。真实前提仍 blocked；不代用户操作后台，不改 scope、既有旧 relay、无绑定 token 或 12h keep_alive。

### 最小完整实现

- `UserAppFlow` 只为本次 Zoom 授权记录实际 redirect_uri，不将临时端口加入持久 app 指纹；其余十三家指纹、redirect 与认证协议保持不变。`start_loopback(state)` 仅 Zoom 返回一次性监听器，`redirect_uri()` 暴露本次 URI；未启动监听的 Zoom flow 不可换码，也不能再次绑定同一 flow。
- 监听器实现在 connect crate，仅绑定 `127.0.0.1:0`，获得端口后才允许打开浏览器；只接受一次连接，随后关闭监听 socket。等待超时、请求错误、打开浏览器失败或 future 被取消也释放 socket，不产生后台常驻任务。只对 AddrInUse 重试一次 0 端口，不开放任意监听地址或 callback URL。
- 只处理有界 GET HTTP/1.1 回调：固定路径、精确 Host、请求头上限 16 KiB、每连接读取最长 10s，并受整个 OAuth timeout 限制。重复／缺失／错误 state、重复 code／error、同时成功与错误、非法请求一律固定诊断并关闭。浏览器页不回显 code、state、原始错误或 query，不发外部请求；provider 拒绝仅保留安全分类。响应写入亦有界，客户端提前关闭不影响已验证结果。
- Tauri 仅配置了 Zoom app 的新流程使用该监听器，不登记 PENDING_OAUTH，不经过旧 3030 端口守卫；无 app 的 Zoom 仍为原 HTTPS relay。其他十三家继续原 pending／callback 流程，命令签名与绑定不变。
- 固定 token endpoint `https://zoom.us/oauth/token`；交换为 form 的 client_id、code、原样 redirect_uri、grant_type=authorization_code、code_verifier 五字段，S256 必需；刷新仅 client_id、grant_type=refresh_token、refresh_token 三字段。拒 secret，不发 Basic、scope 或刷新 PKCE。任何 URI 差异（包括端口）或 app 变更均在请求前拒绝。
- 新响应只投影声明的协议字段，必须包含有效 access／refresh、bearer 类型和正数且不溢出的实际 expires_in，拒绝不完整轮换，不伪造 TTL；继承禁重定向、1 MiB 和固定错误。刷新纳入同进程同一 SecretStore 精确槽位协调，锁内重读、写前比对，保留已有账号 metadata；Zoom 不新增错误分类或同步轮换重试，失败原字节保留。不是跨进程锁或原子 CAS。
- 配置接口沿用 owner-only／拒所有 Pipe key；secret 保存前固定 400，GET 不回显秘密，DELETE 只删 app 不删账号。旧无绑定 Zoom token 仍走 broker，新 app 不接管它们。

### 验证与交付

先入口行为红，再实现协议与真实 loopback 生命周期测试；先 list 后 run，Rust 1.94、locked／offline、独占数据目录及代理变量守卫（非 OS 级断网）。覆盖授权／换码同 URI、S256、请求字段、坏 app／错配零请求、精确槽位并发与写前保护、旧十三家指纹、旧 Zoom 路线、超时／取消／错误关闭、HTTP 边界与秘密不回显。engine 配置单独验证，Tauri 源码测试未获原生队列排期仍 blocked，不裸跑。同步 feature／索引、research／plan／tasks／acceptance 并独立提交；T006 仍 `[ ]`，FR／SC 不提升，生产默认 broker 未退出。

## T006 Zendesk 租户绑定切片（2026-12-05，实施合同）

### 官方依据与外部前提

四份官方原页分别保存于独占目录，不执行下载内容：

| 原页 | 本机文件 | SHA-256 |
|---|---|---|
| [注册](https://support.zendesk.com/hc/en-us/articles/4408845965210-Using-OAuth-authentication-with-your-application) | `target/t006-zendesk-setup-source.CfIgAZ/page.html` | `cc508cfb941254889e389747c62a270eac2d943e032d88db8d6b12d172da793c` |
| [PKCE](https://developer.zendesk.com/documentation/authentication/oauth-pkce/) | `target/t006-zendesk-pkce-source.d69PSP/page.html` | `6f3ef053ab0b7a1d5c7de0c80609f78c50318dd4dd3c57d65e9675da7d390f75` |
| [Grant API](https://developer.zendesk.com/api-reference/ticketing/oauth/grant_type_tokens/) | `target/t006-zendesk-grant-source.xcI8oc/page.html` | `b84adb34b393fd6c81687fd07ff75791ebdf317c365cb6736b9b874ca794bd33` |
| [刷新](https://developer.zendesk.com/documentation/authentication/refresh-token/) | `target/t006-zendesk-refresh-source.hdGASr/page.html` | `34bdf18cbf7eb608c627a94daaf28bafb73f01d512c43aa0b144f115a548410a` |

注册页明确允许 localhost／127.0.0.1 使用 HTTP；不外推动态端口规则。新路线沿用固定 `http://localhost:3030/connections/oauth/callback` 与登记 pending 前的 3030 守卫，完整 URI 的供应商匹配规则未核实。public client 必须 PKCE，可以省略 secret；本片 public／带 secret 配置均使用 S256，secret 可选而非禁止。用户须自行创建可用 client、登记本地 callback、允许现有 `read write` scopes 并重新授权；真实前提仍 blocked，不把本地测试样例当 global app 的生产成功证据。

Grant API 明写 token 请求必须指定 scope，支持 JSON 或 form；交换／刷新均发送现有 `read write`，不扩权。刷新单次消费，同时使旧 access／refresh 失效。access TTL 对部分旧 client 可以为 null；采用实际正整数 TTL，不伪造过期时间，不把缺 TTL 与缺 refresh 混为一谈。

### 最小完整实现

- app 配置保持 `client_id`／可选 `client_secret` 两字段，不新增子域或任意 endpoint 输入。`provider` 支持判断与端点渲染分开；静态 `token_endpoint` 不返回可被误执行的模板。仅 Zendesk 由严格子域渲染 `https://<subdomain>.zendesk.com/oauth/tokens`，拒空、超过 63 字节、非小写 ASCII 字母数字／中间连字符及首尾连字符，拒 URL、点号、端口、空格和路径。
- `UserAppFlow.bind_zendesk_subdomain` 只能绑定一次，返回由同一已校验子域生成的授权 URL。token 绑定为 `SHA-256(JSON(["user-app-zendesk-v1", 原 app 指纹, 完整租户 token endpoint]))`；原 app 指纹以端点模板作逻辑身份，旧十四家的指纹字节不变。同一 global app 可绑定多个租户；每个 token 单独核对子域摘要，改 token.subdomain 而不重绑即拒绝。
- 换码前后核对当前 app，绑定未就绪或 callback 不是固定同值 URI时请求前拒绝。使用 flow 子域渲染端点，并由 connect crate 写入相同 token.subdomain／绑定；Tauri 不覆盖新绑定子域，保存槽位必须是该子域。旧无绑定 relay 仍按原代码写入，不迁移旧账号。
- JSON body 交换发送 client_id、code、redirect_uri、grant_type=authorization_code、code_verifier、scope；刷新发送 client_id、grant_type=refresh_token、refresh_token、scope。配置 secret 时追加 client_secret，不发 Basic／Authorization；刷新不发 redirect_uri 或 PKCE。继承禁重定向、10s connect／30s request、1 MiB 和固定安全错误。
- 小型 Zendesk 投影只保留 access／refresh／bearer、可选 scope、expires_in／refresh_token_expires_in；access 与 refresh 必需且非空，TTL 若非 null 必须正整数且加法不溢出。未知 metadata 与伪造子域／绑定不落盘；响应未给 access TTL 时移除旧 expires_in／expires_at，避免沿用失效的旧截止时间。已有账号 metadata 保留。
- 刷新从已存 token 的已绑定子域渲染端点，不从请求 instance 或手工凭据取。纳入同进程同一 SecretStore 精确槽位锁，锁内重读、成功写前再比对；仅精确 invalid_grant 且同步到同绑定／同子域的不同 refresh token 时重试一次，invalid_scope 不重试。断开、重连、换 app 或同步替换时不覆盖最后字节；不宣称跨进程锁或数据库原子 CAS。
- 新绑定缓存读取也先验证 app／子域／精确槽位。test 和代理共用按需刷新后精确重读的完整 token 快照，不把旧子域与另一时刻的 access token 拼起来；已选中绑定 OAuth 时，显式 instance 或非空手工子域冲突固定错误拒绝，不降级手工 Basic。代理仅用该快照的子域渲染 host。旧无绑定 OAuth 路线保留。
- 仅在没有选中 OAuth 账号时，非空手工子域若不匹配任何绑定槽名或其 token 子域，才返回 None 交回原 Basic 路线；存在绑定账号但手工子域缺失／为空，或匹配任一绑定槽／子域时仍拒绝，存储故障也不能降级。唯一可恢复绑定账号且 instance=None 时，既有 Fallback B 会先选中该账号，另一租户的手工子域仍作为冲突拒绝；不复刻原实现静默优先 OAuth 的行为。独立审查发现并红测复现的无关手工租户误拒，只修 selector 无结果分支，已选中 token 后的槽位／子域／app 校验不变。
- owner-only、拒 Pipe、GET 不回显 secret、DELETE 只删 app 沿用；配置接口支持集扩到十五家。Calendly／QuickBooks 不在本片改路线。

### 验证与交付

先入口行为红，再补逐协议、子域摘要／越界、并发／同步轮换／写前保护、缓存和消费读取、owner 与旧路线测试。使用新记录名先 list 后 run，Rust 1.94、locked／offline、独占数据目录、代理变量守卫（非 OS 级断网）；engine 仅命令级借现有 ORT。Tauri 接线有源码测试但未经官方排期即未编译／未执行，保持 blocked。同步 feature／索引、research／plan／tasks／acceptance 后独立提交；T006 保持 `[ ]`，真实生产 endpoint、浏览器与 scheduler 整链未验，C／FR／SC 不提升。
