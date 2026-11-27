# Acceptance: 123 Browser extension pairing 路由职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+browser-pairing`，分支 `feature/refactor-123-browser-pairing`，基线 `4d63a1000`。
- **T001**：`7d741e417`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 3614 → 3511 行；blob `df078b7c0a767a90ac9c53b42f21b0df71fd4406`；SHA-256 `783a6bb9fc1f879b2a89886efa46cc9b5314c13b0ad75f2c71d8db676083b754` |
| 子 `connections_api/browser_pairing.rs` | 新建 113 行；blob `2d646815fbcc595efef927687291dc32a4d151ef`；SHA-256 `807890e2b9c1c40522512eaec8452e9e3c49a496e6e969ce1866afb007a2f645` |
| 迁移块 | 671–778，108 行 |
| 父级接线 | `mod browser_pairing;`、生产 4 handler 导入、`#[cfg(test)]` `browser_pair_client_allowed` 导入（含尾随空行，共 6 行） |
| 可见性 | 4 个 handler → `pub(super) async fn`；`browser_pair_client_allowed` → `pub(super) fn`；origin helpers 保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；全名不变 |

`verify` 通过：父/子全文逐字节；固定 1564 文件、保护 1700 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

直接覆盖本块：`browser_pairing_approval_returns_token`、`browser_pairing_denial_never_returns_token`、`browser_pairing_unknown_request_reads_as_expired`、`browser_pairing_replaces_stale_pending_request_for_same_extension`、`browser_pairing_requires_loopback_and_extension_origin`（5 项）。配对状态类型、TTL、token 发放、Origin/loopback 规则与错误文案均保留。

**冻结前演练**：rehearse 一次通过（99 passed / 0 ignored、`VERIFIED: after`）；冻结后无勘误。

## 未运行

- 真实浏览器扩展、真实 API token、`/browser/pair/*` HTTP、多平台与性能。
- 测试为合成状态与 loopback header/address，Seatbelt 仅放行本地 bind/inbound 与 `localhost:*` outbound。
- R10 顶层四维不提升；不关闭 R10 或 039。
