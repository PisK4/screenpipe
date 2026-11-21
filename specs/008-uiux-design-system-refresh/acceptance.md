# Acceptance: SDD 008 在 Master-2 的收敛与复验

## 状态与边界

- 基线：`Master-2` / `feature/sdd008-master2`，起始 HEAD `a372d9e79674da78712b9a6127280017608b80ee`。
- 本轮目标：将旧 UI/UX 切片中仍适用于 SDD 007/022 后本地版的实现迁入该基线；不以旧分支整文件覆盖当前前端，不恢复登录/订阅/credits、企业门禁、遥测、反馈上传、账号或云同步等已退役入口。
- 代码收敛已完成并完成大部分组件、类型及 mock 回归；**SDD 008 尚未整体验收完成**。T030/F9 真实 WebKit 原生焦点环验收仍开放，T001/T030 不得因测试构建、fixture 自检或静态顺序而勾选。SDD 021 T003 运行 fixture 的结果以本文与 [021 Master-2 续验](../021-uiux-independent-windows/acceptance.md#master-2-续验)为准。
- 本轮未提交、推送、合并、安装或发布；未启动正式安装实例，未采集真实屏幕/音频/键盘内容。F9 仅使用全新隔离数据根、合成聊天与显式 `no-capture` seed。

## 实施范围

已迁入的 F1–F8 适用实现包括共享控件和设计 token、主导航与 Home/Settings、Chat Inspector、Activity/Meetings/Pipes/Connections 局部上下文、焦点与减少动态效果、内容层级/图标及桌面与独立 Workflows 消费者的边界。保留现有本地 Chat、摘要、建议、Pipes、Workflows 与自选 Provider 功能。没有恢复 SDD 007 已退役产品入口，也没有将 Chromium mock 结果描述为原生 App 证据。

复核中发现 `PipeDetailViewport` 与 `ConnectionDetailViewport` 的焦点循环没有区分宽窄窗：宽窗详情栏没有 `role="dialog"`/`aria-modal`，却仍把最后一个可聚焦元素的 Tab 拦回第一个，键盘用户无法离开面板。现改为仅窄窗且打开时生效，并各补一条宽窗离开与窄窗循环的回归测试；窄窗 Escape 与焦点归还逻辑未改。

F9/T003 当前测试支持限定为 E2E feature：`no-capture` 在采集会话创建前阻断 CaptureSession，并限制采集意图；只读 Chat 原生状态查询不进入产品绑定；Swift helper 仅针对本次 run 的 Chat PID/window 检查 AX、窗口身份和前台状态。无障碍、窗口、录制、权限和生产激活策略未为通过测试而放宽。

## 本轮代码与定向验证

本轮 E2E 构建、隔离运行和以下单测均在 `feature/sdd008-master2` WorkTree。JS/TS 使用 Bun。最初基线为 `a372d9e79674da78712b9a6127280017608b80ee`。

| 检查 | 精确命令 / 范围 | 结果 |
|---|---|---|
| App 全量 Vitest | `bun run test:vitest` | 567 个文件通过、1 个跳过；6193 项通过、1 项跳过。 |
| App 定向 Vitest | 38 个变更相关组件/测试文件 | 483 项通过。 |
| F9 三个组件 | `TZ=UTC bun run test:vitest app/notification-panel/page.test.tsx app/shortcut-reminder/page.test.tsx components/browser-sidebar.test.tsx` | 3 文件、61 项通过。已退役的 `components/__tests__/shortcut-guide.test.tsx` 不再存在，旧四文件/67 项结果仅是旧 worktree 历史。 |
| Bun 单测 | `bun run test:bun` | 440 pass、0 fail。 |
| App 类型检查 | `bun run typecheck` | 退出码 0。 |
| 独立 Workflows Web 类型检查 | 对独立消费者验证；临时依赖链接已移除 | 退出码 0。 |
| Workflows CSS 物理副本 | 对源码、App 依赖副本、Web 依赖副本计算 SHA-256 | 三份一致：`99e4c96322ddae5d20578ae0476c21e22bf155f4273289c2bd06078c61c4554a`。后续安装可能重写 node_modules 物理副本，复验需重新核对。 |
| F9 fixture + 检查逻辑 | `bun test e2e/fixtures/f9-focus.test.ts e2e/fixtures/f9-focus-checks.test.ts` | 2 文件、14 项通过、95 次 expect。覆盖隔离端口/seed、manifest 与 symlink/越界路径、raw_sql 响应/认证/零计数、收尾异常与窗口图尺寸。 |
| Swift 不触碰桌面的自检 | `/usr/bin/swift e2e/helpers/macos-f9-focus.swift --self-test` | 通过；自检不查询桌面、不请求权限、不截图、不发事件。 |
| E2E 全目录 TypeScript 检查 | `bun x tsc --noEmit -p e2e/tsconfig.json` | 退出码 2。原始基线与本轮输出均为 43 条诊断、7817 字节；文件 `/private/tmp/screenpipe-sdd008-e2e-types.8LkAAEqx/{before,after-f9-fix,after-path-fix}`。逐行比较仅一处 `acp-backend.spec.ts(986,42)` 联合类型成员顺序不同；对成员顺序归一后完全一致，本轮 F9 文件无新增诊断。另一会话报告 36 条基线诊断、且其 before/after 逐字相同；该差异可能来自不同统计口径或检查时点，尚未调和。本验收引用本机留存且逐字可比的 43 条数据，不称 E2E typecheck 通过。 |
| bindings 检查 | `bun run bindings:check` | 当前树实际 1 项通过，退出码 0；没有运行生成命令。 |
| 快捷键覆盖 | `bun run test:shortcut-overlay` | 260 checks passed。 |
| 原生定向回归 | `bun run test:tauri --features e2e no_capture -- --nocapture` | 退出码 0，3 项通过（包括 2 项新 `no-capture` 测试及 1 项既有匹配）。 |
| 录制入口回归 | `bun run test:tauri --features e2e recording:: -- --nocapture` | 退出码 0，27 项通过；不是旧 WorkTree 文档中的 53 项。官方机器队列持有约 8 秒后释放。 |
| 详情面板焦点边界 | `TZ=UTC bun run test:vitest components/settings/__tests__/pipe-detail-viewport.test.tsx components/settings/__tests__/connection-detail-viewport.test.tsx`，再跑 `TZ=UTC bun run test:vitest components/settings` | 两份文件 10 项通过；settings 全目录 59 文件、434 项通过。宽窗按 Tab 不再被 `preventDefault`，窄窗对话框内正向/反向 Tab 仍循环；随后 `bun run typecheck` 退出码 0。这是 jsdom 事件层证据，不代表真实键盘顺序。 |

**原生构建**由官方队列执行：在 `apps/screenpipe-app-tauri` 使用 `env -u SCREENPIPE_DEV_USE_PROD_DATA SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e`。一次先因 PATH 缺 `cargo` 失败，随后官方队列等待另一 WorkTree 约 3 分 10 秒后成功；`Finished debug-dev profile`，退出码 0，槽位持有约 4 分 29 秒后释放。产物 `src-tauri/target/debug-dev/screenpipe-app` SHA-256 为 `d8dd4a4a437f7082a31bab7a190ab97a52eab8ac68b9a46cc7684ceb98fde146`，构建输出包含 `cargo:rustc-cfg=screenpipe_local_edition`。E2E schema 构建噪声经逐项审阅后只恢复四份生成文件，产品绑定无差异。

## F9 真实隔离 App 尝试

两次运行均只运行专用 `bun e2e/fixtures/f9-focus.ts`，采用各自随机 `f9-*` run ID、新数据根，隔离端口 HTTP `3065`、Focus `11540`、WebDriver `4452`，seed 为 `onboarding,no-recording,no-capture`。App 二进制均为上述构建产物。第一轮因夹具误假设旧 `<root>/db.sqlite` 而在窗口激活前阻塞；该隔离库退出后检查发现新格式 `storage.json` 指向 `storage/<generation>/index.sqlite`，三张采集表存在且为零。第二轮修为校验 hybrid manifest/索引位置，并经运行中 App 的认证 `/raw_sql` 读取计数，避免从外部 sqlite3 打开使用 `unix-excl` 的活库。

### 第二轮首次采集门槛结果

- App 日志记录 `Server started without capture`；两次 `capture_session_running` 查询均为 `false`。
- 两次 `/raw_sql` 都返回 HTTP 200：`frames/audio_chunks/ui_events` 三表存在；三表行数均为 0。结束时又执行一次同样检查，仍全零。
- 真实 App、Chat 窗口和合成 `/chat` 页面已启动；隔离聊天使用合成文本，没有调用 Provider。
- 运行在首次原生 AX observe 时 `blocked`，尚未发送 Tab/Shift+Tab，也没有生成窗口截图；不视为焦点验收。
- 第二轮错误为 `目标不是本 run 拥有的 App`。当时实际窗口状态是 Chat 可见、未最小化、keyWindow、active Space、`activationAllowed=true`，窗口尺寸为物理像素 `2200×1600`。下一版 helper 已把 run owner、PID 标记、可执行文件与系统前台 PID 检查分开并输出实测值，也修复 macOS `/private/var` 与 `/var` 的等价路径比较。该修订目前只通过 fixture 单测与 Swift self-test；需要再次真实运行才能确认守卫结果，不能写成已修好。

首次失败的旧 runId 为 `f9-34522a8c-3bd1-43ed-9c3f-6860828fb68f`；第二轮 `f9-c8413ce3-2963-4187-8c1f-910efa0bc226`。隔离数据均保留。launcher 会在退出后删除 `app.pid`，故事后该文件不存在不是 App 身份失败的独立证据。两轮后检查端口均释放；没有对正式实例执行操作。正式安装实例在本轮早期观察到 PID `30410`（2026-11-21 14:42:22 启动），此前曾观察为 PID `1437`；PID 变化原因未知，本任务未重启/安装/替换正式实例。

即使原生观察守卫通过，真实焦点任务还必须满足：确认系统前台 PID、真实 Chat AX 窗口、BrowserSidebar 子 WebView 已挂载且属于 `chat`、工具栏 AX 名称/角色、正反向真实 Tab 序列，以及亮/暗窗口 PNG 中可见焦点环。PNG 像素尺寸匹配不是视觉通过；截图必须逐张打开并人工检查。Accessor/Accessory 非激活状态若使 App 不能成为系统前台，不得放宽该要求或更改产品激活策略。

## 浏览器合成视觉复验边界

使用 localhost/browser mock 和合成资料复验，不读取真实会话/录制。已观察到的限制：Ask before 缺少可比较的 source/output 场景，后补点击被遮挡；Activity 640 的初次即时读取出现 `focusReturned=false`，另一次带延迟的浏览器 follow-up 记录为 true，但本轮没有把原始复验产物归档到仓库，因此此处不将焦点归还列为稳定通过；共享控件中心点按压与键盘 focus-visible 的 follow-up 数据分别记录 pressed/focusVisible 成功，但初始采样坐标无效，且临时 JSON 未归档，暂不将此项列为持久验收证据；Workflows 一张 integrated 截图被存储迁移 modal 遮挡，若干标记为 light/dark 的图与实际主题不符，开发 Web Workflows 预览不是 desktop 模式。上述受限图不作为完整通过证据；mock 图片和 JSON 仍在本机临时目录，未全部归档到本轮 evidence，不能据此宣称完整视觉验收。

## 非隔离行为与未检查项

- App 新数据根启动会执行现有 Pi 依赖安装、MCP prewarm 与更新检查；还会写 Screenpipe cache 中的 disk usage 文件。未观察到 fixture 发起 AI Provider 对话或外部网页导航，但没有做 air-gap 检验，不能声称 App 启动完全无网络/无根外写。
- 不代表真实录制连续性、实际麦克风/屏幕采集、TCC、Provider/连接授权、生产 API、发布安装、其他 OS 或 VoiceOver 验收。
- 未用真实用户会话填充 fixture；未读取正式 DB；未绕过 SQLite 锁或 privacy/export 规则。
- 本轮浏览器 mock 已见的失效/被遮挡/主题不确定证据不会以退出码或脚本 JSON 中的 success 标记覆盖。

## 最终门槛

当前可确认：F1–F8 适用实现迁入；上述组件与类型边界回归通过；F9 启动前与运行中无采集门槛经隔离 API 验证；当前 Swift 守卫细分后的纯自检通过。

当前不能确认：原生 helper 身份路径修订的实际运行效果、Chat 目标真实 AX、子 WebView 挂载、Tab 顺序、亮暗主题实际呈现或焦点环。

- SDD 008 `T030`：保持未勾选。
- SDD 021 `T001`：保持未勾选。
- SDD 021 `T003`：已勾选，范围为“测试支持与运行 fixture 完成、零采集门槛经真实隔离 API 验证”；真实焦点验收未完成，不计入 T003 的通过范围。
- 整体 SDD 008 不标记为完全验收通过。