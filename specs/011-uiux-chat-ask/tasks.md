<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: SDD 008 F3 聊天与 Ask

**Input**: 本切片 `spec.md`、`plan.md` 与 SDD 008 聊天/工作区设计合同。
**代码基线**: `8417f6ad94e47a4efcd469c9179b4d4acc2c7ce3`

## Format & Evidence

- 每完成并验证一个 Task，就独立提交到 `feature/uiux-chat-ask`。
- 除证据和 SDD 文件外，只修改对应 Task 列出的聊天组件与测试；不触及 Provider、消息状态、API、录制、Rust 或 browserState 存储。
- 浏览器截图是 Chromium mock 证据，不代表 Tauri/WebKit 或原生 WebView 验收。

## Phase 1: 范围和基线

- [X] T001 固定 F3 独立 SDD、WorkTree 基线、范围、非目标及聊天/来源/侧栏调用方映射，对应 FR-001–007、SC-001–005。

## Phase 2: User Story 1 - 查看并保留当前聊天上下文 (Priority: P1)

**Goal**：来源与工具产物在当前聊天旁可见，开合不影响对话状态。
**Independent Test**：现有消息/产物测试加面板组件测试；核对空态、回调、ARIA 和来源保留。
**Dependencies**：T001。

- [X] T002 在 `components/chat/chat-inspector.test.tsx` 补足现有来源/产物触发、空状态、关闭后内容保留和文件/来源回调合同；对照 `components/standalone-chat.tsx` 与聊天停止/流式测试，核实聊天主树不会因 inspector 状态变化卸载，对应 FR-001–002、SC-001。
- [X] T003 在 `components/chat/chat-inspector.tsx` 与 `components/standalone-chat.tsx` 将原来源弹层替换为有标题、关闭操作、`aria-expanded`/`aria-controls` 的宽屏并排上下文面板；继续使用 `useChatInspector` 输出及来源，不增加请求/存储，对应 FR-001–002、FR-004、SC-001。
- [X] T004 在 `components/chat/chat-inspector.tsx` 为窄窗口使用现有 Radix Dialog 浮层；验证 Escape、关闭按钮、焦点归还和无横向溢出，并在 `standalone-chat.tsx` 给 `BrowserSidebar.additionalReservedWidth` 预留展开的桌面上下文宽度，对应 FR-003–004、FR-006、SC-002。

## Phase 3: User Story 2 - 保持聊天阅读、输入与操作清楚 (Priority: P1)

**Goal**：长对话、来源、输入、运行/失败和恢复操作仍可区分，且完整保留原行为。
**Independent Test**：运行实际受影响的消息/引用/输入测试；使用合成长对话与失败场景检查布局。
**Dependencies**：T002–T004。

- [X] T005 检查 `components/chat/standalone/chat-main-pane.tsx`、`chat-message-list.tsx` 与消息内容/引用组件中的标题、正文、工具/来源和状态层级；现有差异已清楚表达内容、状态、来源及恢复路径，无需额外改动；保留真实错误、来源/权限提示、停止/恢复入口与原消息结构，对应 FR-005、SC-003。
- [X] T006 在 `components/chat/standalone/composer-input-box.tsx`、`queued-prompts-list.tsx` 及适用回归中整理输入/提交/停止/队列反馈与焦点；输入改用正文无衬线角色、默认补上可访问名称，队列使用命名列表语义；保留草稿、附件、快捷键、流式期间提交语义和屏幕阅读名称，对应 FR-002、FR-005、SC-001、SC-003。
- [X] T007 执行计划中的定向 Vitest、`bun run typecheck`、`git diff --check` 与浏览器 mock 走查；保存 1440×900、1024×768、900×720、640×720 的亮暗主题证据，记录字体、无溢出、面板/焦点行为和 native 限制，对应 FR-001–007、SC-001–005。

## Phase 4: 收尾与交付

- [X] T008 对照 F3 规格、计划、任务和 diff，确认无 API、数据、权限、存储、路由或录制行为外溢；更新 SDD 008 T010 状态并写明后续 F4 基线，对应 FR-006–007、SC-004–005。

## Dependencies & Execution Order

```text
T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008
```

## Requirement Coverage

| 需求 | 实施任务 | 验收证据 |
|---|---|---|
| FR-001、FR-004 | T002–T004 | T007 → `acceptance.md` 面板状态与存储检查 |
| FR-002、SC-001 | T002–T006 | T007 → 会话/草稿/流式回归 |
| FR-003、SC-002 | T004、T007 | T007 → 窄窗截图、ESC/焦点验收 |
| FR-005、SC-003 | T005–T007 | T007 → 消息/来源/输入状态和截图 |
| FR-006–007、SC-004–005 | T004、T007–T008 | T008 → diff 和本地 eval |

## Blocked & Remaining Work

- 无已知阻塞；原生与其他操作系统验收未运行，并已在 `acceptance.md` 标记。
