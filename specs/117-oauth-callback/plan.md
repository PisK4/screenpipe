# Implementation Plan: OAuth callback 路由职责归位

**Branch**: `feature/refactor-117-oauth-callback` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 1443–1594 的 OAuth callback 路由原文（152 行）迁入新建私有 `connections_api/oauth_callback.rs`；父级加 5 行接线（含 `#[cfg(test)] use OAuthCallbackQuery`）并拆分 oauth 导入（生产保留 `oauth_store`，tests 保留另两个名字），`oauth_callback` 改 `pub(super)`。runner 冻结父/子全文与 99 项名单。

## Technical Context

- **工具链**：Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **依赖**：无新增；子模块自行导入 `OAuthCallbackResult`/`PENDING_OAUTH`，其余经 `use super::*`。
- **目标**：父 5579 → 5432 行；新建 `connections_api/oauth_callback.rs` 158 行。
- **迁移块**：1443–1594，152 行。
- **隔离**：临时 HOME/TMPDIR/data，Seatbelt 禁外网；loopback mock 放行本地 bind/inbound 与 `localhost:*`；sccache 端口 4256。
- **不运行**：真实 OAuth provider、App 等待 flow、App/native、多平台、性能。

## Constitution Check

- 单一职责：回调解析、投递与 HTML 状态页独立成私有 Module。PASS。
- 最小改动：机械移动 + 3 行接线 + 导入拆分 + 1 处可见性，无新抽象。PASS。
- 测试基线：99 项全名与结果保持，8 项直接覆盖。PASS。
- 可逆性：块合回、接线与导入拆分逆变换逐字节可还原。PASS。
- 证据纪律：冻结全文/哈希/独占日志/拒绝伪通过。PASS。

## Phase 1（T001）

selfcheck → freeze → preflight-01 → before（均 99 passed）→ T001 commit（`git add -f` runner）。

## Phase 2（T002）

write → after（99 passed）→ verify → acceptance.md → T002 commit → `--no-ff` 合入 `Master-2` → 核对双父/tree/14 路径/WIP 9 → 移除 worktree、保留 branch → 写 `docs/refactoring/117-integration-2026-11-28.md`、queue/README/HANDOFF 登记。

## Complexity Tracking

无违规。R10 顶层四维不提升；不关闭 R10 或 039。
