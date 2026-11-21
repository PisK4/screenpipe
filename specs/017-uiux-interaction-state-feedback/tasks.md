---
description: "SDD 008 交互状态与无障碍反馈"
---

# Tasks: UI 交互状态与无障碍反馈

**Input**: `specs/017-uiux-interaction-state-feedback/` 的 spec、plan。
**Prerequisites**: `spec.md`、`plan.md`。
**代码基线**: `fdea6c365e624a888bd5081c64e7a7c60716a4f7`。

## Format & Evidence

- 每项完成后独立提交到当前 WorkTree；提交包含任务的实现、回归与实际 acceptance 记录。
- 任务勾选不替代 eval 证据；失败或未运行项如实保留。

## Phase 1: 范围与调用方

- [X] T001 核对减少动态效果、聊天/会议、活动、Pipes、连接的状态所有者、纯图标按钮与表单错误调用方；记录实际 fixture 和最窄测试入口于 plan/acceptance，对应 FR-001–006。

## Phase 2: User Story 1 - 清楚看懂操作和运行状态 (Priority: P1)

**Goal**: 状态能被看见、读出和键盘操作，且业务动作不变。
**Independent Test**: 受影响组件 Vitest + typecheck + browser mock 主题/视口/键盘走查。
**Dependencies**: T001。

- [X] T002 在 `components/__tests__/{reduced-motion.test.ts,dialog-motion.test.tsx}` 补足 Dialog/等待在减少动态效果时仍能完成的具体回归，执行定向 Vitest 并记录结果，对应 FR-001、FR-005。
- [X] T003 在 `components/chat/` 与 `components/meeting-notes/` 仅对实际缺失项补充等待、停止、失败/恢复、草稿与关闭状态反馈及相应组件测试，对应 FR-002、FR-005。
- [X] T004 在 `components/activity-ledger.tsx`、`components/rewind/` 和 `components/settings/{pipes-section.tsx,connections-section.tsx}` 仅对实际缺失项补足选择、禁用、执行、失败与空数据反馈及回归，对应 FR-003、FR-005。
- [X] T005 为本轮实际触及的纯图标控件和表单错误补准确 accessible name、`aria-expanded`/`aria-controls` 或 `aria-describedby`；增加键盘顺序/控件关联测试，对应 FR-004–005。
- [X] T006 在应用目录运行本轮相关 Vitest、`bun run typecheck` 与 browser mock 页面验收；记录亮暗主题、1440×900/1024×768/900×720/640×720、字体、几何、截图和 not-run 平台，对应 FR-001–006、SC-001–004。

## Phase 3: 收尾

- [X] T007 核对 spec、plan、tasks 与代码一致，检查没有 API、依赖、持久化或业务副作用变化，并提交最终验收记录，对应 SC-004。

## Dependencies & Execution Order

```text
T001 → T002 → T003 → T004 → T005 → T006 → T007
```

T003、T004 可能改相同页面测试夹具，顺序执行；T005 仅审计并补本轮实际发现的无障碍缺口。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T002 | T002、T006 → acceptance.md |
| FR-002 | T003 | T003、T006 → acceptance.md |
| FR-003 | T004 | T004、T006 → acceptance.md |
| FR-004 | T005 | T005、T006 → acceptance.md |
| FR-005–006 | T002–T006 | T006 → acceptance.md |

## Blocked & Remaining Work

没有未完成的实现任务。Tauri/WebKit、VoiceOver、真实 Provider、录制与第三方服务验收因本切片只改前端反馈且使用合成数据，均记录为 `not-run`。
