# Implementation Plan: IMAP 收件箱路由职责归位

**Branch**: `feature/refactor-116-imap-inbox` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 1438–1542 的 IMAP 路由原文（105 行）迁入新建私有 `connections_api/imap.rs`，父级加 5 行接线；两个查询类型、`query` 字段与三个 handler 共六处可见性调整为 `pub(super)`。runner 冻结父/子全文与 99 项名单。

## Technical Context

- **工具链**：Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **依赖**：无新增；`ConnectionsState`、`Map`、`Path` 等由父级 `use super::*` 提供。
- **目标**：父 5679 行 → 5577 行；新建 `connections_api/imap.rs` 110 行。
- **迁移块**：1438–1542，105 行。
- **隔离**：临时 HOME/TMPDIR/data，Seatbelt 禁外网；loopback mock 放行本地 bind/inbound 与 `localhost:*`；sccache 端口 4255。
- **不运行**：真实 IMAP/凭据/HTTP、App/native、多平台、性能。

## Constitution Check

- 单一职责：IMAP 协议端点独立成私有 Module。PASS。
- 最小改动：机械移动 + 3 行接线 + 3 处可见性，无新抽象。PASS。
- 测试基线：99 项全名与结果保持。PASS。
- 可逆性：块合回与可见性逆变换逐字节可还原。PASS。
- 证据纪律：冻结全文/哈希/独占日志/拒绝伪通过。PASS。

## Phase 1（T001）

selfcheck → freeze → preflight-01 → before（均 99 passed）→ T001 commit（`git add -f` runner）。

## Phase 2（T002）

write → after（99 passed）→ verify → acceptance.md → T002 commit → `--no-ff` 合入 `Master-2` → 核对双父/tree/14 路径/WIP 9 → 移除 worktree、保留 branch → 写 116 集成记录、queue/README/HANDOFF 登记。

## Complexity Tracking

无违规。R10 顶层四维不提升；不关闭 R10 或 039。
