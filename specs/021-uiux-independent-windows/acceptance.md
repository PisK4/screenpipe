# Acceptance: SDD 008 F9 独立窗口与快捷键呈现边界

## 状态

- 当前状态：部分通过；截至 2026-11-20 本轮续验，真实 WebView 按键焦点检查仍为 `blocked`，T030/F9 T001 未完成。
- WorkTree：`feature/uiux-interaction-states`。
- 原始基线：`89a36a074046ebe9937a990cc17b57e664ab5eaa`（T030 开始时的 T029 提交）；本轮续验基线为 `a68789d344f585a020ad6280a8c958f6d524cce6`，相关未提交源码差异见下文。
- 已核对当前窗口布局、浏览器侧栏及快捷键指南调用方。
- 下表保留此前构建、组件和 owned-browser 冒烟的历史结果。本轮另以官方队列完成 local-edition E2E 构建，但临时探针没有证明目标窗口可见或子 WebView 已挂载，也没有焦点断言；退出码 0 不计作真实焦点验收。另发现 `no-recording` 未关闭 UI 事件采集，因此停止再次启动，详见续验记录。

## T030 检查记录

| 需求/场景 | 检查与精确命令 | 环境、代码与结果 | 证据、限制和下一步 |
|---|---|---|---|
| FR-001：独立窗口声明 | 检查 `app/notification-panel/layout.tsx`、`app/shortcut-reminder/layout.tsx`、对应页面与其 Tauri/Rust 调用方；`git diff 89a36a074046ebe9937a990cc17b57e664ab5eaa -- apps/screenpipe-app-tauri/app/notification-panel/layout.tsx apps/screenpipe-app-tauri/app/shortcut-reminder/layout.tsx apps/screenpipe-app-tauri/components/shortcut-guide.tsx apps/screenpipe-app-tauri/components/browser-sidebar.tsx` | passed；T030 未修改这些窗口、尺寸或快捷键文件 | 两个独立窗口保留透明宿主声明；快捷提醒继续读取现有快捷键状态。静态核对不证明原生透明度或窗口几何 |
| FR-002：快捷键指南与浏览器按钮 | `bun x vitest run --config vitest.config.ts app/notification-panel/page.test.tsx app/shortcut-reminder/page.test.tsx components/browser-sidebar.test.tsx components/__tests__/shortcut-guide.test.tsx` | 在 `apps/screenpipe-app-tauri` 运行；4 个文件、67 项通过，退出码 0。`bun run typecheck` 退出码 0 | 覆盖组件行为和类型；jsdom 不验证 WebView 的原生键盘焦点 |
| FR-003：官方 Tauri 开发构建 | `env -u SCREENPIPE_DEV_USE_PROD_DATA PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run dev:tauri` | 通过仓库官方机器级队列；`debug-dev` 编译退出码 0，之后启动了此 WorkTree 的 `target/debug-dev/screenpipe-app`。为避开已占用的 1420 和安装版 bundle 标识，开发期间临时使用 1427 和隔离标识；任务结束后配置已还原 | 启动日志确认隔离数据目录 `/Users/pis/.screenpipe-dev`、API 端口 3130；未使用生产数据。开发进程已用 Ctrl-C 停止，构建队列和临时配置已恢复 |
| FR-003：本 WorkTree WebView 焦点 | 通过 CUA 桌面应用目录按名称选择正在运行的 Screenpipe 窗口 | blocked；可见辅助功能树只列出窗口中的通用 HTML 内容项，没有暴露可定位的 Web 按钮或焦点状态 | 没有把辅助功能树或既有安装版观察当作 Tab 焦点、焦点环或窗口几何的验证 |
| FR-003：官方 E2E 测试二进制 | `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e` | passed；仓库机器级构建队列已取得构建槽位；前端导出与 `debug-dev`/`e2e` Rust 编译完成，退出码 0 | 构建有既存 Next 动态依赖提示和 Rust 未使用代码警告；仅将 Tauri 生成的四份 `src-tauri/gen/schemas/` 差异还原，未留下生成文件改动 |
| FR-003：现有原生 owned-browser 冒烟 | `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" SCREENPIPE_E2E_SEED=onboarding,no-recording bun run test:e2e -- --spec e2e/specs/owned-browser.spec.ts` | passed；真实 macOS Tauri/WebKit WebDriver：2 项通过、1 项因平台条件跳过，退出码 0 | 只证明原有导航/隐藏冒烟正常，不检查按键焦点或焦点环 |
| FR-003：本地工具栏 Tab 焦点探测 | 同一隔离 E2E 配置下尝试打开 BrowserSidebar、按 Tab 并读回 `document.activeElement` | blocked；打开真实浏览器标签后，Rust 将子 WebView 加到 `home` 窗口，WebKit WebDriver 随即返回 `No window could be found`；无法从父 WebView 读焦点并截图 | 探测代码未保留在仓库，不将失败尝试当作测试通过。真实目标 WebView 的按键焦点与焦点环仍待可保留父窗口句柄的原生验收方式 |

