---
description: "SDD 008 F6b Connections 详情工作区任务"
---

# Tasks: SDD 008 F6b Connections 详情工作区

**初始基线**：`a652a8a2bf0f70a9f9ed38b16d106d295a6fb838`。每项任务独立提交到当前 WorkTree；F6b 完成前已合入最新 `Master-2`（`62ea361b6`）。

## Phase 1: 范围与基线

- [X] T001 固定 F6b 的基线、调用方、连接深链/嵌入合同、非目标、任务与验收计划；确认测试和实现范围，对应 FR-001–007、SC-001–004。

## Phase 2: 面板行为

- [X] T002 在 `components/settings/__tests__/connection-detail-viewport.test.tsx` 定义可访问关系、子树状态保留、窄窗 Escape/焦点和选择变化行为；记录基线测试结果，对应 FR-001–004、SC-001。
- [X] T003 在连接设置页接入普通页面详情视口；保留深链服务/scope 选择及 `panelOnly` Dialog、关闭回调和既有授权/断开逻辑，对应 FR-002–007、SC-001–002。

## Phase 3: 验收与收尾

- [X] T004 运行定向连接/Workflows 回归、类型与 diff 检查；用浏览器 mock 检查四种视口、亮暗主题、键盘与状态保留，保存前后截图并记录 acceptance，对应 FR-001–007、SC-001–004。
- [X] T005 收敛实现与调用方，更新 SDD 008 总任务 T014，记录未运行的平台/授权检查和剩余风险，对应 FR-002–007、SC-002–004。

## Dependencies

```text
T001 → T002 → T003 → T004 → T005
```

## Requirement Coverage

| 要求 | 任务 | 验收证据 |
|---|---|---|
| FR-001 / SC-001 | T002–T003 | T004 component test |
| FR-002–004 / SC-001、SC-003 | T002–T004 | T004 component/browser evidence |
| FR-005–006 / SC-002 | T001、T003–T005 | T004 connection/Workflows regressions |
| FR-007 / SC-004 | T003–T005 | T004 typecheck/diff and dependency review |
