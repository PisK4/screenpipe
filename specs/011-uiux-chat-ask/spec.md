<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Feature Specification: SDD 008 F3 聊天与 Ask

**Feature Branch**: `feature/uiux-chat-ask`
**Created**: 2026-11-20
**Status**: Complete
**Input**: 实施 SDD 008 F3：整理聊天阅读、输入、来源和工具反馈，并把现有来源/产物检查入口改为可收起的上下文面板。

## Baseline & Scope

- **代码基线**：`8417f6ad94e47a4efcd469c9179b4d4acc2c7ce3`；F2 已在上游 WorkTree 完成并提交，本切片从该已验收版本分支。新 WorkTree 初始无未提交改动。
- **所属阶段**：本地个人版产品 UI。
- **覆盖模块**：`apps/screenpipe-app-tauri/components/standalone-chat.tsx`、`components/chat/`、`components/chat/standalone/` 及其直接回归测试。
- **来源与前序规格**：SDD 008 `spec.md`、`contracts/workspace.md`、`contracts/design-system.md`、F1 `specs/009-uiux-design-system-foundation/`、F2 `specs/010-uiux-shell-navigation/`。当前实现以本切片基线源码为准。
- **已确认决定**：当前来源和工具产物来自聊天消息及已有 Pipe 产物查询；浏览器/文件预览侧栏有独立状态与原生 WebView 生命周期。F3 只展示已有聊天上下文，并使用临时 UI 开合状态。
- **待定事项**：无；面板断点依布局验证选定，不新增设置项。
- **非目标**：不改聊天消息/会话状态、草稿同步、发送/停止/排队、Provider/API、引用生成规则、浏览器侧栏持久行为、路由、数据格式、权限、采集或录制；不新增依赖、不接原型假数据、不加产品模式。

## User Scenarios & Testing

### User Story 1 - 查看并保留当前聊天上下文 (Priority: P1)

聊天用户可在不离开当前对话的情况下查看已有来源和生成产物；需要时收起面板继续阅读对话。

**Why this priority**：对话来源和生成文件是核验答案、继续工作的路径；不能因为布局调整而丢失。

**Independent Test**：用合成消息和 Pipe 产物打开面板，确认列表与来源来自当前会话；收起后消息、引用、草稿和流式状态保留；再展开时显示相同上下文。无来源时 `/inspector` 仍能打开清楚的空状态。

**Acceptance Scenarios**:

1. **Given** 当前会话已有来源或产物，**When** 用户打开宽屏上下文面板，**Then** 对话与来源面板并排显示，触发按钮含可访问名称、`aria-expanded` 和 `aria-controls`。
2. **Given** 面板已打开，**When** 用户收起后再次打开，**Then** 当前消息、引用、已取来源和草稿保持不变，不重新请求或重建会话。
3. **Given** 当前会话没有来源或产物，**When** 用户执行 `/inspector`，**Then** 显示现有空状态，不生成虚构的来源或统计。
4. **Given** 浏览器/文件原生侧栏也有内容，**When** 打开上下文面板，**Then** 两种面板的状态互不清空；空间不足时浏览器侧栏沿用现有宽度限制。

### User Story 2 - 在窄窗口中继续阅读聊天 (Priority: P1)

窄窗口不因上下文面板而挤压对话或产生页面整体横向滚动；用户仍可从页头打开面板并关闭返回对话。

**Why this priority**：桌面窗口可缩放；隐藏入口或改变原生最小宽度都会截断用户路径。

**Independent Test**：在 900×720 与 640×720 浏览器 mock 中打开/关闭面板，检查 Escape、关闭按钮、焦点归还、消息内容保留与整体横向溢出。

**Acceptance Scenarios**:

1. **Given** 窄视口且面板关闭，**When** 用户点页头入口，**Then** 面板以临时浮层打开，不改变 URL 或本地存储。
2. **Given** 窄屏浮层已打开，**When** 用户按 Escape 或关闭按钮，**Then** 浮层关闭，焦点返回页头入口。

### Edge Cases

- 当前聊天在请求中或流式生成时切换面板，不卸载聊天区、不停掉后台流。
- 会话切换仍按既有行为关闭 inspector；重新开面板展示新会话来源，不混入旧会话来源。
- 面板开合期间文件、浏览器侧栏或双聊天分屏打开时，保留各自状态并避免聊天可用宽度低于原有下限。
- 来源链接动作和文件打开动作继续调用原有回调；不可点击的来源仍可被读屏识别。
- 动态效果减少时，开合与关闭仍能完成，内容不依赖动画事件完成。