## 2026-11-20 续验：本地版构建与桌面观察

### 版本、修改范围和环境

- WorkTree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/uiux-interaction-states`；HEAD `a68789d344f585a020ad6280a8c958f6d524cce6`；核对时 `Master-2` 为 `042e4a9e9a663e1f880f6506ebb87485a9d9ba59`。没有 rebase、合并、安装、推送或发布。
- 环境：macOS `27.0.1`（`26A434`）、arm64、WebKit WebDriver `605.1.15`。桌面权限只读预检返回 `AX=true ScreenCapture=true KeyPosting=true`；没有更改系统键盘偏好或 OS 授权。
- 此前 E2E 二进制虽有成功构建记录，但编译输出未启用 `screenpipe_local_edition`；不将其作为本次 local-edition 待测包，也不否定其历史冒烟结果。
- 本轮首次 local-edition 构建因 GT 提取的 5 处非字面量调用失败，退出码 1。将 `ui(condition ? "A" : "B")` 改为 `condition ? ui("A") : ui("B")`：`components/activity-ledger.tsx` 的详情开关 `aria-label` 一处，`components/settings/connection-detail-viewport.tsx` 与 `pipe-detail-viewport.tsx` 的详情开关 `aria-label` 和可见文字各两处。原有源文案、条件和点击行为不变；这三份文件是此次构建时相对 HEAD 的全部产品源码差异，保留为未提交修改。首次只修 `aria-label` 后的预检仍因另外两处可见文字失败（退出码 1）；补齐后才取得以下成功结果，未用 `--ignore-errors`。
- 本轮没有改 BrowserSidebar、窗口 Rust/Swift、Tauri 命令、权限、持久化、依赖或录制代码。构建产生的四份 `src-tauri/gen/schemas/` 差异已单独恢复；临时桌面探针已移除。

下列构建、预检和前端检查均从 `apps/screenpipe-app-tauri` 执行：

| 检查 | 精确命令 | 实际结果 |
|---|---|---|
| 本地版 i18n 预检 | `env -u SCREENPIPE_DEV_USE_PROD_DATA SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare` | passed，退出码 0；zh-CN 前端 `5799/5975`、原生 `359/359`，ja 前端 `0/5975`、原生 `0/359`；仍有英语回退警告 |
| 官方 local-edition E2E 构建 | `env -u SCREENPIPE_DEV_USE_PROD_DATA SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e` | passed，退出码 0；取得机器级队列槽位，前端导出和 `debug-dev`/`e2e` 原生编译完成，随后释放槽位；有既有 Next/Tailwind/Rust 警告 |
| 三份构建修复的定向回归 | `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx components/settings/__tests__/connection-detail-viewport.test.tsx components/settings/__tests__/pipe-detail-viewport.test.tsx` | passed，3 文件、68 项（62 + 3 + 3），退出码 0 |
| F9 本轮组件复验 | `bun x vitest run --config vitest.config.ts app/notification-panel/page.test.tsx app/shortcut-reminder/page.test.tsx components/browser-sidebar.test.tsx components/__tests__/shortcut-guide.test.tsx` | passed，4 文件、67 项（6 + 42 + 15 + 4），退出码 0；仅组件边界，不证明原生焦点 |
| 类型检查 | `bun run typecheck` | passed，退出码 0；构建修复后和临时探针清理后均执行 |
| 差异格式检查 | `git diff --check`（WorkTree 根目录） | passed，退出码 0；暂存区为空，生成 schemas 无差异，临时探针和无关桌面截图均已移除；不能替代行为验收 |

待测二进制为 `src-tauri/target/debug-dev/screenpipe-app`，修改时间 `2026-11-20T21:44:09+0800`；前端 `out/home.html` 为 `21:42:40+0800`，均晚于源码修复。`rg -n '^cargo:rustc-cfg=screenpipe_local_edition$' src-tauri/target/debug-dev/build/screenpipe-app-85085533dc040c04/output` 返回第 3 行实际启用标记（不是 `rustc-check-cfg` 声明）。`shasum -a 256 src-tauri/target/debug-dev/screenpipe-app` 返回：

```text
839954bfd30c9053e4c3a7f288f807662eac3ac343a2dd0b20c4ef9a9cf417ca
```

### 两次临时探针：退出状态与验收状态分开

两次均使用独立数据根和端口，未启动 AI 对话或导航外部网站。fixture 为内联合成页：

```text
data:text/html,<title>focus-probe</title><a href='about:blank'>Focus target</a><button>Second target</button>
```

1. 第一次命令（退出码 1）：

```bash
env -u SCREENPIPE_DEV_USE_PROD_DATA \
  SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_E2E_SEED=onboarding,no-recording SCREENPIPE_E2E_PERSIST_APP_LOGS=true \
  SCREENPIPE_PORT=3059 SCREENPIPE_FOCUS_PORT=11536 SCREENPIPE_E2E_WEBDRIVER_PORT=4447 \
  SCREENPIPE_E2E_EXTERNAL_CHAT_HOME=/Users/pis/.screenpipe-f9-e2e-20261120-2208/external-chat-home \
  SCREENPIPE_E2E_DATA_DIR=/Users/pis/.screenpipe-f9-e2e-20261120-2208/data \
  PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  bun run test:e2e -- --spec e2e/specs/zz-sdd008-f9-browser-focus-probe.spec.ts
