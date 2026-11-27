# Implementation Plan: ICS 日历路由职责归位

**Branch**: `feature/refactor-115-ics-calendar` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

将 `connections_api.rs` 859–943 的 ICS 日历路由原文（85 行）迁入新建私有 `connections_api/ics_calendar.rs`，父级加 5 行接线；三处可见性调整为 `pub(super)`。runner 冻结父/子全文与 99 项测试名单，保证逐字节、可逆、无保护文件漂移。

## Technical Context

- **语言/工具链**：Rust stable 1.98；`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。
- **依赖**：无新增；`build_default_client`、`CalendarEventsQuery`、`ConnectionsState` 由父级 `use super::*` 提供。
- **目标文件**：`crates/screenpipe-engine/src/connections_api.rs`（5759 行）→ 新建 `crates/screenpipe-engine/src/connections_api/ics_calendar.rs`。
- **迁移块**：859–943 共 85 行。
- **隔离**：临时 HOME/TMPDIR/data，Seatbelt 禁外网；99 项中 8 项 loopback mock 放行本地 bind/inbound 与 `localhost:*` outbound。
- **不运行**：App/engine 运行时、真实 HTTP/订阅源、真实凭据、多平台、性能。

## Constitution Check

- 单一职责：ICS 设置读取、状态投影与事件抓取独立成私有 Module。PASS。
- 最小改动：不新增抽象/trait/wrapper，仅机械移动 + 5 行接线 + 3 处可见性。PASS。
- 测试基线：99 项全名与结果逐一保持，测试文件零改动。PASS。
- 可逆性：撤销接线并合回块可逐字节还原基线；可见性逆变换可还原。PASS。
- 证据纪律：runner 冻结父/子全文、固定/保护哈希、独占日志、拒绝错名/0 tests/伪 passed/ignored。PASS。

## Project Structure

- `specs/115-ics-calendar/`：spec/plan/tasks/quickstart/checklist/evidence/scripts。
- 产品改动仅两个路径：父 `connections_api.rs`、新生子 `connections_api/ics_calendar.rs`。

## Phase 1（T001）：冻结合同与基线

1. runner `specs/115-ics-calendar/scripts/checks.py` 由 114 派生并调整块/接线/可见性/端口 4254。
2. `selfcheck` 通过后 `freeze` 一次写 manifest。
3. `before` 写 `preflight-01.log` 与 `before.log`，均 99 passed / 0 ignored。
4. 提交 T001（`git add -f` runner）。

## Phase 2（T002）：机械迁移与验收

1. `write` 按 manifest 生成父/子新全文。
2. `after` 同 99 项 → `verify` 逐字节、哈希、可逆与空白检查。
3. 提交 T002；`--no-ff` 合入 `Master-2`，核对双父/tree/14 路径/WIP 9，移除 worktree、保留 branch。
4. 写 `docs/refactoring/115-integration-2026-11-27.md`，queue R10 追加 slice 与行为线索，更新 README/HANDOFF，登记 commit。

## Complexity Tracking

无违规。R10 顶层四维不因局部切片提升；不关闭 R10 或 039。
