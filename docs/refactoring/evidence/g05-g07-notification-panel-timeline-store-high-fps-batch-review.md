<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05/G07 批次十六：通知面板、时间线状态 owner 与 HD 会话控制器职责复核

基线：当前计划分支 HEAD `003d7b0d43b11f429ec0005b363484cb2313241c`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C003/C043/C159 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C003 / C043 / C159 reviewed + keep**。本次是静态结构复核，未运行 Cargo、TS、Vitest、React、Tauri、SQLite、WebSocket、ffmpeg、真实采集或真实会议；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/app/notification-panel/page.tsx` 898 行（1 个测试文件 6 项 Vitest）、`apps/screenpipe-app-tauri/lib/hooks/use-timeline-store.tsx` 885 行（直接 store 测试 2 项；另有纯 helper/策略测试，见下文）、`crates/screenpipe-engine/src/high_fps_controller.rs` 976 行（29 项文件内测试）。
- C003 另核对 `commands.rs:3405/3575/3629-3634/3721-3724` 的窗口创建与事件发送、`app/layout.tsx:296` 的 utility window 判定、`lib/utils/is-primary-window.ts:10` 的隐藏窗口说明、`lib/hooks/use-notification-panel.ts` 与 `lib/notifications/actions.ts` 的动作 DTO/执行器分工、`components/notification-handler.tsx:14`；C043 另核对 12 个非测试导入方与 5 个 mock 测试、`timeline-store-logic.test.ts`（22 项纯函数）、`timeline-liveness.test.ts`（`evaluateTimelineLiveness`）；C159 另核对 `routes/capture.rs`、`routes/starred.rs`、`server.rs`、`vision_manager/manager.rs`、`event_driven_capture.rs:1690-1710`、`hd_recorder.rs`、`recording_config.rs`、App 的 `server_core.rs:938-1018` 与 `health.rs:1728-1770`、`tray.rs`、engine binary。
- caller 用根目录 `rg` 核对 Rust crate、App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、WebSocket、SQLite、ffmpeg、真实采集或构建。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C003 `apps/screenpipe-app-tauri/app/notification-panel/page.tsx` — reviewed + keep

**Interface 与调用方**

- 公共面：默认导出的 `NotificationPanelPage`（`:93`）。模块内：`NotificationPayload`（`:40`，id/type/title/body/actions/autoDismissMs/overlayScale/pipe_name/source_session_id/source_message_id/source_url）、`NotificationDismissReason`（`:54`）、`windowForDeeplink`（`:57`）、`openNotificationLink`（`:64`）、`notificationClipboardText`（`:89`）、`hide`（`:116`）、`handleAction`（`:132`）、`openSource`（`:271`）、`copyNotification`（`:290`）。
- 输入合同：监听 Tauri 事件 `notification-panel-update`（`:311`），payload 是 JSON 字符串；Rust 在 `commands.rs:3575/3721-3724` 向窗口 `notification-panel` 发送，窗口在 `commands.rs:3405/3629-3634` 创建。`use-notification-panel.ts` 的 `showNotificationPanel` 也走同一事件路径。
- 动作合同：typed action 交给共享执行器 `executeNotificationAction`（`lib/notifications/actions.ts`，支持 pipe/chat/api/deeplink/link/meeting_join/source/dismiss）；`copy` 留在面板本地；legacy 字符串动作 `open_timeline`/`open_chat`/`restart_recording` 在 `:190-194` 用 `showWindowActivated`。
- 宿主合同：`app/layout.tsx:296` 把 `/notification-panel` 标为 utility window；`is-primary-window.ts:10` 说明它是常驻隐藏 webview，与 chat 共享根布局但不得渲染全局 UI。
- 测试：`app/notification-panel/page.test.tsx` 6 项 Vitest，通过 mock 的 Tauri 事件/localforage/动作执行器覆盖：单次关闭与工具/反馈按需展开、远程图片只显示 alt、options 打开时暂停过期、会议 split card 分发 join + HD、join 运行中立即关闭、关闭 join card 后显示采集失败。Windows e2e `windows-user-journey.spec.ts:833-846` 断言面板渲染 POST 通知（本机未运行）；`notification-viewer-link.spec.ts:161` 明确不再切换面板断言渲染，只验证 `/notifications` 持久化。

**职责与关键不变量**

- 单一 job：通知面板窗口的渲染与动作分派宿主。它把 Rust 推来的 JSON 变成可操作的紧凑卡片，并维护该窗口自己的瞬态 UI 状态（历史、倒计时、展开面板、复制反馈、会议卡、反馈组件）。
- 历史合同：每次收到通知写入 localforage `notification-history`，最多 100 条（`:322-334`）；这是面板本地历史，不是后端 notification ledger（后者归 C061）。
- 倒计时合同：`autoDismissMs ?? 20000`；`<= 0` 是“常驻”哨兵，进度固定 100、不除零（`:356-363`）；新通知用 `notificationEpoch` 重启计时，即使面板已可见；hover 或 options/feedback 展开暂停，50ms interval 计算剩余进度，另有 `totalMs + 2000` 的 safety timeout 兜底 Windows 计时器节流（`:353-414`）。
- 动作合同：typed action 统一走 `executeNotificationAction`，成功或失败都会关闭面板；`meeting_join` 先关闭再执行；screen detail 失败时再弹一条 12s 警告通知（`:159-184`）。`copy` 必须留在本地以显示 `copied` 状态（`:147-157`）。
- 呈现合同：`isMeetingNotificationCard` 分支直接渲染 `MeetingJoinNotification`（`:420`）；普通卡片过滤 `dismiss` 动作后渲染（`:428`），Markdown 使用 `notificationUrlTransform`，viewer 链接经 `openNotificationLink` 先尝试 `openScreenpipeViewerLink`（`:64-70`）；options 面板提供复制/来源/反馈/管理。
- 窗口合同：`hide` 只调用 `hideNotificationPanel`，不销毁窗口；解析失败只 `console.error`，不崩溃（`:311-341`）。

**Depth / deletion test**

- 删除该 Module 会把事件解码、本地历史、倒计时/暂停、动作分派、会议卡分支与 Markdown/查看器链接推回 `commands.rs` 的窗口命令、`notification-handler.tsx` 或共享动作执行器；这些调用方不应各自维护“面板怎么显示、何时关闭、历史存哪里”。
- 6 项测试通过组件公共 interface（渲染 + 事件注入 + 动作点击）固定了最容易静默回归的关闭/暂停/会议卡语义；测试面与 interface 一致。文件长是因为一个窗口的完整视觉状态机，不是多个不相关 job；没有第二种通知面板实现需要内部 seam。

**Behavior clues（不在本项修复）**

- C003-B1：本文件在 `:40` 自己声明 `NotificationPayload`，`actions` 用 `actions.ts` 的完整 `NotificationAction` 联合；而 `use-notification-panel.ts:12-25` 又声明了一个更窄的 `NotificationAction` 子集（pipe/api/deeplink/dismiss）。这是两个 DTO，新增动作类型时必须同步，否则 `showNotificationPanel` 的类型会漂移。
- C003-B2：`autoDismissMs <= 0` 是常驻哨兵；改成“0 立刻关闭”会破坏 API/pipe 的持久通知用法。
- C003-B3：新通知必须重启倒计时；只依赖 `visible` 会让第二条通知继承第一条的剩余时间。
- C003-B4：options/feedback 打开与 hover 都暂停；safety timeout 在 hover/interacting 时也不关闭，避免用户操作中被抢走。
- C003-B5：typed action 失败仍关闭面板，只记录 `console.error`；这是既有取舍，不要让失败把面板永久钉住。
- C003-B6：`meeting_join` 先关闭再执行；普通 typed action 执行后才关闭，顺序不要合并。
- C003-B7：legacy 字符串动作使用 `showWindowActivated`，因为 macOS 面板是 NonActivating NSPanel；换成普通 `show_window` 无法置前。
- C003-B8：面板历史最多 100 条且只存摘要字段；它不是通知中心/后端 ledger 的来源。
- C003-B9：`notification-viewer-link.spec.ts` 刻意不切换面板断言渲染（CI 上会拿到旧通知或自动消失）；面板渲染的 e2e 断言只在 Windows journey 中。

**风险与下一步**

- 真实 Tauri 事件、窗口创建/隐藏、localforage、剪贴板、会议 join、React 渲染与 Windows e2e 未运行；6 项测试为静态核对，acceptance 仍 not-run。
- 保持单一通知面板窗口实现；若未来出现第二种面板宿主（例如独立通知中心复用同一卡片）、动作 DTO 真正分叉，或面板历史迁到后端，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C043 `apps/screenpipe-app-tauri/lib/hooks/use-timeline-store.tsx` — reviewed + keep

**Interface 与调用方**

- 公共面：`useTimelineStore`（`:129`，zustand create），`TimelineState`（`:88`）暴露 frames/frameTimestamps/isLoading/loadingProgress/error/message/currentDate/websocket/sentRequests/newFramesCount/lastFlushTimestamp/isConnected/hasCachedData/pendingDateSwap/pendingNavigation，以及 `setPendingNavigation`（`:146`）、`loadFromCache`（`:171`）、`clearFramesForNavigation`（`:200`）、`hasDateBeenFetched`（`:225`）、`flushFrameBuffer`（`:238`）、`connectWebSocket`（`:331`）、`fetchTimeRange`（`:710`）、`fetchNextDayData`（`:795`）、`onWindowFocus`（`:836`）。
- 模块级状态（全部是该单例 store 的实现细节）：frameBuffer、flushTimer、progressUpdateTimer、requestTimeoutTimer/requestRetryCount、reconnectTimeout/reconnectAttempts、isConnecting、lastMessageAt/livenessTimer、currentWsId、hasLoggedTimelineDisconnect、cacheSaveTimer；常量 `FLUSH_INTERVAL_MS=500`、`PROGRESS_UPDATE_INTERVAL_MS=500`、`MAX_SILENT_RETRIES=5`、`RETRY_DELAY_MS=2000`、`REQUEST_TIMEOUT_BASE_MS=5000`、`REQUEST_TIMEOUT_MAX_MS=60000`、`MAX_REQUEST_RETRIES=5`、`TIMELINE_STREAM_FRAME_LIMIT=2500`、`RECONNECT_BASE_DELAY_MS=2000`、`RECONNECT_MAX_DELAY_MS=30000`、`LIVENESS_CHECK_INTERVAL_MS=10000`、`LIVENESS_STALE_THRESHOLD_MS=45000`、`CACHE_SAVE_DEBOUNCE_MS=2000`（`:23-86`）。
- 生产 caller（12 个非测试文件）：`app/overlay/page.tsx:105`、`lib/timeline-navigation.ts:18`、`components/meeting-notes/replay-strip.tsx:542`、`lib/hooks/use-timeline-data.tsx:22`、`components/activity-ledger.tsx:1436`、`lib/hooks/use-current-frame.tsx:14`、`components/chat/markdown-block.tsx:234`、`components/deeplink-handler.tsx:80`、`components/rewind/timeline.tsx:199/389/1016`、`components/rewind/native-timeline.tsx:345/350/435`。另有 5 个测试以 mock 形式引用。
- 测试归属：直接运行真实 store 的只有 `use-timeline-stream-completion.test.ts` 2 项（真实 `useTimelineStore` + 假 WebSocket + fake timers，覆盖 stream_complete 与请求超时）；`__tests__/timeline-store-logic.test.ts` 22 项是 bun:test，测 `timeline-frame-merge`/`timeline-frame-navigation` 纯函数，不测 store；`timeline-liveness.test.ts` 测独立 `evaluateTimelineLiveness` 策略模块。不能把 22 项算作 store 覆盖。

**职责与关键不变量**

- 单一 job：时间线流状态 owner。WebSocket 生命周期、500ms 帧缓冲、缓存读写、日期导航、请求重试、连接退避与 liveness watchdog 都服务同一份 `frames/currentDate` 状态，调用方只订阅 selector/action。
- 缓存合同：`loadFromCache` 只接受“今天”的缓存；缓存日期不是今天时清空 frames、`currentDate` 始终 today、`isLoading=true`（`:171-198`）。不会把用户带回旧日期。
- 缓冲合同：WS 消息进 frameBuffer，`flushFrameBuffer` 每 500ms 合并；`pendingDateSwap` 时整批替换而非合并，并清请求超时/重试计数（`:238-260`）；缓存写入 2s debounce。
- 请求合同：`fetchTimeRange` 以 `startIso_endIso` 为键去重；WS 未 OPEN 时 5 次 500ms 递增重试；发送后 5s 起指数退避到 60s，最多 5 次；无帧或仍在 date swap 才重试，否则保留错误/空状态（`:710-793`）。
- 连接合同：`isConnecting` 防重入；`currentWsId` 使旧 socket 回调失效；重连保留现有 frames（optimistic），只重置请求/连接状态；`onerror` 静默重试最多 5 次（2s），`onclose` 无限指数退避 2s→30s×1.5；liveness watchdog 每 10s 检查，45s 静默强制重连（`:331-708`）。
- 焦点合同：`onWindowFocus` 总是回到今天、清 `pendingNavigation`，清理今天/旧日期的 sentRequests；socket 存活则请求当天，zombie/closed 则重置退避并重连（`:836-883`）。
- 导航合同：`fetchNextDayData` 用 `findNearestDateWithFrames` 找最近有帧的日期（最多向前 365 天），由 `pendingDateSwap` 衔接新日期第一批帧（`:795-834`）。

**Depth / deletion test**

- 删除该 Module 会把 WS 重连/退避、liveness、500ms 合帧、请求去重/超时、缓存只在今天生效、日期切换与焦点恢复推回 12 个调用方（overlay、主时间线、activity ledger、chat Markdown、replay strip 等）；每处都要复制同一套状态机，且这些调用方共享同一份 `frames` 与 `currentDate`，分散后无法保持一致。
- 文件内多个定时器/计数器看似可拆，但它们围绕同一状态机的原子切换（`pendingDateSwap`、`sentRequests`、frameBuffer、socket id）耦合；拆成 cache/navigation/socket 子模块会把这些不变量变成跨模块协议，却只有一个 consumer，不增加 depth。2 项真实 store 测试 + 纯 helper/liveness 测试覆盖了关键策略，但集成路径仍需 acceptance。

**Behavior clues（不在本项修复）**

- C043-B1：缓存只在同一天生效；恢复旧日期缓存会让用户在启动时看到过期时间线，现有行为是刻意清空。
- C043-B2：`pendingDateSwap` 的首批帧必须 replace；改成 merge 会混入前一天帧。
- C043-B3：`sentRequests` 的键是 ISO range，不是日期；窄窗口与全天请求必须区分。
- C043-B4：请求“无帧才重试”；已有帧但请求超时不应无限重试，否则会覆盖正常显示。
- C043-B5：重连保留 frames 是 optimistic 行为；清空会让 overlay/主窗口闪空。
- C043-B6：liveness watchdog 区分 document hidden 与 reconnect scheduled；不要在隐藏页或已安排重连时再叠一次连接。
- C043-B7：`onWindowFocus` 的 zombie 判定用 45s 静默阈值；只检查 `readyState===OPEN` 会把休眠后的死 socket 当作可用。
- C043-B8：模块级可变状态意味着这是单例 store；测试必须用 `setState` 重置，不能创建第二个实例。
- C043-B9：直接 store 测试只有 2 项；其余 22 项是纯函数/策略测试，不能当作 WS/缓冲/重连的端到端覆盖。

**风险与下一步**

- 真实浏览器 WebSocket、重连退避、liveness、缓存/localforage、React 渲染与日期导航未运行；2 项直接 store 测试为静态核对，acceptance 仍 not-run。
- 保持单一时间线流状态 owner；若未来出现第二个非时间线 consumer 需要复用同一 socket、缓存格式需要独立版本化，或导航拆成独立路由状态，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C159 `crates/screenpipe-engine/src/high_fps_controller.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：常量 `MIN_INTERVAL_MS=33`（`:53`）、`DEFAULT_INTERVAL_MS=100`（`:57`）、`MAX_MEETING_DURATION=4h`（`:62`）、`MAX_TIMER_DURATION=2h`（`:65`）、`MIN_TIMER_DURATION=60s`（`:68`）、`PREWARM_WAIT=30min`（`:74`）、`STALE_MEETING_FALLBACK=30min`（`:80`）；类型 `SessionKind`（`:85`：Meeting/Timer/Starred/PrewarmPending）、`DefaultMode`（`:106`：Ask/Always/Never）、`HighFpsSnapshot`（`:146`，含 `effective_interval_ms` `:170`）、`HighFpsController`（`:176`）。
- 公共方法：`new`（`:197`）、`snapshot`（`:216`）、`start_meeting_session`（`:289`）、`start_prewarm_pending_session`（`:339`）、`try_upgrade_pending_to_meeting`（`:360`）、`extend_session`（`:384`）、`start_timer_session`（`:404`）、`set_starred_session`（`:423`）、`stop_session`（`:443`）、`handle_meeting_ended`（`:463`）、`set_default_mode`（`:484`）、`set_interval_ms`（`:489`）、`set_in_meeting`（`:502`）。
- 生产 caller：HTTP `routes/capture.rs:32/121-185`（GET/start/extend/stop/settings）、`routes/starred.rs:181/215-225`（star lease）；engine `server.rs:233/294/411-415/710`、`vision_manager/manager.rs:276/740-799`、`event_driven_capture.rs:1690-1710`、`hd_recorder.rs:94-123/315/379`、`recording_config.rs:226/421-423`、`bin/screenpipe-engine.rs:1024-1116/1384`；App `server_core.rs:938-1018`（构造、meeting_started/ended 订阅、Always 自动开始）、`capture_session.rs:155`；tray 经 `health.rs:1728-1770` 轮询 `/capture/hd`。前端设置页与通知动作只经 HTTP。
- 文件内 29 项测试（`:507-976`）：`tests` 模块 28 项 + `starred_tests` 1 项。覆盖空闲、会议/计时器/预热生命周期、时长 clamp、显式停止、替换、interval clamp、默认模式、stale click 与 App event-flag 回归、star lease 独立、并发读写一致性。

