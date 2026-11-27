<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G04 批次二十三：Windows 输出跟随/扬声器看门狗与音频输入进程快照职责复核

基线：当前计划分支 HEAD `9d2ddc6c67d0362c6ad1a4a167d6ae1b9b112c24`；产品树 `Master-2@8b303bf5f`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C101/C107 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C101 / C107 reviewed + keep**。本次是静态结构复核，未运行 Cargo、WASAPI、CoreAudio、AudioManager、Tauri 或真实会议/设备切换；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-audio/src/audio_manager/windows_output_follow.rs` 1006 行（15 项纯决策测试）、`crates/screenpipe-audio/src/meeting_processes.rs` 1040 行（17 个测试属性，1 项 ignored，3 项 macOS runtime smoke，1 项仅非 macOS/Windows 编译的 unsupported stub）。
- C101 另核对 `audio_manager/mod.rs:15` 的 `mod windows_output_follow`、`device_monitor.rs:718-721/857-858/2093` 的初始化/重置/调用、`AudioManager` 的 `enabled_devices`/`user_disabled_devices`/`current_devices`/`use_system_default_audio`/`start_device`/`stop_device`/`stop_device_recording`/`meeting_detector`，以及 `meeting_piggyback` 的 `piggyback_far_end_active` 短路语义。
- C107 另核对 `meeting_watcher/audio_process/resolve.rs:736-760` 的 `acquire_input_processes`、`meeting_watcher/mod.rs:101-107` 的默认 detector mode、`meeting_piggyback.rs:1104` 的手动会议枚举、engine `audio_process/tests.rs` 与 `model.rs` 对 `AudioInputProcess` 的依赖。
- caller 用根目录 `rg` 核对 Rust crate 与 App；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、WASAPI、CoreAudio、AudioManager 或真实会议。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C101 `crates/screenpipe-audio/src/audio_manager/windows_output_follow.rs` — reviewed + keep

**Interface 与调用方**

- crate 内公共面（`pub(crate)`）：常量 `AUDIBLE_PEAK_THRESHOLD`（`:51`）、`SESSION_STREAK_MIN`（`:55`）、`FOLLOW_IDLE_STOP_SECS`（`:58`）、`MAX_FOLLOW_OUTPUTS`（`:63`）、`START_RETRY_COOLDOWN_SECS`（`:66`）、`MEETING_AUDIBLE_MIN_SECS`（`:70`）、`AUDIBLE_RECENT_SECS`（`:74`）、`OUTPUT_CHUNK_RECENT_MS`（`:79`）、`RESTART_TO_NOTIFY_SECS`（`:83`）、`NOTIFY_COOLDOWN_SECS`（`:87`）；`EndpointSample`（`:93`）、`FollowAction`（`:104`）、`FollowState`（`:113`，`new`/`record_start_failure`/`decide`）、`output_device_string`（`:224`）、`WatchdogAction`（`:235`）、`WatchdogState`（`:247`，`new`/`decide`）、`WatchdogInputs`（`:263`）、`run_output_follow_sweep`（`:384`）。私有：`endpoint_name_from_device_string`、`sample_render_endpoints`。
- 唯一生产 caller：`device_monitor.rs:718-721` 在设备监视循环外创建 `FollowState`/`WatchdogState`，`:857-858` 在 meetings-only idle 释放流时重置两者，`:2093` 每个 tick 调用 `run_output_follow_sweep(piggyback_far_end_active, ...)`。`run_output_follow_sweep` 在 `piggyback_far_end_active` 时直接 return，避免与 Meeting Tap 双采同一路远端音频。
- 依赖：`AudioManager` 的已启用/用户禁用/当前设备、系统默认跟随开关、start/stop、meeting detector（`is_in_meeting`、`output_chunk_within`）；事件由 `screenpipe_events::AudioCaptureHealthEvent` 的 `speaker_silent`/`recovered` 发送。
- 测试：15 项 `#[test]`，全部是纯决策逻辑，无 ignored、无测试平台门控；唯一 `#[cfg(target_os = "windows")]` 在 `sample_render_endpoints`（`:357`）。非 Windows 返回空样本，使 sweep 惰性，但调用点仍跨平台编译。静态计数未运行。

**职责与关键不变量**

