# R10 Credential proxy 核心局部调查

- **日期**：2026-11-28
- **基线**：`c585a59a6`（本地 `Master-2`，120 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，4647 行。
- **候选**：R10。本片处理 Credential proxy 核心块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 663–1334 | 分区注释（663–665）、`ResolvedAuth`（667–672）、`OAUTH_URL_SKIP_FIELDS`（674–685）、`resolve_base_url`（687–753）、`resolve_auth`（755–855）、`split_instance_query`（857–881）、`webhook_proxy`（883–987）、`connection_proxy`（989–1282）、`connection_config`（1284–1333）与尾空行 | 凭据解析、URL 模板替换、实例查询拆分、webhook 与通用代理、非敏感 config 读取 |

共 672 行。块前 662 为空行；块后 1335 起为 `POST /connections/slack/send` 文档注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/credential_proxy.rs`，子模块 header + `use super::*;`：

父级在 120 的 `mod google_calendar;` 接线之后新增：

```
mod credential_proxy;
use credential_proxy::{connection_config, connection_proxy, webhook_proxy};
#[cfg(test)]
use credential_proxy::{resolve_auth, resolve_base_url, split_instance_query, ResolvedAuth};
```

（含尾随空行，共 5 行。）

父级 `router` 中的注册行不变：

```
.route("/:id/proxy", post(webhook_proxy))
.route("/:id/proxy/*path", axum::routing::any(connection_proxy))
.route("/:id/config", get(connection_config))
```

父文件 4647 → 3980 行；子 677 行。

## 可见性与路径

父级生产使用：`webhook_proxy`、`connection_proxy`、`connection_config` → `pub(super) async fn`。

父级 tests 直接使用（`use super::*`）：
- `ResolvedAuth`（构造与 match 变体 `Header`/`Basic`/`None`）→ `pub(super) enum`。
- `resolve_base_url`、`resolve_auth`、`split_instance_query` → `pub(super) fn`。

仅子模块内使用、保持私有：`OAUTH_URL_SKIP_FIELDS`。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 三个 handler 名字与路径 | 父级 `use credential_proxy::{...}` |
| `build_default_client`、`StatusCode`、`Json`、`State`、`Path`、`HeaderMap`、`Map`、`Value`、`json!` | 请求构造与响应 | `use super::*` |
| `url::form_urlencoded` | 查询串解析 | 全限定路径 |
| `ConnectionsState`、`SecretStore`、`oauth_store` | 状态与凭据 | `use super::*` |
| tests | 6 个符号直接调用/构造 | 父级 `#[cfg(test)] use` |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块的用例：`tests` 中 `test_resolve_base_url_*` 11 项、`test_resolve_auth_*` 11 项、leexi 3 项、mochi 1 项、trello 3 项、`test_all_proxy_configs_have_valid_base_urls` 1 项、`split_instance_query_*` 2 项、`webhook_proxy_*` 3 项。

## 环境注意

多项测试使用 wiremock loopback。Seatbelt 放行本地 bind/inbound 与 `localhost:*` outbound，仍禁外网；测试为合成内容，不接真实第三方 API。

## 结构判断

- 凭据解析、URL 模板替换、实例查询拆分与通用代理是单一职责域；与 Slack/Telegram 路由、browser 系列、Bee pairing 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字与 tests 导入。
- 不关闭 R10：剩余约 3979 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实第三方 API、真实凭据、`/:id/proxy` 与 `/:id/config` HTTP、多平台与性能；测试为合成内容。
- 本片迁移 672 行，R10 顶层四维不提升。
