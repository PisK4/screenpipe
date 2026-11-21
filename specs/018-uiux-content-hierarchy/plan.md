# Implementation Plan: 长内容层级与可读性

**Branch**: `feature/uiux-interaction-states` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`dafcaaed6`

## Summary

先检查现有长文样式和真实调用方，再只修复能在组件或浏览器中复现的阅读问题。聊天保持消息、来源和 Provider 错误的现有所有权；活动/会议保持时间线和状态来源；设置只整理文案层级与分组样式。

## Exact Callers and Fixtures

| Task | 主要调用方 | 最窄验证入口 |
|---|---|---|
| T022 | `chat-history-view.tsx`、`chat-sidebar.tsx`、`chat/standalone/chat-message-list.tsx`、`message-content.tsx`、`markdown-block.tsx`、`standalone-chat.tsx` | `chat-inspector.test.tsx`、`standalone-chat-stop.test.ts`、`chat/standalone/message-content*.test.tsx` |
| T023 | `activity-ledger.tsx`、`rewind/`、`meeting-notes/list-view.tsx`、`note-view.tsx`、`meeting-chat-panel.tsx` | `activity-ledger.test.tsx`、`meeting-workspace.test.tsx`、`meeting-chat-panel.test.tsx`、现有 rewind 测试 |
| T024 | `app/(main)/settings/page.tsx`、`display-section.tsx`、`privacy-section.tsx`、`permissions-section.tsx`、`recording-settings.tsx` | 对应 settings 组件测试与 settings 导航测试 |
| T025 | 本轮实际改动文件 | T022–T024 的定向测试、typecheck 和 browser mock |

## Compatibility and Non-goals

- 保留 Provider、来源、暂停、权限、隐私、录制和保存错误的真实状态源。
- 不增加布局偏好、API、依赖、遥测字段或数据迁移。
- 文本只在存在完整值、title 或可展开入口时截断；正文和错误使用可换行容器。

## Validation Plan

- Bun Vitest：按 Task 运行实际受影响测试，0 tests 视为无效。
- `bun run typecheck`：T025 运行。
- Browser mock：Chat、Activity、Meetings、Settings，light/dark，1440×900、1024×768、900×720、640×720；检查 `document` 和 `body` 横向宽度、字体加载、长中文/英文/URL、空/错状态。
- 原生 Tauri/WebKit、VoiceOver、真实 Provider、录制、会议音频和第三方授权：`not-run`。
