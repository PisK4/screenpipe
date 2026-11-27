# Acceptance: 114 连接命名实例路由职责归位

- **日期**：2026-11-27
- **Worktree**：`.claude/worktrees/feature+connections-instances`，分支 `feature/refactor-114-connections-instances`，基线 `08a20825f62a814552900f9b5b45226ca8bf95cf`。
- **T001**：`f8b39bcc3b29b46acd6c050ad62eda3645f27f3a`（spec/plan/tasks/quickstart/checklist/investigation/runner/manifest/两份基线日志）。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5880 → 5759 行；blob `afc6edad51fa9518fad3f102c0934b1672291864`；SHA-256 `86f7a445332d1ef360610101c7c74c8c6a6ff2b7873e948a6db2564460c9699f` |
| 子 `connections_api/instances.rs` | 新建 129 行；blob `02f1237fc024db01862d3c283ffd97d12aa61a25`；SHA-256 `bf8b070ecd4957afbbf748746e5156357bb55d5509fbbd1848e5c639675707eb` |
| 迁移块 | 623–746，124 行（三行分区注释 + 三个 handler + 尾空行） |
| 父级接线 | `mod instances;` 与 `use instances::{connect_instance, disconnect_instance_route, list_instances};` 共 3 行 |
| 可见性 | 三个 handler 私有 → `pub(super) async fn` |
| diff | +3 / −124（未跟踪子文件由 manifest 全文冻结） |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项，迁移前后同一过滤器、同一名单：

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文与 manifest 逐字节相等；固定 1555 文件、保护 1583 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白检查父/子均无错误；`expected()` 可逆性断言通过（块拼回 == 基线、可见性逆变换 == 原文）。

## 未运行

- 真实 `GET/PUT/DELETE /connections/:id/instances` HTTP、真实 OAuth/连接管理器/凭据、App/native、多平台、性能与负载。
- 测试为合成内容，loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`，外网仍拒绝。
- R10 顶层 implementation/acceptance/integration 不提升；不关闭 R10 或 039。
