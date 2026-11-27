# 090 调查：C115 MCP OAuth 辅助局部职责

日期：2026-11-27。基线 `0919b3819df7f7e3754ba04bac1b415dfea7ea0a`。只做静态源码/caller 核对，未运行 Cargo 或测试。

## 当前形态

`crates/screenpipe-connect/src/mcp_servers.rs` 共 1918 行，blob `a078d3a69acfeb45ba80c3dbe4dd86d3a871a96a`。048 已迁 HTTP 传输、087 已迁 stdio 传输、089 已迁文件存储层；父级保留 OAuth 类型与 `McpServerStore` 流程方法。

OAuth 辅助块边界（1027–1191，165 行含尾空行）：

| 范围 | 内容 |
|---|---|
| 1027–1037 | `secret_key`、`oauth_token_key`、`oauth_pending_key` |
| 1039–1056 | `random_url_token`：4×UUID simple → base64url |
| 1058–1063 | `pkce_verifier`：32 随机字节 → 43 字符 base64url |
| 1065–1068 | `pkce_challenge`：SHA-256 → base64url |
| 1070–1117 | `protected_resource_metadata_url`：origin、RFC path、path-appended |
| 1119–1148 | `authorization_server_metadata_urls`：path-relative、root |
| 1150–1156 | `default_oauth_scopes`：仅 `offline_access` |
| 1158–1178 | `token_from_response`：refresh fallback、secret、resource、expiry、scope |
| 1180–1190 | `headers_with_oauth_token`：移除旧 Authorization、追加规范 `Bearer ` |

`1192–` 是 `validate_url`/`validate_config`/`reject_screenpipe_mcp_config`/`truncate` 与 Pi-context，非本片范围。OAuth 类型 82–200 留父。

## Caller 与共享依赖

- 11 个辅助函数只在父 `impl McpServerStore` 的 `start_oauth_with_config`、`complete_oauth`、`discover_oauth`、`refresh_oauth_token`、`auth_headers_for` 等方法与父 tests 内调用；父级私有 `use oauth::{...11 名字...}` 保持解析。
- 子模块通过 `use super::{McpHeader, McpOAuthToken, OAuthTokenResponse};` 使用父级类型；`token_from_response` 的参数/返回类型与 `headers_with_oauth_token` 的 token/header 类型都在父级。
- 外部 caller 不直接引用这些函数或 OAuth 私有类型；`McpOAuthConfig/Start/Status` 公开类型留父。
- 父级 import 收缩：`base64::Engine as _` 与 `sha2::{Digest, Sha256}` 只被 PKCE/随机 token 使用，迁移后删除；父 tests 内的 `use base64::Engine as _;` 是测试模块局部 import，保留。`anyhow`、`serde`、`chrono`、`reqwest`、`uuid` 仍由父 impl/tests 使用。

## 测试与隔离

- `mcp_servers::` 共 31 项声明：父 17 + http 14，0 ignored。`pkce_verifier_is_rfc7636_compliant` 直接测 `pkce_verifier`/`pkce_challenge`，迁移后经父级私有 `use` 继续解析。
- 隔离沿用 087/089：stable 1.98、`--offline --locked`、既有 target、临时 HOME/TMPDIR/data、Seatbelt 禁全部网络并只放行 24 个预留 localhost 端口、真实 HOME 只读白名单、Keychains 拒绝。

## 风险与未验证

- 未运行编译或测试；可见性调整、import 收缩与 31 项名单需在 runner selfcheck/演练中实测。
- 未执行真实 OAuth 授权服务器、token 交换、SecretStore 读写、Windows/Linux、App native 或完整权限链。
- OAuth 类型与流程方法仍属 C115；本片不关闭 C115、048/087/089 或 039。