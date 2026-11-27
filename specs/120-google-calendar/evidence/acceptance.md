# Acceptance: 120 Google Calendar 路由职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+google-calendar`，分支 `feature/refactor-120-google-calendar`，基线 `df202eeac`。
- **T001**：`ebf696c72`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5210 → 4647 行；blob `97d7f2244b5762db22b05f0e8de5e55053ac9d97`；SHA-256 `65a32b063ade6ee882677ec7354bb4d109550515e80f229b7201bfbd1498af83` |
| 子 `connections_api/google_calendar.rs` | 新建 579 行；blob `7f8e356ecabfe89b51d18adc12739939ed8cb07c`；SHA-256 `f2277ae76e383b1a539a214941ca514ad5b0c4280dbfa6594d71f2ba21ae420a` |
| 迁移块 | 652–1225，574 行 |
| 父级接线 | `mod google_calendar;`、生产 `use google_calendar::{gcal_disconnect, gcal_events, gcal_status};`、`#[cfg(test)] use google_calendar::{...15 个符号...};`（含尾随空行，共 11 行） |
| 可见性 | `GcalAuthError`+`message`、`GoogleAccountSnapshot`+三个字段 → `pub(super)`；13 个函数/两个 handler → `pub(super)`；`GoogleCalendarEventsQuery`/`GoogleCalendarInstanceQuery` 保持 `pub`；其余辅助保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1561 文件、保护 1661 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

直接覆盖本块：`gcal_merge_tests` 4 项（共享邀请去重、无 id 排序、混合时区、不可解析排最后）、`calendar_error_response_tests` 2 项（gcal auth 401、非 auth 500），以及 `tests` 中 `google_calendar_*`、`reminder_google_*`、`finish_gcal_snapshot`、`gcal_fetch_pages`、`gcal_account_snapshots`、`gcal_fetch_all_calendars` 相关用例。

**冻结前演练**：rehearse 一次通过（99 passed / 0 ignored、`VERIFIED: after`）；冻结后无勘误。

## 未运行

- 真实 Google OAuth/日历 API、`/google-calendar/*` HTTP、多平台与性能。
- 测试为合成内容，wiremock loopback 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
