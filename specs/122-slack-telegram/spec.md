# Feature Specification: Slack/Telegram 发送与查询路由归位

**Feature Branch**: `feature/refactor-122-slack-telegram`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第九个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Slack/Telegram 路由（`slack_send`、`telegram_send`、`slack_user_token`、`slack_api_json`、`slack_search`、`slack_conversations`、`slack_history`，668–1036，369 行）原文迁入新建私有 `connections_api/slack_telegram.rs`

## User Scenarios & Testing

### User Story 1 - Slack/Telegram 发送与查询合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到 Slack 用户 token 获取、Slack Web API 响应封装与五个 handler，而"优先用 user token 发消息、无 channel 时默认自己的 DM、旧连接回退 incoming webhook、Telegram 发送前要求服务端已连接、search/conversations/history 透传 Slack API"集中在一个私有 Module；`POST /slack/send`、`GET /slack/search`、`GET /slack/conversations`、`GET /slack/history`、`POST /telegram/send` 的注册、响应 JSON、错误文案与状态码保持完全一致。

**Why this priority**: 纯结构重构；token 获取顺序、webhook 回退、未连接时的 401 与文案、Slack API 错误映射任一变化都会改变消息发送与搜索行为。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 已连接 Slack 且无 channel，**When** 发送消息，**Then** 使用 user token 调 `chat.postMessage` 并默认自己的 DM。
2. **Given** 旧式 incoming webhook 连接，**When** 发送消息，**Then** 回退到已存储的 webhook URL，token 与 URL 都不回显。
3. **Given** Telegram 未连接，**When** POST `/telegram/send`，**Then** 401 与 `"Telegram is not connected. Connect it from Settings."`。
4. **Given** search/conversations/history 请求，**When** 调用，**Then** 用 user token 透传 Slack Web API 并返回其 JSON。

### Edge Cases

- 单块迁移：668–1036（369 行，含尾空行）；块前 667 为空行，块后 1037 起为 Browser extension pairing 分区。
- 请求/查询类型（`SlackSendRequest`、`TelegramSendRequest`、`SlackSearchQuery`、`SlackConversationsQuery`、`SlackHistoryQuery`）留在父级共享类型区，子模块经 `use super::*` 使用。
- 可见性：仅父级生产 router 直接使用的五个 handler 提升为 `pub(super)`；`slack_user_token`、`slack_api_json` 仅块内使用，保持私有。
- 父级接线：`mod slack_telegram;`、`use slack_telegram::{slack_conversations, slack_history, slack_search, slack_send, telegram_send};` 与尾随空行。
- 父 3980 → 3614 行；子 374 行（header 4 + `use super::*;` 2 + 368）。
- `StatusCode`、`Json`、`Query`、`State`、`json!`、`Value`、`build_default_client`、`oauth_store`、`telegram` 经 `use super::*` 可用。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 668–1036（369 行）原文迁入新建私有 `connections_api/slack_telegram.rs`。
- **FR002**: 仅按上述清单调整可见性；`slack_user_token`、`slack_api_json` 与共享类型保持原可见性，零路径改写。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册、token 获取顺序、webhook 回退、默认 DM、错误文案或状态码。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 3614 行、子 374 行、块 369 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与既有私有子模块并列。
- 99 项中 `tests::telegram_send_route_requires_a_server_side_connection` 经 router 直接覆盖 Telegram 未连接路径；其余 Slack 行为无直接单测，由编译期类型检查与父子逐字节保证。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。