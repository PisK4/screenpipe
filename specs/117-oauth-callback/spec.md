# Feature Specification: OAuth callback 路由职责归位

**Feature Branch**: `feature/refactor-117-oauth-callback`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第四个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 OAuth callback 路由（`OAuthCallbackQuery`、`oauth_callback`、`oauth_callback_page` 与分区注释，1443–1594，152 行）原文迁入新建私有 `connections_api/oauth_callback.rs`

## User Scenarios & Testing

### User Story 1 - OAuth 回调成功/失败/过期合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到 OAuth 回调的查询类型、handler 与错误页，而“解析 provider 回调、唤醒等待中的 flow、成功/提供方错误/过期状态映射到 HTML 页面”集中在一个私有 Module；`GET /connections/oauth/callback` 的注册、状态码、页面文案与 `PENDING_OAUTH` 投递语义保持完全一致。

**Why this priority**: 纯结构重构；handler 可见性、`PENDING_OAUTH` 唤醒顺序、`OAuthCallbackResult::Success/ProviderError` 字段、超时/过期映射或 HTML 文案任一变化都会改变 OAuth 连接流程的行为，日志也不得包含 code/token/state。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 等待中的 state 与成功 code，**When** 回调到达，**Then** 从 `PENDING_OAUTH` 移除该 state 并投递 `Success { code, realm_id }`，返回成功页。
2. **Given** provider 返回 `error`，**When** 回调到达，**Then** 投递 `ProviderError` 并返回 400 失败页，未知/缺失 state 的日志分支不变。
3. **Given** 缺少 code 或 state，**When** 回调到达，**Then** 400 `Invalid callback` 与原文案不变。
4. **Given** router 在 `/:id` 之前注册 `/oauth/callback`，**When** 编译并运行测试，**Then** 路径与 handler 名字保持。

### Edge Cases

- 单块迁移：1443–1594（152 行，含三行分区注释与尾空行）；`OAuthCallbackQuery` 已是 `pub struct`，无需改可见性。
- 可见性：仅 `oauth_callback` → `pub(super) async fn`；`oauth_callback_page` 保持私有（仅块内调用）。
- 导入拆分：父级把 `OAuthCallbackResult`/`PENDING_OAUTH` 从生产 import 移到 `#[cfg(test)]`（tests 仍经 `use super::*` 使用），子模块自行 `use screenpipe_connect::oauth::{OAuthCallbackResult, PENDING_OAUTH};`，生产构建无 unused import。
- 父级接线：`mod oauth_callback;`、`use oauth_callback::oauth_callback;` 与 `#[cfg(test)] use oauth_callback::OAuthCallbackQuery;`，共 5 行（含尾随空行）。
- 父 5579 → 5432 行；子 158 行（header + `use super::*;` + oauth 导入 + 151 行正文 + 尾换行）。
- `Html`、`Query`、`StatusCode`、`json!`、`tracing` 等经 `use super::*` 可用，零路径改写。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 1443–1594（152 行）原文迁入新建私有 `connections_api/oauth_callback.rs`。
- **FR002**: `oauth_callback` 改 `pub(super)`；`oauth_callback_page` 保持私有；父级导入拆分保持 tests 可见且生产无 unused import。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册、状态码、页面文案、投递顺序或日志字段。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线/导入拆分并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 5432 行、子 158 行、块 152 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与 `instances.rs`、`ics_calendar.rs`、`imap.rs` 并列。
- 99 项中 loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`；外网拒绝，合成内容。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。
