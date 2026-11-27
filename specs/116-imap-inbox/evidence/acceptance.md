# Acceptance: 116 IMAP 收件箱路由职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+imap-inbox`，分支 `feature/refactor-116-imap-inbox`，基线 `dd2a0365030919edb736807938ce7df4ae98f562`。
- **T001**：`98923cdc2842282d57975c3d8b455fc6023716d2`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5679 → 5579 行；blob `bd3fcdf94abc8de7f408fb2c82c0555009b87757`；SHA-256 `cd1f9cce794d99fa0d53afb6070d7833d4240b3f07f9bed99b57800fefb7cf06` |
| 子 `connections_api/imap.rs` | 新建 110 行；blob `7ef1face0a2d9dabfe925c6964231f35abf185a2`；SHA-256 `c8dc88cc4f404e4d2f0d9d356876c484cf525f4132a2d0c7b6ca0bfb9f3ad4bf` |
| 迁移块 | 1438–1542，105 行 |
| 父级接线 | `mod imap;`、`use imap::{imap_mailboxes, imap_message, imap_messages};` 与 `#[cfg(test)] use imap::ImapMessagesQuery;` |
| 可见性 | 两个查询类型 → `pub(super) struct`；`query` 字段 → `pub(super)`；三个 handler → `pub(super) async fn`；`imap_creds` 保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1557 文件、保护 1609 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

## 未运行

- 真实 IMAP 连接/凭据、真实 `/imap/*` HTTP、App/native、多平台与性能。
- 测试为合成内容，loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