**职责与关键不变量**

- 单一 job：HD 会话状态机。所有会话都有确定结束条件；控制器只暴露一个合并后的 snapshot，采集循环、HTTP、tray/health 与事件订阅者读同一份状态。
- 惰性过期合同：`snapshot()` 在读取路径上清理过期主会话与 star lease（`:232-256`）；采集循环每 tick 调用 snapshot，读路径就是过期机制，没有后台任务。同一次 snapshot 同时给出 `meeting`（dedup 旁路）与 `effective_interval_ms()`（间隔安装），`event_driven_capture.rs:1690-1710` 要求二者不能分叉。
- 会话绑定合同：Meeting 绑定 `meeting_id`，只在匹配的 `meeting_ended` 或 4h cap 结束；Timer clamp 到 `[60s, 2h]`；PrewarmPending 30min 内等待 `meeting_started`，升级时保留 `started_at` 并换成 4h cap；stale click（不在会议中）降级为 30min Timer。
- starred 合同：`starred` 是独立 slot；结束 star 不能停 meeting/timer；显式 `stop_session` 才同时清两者（`:443-456`）；snapshot 取两者中更晚的 expiry（`:252-255`）。
- App 无 detector 合同：桌面 App 构造 `detector=None`，meeting 由 `meeting_started`/`meeting_ended` 事件经 `set_in_meeting` 驱动；`start_meeting_session` 必须回退到 `event_in_meeting`，否则每次会议都会被当成 stale click 降级为 30min（`:289-316`；回归测试 `:737-773`）。
- 原子性合同：`default_mode`/`interval_ms`/`event_in_meeting` 是原子读；主会话与 star 各自 Mutex；并发测试固定 `active <=> kind/elapsed/remaining` 一致且 interval ≥ 33ms（`:909-959`）。
- 扩展合同：`extend_session` 每次最多 2h，无会话时 no-op；interval 设置立即生效并 clamp 到 33ms。

