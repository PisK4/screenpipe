# Acceptance: 122 Slack/Telegram 发送与查询路由归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+slack-telegram`，分支 `feature/refactor-122-slack-telegram`，基线 `2bcc41deb`。
- **T001**：`75cfe10ea`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 3980 → 3614 行；blob `dd4088c837cee980f98e19b6e479912a046274c1`；SHA-256 `7353eaf32363de80d6dbe04137f3e05c63067a58497edfefe62fc10cc554701b` |
| 子 `connections_api/slack_telegram.rs` | 新建 374 行；blob `790cca17014ca44bb2bfe48a75b1d014e7a6619b`；SHA-256 `1fd65ad960cf8a7830b84609ccbfbf28ca6d83096612eb560270c2fc9640d9ce` |
| 迁移块 | 668–1036，369 行 |
| 父级接线 | `mod slack_telegram;`、`use slack_telegram::{slack_conversations, slack_history, slack_search, slack_send, telegram_send};`（含尾随空行，共 3 行） |
| 可见性 | `slack_send`、`telegram_send`、`slack_search`、`slack_conversations`、`slack_history` → `pub(super) async fn`；`slack_user_token`、`slack_api_json` 保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；全名不变 |

`verify` 通过：父/子全文逐字节；固定 1563 文件、保护 1687 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

直接覆盖本块：`tests::telegram_send_route_requires_a_server_side_connection`，经 router 断言 Telegram 未连接时返回 401 与固定错误文案。Slack 五个路由及 user token/error helper 没有直接单测，其行为等价由编译期类型检查、99 项同二进制回归、父/子全文与接线可逆性合同约束；不将 99 项通过表述为 Slack 真实 API 行为验收。

**冻结前演练**：rehearse 一次通过（99 passed / 0 ignored、`VERIFIED: after`）；冻结后无勘误。

## 未运行

- 真实 Slack/Telegram API、真实凭据、`/slack/*` 与 `/telegram/send` HTTP、多平台与性能。
- 测试为合成内容，loopback 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*` outbound。
- R10 顶层四维不提升；不关闭 R10 或 039。
