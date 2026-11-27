<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G04/G05 批次三十四：音频流抽象与本地保留策略职责复核

基线：当前计划分支 HEAD `e0bf61bfadb913f86c091df04eb0b0a401680d6d`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C106/C169 的 queue `current.blob` 均等于工作树与 `Master-2`（C106 `dc86971f0cf634f2e0cf181356ab91b9d51e91ed`，C169 `3f15c9a161d16a5abdb11e275ad14a0068de4d60`），`drift` 均为 `unchanged`。结论为 **C106 / C169 reviewed + keep**。本次是静态结构复核，未运行 Cargo、音频设备、PulseAudio、CoreAudio/SCK、WASAPI、SQLite、后台保留任务或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-audio/src/core/stream.rs` 1304 行；`crates/screenpipe-engine/src/retention.rs` 1301 行。
- 核对模块边界：C106 的兄弟模块 `core/device.rs`、`core/process_tap/{macos,windows,null}.rs`、`core/vpio_process.rs`、`core/pulse.rs`、`core/run_record_and_transcribe.rs`；C169 的 `screenpipe-engine/src/server.rs`、`bin/screenpipe-engine.rs`、`cli/mod.rs` 与 `screenpipe-db/src/db/maintenance.rs`。
- 测试按声明与平台 cfg 静态计数（详见各节），未运行。
- 核对消费者：C106 用 `rg` 搜索 `AudioStream`/`AudioStreamConfig`/`SampleRateValue`/`from_wav`/`from_device`/`capture_failed`/`is_sck_backed`（排除 `target/`）；C169 搜索 5 个公开类型与 3 个 handler。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Cargo、音频设备、SQLite、保留任务或本地 HTTP。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C106 `crates/screenpipe-audio/src/core/stream.rs` — reviewed + keep

**Interface 与调用方**

- 产品公共面：`AudioStreamConfig`（`:39`，`new`/`sample_rate`/`channels`）、`SampleRateValue(pub u32)`（`:46`）、`AudioStream`（`:78`；pub 字段 `device`、`device_config`、`is_disconnected`、`is_sck_backed`，`pub(crate) capture_failed`）及其 `from_device`（`:150`）、`subscribe`（`:542`）、`stop`（`:546`）、`is_disconnected`（`:591`）、`from_wav`（`:659`）。
- Backend 交界：`AudioStreamConfig` 被 `core/pulse.rs:22/283/356/420`、`core/process_tap/windows.rs:65/130/151/299/307/308/489`、`core/process_tap/null.rs:11/21/33`、`core/vpio_process.rs:7/25/59/60/62/69/101/218` 使用；它让 cpal/PulseAudio/Process Tap/VPIO 共享同一个采样率/声道描述。
- 内部面（`pub(super)`）：`StopMode`（`:97`）、`StreamControl`（`:116`）、`build_input_stream`（`:808`）；没有跨父模块 caller（其他 `device.build_input_stream` 是 cpal trait 方法，不是本函数）。`from_sender_for_test`（`:603`）与 `with_blocked_teardown_for_test`（`:625`）是测试构造器，不算产品 Interface。
- 生产 caller：`device/device_manager.rs:6/33/218/242/250/289` 创建、保存、停止流；`core/mod.rs:27/92/112` 把 `Arc<AudioStream>` 传给录制循环；`core/run_record_and_transcribe.rs:209/375/528/559` 读 `capture_failed`、`:651/710` 读 `is_sck_backed`；`screenpipe-audio-eval/src/bin/eval_diarization.rs:86` 用 `from_wav`；`examples/bt_reopen_probe.rs:110/165` 用 `from_device`；集成测试 `crates/screenpipe-audio/tests/core_tests.rs:69/130/415` 用 `from_device`。
- 测试（15 个声明，按 cfg 分层，静态计数未运行）：
  - `mod from_wav_tests`（`:986`，`#[cfg(test)]`）8 项：`teardown_timeout_retains_native_worker_and_allows_later_cleanup`、`detects_windows_mic_access_denied_without_hiding_other_failures`、`access_denied_remedy_is_emitted_once_per_device` 带 `cfg(not(linux+pulseaudio))`；`device_disconnect_stop_mode_defers_teardown`、`stop_without_wait_preserves_requested_mode`、`from_wav_emits_chunks` 无平台 cfg；`native_aec_remains_enabled_for_capture_worker` 与 `live_native_aec_records_and_flushes_audio` 带 `cfg(macos)`，后者 `#[ignore = "opens the real microphone with native Apple AEC"]`。
  - `mod meeting_tap_stream_tests`（`:1213`，`cfg(test, any(macos, windows))`）1 项：`meeting_tap_stream_builds_for_own_pid`；运行时若 process tap 不可用会打印 skipping 并返回。
  - `mod wasapi_format_tests`（`:1250`，`cfg(test, not(linux+pulseaudio))`）6 项：C922 AEC 文本、HRESULT 数值/十六进制、unsupported format 文本、无关错误、`0x887C001E`。
  - 计数口径：默认 macOS 15 个声明、14 个可运行 + 1 个 ignored（meeting tap 还可能运行时自跳过）；Linux 开 `pulseaudio` 只剩 3 个（`device_disconnect_stop_mode_defers_teardown`、`stop_without_wait_preserves_requested_mode`、`from_wav_emits_chunks`）；不能写成“15 项全平台通过”。

