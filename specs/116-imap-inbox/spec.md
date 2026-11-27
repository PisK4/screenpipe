# Feature Specification: IMAP 收件箱路由职责归位

**Feature Branch**: `feature/refactor-116-imap-inbox`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R10 第三个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 IMAP 收件箱路由（两个查询类型、`imap_creds`、`imap_messages`、`imap_message`、`imap_mailboxes` 与分区注释，1438–1542，105 行）原文迁入新建私有 `connections_api/imap.rs`

## User Scenarios & Testing

### User Story 1 - IMAP 列表/单封/邮箱夹端点合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到 IMAP 的四个函数，而“凭据读取与未连接错误、列表默认 limit、单封取件、邮箱夹列表”集中在一个私有 Module；`GET /connections/imap/messages`、`/imap/messages/:uid`、`/imap/mailboxes` 的注册、响应形状与错误语义保持完全一致。

**Why this priority**: 纯结构重构；handler 可见性、limit clamp（1–100，默认 20）、未连接 401 的 `reason`/`connected` 字段或错误前缀（`{e:#}`）任一变化都会改变 IMAP API 的行为。凭据不得离开进程的边界也不能改变。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** IMAP 未连接，**When** 调用三个端点任一，**Then** 401、`reason: auth_required`、`connected: false` 与原文案不变。
2. **Given** 已连接且 `limit=5&query=...`，**When** `GET /connections/imap/messages`，**Then** `{"messages": [...]}` 形状与搜索查询透传不变。
3. **Given** 已连接，**When** `GET /connections/imap/messages/:uid?mailbox=...`，**Then** 单封消息或 500 `{"error": "{e:#}"}` 不变。
4. **Given** router 在 `/:id` 之前注册 IMAP 路由，**When** 编译并运行测试，**Then** 路径与 handler 名字保持。

### Edge Cases

- 单块迁移：1438–1542（105 行，含 5 行分区注释与尾空行）；块前空行与块后 OAuth callback 注释保持。
- 可见性调整：两个查询类型 → `pub(super) struct`（`pub(super)` handler 签名不得引用私有类型），`ImapMessagesQuery::query` 字段 → `pub(super)`（tests 读取），三个 handler → `pub(super) async fn`；`imap_creds` 保持私有。
- 父级接线：`mod imap;` 与 `use imap::{imap_mailboxes, imap_message, imap_messages};`，共 3 行（含尾随空行）。
- `Map`、`Path`、`Query`、`State`、`json!`/`Value`、`StatusCode` 与 `screenpipe_connect::connections::imap` 均经 `use super::*` 或绝对路径可用，零路径改写。
- 父 5679 → 5577 行；子 110 行。
- 测试 `imap_search_query_reaches_the_connector_with_control_bytes_intact` 经 router 直接覆盖仓库端点。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 1438–1542（105 行）原文迁入新建私有 `connections_api/imap.rs`。
- **FR002**: 两个查询类型、`query` 字段与三个 handler 改 `pub(super)`；`imap_creds` 保持私有；父级接线保持 router 名字解析与 tests 可见性。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册顺序、limit clamp、401 字段或错误文案。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 5577 行、子 110 行、块 105 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与 `instances.rs`、`ics_calendar.rs` 并列。
- 99 项中 loopback mock 仍在 Seatbelt 内仅放行本地 bind/inbound 与 `localhost:*`；外网拒绝，合成内容。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。
