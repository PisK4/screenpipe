<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05 批次三十六：视觉管理器生命周期与监视器 watcher 职责复核

基线：当前计划分支 HEAD `0c42c351330bc333eacbeb18bcdea72f87c31b7f`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C190/C191 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C190 reviewed + keep、C191 reviewed + refactor（有界切片，未实施）**。本次是静态结构复核，未运行 Cargo、平台采集 API、SCK/CG、SQLite、HTTP、Tauri 或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/vision_manager/manager.rs` 1372 行；`crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` 1830 行；`vision_manager/mod.rs` 12 行。
- 核对消费者：`VisionManager`/`VisionManagerConfig`/`VisionManagerStatus`/`ZERO_DISPLAYS_ENUMERATED`、`start_monitor_watcher`/`stop_monitor_watcher` 在引擎 bin、App `capture_session.rs`、`recording_config.rs`、`routes/vision.rs`、`routes/health.rs`、`routes/elements.rs` 与 server state 的使用；watcher 内部纯函数在 crate 内无外部调用方。
- 测试按声明静态计数：C190 文件内联 12 项 `#[tokio::test]`；C191 文件内联 27 项，其中 `locked_monitor_retry_waits_for_the_unlock_event` 带 `#[cfg(target_os = "macos")]`，其余 26 项为纯同步测试。全部静态计数，未运行。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Cargo、SCK/CG、真实采集、SQLite 或 HTTP。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C190 `crates/screenpipe-engine/src/vision_manager/manager.rs` — reviewed + keep

**Interface 与调用方**

- 公共面经 `vision_manager/mod.rs:9-11` 再导出：`VisionManager`、`VisionManagerConfig`、`VisionManagerStatus`、`ZERO_DISPLAYS_ENUMERATED`。`VisionManager` 的公开方法：`focus_resolution_degraded`（`:192`）、`new`（`:197`）、`with_hot_frame_cache`（`:263`）、`with_power_profile`（`:269`）、`with_high_fps_controller`（`:276`）、`prefers_computer_use_context`（`:284`）、`trigger_sender`（`:291`）、`linker_sender`（`:299`）、`status`（`:304`）、`vision_metrics`（`:311`）、`is_monitor_allowed`（`:329`）、`start`（`:355`）、`stop`（`:493`）、`start_monitor`（`:543`）、`stop_monitor`（`:817`）、`active_monitors`（`:863`）、`pause_monitor`（`:947`）、`resume_monitor`（`:960`）、`is_monitor_user_disabled`（`:981`）、`user_disabled_monitors`（`:986`）、`shutdown`（`:1035`）。`pub(crate)` 面：`power_capture_paused`、`start_monitor_handle`、`db_handle`、`active_monitor_needs_refresh`、`monitor_liveness_snapshots`、`set_expected_monitors`、`all_expected_monitors_user_disabled`、`set_monitor_capture_expected`、`monitor_capture_expected`。
- 生产构造点：独立引擎 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1113-1116`；App `apps/screenpipe-app-tauri/src-tauri/src/capture_session.rs:152-155`；配置由 `crates/screenpipe-engine/src/recording_config.rs:525-531` 生成。两处都链式挂 `.with_hot_frame_cache(...).with_power_profile(...).with_high_fps_controller(...)`。
- 其他消费者：`routes/vision.rs:79/103/128/130/155`（pause/resume/active/user_disabled/is_monitor_allowed）；`routes/health.rs:1259`（monitor_capture_expected）与 `:2104`（focus_resolution_degraded）；`routes/elements.rs:256`（prefers_computer_use_context）；`server.rs:237/298/711` 与 App `server_core.rs:52/1087`、`capture_session.rs:163` 通过 ArcSwap 持有 manager。`VisionManagerStatus`/`status()` 的生产消费者只有 watcher 的 `monitor_watcher.rs:828`（外加测试）；`ZERO_DISPLAYS_ENUMERATED` 被 App `recording.rs:1587` 用于错误分类。
- 测试：12 项 `#[tokio::test]`（`:1100-1371`）。其中 4 项调用 `list_monitors()`：`start_with_stale_allowlist_falls_back_to_all_monitors` 在带显示器宿主上会走 stale fallback 并启动真实采集任务；`stale_allowlist_with_every_connected_monitor_paused_stays_running` 与 `start_with_every_connected_monitor_user_paused_stays_running` 因全部暂停而不启动任务；`start_with_no_connected_monitors_returns_err` 在带显示器宿主上提前返回。全部静态计数，未运行。