```

App 启动，但 worker 因 `../helpers/test-utils.js` 不导出 `waitForWindowUrl` 而未能加载 spec（正确导出位于 `../helpers/tauri.js`）。结果为 `0 passed, 1 failed`，没有焦点观察。

2. 修正导入和临时脚本后，第二次命令（退出码 0）：

```bash
env -u SCREENPIPE_DEV_USE_PROD_DATA \
  SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_E2E_SEED=onboarding,no-recording SCREENPIPE_E2E_ALLOW_ACTIVATION=1 \
  SCREENPIPE_E2E_PERSIST_APP_LOGS=true \
  SCREENPIPE_PORT=3061 SCREENPIPE_FOCUS_PORT=11538 SCREENPIPE_E2E_WEBDRIVER_PORT=4448 \
  SCREENPIPE_E2E_EXTERNAL_CHAT_HOME=/Users/pis/.screenpipe-f9-e2e-20261120-2218/external-chat-home \
  SCREENPIPE_E2E_DATA_DIR=/Users/pis/.screenpipe-f9-e2e-20261120-2218/data-2218 \
  PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  bun run test:e2e -- --spec e2e/specs/zz-sdd008-f9-browser-focus-probe.spec.ts
```

该探针只调用 `showWindow("Chat")`、切到 `/chat`、调用 `owned_browser_navigate` 并等待 150 秒；没有可见性、挂载、Tab 顺序或焦点环断言。报告的 `1 passing (2m 37.7s)` 只表示这些步骤未抛错，**不证明真实子视图挂载或目标窗口收到键盘输入**。可复核的日志节选为：

```text
2026-11-20T14:22:21.197593Z Successfully converted chat window to panel
2026-11-20T14:22:33.202588Z renderer probe cancelled because its window is not visible label=chat visibility=Ok(false)
Spec Files: 1 passed, 1 total (100% completed) in 00:02:38
Stopping app...
[exited with code 0]
```

### 桌面实测边界与原因核对

- 第二次 App PID 为 `48941`；按此 PID 的 on-screen `CGWindowListCopyWindowInfo` 查询只找到窗口 `53371`，标题 `screenpipe`、layer 0、`X=-326, Y=144, Width=158, Height=149`。这不是已确认可见的目标 Chat/BrowserSidebar，不能按其坐标发键。
- 对该窗口执行 `screencapture -x -l 53371 e2e/screenshots/00-chat-before-focus.png`，退出码 1，输出 `could not create image from window`。查询该 PID 的 `AXFocusedUIElement` 返回 `AX_status=-25212`，未取得角色或可辨名称；由于挂载本身未确认，这也不证明挂载后的 AX 行为。
- 一次全屏截图虽成功，但没有目标 Screenpipe 窗口且含无关桌面内容；未纳入 Git 或验收附件，收尾已移除该文件。没有向未确认的窗口发送鼠标操作、Tab 或 Shift+Tab，因而没有焦点环截图。
- 静态核对发现探针有两个前置问题，而非已证实的产品焦点缺陷：`src-tauri/src/window/show.rs` 的 Chat 首次创建分支使用 `.visible(false)`，panel 初始化只配置行为；既有窗口的再次显示分支才执行 `order_front_regardless()`。此外探针导航未传 owner，`lib/owned-browser-ownership.ts` 的 `isForeignNavigation` 明确拒绝 owner 为空的事件，`components/browser-sidebar.tsx` 使用此校验保护会话所有权。`owned_browser_navigate` 返回成功不能代替浏览器侧栏可见或子视图挂载断言。
- 工具栏源码顺序是 Back → Forward → 地址输入 → macOS Cookie → Reload；此为静态顺序，**不是本轮实测的 Tab 顺序**。本轮没有重跑历史已知失败的挂载后父窗口 `document.activeElement` 读取，也没有增加绕开会话、权限或窗口所有者的产品逻辑。

### `no-recording` 的隔离缺口与停止条件

两次 App 日志均显示 `recording disabled (vision + audio)`，但随后仍有 `Starting UI event capture` 和 `UI event recording started successfully`；第二次日志还有向隔离数据库写入 `ui_events` 的记录。此前将此种子理解为“全部采集关闭”是不准确的：本轮视觉和音频已禁用，**UI 事件采集实际启动过**，不能宣称完全无录制。

原因由当前源码确认：`src-tauri/src/e2e/seeds.rs` 的 `no-recording` 仅设置 `disable_audio`/`disable_vision`；`crates/screenpipe-engine/src/recording_config.rs` 的 `to_ui_recorder_config()` 将 `enabled` 硬编码为 `true`。macOS 的 `capture_session.rs` 仍检查实际 Accessibility 授权，未为本轮绕过 OS 权限。未找到可在这份二进制启动前关闭全部采集的现有配置；启动后调用 `stop_capture` 无法保证启动阶段不采集。

因此不再重启探针、不改录制代码、不扩展原生窗口命令，也不改系统授权来凑验收。本轮临时 spec 已移除；以下隔离数据目录保留，可能含 UI 事件，**不是可公开分享的焦点 fixture**：

- `/Users/pis/.screenpipe-f9-e2e-20261120-2208/data`，runId `31236-mwp26qal-clfw6j`。
- `/Users/pis/.screenpipe-f9-e2e-20261120-2218/data-2218`，runId `48700-mwp2ioke-6j6eod`。

本机原始日志另存于 `/private/tmp/claude-501/-Users-pis-workspace-intelligence-creator-intelligence-repos-external-screenpipe/88f874a4-1caf-4734-a371-2af23002b264/tasks/`（`bn4mw5ulr.output`、`brd1ld8ey.output`、`bqbbpw1ri.output`、`b1hookxj4.output`、`bidwpgehp.output`、`bwwzzx2ju.output`）；上述命令、结果及关键节选已写入本文件，不能仅凭临时日志长期存在来证明验收。App 持久日志在各隔离数据根的 `app.log`。

收尾进程核对：两次 launcher/App 均已退出；先前 PID `32146` 的隔离 bun 子进程也已不在，无需重试曾被拒绝的终止命令。`lsof -nP -iTCP:3059 -iTCP:11536 -iTCP:4447 -iTCP:3061 -iTCP:11538 -iTCP:4448 -sTCP:LISTEN` 无匹配（退出码 1）。安装版仍是 PID `1437`、启动时间 `Wed Nov 18 23:32:23 2026` 的 `/Applications/screenpipe.app/Contents/MacOS/screenpipe-app`；没有重启或替换该实例。

### 续验结论与下一步

- 本轮通过：local-edition 编译与身份核对、i18n 预检、3 文件 68 项构建修复回归、F9 4 文件 67 项组件复验和类型检查。
- 本轮受阻：真实 BrowserSidebar 子 WebView 挂载后的可见焦点环、Tab/反向 Tab 顺序和 AX 名称仍未观察到；T030/F9 T001 保持未勾选，不因临时 spec 退出码 0 改变状态。
- 后续须先通过独立有界任务提供并验证启动前全采集关闭的隔离 fixture；再用真实前台会话/owner 及可见窗口打开侧栏，从既有独立 Search 窗口核对实际子视图状态。确认目标 PID、窗口边界、可截图和键盘目标后，才按真实 Tab/Shift+Tab 保存窗口级证据。不得绕过会话所有权，不增加产品窗口/录制改动来掩盖测试工具问题。
- 本轮未完成 T030，未创建完成提交。三份构建修复仍未提交；若另行提交，应与 F9 验收结论区分，不能把构建通过写成原生焦点通过。

## Master-2 续验

### 基线与安全边界

- 实施 WorkTree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/sdd008-master2`，分支 `feature/sdd008-master2`；基线 `a372d9e79674da78712b9a6127280017608b80ee`，与本轮核对的 `Master-2` 相同。
- 本节只记录该基线，不覆盖上文旧 `feature/uiux-interaction-states` 的历史记录和测试数字。未提交、推送、合并、安装或发布。没有启动正式安装实例、读取正式数据库或录制真实用户内容。最后核对正式实例为 PID `30410`（2026-11-21 14:42:22 启动）；先前观察到的 PID `1437` 已变化，原因未知，本轮没有触碰该实例。
- 隔离 run 各自使用随机 `f9-*` run ID、新 run-owned 临时目录、端口 HTTP `3065`/Focus `11540`/WebDriver `4452` 和 `onboarding,no-recording,no-capture`。只写合成聊天，不执行 Provider 对话或外部网页导航。
- `no-recording` 本身只关闭视觉与音频；本轮另使用 feature-only `no-capture`，在意图入口与 `CaptureSession::start` 阻断整个采集会话。生产录制、窗口、权限、owner 校验和激活策略均未修改。
- 新建目录的现有 App 启动行为仍包括 Pi 依赖安装、MCP prewarm、更新检查和共享 cache 中的 disk usage 文件写入；没有做 air-gap 测试，因此不声称 App 完全无网络或只写隔离根。

