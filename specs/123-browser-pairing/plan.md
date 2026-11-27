# Implementation Plan: Browser extension pairing 路由职责归位

**Branch**: `feature/refactor-123-browser-pairing` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 671–778 的 Browser extension pairing 路由原文（108 行）迁入新建私有 `connections_api/browser_pairing.rs`；父级在 slack_telegram 接线之后新增 6 行接线（`mod` + 4 个生产 handler 导入 + `#[cfg(test)]` 1 个 helper 导入 + 尾随空行），5 处可见性调整。runner 冻结父/子全文与 99 项名单。

## Technical Context

- **工具链**：Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **依赖**：无新增；`HeaderMap`、`SocketAddr`、`ConnectInfo`、`StatusCode`、`Json`、`Query`、`State`、`Value` 等经 `use super::*`。
- **目标**：父 3614 → 3511 行；新建 `connections_api/browser_pairing.rs` 113 行。
- **迁移块**：671–778，108 行。
- **隔离**：临时 HOME/TMPDIR/data，Seatbelt 禁外网；loopback mock 放行本地 bind/inbound 与 `localhost:*`；sccache 端口 4262。
- **不运行**：真实浏览器扩展、真实 API token、App/native、多平台、性能。

## Constitution Check

- 单一职责：浏览器扩展来源校验与配对路由是单一职责域。PASS。
- 最小改动：机械移动 + 接线 + 必要可见性，无新抽象。PASS。
- 测试基线：99 项全名与结果保持；5 项 browser pairing 测试直接覆盖状态与 guard。PASS。
- 可逆性：块合回与接线逆变换逐字节可还原。PASS。
- 证据纪律：冻结全文/哈希/独占日志/拒绝伪通过。PASS。

## Phase 1（T001）

selfcheck → rehearse → freeze → preflight-01 → before（均 99 passed）→ T001 commit（`git add -f` runner）。

## Phase 2（T002）

write → after（99 passed）→ verify → acceptance.md → T002 commit → `--no-ff` 合入 `Master-2` → 核对双父/tree/14 路径/WIP 9 → 移除 worktree、保留 branch → 写 `docs/refactoring/123-integration-2026-11-28.md`、queue/README/HANDOFF 登记。

## Complexity Tracking

无违规。R10 顶层四维不提升；不关闭 R10 或 039。