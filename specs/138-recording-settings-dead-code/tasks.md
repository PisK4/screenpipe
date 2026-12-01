# Tasks: 录制设置封闭死代码清理

**Input**: 本目录 spec.md、plan.md。
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`

## Phase 1: 范围与前置条件

- [x] T001 核对 `apps/screenpipe-app-tauri/components/settings/recording-settings.tsx` 的基线与引用，完成本目录 spec.md、plan.md、checklists/requirements.md、analysis.md、acceptance.md；安装锁定依赖，记录 3 文件回归和 typecheck 基线。对应全部 FR/SC 的前置条件。

## Phase 2: User Story 1 - 录制设置行为不变 (P1)

**Goal**: 删除封闭死链，不改活动逻辑。
**Independent Test**: 精确全文变换相等，相关测试与 typecheck 前后通过。

- [x] T002 [US1] 仅在 `apps/screenpipe-app-tauri/components/settings/recording-settings.tsx` 删除三个选项 helper、两个专属附属 helper、AppWindowMac import、loadUser 解构、闲置 state 与空 effect；精确比对保持其他内容，记录本目录 acceptance.md。对应 FR-001–004、SC-001。

## Phase 3: 收尾与交付

- [x] T003 按 plan.md 在 `apps/screenpipe-app-tauri` 执行相同 3 文件回归与 `bun run typecheck`，核对差异白名单和 `git diff --check`，更新本目录 spec.md、plan.md、tasks.md、acceptance.md 最终状态。对应 FR-003/004、SC-002。

## Dependencies & Execution Order

T001 → T002 → T003，全部顺序执行；无 [P]，每任务独立本地提交。用户已授权完整实施，不重复请求阶段批准。不 push、不 merge、不修改公共账本。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T002 | T001 引用、T002 精确比对 |
| FR-002 | T002 | T002 精确比对 |
| FR-003 | T002 | T002 不变量、T003 回归 |
| FR-004 | T001/T002 | T002 差异、T003 类型与范围 |
| SC-001 | T002 | acceptance 静态证据 |
| SC-002 | T003 | acceptance 基线/改动后结果 |

## Blocked & Remaining Work

无已知阻塞；本切片任务完成，未推送、未合并。真实 App、设备、磁盘及全仓测试不在本轮验证范围，不算通过。