### 代码、静态回归与构建

以下命令在本 WorkTree 的 `apps/screenpipe-app-tauri` 执行，JS/TS 使用 Bun。构建复用项目的官方 native queue，未直接对 `src-tauri` 运行裸 Cargo/Tauri。

| 检查 | 命令 / 实际结果 |
|---|---|
| F9 原生组件 | `TZ=UTC bun run test:vitest app/notification-panel/page.test.tsx app/shortcut-reminder/page.test.tsx components/browser-sidebar.test.tsx`：3 文件、61 项通过。旧 ShortcutGuide 已被 SDD 007 删除，不把旧四文件/67 项当作当前结果。 |
| fixture 与无采集证据 | `bun test e2e/fixtures/f9-focus.test.ts e2e/fixtures/f9-focus-checks.test.ts`：2 文件、14 项通过、95 个 expect。覆盖启动配置、隔离端口、manifest/索引路径和符号链接拒绝、API 错误与非零计数、cleanup blocked 和 PNG 物理尺寸。 |
| Swift 桌面外自检 | `/usr/bin/swift e2e/helpers/macos-f9-focus.swift --self-test`：通过；不查询桌面、不请求权限、不截图、不发送事件。 |
| 应用绑定 | `bun run bindings:check`：当前树 1 项通过，退出码 0；未执行 bindings 生成。 |
| App 类型检查 | `bun run typecheck`：退出码 0。 |
| E2E 全目录类型检查 | `bun x tsc --noEmit -p e2e/tsconfig.json`：退出码 2，43 条基线诊断；本轮输出与基线仅有联合类型成员顺序的显示差异，排序归一后 43 条完全一致，F9 文件没有新增诊断。不能记为 typecheck 通过。 |
| no-capture 原生测试 | `bun run test:tauri --features e2e no_capture -- --nocapture`：退出码 0，3 项匹配通过（含 2 项新 no-capture 单测及 1 项既有测试）；官方队列完成。 |
| recording 回归 | `bun run test:tauri --features e2e recording:: -- --nocapture`：退出码 0，27 项通过，不能沿用旧 WorkTree 的 53 项数字。 |
| local-edition E2E build | `env -u SCREENPIPE_DEV_USE_PROD_DATA SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e`：官方队列成功，`Finished debug-dev profile`，退出码 0；二进制 SHA-256 `d8dd4a4a437f7082a31bab7a190ab97a52eab8ac68b9a46cc7684ceb98fde146`。一次此前尝试因 PATH 无 cargo 失败，后加入既有工具链 PATH 后成功；队列曾等待另一任务后正常取得槽位。 |

