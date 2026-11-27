# Acceptance: 119 native Calendar 路由职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+native-calendar`，分支 `feature/refactor-119-native-calendar`，基线 `a2297f43c25f902237e8a238c7bd6bd10dfc97ce`。
- **T001**：`2a82df01f`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5404 → 5210 行；blob `5ad3dd666050015adf479885a50dc128817712a7`；SHA-256 `e956330b2a19cd52f8de575951bcf6a304f00bb77cce675b325b9310776ea6d4` |
| 子 `connections_api/native_calendar.rs` | 新建 205 行；blob `ff549ebc22dd884433d9b8b4df324580cb649276`；SHA-256 `8f3067c48f01b085cf1afac58b68708c6fee2496caf2df13bdaf1a0d8aa3bb49` |
| 迁移块 | 646–845，200 行 |
| 父级接线 | `mod native_calendar;`、`use native_calendar::CalendarEventsQuery;`（ICS 子模块经 `use super::*` 复用）、`use native_calendar::{calendar_events, calendar_status, is_native_calendar_available};`、`#[cfg(test)] use native_calendar::{native_calendar_error_response, NativeCalendarError};`（含尾随空行，共 6 行） |
| 可见性 | `CalendarEventsQuery`/`NativeCalendarError` → `pub(super)`；`native_calendar_error_response` → `pub(super) fn`；两个 handler → `pub(super) async fn`；三段 `is_native_calendar_available` → `pub(super) fn`；`get_native_calendar_events` 保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1560 文件、保护 1648 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

直接覆盖本块 6 项：`calendar_error_response_tests` 的 `native_auth_required_is_401_with_reason`、`native_internal_error_stays_500`、`native_store_unavailable_is_200_not_connected`、`native_unsupported_platform_is_200_not_connected` 与同模块另两项映射测试。

**冻结前演练**：rehearse 首轮报 `E0425: cannot find type CalendarEventsQuery`（`ics_calendar.rs:57` 经 `use super::*` 使用该类型）。父级补 `use native_calendar::CalendarEventsQuery;`，接线 5→6 行、`PARENT_LINES` 5209→5210 后通过；冻结后无勘误。

## 未运行

- 真实 EventKit/WinRT 日历、`/calendar/*` HTTP、多平台与性能。
- 测试为合成内容，loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
