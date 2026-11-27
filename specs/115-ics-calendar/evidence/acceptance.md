# Acceptance: 115 ICS 日历路由职责归位

- **日期**：2026-11-27
- **Worktree**：`.claude/worktrees/feature+ics-calendar`，分支 `feature/refactor-115-ics-calendar`，基线 `d982f707c1d921958b38e712753537fd3e157fed`。
- **T001**：`4009358f086de044f46707d4190a17fc34039053`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5759 → 5679 行；blob `950531f878386d3640385b3b20b918f3ea17fa0a`；SHA-256 `0d1b51d7d1f2f09c09ace1314f1623506115df90b1c9fcc8c6c9fea1ec4f64ae` |
| 子 `connections_api/ics_calendar.rs` | 新建 90 行；blob `59c940a0adddb4aecea8c8e4f520d5cf7de8b355`；SHA-256 `a2e988ddfc82a502891fcdfe5e0c1b03ad0633fe0942ec1c9858f694af4caa8c` |
| 迁移块 | 859–943，85 行（分区注释 + `ics_feed_summaries` + 两个 handler + 尾空行） |
| 父级接线 | `mod ics_calendar;`、`use ics_calendar::{ics_calendar_events, ics_calendar_status};` 与 `#[cfg(test)] use ics_calendar::ics_feed_summaries;` |
| 可见性 | `ics_feed_summaries` → `pub(super) fn`；两个 handler → `pub(super) async fn` |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1556 文件、保护 1596 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白检查干净；可逆性断言通过。

## 未运行

- 真实 `/connections/ics-calendar/*` HTTP、真实订阅源、App/native、多平台与性能。
- 测试为合成内容，loopback mock 仅放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
