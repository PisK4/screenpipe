# Acceptance: UI 交互状态与无障碍反馈

## 状态

- 当前状态：T001–T007 完成。
- 代码基线：`fdea6c365e624a888bd5081c64e7a7c60716a4f7`。
- WorkTree：`feature/uiux-interaction-states`。

## T001 范围与调用方

已核对 `globals.css` / `providers.tsx` 的 reduced-motion 所有者及现有全局/对话框测试；五页面板状态分别由 F3–F6 源组件持有，且已有组件级合成测试。记录的完整调用者、fixture 和测试入口见 `plan.md` 的 T001 小节。初始可访问名称扫描发现 Pipes 的批量选择清除按钮和任务行溢出菜单按钮未命名，后续 T005 处理。当前无源码变更。

## T002–T006 实际结果

### T002 - reduced-motion 下的对话框收尾

- 新增 `dialog-motion.test.tsx` 合成对话框回归：模拟 `prefers-reduced-motion: reduce`，确认应用全局规则仍为打开/关闭动画保留 0.01ms 完成时长，并确认 Radix 对话框点击关闭后可卸载。既有 `reduced-motion.test.ts` 同时检查时长缩短、单次迭代和动画不被全局设为 none。
- 命令：`bun x vitest run --config vitest.config.ts components/__tests__/dialog-motion.test.tsx components/__tests__/reduced-motion.test.ts`。
- 结果：2 个测试文件、8 项通过，退出码 0。Vitest 输出既有 Vite CJS Node API 弃用提示，不影响结果。
- 环境：jsdom/Tailwind/CSS 源文件与合成对话框；未触及页面源码、Provider、OS 权限或录制行为。浏览器实际视觉检查留到 T006。

### T003 - 聊天与会议状态回归

- 命令：`bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx components/__tests__/standalone-chat-stop.test.ts components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/meeting-workspace.test.tsx`。
- 结果：4 个文件、78 项通过，退出码 0。覆盖对话上下文开合/来源保持、聊天停止路由、会议运行中不可重复发送、Stop 入口、失败后的 Retry、草稿保持与窄窗 Escape/焦点返回。代码审查确认相应实现已有可读状态反馈和错误/恢复入口，本任务无需更改产品源码。
- 既有测试噪音：会议媒体 fixture 输出 DOM nesting、缺失 Tauri media IPC 的合成错误及异步 `act` 警告；测试仍全部通过，新增 reduced-motion 测试不依赖该媒体路径。未修改媒体或原生调用。
- 限制：jsdom 证明组件语义，不证明实际视觉或 Tauri/WebKit 行为；这两项由 T006 对应的 Chromium mock 及 `not-run` 边界记录。

### T004 - 活动、Pipes 与连接状态

- 组件命令：`bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx components/settings/__tests__/pipe-detail-viewport.test.tsx components/settings/__tests__/connection-detail-viewport.test.tsx components/settings/__tests__/connection-descriptions.test.tsx components/settings/__tests__/integration-icon-keys.test.ts`。结果 5 个文件、87 项通过，退出码 0。
- Pipes 状态命令：`bun x vitest run --config vitest.config.ts components/__tests__/pipe-activity-indicator.test.ts components/__tests__/pipe-store-error-state.test.tsx components/__tests__/pipes-load-state.test.ts`。结果 3 个文件、18 项通过，退出码 0。
- 覆盖：活动已有选择详情、失败与重试、空录制区、暂停/禁用和保存记录并伴随刷新错误的区分；Pipes 测试覆盖运行/失败指示器、加载和错误状态以及详情选择保持；连接测试覆盖详情开合时选择状态保持、已有名称/描述和品牌图形回退合同。代码检查确认 Pipe 的 Run/Stop/缺少连接及运行/失败标签继续从原业务状态派生，未触发额外行为。
- 结论：测试与代码核查未发现本范围需修改的业务状态反馈；没有改产品源码。后续 T005 单独处理本轮发现的两处 Pipe 纯图标按钮无 accessible name 问题。
- 边界：组件测试不证明真实录制、第三方授权、连接/断开和 Tauri/WebKit；均为 `not-run`。

