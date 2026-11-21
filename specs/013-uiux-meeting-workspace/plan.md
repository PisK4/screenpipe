# Implementation Plan: SDD 008 F5 会议上下文面板

**Branch**: `feature/uiux-meetings` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`3cd459dc8c3d370211230b84c5575ff888bf0946`

## Summary

沿用 NoteView 已有的会议聊天浮层，补齐开关的展开语义和关闭焦点归还，并让面板 Escape 直接关闭。面板仍绝对定位在阅读区域上方；纪要/转录滚动容器、聊天 hook 和草稿状态继续挂载在现有 NoteView 生命周期内。

## Files, callers and fixtures

| 路径 | 职责 | 本轮处理 |
|---|---|---|
| `components/meeting-notes/note-view.tsx` | Home 会议分支的会议选择、标签与聊天状态所有者 | 增加可测试的会议上下文开关、`aria-expanded`/关联 ID 和关闭后焦点恢复 |
| `components/meeting-notes/meeting-chat-panel.tsx` | 现有绝对定位面板及输入/会话呈现 | 添加稳定 panel ID，Escape 关闭 |
| `components/meeting-notes/meeting-workspace.tsx` | tabs 与当前活动按钮的组合布局 | 仅提供可复用、可测试的上下文开关 |
| `components/meeting-notes/meeting-workspace.test.tsx` | tabs/会议控件行为回归 | 覆盖开关可访问名称、展开状态及控制关系 |
| `components/meeting-notes/meeting-chat-panel.test.tsx` | 面板合同测试 | 覆盖 panel ID 和 Escape 关闭行为 |
| `components/meeting-notes/index.test.tsx` | 会议选择和返回行为 | 仅在集成验收需要时扩充，不改变数据夹具 |

**不修改**：Home 调用方、会议查询/记录格式、`useMeetingChat` 请求流程、转录/录音、日历、分享、宽度持久化、Tauri 及原生窗口。

## Validation

- `bun x vitest run --config vitest.config.ts components/meeting-notes/meeting-workspace.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/index.test.tsx`
- `bun run typecheck`
- `git diff --check`
- `bun run dev:web` 合成会议场景，1440×900、1024×768、900×720、640×720；亮/暗主题。Chromium mock 不作为 WebKit、录音或系统音频验收。

## Constraints

- 不改变会话或草稿状态所有权，不卸载 `NoteView`，不改变现有后台会议任务。
- 面板仍浮动，不切为会推挤主阅读区的列；保留已有聊天宽度偏好。
- 不加新依赖、API、路由或用户设置。