**职责与关键不变量**

- 单一 job：管理“哪些显示器正在录制”的进程内生命周期与意图状态。拥有每显示器 capture task/HD task 的 DashMap、用户暂停集合、期望显示器集合、`monitor_capture_expected` 缓存、每显示器 liveness、macOS 不可变 capture 配置、共享 trigger/linker 通道、focus controller 与可选 semantic worker；不拥有监视器枚举、拓扑对账、DRM/日程判断或停摆判定（watcher 拥有），也不拥有采集循环内部（`event_driven_capture`）。
- `new` 合同：创建共享 broadcast trigger 通道、frame-linker actor（在给定 `vision_handle` 上 spawn）、focus controller；仅在 `enable_semantic_context && mode.includes_memory()` 时 spawn semantic projection worker。`ComputerUse` 模式有意不启动 semantic parser，`prefers_computer_use_context` 只在 ComputerUse 时为 true。
- 启动合同：`start` 首次调用才初始化 screenshot rate（macOS/Windows，失败回滚初始化位并返回 Err）；Running 时幂等返回；枚举后按 allowlist 启动；`task_count == 0` 且全部期望显示器被用户暂停时保持 Running 且 `monitor_capture_expected=false`；allowlist 过期但存在物理显示器时置 `stale_allowlist_fallback=true` 并回退全量启动；零枚举显示器返回带 `ZERO_DISPLAYS_ENUMERATED` 的错误并把状态回滚到 Stopped。
- allowlist 合同：`stale_allowlist_fallback` 为 true 时一律允许；`use_all_monitors` 或空 `monitor_ids` 允许全部；`["default"]` 只允许主显示器；其余按 stable id、数字 id、或“去掉位置后缀的前缀（名称+分辨率）”匹配，避免重连后位置变化导致漏录。
- 暂停/恢复合同：`pause_monitor` 先记录 `user_disabled` 再拆任务；`start_monitor`/`start_monitor_handle` 在 OS 查询与启动前短路；`start_monitor_handle` 先记录 expected 再检查暂停，因此被暂停的显示器仍属于“期望集合”；`resume_monitor` 先清标记，manager 非 Running 时只清意图不启动；只有全部 expected 都被暂停时才设 `monitor_capture_expected=false`。
- 任务合同：`start_monitor_handle` 记录每显示器 liveness，macOS 记录 capture configuration；`start_event_driven_monitor` 组装 SnapshotWriter/TreeWalkerConfig/EventDrivenCaptureConfig/trigger 订阅/stop flag/focus/HD/semantic 等依赖并 spawn 采集循环；`disable_screenshots` 时不 spawn HD recorder，避免会议时打开额外 OS 采集流。
- 停止合同：`stop` 置 ShuttingDown、逐显示器 stop、清 expected 与 capture_expected；macOS 显式 `invalidate_streams()` 并 sleep 500ms 等待 SCK 拆除（abort 本身不释放全局 SCStream）；随后 `focus_controller.shutdown()` 并置 Stopped。`stop_monitor` 先移除 liveness/config，再 abort HD（让 ffmpeg 收到 EOF 自收尾），最后 abort capture、macOS 释放截图 stream，并最多等 3s。
- 死亡任务清理合同：`active_monitors` 先收集已结束任务再移除，await 后按 Ok/cancelled/panic 记日志；不把 panic 吞成静默。
- 配置刷新合同（macOS）：同 id 的 scale/layout 变化或恢复后的 SCK handle 需要替换不可变 capture configuration；watcher 用 `active_monitor_needs_refresh` 判断后 stop+start。
- shutdown 合同：`shutdown` 先置 linker_stop 再 `stop()`；linker 也会因 sender drop 退出。

**Depth / deletion test**