- 单一 job：Windows “follow the audio” 输出捕获与会议中扬声器静音看门狗。它把“哪些 render endpoint 真有其他进程在播放/哪个 endpoint 正在被采集/会议是否在进行/扬声器 chunk 是否到达”收敛成两个纯决策状态机，由 device monitor 的 2s tick 驱动；WASAPI 采样与 AudioManager 副作用只在 Windows 生效。
- 跟随合同：只有系统默认跟随模式下才启动新 endpoint；同一 endpoint 需连续 2 tick 有 other-process session；已在 enrolled/running/user_disabled 的设备不启动；最多 2 个 follow 输出叠加在 default/comms 之上；启动失败 60s 冷却；`started_by_follow` 只记录本模块启动的设备，也只允许停止这些设备。
- 停止合同：follow-started device 在最近一次 active session 超过 300s 后停止；endpoint 完全消失或设备名无法解析时立即停止；静音但 session 仍 active 不停止；停止失败只忽略，不阻塞后续决策。
- 看门狗合同：只在会议中、音频已持续可听 ≥90s 且最近 30s 仍可听、且 120s 内没有 output chunk 时判定不健康；第一次只 `RestartOutputs`（对所有 output 设备 stop/start），等待 120s 仍无 chunk 才 `NotifySpeakerSilent`；通知有跨会议 1800s 冷却；恢复 chunk 后只发一次 `EmitRecovered`。
- 恢复合同：`output_chunk_recent` 会清除本会议的 restart strike，使同一会议里一次新的独立掉线能再次自动重启，而不是继承旧时间戳直接跳到通知；会议结束后清 per-meeting 状态但保留 `last_notify` 跨会议冷却。
- 短路合同：`piggyback_far_end_active` 时整个 sweep（follow + watchdog）跳过，因为 Meeting Tap 已覆盖远端音频；meetings-only idle 释放流时重置两个状态机，避免把旧 follow 设备带入下一轮会议。
- 平台合同：决策逻辑全平台编译测试；`sample_render_endpoints` 仅 Windows 走 WASAPI，非 Windows 空列表使 follow 无动作、watchdog 永不判定“可听”。

**Depth / deletion test**

- 删除该 Module 会把“错误的 render endpoint 上静音 loopback”的检测、follow 启动/停止/退避、系统默认跟随约束、会议中扬声器静音重启与用户通知推回 `device_monitor` 或 `AudioManager` 的通用设备循环；这些状态共享同一组 tick、设备集合与 meeting detector，分散后容易出现重复启动、停止用户设备或在会议中反复重启。
- 15 项纯决策测试覆盖了 follow 的 streak/cap/失败退避/空闲/消失与 watchdog 的重启/通知/恢复/冷却/会议结束重置；WASAPI sampling 与 AudioManager 副作用是薄 Adapter，拆出纯决策与平台采样会暴露 `FollowState`/`WatchdogState` 的内部字段，不增加 depth。没有第二种输出跟随实现需要 seam。

**Behavior clues（不在本项修复）**

- C101-B1：`last_session_active` 与 `start_failed_at` 从不按当前 endpoint 集合裁剪；长期 USB/虚拟设备更名或插拔可能让这两个 map 单调增长。`session_streak` 已按当前样本 retain。
- C101-B2：`FollowAction::Stop` 会先从 `started_by_follow` 移除再调 `stop_device`，且忽略停止错误；若停止失败，该采集会成为不再受本模块跟踪的残留。
- C101-B3：`user_disabled` 只阻止启动，不参与停止判断；用户在一路 follow 采集中途禁用该设备时，可能要等 300s idle 才停。
- C101-B4：`audible_since` 在会议内不会因静音重置；一旦曾持续可听 90s，后续长时间静音再恢复音频会立刻进入“可听够久”状态。
- C101-B5：通知时 `rendering_endpoints` 用当前 tick 的样本计算；如果音频刚好在 30s 可听窗口内暂停，通知可能带空 endpoint 列表。
- C101-B6：`RestartOutputs` 对所有 output 设备执行 stop/start，不区分 default/comms/follow；这是恢复优先的取舍，可能短暂打断其他输出。
- C101-B7：状态是内存态，进程重启后 `started_by_follow` 清空，已跟随的设备会重新从 streak 开始，而不是接管旧采集。
- C101-B8：`MAX_FOLLOW_OUTPUTS` 只统计 `started_by_follow`，default/comms 采集不计入上限，所以实际总 output 数可以更多。
- C101-B9：从系统默认跟随切到手动模式不会主动停止已 follow 的 endpoint；它们仍按 idle 300s 或消失路径退出。
- C101-B10：`sample_render_endpoints` 仅在 Windows 有真实信号；非 Windows 调用 sweep 是安全的 no-op，但不要据此宣称跨平台 follow 已验收。
- C101-B11：启动失败有 60s 冷却，停止失败没有冷却或重试；见 B2。
- C101-B12：15 项测试只覆盖纯决策；WASAPI endpoint activity、AudioManager 启停、事件发送与真实会议均未运行。

