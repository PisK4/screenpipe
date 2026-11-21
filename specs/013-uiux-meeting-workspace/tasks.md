---
description: "SDD 008 F5 会议上下文面板任务"
---

# Tasks: SDD 008 F5 会议上下文面板

**基线**：`3cd459dc8c3d370211230b84c5575ff888bf0946`。每项完成后在本 WorkTree 单独提交。

## Phase 1: Baseline and contract

- [X] T001 固定 F5 范围、调用链、测试/浏览器夹具、非目标和验收记录，对应 FR-001–005、SC-001–004。
- [X] T002 在 `meeting-workspace.test.tsx` 与 `meeting-chat-panel.test.tsx` 写出会议上下文开关与面板的展开语义、稳定控制 ID 和 Escape 关闭合同；先运行并记录基线结果，对应 FR-001–002、SC-001–002。

## Phase 2: Meeting context behavior

- [X] T003 在 `meeting-workspace.tsx`、`note-view.tsx`、`meeting-chat-panel.tsx` 接入显式展开语义、ID 关联、面板 Escape 关闭和关闭后焦点归还；保持浮动定位及主内容状态，对应 FR-001–005、SC-001–003。
- [X] T004 运行会议工作区、聊天面板和选择集成定向 Vitest、typecheck、diff 检查；修正测试发现的问题并记录实际结果，对应 FR-001–005、SC-001–004。

## Phase 3: Visual acceptance and handoff

- [X] T005 用 `dev:web` 合成会议夹具在 1440×900、1024×768、900×720、640×720 与亮/暗主题检查开合、滚动和溢出，保存同条件改前后证据并记录边界，对应 FR-002–004、SC-002–004。
- [X] T006 核对调用方、会议功能副作用及 diff 范围；更新本切片状态和 SDD 008 总清单 T012，对应 FR-003–005、SC-003–004。

## Dependencies

```text
T001 → T002 → T003 → T004 → T005 → T006
```

## Requirement Coverage

| 需求 | 任务 | 验收 |
|---|---|---|
| FR-001 | T002–T004 | 测试开关名称、展开状态、ID 关联 |
| FR-002 | T002–T005 | 关闭按钮/Escape 与焦点恢复 |
| FR-003 | T003–T005 | 会议、标签、草稿及阅读位置保留 |
| FR-004 | T003–T005 | 浮动布局和窄视口检查 |
| FR-005 | T004、T006 | 既有会议调用链与范围检查 |

## Blocked & Remaining Work

- F5 的 6 个任务均已完成。Tauri/WebKit 和真实录音等原生行为仍为 not-run，见 `acceptance.md`。
