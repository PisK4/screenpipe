# R10 ICS 日历路由局部调查

- **日期**：2026-11-27
- **基线**：`d982f707c`（本地 `Master-2`，114 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5759 行。
- **候选**：R10。本片处理 ICS 日历路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 859–943 | 分区注释（859–861）、`ics_feed_summaries`（863–877）、`ics_calendar_status`（879–903）、`ics_calendar_events`（906–942）与尾空行（943） | 读取本地 ICS 订阅设置；状态汇总与事件抓取 |

共 85 行。块前 858 为空行；块后 944 起为 Google Calendar 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/ics_calendar.rs`，子模块以标准 header + `use super::*;` 开头，正文为迁移块（三处可见性调整）。

父级在 114 的 `mod instances;` / `use instances::{...};` 之后新增：

```
mod ics_calendar;
use ics_calendar::{ics_calendar_events, ics_calendar_status};
#[cfg(test)]
use ics_calendar::ics_feed_summaries;
```

父级 `router` 中的注册行不变：

```
.route("/ics-calendar/events", get(ics_calendar_events))
.route("/ics-calendar/status", get(ics_calendar_status))
```

父文件 5759 → 5679 行；子 90 行。

## 可见性与路径

- `ics_feed_summaries` 私有 → `pub(super) fn`（父级 tests-only 导入）；两个 handler 私有 → `pub(super) async fn`（父 router）。
- `CalendarEventsQuery`（父 `pub struct`，664）、`ConnectionsState`（父 `pub struct`）、`StatusCode`/`Json`/`Query`/`State`、`json!`/`Value`、`build_default_client`（父级 use）经 `use super::*` 可用；`screenpipe_connect::ics_calendar` 为绝对路径；零路径改写。
- 父级 `#[cfg(test)] use ics_calendar::ics_feed_summaries;` 保持 `ics_feed_summaries_never_include_urls` 经 `use super::*` 按名字调用，生产构建不产生 unused import。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 两个 handler 名字与注册路径 | 父级 `use ics_calendar::{ics_calendar_events, ics_calendar_status}` |
| `connections_api::tests` | `ics_feed_summaries` 按名字调用 | 父级 `#[cfg(test)] use` |
| `screenpipe_connect::ics_calendar::{load_ics_calendar_settings_from_store, fetch_ics_calendar_events, IcsCalendarSettings}` | 设置读取与事件抓取 | 绝对路径 |
| `screenpipe_connect::connections::build_default_client` | events 的 HTTP client | 父级 use |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块：

- `connections_api::tests::ics_calendar_events_honors_hours_ahead_query`（经 router 与 loopback feed 验证默认/显式时间窗）；
- `connections_api::tests::ics_feed_summaries_never_include_urls`（直接调用 `ics_feed_summaries`，断言不泄 URL）；
- `connections_api::tests::connections_lists_ics_calendar_when_feed_enabled`（经 `/` 列表间接验证 ICS 状态）。

其余作为同二进制回归基线。

## 环境注意

99 项中 8 项使用 wiremock/本地 ICS feed（loopback HTTP）。Seatbelt 需放行 local bind/inbound 与 `localhost:*` outbound，仍禁全部外网；测试为合成内容，不接真实订阅。

## 结构判断

- ICS 日历是单一职责：从本地 store 读订阅设置，状态只投影 name/enabled，事件按时间窗抓取；与 native calendar、Google Calendar、IMAP 等分区无交叉。
- 迁入私有 sibling 文件提升 Locality；不新增公共导出，父级接线只保留 router 名字与 tests 名字。
- 不关闭 R10：剩余约 5679 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 `GET /connections/ics-calendar/*` HTTP、真实订阅源、App/native、多平台与性能；测试为合成内容。
- 本片只迁移 85 行，R10 顶层 implementation/acceptance/integration 不提升。
