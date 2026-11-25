# Tasks: 共享工作流 UI 职责整理

**Input**: 本目录 spec、plan、research、contracts/ui-compatibility、quickstart。
**Prerequisites**: 一致性 analyze 无阻塞发现后实施；每项完成立即独立本地 commit。
**代码基线**: `e7203685b6f933116be7a5f9f825b653c775f163`

## Format & Evidence

任务勾选仅指本项交付，不能替代整片 acceptance。依赖准备、测试与相应证据并入所服务的 Task，不造 setup/文档占位 Task。failed/blocked/not-run 不勾完成；不 push/merge/安装或接触真实数据。

## Phase 1: 范围与前置条件

已确认两个独立 worktree；已读取当前完整目标源码、调用方、现有测试与构建脚本；隔离依赖已准备，11文件113条改动前回归 exit0。运行证据进入 acceptance，不视为本片已完成。clarify 无关键行为未知，跳过。无扩展 hooks，不改受管资产。

## Phase 2: User Story 1 - 原调用方式与外壳行为不变 (Priority: P1)

**Goal**: FR-001/002/003/005，旧导出兼容、唯一context/导航规则，shell职责局部化。
**Independent Test**: 新旧导出同一身份、shell内外breadcrumb差别、CommandPalette筛选/禁用/键盘/顺序、活动/嵌入事件gate与拖动条件，加已有宿主/加载回归。
**Dependencies**: 无未完成任务；先完成 analyze。

- [x] T001 [US1] 在 `packages/workflows-ui/src/app-shell.tsx` 移入 shell/CommandPalette 真实实现及唯一导航/context，更新 `packages/workflows-ui/src/workflows-app.tsx` import/直接重导出；在 `apps/screenpipe-app-tauri/components/workflows/workflow-shell-contract.test.tsx` 经旧 seam 进行行为characterization和实现身份检查；同步本worktree file:副本，执行plan shell组、loading回归与App typecheck，记录 `specs/040-workflow-ui-responsibilities/acceptance.md` 后立即提交；FR-001/002/003/005、SC-001/002/004。

## Phase 3: User Story 2 - 编辑与恢复不丢草稿 (Priority: P1)

**Goal**: FR-001/002/004/005，详情/Context职责局部化，状态owner、错误和挂载身份不变。
**Independent Test**: 详情skill/409、guide/反馈、loading DOM身份；Context隐藏/返回草稿、scope卸载取消/late fields隔离。
**Dependencies**: T002依赖T001的唯一shell context；T003依赖T002，三项均修改组合根，不并行。

- [x] T002 [US2] 在 `packages/workflows-ui/src/workflow-detail-view.tsx` 原样移入 readableSkillInstructions/WorkflowSkillDialog/WorkflowCorrection/WorkflowDetail，更新 `packages/workflows-ui/src/workflows-app.tsx` import/旧路径直接重导出；在 `apps/screenpipe-app-tauri/components/workflows/workflow-detail-contract.test.tsx` 补保存中禁止关闭、失败保留draft/legacy receipt及409回答合同；执行plan detail组与loading、旧导出/类型检查，记录 `specs/040-workflow-ui-responsibilities/acceptance.md` 后立即提交；FR-001/002/004/005、SC-001/002/004。
- [x] T003 [US2] 在 `packages/workflows-ui/src/profile-view.tsx` 原样移入 formatCurrency/EMPTY_PROFILE_KPI/ProfileView，仅内部export；`packages/workflows-ui/src/workflows-app.tsx` 原scope-keyed隐藏div和JSX位置不变；执行plan Context/controller组与类型检查，记录 `specs/040-workflow-ui-responsibilities/acceptance.md` 后立即提交；FR-002/004/005、SC-002/004。

## Phase 4: 收尾与交付

- [x] T004 在 `specs/040-workflow-ui-responsibilities/acceptance.md` 完整记录两宿主 file:源码一致性、全部本片回归、两宿主type/build、Web合成editor eval与Desktop Browser Mock交互、结构/接口/资源/循环依赖评审和advisor复核；精确SHA/命令/退出/结果/限制齐全且必需项通过后更新本目录状态并立即独立提交，随后独立更新 `feature/refactor-control:docs/refactoring/queue.json`；全部FR/SC。缺必需项保持blocked，不用历史通过替代。

## Dependencies & Execution Order

`analyze → T001 → T002 → T003 → T004`。首个可独立交付为T001，不代表本片或全仓目标完成。无适合并行源码Task；按顺序移动共享组合根。可并行示例：T001运行时，独立只读MCP/底层调查继续；T004 App与Web类型检查可并行，宿主build与dev不可争用同一.next缓存。未授权集成不执行。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR001/SC001旧导出/三caller | T001/T002 | identity + 两宿主类型/构建；T004 |
| FR002/SC004职责与Locality | T001–003 | 原函数体比较、单向依赖/删除测试；T004 |
| FR003 shell UI | T001 | shell/integrated/width/chat + 双宿主合成交互；T004 |
| FR004草稿/恢复 | T002/T003 | detail/guide/library/editor/409/context/loading；T004 |
| FR005异步/能力/预算 | T001–003 | controller原文比较+加载取消/scope/资源检查；T004 |
| FR006/SC002/003真实证据 | T001–004 | acceptance精确命令、版本、状态；T004 |

## Blocked & Remaining Work

T001–T004已完成；最终15文件139条、两宿主typecheck/build均exit0，双宿主专项合成交互已执行。此前旧Web editor eval在陈旧 `article/Open map` 定位器失败的历史保留在acceptance；042/F01已用同一版修复工具对e720基线和040实际产品各完整运行22项editor检查，全部通过，解除T004的必需验收缺口。本片本地合成验收passed，仍未集成。040自身 `test:editor` 仍指向旧脚本，042正式集成前不改动；未来UI变化需重跑042工具。B07不修；原生OS、真实数据/模型范围外且not-run，无集成授权。