**风险与下一步**

- 真实 WASAPI render-session/meter 采样、AudioManager 启停、meeting detector、speaker chunk 时钟、事件消费与 Windows 设备切换未运行；15 项纯决策测试为静态核对，acceptance 仍 not-run。
- 保持单一 Windows 输出跟随/看门狗状态机；若未来引入跨平台 render-activity 信号、把 follow 策略做成可配置，或需要在手动模式下也跟随，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C107 `crates/screenpipe-audio/src/meeting_processes.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`AudioProcessSnapshot`（`:10`：supported/processes/error）、`AudioInputProcess`（`:17`：audio_session_id/audio_object_id/pid/bundle_id/process_name/owner_app_name/owner_bundle_id/first_seen_at_ms）、`AudioProcessSnapshot::unsupported`（`:29`）、`current_input_processes`（`:41`）。私有：`is_screenpipe_process`（`:45`）、`is_screenpipe_bundle_id`（`:63`）、`is_system_voice_daemon`（`:103`）、`is_screenpipe_app_name`（`:117`）、`decode_process_name`（`:128`）、`excluded_input_process_reason`（`:80`，macOS/测试使用）。平台模块：macOS（`:143`，CoreAudio + libproc）、Windows（`:459`，WASAPI + provider seam）、其它平台（`:790`，unsupported）。
- 生产 caller：engine `meeting_watcher/audio_process/resolve.rs:736-760` 的 `acquire_input_processes` 每次轮询调用；`meeting_watcher/mod.rs:101-107` 在 macOS/Windows 默认使用 audio-process detector，Linux 回退 UI scan；`audio_manager/meeting_piggyback.rs:1104` 在手动会议且 tap 可用/不可用时枚举，用于可用性告警与 pid 集；engine `audio_process/tests.rs`、`model.rs` 直接依赖 `AudioInputProcess` 字段。
- 测试：17 个 `#[test]` 属性。1 项 `#[ignore]`（macOS `owner_metadata_autorelease_leak` leak repro）；3 项 macOS `runtime_smoke`；1 项 `unsupported_platform_stub_reports_no_processes` 仅非 macOS/Windows 编译。macOS 可运行非 ignored 15 项，Windows 12 项，Linux/其它 13 项。静态计数未运行。

**职责与关键不变量**

- 单一 job：平台音频输入进程快照的唯一传感器。它回答“此刻哪些进程持有活动麦克风会话”，并把平台差异收敛成同一个 `AudioProcessSnapshot`；不负责“是否会议”的分类，engine 的 meeting watcher 才做身份、浏览器、piggyback 与 adoption 决策。
- 快照合同：枚举成功返回 `supported=true, error=None`；枚举失败仍返回 `supported=true, processes=[], error=Some(...)`，调用方必须同时看 error；只有非 macOS/Windows 平台返回 `supported=false` 的 unsupported stub。
- macOS 合同：CoreAudio `System::processes()` 中只取 `is_running_input()`；音频对象 id 来自 CoreAudio；不合成 `audio_session_id`，ProcessKey 回退 pid，避免 mic 切换旋转 session 身份；bundle id 通过 `Option<arc::R<cf::String>>` 安全读取，owner 名称只走 libproc `proc_name`，owner bundle id 恒 None。
- macOS 过滤合同：排除 Screenpipe 自身（pid、bundle 前缀、app name 前缀）和 `com.apple.corespeech` 常驻语音守护；保留 `com.apple.avconferenced` 与 FaceTime app，否则 FaceTime 会议无法 adopt/capture。
- Windows 合同：WASAPI 枚举 active capture endpoints 的 active sessions；pid 0 的系统会话跳过；优先用 `SessionInstanceIdentifier` 构造 lowercased `wasapi-session:` id，缺失时回退 `wasapi:{device_id}:{pid}`；同一进程跨设备按 session id/pid 去重；Screenpipe 自身过滤；COM 每调用初始化/平衡。
- Windows RDP 合同：`SM_REMOTESESSION` 时若有客户端代理 provider 则使用；当前 `RdpProxyProvider::if_available()` 恒 None，回退本地 WASAPI 并 warn，明确记录本地扫描看不到远端麦克风。
- 名称解码合同：`decode_process_name` 对 `written<=0` 返回 None，长度按 buffer 截断，NUL 截断，UTF-8 lossy 后 trim，空名返回 None；不允许越界读。
- 平台默认合同：macOS/Windows 默认 audio-process detector；Linux 无传感器，engine 回退 UI scan；非 macOS/Windows 的 `current_input_processes` 明确 unsupported，而不是伪装空快照。

