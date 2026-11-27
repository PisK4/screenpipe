# Acceptance: 118 WhatsApp 路由职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+whatsapp-routes`，分支 `feature/refactor-118-whatsapp-routes`，基线 `2b33643bd07dfddafe7486fed7b8706db784e386`。
- **T001**：`ba2e174fd`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5434 → 5404 行；blob `c58a34c9ef6036c631756609c1876b558c5d0fd8`；SHA-256 `6e7d82b514a84fe958af23b41e4264e8f60c48ab6f0ff1e39c2b938d02b5da44` |
| 子 `connections_api/whatsapp.rs` | 新建 38 行；blob `40e99be4688e2571671231158a135d4edd4f3bfa`；SHA-256 `1612c60b08291186da75f1755d7c3da201019384766a371c9e0e8bc12c199875` |
| 迁移块 | 643–675，33 行 |
| 父级接线 | `mod whatsapp;`、`use whatsapp::{whatsapp_disconnect, whatsapp_pair, whatsapp_status};`（含尾随空行，共 3 行） |
| 可见性 | 三个 handler → `pub(super) async fn`；`WhatsAppPairRequest` 留在父级 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1559 文件、保护 1635 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

本块无直接测试；路由注册、handler 签名与网关调用由编译期检查，响应形状由 99 项同二进制回归兜底。

## 未运行

- 真实 WhatsApp 网关、QR 配对、`/whatsapp/*` HTTP、多平台与性能。
- 测试为合成内容，loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
