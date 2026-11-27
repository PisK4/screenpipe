<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G04/G05/G06 批次七：macOS 截图流、引擎 WebSocket 路由与 Live Text 桥职责复核

基线：当前计划分支 HEAD `8837d2885681a387b18bfacbe6293517e5429f31`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C207 / C179 / C080 reviewed + keep**。本次是静态结构复核，未运行 Cargo、Swift、Tauri、App、真实截图、WebSocket、VisionKit、窗口服务器或平台流程；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-screen/src/screenshot_privacy/stream.rs` 857 行（11 项文件内测试）、`crates/screenpipe-engine/src/routes/websocket.rs` 830 行（5 项文件内测试）、`apps/screenpipe-app-tauri/src-tauri/swift/livetext_bridge.swift` 899 行（无文件内测试）。
- C207 另核对父模块 `screenshot_privacy.rs`、公开失效面 `lib.rs:96-175`、producer `macos.rs` 与 `core.rs`/`event_driven_capture.rs` 的 owner 生命周期；C179 另核对 `server.rs` 的路由与 cancel→drain 顺序、`streaming.rs`/`browser.rs`/`connections_api.rs` 的复用；C080 另核对 `livetext_ffi.rs` 的 extern 块、`livetext.rs` 的 Tauri 命令、`build.rs` 的单文件 Swift 编译与 C stub 回退、`livetext-stress` 的 3 项子进程测试。
- caller 用根目录 `rg` 核对 Rust、Swift、App、engine、examples 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置、构建脚本或测试；没有启动 App、Swift 编译器、VisionKit、ScreenCaptureKit、WebSocket 服务、真实窗口服务器或真实采集。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C207 `crates/screenpipe-screen/src/screenshot_privacy/stream.rs` — reviewed + keep

**Interface 与调用方**

- macOS-only 模块由 `screenshot_privacy.rs:29` 声明为 `pub(crate) mod stream`，`:34` re-export `own_source as own_cached_source` 与 `SourceOwner as CachedSourceOwner`。
- 公共/半公共面：
  - 生命周期：`SourceOwner`（`:37`）、`own_source`（`:44`）、`Drop`（`:52`）、`Slot`（`:71`）、`slot`（`:138`）、`suspend`（`:158`）、`close`（`:166`）、`invalidate`（`:177`）、`invalidate_all`（`:184`）、`sequence`（`:191`）、`existing_slot`（`:200`）、`restart_deferred`（`:211`）、`release_after_idle`（`:220`）、`request_release`（`:224`）、`recently_used`（`:264`）。
  - 原生接收：`NativeFrame`（`:278`）、`State`（`:285`）、`Shared`（`:325`）、ObjC `Receiver`（`:340`）、`DelegateImpl`（`:353`）、`OutputImpl`（`:374`）。
  - 取帧：`Key`（`:417`）、`NativeStream`（`:423`）、`Drop`（`:432`）、`source`（`:457`）、`start`（`:554`）、`frame`（`:558`）、`wall_timestamp`（`:636`）、`native_fps`（`:657`）、`frame_rate`（`:664`）。
  - 常量：`START_GRACE` 30 秒（`:28`，`pub(super)`）、`IDLE_RELEASE_GRACE` 60 秒（`:30`，`pub(crate)`，被 `lib.rs:151` 直接引用）、`STOP_COOLDOWN` 5 秒（`:32`）、`CONSENT_STOP_COOLDOWN` 60 秒（`:33`）。
- 生产 caller：
  - `core.rs:167` 与 `event_driven_capture.rs:1052` 在监控任务入口持有 `own_cached_source(monitor_id)` 的 guard，任务是 source 的所有者；
  - `lib.rs:107/115/122/129/143/151/153/170` 的 `stream_invalidation` 公开面调用 `invalidate_all`/`invalidate`/`release_after_idle`/`recently_used`/`sequence`；
  - `macos.rs:285/295/1469/1473/1559` 的 producer 调用 `frame_rate`/`existing_slot`/`start`/`frame`；`macos.rs:2442/2540` 测试直接 `invalidate`；
  - `event_driven_capture.rs:1465/1475/3397` 与 `vision_manager/manager.rs:834` 调用空闲释放；example `screenshot_redaction_probe.rs:47` 持有 owner。
- 文件内 11 项测试（`:668-857`）：PTS 不阻塞已持有帧、缺失原生时间戳不扣留像素、idle 保留像素与时间、过去/未来 PTS 偏移、recording owner 跟随 source 重建、旧任务退出不停止 replacement owner、pause 唤醒 waiter 且不关闭 replacement、单 monitor shutdown 不影响其他 monitor、无效帧率不改变已准入流、start attempt 与 failure cooldown 共同延迟重启、空闲释放等待 grace 且被活动取消。

**职责与关键不变量**

- 单一原生截图源 owner：每个 monitor id 一个 `Slot`，持有唯一的 `SCStream`、serial dispatch queue、ObjC receiver、帧 latch 与 producer 指针。模块 doc 明确它不拥有 HD handles、encoder 或录制节奏；原生回调只保留一个 IOSurface，像素转换仍在既有截图 worker、按保存节奏执行。
- 归属 token：`own_source` 为每次录制会话生成新 token；`SourceOwner` drop 只有仍持有当前 token 时才 invalidate，旧任务退出不能停掉 replacement 的 source。`slot` 可为已移除 id 创建新的 active slot，`close` 先清 `active`、通知 `cancelled`、驱逐 layer，再 disable/drop stream。
- 帧 latch：`State::observe` 对 `Complete` 保存帧、原生 PTS 与接收时间；`Idle` 仅在已有帧时保留像素并更新 PTS；其他状态清空帧。`Shared::disable` 清空状态并通知。回调用 `try_lock`，忙时放弃一次预览更新，绝不阻塞 OS 回调或复制像素；已准入截图由既有 writer 独立保存。
- 时间合同：原生 PTS 是唯一原生时间；`Idle` 也保留 SCK 时间，不用回调到达时间替代。缺失/无效 PTS 返回 `received_at` 并显式标记 `native_timestamp=false`；`wall_timestamp` 同时处理正负偏移（未来 PTS）。
- 启动退避：`start_attempted_at` 在 `stream.start().await` 之前写入，`START_GRACE` 30 秒内不再尝试；失败后 `start_not_before = now + START_GRACE`；`start_deferred_until` 取 attempt 与 cooldown 的最大值。这样外层 native deadline drop 掉 start future 时，下一次 tick 不会重复触发 OS 启动。
- 流停止与重建：`NativeStream::drop` 先 disable shared，再 `remove_stream_output`，保留 receiver 到 native stop completion，并在 output queue 上 fence 后释放；没有 detached stop worker。`frame()` 遇到 `state.error` 时按 `consent::classify_text` 选择 5 秒或 60 秒 cooldown，`suspend` 掉 slot 后返回错误。
- 空闲释放：`release_after_idle` 给 60 秒 grace；`request_release` 先 abort 上一个 release task，运行时不可用时退回立即 invalidate；定时器醒来后检查 `last_used` 与 slot 指针相等，防止把 replacement 关掉。`sequence` 在 stream 尚未 attach 时返回 `None`，因为初始化中的 source 没有回调可监控。

**Depth / deletion test**

- 删除该 Module 会把原生 stream 生命周期、ObjC receiver、帧 latch、owner token、启动退避、帧时间换算与空闲释放推回 `macos.rs` producer、`lib.rs` 的公开失效面和两个录制任务入口；这些正是“持久整屏截图源不能与 HD recorder/encoder 混在一起”的知识，11 项测试通过 `Slot`/`SourceOwner`/`State` 固定了最容易回归的帧与生命周期语义。
- 把 slot/owner、native receiver、时间换算拆成多个文件会让同一份 `Slot`/`NativeStream` 状态跨文件传递，并让 `START_GRACE`/`IDLE_RELEASE_GRACE` 的可见性与锁定顺序分散；没有第二种截图源策略、第二个 native stream 实现或第二个 owner 消费者需要独立 seam。文件内的分区是同一协议的不同阶段，不是不相关 job。

**Behavior clues（不在本项修复）**

- C207-B1：`START_GRACE` 是 `pub(super)`，`IDLE_RELEASE_GRACE` 是 `pub(crate)` 且被 `lib.rs` 引用；调整常量时 `lib.rs` 的 legacy stream 释放也依赖同一值。
- C207-B2：`own_source` 的 token 只防“旧 owner drop 停掉 replacement”；它不阻止同一任务内替换 source 后旧 `NativeStream` 的 drop 关闭自己的 shared，两者靠 `slot.stream` 当前指针与 `active` 区分。
- C207-B3：OS 回调的 `try_lock` 失败会丢弃该次预览更新，这是有意的无阻塞合同；不能把回调改成阻塞锁来“保证每次预览”。
- C207-B4：`Idle` 只更新 PTS/接收时间，不替换已有帧；`Blank`/`Suspended`/`Stopped`/未知状态会清空帧。`wall_timestamp` 允许未来 PTS，返回的时间可能晚于 `Utc::now()`。
- C207-B5：失败 cooldown 由 `consent::classify_text` 决定 5 秒或 60 秒；`suspend` 只移除 stream，不关闭 slot，下一次 `frame()` 会重新走 `source`。
- C207-B6：`release_after_idle` 在无 tokio runtime 时立即 invalidate；有 runtime 时用弱引用与指针相等双重检查，避免旧 release 任务关闭 replacement。
- C207-B7：`sequence` 是“流已 attach”才有的单调计数，`None` 同时表示“尚未创建”和“正在初始化”；调用方不能把 `None` 当作流已死的唯一证据。

**风险与下一步**

- 真实 ScreenCaptureKit、macOS 权限/consent、窗口服务器、显示器热插拔、真实空闲释放、帧时间偏移与 App/engine 长运行均未验证；11 项测试为静态核对，acceptance 仍 not-run。
- 该模块是 macOS-only，非 macOS 树中不存在；不能据本批静态阅读宣称其他平台验收。
- 保持单一 native source owner；若未来出现第二种截图源、独立 native receiver 实现或非 monitor 级 owner，再以具体变化重定 seam；B1..B7 不在本项顺手修。

## C179 `crates/screenpipe-engine/src/routes/websocket.rs` — reviewed + keep

**Interface 与调用方**

- 公共/半公共面：
  - 连接治理：`MAX_WEBSOCKET_CONNECTIONS = 100`（`:110`）、`EVENTS_WEBSOCKET_PING_INTERVAL = 15s`（`:111`）、`WEBSOCKET_CALLBACK_SHUTDOWN_GRACE = 1s`（`:113`）、`WebSocketLifecycle`（`:118`，`new` `:124`、`on_upgrade` `:131`、`from_extension` `:158`、`spawn` `:164`、`spawn_detached` `:178`、`cancelled` `:192`、`cancel` `:196`、`close_and_wait` `:200`）、`WsConnectionGuard`（`:214`）、`try_acquire_ws_connection`（`:231`）。
  - 事件流：`EventsQuery`（`:263`）、`audio_event_allowed`（`:269`）、`ws_events_handler`（`:283`）、`handle_socket`（`:303`）。
  - 其他路由：`ws_health_handler`（`:371`）、`handle_health_socket`（`:389`）、`ws_metrics_handler`（`:424`）、`handle_metrics_socket`（`:681`）、`ws_meeting_status_handler`（`:441`）、`handle_meeting_status_socket`（`:630`）、`ws_meeting_overlay_handler`（`:463`）、`send_meeting_overlay_message`（`:480`）、`send_meeting_overlay_snapshot`（`:490`）、`handle_meeting_overlay_socket`（`:529`）。
- 生产 caller：
  - `server.rs:77-78` 导入五个 handler 与 `WebSocketLifecycle`；`:514/516` 创建并作为 `Extension` 注入；`:559/562` 在 graceful shutdown 中先 `cancel` 再 `close_and_wait`；`:1284-1288` 注册 `/ws/events`、`/ws/health`、`/ws/meeting-overlay`、`/ws/meeting-status`、`/ws/metrics`；`:1299` 的 deprecated `/browser/ws` 别名也读取同一 `Extension`；`ws_connection_count` 在 `server.rs:173` 定义、`:663` 初始化。
  - `streaming.rs:30/367-371/388` 复用 `WebSocketLifecycle`、`try_acquire_ws_connection` 与 `WsConnectionGuard`；`browser.rs:35/240-251` 复用 lifecycle；`connections_api.rs:27/3053` 的 browser bridge wrapper 复用 lifecycle。
  - 生命周期合同由 `server.rs:1571` 的 `graceful_shutdown_waits_for_upgraded_websocket_cleanup` 直接守卫；`streaming.rs:981/986/1144` 的测试针对帧流 payload，不是本文件的 handler。
- 文件内 5 项测试（`:733-829`）：受保护事件流只放行音频、ping 间隔非忙等、meeting delta/final 归一化、同 item_id 跨设备可区分、空/无 meeting 事件被丢弃。

**职责与关键不变量**

- 单一 WebSocket 路由适配层：五个 handler 都遵循“先取连接 slot，再 `on_upgrade`，回调内用 `lifecycle.spawn` 启动读写子任务，`biased` 先响应 shutdown”的形状。`WebSocketLifecycle` 是 Axum detached upgrade callback 与子任务的唯一追踪器：`on_upgrade` 在 Axum spawn 之前取 token，shutdown 不会看到空 tracker；shutdown 时最多等 `WEBSOCKET_CALLBACK_SHUTDOWN_GRACE` 1 秒，低于 ServerCore 的 3 秒 HTTP drain 预算；`spawn` 返回 `AbortOnDropHandle`，`spawn_detached` 丢弃 handle 但仍受 tracker/shutdown 约束。
- 连接上限是硬合同：`try_acquire_ws_connection` 用 `compare_exchange` 原子占用 100 个 slot，超过即返回 503；`WsConnectionGuard` 在 drop 时 `fetch_sub`，早退/panic/升级失败也会释放。必须在上 upgrade 之前 acquire，否则拒绝路径不会占用计数。
- `/ws/events` 的隐私合同：`state.db.protected_reads_enabled()` 为真时只发送 `audio_event_allowed` 显式列出的音频事件，未知未来事件一律丢弃；受保护客户端发来的消息被忽略，不能通过该 socket 向内部 bus 注入事件；非保护客户端仍可注入 `ScreenpipeEvent`。`images=false` 时从 `ocr_result`/`ui_frame` 删除 `image` 字段；所有出站 JSON 经过 `timezone::localize_json_string`。
- meeting overlay 合同：先订阅 status/delta/final 三个 stream，再查初始 status；status 之后发送最多 50 条最近 transcript（`MEETING_OVERLAY_SNAPSHOT_LIMIT`，`:40`），查询失败发送空 snapshot 而不是关闭；delta/final 只在 `active_meeting_id` 匹配时发送；`item_id` 是 provider 按连接编号，mic 与 system audio 可撞 id，客户端必须用 device + item_id 去重。
- 其他流：health 每 5 秒跑一次 `health_check`；metrics 每 500ms 只读 atomic 计数；meeting-status 先发初始 status，再转发 `meeting_status_changed`；所有循环都有 `lifecycle.cancelled` 分支与 socket 关闭/错误退出。

**Depth / deletion test**

- 删除该 Module 会把连接上限、guard、upgrade 追踪、shutdown drain、ping、保护态事件过滤与 meeting overlay 的初始快照合同推回 `server.rs`、`streaming.rs`、`browser.rs` 和 `connections_api.rs`；这些正是“HTTP 服务器关闭时不能留下仍能访问旧 pool 的 handler”的知识，`server.rs:1571` 的测试与 5 项文件内测试固定了其中最关键的部分。
- 五个 handler 共用同一个 `WebSocketLifecycle`、`try_acquire_ws_connection`、`WsConnectionGuard` 与 ping 间隔；按 handler 拆成五个文件会让 cap/guard/lifecycle 成为四个文件的共同前置，把同一 upgrade/drain 协议拆散，是浅层化而不是增加深度。meeting overlay 是最像独立 job 的一段，但它仍共用同一连接上限、lifecycle 与 15 秒 ping，DTO 也只在此文件消费；没有第二种 WebSocket 生命周期或第二个连接计数实现需要 seam。

**Behavior clues（不在本项修复）**

- C179-B1：`audio_event_allowed` 是显式 allowlist，受保护模式会丢弃未知事件；新增音频事件必须同步加入，否则客户端静默收不到。
- C179-B2：meeting overlay 在查 snapshot 前先订阅三个事件流；查询失败只发空 snapshot。`MEETING_OVERLAY_SNAPSHOT_LIMIT=50` 是回放边界，不是数据库查询上限。
- C179-B3：`handle_meeting_status_socket` 在 `:669` 另写了一个 `Duration::from_secs(15)`，与 `EVENTS_WEBSOCKET_PING_INTERVAL` 数值相同但不是同一常量；修改 ping 间隔时要同时核对两处。
- C179-B4：`try_acquire_ws_connection` 在达到上限时用 `error!` 记录并返回 503；`compare_exchange` 竞争失败会重试，计数使用 `SeqCst`。
- C179-B5：非保护客户端可以通过 `/ws/events` 发送任意可反序列化的 `ScreenpipeEvent` 并注入 bus；受保护客户端完全忽略入站消息。这是既有双模式合同，不是无条件开放。
- C179-B6：`WebSocketLifecycle::from_extension(None)` 会创建未注入的默认 lifecycle，只在本连接内协调；只有 `server.rs` 注入 `Extension` 的路径才受全局 cancel/drain 管理。
- C179-B7：`on_upgrade` 的 shutdown 分支 `biased` 优先；回调若在 shutdown 时仍在运行，最多等 1 秒后丢弃。HTTP drain 的 3 秒预算依赖这个 1 秒上限。
- C179-B8：meeting overlay 的初始 status 查询失败会直接 return，不发送任何帧；客户端应把“没有首帧”当作可重连状态。

**风险与下一步**

- 真实 Axum/hyper upgrade、浏览器/前端 WebSocket 客户端、受保护录制模式、连接上限竞争、shutdown drain、meeting overlay 实时事件与 Windows/Linux 均未运行；5 项文件内测试与 `server.rs` 的 graceful shutdown 测试为静态核对，acceptance 仍 not-run。
- 保持单一 lifecycle + 连接 guard + handler 适配层；若未来出现第二种 WebSocket 生命周期、独立连接计数或非 engine 的 handler 复用，再以具体变化重定 seam；B1..B8 不在本项顺手修。

## C080 `apps/screenpipe-app-tauri/src-tauri/swift/livetext_bridge.swift` — reviewed + keep

**Interface 与调用方**

- 14 个 `@_cdecl` C ABI 入口：`lt_free_string`（`:19`）、`lt_is_available`（`:382`）、`lt_init`（`:394`）、`lt_analyze_image`（`:470`）、`lt_prefetch`（`:547`）、`lt_update_position`（`:584`）、`lt_highlight_ranges`（`:682`）、`lt_clear_highlights`（`:723`）、`lt_hide`（`:743`）、`lt_destroy`（`:765`）、`lt_set_guard_rect`（`:801`）、`lt_debug_applied_frame_id`（`:845`）、`lt_debug_selected_text`（`:863`）、`lt_remove_guard`（`:879`）。
- 私有实现：
  - `windowKey`（`:27`）把 nil/空指针映射为 `""`，每个 window-scoped 入口都用它取实例；
  - `ClickGuardView`（`:38`）的 `hitTest` 返回 nil，让点击穿透到下方 WKWebView；
  - `mainThreadPreservingFocus`（`:51`）在 main queue 执行块并恢复 first responder；
  - `AnalysisBox`（`:64`）跨线程转交 analysis；
  - `LiveTextShared`（`:75`）持有单例 analyzer、30 项 path-keyed LRU（`:101`）、ephemeral URLSession（`:132`）、`loadImage`（`:142`）与 `analyzeImage`（`:169`）；
  - `LiveTextInstance`（`:194`）是每窗口状态机：overlay、host contentView、pending/current/applied frame id、highlight terms/frame、guard views；
  - `LiveTextRegistry`（`:336`）按 window label 管理实例，`instance`/`existing`/`remove`/`isEmpty`。
- 生产 caller：
  - `livetext_ffi.rs:13-73` 的 `extern "C"` 块逐项声明同一 ABI，注释明确每个 window-scoped 入口第一参数是 host window label；
  - `livetext.rs` 的 Tauri 命令 `livetext_is_available`（`:192`）、`livetext_init`（`:211`）、`livetext_analyze`（`:278`）、`livetext_prefetch`（`:349`）、`livetext_update_position`（`:370`）、`livetext_highlight`（`:403`）、`livetext_clear_highlights`（`:428`）、`livetext_hide`（`:446`）、`livetext_set_guard_rect`（`:466`）调用 `livetext_ffi`；`livetext.rs:331` 只有 1 项 Rust `LatestSlot` 单元测试，不覆盖 Swift 桥。
  - `build.rs:22-99` 用 `swiftc -emit-library -static -whole-module-optimization` 编译这一个 `.swift` 文件为 `liblivetext_bridge.a`；Swift 文件缺失、VisionKit SDK 缺失或 `swiftc` 失败时走 `build_livetext_stub`（`:104-169`）生成 C stub；`:692` 在 macOS 构建中调用。
  - `livetext-stress` 是独立 `[workspace]`（`Cargo.toml:1-5`），不进入 App 构建；`tests/stress.rs:7/25/42` 三项子进程测试分别跑 race stress、window scope、frame scope，退出码 3 视为环境跳过。
- 文件内 0 项 Swift 测试；3 项 stress/scope 测试与 1 项 Rust `LatestSlot` 测试均未运行。

**职责与关键不变量**

- 单一 Swift/ObjC bridge：VisionKit、AppKit、ImageAnalysisOverlayView、NSWindow 指针只能在这一侧使用；Rust 侧 `livetext_ffi.rs`/`livetext.rs` 只做 ABI 声明、命令编排、worker 串行化与字符串释放，无法承接 Swift 对象状态。
- 每窗口隔离：所有 window-scoped 入口以 window label 取 `LiveTextRegistry.existing`，未知窗口返回错误而不是创建 hidden 实例；只有 `lt_init` 创建。`lt_init` 清理的是本窗口旧 overlay/guards，不会碰其他窗口；`lt_destroy` 先移除 registry 条目，再在 main thread 移除 guards/overlay，只有 registry 为空时才 `dropAnalyzer()`，避免其他窗口重新付模型加载成本。
- 帧身份：analysis 先 `setPending(analysis, frameId)`，不立即上屏；`lt_update_position` 只在 `takePending(matching:)` 匹配当前 frame 时应用，空 id 视为 wildcard；`retireApplied(ifDifferentFrom:)` 在像素已切到别的帧时撤掉 applied analysis，但保留 pending。`lt_update_position` 在主队列块里再次检查 `appliedFrameId`，防止等待期间被更新。
- 高亮：`lt_highlight_ranges` 先保存 `(terms, frameId)` 请求；若 analysis 尚未上屏则直接返回 0，等 `lt_update_position` 在正确帧上重新应用。`applyHighlightTerms` 必须用 `overlay.text` 的 `Range<String.Index>`，不能用 `analysis.transcript` 的索引实例；`lt_debug_selected_text` 读 `selectedText` 而不是 `selectedRanges.count`，因为清空后 range 数组仍可能回显旧值。
- 共享与缓存：analyzer 单例只在最后一个窗口 destroy 时释放；LRU 以 image path 为键，两个窗口显示同一帧共享分析结果；`lt_prefetch` 只填共享缓存，不设置 pending、不碰 overlay。
- 主线程/焦点：`lt_init` 由 Rust `run_on_main_thread_safe` 调用，Swift 用 `MainActor.assumeIsolated`；`mainThreadPreservingFocus` 保存并在块后恢复 first responder，避免 overlay 抢搜索框焦点；guard views 通过 `ClickGuardView` 的 `hitTest=nil` 让点击穿透，`lt_set_guard_rect`/`lt_remove_guard` 异步投递到 main queue。
- 超时：`loadImage` 对 HTTP 使用 10 秒 `DispatchSemaphore` 同步等待，本地路径用 `NSImage(contentsOfFile:)`；`analyzeImage` 在 `Task.detached` 中跑 VisionKit，也用 10 秒上限，避免 GCD 饱和时无限阻塞。调用方必须保证这些同步入口不在 main thread 执行；Rust 侧用单 worker `LatestSlot` 串行化。
- 平台门控：overlay init/analyze/hide/destroy/guard 需要 macOS 13；highlight/clear/selectedText 需要 macOS 14；`lt_is_available` 还要求 `ImageAnalyzer.isSupported`。不可用时返回负错误码或空字符串。

**Depth / deletion test**

- 删除该 Module 会把 VisionKit analyzer、overlay 生命周期、per-window registry、pending/applied frame 作用域、highlight 请求、guard view、焦点恢复与 LRU 缓存推回 Rust Tauri 命令或前端；这些都是只能在 Swift/ObjC 侧完成的知识，Rust 侧无法替代。`livetext-stress` 的 3 项子进程测试正是通过 C ABI 固定 window/frame scope 与 race 行为。
- 按“共享 analyzer / 每窗口状态 / 入口函数”拆成多个 Swift 文件不会缩小 C ABI，也不会减少跨文件共享：`LiveTextInstance` 的 `stateLock` 保护同一组字段，`LiveTextShared` 被所有入口引用，`ClickGuardView` 与 `mainThreadPreservingFocus` 是 instance 的实现细节。更重要的是，`build.rs` 只编译 `swift/livetext_bridge.swift` 一个文件并链接一个静态库；拆分需要同步改构建脚本与 C stub，收益只是文件更短，不是更深或更可测。没有第二种 Live Text 实现或第二个 Swift bridge 消费者。

**Behavior clues（不在本项修复）**

- C080-B1：ABI 在三处重复：Swift `@_cdecl`、`livetext_ffi.rs` 的 extern 块、`build.rs:106-143` 的 C stub。stub 只定义了 9 个符号，缺少 App 实际引用的 `lt_prefetch`/`lt_set_guard_rect`（以及 `lt_debug_*`/`lt_remove_guard`），且 `lt_init`/`lt_analyze_image`/`lt_update_position` 等签名与 Swift/FFI 不一致。链接只看符号名、stub 直接返回 -1，所以这是回退路径的潜在链接/行为漂移；本批未构建，不宣称当前构建失败，也不在结构复核中修。
- C080-B2：`windowKey(nil)` 与空字符串都映射为 `""`，所以 nil/空 label 共用同一个空键实例；这与“nil 不等于空字符串”不同，调用方不能依赖二者区分。
- C080-B3：`lt_update_position` 的 pending 应用是“帧匹配 + 主队列二次检查”；空 frameId 是 wildcard，会应用任何 pending analysis。新增调用方若总传空 id，会退化为旧的“任意 analysis 上屏”行为。
- C080-B4：highlight 请求在 `lt_hide`/`lt_init` 清 analysis 后仍保留，只在 `lt_destroy` 移除实例时消失；这是搜索 modal 开关后命中恢复的合同，不是泄漏。
- C080-B5：analysis 缓存以 image path 而不是 frame id 为键；同一路径的不同帧会被视为同一分析。当前路径/frame 通常一一对应，但缓存语义不是 frame-keyed。
- C080-B6：`lt_set_guard_rect`/`lt_remove_guard` 异步投递，调用返回时 guard 可能尚未安装/移除；依赖同步布局的调用方需自行加主线程同步。
- C080-B7：`mainThreadPreservingFocus` 只在 `contentView.window.firstResponder` 被替换时恢复；若 block 主动改变 first responder，恢复会覆盖该变化。这是防止 overlay 抢焦点的合同。
- C080-B8：`lt_init` 对 `windowPtr` 使用 `takeUnretainedValue`，不 retain NSWindow；Rust 侧必须保证窗口在 overlay 生命周期内存活。
- C080-B9：单文件 Swift 编译是构建合同；拆分文件必须同时改 `build.rs`、C stub 与链接产物。`livetext-stress` 的 `[workspace]` 使其不进入 App 构建，3 项测试是既有验收缺口。

**风险与下一步**

- 真实 Swift 编译、VisionKit/ImageAnalyzer、NSWindow/窗口服务器、overlay 命中、焦点恢复、HTTP 图片抓取、macOS 13/14 门控、stress/scope 子进程测试与 App 原生流程均未运行；acceptance 仍 not-run。
- 保持单文件 Swift bridge + 每窗口状态机；若未来出现第二种 VisionKit 实现、跨平台 OCR bridge，或需要把共享 analyzer/缓存抽成独立 Swift package，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖、配置、构建脚本或测试。
- C207 是 macOS 持久整屏截图源的唯一 owner（native stream + latch + owner token + 退避/空闲释放）；C179 是 engine WebSocket 路由的唯一连接治理/生命周期适配层；C080 是只能在 Swift/ObjC 侧实现的 Live Text bridge，单文件同时是构建合同。三者均不因行数、内部类数量或“看起来有多个 job”拆分。
- 真实 Cargo/Swift/Tauri/App、ScreenCaptureKit、VisionKit、WebSocket、窗口服务器与平台验收均 not-run；三个候选 acceptance 仍 not-run，integration 仍 not-integrated。
