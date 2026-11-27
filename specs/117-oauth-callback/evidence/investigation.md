# R10 OAuth callback 路由局部调查

- **日期**：2026-11-28
- **基线**：`f545db493`（本地 `Master-2`，116 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5579 行。
- **候选**：R10。本片处理 OAuth callback 路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 1443–1594 | 分区注释（1443–1445）、`OAuthCallbackQuery`（1447–1456）、`oauth_callback`（1465–1575）、`oauth_callback_page`（1577–1593）与尾空行 | 解析 provider 回调、唤醒 `PENDING_OAUTH`、成功/错误/过期 HTML 页 |

共 152 行。块后 1595 起为 Credential proxy 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/oauth_callback.rs`，子模块 header + `use super::*;` + 自有 oauth 导入：

```
use super::*;
use screenpipe_connect::oauth::{OAuthCallbackResult, PENDING_OAUTH};
```

父级在 116 的 `mod imap;` 接线之后新增：

```
mod oauth_callback;
use oauth_callback::oauth_callback;
#[cfg(test)]
use oauth_callback::OAuthCallbackQuery;
```

父级原导入拆分（否则生产构建出现 unused import）：

```
use screenpipe_connect::oauth::{self as oauth_store};
#[cfg(test)]
use screenpipe_connect::oauth::{OAuthCallbackResult, PENDING_OAUTH};
```

父级 `router` 中的注册行不变：

```
.route("/oauth/callback", get(oauth_callback))
```

父文件 5579 → 5432 行；子 158 行。

## 可见性与路径

- `oauth_callback` 私有 → `pub(super) async fn`（父 router）。
- `OAuthCallbackQuery` 已是 `pub struct`，字段全部 `pub`；tests 按名构造，父级补 `#[cfg(test)] use oauth_callback::OAuthCallbackQuery;`。`oauth_callback_page` 保持私有（仅块内调用）。
- `OAuthCallbackResult`/`PENDING_OAUTH` 迁出后生产侧仅子模块使用；父级 tests 仍按名使用，故父级改为 `#[cfg(test)] use`，子模块自行导入。
- `Html`、`Query`、`StatusCode`、`json!`、`tracing` 经 `use super::*` 可用；零路径改写。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | handler 名字与路径 | 父级 `use oauth_callback::oauth_callback` |
| `screenpipe_connect::oauth::{PENDING_OAUTH, OAuthCallbackResult}` | 等待中的 flow 与结果投递 | 子模块自有 use |
| `connections_api::tests` | `PENDING_OAUTH`/`OAuthCallbackResult` 直接构造与断言 | 父级 `#[cfg(test)] use` + `use super::*` |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块 8 项：`oauth_callback_success_delivers_code_and_removes_entry`、`oauth_callback_success_carries_realm_id`、`oauth_callback_provider_error_wakes_pending_flow`、`oauth_callback_error_with_missing_state_leaves_pending_untouched`、`oauth_callback_error_with_unknown_state_returns_error_page`、`oauth_callback_missing_code_and_state_is_invalid`、`oauth_callback_success_with_stale_state_reports_link_already_used`、`oauth_callback_after_timeout_reports_sign_in_expired`。其余作为同二进制回归基线。

## 环境注意

99 项中 8 项使用 loopback mock。Seatbelt 放行 local bind/inbound 与 `localhost:*` outbound，仍禁外网；测试为合成内容，不接真实 provider。

## 结构判断

- OAuth callback 是单一职责：把 provider 重定向解析为 typed 结果并投递给等待中的 Tauri 命令，同时渲染 HTML 状态页；与 credential proxy、Google Calendar、IMAP 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字与 tests 导入。
- 不关闭 R10：剩余约 5432 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 OAuth provider 回调、真实 App 等待 flow、`/oauth/callback` HTTP、多平台与性能；测试为合成内容。
- 本片只迁移 152 行，R10 顶层四维不提升。
