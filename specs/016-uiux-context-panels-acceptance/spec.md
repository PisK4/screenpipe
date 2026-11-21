# Feature Specification: SDD 008 跨页面上下文面板验收

**Feature Branch**: `feature/uiux-panels-acceptance`
**Created**: 2026-11-20
**Status**: Complete
**Input**: 完成 SDD 008 中 F3–F6 上下文面板的统一组件回归与逐页浏览器 mock 验收（总任务 T015–T016）。

## Baseline & Scope

- **代码基线**：`7cce46262d8c50968446ffca3e4640a762dd7288`，包含截至 F6b 的 UI 切片和最新 `Master-2`。
- **覆盖页面**：Ask/聊天（F3）、活动/回看（F4）、会议（F5）、Pipes（F6a）、连接（F6b）。
- **覆盖入口和测试**：聊天 `ChatInspectorPanel`；活动 `ActivityLedger`；会议 `MeetingContextToggle`、`MeetingChatPanel`；自动化 `PipeDetailViewport`；连接 `ConnectionDetailViewport`；对应现有组件测试与 README 的 `dev:web` 浏览器 mock。
- **目标合同**：桌面显示/隐藏保留当前对象、详情内容和输入草稿；窄窗起始时详情关闭，可由当前页面入口打开；适用的浮层可由关闭按钮或 Escape 关闭并归还焦点。各页面继续遵循自身既有呈现模式，不强行统一成同一种 Dialog。
- **非目标**：不改变业务状态、接口、路由、存储、默认选择或权限行为；不重做页面样式；不以浏览器 mock 证明 Tauri/WebKit、原生窗口、OS 权限或真实服务行为。

## User Story - 保持跨页面面板行为可预期 (Priority: P1)

用户在聊天、活动、会议、Pipes 或连接页打开和收起当前上下文时，仍能继续处理原来的对话、记录、会议、任务或服务。

**Independent Test**：运行各页面实际组件测试；用同一浏览器 mock build、合成数据逐页检查常用与窄视口、键盘关闭、焦点归还及页面横向溢出。

## Requirements

- **FR-001**：五个页面的组件回归覆盖当前上下文的显示/隐藏与对象/草稿保留；在页面自己的布局合同允许时检查主栏可用空间随面板隐藏而增加，会议的浮动面板保持阅读列位置。
- **FR-002**：适用的窄窗入口初始呈关闭状态；用户可从页头或现有面板按钮打开。
- **FR-003**：窄窗关闭按钮、Escape 与焦点归还按各页面实际交互合同工作。
- **FR-004**：浏览器 mock 按 Ask、活动、会议、Pipes、连接五页记录 1440×900、1024×768、900×720 和 640×720 的改前/改后证据；检查亮暗主题、字体状态及页面级横向溢出。
- **FR-005**：已存在且仍符合本规格的测试和证据可复用，但必须在本切片当前代码上实际重跑并把路径、基线和限制记入 acceptance。

## Success Criteria

- **SC-001**：五页的相关组件测试均通过，测试数大于零；选择/内容保持、窄窗开合和焦点返回均有可追溯证据。
- **SC-002**：五页在指定四种视口至少完成合成场景的浏览器 mock 检查；页面与 body 没有意外横向溢出。
- **SC-003**：截图和验收记录明确区分 Chromium mock 与真实原生、服务授权和录制边界。

## Recovery Boundary

本切片原则上只增加测试与验收材料；回退时按独立任务提交撤销测试/证据，不改动业务状态或用户数据。