- 删除该文件会让引擎 bin、App `capture_session.rs`、`routes/vision.rs`、`routes/health.rs`、`routes/elements.rs` 与 server state 各自重建任务表、暂停意图、期望集合、liveness 与 HD/semantic 挂载；`ZERO_DISPLAYS_ENUMERATED` 的错误分类也会失去唯一来源。公共接口是构造/生命周期/少量查询，内部行为很多，是 deep Module。
- `start_event_driven_monitor`（约 200 行）看起来像“配置组装”，但它把同一 manager 的字段一次性移交同一个采集循环，只被 `start_monitor_handle` 调用；拆出模块需要给大量私有字段加访问器，增加浅接口而不增加 Depth。按“不按行数拆”保持原位。
- allowlist 选择、screenshot rate 首次初始化、HD spawn 都是生命周期内的策略点，不是独立 job；它们共享 expected/user_disabled/stale fallback 状态，拆开会让同一状态跨文件。

**Behavior clues（不在本项修复）**

- C190-B1：12 项测试均为 `#[tokio::test]`；其中 4 项调用 `list_monitors()`，`start_with_stale_allowlist_falls_back_to_all_monitors` 在带显示器宿主上会启动真实采集任务，另 3 项因全部暂停或显示器存在性提前返回。静态计数未运行。
- C190-B2：`VisionManagerStatus`/`status()` 的生产消费者只有 watcher；health 读 `monitor_capture_expected`/`focus_resolution_degraded`，elements 读 `prefers_computer_use_context`。公开状态类型比外部实际消费面更宽。
- C190-B3：`start_monitor_handle` 先记录 expected 再检查 user_disabled，所以“被暂停”仍算 expected；`all_expected_monitors_user_disabled` 依赖这一顺序。
- C190-B4：stale allowlist fallback 一旦成功启动任务会保持 true 到进程结束（除非后续零任务分支重置）；这是避免重连后反复回退的设计，不是一次性标志。
- C190-B5：`stop()` 的 macOS `invalidate_streams()` + 500ms sleep 是释放 SCK 全局句柄的必要步骤；只 abort task 不够。
- C190-B6：`stop_monitor` 先 abort HD 再 abort capture；HD 的 ffmpeg 依赖 stdin EOF 自行 finalize。
- C190-B7：`active_monitors` 的 await 结果按 Ok/cancelled/panic 分别记录；panic 不会被静默吞掉。
- C190-B8：`start` 在零任务时把状态回滚为 Stopped，避免幂等守卫挡住下一次重试；全用户暂停则保持 Running。
- C190-B9：allowlist 前缀匹配用 stable id 去掉最后一段位置后缀，保留名称+分辨率；重连换位置仍能匹配。
- C190-B10：`disable_screenshots` 时不 spawn HD recorder；`focused_window_screenshots`、`capture_max_width`、`video_quality` 分别控制不同层，不能合并。
- C190-B11：`semantic_tx` 只在 `enable_semantic_context && includes_memory()` 时存在；ComputerUse-only 为 None。
- C190-B12：`shutdown` 先停 linker 再 stop；`new` 已经在给定 `vision_handle` 上 spawn linker，drop JoinHandle 不取消任务。
- C190-B13：`capture_session.rs:163` 用 ArcSwap 替换 manager，`:214/:223` 起停 watcher；替换与停 watcher 的先后若反了，watcher 可能对旧 manager 对账。记录为接线线索，不在本项修。
- C190-B14：`monitor_capture_expected` 是 watcher 写、health 读的缓存；它综合锁屏、刚唤醒、PowerProfile FullPause、DRM/日程与用户暂停，不能只按任务数推导。

**风险与下一步**

- 未运行 Cargo/SCK/CG/真实采集/App；12 项测试为静态计数，acceptance 仍 not-run。
- 三项测试在带显示器的 macOS 上可能启动真实采集，后续验收必须使用无显示器/隔离环境或在夹具中明确跳过，不能把“测试返回”当作采集通过。
- 若未来出现第二个 manager 消费者需要独立任务生命周期，再以具体接口重定 seam；本项不按行数拆 `start_event_driven_monitor`，也不改 allowlist/暂停语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称视觉录制生命周期、用户暂停或 stale fallback 已验收。

## C191 `crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` — reviewed + refactor（有界切片，未实施）

**Interface 与调用方**

