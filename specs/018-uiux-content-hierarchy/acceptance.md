# Acceptance: 长内容层级与可读性

## 状态

- 当前状态：Completed。
- 代码基线：`dafcaaed6`（切片起点）；SDD 008 T022–T025 的交付提交依次为 `525067d6c`、`c2e87540b`、`b5b8e2a50`、`175119893`。
- WorkTree：`feature/uiux-interaction-states`。

## T001

- 实现内容：聊天 Markdown 容器允许超长中文、英文标识和 URL 在消息列内断行；聊天侧栏、历史记录、分屏标题和来源标题保留完整 `title` 值；工具参数保留可见摘要，并通过 `title` 查看完整值。
- 保留项：会话切换、来源打开、Provider 错误、重试、草稿、流式输出和恢复入口未改动。
- 定向命令：`cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts components/chat/markdown-block.test.tsx components/chat/source-citation-footer.test.tsx components/__tests__/chat-sidebar-focus.test.tsx components/chat/standalone/message-content.streaming.test.tsx components/chat/standalone/message-content.answer-recovery.test.tsx components/chat/chat-inspector.test.tsx components/__tests__/standalone-chat-stop.test.ts`
- 结果：退出码 `0`；7 个测试文件、113 项测试通过。
- 代码版本：T022 实现、测试和对应任务记录提交 `525067d6c`；其父提交 `a691689628e7410654fcc140c2884b3a1392d800` 建立本切片规格。
- 未运行：浏览器 mock、`bun run typecheck`、真实 Tauri/WebKit、VoiceOver、Provider、录制、会议音频和第三方授权；这些检查留给 T004 或明确标记为 `not-run`。

## T002–T004

## T002

- 实现内容：活动详情、活动列表和活动预览允许标题、摘要及证据名称在窄容器中断行；保留标题完整值提示。回看时间线字幕和会议回放转录保留现有行数限制，同时允许长词断行，并为完整转录提供 `title`。会议列表、日历事件、会议聊天上下文和摘要模型选项为截断的标题、来源、时间、模型名称及说明提供完整值提示。
- 保留项：时间、来源、隐私、权限、空、错、暂停、加载和运行状态的来源与交互未改动；没有改 API、Provider、录制、查询、会议音频或持久化。
- 定向命令：`cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx components/rewind/timeline/subtitle-bar.test.tsx components/meeting-notes/past-meetings.test.tsx components/meeting-notes/coming-up.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/meeting-workspace.test.tsx components/meeting-notes/replay-strip.test.tsx`
- 结果：退出码 `0`；7 个测试文件、148 项测试通过。
- 代码版本：T023 实现、测试和对应任务记录提交 `c2e87540b`。
- 未运行：浏览器 mock、`bun run typecheck`、真实 Tauri/WebKit、VoiceOver、Provider、录制、会议音频和第三方授权；跨页浏览器检查留给 T004，其他边界保持 `not-run`。

## T003

- 实现内容：设置页当前分区名称提升为页面主标题；Display 分为“Theme & text”和“Windows & overlays”，Privacy 与 Permissions 的子组标题统一为可扫描的层级；Screen 与 Audio & meetings 内容页删除与设置页头重复的分区标题，保留 System、Power & battery 等实际子组。
- 保留项：设置说明、平台条件、权限动作、设置值、保存/重启流程、隐私说明和恢复入口均未改动。
- 定向命令：`cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts components/settings/__tests__/display-section.sidebar-layout.test.tsx components/settings/__tests__/permissions-section.test.tsx`
- 结果：退出码 `0`；2 个测试文件、11 项测试通过。显示分组顺序有组件断言；既有显示开关和 macOS 权限流程测试通过。
- WorkTree：`feature/uiux-interaction-states`；T024 实现、测试和对应任务记录提交 `b5b8e2a50`。
- 未运行：`bun run typecheck`、browser mock、真实 Tauri/WebKit、VoiceOver、真实权限授权、录制、会议音频和第三方授权；browser mock 与跨页长内容检查留给 T004，其余保持 `not-run`。

## T004

- 实现内容：对本切片实际改动的 Chat、Activity、Meetings 和 Settings 页面运行跨页浏览器 mock 检查；覆盖长中文、长英文、URL、字体加载、空状态、错误状态、亮暗主题和窄视口。每组检查确认页面没有横向滚动、字体已加载，文字层级和截断行为可用；错误状态保留后端错误原文和 Retry 恢复入口。
- 浏览器 mock：ready 场景服务为 `http://127.0.0.1:1451`；错误场景使用 `NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=backend-error`。共检查 32 组组合：Chat、Activity、Meetings、Settings × light/dark × `1440×900`、`1024×768`、`900×720`、`640×720`。每组确认 `document.body.scrollWidth === innerWidth`、`document.documentElement.scrollWidth === innerWidth`、字体状态为 `loaded`，且 `document.fonts.check("14px Inter") === true`。
- 状态结果：Activity 空状态显示 `Enable activities`；Meetings 空状态显示 `No upcoming meetings`；Meetings 错误状态显示 `Couldn't load meetings`、`Error: HTTP 503 — {"error":"mock backend unavailable"}` 和 `Retry`。窄视口的长标题按容器截断，未扩大页面滚动宽度，完整值仍由既有 `title` 等提示保留。
- 定向测试：在 `apps/screenpipe-app-tauri` 执行以下命令，退出码 `0`；16 个测试文件、272 项测试通过。

  ```bash
  bun x vitest run --config vitest.config.ts \
    components/chat/markdown-block.test.tsx \
    components/chat/source-citation-footer.test.tsx \
    components/__tests__/chat-sidebar-focus.test.tsx \
    components/chat/standalone/message-content.streaming.test.tsx \
    components/chat/standalone/message-content.answer-recovery.test.tsx \
    components/chat/chat-inspector.test.tsx \
    components/__tests__/standalone-chat-stop.test.ts \
    components/activity-ledger.test.tsx \
    components/rewind/timeline/subtitle-bar.test.tsx \
    components/meeting-notes/past-meetings.test.tsx \
    components/meeting-notes/coming-up.test.tsx \
    components/meeting-notes/meeting-chat-panel.test.tsx \
    components/meeting-notes/meeting-workspace.test.tsx \
    components/meeting-notes/replay-strip.test.tsx \
    components/settings/__tests__/display-section.sidebar-layout.test.tsx \
    components/settings/__tests__/permissions-section.test.tsx
  ```

- 类型检查：在 `apps/screenpipe-app-tauri` 执行 `bun run typecheck`，退出码 `0`。
- 视觉证据：

  - `evidence/before-chat-light-1440x900.png`
  - `evidence/after-chat-light-1440x900.png`
  - `evidence/after-activity-dark-900x720.png`
  - `evidence/after-meetings-dark-640x720.png`
  - `evidence/after-settings-light-1024x768.png`

- 未运行：真实 Tauri/WebKit、原生权限授权、VoiceOver、真实 Provider、真实录制、会议音频和第三方授权。本次浏览器 mock 只证明页面层的合成状态、文字布局和回归结果，不能替代这些边界验收。

- T025 跨页验收、证据与总任务更新提交：`175119893`。
