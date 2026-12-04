# T003 用户自带 OAuth app 实施计划与合同

**Goal:** 为 Google／Microsoft 五个普通 Connector 增加显式自带 app、S256 PKCE 和 provider 直连机制，不接管旧 token。

**Architecture:** 复用现有 SecretStore、授权 state/oneshot、令牌实例与刷新合并；新增 `oauth::user_app` 小模块集中管理 app、固定端点、流程快照及直连请求。桌面命令签名与 HTTP callback 不变；配置通过 owner API key 保护的独立 HTTP 接口维护。

**Tech Stack:** 现有 Rust、reqwest form、serde、sha2、base64、getrandom、axum、wiremock；不新增依赖。

**Spec:** [../spec.md](../spec.md)、[oauth-provider-routes.md](oauth-provider-routes.md)。本合同是 T003 的机制切片，不是供应商迁移验收。

## 全局约束

- 不安装依赖、不触碰真实凭据或用户档案、不注册真实 app、不执行真实授权；不 push／merge／发布／安装／重启 App。
- 不新增数据库表或 migration；不将 app 混入 `cred:`、Agent/Pipe 配置或 token JSON，不改 Tauri 命令签名／生成绑定。
- **机制落地但无人配置时默认仍走旧 broker，C 未完成。** T003–T006、FR-001／SC-001 不因本机制通过而解除。
- 新 client、供应商后台 redirect／scopes、用户重新授权三项外部前提仍按 provider 独立 blocked。真实平台与完整档案验收不由 fixture 代替。

## 协议依据与范围

2026-12-04 阅读官方协议资料（只读文档，未授权）：

- [Google 安装型 app](https://developers.google.com/identity/protocols/oauth2/native-app)：授权地址 `https://accounts.google.com/o/oauth2/v2/auth`，token 地址 `https://oauth2.googleapis.com/token`；authorization_code／refresh_token 使用 form；PKCE S256。桌面 public client 不因持有生成的 secret 而具备可靠保密能力。
- [Microsoft v2 authorization code](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow)：本切片沿用 `https://login.microsoftonline.com/common/oauth2/v2.0/authorize` 与同主机 `/common/oauth2/v2.0/token`；public app 不传 secret，用户自管 confidential Web app 可按其注册类型传 `client_secret`，不得将本地存储误称服务端保密。S256 推荐于两种类型。

只支持运行期 id `google-docs`、`google-calendar`、`outlook-email`、`teams`、`microsoft365`。规格路线表的 `google_docs`／`google_calendar`／`outlook_email` 是源码文件名，不是 API id，不接受其别名、不迁移旧键。每个 integration 独立配置；不跨 integration 自动共享或覆盖。无 tenant 输入、无自定义 endpoint、无 scope 输入、无新 relay／scheme、无 UI 表单。其余十二家保持原行为。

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