### 原生隔离运行结果

精确运行命令：`bun e2e/fixtures/f9-focus.ts`，连续运行两次；均使用不同 fresh root，复用上表 SHA 对应的 local-edition 二进制。第一轮在激活窗口前因 fixture 假设旧 `<root>/db.sqlite` 失败。源码检查确认当前数据库使用 `storage.json` 指向 `storage/<generation>/index.sqlite`，macOS 活库使用 `unix-excl` 独占锁；fixture 随后改为验证清单/索引路径，并通过同一 App 的隔离认证 `/raw_sql` 只读聚合查询，不另开 SQLite 连接。

第二轮在路径与身份守卫拆分后继续运行至原生观察。每次 `assertNoCapture` 都先检查 `capture_session_running=false`，再经 `/raw_sql` 查询：采集表 `frames`、`audio_chunks`、`ui_events` 三表存在；三个计数均为 0。激活前检查两次，异常清理阶段又复查一次，全部 HTTP 200、全部零行。日志有 `Server started without capture`，未发现采集启动成功信息。说明该 run 的受检采集入口/表在这些时点未启动/为空，不外推到其他运行路径。

最终 runId 为 `f9-af1cd79e-f43f-4cd6-89d4-6a95b7903d09`，数据根为 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/screenpipe-f9-focus-f9-af1cd79e-f43f-4cd6-89d4-6a95b7903d09`，PID `44737`，Chat windowId `59239`。本轮证据留在该目录的 `f9-native-focus/evidence.json`，隔离根保留不删；关键截图归档至 [`evidence/master2/00-light-chat-before-tab.png`](evidence/master2/00-light-chat-before-tab.png)，SHA-256 `93085c5ef8e600ae4f8cd5989ffbbc3ac71169662ed7732820ce8701c3dd7754`。

真实 Chat 原生查询返回 `visible=true`、`minimized=false`、`keyWindow=true`、`onActiveSpace=true`、`activationAllowed=true`，窗口物理尺寸 `2200×1600`，scaleFactor 2。Swift AX 已枚举到 Chat 的 `AXWebArea`，并识别 “New browser tab” 为 `AXButton`；窗口图物理像素大小匹配，图中可见 Chat 与右侧 BrowserSidebar 初始空面板。**这不是焦点验收图**：图中没有被验证的键盘焦点环，也不能代替子 WebView attached 状态。

探针在首个定向点击前以真实系统前台守卫阻断，错误为：`App 尚非系统前台进程：目标=44737 前台=Optional(36523)`。同一 App 日志明确记录 `Setting activation policy to Accessory (e2e — non-activating test run)`。因此没有向该窗口发送点击、Tab 或 Shift+Tab；没有验证真实 child WebView 挂载、地址栏角色、完整工具栏 AX 名称、正反向顺序或暗色主题焦点环。未放宽前台检查、未更改 App activation policy，也未尝试以进程内 keyWindow 或图片代替系统前台输入条件。后续若要完成，须有隔离且获准的激活测试方式；不以牺牲真实输入目标验证为代价。

修复后的 Swift helper 已把 run owner 标记、App PID 文件、可执行路径和系统前台 PID 拆分检查，并允许 macOS `/private/var` 与 `/var` 表示相同真实路径。当前最终尝试证明路径、owner、PID 与二进制身份检查可通过；具体阻塞为系统前台 PID 不匹配。

清理结果：测试 App 已退出；`3065`、`11540`、`4452` 均无监听进程；E2E schemas 与产品绑定无残留生成差异；`git diff --check` 通过。正式安装实例未触碰。

### 浏览器 mock 证据与限制

本轮使用 localhost browser mock 和合成 fixture，不涉及用户录制数据。已观察到的交互证据不等于全视觉验收：Ask before 缺少可比较的 source/output 场景，后补点击被遮挡；若干存档图片实际主题与文件标签不吻合；一张 integrated Workflows 图被迁移 modal 遮挡，`/dev/workflows-ux` 也不是 desktop 集成模式；controls 的 pressed/focus-visible 初始采样坐标无效，后续有成功复验，但不得将失败图记为通过；Activity 640 的焦点归还源码为 requestAnimationFrame 路径，存在一次单帧 false 观察，后续等待复验通过。独立检查也发现 Activity/Meeting/Pipes/Connections 指定四视口无水平溢出，但这不补足 Ask before/Browser Sidebar WebKit 焦点或真实桌面 Workflows 主题证据。临时 browser 图片未全部复制为本轮长期证据；只归档了上面的 F9 原生 Chat 初始图。

## 状态结论

- T002（`no-capture` 启动前隔离入口）实施与原生定向测试完成。
- T003 的隔离状态观察、E2E ACL、helper、fixture 和静态单测就绪；两次真实隔离运行已到达无采集门槛，最终运行可观察真实 Chat/AX，但由于系统前台不匹配，未完成完整 F9 行为。按当前任务定义，T003 不视为全部结束，直到该 fixture 的剩余行为得到证据或明确由后续任务承担。
- T001 与父 SDD 008 T030 均保持未勾选：真实子 WebView attach、正反向 Tab 顺序、亮暗焦点环均未验证。截图只证明窗口内容及 AX 可见性的一部分。
- 不将 F9 `blocked` 记为 T030 通过；也不因组件测试、E2E build、测试退出结果或纯静态顺序更新任务状态。


- 续验基线：`4eee677835aa1a7430f18febb63e2fec5db3047a`。三份 GT 构建修复已独立提交为 `7ea1acd96`，旧阻塞记录已提交为 `4eee67783`；上节的“未提交”描述保留为当时状态。
- 用户批准的例外仅用于 E2E：新增显式 `no-capture` token，不扩大旧 `no-recording` 的视觉＋音频语义，不修改生产默认设置或共享 engine。
- `e2e/seeds.rs` 提供完整 token 判断与意图钳制；`RecordingState::set_capture_intent` 保留 deferred/recovery cancel、search-only 和用户暂停条件，只在 E2E 中压低采集意图。`CaptureSession::start` 在 channel、音频重配和所有任务创建前使用同一 seed 兜底拒绝。
- 已核对 `main.rs` 一处及 `recording.rs` 三处 `CaptureSession::start` 和各 setter 调用：正常启动复用既有 server-only 分支；未修改 main、认证、server-access、持久化结构或产品窗口行为。

原生检查均在 WorkTree 的 `apps/screenpipe-app-tauri` 运行，公共前缀为：

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
export SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached
unset SCREENPIPE_DEV_USE_PROD_DATA
```