- 公共面只有 `start_monitor_watcher`（`:589`）与 `stop_monitor_watcher`（`:1280`），经 `vision_manager/mod.rs:12` 再导出。其余函数均为文件内私有：DRM/日程处理、权限分类、拓扑对账、布局快照、watchdog 决策与测试 helper。`MONITOR_WATCHER`（`:23`）是进程级单例，`start_monitor_watcher` 会先 abort 旧 watcher。
- 生产 caller：独立引擎 `screenpipe-engine.rs:44/1157/1166` 与 App `capture_session.rs:24/214/223` 起停 watcher；两者都把 `Arc<VisionManager>` 与可选 `AudioManager` 传入。watcher 通过 manager 的 `pub(crate)` 方法（status/start/stop/start_monitor_handle/stop_monitor/active_monitors/set_expected_monitors/set_monitor_capture_expected/monitor_liveness_snapshots/is_monitor_allowed/is_monitor_user_disabled/db_handle）驱动生命周期。
- 测试：27 项，其中 `locked_monitor_retry_waits_for_the_unlock_event`（`:1296-1314`）带 `#[cfg(target_os = "macos")]`；其余 26 项是纯同步决策/布局测试，不访问 DB、SCK 或 CG。全部静态计数，未运行。

**职责与关键不变量**

- 文件目前承担两组不同 job：
  1. **I/O 编排**：DRM 暂停/恢复、工作日程暂停/恢复、锁屏等待、`VisionManager` 未 Running 时重试启动、拓扑枚举与权限分类、热插拔增删、macOS capture 配置刷新、显示布局快照、拓扑事件发送、退避轮询。
  2. **clock-free 停摆策略**：`VisionWatchdogConfig` 与阈值常量、`PRODUCTION_VISION_WATCHDOG`、`vision_watchdog_config()`、`vision_capture_wedged_with`、`vision_capture_silent_with`、`silent_stale_window`、`secs_since_last_user_input`、`classify_vision_stall`、`first_monitor_stall`、`VisionStallKind`/`DetectedVisionStall`、`watchdog_capture_expected`、`restart_cooldown_elapsed`。这组用注入 config + 手工时间戳做决策，27 项测试里约 24 项只测它。
- 停摆判定合同（#3939）：still-attempting 需要 attempt 新鲜（<60s）、db write 存在且 stale（>120s）、uptime 超过 120s；gone-silent 需要 loop heartbeat 也停止（>=60s），db stale 空闲路径 >240s、用户在场路径 >65s；never-produced 需要 uptime >240s 且从未写成功。attended 窗口必须早于桌面 150s 告警，且 attended < idle；never-produced 不因用户在场而缩短。
- 空枚举权限分类合同：锁屏 → 重置；CG 报告有 awake 显示器 → 计数 +1；CG 报告空集合 → 重置；CG 不可读 → 保持；连续 3 次才升级并报告权限。必须用 `capture_ready_display_ids`，不能用 `usable_display_ids`（后者保留睡眠外接屏，会把正常睡眠误报成权限撤销）。
- DRM 合同：DRM 聚焦时停止 vision 与 SCK output audio，之后只用 AX 轮询焦点应用（`spawn_blocking`），每 2s 检查；不调用 SCK 枚举。清除后重启 vision/audio、抑制一次拓扑事件并重填 known_monitors。
- 日程合同：暂停时停 vision 与 audio，30s 检查；恢复时重启、抑制拓扑事件并重填 known_monitors。
- 锁屏/启动合同：macOS 锁屏时不枚举 SCK，等待解锁通知；启动时若锁屏则延迟枚举。非 macOS 固定 5s。
- 重试合同：manager 非 Running 时等待解锁或 5s 后重试 `start()`；失败日志首次 warn、后续 debug；错误含 `ZERO_DISPLAYS_ENUMERATED` 时走空枚举分类，否则重置计数。
- 拓扑对账合同：枚举成功时清空异常计数并按进程级权限 verdict 报告恢复；`PermissionDenied` 每轮都报告（post-wake grace 会吞首次），退避 30s；空枚举先分类，升级则退避 30s，否则 5s；其他错误 5s。热插拔只对 allowlist 且非用户暂停的显示器启动；断开用最后已知名称发送事件。
- 期望/心跳合同：`set_expected_monitors` 只含 allowlist 选中的；`expected_ids` 再排除用户暂停与 CG 非 capture-ready；`system_paused` = 锁屏/刚唤醒/PowerProfile FullPause；`capture_expected` 只在非暂停且 expected 非空时为 true；watchdog 只检查 expected 且 capture_expected 的每显示器 snapshot，一个健康显示器不能掩盖沉默兄弟。
- 布局快照合同：canonical JSON 按 runtime id 排序、字段固定；按完整几何（含位置/分辨率/主屏）diff，而不是 id 集合；DB 写入 5s 超时，失败下轮重试；启动时从 DB seed，避免重复写。
- 退避/事件合同：macOS 有显示 reconfig 回调时 backstop 60s，否则 min(60s, 5s)；非 macOS 5s；DRM/日程恢复与 boot 首轮抑制 `monitor_topology_changed`。
- 单例合同：`MONITOR_WATCHER` 是进程级 `Lazy<Mutex<Option<JoinHandle>>>`；start 静默 abort 旧任务，stop 只 abort。

