# R10 Google Calendar 路由局部调查

- **日期**：2026-11-28
- **基线**：`df202eeac`（本地 `Master-2`，119 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5210 行。
- **候选**：R10。本片处理 Google Calendar 路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 652–1225 | 分区注释（652–654）、`GoogleCalendarEventsQuery`（656–668）、`GoogleCalendarInstanceQuery`（670–673）、`GcalAuthError`（675–691）、`gcal_events_error_response`（693–713）、`gcal_token`（715–737）、`gcal_status`（739–795）、`gcal_events`（797–833）、`GoogleAccountSnapshot`（835–843）、`gcal_account_snapshots`（845–894）、`finish_gcal_snapshot`（896–915）、`gcal_fetch_all_calendars`（917–991）、`gcal_fetch_pages`（993–1003）、`gcal_fetch_items`（1005–1042）、`google_calendar_event_is_available`（1044–1052）、`google_calendar_event_json`（1054–1090）、`merge_gcal_events`（1092–1113）、`gcal_event_start_epoch`（1115–1133）、`google_calendar_event_is_reference_reminder`（1135–1146）、`google_calendar_meeting_url`（1148–1152）、`google_calendar_conference_url`（1154–1170）、`normalize_meeting_url`（1172–1198）、`extract_meeting_url`（1200–1204）、`gcal_disconnect`（1206–1224）与尾空行 | 取 token、列账户快照、分页拉取事件、合并去重、状态/断开 |

共 574 行。块后 1226 起为 Credential proxy 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/google_calendar.rs`，子模块 header + `use super::*;`：

父级在 119 的 `mod native_calendar;` 接线之后新增：

```
mod google_calendar;
use google_calendar::{gcal_disconnect, gcal_events, gcal_status};
#[cfg(test)]
use google_calendar::{
    finish_gcal_snapshot, gcal_account_snapshots, gcal_events_error_response,
    gcal_fetch_all_calendars, gcal_fetch_pages, google_calendar_event_is_available,
    google_calendar_event_is_reference_reminder, google_calendar_event_json,
    google_calendar_meeting_url, merge_gcal_events, GcalAuthError, GoogleAccountSnapshot,
    GoogleCalendarEventsQuery,
};
```

（含尾随空行，共 10 行。）

父级 `router` 中的注册行不变：

```
.route("/google-calendar/events", get(gcal_events))
.route("/google-calendar/status", get(gcal_status))
.route("/google-calendar/disconnect", delete(gcal_disconnect))
```

父文件 5210 → 4647 行；子 579 行。

## 可见性与路径

父级生产使用：`gcal_events`、`gcal_status`、`gcal_disconnect` → `pub(super) async fn`。

父级 tests 直接使用（`use super::*`）：
- `GcalAuthError`（结构体字面量）→ `pub(super) struct`，`message` 字段 → `pub(super)`。
- `gcal_events_error_response` → `pub(super) fn`。
- `GoogleAccountSnapshot`（`.instance`/`.events`/`.error`）→ `pub(super) struct`，三个字段 → `pub(super)`；`auth_required` 保持私有。
- `gcal_account_snapshots`、`finish_gcal_snapshot`、`gcal_fetch_all_calendars`、`gcal_fetch_pages` → `pub(super)`。
- `google_calendar_event_is_available`、`google_calendar_event_json`、`merge_gcal_events`、`google_calendar_event_is_reference_reminder`、`google_calendar_meeting_url` → `pub(super) fn`。
- `GoogleCalendarEventsQuery` 保持 `pub`（tests 构造、handler 签名）。

仅子模块内使用、保持私有：`GoogleCalendarInstanceQuery`（保持 `pub` 原样）、`gcal_token`、`gcal_fetch_items`、`gcal_event_start_epoch`、`google_calendar_conference_url`、`normalize_meeting_url`、`extract_meeting_url`。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 三个 handler 名字与路径 | 父级 `use google_calendar::{...}` |
| `oauth_store`（parent import） | token 获取/列举/删除/错误描述 | `use super::*` |
| `SecretStore`、`Arc`、`ConnectionsState` | 账户与状态 | `use super::*` |
| tests | 15 个符号直接调用/构造 | 父级 `#[cfg(test)] use` |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块的用例：`gcal_merge_tests` 4 项（共享邀请去重、无 id 排序、混合时区、不可解析排最后）、`calendar_error_response_tests` 2 项（gcal auth 401、非 auth 500）、`tests` 中 `google_calendar_*`、`reminder_google_*`、`finish_gcal_snapshot` 与 `gcal_fetch_pages`/`gcal_account_snapshots`/`gcal_fetch_all_calendars` 相关约 12 项。

## 环境注意

99 项中多项使用 wiremock loopback。Seatbelt 放行 local bind/inbound 与 `localhost:*` outbound，仍禁外网；测试为合成内容，不接真实 Google API。

## 结构判断

- Google Calendar 的 OAuth token 获取、账户快照、分页拉取、事件投影与合并是单一职责域；与 native Calendar、ICS、credential proxy 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字与 tests 导入。
- 不关闭 R10：剩余约 4647 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 Google OAuth/日历 API、`/google-calendar/*` HTTP、多平台与性能；测试为合成内容。
- 本片迁移 574 行，R10 顶层四维不提升。