**职责与关键不变量**

- 单一 job：后端无关的音频流构造、订阅与有界停止。它拥有平台后端选择、cpal 采样格式归一为 mono f32、设备错误回调、断连延迟拆除、WASAPI 形状回退与测试/eval 流构造；不拥有设备枚举、VAD/分段/转写、重采样策略或录制循环。
- 后端选择合同：Linux `pulseaudio` 直接走 `pulse` 分支并 drop control receiver；macOS 仅当 `use_coreaudio_tap`、系统输出设备、`MACOS_OUTPUT_AUDIO_DEVICE_NAME` 且 process tap 可用时走进程 tap；Windows 在配置了排除且 process tap 可用时，每个输出设备都走同一个排除感知捕获；否则走 per-process meeting tap（仅 `MEETING_TAP_DEVICE_NAME` + Output），最后才是 cpal/SCK。
- 降级合同：全局 process tap 启动失败会 `warn` 并回退 cpal/SCK；per-process meeting tap 失败必须直接返回 `Err`，由 piggyback sweep 决定回退，不能内联降级成错误归属的音频。
- 采样合同：F32 原样、I16 `/32768.0`、I32 `/2147483648.0`、I8 `/128.0`，全部经 `audio_to_mono` 后广播；未知格式返回 `Err`；broadcast 容量 1000。
- WASAPI 回退合同：primary 配置失败且错误匹配 `-2004287480`、`0x88890008`、`0x887c001e`、`unsupported format` 或 `not supported by the device` 时，改用 `default_input_config()`；仍失败且开启了 AEC 时再关 AEC 重试；全部失败以 `None` 结束（不 panic、不无限重试）。
- 错误回调合同：错误文本含 `The requested device is no longer available` 时发送 `DeferredDeviceDisconnect` 并置 `is_disconnected`；其他错误只记录，若含 `device is no longer valid` 则清 `is_running`。`DeferredDeviceDisconnect` 在暂停/丢弃 CPAL 流前给 HAL 500ms 宽限；`Immediate` 无延迟。
- 停止合同：`stop()` 3s 超时；先发 control 并等待 ack，再锁 worker handle，按 `&mut` 轮询 `JoinHandle`，超时保留 native worker 所有权（`spawn_blocking` abort 不会取消 CoreAudio 工作）；超时返回错误而不是丢句柄。
- Drop 合同：`Drop` 无条件发 `Immediate` 停止并置 `is_disconnected`；即使调用方忘记 `stop()`，控制通道也会收到拆除请求。
- 访问拒绝提示合同：`is_mic_access_denied` 匹配 `access is denied`/`0x80070005`；`first_access_denied_for_device` 用进程级 `OnceLock<Mutex<HashSet<String>>>`，同一设备只提示一次。
- `from_wav` 合同：目标 16kHz mono；非 16kHz 先 `crate::resample`；1024 samples/chunk；最多等 500ms 让 eval 订阅；`realtime` 按 chunk 时长 sleep；发送失败或 `is_disconnected` 时停止；结束时置 `is_disconnected`；设备名 `wav:<path>`，`is_sck_backed=false`。
- 录制交接合同：`capture_failed` 是 `pub(crate)`，由录制循环在发布断连前先冲刷尾部；`is_sck_backed` 只对 SCK 后端启用 macOS 系统音频 watchdog（进程 tap 有自己的静音 watchdog）。

**Depth / deletion test**

