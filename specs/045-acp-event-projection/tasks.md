# Tasks: ACP 事件转换职责归位

**Input**: 本目录 spec、plan、research、contracts/event-projection.md 与 quickstart。
**Prerequisites**: 规格清单通过；实施前完成只读 analyze。
**代码基线**: `56442b1e57ca2fbcf46c7b8a371d0eac4cf14a63`

## Format & Evidence

恰好两个串行 Task，无并行标记，不重复 setup。任务完成后立即在 `feature/acp-event-projection` 单独 commit；禁止攒批、push、install、合并或删除 worktree。勾选不代替实际 eval，failed/blocked/not-run 保持真实状态。只更新本切片文件。

## Phase 1: User Story 1 - 固定消费者结果 (Priority: P1)

**Goal**: 在产品迁移前固定字段、缺失/null、文本、优先级、关联、进度、计划及错误结果；同时建立 US3 所需安全证据。
**Independent Test**: baseline 命令实际运行六个新增 characterization 与 17 个已审查内存测试，23/23 通过，产品实现仍等于基线。
**Dependencies**: 无；不再建立空 setup Task。

- [X] T001 [US1] 在 `crates/screenpipe-core/src/agents/acp/runtime.rs` 的既有 tests 中增加六个 `event_projection_characterization_*` 合成测试，覆盖 contracts/event-projection.md；创建 `specs/045-acp-event-projection/evidence/run-checks.py`，仅选择 plan 指定的 17 个既有内存测试，白名单环境、临时 HOME、离线禁网运行 baseline 并要求实际执行 23 项；保存 `evidence/baseline.log`、执行前其他 worktree 指针摘要、工具链与相关 diff 于 `acceptance.md`。产品实现、依赖和既有测试不变。FR-001/002/005/006/007、SC-001/003/004、US1/US3；通过后立即单独提交本目录规格规划及新增测试，不开始 T002 后补提交。

## Phase 2: User Story 2 - 转换职责归位 (Priority: P2)

**Goal**: 私有 Module 集中转换规则，原状态和副作用不动；完成 US1 的改后对照与 US3 的局部验收。
**Independent Test**: 同一 23 项改后测试通过；16 函数原文仅可见性改变；除 mod/use 与新增测试外 runtime 剩余原文等于固定基线；指针与依赖不变。
**Dependencies**: T001 实际通过且已单独 commit。

- [X] T002 [US2] 将 plan 指定的 16 个函数及其已有注释逐字移入 `crates/screenpipe-core/src/agents/acp/runtime/event_projection.rs`，13 个父消费项 `pub(super)`、`tool_content_item_text`/`meta_tool_name`/`tool_args_if_present` 私有；父 `runtime.rs` 仅增加私有 mod 和显式 use，调用点不变。运行 `evidence/run-checks.py after` 和 `verify`、同一 23 测试、固定基线原文/既有测试/其他 worktree 指针对照及差异检查，在 `acceptance.md` 与 `evidence/review.md` 记录 FR-001—007、SC-001—004 的实际结果、命令、版本和未执行项；不迁移能力注册、finish_tool 或任何状态/资源/权限职责，不变依赖或 C119 总体状态。完成 connected-code review、更新本 Task，立即单独 commit。

## Phase 3: User Story 3 - 安全可复现的局部验收 (Priority: P1)

US3 是两个交付任务共同的约束，不增建重复测试或独立空 Task。T001 提供基线、隔离条件和日志；T002 提供改后对照、原文检查、其他指针检查、限制与 review。只有两项都真实通过才认定 045 局部完成；C119 与全仓状态另行处理。

## Dependencies & Execution Order

`T001：新增断言 → 基线实际运行 → 记录 → commit` → `T002：原文迁移 → 改后同测 → 原文及隔离检查 → review/记录 → commit`。两项改同一 runtime 文件，无并行机会。最小交付是 T001 的行为基线；045 功能交付必须包括 T002。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001/002、SC-001、US1 | T001、T002 | 同源新增断言和既有测试，baseline/after logs |
| FR-003/004、SC-002、US2 | T002 | 16 函数与剩余产品原文、调用者差异检查，verify.log 与 review |
| FR-005/006、SC-003、US3 | T001、T002 | 合成输入、隔离命令、离线/依赖与禁副作用审查 |
| FR-007、SC-004、US3 | T001、T002 | acceptance 的精确命令/结果/限制；指针摘要；不关闭 C119 |

## Blocked & Remaining Work

2026-11-26：T001 在本 worktree 基线实际通过 23/23 后独立提交 `dce14f272cf9ff0ae477ad6a58204fb741a560ba`。T002 此后逐字迁移 16 函数，同一 23 项实际通过，Cargo/runner 均 0（`evidence/after.log`）；固定原文、既有与新增测试、依赖及 11 个 worktree 指针验证通过（`evidence/verify.log`），主线程 connected-code review 通过（`evidence/review.md`）。两项 Task 已完成；T002 随本记录独立提交，不合并。首次隔离、键序断言与原始补丁空白检查失败历史保留于 acceptance。`.specify/extensions.yml` 实际不存在，无 after_implement hook 需要执行。

App 实机、真实 ACP/模型、终端生命周期、pin 工具链及 C119 整体不在本切片验收范围，不以本次合成检查替代。runner 被既有 `*.py` 规则忽略，T001 提交仅显式纳入该文件，不修改 ignore。无合并、push、install 或 worktree 删除。
