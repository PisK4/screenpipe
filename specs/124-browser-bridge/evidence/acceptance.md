# Acceptance: 124 Browser extension bridge wrappers 职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+browser-bridge`，分支 `feature/refactor-124-browser-bridge`，基线 `da0d9cf85`。
- **T001**：`7ca2abd7c`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 3511 → 3481 行；blob `438797c3cbfdd8062f6b519755580f7039b20101`；SHA-256 `995984906326f50e0eef8c753bde642de6bb21b80e25942098be48652f4de16c` |
| 子 `connections_api/browser_bridge.rs` | 新建 38 行；blob `6c1d4e0fac38301f215db6bc64b3d5cec8e217c5`；SHA-256 `cbc40f44aeeef2b284f37f6568a48ae8b23088cd71f19abd44dedaf078f8ec15` |
| 迁移块 | 676–708，33 行 |
| 父级接线 | `mod browser_bridge;`、生产 4 wrapper 导入与尾随空行，共 4 行 |
| 可见性 | `browser_ws`、`browser_eval`、`browser_cookies`、`browser_status` → `pub(super) async fn` |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；全名不变 |

`verify` 通过：父/子全文逐字节；固定 1565 文件、保护 1713 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

关联既有用例：`connections_api::tests::browser_eval_forwards_session_owner_header`。该测试验证 browser eval 相关请求的 session-owner header；四个 wrapper 无独立的 HTTP/真实 WebSocket 测试，结构保持由编译期类型检查和同一 lib 测试回归证明，不声称真实 bridge 行为已验收。

**冻结前演练**：rehearse 一次通过（99 passed / 0 ignored、`VERIFIED: after`）；冻结后无勘误。

## 未运行

- 真实浏览器扩展、WebSocket、cookies/status API、多平台与性能。
- 测试为合成内容，Seatbelt 仅放行本地 bind/inbound 与 `localhost:*` outbound。
- R10 顶层四维不提升；不关闭 R10 或 039。
