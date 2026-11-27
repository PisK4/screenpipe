# R10 native Calendar 路由局部调查

- **日期**：2026-11-28
- **基线**：`a2297f43c`（本地 `Master-2`，118 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5404 行。
- **候选**：R10。本片处理 native Calendar 路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 646–845 | 分区注释（646–648）、`CalendarEventsQuery`（650–654）、`NativeCalendarError`（656–678）、`native_calendar_error_response`（680–720）、`calendar_events`（722–737）、`calendar_status`（739–745）、三段 `get_native_calendar_events`（747–826）、三段 `is_native_calendar_available`（828–844）与尾空行 | 读取 EventKit/WinRT 日历；把不可用/未授权/内部错误映射为 200 not_connected / 401 / 500 |

共 200 行。块后 846 起为 Google Calendar 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/native_calendar.rs`，子模块 header + `use super::*;`：

父级在 118 的 `mod whatsapp;` 接线之后新增：

```
mod native_calendar;
use native_calendar::{calendar_events, calendar_status, is_native_calendar_available};
#[cfg(test)]
use native_calendar::{native_calendar_error_response, NativeCalendarError};
```

（含尾随空行，共 6 行；`CalendarEventsQuery` 由 ICS 子模块经 `use super::*` 复用，故父级保留导入。）

父级 `router` 中的注册行不变：

```
.route("/calendar/events", get(calendar_events))
.route("/calendar/status", get(calendar_status))
```

父文件 5404 → 5210 行；子 205 行。

## 可见性与路径

- `CalendarEventsQuery` → `pub(super) struct`（`pub(super) calendar_events` 签名不得引用私有类型）。
- `NativeCalendarError` → `pub(super) enum`；`native_calendar_error_response` → `pub(super) fn`（父级 `calendar_error_response_tests` 直接调用两者）。
- `calendar_events`、`calendar_status` → `pub(super) async fn`（父 router）。
- 三段 `is_native_calendar_available` → `pub(super) fn`（父级 `list_connections` 在 468 行调用）。
- 三段 `get_native_calendar_events` 保持私有（仅子模块内使用）。
- `StatusCode`、`Json`、`Query`、`json!`、`Value` 经 `use super::*` 可用；平台专属 `screenpipe_connect::calendar*` 导入留在各自 arm。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 两个 handler 名字与路径 | 父级 `use native_calendar::{calendar_events, calendar_status}` |
| `list_connections`（468 行） | `is_native_calendar_available` | 父级 `use native_calendar::is_native_calendar_available` |
| `calendar_error_response_tests` | `native_calendar_error_response`、`NativeCalendarError` | 父级 `#[cfg(test)] use` |
| macOS/Windows/Linux | `screenpipe_connect::calendar` 与 `calendar_windows` | arm 内 `use` 原样随块迁移 |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块 6 项：`native_auth_required_is_401_with_reason`、`native_internal_error_stays_500`、`native_store_unavailable_is_200_not_connected`、`native_unsupported_platform_is_200_not_connected` 与同模块另两项映射测试；其余作为同二进制回归基线。

## 环境注意

99 项中 8 项使用 loopback mock。Seatbelt 放行 local bind/inbound 与 `localhost:*` outbound，仍禁外网；测试为合成内容，不读真实日历。

## 结构判断

- 原生日历读取与错误映射是单一职责：把平台差异与权限状态归一为 HTTP 响应；与 ICS、Google Calendar、OAuth callback、proxy 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字、可用性探测与 tests 导入。
- 不关闭 R10：剩余约 5210 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 EventKit/WinRT 日历、`/calendar/*` HTTP、多平台与性能；测试为合成内容。
- 本片只迁移 200 行，R10 顶层四维不提升。
