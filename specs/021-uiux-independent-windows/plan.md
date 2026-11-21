# Implementation Plan: 独立窗口与快捷键呈现边界

**Branch**: `feature/sdd008-master2` | **Date**: 2026-11-21 | **Spec**: [spec.md](spec.md)

**代码基线**：`a372d9e79674da78712b9a6127280017608b80ee`（`Master-2`）。 [历史验收](acceptance.md) 保留旧分支及基线。

## Callers and Ownership

| 文件 | 所有者/边界 | 验证入口 |
|---|---|---|
| `app/notification-panel/layout.tsx` | 通知独立窗口；页面含透明容器、通知卡片与激活主窗操作 | `app/notification-panel/page.tsx` 与对应 notification panel component tests/E2E；真实透明窗口按官方原生流程 |
| `app/shortcut-reminder/layout.tsx` | 快捷提醒独立窗口；页面由 Rust/Swift 侧控制紧凑窗口几何 | `app/shortcut-reminder/page.tsx`、`docs/TESTING.md` 相关回归、`bun run test:shortcut-overlay` |
| `components/browser-sidebar.tsx` | 主聊天中的 WebView 侧栏；本分支 US4 增加浏览器操作按钮的 focus-visible 视觉样式 | `components/browser-sidebar.test.tsx`、已有 browser sidebar E2E；本次必须走真实桌面 WebView 焦点核对 |
| 原 `components/shortcut-guide.tsx` | 主界面快捷键指南已随 SDD 007 退役；不恢复入口或状态绑定 | 对应测试已删除；独立快捷提醒仍由 `app/shortcut-reminder/page.test.tsx` 和 Swift 几何检查覆盖 |

## Decisions

- 先检查同一文件在本分支的改动和具体调用点，再判断原生边界；不因 F9 文件列表本身扩大实现。
- 通知页与快捷提醒页保留显式透明 CSS 和专用等宽提示样式；不迁移到全局正文 token。
- BrowserSidebar 的焦点环属于 WebView 交互；用实际 Tauri 开发入口验证，不用 Chromium 推断原生焦点表现。
- 不触及生产 Rust/Swift 窗口逻辑、尺寸/定位策略、快捷键注册或产品设置结构。2026-11-21 续验例外仅限 feature-only E2E 隔离和观察支持，基线 `4eee677835aa1a7430f18febb63e2fec5db3047a`。
- T002：`e2e/seeds.rs` 提供完整 token 的 `no-capture` 判断；`recording.rs::set_capture_intent` 仅在 e2e 下钳制意图，保留取消恢复及 search-only 条件；`capture_session.rs::start` 首行共用判断拒绝直接构造。复用既有 server-only 分支，保留 `no-recording`，不改 engine/main/auth。
- T003：`e2e/commands.rs` 新增 Chat-only 原生状态查询，`build.rs` 同步 E2E inventory；不生成产品绑定。显示/定位复用既有 activated/show 和 core API。新增 `e2e/fixtures/f9-focus{,.test}.ts`、`e2e/helpers/macos-f9-focus.swift` 与 `e2e/specs/zzz-sdd008-f9-browser-focus.spec.ts`，不复制 launcher。组件回归为 `app/notification-panel/page.test.tsx`、`app/shortcut-reminder/page.test.tsx`、`components/browser-sidebar.test.tsx` 三个文件、61 项；不恢复已删除的 `shortcut-guide.test.tsx`。
- fixture 固定新 run-owned 数据根、空闲端口和 `onboarding,no-recording,no-capture`，禁外部 App/生产数据 override；固定隔离 `uiLocale=en`，亮暗主题分轮观察；不发 AI/外网请求。
- 子视图挂载后保留 Search WebDriver 上下文，通过真实用户 tab 的 owner 和 snapshot 确认 `parent=chat`；不从已失效的父 WebDriver 读 activeElement。受控 AX helper 只操作本 run 的 Chat/windowId，真实按键投递到该 PID，截图仅目标窗口。

## Validation

- 先运行对应组件测试和 `bun run typecheck`。
- 阅读 `docs/TESTING.md`、`docs/macos-dev-builds.md`；真实 App 只用 `apps/screenpipe-app-tauri` 的 `bun run dev:tauri`/机器原生队列。队列或缓存失败则停止并记录 `blocked`。
- 复核原生开发窗口中浏览器按钮 Tab 焦点与功能不变；通知/提醒窗口的透明宿主和快捷键状态以实际可运行覆盖为准，未触发/未运行要分项标明。
- T002：`SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri --features e2e no_capture -- --nocapture`，以及同配置 `bun run test:tauri --features e2e recording:: -- --nocapture`；确认实际测试数非零。
- T003：`bun test e2e/fixtures/f9-focus.test.ts e2e/fixtures/f9-focus-checks.test.ts`、`/usr/bin/swift e2e/helpers/macos-f9-focus.swift --self-test`、`bun run bindings:check`、`bun run typecheck` 与既有 F9 三份组件测试（`app/notification-panel/page.test.tsx`、`app/shortcut-reminder/page.test.tsx`、`components/browser-sidebar.test.tsx`，合计 61 项）；不恢复已删除的 `shortcut-guide.test.tsx`。
- T001：local-edition/cached 的 `bun run build:tauri:e2e` 后执行 `bun e2e/fixtures/f9-focus.ts`。启动前只读权限预检；运行中两次断言 capture_session_running=false，隔离库 frames/audio_chunks/ui_events 前后均为 0；窗口/AX/真实 child attach 可观察后才发键。
- 起点必须为父 Chat 工具栏的 Browser address 输入，AX 确认后用真实 Shift+Tab 到 Back，再正反向经过五个控件；亮暗主题各存窗口截图与逐步 AX 证据。权限窗、AX/截图不可用或无采集门槛失败则立即 blocked，不扩写截图框架、不改产品行为。
