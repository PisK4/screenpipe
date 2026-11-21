---
description: "SDD 008 F9 独立窗口、浏览器侧栏与快捷键收尾核对"
---

# Feature Specification: 独立窗口与快捷键呈现边界

**Feature Branch**: `feature/sdd008-master2`

**Created**: 2026-11-20

**Status**: 隔离与观察支持已迁入；原生焦点验收仍开放。

**Input**: 执行 SDD 008 T030，核对独立窗口与本轮触及的浏览器侧栏焦点样式。

## Baseline & Scope

- **当前实施基线**：`a372d9e79674da78712b9a6127280017608b80ee`（`Master-2`，已合入 SDD 007/022）；适用范围见 [Master-2 收敛计划](../008-uiux-design-system-refresh/implementation-master2.md)。
- **核对入口**：`apps/screenpipe-app-tauri/app/notification-panel/layout.tsx`、`app/shortcut-reminder/layout.tsx`、`components/browser-sidebar.tsx` 及其调用方和现存测试。SDD 007 在 `f49a8e070` 删除了主界面 `ShortcutGuide` 和对应测试；不恢复该入口，快捷提醒独立窗口仍在范围内。
- **相关 UI 改动**：F1 根布局/字体类与 BrowserSidebar 通用图标焦点样式。不能将 Chromium/jsdom 结果说成真实原生验证。
- **目标**：核对透明背景、字体覆盖、窗口布局/快捷键状态所有权和焦点样式；只有发现本切片实际必要的代码缺陷才改源码，并使用指定的原生流程验证触及的 WebView 边界。
- **历史基线**：`89a36a074046ebe9937a990cc17b57e664ab5eaa`（T030 开始时的 T029 提交）及 `4eee677835aa1a7430f18febb63e2fec5db3047a`（旧分支 2026-11-21 续验，包含 `7ea1acd96` 的 GT 字面量修复）。历史结果保留在 [验收](acceptance.md)，不能替代当前基线复验。
- **已批准的测试例外**：允许仅编入 `e2e` 的 `no-capture` 隔离、Chat 只读状态查询和受控 macOS 桌面 fixture；通过既有 core API 定位隔离测试窗口，不改变产品窗口策略。
- **非目标**：不改生产 Rust/Swift 窗口管理、窗口尺寸/定位策略、快捷键绑定、录制语义、OS 权限、安装和发布；不以纯 UI 核对之名重写页面。

## Functional Requirements

- **FR-001**：独立窗口的透明背景和紧凑布局声明及其宿主范围经源码/调用方核对。
- **FR-002**：快捷提醒独立窗口继续从现有快捷键状态与本地组件获得内容；浏览器侧栏按键焦点保持可见且按钮名称可访问。主界面 `ShortcutGuide` 已退役，不恢复其入口或测试。
- **FR-003**：若真实 WebView 焦点、透明背景或窗口几何受改动影响，须走项目官方原生开发入口并在 acceptance 如实记录；Chromium 结果不能代替该验收。
- **FR-004**：不得改变产品窗口 API、尺寸策略、锚点、快捷键、权限、路由或持久化结构。只在隔离测试实例中调用既有窗口 API，新增只读查询只属于 feature-only E2E plugin。
- **FR-005**：专用 fixture 必须在启动前使用 `onboarding,no-recording,no-capture`；不创建任何 CaptureSession，保留 HTTP/DB，且不改变既有 `no-recording` 的视觉/音频语义。采集意图入口与 CaptureSession 构造入口共用 E2E seed 判断，不绕过系统权限。
- **FR-006**：先确认目标 PID、原生 windowId、可见/key/当前 Space、真实会话 owner 与挂载到 `chat` 的子 WebView；再通过真实 Tab/Shift+Tab、可辨 AX 焦点和窗口截图验收亮暗主题。任一前提不足均为 `blocked`，不得用退出码、静态顺序或 mock 代替。

## Migration & Recovery Boundaries

- 无数据、设置或协议迁移。
- 源码范围除既有前端核对入口外，仅增加 `src-tauri/src/e2e/{seeds,commands}.rs`、`src-tauri/build.rs`、`recording.rs` 与 `capture_session.rs` 中 feature-only 接入点，以及专用 E2E fixture/spec/有限 macOS helper；按有界任务独立本地提交。
- 不修改共享 engine、产品窗口逻辑、owner 校验、生产 bindings 或 capabilities；测试不改变 OS 授权和系统键盘遍历偏好。旧隔离数据保留，新轮只用 run-owned 新数据根。
- 官方原生队列不可用时记录 `blocked` 并停止原生检查，不使用裸 Tauri/Cargo 命令或本地编译回退。
