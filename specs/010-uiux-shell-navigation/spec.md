<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Feature Specification: SDD 008 F2 主窗口外框与导航视觉

**Feature Branch**: `feature/uiux-shell-navigation`
**Created**: 2026-11-20
**Status**: 已完成
**Input**: 实施 `specs/008-uiux-design-system-refresh/` 中 F2（主窗口外框与导航视觉）。

## Baseline & Scope

- **代码基线**：`b65f2e58a7806490064205d874ac7e768541c0f9`，从已完成 F1 的独立 WorkTree 分支建立；本 WorkTree 起点干净。
- **所属阶段**：本地全开放版桌面 App 的主窗口前端视觉；不改变运行行为。
- **覆盖模块**：`app/(main)/layout.tsx`、Home/Settings 页面侧栏、`components/app-sidebar.tsx`、`components/sidebar-nav-list.tsx`、`components/sidebar-footer.tsx`、`components/chat-sidebar.tsx` 及对应回归测试和浏览器 mock 证据。
- **来源与前序规格**：SDD 008 workspace 合同、roadmap、quickstart；已完成的 `specs/009-uiux-design-system-foundation/`；当前 WorkTree 代码与现有侧栏测试。
- **已确认决定**：保留一个持久外框和一个 sidebar portal 槽；Home 与 Settings 继续分别提交自己的侧栏内容；保留用户现有侧栏宽度、顺序、隐藏、折叠、Workflows 切换、深链、拖拽区和聊天后台流。
- **待定事项**：无。若视觉整理发现需要增加第二个 portal、迁移导航所有权或新增布局持久化，停止本切片并另立规格。
- **非目标**：不改变路由、section 参数、导航状态源、localStorage 键、API、数据、权限、录制、聊天会话、Workflows 执行、窗口管理、Tauri 命令或原生绑定；不新增依赖。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 在 Home 与 Settings 间保持稳定导航 (Priority: P1)

用户在 Home、Settings 和 Workflows 之间切换时，能看到稳定的主窗口外框、清楚的当前项和一致的侧栏层级，不需要重新选择布局或等待侧栏宽度跳变。

**Why this priority**: 主外框是后续聊天、活动、会议和设置页面的共同承载层，先稳定它可以减少页面切片各自修正同一问题。
**Independent Test**: 在现有 Home/Settings/Workflows mock 场景中切换页面，检查侧栏宽度、当前导航、折叠/展开、排序/隐藏和拖拽区；定向 Vitest 与浏览器 mock 均通过。

**Acceptance Scenarios**:

1. **Given** 侧栏有保存的宽度、顺序和隐藏项，**When** 用户从 Home 切到 Settings 再返回，**Then** 这些现有偏好和当前页面内容继续由原状态源控制，侧栏不会被视觉改动重置。
2. **Given** 用户在侧栏导航行或窗口顶端空白拖拽区操作，**When** 用户点击控件、使用键盘或拖动窗口，**Then** 控件仍可操作，只有原有窗口拖拽区域启动拖拽。
3. **Given** 用户在 Workflows 与 Memory 模式间切换，**When** 两种模式都挂载宽度分隔条，**Then** 既有宽度同步/隔离合同和页脚入口保持有效。

### Edge Cases

- 侧栏处于折叠状态时，顶部展开入口仍可见并有可访问名称；展开后不产生新的导航槽。
- 长中文标签、隐藏全部但最后一项、禁用导航项和透明侧栏主题下，当前标记、焦点环和菜单入口仍可辨认。
- Settings 深链、旧 section 别名和从聊天返回 Settings 的 `from` 参数继续按原逻辑处理。
- 窄视口允许内容区收缩和局部滚动，不由本切片新增整体横向滚动。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**：主窗口必须继续由现有 `AppSidebarLayout` 提供单一持久外框；Home 和 Settings 必须继续使用现有 `AppSidebar` portal 槽，不新增第二个槽或迁移内容所有权。
- **FR-002**：Home 主导航、Settings 分类导航、页脚入口和聊天列表必须使用 F1 已定义的正文字体、语义颜色、控件半径、焦点和 150ms 过渡；当前项、禁用项、悬停项和键盘焦点必须可区分。
- **FR-003**：现有侧栏宽度、拖拽、折叠、排序、隐藏/恢复、重置、深链、主题、字号、Workflows 切换和聊天后台流的公开行为必须保持不变。
- **FR-004**：视觉改动不得增加 API、持久化键、后端请求、数据迁移、权限变化、录制变化或新依赖。
- **FR-005**：实现必须用现有调用方和定向测试证明 Home、Settings、Workflows 的外框/导航兼容；浏览器截图只能证明 Chromium mock 的呈现。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 持久外框 | `app/(main)/layout.tsx` 挂载 `AppSidebarLayout`；`components/app-sidebar.tsx` 保存宽度和拖拽 | 统一外框表面、边界和焦点可见性 | 不改变 shell、宽度 hook、拖拽判断或 portal 生命周期 |
| Home 导航 | `SidebarNavList` 支持选择、DND、右键菜单、隐藏/恢复和活动 rail | 收敛导航行、顶部入口、聊天列表和页脚的视觉层级 | 保留 `data-testid`、section URL、用户布局保存和 DND 键盘行为 |
| Settings 导航 | Settings 页面生成分组列表并提交到同一 portal | 与 Home 使用相同的层级、半径、焦点和密度语言 | 保留 section 深链、搜索、平台/策略过滤、返回路径和表单内容 |
| Workflows 入口 | `IntegratedWorkflows` 消费 `SidebarFooter`，宽度由共享包控制 | 仅对共享页脚的视觉样式做兼容整理 | 不改变 Workflows 执行、存储、宽度 key 或独立 Web 消费者 |

### Migration & Recovery Boundaries

- **保留与迁移**：无迁移。现有用户侧栏布局、宽度、主题、字号和聊天状态继续使用原存储与状态源。
- **恢复要求**：若视觉回归，只回退本切片提交；不得清理 localStorage、重置用户侧栏布局或卸载后台聊天。
- **数据保护**：不得删除或改写已执行 migration，不得未经授权移动或清空用户数据。
- **安全边界**：不触及 OS 权限、暂停/过滤、PII、调用方认证、录制或数据完整性。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**：现有侧栏、窗口拖拽、宽度、导航菜单、Workflows 宽度和侧栏对比度定向测试全部通过，测试不得因视觉改动丢失公开 test id 或行为。
- **SC-002**：Home 与 Settings 浏览器 mock 在亮暗主题和 1440×900、1024×768、900×720 视口下无意外整体横向溢出；当前项、焦点、禁用项和页脚入口可辨认。
- **SC-003**：F2 不产生 package/lockfile 变化，不新增 API、数据、设置键、权限、录制或后端请求；mock 走查只使用合成状态。
- **SC-004**：所有实际运行命令、代码 SHA、截图、未测平台和剩余风险均记录在本目录 `acceptance.md`。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001–003 → shell/nav/width/window-drag 测试；FR-004 → diff/依赖审查；FR-005 → browser mock 和定向 Vitest。
- **环境要求**：Vitest/jsdom、浏览器 mock 和合成 fixture；不声称完成 Tauri/WebKit、Windows 或 Linux 实机验收。
- **完成条件**：任务逐项提交；适用检查通过并记录命令和结果；failed、blocked、not-run 必须保留。

## Assumptions

- F1 已经提供 `font-sans`、`font-mono`、半径和焦点合同；F2 只消费并在主窗口调用方落地。
- 当前 Home/Settings 的 sidebar portal 所有权是既有兼容约束，不因视觉统一而合并。
