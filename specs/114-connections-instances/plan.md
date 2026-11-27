# Implementation Plan: 连接命名实例路由职责归位

**Branch**: `feature/refactor-114-connections-instances` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 623–746 的 Multi-instance 路由原文（124 行）迁入新建私有 `connections_api/instances.rs`，父级只加 3 行接线；三个 handler 私有 → `pub(super)`。用冻结式 runner 保证：父/子全文可机械复算、99 项 lib 测试全名与结果不变、其余保护文件哈希无漂移、全局可逆。

## Technical Context

- **语言/工具链**：Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **依赖**：无新增。共享 target 目录 `.claude/worktrees/feature+atomic-text-writer/target`，本机 ORT 缓存。
- **目标文件**：`crates/screenpipe-engine/src/connections_api.rs`（5880 行）→ 新建 `crates/screenpipe-engine/src/connections_api/instances.rs`。
- **迁移块**：623–746 共 124 行（分区注释 + `list_instances` + `connect_instance` + `disconnect_instance_route` + 尾空行）。
- **隔离**：临时 HOME/TMPDIR/data，Seatbelt 禁外网；99 项中 8 项 loopback mock 需本地 bind/inbound 与 `localhost:*` outbound。
- **不运行**：App/engine 运行时、真实 HTTP/凭据/录制、真实 OAuth/连接管理器、多平台、性能。

## Constitution Check

- 单一职责：Multi-instance 路由只做“OAuth + ConnectionManager 实例合并”与命名实例 CRUD，独立成私有 Module。PASS。
- 最小改动：不新增抽象/trait/wrapper，仅机械移动 + 3 行接线 + 3 处可见性。PASS。
- 测试基线：四个 `#[cfg(test)] mod` 99 项全名与结果逐一保持，测试文件零改动。PASS。
- 可逆性：撤销接线并合回块可逐字节还原基线；可见性逆变换可还原。PASS。
- 证据纪律：runner 冻结父/子全文、固定/保护文件哈希、独占日志、拒绝错名/0 tests/伪 passed/ignored。PASS。

## Project Structure

- `specs/114-connections-instances/`：spec/plan/tasks/quickstart/checklist/evidence/scripts。
- 产品改动仅两个路径：父 `connections_api.rs`、新生子 `connections_api/instances.rs`。

## Phase 1（T001）：冻结合同与基线

1. runner `specs/114-connections-instances/scripts/checks.py` 已写并演练通过（99 passed）。
2. `selfcheck` 通过后 `freeze` 一次写 manifest（父/子全文、固定/保护文件哈希、runner SHA）。
3. `before` 写 `preflight-01.log` 与 `before.log`，两者均 99 passed / 0 ignored。
4. 提交 T001（`git add -f` runner，因全局忽略 `*.py`）。

## Phase 2（T002）：机械迁移与验收

1. `write`：按 manifest 机械生成父/子新全文（父删块 + 3 行接线、子 header + `use super::*;` + 块 + 可见性调整）。
2. `after` 再跑同 99 项 → `verify` 逐字节断言父/子、固定/保护哈希、仅两产品路径变化、可逆性与空白检查。
3. 提交 T002；`--no-ff` 合入 `Master-2`，核对双父/tree/14 路径/主 checkout WIP 9 条，移除 worktree、保留 branch。
4. 写 `docs/refactoring/114-integration-2026-11-27.md`，queue R10 追加 slice 与行为线索，更新 README/HANDOFF，登记 commit。

## Complexity Tracking

无违规。R10 顶层四维不因局部切片提升；不关闭 R10 或 039。