**Depth / deletion test 与切片判断**

- 删除整个文件会让引擎 bin 与 App 各自重建 DRM/日程/锁屏/权限/拓扑/布局/看门狗逻辑，`VisionManager` 也会失去唯一的对账驱动者；不可删除。
- 但文件内的 clock-free 停摆策略与 I/O 编排是两个不同 job：前者可注入 config 与时间戳、无平台 API、测试密集，且是历史上反复调参的区域（#3939、attended 窗口早于桌面告警、never-produced 保留预热窗）；后者依赖 SCK/CG/DB/permission_monitor/事件总线。把前者迁到 `vision_manager/watchdog.rs` 是 Locality 收益，不是按行数拆；对外 `start/stop_monitor_watcher` 与 `mod.rs` 导出零变化。
- 统一权限判定（`classify_empty_enumeration` 带 `permission_monitor` 副作用）、布局快照与 `wait_for_monitor_retry` 暂不并入本切片：它们分别有平台副作用或平台 I/O，硬合并会制造新的跨 job 依赖。

**有界切片计划（planned，未建 spec/branch/worktree）**

- 目标文件：新建 `crates/screenpipe-engine/src/vision_manager/watchdog.rs`，在 `vision_manager/mod.rs` 增加私有 `mod watchdog;`；不改任何公开 re-export。
- 迁入：
  - 阈值常量与 `VisionWatchdogConfig`/`PRODUCTION_VISION_WATCHDOG`/`vision_watchdog_config()`（`monitor_watcher.rs:46-161`，含 `monitor_backstop` 的 `#[cfg_attr(not(target_os = "macos"), allow(dead_code))]`）；
  - `#[cfg(test)]` 包装 `vision_capture_wedged`/`vision_capture_silent`（`:170-186`、`:205-235`）；
  - `secs_since_last_user_input`、`silent_stale_window`、`vision_capture_silent_with`、`VisionStallKind`、`DetectedVisionStall`、`classify_vision_stall`、`first_monitor_stall`、`watchdog_capture_expected`、`restart_cooldown_elapsed`（`:237-412`）；
  - 对应测试 `healthy_recent_write_is_not_wedged` 至 `accelerated_profile_preserves_stall_shape_ordering`（`:1344-1757`）。
- 保留在 `monitor_watcher.rs`：循环主体与局部状态、`now_epoch_secs`、`wait_for_monitor_retry`、`classify_empty_enumeration`/`next_anomalous_empty_count` 与 `NO_MONITORS_PERMISSION_THRESHOLD`、`canonical_display_layout_json`/`persist_display_layout`、`start/stop_monitor_watcher`，以及 `locked_monitor_retry...`/`anomalous_empty_counter...`/布局测试（`:1759-1829`）。所有 `WEDGE_*`/`SILENT_*` 阈值常量、`ATTENDED_INPUT_FRESH_SECS` 与 `VisionWatchdogConfig` 一起迁入 `watchdog.rs`（分类器只从 watchdog 读取）。
- 依赖与 cfg：`watchdog.rs` 从 `super::manager` 导入 `MonitorLivenessSnapshot`；`vision_watchdog_config()` 保留 `#[cfg(debug_assertions)]` 下的 `crate::event_driven_capture::e2e_capture_loop_silent_fault_started()`；`secs_since_last_user_input` 保留 `crate::ui_recorder::ui_recorder_status_snapshot()`；`DetectedVisionStall` 保留 `screenpipe_screen::CaptureLoopStage`。
- 非目标：不改阈值/判定语义/日志字段/事件名/重试节奏/DRM/日程/权限/布局逻辑；不改 `VisionManager` 或 `mod.rs` 公开面；不改 watcher 单例与 start/stop 行为；不新增 trait/抽象/配置；不移动权限分类、布局与 `wait_for_monitor_retry`。
- 验收前置（接手 Agent 执行，本批 not-run）：`cargo check -p screenpipe-engine`；`cargo test -p screenpipe-engine vision_manager`；确认 watcher 27 项与 manager 12 项测试筛选命中且无新增 warning；`git diff --check`；`git status --porcelain` 只应有 `vision_manager/mod.rs`、`vision_manager/monitor_watcher.rs`、`vision_manager/watchdog.rs`；若 `cargo test` 因平台采集/DB 前置不可用，必须记录 blocked 而不是通过。
- 停止条件：需要改公开导出或可见性、剩余代码仍引用被移 helper、测试筛选无法稳定命中、出现非纯搬运行为 diff，或 debug 构建出现 dead_code/unused import。

