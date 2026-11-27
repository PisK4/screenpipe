# Feature Specification: ICS 日历路由职责归位

**Feature Branch**: `feature/refactor-115-ics-calendar`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R10 第二个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 ICS 日历路由（`ics_feed_summaries`、`ics_calendar_status`、`ics_calendar_events` 与分区注释，859–943，85 行）原文迁入新建私有 `connections_api/ics_calendar.rs`

## User Scenarios & Testing

### User Story 1 - 订阅 ICS 日历的状态与事件合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到 ICS 日历的三个函数，而“读取本地订阅设置、过滤启用 feed、汇总 feed 元数据、按时间窗抓取事件”集中在一个私有 Module；`GET /connections/ics-calendar/status` 与 `GET /connections/ics-calendar/events` 的注册、响应形状、默认时间窗与错误语义保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；handler 可见性、feed 摘要字段（且不得泄露 URL）、`hours_back`/`hours_ahead` 默认值或错误形状任一变化都会改变 ICS API 的行为。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 本地存有启用的 ICS feed，**When** `GET /connections/ics-calendar/status`，**Then** `connected`/`feedCount`/`enabledFeedCount`/`feeds` 形状不变，`feeds` 只含 `name` 与 `enabled`，不含 URL。
2. **Given** 启用 feed 中有未来 24 小时事件，**When** `GET /connections/ics-calendar/events?hours_back=0&hours_ahead=72`，**Then** 事件被返回；默认 `hours_ahead=8` 时同事件不被返回。
3. **Given** 读取订阅设置失败，**When** 调用 status 或 events，**Then** 500 与 `{"error": ...}`（status 另含 `connected: false`）不变。
4. **Given** router 在 `/:id` 之前注册 ICS 路由，**When** 编译并运行 `connections_api` 测试，**Then** 路径优先级与 handler 名字保持。

### Edge Cases

- 单块迁移：859–943（85 行，含三行分区注释与尾空行）；块前 858 空行、块后 944 Google Calendar 分区注释保持。
- 三处可见性调整：`ics_feed_summaries` → `pub(super) fn`，两个 handler → `pub(super) async fn`。
- 父级接线：`mod ics_calendar;`、`use ics_calendar::{ics_calendar_events, ics_calendar_status};` 与 `#[cfg(test)] use ics_calendar::ics_feed_summaries;`，共 5 行（含接线后的空行）。
- 测试 `ics_feed_summaries_never_include_urls` 直接按名字调用 `ics_feed_summaries`；父级 `#[cfg(test)] use` 让 tests 经 `use super::*` 继续可见，且生产构建无 unused import。
- 父 5759 → 5679 行；子 90 行（header + `use super::*;` + 84 行正文 + 尾换行）。
- 依赖 `CalendarEventsQuery`、`ConnectionsState`、`build_default_client` 与 `json!` 均由父级经 `use super::*` 提供，零路径改写。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 859–943（85 行）原文迁入新建私有 `connections_api/ics_calendar.rs`。
- **FR002**: `ics_feed_summaries` 与两个 handler 改 `pub(super)`；父级接线保持 router 名字解析与 tests 可见性。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册顺序、响应 JSON 字段、默认时间窗或错误文案。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 5679 行、子 90 行、块 85 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项声明均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与 114 的 `instances.rs` 并列于 `connections_api/`。
- 99 项中 8 项 loopback mock 测试（含 ICS feed）在 Seatbelt 下仅放行本地 bind/inbound 与 `localhost:*` outbound；外网仍拒绝，测试为合成内容。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 完整候选或 039。
