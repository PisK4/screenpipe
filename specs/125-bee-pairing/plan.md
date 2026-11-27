# Implementation Plan: Bee pairing handlers 职责归位

**Branch**: `feature/refactor-125-bee-pairing` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 1073–1218 的 Bee pairing server-side session state 与 start/poll handlers（146 行）原文迁入新建私有 `connections_api/bee_pairing.rs`；父级在 Browser bridge 接线后新增 3 行接线（`mod` + 两个生产 handler 导入 + 尾随空行），两个 handler 做必要的 `pub(super)` 可见性调整。runner 冻结父/子全文与 99 项测试名单；不改路由注册与其余职责。

## Technical Context

- **Toolchain**: Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **Dependencies**: 无新增；父级 `StdMutex`、`OnceLock`、`Instant`、`Duration`、`bee`、`build_default_client` 与 `ConnectionsState` 经 `use super::*` 可用。
- **Baseline**: `Master-2` 基线完整 SHA `7d2cfef11220abdbb7deaad2baa19fb54ffee29f`；父 3481 行。
- **Migration**: 1073–1218，146 行；父目标 3338 行；新建 `connections_api/bee_pairing.rs` 151 行。
- **Wiring**: 既有 Browser bridge 接线 3 行变为 6 行，新增私有 module 声明、两个生产 handler 导入与尾随空行。
- **Visibility**: `bee_pair_start`、`bee_pair_poll` 与 `BeePairPollBody` 改为 `pub(super)`，使父级 router 的 `post()` 可见 handler 的完整签名；内部 session 状态和辅助保持私有。
- **Test baseline**: 99 项 `connections_api::` 测试，0 ignored；本 slice 无 Bee pairing 直接测试。
- **Isolation**: stable 1.98、offline/locked、既有 target 与 ORT cache、临时 HOME/TMPDIR/data、显式环境变量；Seatbelt 禁外网，仅放行本地 sccache；保护真实 HOME 与 Keychains；sccache 端口 4264。
- **Not run**: 真实 Bee API、配对流程、凭据、App/native、多平台、性能或真实录制。

## Constitution Check

- 单一职责：Bee pairing session 与 start/poll handler 是单一职责域。PASS。
- 最小改动：机械迁移 + 父级接线 + 三处必要可见性，无新抽象；poll 请求体必须对父级可见才能注册 handler。PASS。
- 测试基线：99 项全名与结果保持；不虚构 Bee pairing 直接测试。PASS。
- 可逆性：块拼回、接线逆变换、可见性逆变换逐字节还原。PASS。
- 证据纪律：冻结父/子全文、固定/保护哈希、独占日志与严格测试名单。PASS。
- 隐私边界：文档、runner、提交信息不记录 ephemeral pairing secret 字段名；不接触真实凭据或服务。PASS。

## Phase 1（T001）

建立 spec 与独立 runner；`selfcheck` → `rehearse` → `freeze`（一次）→ `preflight-01` → 正式 `before`，每轮均核对 99 项精确测试名、99 passed / 0 failed / 0 ignored；通过后立即单独提交 T001。

## Phase 2（T002）

仅由 manifest 的 `write` 机械生成父/子源码 → `after`（99 项全通过）→ `verify` 与审计 → 写 acceptance；通过后立即单独提交 T002。随后按既有授权以 `--no-ff` 合入 `Master-2`，核对双父/tree/14 路径/产品 blobs/主 checkout 9 条 WIP，移除 worktree、保留分支；再单独登记 integration、queue、README 与 HANDOFF。R10 与 SDD 039 顶层状态不提升。

## Complexity Tracking

无违规。本切片没有 Bee pairing 直接测试，结构保持只由编译期类型检查与同一 lib 的 99 项回归证明；不声称 Bee pairing runtime 行为已验证，不关闭 R10 或 SDD 039。