### T005 - Pipes 图标按钮名称与键盘菜单

- 核对范围：T003–T004 涉及的聊天、会议、活动、Pipes 与连接组件；只发现 Pipes 批量选择工具栏清除按钮和任务行溢出菜单按钮缺少可访问名称。错误字段已有对应标签/关联，没有新发现需要改动的表单错误。两个翻译条目已存在于中文目录，无需改文案资源。
- 修改：在 `components/settings/pipes-section.tsx` 把这两个控件提取为 `PipeSelectionClearButton` 与 `PipeTaskMoreOptionsTrigger`，生产调用点使用同一组件；保留原清除回调与菜单项行为。菜单触发器使用现有 Radix DropdownMenu 键盘行为。
- 回归：`components/__tests__/pipes-toolbar.test.tsx` 通过真实渲染查询按钮名称，验证清除回调，并以 ArrowDown 打开任务菜单且焦点进入首个菜单项；不再通过源码正则推断 DOM 可访问性。
- 命令：`bun x vitest run --config vitest.config.ts components/__tests__/pipes-toolbar.test.tsx`；结果 1 个文件、3 项通过，退出码 0。`bun run typecheck` 退出码 0。Vitest 有既有 Vite CJS Node API 弃用提示。
- 边界：jsdom/Radix 合成测试未验证 VoiceOver、真实键盘设备或 Tauri/WebKit；这些留到 T006 浏览器 mock 或明确记录为 not-run。

### T006 - 跨页回归与浏览器 mock

- 定向命令：`bun x vitest run --config vitest.config.ts components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx components/__tests__/sidebar-contrast.test.ts components/chat/chat-inspector.test.tsx components/__tests__/standalone-chat-stop.test.ts components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/meeting-workspace.test.tsx components/activity-ledger.test.tsx components/settings/__tests__/pipe-detail-viewport.test.tsx components/settings/__tests__/connection-detail-viewport.test.tsx components/settings/__tests__/connection-descriptions.test.tsx components/settings/__tests__/integration-icon-keys.test.ts components/__tests__/pipe-activity-indicator.test.ts components/__tests__/pipe-store-error-state.test.tsx components/__tests__/pipes-load-state.test.ts components/__tests__/pipes-toolbar.test.tsx`；补上总规格明确要求的侧栏对比度回归后，共 16 个文件、197 项通过，退出码 0。既有 Vite CJS 弃用提示与会议媒体 jsdom 的 DOM nesting、Tauri media IPC 缺失及异步 `act` 警告仍会出现；测试通过，本轮不改媒体或原生调用。
- 类型检查：`bun run typecheck`；退出码 0。
- 浏览器启动：1420 端口由另一现存 WorkTree 使用，因此为本 WorkTree 在 1427 启动 Next mock。先执行 `SCREENPIPE_I18N_MODE=off bun scripts/i18n/prepare.mjs`（退出码 0），再执行 `NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=ready NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT=3030 bun x next dev -H 127.0.0.1 -p 1427`。`SCREENPIPE_I18N_MODE=cached bun scripts/i18n/prepare.mjs` 曾失败：GT 扫描器拒绝现有 Activity、Connection 和 Pipe 面板中五处条件表达式形式的 `aria-label`。为避免扩展本切片范围，使用 off 模式产生 English-only 开发 snapshot；因此本次 mock 不验中文翻译。
- 页面矩阵：通过页面侧栏分别检查 Chat、Meetings、Activity、Automations/Pipes、Connections；每页在 1440×900、1024×768、900×720、640×720 下检查 light 与 dark，共 40 个组合。截图文件命名为 `{chat|meetings|activity|pipes|connections}-{light|dark}-{宽}x{高}.png`，全部保存于 `evidence/t006/`；截图索引见 `evidence/t006/README.md`。40 组均显示预期活动页，Inter 已加载，`document` 与 `body` 宽度均等于视口宽度，无横向溢出；没有迁移提示遮挡。主题用浏览器对 `html.dark` 的仿真切换，不会修改或证明用户已保存的主题设置。
- 键盘/减少动态效果：在 mock Pipes 页对 `prefers-reduced-motion: reduce` 检查 `matchMedia` 返回 true；任务溢出按钮聚焦后按 ArrowDown，菜单打开且焦点进入首项；按 Escape 后 `aria-expanded=false`、菜单关闭且焦点回到 More options；从菜单选择合成任务后可见 Clear selection，点击后选中数归零。所有操作使用浏览器模拟数据，不运行真实 Pipe。
- 验收边界：Chromium/Next browser mock 与合成输入；没有真实 Provider/录制/第三方连接/OS 授权、VoiceOver、Tauri/WebKit 或原生窗口验收，均为 `not-run`。页面侧栏在最窄的 640px 压力尺寸仍保持可滚动，未把内部滚动当作页面横向溢出。