**Depth / deletion test**

- 删除该 Module 会把 CoreAudio/WASAPI 进程枚举、自过滤、corespeechd/FaceTime 合同、session 身份启发式、名称解码与 unsupported 语义推回 engine meeting watcher 或每个调用点；这些消费者共享同一份 `AudioInputProcess` 形状与“原始传感器，不分类”的合同，分散后会出现平台字段漂移、FaceTime 被过滤或 Linux 被误报为空会议。
- 三个平台 Adapter 共享 `current_input_processes()` 这一个 seam；Windows 内部的 `InputAudioProvider` trait 与 `RdpProxyProvider` 是未来 RDP 代理的槽，当前只有 `WasapiLocalProvider` 一个实现，不能据此声称“已有多种 provider”。17 个测试属性覆盖自过滤、corespeechd/FaceTime、bundle/name 变体、名称解码与 unsupported；macOS runtime smoke 与 ignored leak repro 守住 Intel 崩溃/泄漏回归，但它们不是可运行的跨平台验收。

**Behavior clues（不在本项修复）**

- C107-B1：macOS 不合成 `audio_session_id` 是刻意设计；ProcessKey 回退 pid，mic 切换才不会结束/重启会议。不要为了“字段完整”补一个含设备集的 id。
- C107-B2：Windows 的 session instance id 是 per-endpoint 的，切换输入设备会 rotate；它不能当 lifetime-stable process identity，会议连续性靠 native keep-alive。
- C107-B3：macOS `owner_bundle_id` 恒 None；bundle 规则只靠 CoreAudio `bundle_id`。不要恢复 `NSRunningApplication` 读 owner 元数据：Intel 上曾因空 CFString 崩溃，并有 #4945 autorelease 泄漏。
- C107-B4：`corespeechd` 必须排除，`avconferenced`/FaceTime 必须保留；这两条是 FaceTime 与 Siri 的相反合同，不要“统一过滤系统进程”。
- C107-B5：`supported=true` 不代表枚举成功；失败时 processes 为空且 error 有值，调用方必须区分“空会议”和“传感器失败”。
- C107-B6：Linux 没有实现音频输入进程传感器，engine 回退 UI scan；不能据 macOS/Windows 测试宣称 Linux 会议检测已验收。
- C107-B7：RDP provider 当前是未实现的单实现 seam；RDP 会话会 warn 并回退本地 WASAPI，远端麦克风可能不可见。不要把它写成“RDP 已支持”。
- C107-B8：Windows `ComGuard` 把任何非 `RPC_E_CHANGED_MODE` 的 `CoInitializeEx` 结果都标记为需要 `CoUninitialize`，包括非 S_OK/S_FALSE 的硬失败；这是静态可见的配对边界，改动前先验证 COM 计数。
- C107-B9：Windows `process_image_path` 用 1024 UTF-16 栈缓冲；路径过长时查询失败，process_name 退化为 None，但快照仍保留 pid/session。
- C107-B10：`is_system_voice_daemon` 只认 bundle id，不认进程名；若 CoreAudio 未给出 bundle id，corespeechd 可能漏过。当前 macOS CoreAudio 路径应提供该值，但这是过滤边界。
- C107-B11：`is_screenpipe_process` 的 app-name 前缀会排除 “screenpipe beta/enterprise/-app/_engine” 等；这是自过滤合同，不要收窄成只匹配精确 “screenpipe”。
- C107-B12：macOS `runtime_smoke` 会真实走 100 次 CoreAudio 进程枚举，`leak_repro` 是 ignored 的内存回归；它们不是本项常规测试证据，也不能替代 Windows WASAPI 验收。

**风险与下一步**

- 真实 CoreAudio 进程枚举、libproc 名称、WASAPI session 枚举、COM 线程模型、RDP 会话、meeting watcher adoption 与 piggyback 手动会议未运行；17 个测试属性为静态核对（1 ignored、3 macOS runtime smoke、1 仅非 macOS/Windows），acceptance 仍 not-run。
- 保持单一平台快照传感器与三个 Adapter；若未来 RDP 代理真正落地、Linux 增加麦克风会话信号，或 engine 不再直接依赖 `AudioInputProcess` 字段，再以具体变化重定 seam；B1..B12 不在本项顺手修。
