# Feature Specification: SDD 008 F5 会议上下文面板

**Feature Branch**: `feature/uiux-meetings`
**Created**: 2026-11-20
**Status**: Complete
**Input**: 完成 SDD 008 F5 中会议详情的可收起上下文交互；保留当前会议、纪要/转录位置及现有会议功能。

## Baseline & Scope

- **代码基线**：`3cd459dc8c3d370211230b84c5575ff888bf0946`，是 SDD 008 最新集成链的后续提交，已包含 F1–F4。
- **覆盖模块**：`components/meeting-notes/note-view.tsx`、`meeting-chat-panel.tsx`、`meeting-workspace.tsx` 及其组件测试。
- **调用链**：Home 的 `MeetingNotesSection` 唯一挂载 `NoteView`；`NoteView` 管理选中会议、活动标签、聊天状态和 `MeetingChatPanel`；聊天面板消费已有会议上下文与会话状态。
- **测试与夹具**：`meeting-chat-panel.test.tsx`、`meeting-workspace.test.tsx`、`index.test.tsx`；浏览器 mock 的 `/home` 会议入口与虚构合成服务。
- **决定**：保留现有浮动右侧聊天面板和现有宽度行为；开关明确表达展开状态并关联面板；关闭后将焦点归还开关；Escape 可关闭；面板开合不改变当前会议、标签、纪要/转录滚动位置、聊天草稿或会话。
- **非目标**：不改变录音、转录/摘要生成、日历、分享、会议查询、权限、接口、存储格式、已有面板宽度偏好或原生窗口；不把聊天面板改成会推挤纪要的布局列。

## User Story 1 - 查看会议内容时按需打开上下文 (Priority: P1)

用户可以在查看同一场会议的纪要、转录或摘要时打开会议聊天；收起聊天后继续原来的阅读位置，再打开仍回到同一会议和现有对话。

**Independent Test**：用合成会议打开纪要/转录，记录主阅读区域滚动位置，打开并关闭上下文面板；核对会议、标签、滚动位置与草稿保持，并验证开关的可访问状态、Escape 和焦点归还。

### Acceptance Scenarios

1. **Given** 用户查看一场会议，**When** 打开会议上下文，**Then** 按钮报告展开状态且通过 `aria-controls` 关联已命名的面板。
2. **Given** 面板已打开，**When** 用户收起或按 Escape，**Then** 面板关闭、焦点回到开关，会议和阅读位置不变。
3. **Given** 用户重新打开面板，**When** 面板呈现，**Then** 原聊天草稿、已有会话内容和会议引用继续可用。
4. **Given** 窄窗口，**When** 用户打开/关闭上下文，**Then** 使用当前浮层行为，不产生页面整体横向溢出；主内容不因面板开合跳位。

## Requirements

- **FR-001**：会议聊天开关具有可访问名称、`aria-expanded` 和有效的 `aria-controls` 目标。
- **FR-002**：按钮关闭、面板关闭入口与 Escape 均可关闭面板；关闭后焦点返回触发按钮。
- **FR-003**：面板继续复用当前会议已有的聊天状态、来源与宽度边界；开合不丢草稿、对话、会议选择、标签或主阅读滚动位置。
- **FR-004**：维持面板浮动定位；打开/收起不改变纪要/转录布局宽度，不引发整体横向滚动，也不增加请求、设置或持久状态。
- **FR-005**：录音、转录、摘要、日历、分享、会议生命周期和原有会议导航行为不变。

## Success Criteria

- **SC-001**：开关展开状态与 `aria-controls` 可由组件测试确认，面板拥有匹配 ID 和可访问名称。
- **SC-002**：关闭按钮和 Escape 关闭后焦点回到开关；输入草稿和现有会话保留。
- **SC-003**：会议主阅读区域仍是独立滚动区域，面板仍浮动，不推挤内容；指定视口无页面级横向溢出。
- **SC-004**：定向 Vitest、typecheck、`git diff --check` 和浏览器 mock 截图写入 `acceptance.md`。

## Recovery & Safety

无数据或设置迁移。问题可通过回退本切片的三个组件文件及其测试恢复。不能触碰录制、会议记录、transcript IPC、权限或任何原生窗口逻辑。