- 删除该文件会让 `device_manager`、录制循环、eval 与示例各自重建平台后端选择、cpal 回退、错误分类与有界拆除；`AudioStreamConfig` 还会被四个 backend 模块依赖。公共构造/订阅/停止接口小，内部平台复杂度高，是真实的 deep Module。
- 三个平台后端已经拆在 `pulse.rs`、`process_tap/*`、`vpio_process.rs`；本文件剩下的是选择逻辑、cpal 路径与统一生命周期。把 `from_wav` 拆出去会把它变成需要访问私有字段的外部构造器，或迫使字段公开；把 `AudioStreamConfig` 拆出去只会给五个 backend 增加再导出。按“不按行数拆”的原则保持原位。
- `build_input_stream` 是 `pub(super)` 的内部 seam，测试直接覆盖其错误分类；没有第二个 Adapter 需要它成为公共 seam。

**Behavior clues（不在本项修复）**

- C106-B1：15 个测试声明按 cfg 分层；默认 macOS 14 可运行 + 1 ignored，Linux `pulseaudio` 仅 3 项；meeting tap 测试运行时可能自跳过。静态计数，未运行。
- C106-B2：产品面是 `AudioStream` 的 5 个方法与 `AudioStreamConfig`/`SampleRateValue`；`StopMode`/`StreamControl`/`build_input_stream` 是 `pub(super)`；`from_sender_for_test`/`with_blocked_teardown_for_test` 是测试构造器。
- C106-B3：`start_cpal_stream` 里 `let _ = macos_input_vpio; let input_vpio = false;` 与 `spawn_audio_thread` 的同名参数并存；macOS VPIO 已在上游 `vpio_process::start` 分支处理，改名或“修正”会改变平台路由。
- C106-B4：WASAPI 回退是 primary → `default_input_config` → 关 AEC；终止值是 `None`，不是 panic；错误字符串匹配是 Windows 24H2/C922 的实际回归面。
- C106-B5：`first_access_denied_for_device` 是进程级单例；多流/多设备启动时同一设备只提示一次。
- C106-B6：`stop_with_timeout` 超时保留 native worker 句柄，后续 `stop()` 仍能清理；`spawn_blocking` 的 abort 不会取消 CoreAudio。
- C106-B7：`Drop` 无条件发 `Immediate` 停止并置 `is_disconnected`；显式 `stop()` 与 Drop 是两条拆除路径。
- C106-B8：macOS 进程 tap 只在系统输出设备 + flag + 可用性三者同时满足时启用；Windows 排除配置会覆盖非默认输出选择，多个输出设备会捕获同一系统混音。
- C106-B9：per-process meeting tap 只认 `MEETING_TAP_DEVICE_NAME` + Output；失败必须 `Err`，不能内联回退到全局路径。
- C106-B10：`from_wav` 复用 broadcast 契约与 `stop()`，是 eval/测试夹具而非硬件后端；它把 16k mono 作为管线时序基准。
- C106-B11：`capture_failed` 与 `is_sck_backed` 被录制循环消费；前者控制尾部冲刷，后者控制 macOS SCK watchdog。
- C106-B12：测试覆盖 cpal 配置回退、断连宽限、访问拒绝提示、WAV 播放与 meeting tap 构建；真实麦克风 AEC 测试是 `#[ignore]`。全部静态计数，Cargo/音频设备/平台 API 未运行。

**风险与下一步**

- 未运行 Cargo、CoreAudio/SCK、WASAPI、PulseAudio、VPIO、真实麦克风或 App；15 个声明按 cfg 分层计数，acceptance 仍 not-run。
- 平台验收明确 not-run：Windows/Linux 分支不能因本机 macOS 静态阅读而宣称通过；`live_native_aec_records_and_flushes_audio` 会真开麦克风，保持 ignored。
- 若未来出现第二个非 cpal 后端需要复用本文件的选择/停止逻辑，再以具体 backend 重定 seam；本项不拆 `from_wav`、不拆 `AudioStreamConfig`、不改任何 cfg 或回退顺序。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称音频流、设备回退或拆除已验收。

## C169 `crates/screenpipe-engine/src/retention.rs` — reviewed + keep

**Interface 与调用方**