**Behavior clues（不在本项修复）**

- C191-B1：27 项测试；1 项 `#[cfg(target_os = "macos")]` 异步等待测试，其余 26 项纯同步；全部静态计数未运行。
- C191-B2：阈值：attempt fresh 60s、db stale 120s、min uptime 120s、restart cooldown 300s；silent idle 240s、attended 65s、input fresh 120s、never-produced uptime 240s；debug E2E 有加速档。
- C191-B3：attended 窗口必须早于桌面 150s 告警，且 attended < idle；`attended_gone_silent_recovers_before_the_desktop_alert` 与 `attended_window_stays_below_the_idle_window` 固定顺序。
- C191-B4：loop heartbeat 区分“focus 暂停但任务活着”与“任务死掉”；只看 attempt 会把 focus Cold 状态误判成停摆。
- C191-B5：空枚举分类的四种输入（锁屏/有 awake/全睡眠/CG 不可读）分别是重置/计数/重置/保持；非 macOS 永不升级。
- C191-B6：DRM 路径只用 AX 轮询，不调用 SCK 枚举；恢复时抑制一次拓扑事件。
- C191-B7：日程暂停 30s 检查；恢复时同样抑制拓扑事件并重填 known_monitors。
- C191-B8：macOS 锁屏时等待解锁通知而不是按固定间隔探 SCK；启动枚举也延后到解锁。
- C191-B9：`PermissionDenied` 每轮都报告权限状态；成功枚举时按进程级 verdict 清 latch，不能依赖 task-local 日志位。
- C191-B10：布局快照按完整几何 diff，同 id 重排也会记录；DB 写 5s 超时、失败下轮重试。
- C191-B11：macOS 同 id 的 scale/layout 变化也要 stop+start 替换 capture configuration；不是只在 id 集合变化时刷新。
- C191-B12：拓扑事件在 DRM/日程恢复与 boot 首轮抑制；断开事件用最后已知名称。
- C191-B13：macOS backstop 在 display reconfig 回调注册时为 60s，未注册时 min(60s, 5s)；非 macOS 5s。
- C191-B14：`MONITOR_WATCHER` 是进程级单例，start 会静默 abort 前一个；这是合同，不是缺陷。
- C191-B15：`vision_watchdog_config()` 在 debug 且 E2E silent-fault 已 arm 时返回加速档；`e2e_complete_capture_loop_silent_fault()` 在检测到停摆时推进 E2E 状态。搬迁时这两个耦合点必须保留。

**风险与下一步**

- 未运行 Cargo/SCK/CG/DB/App；27 项测试为静态计数，acceptance 仍 not-run；切片 implementation 仍 not-started。
- 纯搬运风险：`#[cfg(test)]` 包装、`monitor_backstop` 的 cfg_attr、debug 加速档、`e2e_capture_loop_silent_fault_*` 与 `ui_recorder_status_snapshot` 路径若漏迁会产生 dead_code/unused warning 或行为差异。
- 验收时 `cargo test -p screenpipe-engine vision_manager` 可能受平台采集/DB 前置影响；若不可用，记录 blocked，不得写成通过。
- 本批未建 spec/branch/worktree；切片由接手 Agent 从最新 `Master-2` 建独立 worktree 实施，公开接口零变化。