## Requirements

### Functional Requirements

- **FR-001**：聊天上下文面板只呈现当前会话已有的来源和产物，复用现有消息聚合与 Pipe 产物结果，不增加查询或复制状态。
- **FR-002**：宽屏上下文面板可开合；开合不清空消息、来源、产物、草稿或活动流。当前会话变更沿用既有关闭行为。
- **FR-003**：窄屏面板从聊天页头打开为临时浮层；关闭按钮和 Escape 关闭，焦点返回触发按钮，页面外框不横向溢出。
- **FR-004**：面板开合状态只驻留当前 React 界面；不写入设置、URL、localStorage、会话文件或新后端状态。
- **FR-005**：聊天正文、输入区、引用和工具/错误反馈层级按 F1 设计合同整理，保留来源、Provider 真实错误与修复入口、取消入口和现有状态文案。
- **FR-006**：现有浏览器/文件右侧原生侧栏及分屏聊天保持行为、状态来源、宽度安全边界和 Tauri 生命周期。
- **FR-007**：不改变 API、依赖、权限、路由、消息 schema、采集或录制行为。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 来源/产物 | `useChatInspector` 聚合当前消息来源与工具产物；`ChatInspectorPopover` 以弹层显示，空内容可由 `/inspector` 打开 | 同一数据呈现在宽屏栏/窄屏浮层，状态由既有当前会话 React 生命周期控制 | 保留来源跳转、文件打开、空态和会话切换关闭行为 |
| 浏览器/文件面板 | `BrowserSidebar` 独立维护 URL、文件预览和面板宽度；原生 WebView 由 Tauri 边界管理 | 仅在布局上考虑额外上下文宽度，避免低于现有聊天最小宽度 | 不改 browserState 持久化、导航事件、cookie/权限或原生窗口 |
| 聊天消息与草稿 | `StandaloneChat` 常驻，消息/草稿/流式由现有 store 与 hooks 管理 | 只调整呈现和旁栏挂载，不卸载主聊天树 | 保留发送、停止、排队、Provider、引用、会话和分屏 API |

### Migration & Recovery Boundaries

- **保留与迁移**：无存储/API/设置迁移；原有用户数据不变。
- **恢复要求**：UI 问题可通过回退 F3 组件视觉与面板改动恢复；不得清理浏览器状态或会话记录。
- **数据保护**：不得删除或改写已执行 migration，不得未经授权移动或清空用户数据。
- **安全边界**：不读取真实凭据、不新增外部请求；浏览器 cookie 授权与来源打开路径保持原样。

## Success Criteria

### Measurable Outcomes

- **SC-001**：组件回归证明面板开合不改变消息、来源、产物、草稿及流式聊天的状态所有权。
- **SC-002**：宽屏并排显示；900×720 和 640×720 使用可关闭浮层，无页面整体横向溢出；Escape/关闭按钮均恢复焦点。
- **SC-003**：亮暗主题的聊天消息、来源、输入与空/加载/失败状态均可识别，长消息不撑开页面外框。
- **SC-004**：定向 Vitest、`bun run typecheck`、`git diff --check` 和浏览器 mock 走查结果记录于本目录 `acceptance.md`。
- **SC-005**：diff 未包含新增依赖、API、路由、持久化状态、权限、录制或数据格式变更。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001–004 → 面板/来源测试和宽窄屏操作；FR-005 → 聊天组件回归与视觉截图；FR-006–007 → diff 范围复核。
- **环境要求**：合成聊天上下文的 Chromium mock 只证明网页呈现和交互，不代表 Tauri/WebKit 或原生窗口验收。
- **完成条件**：适用检查通过并记录版本、精确命令和限制；failed、blocked、not-run 必须如实记录。

## Assumptions

- 聊天源数据和现有 Pipe 产物查询继续是唯一事实源；纯视觉面板开合不得调用查询。
- 宽屏/窄屏用 CSS 视口断点适配，不改变 Tauri 原生窗口最小尺寸。
- 页面 mock 的历史升级提示是现有 mock 状态；截图要关闭它且不能启动迁移。
