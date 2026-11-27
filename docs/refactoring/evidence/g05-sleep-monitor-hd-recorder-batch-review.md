<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05 批次二十：睡眠/锁屏监视器与 HD 录制器职责复核

基线：当前计划分支 HEAD `7a698dfdc23497faf1e5857819256850ce0bc47f`；产品树 `Master-2@e81e5e300`。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C184/C158 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C184 / C158 reviewed + keep**。本次是静态结构复核，未运行 Cargo、AppKit/CoreGraphics、Windows power API、ScreenCaptureKit、ffmpeg、SQLite、Tauri 或真实锁屏/休眠/HD 录制；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/sleep_monitor.rs` 1120 行（13 个测试属性，含 1 项 `#[ignore]` 手动锁屏测试与若干平台条件编译）、`crates/screenpipe-engine/src/hd_recorder.rs` 1005 行（13 项测试，全部位于 `#[cfg(target_os = "macos")] mod macos` 内）。
- C184 另核对 `server_core.rs:645`、engine binary `:872` 的启动点，`routes/health.rs:1560/2098`、`vision_manager/monitor_watcher.rs:485/658/820/995/1256`、`snapshot_compaction.rs:247`、`event_driven_capture.rs:213/1202/1361/3930`、`hd_recorder.rs:301`、`meeting_watcher/audio_process/mod.rs:274`、`meeting_watcher/ui_scan/mod.rs:229` 与 `screenpipe-config/src/screen_lock.rs` 的镜像读取；C158 另核对唯一生产 caller `vision_manager/manager.rs:747-768` 与停止路径 `:819-823`，以及 `high_fps_controller` 的 interval/active 读取。
- caller 用根目录 `rg` 核对 Rust crate 与 App；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、真实锁屏/休眠、ScreenCaptureKit、ffmpeg 或 SQLite。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C184 `crates/screenpipe-engine/src/sleep_monitor.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`observed_sleep`（`:60`）、`screen_unlock_notify`（`:83`）、`display_reconfig_notify`（`:97`）、`display_reconfig_callback_registered`（`:105`，macOS）、`recently_woke_from_sleep`（`:110`）、`screen_is_locked`（`:115`）、`system_is_suspended`（`:120`）、`set_screen_locked`（`:131`）、`start_sleep_monitor`（macOS `:290`、Windows `:702`、Linux `:785`、其它平台 no-op `:802`）；crate 根 `lib.rs:119` re-export `start_sleep_monitor`。私有：原子标志/序列、`observe_os_sleep`、`mark_recently_woke`、`check_screen_locked_cgsession`、`handle_screen_unlock_transition`、`on_will_sleep`/`on_did_wake`、`check_recording_health` 与平台回调。
- 生产 caller：启动 App `server_core.rs:645`、engine binary `:872`；消费者为 health `routes/health.rs:1560/2098`、vision `monitor_watcher.rs:485/658/820/995/1256`、snapshot compaction `:247`、event-driven capture `:213/1202/1361/3930`、HD recorder `hd_recorder.rs:301`、meeting watcher audio/ui scan；`screenpipe-config/src/screen_lock.rs` 提供跨 crate 镜像，audio/a11y 读该镜像。
- 测试：13 个 `#[test]`/`#[tokio::test]` 属性，1 项 `#[ignore = "requires manual screen lock/unlock"]`；其中 Windows power callback 仅 Windows 编译、wake-gap 仅 Windows/Linux 编译，`test_notify_one_semantics`/display callback/on_did_wake/unlock grace 仅 macOS 编译。macOS 可运行子集为 10 项非 ignored + 1 项 ignored；静态计数未运行。

**职责与关键不变量**

