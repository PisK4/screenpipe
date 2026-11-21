---
description: "SDD 008 F6a Pipes 任务详情面板任务"
---

# Tasks: SDD 008 F6a Pipes 任务详情面板

**基线**：`e4d8d7e5e3c77376e4307a2baef23bfffbfb10f4`。按用户要求，每完成一项在本 WorkTree 单独提交。

## Phase 1: 范围与基线

- [X] T001 固定 Pipes 切片规格、基线、调用方、fixture、非目标、验证方法和任务清单；确认没有实施前置阻塞，对应 FR-001–006、SC-001–004。

## Phase 2: 收起/展开行为

- [X] T002 在 `components/settings/__tests__/pipe-detail-viewport.test.tsx` 编写可访问开关、面板关联、保持子树、Escape 和焦点归还合同；记录先失败的基线结果，对应 FR-001–004、SC-001–003。
- [X] T003 在 `components/settings/pipe-detail-viewport.tsx` 实现宽屏收起/展开、窄窗临时浮层、关闭按钮与 Escape；将 `pipes-section.tsx` 的现有列表/详情接入，保持选择、深链、创建和请求语义，对应 FR-001–006、SC-001–003。
- [X] T004 执行定向测试、typecheck、diff 检查及指定视口的 mock 视觉验收；保存前后证据并写入 `acceptance.md`，对应 FR-001–006、SC-001–004。

## Phase 3: 收尾

- [X] T005 对照 spec/plan/tasks 和实现收敛缺口；检查所有调用方、副作用、依赖和数据边界，记录未跑的原生检查；更新 SDD 008 总任务 T013，关闭本切片规格，对应 FR-002–006、SC-002–004。

## Dependencies

```text
T001 → T002 → T003 → T004 → T005
```

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001、SC-001 | T002、T003 | T004 → `acceptance.md` |
| FR-002、FR-005、SC-002 | T002、T003 | T004 → `acceptance.md` |
| FR-003、FR-004、SC-003 | T003 | T004 → `acceptance.md` |
| FR-006、SC-004 | T003、T005 | T004、T005 → `acceptance.md` |

## Blocked & Remaining Work

- 所有切片任务已完成；原生 Tauri/WebKit、浅色主题和真实 Pipe 执行不属于已运行的验收，已在 `acceptance.md` 记为 `not-run`，不从浏览器 mock 推断。
