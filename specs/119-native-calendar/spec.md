# Feature Specification: native Calendar 路由职责归位

**Feature Branch**: `feature/refactor-119-native-calendar`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第六个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 native Calendar 路由（分区注释、`CalendarEventsQuery`、`NativeCalendarError`、`native_calendar_error_response`、`calendar_events`、`calendar_status`、三平台 `get_native_calendar_events` 与三平台 `is_native_calendar_available`，646–845，200 行）原文迁入新建私有 `connections_api/native_calendar.rs`

## User Scenarios & Testing

### User Story 1 - 原生日历事件/状态与错误映射合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到原生日历的查询类型、错误枚举、错误映射、两个 handler 与六段平台实现，而"读取 EventKit/WinRT 日历、把不可用/未授权/内部错误映射为 200 not_connected / 401 / 500"集中在一个私有 Module；`GET /calendar/events`、`GET /calendar/status` 的注册、默认时间窗（back=1、ahead=8）、响应 JSON 与 `list_connections` 对可用性的探测保持完全一致。

**Why this priority**: 纯结构重构；错误映射的状态码、`reason` 字段、平台 cfg 分支、`spawn_blocking` 用法或默认时间窗任一变化都会改变 App 每 60 秒轮询的行为与日志。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 平台不支持原生日历，**When** 读取事件，**Then** 200 `{"data":[],"connected":false,"reason":"unsupported_platform"}`。
2. **Given** 存储不可用，**When** 读取事件，**Then** 200 `{"data":[],"connected":false,"reason":"store_unavailable","detail":...}`。
3. **Given** 权限被拒，**When** 读取事件，**Then** 401 `{"error":...,"reason":"auth_required","connected":false}`。
4. **Given** 内部错误或 join 失败，**When** 读取事件，**Then** 500 与 `{"error":...}`；status 返回 `{"available":bool,"platform":...}`。
5. **Given** `list_connections` 需要探测原生日历可用性，**When** 迁移后编译，**Then** 通过 `pub(super) is_native_calendar_available` 保持调用。

### Edge Cases

- 单块迁移：646–845（200 行，含三行分区注释与尾空行）；块后 846 起为 Google Calendar 分区。
- 可见性 7 处：`CalendarEventsQuery` → `pub(super) struct`（pub(super) handler 签名）；`NativeCalendarError` → `pub(super) enum`；`native_calendar_error_response` → `pub(super) fn`（tests 直接调用）；两个 handler → `pub(super) async fn`；三段 `is_native_calendar_available` → `pub(super) fn`（父级 `list_connections` 使用）。
- `get_native_calendar_events` 三段保持私有（仅子模块内使用）。
- 父级接线 6 行：`mod native_calendar;`、`use native_calendar::CalendarEventsQuery;`（ICS 子模块经 `use super::*` 复用）、`use native_calendar::{calendar_events, calendar_status, is_native_calendar_available};`、`#[cfg(test)] use native_calendar::{native_calendar_error_response, NativeCalendarError};` 与尾随空行。
- 父 5404 → 5210 行；子 205 行（header 4 + `use super::*;` 2 + 200）。
- `StatusCode`、`Json`、`Query`、`json!`、`Value` 经 `use super::*` 可用；平台专属 `screenpipe_connect::calendar*` 导入留在各自 arm 内。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 646–845（200 行）原文迁入新建私有 `connections_api/native_calendar.rs`。
- **FR002**: 按上述 7 处调整可见性；`get_native_calendar_events` 保持私有。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册、默认时间窗、状态码、`reason` 字段、平台 cfg 或日志。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 5210 行、子 205 行、块 200 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与 `instances.rs`、`ics_calendar.rs`、`imap.rs`、`oauth_callback.rs`、`whatsapp.rs` 并列。
- 99 项中 6 项 `calendar_error_response_tests` 直接覆盖本块的错误映射；loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。
