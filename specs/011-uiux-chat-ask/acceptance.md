<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: SDD 008 F3 聊天与 Ask

## 当前状态

- 状态：已完成；T001–T008 均已完成。
- WorkTree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/uiux-chat-ask`
- 分支：`feature/uiux-chat-ask`
- 实施起始基线：`8417f6ad94e47a4efcd469c9179b4d4acc2c7ce3`

## 检查记录

| 需求/场景 | 检查与精确命令 | 环境、代码 SHA 与 diff | 结果/退出状态 | 证据、限制和下一步 |
|---|---|---|---|---|
| FR-001–007：T001 范围建立 | 阅读 F1/F2 SDD、SDD 008 需求/合同/路线图、`standalone-chat.tsx`、`chat-inspector.tsx`、来源 Hook、浏览器侧栏及相关测试 | 基线 `8417f6ad94e47a4efcd469c9179b4d4acc2c7ce3`；仅 F3 文档 | passed（范围文档） | 已确认来源由消息聚合、Pipe 输出由既有执行来源取数；BrowserSidebar 另有持久化和原生 WebView 生命周期，故 F3 不改其状态所有者 |
| FR-001–002：T002 来源/产物回归 | `bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx lib/hooks/use-chat-inspector.test.ts components/chat/source-citation-footer.test.tsx` | jsdom 合成来源、工具产物与空态；只读 node_modules symlink | passed；3 个文件、13 项通过 | 覆盖 `/inspector` 空态、触发开合、关闭重开保留产物、输出/来源走现有文件预览回调。源码核对确认 `inspectorOpen` 不控制 ChatMainPane 的挂载，主聊天状态与流式停止链路仍由原有组件/hook 持有 |
| FR-001–002、FR-004：T003 桌面上下文栏 | `bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx lib/hooks/use-chat-inspector.test.ts components/chat/source-citation-footer.test.tsx`; `bun run typecheck`; `git diff --check` | F3 WorkTree；合成引用/产物/空态；修改 `chat-inspector.tsx`、`standalone-chat.tsx` 及合同测试 | passed；3 个文件、14 项通过；类型检查与 diff 检查退出 0 | 页头入口含可访问名称、`aria-expanded` 和 `aria-controls`；宽屏内容栏复用消息和 Pipe 产物来源；开合保留产物与引用，空态 `/inspector` 和文件预览回调继续有效。窄屏浮层及原生行为待 T004/最终验收 |
| FR-003–004、FR-006：T004 窄窗浮层和侧栏宽度预算 | `bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx lib/hooks/use-chat-inspector.test.ts components/chat/source-citation-footer.test.tsx`; `bun run typecheck`; `git diff --check` | F3 WorkTree；jsdom 合成引用/产物；面板在 1024px 以下切换 Radix Dialog；浏览器侧栏增加桌面面板预留宽度 | passed；3 个文件、16 项通过；类型检查与 diff 检查退出 0 | Escape/关闭按钮均关闭浮层并将焦点还给触发按钮；来源/产物仍由同一组件呈现。实际视口横向溢出走查和亮暗主题截图留待 T007；Chromium mock 不证明 WebKit/Tauri 原生窗口行为 |
| FR-005：T005 消息正文、工具、来源和状态层级 | 对照 `chat-main-pane.tsx`、`chat-message-list.tsx`、`message-content.tsx`、`markdown-block.tsx`、`source-citation-footer.tsx` 及现有消息状态/恢复测试 | 只读审阅基线：长文本行距、用户/助手消息表面差异、折叠工具详情、引用分层、显式错误和重试入口 | passed；确认当前结构已区分消息正文、技术详情、引用、运行/失败状态及恢复路径；无需增加视觉改动 | 保留原错误、权限请求、来源和重试行为。长文与主题的实际视觉验证留待 T007 |
| FR-002、FR-005：T006 输入、提交/停止、队列和焦点 | `bun x vitest run --config vitest.config.ts components/chat/standalone/composer-input-box.test.tsx components/chat/standalone/queued-prompts-list.test.tsx components/chat/standalone/composer-controls-row.test.tsx components/__tests__/standalone-chat-stop.test.ts` | jsdom 合成输入、队列消息、附件等待和停止状态；修改输入字体/默认名称与队列列表语义 | passed；4 个文件、19 项通过 | 输入文本改用正文无衬线字体，缺省可访问名称为 Message；队列可通过命名列表读取，Steer/Remove 动作仍使用原回调；现有停止和附件等待测试通过。草稿同步、附件流程和键盘快捷键实现未改 |
| FR-001–007：T007 最终定向回归 | `bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx lib/hooks/use-chat-inspector.test.ts components/chat/source-citation-footer.test.tsx components/chat/standalone/chat-main-pane.test.tsx components/chat/standalone/chat-message-list.test.tsx components/chat/standalone/composer-input-box.test.tsx components/chat/standalone/queued-prompts-list.test.tsx components/chat/standalone/composer-controls-row.test.tsx components/__tests__/standalone-chat-stop.test.ts`; `bun run typecheck`; `git diff --check` | F3 WorkTree；浏览器测试依赖使用现有只读 node_modules symlink | passed；9 个文件、60 项通过；类型检查与 diff 检查退出 0 | 额外修复窄窗 `/inspector` 空态入口：显式打开后关闭保留本会话临时切换按钮，结束会话时清空。无新增 API、持久化或查询。Vite 仅提示现有 CJS Node API 弃用 |
| FR-001–007：T007 浏览器 mock 与几何 | `bun run dev:web`（默认 1420 端口被其他 WorkTree 占用；同一 `next dev` mock 命令改在 1427 端口运行）；Ego Browser 检查 `/home?mockProvider=valid-local` | Chromium mock；固定同一首页会话和合成 Provider 回复；1440×900、1024×768、900×720、640×720；亮暗主题 | passed（mock 范围） | 字体 `document.fonts.status=loaded`；所有视口 document/body scrollWidth 均等于视口宽度；宽屏面板实际宽 352px（1440）/327.68px（1024），收起后栏宽归零并可重新展开；900/640 为 Radix 对话层。Esc 和关闭按钮之后均由焦点检查确认还给入口。改前后截图相同路由、会话、字号与视口，位于 `evidence/`。Tauri/WebKit 与 OS 行为仍 not-run |
| FR-006–007：T008 范围复核与交付 | `git diff --name-only 8417f6ad94e47a4efcd469c9179b4d4acc2c7ce3..HEAD`；逐项检查源码、任务范围、Git 状态和 SDD 008 依赖 | F3 WorkTree；仅 `standalone-chat.tsx`、聊天 inspector、composer/queue 及对应测试、F3 SDD 和其截图 | passed（范围复核） | 未发现新增依赖、API、路由、数据格式、持久化状态、权限、采集或录制行为；面板复用已有消息/产物来源，布局宽度预算只消费当前 React 开合状态。F3 交付 SHA `58a1d39c0`；下一切片 F4 从该提交建立独立 WorkTree/SDD，并重新核对活动与 Rewind 调用方。Tauri/WebKit、Windows、Linux 为 not-run；主 checkout 的其他未提交改动未纳入 |

## Visual Evidence

- 改前/改后截图：`evidence/before-chat-context-*` 与 `evidence/after-chat-context-*`；相同 `/home?mockProvider=valid-local` 合成场景、会话、视口、主题和字号，视口为 1440×900、1024×768、900×720、640×720，主题为亮/暗。
- Tauri/WebKit、Windows、Linux：not-run；Chromium mock 不能替代原生侧栏/窗口证据。

## Blocked & Remaining Work

- F3 T001–T008 已全部完成。后续工作进入 SDD 008 F4 活动/Rewind 独立切片；F4 需从交付 SHA `58a1d39c0` 建立新 WorkTree 并固定该新基线。