- 单一 job：进程级睡眠/唤醒/锁屏/显示拓扑状态与通知的 owner。它把 macOS CFNotification + CGSession 轮询、Windows suspend/resume + OpenInputDesktop 轮询、Linux clock-gap 轮询收敛成同一组原子标志与 `Notify`，让采集/音频/HD/health 在低功耗或锁屏时停止工作。
- 状态镜像合同：`SCREEN_IS_LOCKED` 是进程内权威读取点，但每次变更都必须同时 `screenpipe_config::set_screen_locked(...)`；audio/a11y 读的是 config 镜像，只更新一侧会让两处判断分叉（`:131-134/360-376/435-436/578-580/766-767`）。
- 唤醒窗口合同：`mark_recently_woke` 置 `RECENTLY_WOKE=true` 并递增 `RECENTLY_WOKE_SEQ`，30s 后只有序列仍匹配才清除；新一轮唤醒不会被上一轮的延时清除线程覆盖（`:137-152`）。`recently_woke_from_sleep` 是 30 秒窗口，不是永真。
- macOS 锁屏合同：CFNotificationCenter 的 `com.apple.screenIsLocked`/`Unlocked` 事件驱动，5s CGSession 安全网补漏（模块注释写 2s，代码实际 5s）；启动时先读一次初始锁屏状态。解锁转换要失效 SCStream/显示器缓存、武装 permission-monitor grace、通知单消费者 watcher（`:259-282/307-445`）。
- 唤醒合同：`on_will_sleep` 置锁屏并 `screenpipe_db::request_write_pause()`；`on_did_wake` 清除/重查锁屏、标记 recently woke、失效 screen/audio stream、通知 topology watcher，并在 5s 后 `request_write_resume()` 与 health 检查。写队列的 pause/resume 只在 macOS 路径上（`:574-654`）。
- 显示拓扑合同：`CGDisplayRegisterReconfigurationCallback` 只在完成阶段触发，失效 screen/audio stream 与 monitor 缓存并 `notify_one`；注册失败时 `display_reconfig_callback_registered()` 保持 false，调用方回退定时轮询（`:447-526/91-107`）。
- Windows/Linux 合同：Windows 注册 suspend/resume callback 并把 `OpenInputDesktop` 不可用视为锁屏；clock-gap 超过 `poll_interval+15s` 视为唤醒。Linux 只做 clock-gap 唤醒检测，不跟踪 suspend/lock（`:697-798`）。
- Notify 合同：`SCREEN_UNLOCK_NOTIFY` 与 `DISPLAY_RECONFIG_NOTIFY` 都是 `notify_one` 单消费者语义；若未来多订阅者，必须改 `notify_waiters` 并移除 permit-buffering 假设（`:66-81`）。
- 测试卫生合同：进程级静态量由测试互斥锁保护；`test_screen_is_locked_flag` 会把标志复位 false，避免真实锁屏状态污染；`test_on_did_wake`/unlock grace 会重置 `RECENTLY_WOKE`，防止 30s 清除线程泄漏到下一测试（`:806-1120`）。

**Depth / deletion test**

- 删除该 Module 会把平台通知注册、锁屏/休眠状态、唤醒窗口、显示拓扑通知与 DB 写暂停推回 health、vision、event-driven capture、HD recorder、audio 与 meeting watcher；这些消费者共享同一组进程级标志，分散后会出现“某条路径认为已锁屏、另一条仍在采集”的分叉。
- 平台实现共享同一组原子与公共 interface；按 macOS/Windows/Linux 拆文件只会隔离 unsafe FFI、改善阅读，不改变 seam 或 depth。没有第二种监视器实现需要 seam，文件长来自一个进程级状态 owner 的三个平台 Adapter。

**Behavior clues（不在本项修复）**

- C184-B1：`SCREEN_IS_LOCKED` 每次变更必须同步 `screenpipe_config::set_screen_locked`；漏镜像会让 audio/a11y 与 engine 判断分叉。
- C184-B2：`RECENTLY_WOKE_SEQ` 是防止旧 30s 清除线程覆盖新唤醒的关键；不要只按时间戳清除。
- C184-B3：macOS `on_will_sleep` 暂停 DB 写队列，`request_write_resume()` 只在 `on_did_wake` 的 5s 任务里执行；该任务未跑到时写队列会保持暂停。这是既有风险，不在本项修。
- C184-B4：`check_recording_health` 写死 `http://localhost:3030/health`；与 C162-B6 同类的固定端口偏差，CLI `-p` 改端口后此检查会失准。
- C184-B5：`start_sleep_monitor` 必须在 tokio runtime 内调用；macOS 捕获不到 handle 时直接 return，不安装监视器，锁屏/休眠标志从此不再更新。
- C184-B6：两个 `Notify` 是 `notify_one` 单消费者；新增第二订阅者会丢唤醒，必须改 `notify_waiters`。
- C184-B7：模块注释写 CGSession 每 2s 轮询，实际安全网是 5s；判断检测延迟时以代码为准。
- C184-B8：Windows 的 poll-gap 会 `set_system_suspended(false)`，Linux 不跟踪 suspended；跨平台行为不同，不能用一个假设覆盖三平台。
- C184-B9：CFNotification/CGDisplay 回调跨 C 边界，解锁/拓扑处理都包了 `catch_unwind`；不要在回调里引入可能 unwind 的代码。
- C184-B10：`observed_sleep` 当前没有生产 caller（只有测试）；它是给原生 reporter 的观察面，不要误删或当作已使用。
- C184-B11：测试共享进程级静态量，必须持锁并复位；否则真实锁屏状态或延迟清除会污染并行测试。
- C184-B12：显示回调注册失败是允许路径，消费者必须检查 `display_reconfig_callback_registered()` 并回退定时轮询。

