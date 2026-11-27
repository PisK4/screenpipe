# Tasks: Browser registry handlers 职责归位

**Input**: `specs/126-browser-registry/` 的 spec、plan 与 investigation。
**代码基线**: `911478863fe791418d4141cbb17eb13b98f7b4f7`

## Phase 1: User Story 1 - 冻结基线 (Priority: P1)

**Goal**: 明确有界迁移和 99 项回归，产品仍为基线。
**Independent Test**: selfcheck、演练复原、冻结、preflight 与 before 均通过。

- [X] T001 [US1] 完成 `specs/126-browser-registry/` 的规格、计划、调查、quickstart/checklist 与只读一致性分析；创建 `scripts/checks.py`，断言迁移块 394 行、父 2952/子 401 行、12 处可见性、两处 include 路径及导入/接线可逆，router 与父测试不变；顺序运行 `selfcheck`、`rehearse`、一次 `freeze`、`before specs/126-browser-registry/evidence/preflight-01.log`、`before specs/126-browser-registry/evidence/before.log`，同一 lib 精确 99 passed / 0 failed / 0 ignored，固定/保护文件无漂移且产品已恢复基线；记录证据、勾选本 Task 并立即单独 commit（FR-001–006、SC-001–004）。

## Phase 2: User Story 1 - 机械迁移与局部验收 (Priority: P1)

**Dependencies**: T001 已单独提交，runner/manifest 冻结。
**Independent Test**: after 同 99 项与 verify 完整目标、哈希、可逆性、路径/空白审计通过。

- [X] T002 [US1] 只运行 `python3 -I specs/126-browser-registry/scripts/checks.py write` 从 manifest 机械生成 `crates/screenpipe-engine/src/connections_api.rs` 与新建 `crates/screenpipe-engine/src/connections_api/browser_registry.rs`；运行 `after specs/126-browser-registry/evidence/after.log`、`verify` 与路径/空白审计，把实际命令、版本、diff、哈希、结果及未运行项写入 `specs/126-browser-registry/evidence/acceptance.md`；确认父/子全文、394 行迁移与 12 可见性/2 路径/导入/接线可逆、脚本和父测试不动；勾选后立即单独 commit（FR-001–006、SC-001–004）。

## Dependencies & Execution Order

T001 → T002 严格串行，无 `[P]`。不可并发演练与基线检查；T002 产品子文件禁止手工撰写，只能从冻结 manifest 生成。每 Task 立即独立提交；不把文档分析或勾选当成本地验收。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证证据 |
|---|---|---|
| FR-001/002、SC-001/003 | T001 定合同；T002 机械迁移 | 全文、router/父测试、两产品路径断言 |
| FR-003/005、SC-001/003 | T001 冻结；T002 生成 | 脚本固定哈希、12 处可见性、2 处路径、导入与接线逆变换 |
| FR-004/006、SC-002 | T001 演练/preflight/before；T002 after | 99 全名/结果与隔离日志 |
| SC-004 | T001、T002 | investigation、manifest、三份日志、acceptance、两个独立提交 |

## Blocked & Remaining Work

本片 T001/T002 本地验收已通过，具体命令、版本与限制见 `evidence/acceptance.md`；T001 后另追加证据行尾格式修正提交，不改冻结合同。真实浏览器、JS DOM/lint、完整 registry HTTP 行为、App/native、多平台与性能未运行，不在本片已验证范围。局部通过不关闭 R10 或 SDD 039；合并后按已有授权清理 worktree、保留分支并独立登记总账。