- 5 个公开类型：`RetentionState`（`:29`，`new`/Default）、`RetentionMode`（`:70`，`Media`/`Lean`/`All`，serde/clap lowercase，默认 Media）、`RetentionConfig`（`:78`，enabled/retention_days/mode，默认 disabled/14/Media）、`RetentionConfigureRequest`（`:100`）、`RetentionStatusResponse`（`:118`）。
- 3 个 HTTP handler：`retention_configure`（`:133`）、`retention_status`（`:262`）、`retention_run`（`:289`）。
- 生产 caller：`server.rs:204` 把 `RetentionState` 放进 `AppState`、`:690` 初始化、`:886-889` 注册 `POST /retention/configure`、`GET /retention/status`、`POST /retention/run`；`cli/mod.rs:834-835` 把 `RetentionMode` 用作 `--retention-mode` 的 `ValueEnum`；`bin/screenpipe-engine.rs:1480-1486` 打印模式、`:113/1723` 构造本地 configure URL。`apps/screenpipe-app-tauri/components/settings/retention-settings.tsx:50` 在前端重复声明 `"media"|"lean"|"all"` 词汇，必须与 serde lowercase 保持一致。
- 私有实现：`RetentionRuntime`（config/task_handle/last_cleanup/last_error/total_deleted/run_now）、`retention_policy_changed`、`spawn_retention_loop`、`retention_cutoff`、`remove_evicted_file`、`do_local_cleanup`。
- 测试：10 项声明，全部静态计数未运行。7 项 `#[tokio::test]` 带 `#[serial_test::serial(background_work)]`（4 个 `all_retention_*`、`do_local_cleanup_resume_from_watermark_skips_reprocessed_range`、`simulated_retention_cycles_old_vs_new_calling_convention`、`do_local_cleanup_failed_batch_does_not_advance_watermark_past_it`）；3 项纯 `#[test]`（策略变更、cutoff 正常/越界）。
- 测试副作用：`all_retention_failure_is_reported_and_retried_after_reopening`（`:951-953`）与 `all_retention_bulk_failure_rolls_back_reports_and_recovers_after_restart`（`:1017-1068`）在运行时 `std::fs::write` 到受版本管理的 `crates/screenpipe-engine/tests/fixtures/retention-failure-diagnostic.txt` 与 `retention-bulk-failure-diagnostic.txt`。跑测试会重写工作树文件，本批不运行。

**职责与关键不变量**

- 单一 job：本地数据保留策略——按天数删除/驱逐旧数据。它拥有 HTTP 配置/状态/立即运行接口、后台 5 分钟调度、暂停感知、watermark 续跑、按模式分批清理与错误记录；不拥有 DB schema、归档/云同步或媒体提取。
- 模式合同：`Media` 只驱逐 mp4/wav/jpeg 并清空对应 DB 文件列；`Lean` 在 Media 基础上剥离每帧 elements/AX JSON 与 `ui_events`，保留 full_text/transcripts/memories 可搜索；`All` 删除 frames/audio_transcriptions/ui_events 及其文件。
- 配置合同：`retention_days` 1..=36500，越界 400；请求缺省 days 时用 14 做校验与首次初始化，但已有 runtime 的缺省请求不改变现有 days；`retention_policy_changed` 只看 days/mode，不看 enabled。
- 运行时合同：已有 runtime 启用中发生 days/mode 变更会 `abort` 旧任务并重启，保证新策略立即生效；禁用只 abort 并置 disabled；首次启用创建 runtime 与任务；未配置且请求 disabled 时不创建 runtime；`retention_status` 未配置返回 disabled/14/Media；`retention_run` 需要已配置且 enabled。
- 调度合同：任务启动先睡 30s；之后 300s interval 与 `Notify` 二选一；每轮先检查 `background_work::is_suspended()`，暂停则整轮跳过；每轮从 state 读取最新 days/mode；cutoff 计算失败（超出 chrono 范围）只 warn 并跳过，绝不 panic 或删除错误窗口。
- Watermark 合同（#4843 回归面）：mode 变更重置 watermark；初始 watermark 取 `get_oldest_timestamp`；已追到 cutoff 时保留 watermark，下一轮直接 no-op；`do_local_cleanup` 返回新的 resume 点，成功批次推进，失败批次停在失败前的位置，下一轮重试同一范围。
- 暂停合同：清理循环在每批前检查 suspended，暂停时 `break` 并保留剩余 range；已受理的录制仍可写入，测试用 `progress_handler` + `insert_snapshot_frame` 证明清理不会阻塞 15s 的 capture 截止时间。
- 分批合同：批次固定 1 小时；`All` 用 `db.next_retention_timestamp(batch_start, hour_end)` 把批次末端对齐到下一条录制时间戳（`None` 时用 `hour_end`）；非 `All` 用整小时；`All` 每批 `yield_now`，非 `All` 每批 sleep 500ms。
- 后处理合同：只有 `All` 且确实删过数据才 `cleanup_orphaned_chunks`；`All`/`Lean` 且确实删过数据才 `PRAGMA incremental_vacuum(1000)`（当前 `auto_vacuum=NONE`，只能阻止增长/复用页，不缩小文件；故意不跑全量 VACUUM 以免独占锁卡住录制）。
- 磁盘合同：DB 事务先清文件引用，再 `remove_evicted_file` 删盘；`NotFound` 只 debug（文件已被压缩/上次清理/手工删除都是健康结果），其他 I/O 错误 warn。
- 边界合同：`retention_cutoff` 用 `Duration::try_days(...).and_then(|d| now.checked_sub_signed(d))`，越界返回 `None`；旧实现 `now - Duration::days(...)` 会 panic。