## T007 交付复核

- 对照 spec、plan、tasks 与代码后，需求和任务均有对应实现/测试/浏览器证据；T001–T006 已勾选，未以勾选代替实际结果。
- 业务边界：本切片仅增加两个 Pipes 控件的 accessible name 和 `aria-hidden` 装饰图标属性，并以内部 UI 组件共用生产和测试 DOM。没有改 API、依赖、持久化、路由、业务状态源、Pipe 操作、录制、权限或服务调用。
- 最终验证：16 个定向 Vitest 文件、197 项通过；`bun run typecheck` 退出码 0；T006 浏览器矩阵 40/40，无页面横向溢出；`git diff --check` 退出码 0。
- 剩余边界：没有实现任务阻塞。Tauri/WebKit、VoiceOver、真实 Provider、录制及连接/授权流程未运行，见 T003–T006 的边界记录。

## 2026-11-21 动效增补（M01 / M03 / M05）

基线：`feature/sdd008-master2`，HEAD `a372d9e79` + 未提交的 008 收敛。范围按独立评审首批三项执行；只加交互衔接，不新增依赖、不建第二套动效规范。

- M01 Ask 右栏：宽窗 `hidden={!open}` aside 保留，仅内容区加 150ms `fade-in` + 4px 右侧滑入（`motion-reduce:animate-none`）；关闭立即 `hidden` 退出可访问树，并把焦点还给切换按钮。未动画化宽度/原生宿主几何。
- M03 引用展开：展开容器 150ms `fade-in` + 4px 顶部滑入，关闭立即卸载；chevron 用同一个图标做 150ms 旋转。未加“定位成功”强调，因为当前没有可依赖的真实定位成功事件，不用计时器伪造。
- M05 发送/停止/复制：按钮内固定 16×16 槽，Loader2/Square/ArrowUp 以 150ms opacity crossfade 切换；`pending` 优先于停止图标；`hasPendingDocs` 的 Loader2 补 `motion-reduce:animate-none`；处理器与 `aria-label` 仍即时跟随业务状态。
- 命令与结果：`TZ=UTC bun run test:vitest components/chat/chat-inspector.test.tsx components/chat/source-citation-footer.test.tsx components/chat/standalone/composer-controls-row.test.tsx components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx` → 5 文件、32 项通过；`bun run typecheck` → 退出码 0。新增断言覆盖入口类、reduced-motion 关闭、图标可见态与 spinner 静态终态。
- 边界：以上为 jsdom/类名与语义证据；未运行浏览器 mock 逐视口截图、短录屏、真实 WebKit 或性能测量，不声称观感、帧率或耗电已改善。M04/M06/M02 及 P1/P2 未进入本轮。
