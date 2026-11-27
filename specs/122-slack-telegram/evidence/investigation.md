# R10 Slack/Telegram 路由局部调查

- **日期**：2026-11-28
- **基线**：`2bcc41deb`（本地 `Master-2`，121 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，3980 行。
- **候选**：R10。本片处理 Slack/Telegram 路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 668–1036 | `slack_send`（668–833）、`telegram_send`（835–905）、`slack_user_token`（907–941）、`slack_api_json`（943–972）、`slack_search`（974–992）、`slack_conversations`（994–1015）、`slack_history`（1017–1035）与尾空行 | user token 发送/查询、webhook 回退、Telegram 发送、Slack API 错误映射 |

共 369 行。块前 667 为空行；块后 1037 起为 Browser extension pairing 分区。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/slack_telegram.rs`，子模块 header + `use super::*;`：

父级在 121 的 `mod credential_proxy;` 接线之后新增：

```
mod slack_telegram;
use slack_telegram::{slack_conversations, slack_history, slack_search, slack_send, telegram_send};
```

（含尾随空行，共 3 行。）

父级 `router` 中的注册行不变：

```
.route("/slack/send", post(slack_send))
.route("/slack/search", get(slack_search))
.route("/slack/conversations", get(slack_conversations))
.route("/slack/history", get(slack_history))
.route("/telegram/send", post(telegram_send))
```

父文件 3980 → 3614 行；子 374 行。

## 可见性与路径

父级生产使用：`slack_send`、`telegram_send`、`slack_search`、`slack_conversations`、`slack_history` → `pub(super) async fn`。

仅子模块内使用、保持私有：`slack_user_token`、`slack_api_json`。

留在父级共享类型区、子模块经 `use super::*` 使用：`SlackSendRequest`、`TelegramSendRequest`、`SlackSearchQuery`、`SlackConversationsQuery`、`SlackHistoryQuery`。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 五个 handler 名字与路径 | 父级 `use slack_telegram::{...}` |
| `build_default_client`、`oauth_store`、`telegram`、`StatusCode`、`Json`、`Query`、`State`、`json!`、`Value` | 请求构造与响应 | `use super::*` |
| `ConnectionsState`、`SecretStore` | 状态与凭据 | `use super::*` |
| tests | 经 router 调用 `/telegram/send` | 无需直接导入 |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块的用例：`tests::telegram_send_route_requires_a_server_side_connection`（经 router 断言未连接 401 与文案）。Slack 行为无直接单测。

## 环境注意

Telegram 测试经 router loopback。Seatbelt 放行本地 bind/inbound 与 `localhost:*` outbound，仍禁外网；测试为合成内容，不接真实 Slack/Telegram API。

## 结构判断

- Slack/Telegram 发送与 Slack 查询是单一职责域；与 credential proxy、browser 系列、Bee pairing 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字与共享请求类型。
- 不关闭 R10：剩余约 3614 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 Slack/Telegram API、真实凭据、`/slack/*` 与 `/telegram/send` HTTP、多平台与性能；测试为合成内容。
- 本片迁移 369 行，R10 顶层四维不提升。