**风险与下一步**

- 真实 App/engine 启动、macOS CFNotification/CGSession、Windows power/OpenInputDesktop、Linux clock-gap、DB 写暂停/恢复与 health 检查未运行；13 个测试属性为静态核对（1 项 ignored、若干平台条件编译），acceptance 仍 not-run。
- 保持单一进程级睡眠/锁屏状态 owner；若未来引入多订阅者通知、把平台实现拆成独立 crate，或 DB pause/resume 扩展到 Windows/Linux，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C158 `crates/screenpipe-engine/src/hd_recorder.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`HdRecorderConfig`（`:58`：ignored/included windows、ignored URLs、included URL allowlist、incognito、enhanced incognito、snapshot_max_width）、`hd_recorder_loop`（`:86`）。macOS 实现全部在私有 `mod macos`：`run`（`:307`）、`record_one_chunk`（`:372`）、`CfrPacer`（`:215`）、`write_frame_batch`（`:266`）、`encode_jpeg`（`:748`）、`start_hd_ffmpeg`（`:689`）。非 macOS 是记日志的 no-op（`:114-128`）。
- 唯一生产 caller：`vision_manager/manager.rs:747-768` 在 `!disable_screenshots` 时构造 `HdRecorderConfig` 并 spawn；停止在 `:819-823` 通过 `JoinHandle::abort()`，依赖 drop ffmpeg stdin 让 ffmpeg 自己写 moov。`high_fps_controller` 提供 `snapshot().active` 与 `interval_ms`。
- 测试：13 项，全部位于 macOS 条件模块：fps 映射、CFR target 上限、首帧建立纪元、3s stall 有界恢复、大 backlog 旋转、stop 中断批次、ffmpeg 写超时、E2E seed 精确匹配、JPEG 同尺寸/缩小/放大/零目标/空帧。Windows/Linux 没有 HD 采集实现，不能外推平台验收；静态计数未运行。

**职责与关键不变量**

- 单一 job：macOS HD 高帧率录制器。它与 OCR/索引事件循环解耦，单独开 ScreenCaptureKit 流、JPEG 编码并经 ffmpeg 生成 CFR H.264 chunk；不跑 OCR/a11y，只写 `video_chunks` 与稀疏 `offset_index` 帧。
- 隐私合同：只要 URL policy 激活（ignored 或 included URL）或 window include/ignore 列表非空，整个 HD recorder 对 monitor 关闭并直接 return，因为编码流无法逐帧证明当前窗口/tab 仍被允许；不是降级过滤（`:319-331`）。`HdRecorderConfig` 的 incognito 与 enhanced 检测传给 OS 级排除（`:390-406`）。
- 启动合同：`hd_recorder_loop` 只在 macOS 且 `high_fps_controller` 存在时启动；外层循环等待 `snapshot().active` 且 `capture_blocked()`（锁屏/DRM/日程暂停）为 false。`disable_screenshots` 在 manager 层阻止 spawn（`:86-129/333-368`；manager `:742-768`）。
- CFR 合同：fps 从当前 chunk 开始时的 `interval_ms` 实时换算，`0→10`、clamp 1..60；SCK 与 ffmpeg 的 `-framerate/-r` 使用同一 fps，`offset_index=N` 的解码帧对应 `N/fps` 墙钟时间。chunk 最长 300s，索引每 1.0s 一个 marker（`snapshot_path=NULL`），`HD_MAX_RECOVERY_SECS=10` 内按 500ms 批次补帧，超过则旋转 chunk 而不做无界补帧（`:147-164/198-255/522-608`）。
- 首帧合同：在第一帧 JPEG 编码成功前不建文件、不建 DB 行、不建立媒体纪元；启动慢不会把未来帧回填到未知区间（`:454-488`）。SCK 帧尺寸与流配置不一致时，编码前强制 resize 到固定 `(target_w,target_h)`，零尺寸帧丢弃，避免 libx264 初始化尺寸漂移（`:734-787`）。
- 媒体/DB 解耦合同：媒体路径不 await SQLite；chunk 行与索引帧在 ffmpeg finalize 后由独立任务写，30s 超时只 warn。chunk insert 失败会留下没有 DB 行的 .mp4（孤儿文件），这是既有取舍（`:491-516/641-683`）。
- 停止/失败合同：stop/非 active/超时/隐私门中断批次；ffmpeg 写超时 5s 视为 terminal writer failure，finalize 等待 10s 后 kill；失败退避 2s，若 SCK 直接捕获同意未决则 10s，避免热循环重复提交系统授权请求（`:266-295/605-654`）。
- 平台合同：仅 macOS 实现；Windows/Linux 只记录“不支持”并返回。非 macOS 的 `hd_recorder_loop` 不产生文件或 DB 行。

**Depth / deletion test**

- 删除该 Module 会把 SCK 第二路流、CFR pacing、JPEG resize、ffmpeg 生命周期、chunk 轮转、稀疏索引与隐私关闭策略推回 `vision_manager` 或 event-driven capture；这些逻辑共享同一份 chunk/offset_index 读取合同，分散后容易出现非 CFR、时间轴错位或隐私窗口被写入 HD 文件。
- 13 项测试固定了最容易静默回归的 pacing/恢复/编码尺寸语义；唯一 caller 通过 `HdRecorderConfig` 与 `hd_recorder_loop` 的公共 interface 使用它，没有第二 HD 实现需要 seam。文件长来自一个 macOS 录制 Adapter 的完整媒体生命周期，不是多个不相关 job；拆出 pacing/编码 helper 会暴露内部状态，不增加 depth。

**Behavior clues（不在本项修复）**

- C158-B1：URL/window 过滤需要逐帧验证时整个 HD 流关闭并 return，不是“过滤掉某些窗口继续录”；运行中新增过滤会让该 monitor 的 HD 停止。
- C158-B2：chunk 纪元只在第一帧编码成功后建立；SCK 启动慢不会回填，时间轴不会出现凭空像素。
- C158-B3：`HD_CHUNK_MAX_SECS=300`、索引每 1.0s 一个 `offset_index` 解码帧号、`snapshot_path=NULL`；导出 `select=eq(n,N)` 与时间轴 `offset_index/fps` 都依赖这三个合同。
- C158-B4：超过 10s 的 writer gap 直接旋转 chunk，不尝试补几分钟旧帧；这是防止“录像时间轴说谎”的边界。
- C158-B5：媒体路径从不 await SQLite；chunk 行/索引帧是 finalize 后的独立任务，30s 超时只 warn。chunk insert 失败会留下孤儿 .mp4。
- C158-B6：`interval_to_fps(0)=10`、clamp 1..60；fps 同时喂 SCK 与 ffmpeg，不要只改一侧。
- C158-B7：`hd_recorder_loop` 的唯一 caller 传的是 `Arc::new(AtomicBool::new(false))`，实际停止靠 `abort()` 与 drop stdin；不要误以为 stop_signal 会被 manager 置 true。
- C158-B8：失败退避在 SCK 直接捕获同意未决时是 10s，不是 2s；否则会反复触达系统授权提示。
- C158-B9：`encode_jpeg` 对尺寸不符的帧做 resize，零尺寸帧返回 Err；不要在媒体循环里 panic。
- C158-B10：`hd-writer-stall-once` E2E 注入只在 `debug_assertions` 下编译；发布构建不会触发。
- C158-B11：Windows/Linux 没有 HD 采集实现；`hd_recorder_loop` 是 no-op，不能据 macOS 测试宣称跨平台验收。
- C158-B12：`start_hd_capture` 在 blocking 线程上启动；`actual_fps` 以返回的 `HdCapture.fps` 为准，不假设等于请求 fps。

**风险与下一步**

- 真实 ScreenCaptureKit、ffmpeg/VideoToolbox、SQLite 写入、Tauri 生命周期、锁屏/DRM/日程门与 HD e2e 未运行；13 项 macOS 测试为静态核对，acceptance 仍 not-run。Windows/Linux HD 采集明确 not-run 且当前无实现。
- 保持单一 macOS HD 录制 Adapter；若未来出现 WGC/PipeWire 高帧率源、需要跨平台 CFR pacing，或媒体/DB 解耦要改成事务式写入，再以具体变化重定 seam；B1..B12 不在本项顺手修。
