# Implementation Plan: SDD 008 跨页面上下文面板验收

**Branch**: `feature/uiux-panels-acceptance` | **Date**: 2026-11-20
**代码基线**：`7cce46262d8c50968446ffca3e4640a762dd7288`

## Summary

在 Ask、活动、会议、Pipes 和连接五个已完成页面上补齐 SDD 008 T015 的组件级交互回归，并按 T016 在当前代码上复跑已有的 Chromium mock 视觉走查。只在发现可复现的验收空缺时改动测试或相关最小前端行为；任何行为修复都须在本切片记录并加对应回归。

## Touch Points

- `components/chat/chat-inspector.test.tsx`
- `components/activity-ledger.test.tsx`
- `components/meeting-notes/meeting-workspace.test.tsx`
- `components/meeting-notes/meeting-chat-panel.test.tsx`
- `components/settings/__tests__/pipe-detail-viewport.test.tsx`
- `components/settings/__tests__/connection-detail-viewport.test.tsx`
- 仅在必要时触及对应面板组件；改前先检查状态所有权和调用方。
- `specs/008-uiux-design-system-refresh/tasks.md`：仅在 T015/T016 各自完成后勾选。
- 本切片 `acceptance.md` 与 `evidence/`：保存实际回归、截图、视口、主题、字体与限制。

## Validation

- 六个组件测试文件用 Vitest 定向执行，确保实际运行并记录匹配/通过数量。
- `bun run typecheck` 与 `git diff --check`。
- `bun run dev:web`，使用维护的浏览器 mock 页面与合成连接/Pipes/会议/活动/聊天数据；浏览器截图只证明 mock 页面呈现。
- 视口：1440×900、1024×768、900×720、640×720；检查 `document.fonts.status` 和 document/body `scrollWidth`。

真实 Tauri/WebKit、OS 授权、第三方服务和真实录制均不在这轮 mock 验收的证明范围内。