**Depth / deletion test**

- 删除该 Module 会把会话种类、过期/cap、stale click 降级、prewarm 升级、star lease、默认模式与 interval clamp 推回 `routes/capture.rs`、App/engine 的 meeting 事件订阅、tray/health 与采集循环；这些调用方共享同一份会话状态，分散后无法保证同一 snapshot。
- 29 项测试通过公共 interface 固定了最容易静默回归的 stale click、App event-flag、prewarm 升级、star 独立与并发一致性；没有第二种 HD 控制器实现需要内部 seam。文件长来自状态机分支与回归测试，不是多个不相关 job。

**Behavior clues（不在本项修复）**

- C159-B1：`snapshot()` 的惰性过期是唯一过期机制；把过期移到独立后台任务会改变“读一次就清理”的语义，也会让无 tick 的读者看到过期 active。
- C159-B2：App 构建 `detector=None`；`event_in_meeting` 是唯一 meeting 信号。`app_meeting_session_is_meeting_bound_via_event_flag` 与 `app_stale_click_without_meeting_still_falls_back_to_timer` 是这条回归的护栏，不要把“无 detector 即 stale”当正确行为。
- C159-B3：`meeting_started` 处理顺序是 `set_in_meeting(true)` → `try_upgrade_pending_to_meeting` → 读 `default_mode` → 若 Always 且未绑定则 `start_meeting_session`；顺序变化会影响 stale 判断与自动开始（`server_core.rs:977-1014`）。
- C159-B4：只结束匹配 meeting id 的 Meeting 会话；Timer 与不同 meeting 不受影响；显式 stop 才清一切。
- C159-B5：star lease 结束不能停会议/计时器；snapshot 合并时取更晚 expiry，不是“star 优先”。
- C159-B6：stale click 降级为 30min，而不是 4h；这是防止点了过期通知后留下 4h 幽灵会话的核心保护。
- C159-B7：PrewarmPending 升级保留 `started_at`，只换 kind/expiry；重新计时会让会议前半段失去 HD 覆盖。
- C159-B8：interval clamp 到 33ms、timer clamp 到 [60s,2h]、extend 每次最多 2h；任何“跳过 clamp”的入口都会破坏有界会话。
- C159-B9：App health 每轮轮询 `/capture/hd`，503 时保留上一次缓存；tray 菜单依赖该缓存，不要让 503 清空状态。

**风险与下一步**

- 真实 HTTP 路由、meeting 事件、采集循环、tray/health、视频写入与真实会议未运行；29 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 HD 会话状态机；若未来出现第二种会话来源（例如非会议的外部触发生命周期）、star lease 需要独立持久化，或 tray/health 改为事件推送，再以具体变化重定 seam；B1..B9 不在本项顺手修。
