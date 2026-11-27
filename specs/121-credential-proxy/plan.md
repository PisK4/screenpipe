# Implementation Plan: Credential proxy 核心职责归位

**Branch**: `feature/refactor-121-credential-proxy` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 663–1334 的 Credential proxy 核心原文（672 行）迁入新建私有 `connections_api/credential_proxy.rs`；父级在 google_calendar 接线之后新增 5 行接线（`mod` + 生产 3 个 handler + `#[cfg(test)]` 一组测试符号 + 尾随空行），7 处可见性调整。runner 冻结父/子全文与 99 项名单。

## Technical Context

- **工具链**：Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **依赖**：无新增；`build_default_client`、`StatusCode`、`Json`、`State`、`Path`、`HeaderMap`、`url` 等经 `use super::*` 或全限定路径。
- **目标**：父 4647 → 3980 行；新建 `connections_api/credential_proxy.rs` 677 行。
- **迁移块**：663–1334，672 行。
- **隔离**：临时 HOME/TMPDIR/data，Seatbelt 禁外网；loopback mock 放行本地 bind/inbound 与 `localhost:*`；sccache 端口 4260。
- **不运行**：真实第三方 API、真实凭据、App/native、多平台、性能。

## Constitution Check

- 单一职责：凭据解析、URL 模板替换、实例查询拆分与通用代理是单一职责域。PASS。
- 最小改动：机械移动 + 接线 + 必要可见性，无新抽象。PASS。
- 测试基线：99 项全名与结果保持；resolve/代理用例直接覆盖。PASS。
- 可逆性：块合回与接线逆变换逐字节可还原。PASS。
- 证据纪律：冻结全文/哈希/独占日志/拒绝伪通过。PASS。

## Phase 1（T001）

selfcheck → rehearse → freeze → preflight-01 → before（均 99 passed）→ T001 commit（`git add -f` runner）。

## Phase 2（T002）

write → after（99 passed）→ verify → acceptance.md → T002 commit → `--no-ff` 合入 `Master-2` → 核对双父/tree/14 路径/WIP 9 → 移除 worktree、保留 branch → 写 `docs/refactoring/121-integration-2026-11-28.md`、queue/README/HANDOFF 登记。

## Complexity Tracking

无违规。R10 顶层四维不提升；不关闭 R10 或 039。
