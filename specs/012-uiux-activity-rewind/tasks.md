---
description: "SDD 008 F4 活动与回看实施任务"
---

# Tasks: SDD 008 F4 活动与回看

**Input**: 本切片 `spec.md`、`plan.md` 与 SDD 008 工作区/活动合同。
**代码基线**: `3a7f3410f3e97691462db8b107eab3242e28e5d3`

## Format & Evidence

- 每个 Task 完成其实现/验证后，独立提交至 `feature/uiux-activity-rewind`。
- 修改范围限定在活动历史组件、组件回归、F4 SDD 与截图证据；保留主 checkout 其它工作。
- 浏览器 mock 使用 `dev:web` 合成数据，不能证明原生时间线/WebKit 行为。

## Phase 1: 范围和基线

- [X] T001 固定 F4 基线、调用方、fixture、非目标与独立验收边界，建立本切片 spec/plan/tasks/acceptance，对应 FR-001–004、SC-001–003。

## Phase 2: User Story 1 - 查看并收起所选活动详情 (Priority: P1)

**Goal**: 可查看和收起活动详情，同时保留选择、证据和动作。
**Independent Test**: 对现有合成活动条目做选择、隐藏、恢复和切换，验证内容及来源回调。
**Dependencies**: T001。

- [X] T002 在 `components/activity-ledger.test.tsx` 添加桌面条目选择与详情收起/恢复/切换测试，验证条目、摘要与证据保持一致，对应 FR-001–002、SC-001。
- [X] T003 在 `components/activity-ledger.tsx` 实现基于已有数据的桌面条目选择与可收起详情，保留查询、证据、Make skill/Chat 与时间线回跳，对应 FR-001–002、FR-004、SC-001、SC-003。
- [X] T004 在 `components/activity-ledger.tsx` 接入窄窗 Dialog、明确开关 ARIA、关闭按钮、Escape 与开关焦点归还，并扩充窄窗组件测试，对应 FR-003、SC-002。

## Phase 3: 验收与交付

- [X] T005 执行定向 Vitest、typecheck、差异检查及亮暗主题/四种指定视口浏览器 mock；保存同条件改前后截图并写入 `acceptance.md`，对应 FR-001–004、SC-001–003。
- [X] T006 核对实现不影响时间线/画布/原生子窗口、API/数据/权限/设置；按证据更新 SDD 008 总清单 T011 和本切片状态，对应 FR-004、SC-003。

## Dependencies & Execution Order

```text
T001 → T002 → T003 → T004 → T005 → T006
```

同一 `activity-ledger.tsx` 状态所有者任务顺序执行。T005 依赖全部 UI 变更；T006 在本地验收结果写入后完成。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001，SC-001 | T002–T003 | T005 → `acceptance.md` 选择和内容检查 |
| FR-002，SC-001 | T002–T003 | T005 → 隐藏/恢复后同项可见 |
| FR-003，SC-002 | T004–T005 | T005 → Escape/关闭/焦点及窄窗截图 |
| FR-004，SC-003 | T003–T006 | T006 → 调用方/时间线/副作用核对 |

## Blocked & Remaining Work

- F4 所有任务已完成。原生 Tauri/WebKit 与真实录制行为不属于此次 React 改动验收，已在 `acceptance.md` 标为 not-run。