| 检查 | 精确命令 | 实际结果 |
|---|---|---|
| 宿主只读权限预检 | `/usr/bin/swift -e 'import ApplicationServices; import CoreGraphics; print("AX=\(AXIsProcessTrusted()) KeyPosting=\(CGPreflightPostEventAccess()) ScreenCapture=\(CGPreflightScreenCaptureAccess())")'` | 退出码 0；`AX=true KeyPosting=true ScreenCapture=true`；未请求权限或发送事件，不证明目标 App 的 AX 可观察性 |
| TDD 红测 | `bun run test:tauri --features e2e no_capture -- --nocapture` | 退出码 101；新增测试引用尚未实现的 predicate，E0432；官方队列正常取得并释放 |
| 首次绿测 | 同上 | 退出码 0；1 项新增 token 测试＋1 项既有 `safe_review_action_contains_no_captured_content` 通过；当时尚无意图 truth-table 测试 |
| 状态查询编译失败 | 同上 | 退出码 101；同树尚未提交的 T003 查询使用 `{error}` 格式化无 Display 的 `tauri_nspanel::Error`，E0277；已改为 Debug 格式，并改为主线程 oneshot＋有界异步等待及 Tauri physical geometry |
| 最新隔离单测与 E2E 编译 | `bun run test:tauri --features e2e no_capture -- --nocapture` | 退出码 0；主 binary `3 passed`：新增 `no_capture_matches_only_explicit_token`、`no_capture_only_suppresses_requested_capture` 两项均执行，另有上述既有测试；两个 integration binaries 各 0 匹配，不当作新增覆盖。官方队列持有 1m34s 后释放 |
| 录制入口回归 | `bun run test:tauri --features e2e recording:: -- --nocapture` | 退出码 0；主 binary `53 passed`，包括暂停、取消、恢复、生命周期锁和存储退出回归；两个 integration binaries 各 0 匹配。官方队列持有 8s 后释放；保留既有 unused/dead-code 警告 |

T002 的配置及入口支持已完成；**尚未启动新轮 App**，没有把单测当作运行时无采集证明。T003 的 fixture 必须在任何桌面激活前验证 `capture_session_running=false` 及隔离库 `frames/audio_chunks/ui_events` 均为 0，结束后复查。T001 与父 T030 仍未勾选，也没有新的真实按键或焦点环证据。

## 未运行平台与限制

- 通知和快捷提醒窗口的真实透明合成及 macOS 窗口几何：not-run；本 Task 未修改其宿主或几何逻辑。
- Windows、Linux 与 VoiceOver：not-run。
- E2E 隔离种子 `no-recording` 仅关闭视觉和音频，UI 事件采集实际启动过；没有验证正式录制可靠性。此次原生运行也不验通知/快捷提醒窗口透明合成、窗口尺寸或真实快捷键不抢焦点。
