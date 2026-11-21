# Acceptance: SDD 008 跨页面上下文面板验收

## 状态

- 当前状态：T001–T003 完成。
- 代码基线：`7cce46262d8c50968446ffca3e4640a762dd7288`。
- WorkTree：`feature/uiux-panels-acceptance`。

## T001 范围复核

- 五页实现和各自 SDD 已存在：聊天 `011`、活动 `012`、会议 `013`、Pipes `014`、连接 `015`。
- 当前组件级测试入口已定位：`chat-inspector.test.tsx`、`activity-ledger.test.tsx`、会议工作区与聊天面板测试、Pipe/Connection DetailViewport 测试。
- 既有验收记录覆盖四种目标视口，但本轮仍须在该 WorkTree 的当前合并基线上运行浏览器并复核；旧截图仅作为配对改前证据，不把它们算作本轮改后证据。
- 当前 WorkTree 清洁；截至代码基线 SHA：`7cce46262d8c50968446ffca3e4640a762dd7288`。

## T002 组件回归

- 现有页面测试覆盖了聊天收起/来源保留、活动选择和证据保留、Pipes/连接表单状态与窄窗开关。补充初始窄窗“未打开”断言；连接与 Pipes 测试也检查收起时列表占满主栏；活动测试检查详情以主栏 flex 子项并列出现。会议新增一个组件组合回归，覆盖 900px 场景从页头打开浮动面板、草稿保留、Escape 关闭和焦点还给触发按钮。会议内容区按自身规格保持浮动，不挤动阅读列。
- 命令：`bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx components/activity-ledger.test.tsx components/meeting-notes/meeting-workspace.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/settings/__tests__/pipe-detail-viewport.test.tsx components/settings/__tests__/connection-detail-viewport.test.tsx`。
- 结果：6 个文件、144 项通过，退出码 0。单独复跑新增会议组合测试：`bun x vitest run --config vitest.config.ts components/meeting-notes/meeting-chat-panel.test.tsx -t "opens the narrow meeting context on demand"`，1 项通过、35 项跳过，退出码 0。
- 类型检查：`bun run typecheck` 通过，退出码 0。`git diff --check` 通过，退出码 0。
- 观察限制：完整会议聊天测试同时输出既有媒体合成项触发的 DOM nesting、Tauri media IPC 和异步 `act` 警告，但该套件 36 项通过；新增的会议面板组合测试单独执行无这些警告。未改变媒体组件或原生调用。

## T003 浏览器 mock 逐页验收

- 环境：复用已运行的 `bun run dev:web`，地址 `http://127.0.0.1:1420`；Chromium/Ego Browser TaskSpace 44；当前分支 HEAD `7f1b7e1d1927209fd00aa4edfbcc99174ae03fc4`。全部场景使用内存合成数据，不使用真实凭据或录制资料。
- 路由/场景：Ask `/home?mockProvider=valid-local`，使用标记为浏览器模拟的本地 Provider 场景；活动 `/home?section=activity`，先启用活动 mock 并选中 “Review sample onboarding issue”；会议 `/home?section=meetings`，选中 `sample meeting` 并打开会议上下文；Pipes `/home?section=pipes`，选中合成任务 `daily-recap`；连接 `/home?section=connections`，搜索并选中未连接的 Google Calendar 合成目录项，不触发授权。
- 每页在 1440×900、1024×768、900×720、640×720 均截取打开上下文/详情后的图像，保存在 `evidence/after/`，文件名为 `<页面>-<宽>x<高>-<主题>-<状态>.png`。五页均检查暗色和亮色主题；主题仅通过临时切换根节点 `dark` 类实现，不写入用户偏好。亮色页面和暗色页面的字体加载完成后截图，浏览器读数 `document.fonts.status=loaded`。
- 检查各视口的 `document.documentElement.scrollWidth` 与 `document.body.scrollWidth`，五页所有目标尺寸均与 viewport 宽度相同；未观察到页面级横向溢出。640×720 仅为压力检查，不代表移动端支持。
- 配对改前证据使用各页面既有实施切片的同名场景截图：Ask `specs/011-uiux-chat-ask/evidence/before-chat-context-*`；活动 `specs/012-uiux-activity-rewind/evidence/before-activity-*`；会议 `specs/013-uiux-meeting-workspace/evidence/before-meeting-*`；Pipes `specs/014-uiux-pipes-workspace/evidence/before/*`；连接 `specs/015-uiux-connections-workspace/evidence/before-*-dark-selected.png`。这些旧图按各自 acceptance 记录的基线、合成数据与视口/主题配对，不将其冒充本轮新截图。
- 连接页中点击默认列表的 Slack 合成卡片时曾出现 `Cannot read properties of undefined (reading 'filter')`。为避免将不完整 mock 数据误报为生产连接故障，重新加载页面并使用已有完整字段的 Google Calendar tile 完成目录详情布局验收；Slack 点击分支及真实服务授权未验证。本轮未改连接逻辑。
- 组件键盘关闭与焦点返回由 T002 的六个组件测试覆盖（144 项通过），浏览器走查不替代这些 DOM 回归。真实 Tauri/WebKit、第三方授权、录制和其他操作系统均为 `not-run`；mock 结果不证明这些边界。
- `bun run typecheck`、T002 定向 Vitest 与 `git diff --check` 的实际结果分别记录于 T002；T003 只增加浏览器截图与验收记录，没有改应用源码。
