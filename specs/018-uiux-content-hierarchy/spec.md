---
description: "SDD 008 长内容层级与可读性"
---

# Feature Specification: 长内容层级与可读性

**Feature Branch**: `feature/uiux-interaction-states`
**Created**: 2026-11-20
**Status**: Complete
**Input**: 执行 SDD 008 的 T022–T025，改善聊天、活动、会议和设置中的长内容阅读层级。

## Baseline & Scope

- **代码基线**：`dafcaaed6`；包含 SDD 008 T017–T021 的实现、测试和验收记录。
- **覆盖模块**：`apps/screenpipe-app-tauri/components/chat/`、`standalone-chat.tsx`、`chat-sidebar.tsx`、`activity-ledger.tsx`、`rewind/`、`meeting-notes/`、`app/(main)/settings/page.tsx` 及本轮选定的设置分区。
- **目标**：标题、正文、技术标识、来源、错误和恢复入口在长中文、长英文、URL 和窄窗口中保持可读；减少重复说明，但保留用户继续操作所需的后果、权限、隐私和恢复信息。
- **非目标**：不改变 API、Provider、录制、查询、会议转录、设置值、路由、持久化或业务状态；不新增依赖；不把文字裁剪成无法恢复的状态。

## User Scenarios & Testing

### User Story 1 - 阅读聊天与来源（Priority: P1）

用户阅读长回复、长会话标题、来源和技术输出时，能区分正文与辅助信息，长单词和 URL 不会撑破消息区域，错误仍有原文和恢复入口。

### User Story 2 - 扫描活动与会议（Priority: P1）

用户扫描活动、转录和会议摘要时，时间、来源、隐私/权限提示和正文层级清楚；长标题、标签和转录可换行，空、错、暂停和运行状态不混淆。

### User Story 3 - 理解设置后果（Priority: P2）

用户在设置页能快速找到分组、当前值和影响说明；平台差异、权限、隐私、保存失败和恢复入口仍可理解。

## Functional Requirements

- **FR-001**：聊天标题、正文、来源和技术数据使用稳定的层级；长 URL、文件名、Provider 名称和代码值不得造成页面级横向溢出。
- **FR-002**：活动和会议的长文本按内容语义换行或在有明确完整值入口时截断；时间、来源、权限、隐私和状态标签保持可见。
- **FR-003**：设置分区使用统一的标题、说明和控件间距；重复标题不再重复表达同一信息，但后果、权限、平台差异和保存错误不得删除。
- **FR-004**：空、加载、失败、暂停和成功状态在视觉和文本上保持不同；错误信息不因排版而被隐藏，恢复入口仍可操作。
- **FR-005**：新增或修正的长内容行为由最窄组件测试覆盖，并在浏览器 mock 中检查亮暗主题、指定视口和横向溢出。

## Migration & Recovery Boundaries

- 无数据、配置或 API 迁移。
- 代码修改可按 Task commit 独立回退；不清理用户浏览器数据。
- 仅使用合成 fixture 和浏览器 mock；不运行真实 Provider、录制、会议音频或第三方服务。

## Acceptance Evidence

- 本目录 `acceptance.md` 记录每个 Task 的精确命令、测试数量、浏览器矩阵、截图和未运行边界。
- 测试结果必须区分组件合成数据、Chromium mock 与真实 App/服务行为。
