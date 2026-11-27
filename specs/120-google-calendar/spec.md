# Feature Specification: Google Calendar 路由职责归位

**Feature Branch**: `feature/refactor-120-google-calendar`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第七个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Google Calendar 路由（分区注释、查询类型、`GcalAuthError`、错误映射、token/status/events/disconnect handler、快照与分页/合并辅助，652–1225，574 行）原文迁入新建私有 `connections_api/google_calendar.rs`

## User Scenarios & Testing

### User Story 1 - Google Calendar 连接/事件/断开与合并合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到 Google Calendar 的查询类型、OAuth 错误类型、错误映射、四个 handler 与快照/分页/合并辅助，而"取 token、列账户、分页拉取日历事件、按 iCalUID+occurrence 去重、把 auth 失败映射为 401"集中在一个私有 Module；`GET /google-calendar/events`、`GET /google-calendar/status`、`DELETE /google-calendar/disconnect` 的注册、默认时间窗、账户并发（buffered 4）、`require_complete` 语义与响应 JSON 保持完全一致。

**Why this priority**: 纯结构重构；auth 判定、快照完成度、合并排序键、分页下一页 token、`reason: auth_required` 与 401/500 映射任一变化都会改变日历轮询与删除感知发布者的行为。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 无 token 或 token 损坏，**When** 读取事件，**Then** 401 `reason:"auth_required"`、`connected:false`；其它上游错误 500。
2. **Given** 多账户，**When** 读取事件，**Then** 每账户快照并发获取（buffered 4），健康账户不受失败账户影响；`require_complete` 为真时部分失败整体报错。
3. **Given** 多份共享邀请，**When** 合并，**Then** 按 iCalUID+occurrence 去重、保留重复日程的不同 occurrence、无 id 事件保留并按开始时间排序。
4. **Given** 断连请求，**When** 调用 disconnect，**Then** 删除对应实例 token 并返回 `{"success":true}`。

### Edge Cases

- 单块迁移：652–1225（574 行，含三行分区注释与尾空行）；块后 1226 起为 Credential proxy 分区。
- 可见性：仅对父级生产 router 与 tests 直接使用的符号提升为 `pub(super)`（`gcal_status`/`gcal_events`/`gcal_disconnect`、`GcalAuthError` 及其 `message` 字段、`gcal_events_error_response`、`GoogleAccountSnapshot` 的 `instance`/`events`/`error` 字段、`gcal_account_snapshots`、`finish_gcal_snapshot`、`gcal_fetch_all_calendars`、`gcal_fetch_pages`、`google_calendar_event_is_available`、`google_calendar_event_json`、`merge_gcal_events`、`google_calendar_event_is_reference_reminder`、`google_calendar_meeting_url`）；`GoogleCalendarEventsQuery`/`GoogleCalendarInstanceQuery` 保持 `pub`；其余辅助保持私有。
- 父级接线：`mod google_calendar;`、生产 `use google_calendar::{gcal_disconnect, gcal_events, gcal_status};`、`#[cfg(test)] use google_calendar::{...};` 与尾随空行。
- 父 5210 → 4647 行；子 579 行（header 4 + `use super::*;` 2 + 573）。
- `StatusCode`、`Json`、`Query`、`State`、`json!`、`Value`、`Arc`、`SecretStore`、`oauth_store` 经 `use super::*` 可用。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 652–1225（574 行）原文迁入新建私有 `connections_api/google_calendar.rs`。
- **FR002**: 仅按上述清单调整可见性；测试未使用的辅助保持私有，零路径改写。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册、默认时间窗、并发度、分页、合并键、状态码或日志。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 4647 行、子 579 行、块 574 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与既有私有子模块并列。
- 99 项中 `gcal_merge_tests` 4 项与 `tests`/`calendar_error_response_tests` 的 gcal 用例直接覆盖本块。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。