**Depth / deletion test**

- 删除该文件会让 `server.rs` 的三个路由与 `AppState` 字段、CLI 的 `--retention-mode` 以及所有模式语义各自重建调度、暂停、watermark、失败重试与 DB 清理调用；公共面只有 5 个类型 + 3 个 handler，内部行为很厚，是真实的 deep Module。
- 内部“HTTP handler / 后台循环 / 批次清理”看似三段，但它们共享 `RetentionConfig`、`RetentionMode`、`RetentionRuntime` 与 state 锁；拆成 `routes.rs` + `cleanup.rs` 需要把 runtime 或 spawn 函数提升为 `pub(crate)`，并对同一份状态做跨文件协调。没有第二个调度器或第二种存储后端，按“不按行数拆”的原则保持原位。
- 三个 HTTP handler 是 transport Adapter，`do_local_cleanup` 是策略实现；当前同文件让“新策略立即重启”和“失败批次不推进 watermark”两处合同可以在一个文件内核对，Locality 高于拆分的收益。

**Behavior clues（不在本项修复）**

- C169-B1：两个测试运行时 `std::fs::write` 受版本管理的 `tests/fixtures/retention-*-diagnostic.txt`；跑测试会弄脏工作树，验收时必须预期并核对 diff。
- C169-B2：`simulated_retention_cycles_old_vs_new_calling_convention` 用 `new < old/2`，`do_local_cleanup_resume...` 用 `cold >= 1400ms`、`resumed < 200ms`；负载敏感，静态计数不能写成“稳定通过”。
- C169-B3：7 个 tokio 测试共享 `serial_test::serial(background_work)` 与进程级 `background_work::is_suspended` 单例；并行运行会互相干扰。
- C169-B4：`spawn_retention_loop` 开头 `let _ = config;`，参数实际未用（每轮从 state 读 config）；是死参数，不在本项清理。
- C169-B5：`RetentionConfigureRequest.mode` 的 doc 只写 “media (default) or all”，漏了 `Lean`；注释陈旧，不影响行为。
- C169-B6：启用中的策略变更会 abort + respawn 任务，这是“立即生效”合同；禁用只 abort，不 join。
- C169-B7：mode 变更重置 watermark；Media/Lean 不删 frames，`get_oldest_timestamp` 永不前进，若不重置/不续跑会每轮重扫全历史。
- C169-B8：失败批次停在 `batch_start` 并返回该 watermark；这是 #4843 修复后对抗性复核补的防回归面。
- C169-B9：暂停时保留 pending range，且已 admitted 的捕获仍能落盘；测试用 SQLite `progress_handler` 在第一批中途挂起。
- C169-B10：`All` 用 `next_retention_timestamp` 对齐录制时间戳，非 `All` 用整小时；`All` yield、非 `All` 500ms sleep。
- C169-B11：`incremental_vacuum` 当前是“阻止增长/复用页”，不是缩文件；全量 VACUUM 会独占锁，故意不跑。
- C169-B12：前端 `retention-settings.tsx:50` 重复声明 `"media"|"lean"|"all"`；serde lowercase 是跨层词汇合同。10 项测试全部静态计数，Cargo/SQLite/后台任务/HTTP 未运行。

**风险与下一步**

- 未运行 Cargo、SQLite、后台保留循环或本地 HTTP；10 项测试为静态计数，acceptance 仍 not-run。
- 两个测试会重写 tracked fixture，另有两个时间断言负载敏感；实现方验收时必须单独提交 fixture diff（或确认无 diff）并避免并行跑这两个测试。
- 若未来出现第二个保留执行器（例如云归档共用 watermark）或独立 UI 需要复用调度，再以具体调用面重定 seam；本项不拆 handler/loop/cleanup，也不改 watermark、暂停或 vacuum 语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称本地保留、暂停续跑或失败重试已验收。
