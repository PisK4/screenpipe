<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05 批次二十二：DRM 检测与快照压实职责复核

基线：当前计划分支 HEAD `d38936213ebc188410e9321316c5322b7db272b7`；产品树 `Master-2@8b303bf5f`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C156/C185 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C156 / C185 reviewed + keep**。本次是静态结构复核，未运行 Cargo、AX/CGWindowList、ScreenCaptureKit、ffmpeg、SQLite、Tauri 或真实 Netflix/锁定/电池/热状态；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/drm_detector.rs` 1059 行（21 个测试属性，2 项 `#[ignore]`，6 项 macOS 条件编译）、`crates/screenpipe-engine/src/snapshot_compaction.rs` 1197 行（21 项测试，无 ignored/平台门控）。
- C156 另核对 `event_driven_capture.rs:1203/1366/1379/1938/2066/4018`、`routes/health.rs:2107`、`recording_coverage.rs:172`、`vision_manager/monitor_watcher.rs:717-762`、App `capture_session.rs:239/284` 与 `health.rs` 对 `drm_content_paused` 的消费、`screenpipe-config/src/recording.rs:667` 的 `pause_on_drm_content` 开关。
- C185 另核对 App `capture_session.rs:317-328`、engine binary `screenpipe-engine.rs:1007-1017`、`server_core.rs:357-359` 的 media-required 门、`hot_frame_cache.rs:462-480`、DB `frames.rs:71-90`/`write_ops.rs:215-237` 的 queued 写、`compaction_encoder.rs` 的 codec 选择、`crates/screenpipe-db/tests/snapshot_compaction_test.rs` 4 项 tokio 测试与 `query_plan_test.rs:1016-1053` 的 partial-index 断言。
- caller 用根目录 `rg` 核对 Rust crate 与 App；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、AX、ScreenCaptureKit、ffmpeg、SQLite 或真实媒体。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C156 `crates/screenpipe-engine/src/drm_detector.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`set_ui_recorder_stop_flag`（`:42`）、`stop_ui_recorder`（`:49`）、`drm_content_paused`（`:59`）、`set_drm_paused`（`:64`）、`is_drm_app`（`:98`）、`is_drm_url`（`:132`）、`is_drm_content`（`:161`）、`check_and_update_drm_state`（`:175`）、`pre_capture_drm_check`（macOS `:329` / 非 macOS `false` stub `:404`）、`poll_drm_clear`（macOS `:492` / 非 macOS 清标志 stub `:624`）。私有：`DRM_APPS`/`DRM_DOMAINS`/`DRM_URL_PATHS`/`BROWSER_APPS`、`get_focused_app_info`、`get_drm_url_from_window_title`、`any_drm_window_on_screen`、`is_browser`、`get_browser_url_ax`、Safari/Arc AppleScript 回退。
- 生产 caller：event-driven capture 在采集前用 `pre_capture_drm_check` 阻断（`:1203/2066`），并在状态路径读 `drm_content_paused`/`check_and_update_drm_state`（`:1366/1379/1938/4018`）；monitor watcher 在 DRM 暂停时停止 vision 与 SCK 输出音频、跳过 `list_monitors_detailed()`，每 2s 调 `poll_drm_clear`，清除后重启（`:717-762`）；health 报告 `drm_content_paused`（`:2107`）；`recording_coverage.rs:172` 将 DRM 暂停视为不采帧；App `capture_session.rs:239` 在晚到检测后停止 SCK 音频，`:284` 注册 UI recorder 的 stop flag；配置开关来自 `pause_on_drm_content`（默认 false）。
- 测试：21 个 `#[test]` 属性。2 项 `#[ignore]`（macOS live：`test_poll_drm_clear_live`、`test_pre_capture_blocks_netflix_in_comet`）；另有 4 项 `pre_capture_drm_check` 单测被 `#[cfg(target_os = "macos")]` 门控，2 项 ignored 也在 macOS 门控内。macOS 可运行非 ignored 为 19 项；非 macOS 只编译 15 项。静态计数未运行。

**职责与关键不变量**

- 单一 job：进程级 DRM/内容保护暂停策略与 macOS 探测 Adapter。它把“前台应用/浏览器 URL/任何屏幕上的 DRM 窗口是否受保护”收敛成一个全局原子暂停标志，供采集、vision、音频与 health 共同读取；探测只使用 AX、CoreGraphics 与有限的 AppleScript，绝不在暂停期间调用 ScreenCaptureKit。
- 开关合同：`pause_on_drm_content=false` 时不探测；若标志已被置位会主动清除并返回 false（`:180-185`）。默认关闭，是用户显式 opt-in。
- 匹配合同：`is_drm_app` 对 `max`/`tv` 只做全名精确匹配，其余名称做小写 substring；`is_drm_url` 解析 host，允许精确域名或子域名，`netflix.com.evil.com`/`notdisneyplus.com` 不得匹配；Amazon 只匹配 `amazon.com` 下的 `/gp/video/`（`:76-158`）。
- 状态合同：`DRM_CONTENT_PAUSED` 是全局 SeqCst 原子；`check_and_update_drm_state` 在启用时对 DRM 内容置 true，对已知非 DRM 应用清 false，对空应用名保留当前状态（未知≠安全）；禁用时清 false（`:175-201`）。
- 采集前合同：`pre_capture_drm_check` 是任何 SCK 调用之前的闸门，只用 AX/CGWindowList；已暂停时直接返回 true；`trigger_app_name` 提供快速路径，浏览器触发时查 URL；无 trigger 时查 focused app；AX 查询包 `catch_unwind`，panic 返回 false（`:329-401`）。
- 解除合同：`poll_drm_clear` 只在 focused app 非 DRM、浏览器 URL 非 DRM 且 `any_drm_window_on_screen()` 为 false 时清暂停；focused app 无法读取或 panic 时保持暂停（fail-safe 偏向停录）；多显示器场景即使 focused app 非 DRM，只要任一屏幕仍有 DRM 窗口就继续暂停（`:492-541`）。
- monitor watcher 合同：暂停时先 `vision_manager.stop()` 并停 SCK 输出音频，之后只轮询 AX，每 2s 一次；恢复时重启 vision 与音频、抑制一次 topology 事件、重新枚举 monitor（`:717-762`）。
- UI recorder 合同：`:284` 注册 UI recorder 的 stop flag，供 `stop_ui_recorder` 停止持有原生事件 tap 的 recorder；`stop_ui_recorder` 当前全仓没有 caller（见 B6），实际暂停路径只停 vision 与 SCK 音频。
- 平台合同：非 macOS 的 `pre_capture_drm_check` 恒 false、`poll_drm_clear` 清标志并返回 false；检测策略只在 macOS 生效。

**Depth / deletion test**

- 删除该 Module 会把应用/域名匹配、全局暂停状态、AX/CGWindowList 探测、采集前闸门、解除轮询、monitor watcher 的停/启编排与 health 状态推回 event-driven capture、monitor watcher、health 与 App capture session；这些消费者共享同一个进程级标志，分散后容易出现“某条路径仍持有 SCK 而另一条认为已暂停”的分叉。
- 匹配策略、全局状态与 macOS Adapter 共享同一套“暂停/解除”合同；按纯匹配与平台探测拆文件只会隔离 unsafe FFI、改善阅读，不改变 seam 或 depth，也没有第二种 DRM 探测实现需要 seam。文件长来自一个安全闸门的完整策略与平台 Adapter，不是多个不相关 job。

**Behavior clues（不在本项修复）**

- C156-B1：`pause_on_drm_content` 默认 false；DRM 暂停是 opt-in，不要把它改成默认开启。
- C156-B2：`check_and_update_drm_state` 对空应用名保留现状，而 `pre_capture_drm_check` 无 trigger 且 AX 查询失败时返回 false；前者“未知=保持”，后者“未知=放行”，是两条路径不同的安全取舍。
- C156-B3：`pre_capture_drm_check` 的 trigger 快速路径在 trigger 为非 DRM 应用时直接返回 false，不检查其他屏幕上的 DRM 窗口；多显示器保护只在已经暂停后的 `poll_drm_clear` 生效。之前若从未检测到 DRM，第一次切到非 DRM 窗口可能短暂放行。
- C156-B4：`get_drm_url_from_window_title` 会用标题合成 `https://<domain>`；标题只要含 “netflix” 等 base name 就会暂停。这是安全侧误停，不是漏洞。
- C156-B5：`is_browser` 是小写 substring 匹配；应用名含 “chrome”/“arc” 等子串也会被当作浏览器，可能触发 AppleScript/AX URL 查询。
- C156-B6：`set_ui_recorder_stop_flag` 有生产 caller，但 `stop_ui_recorder` 全仓只有定义；DRM 暂停实际没有停 UI recorder 的事件 tap。退役或接线属于公共 API/产品决定，本项不删。
- C156-B7：`stop_ui_recorder` 只把 stop flag 置 true，没有恢复路径；若未来接线，必须在 recorder 重启后重新注册新 handle，否则旧 flag 会永久停住。
- C156-B8：`poll_drm_clear` 在无法确定 focused app 或 AX panic 时保持暂停；这是 fail-safe，不要为了“自动恢复”改成清标志。
- C156-B9：`is_drm_url` 取 host 时没有剥离端口；带显式端口的 URL（如 `netflix.com:443`）不会被匹配。正常浏览器 URL 通常无端口，但这是解析边界。
- C156-B10：非 macOS 没有 DRM 探测；`poll_drm_clear` stub 会清标志并返回 false，不能据 macOS 测试宣称跨平台 DRM 验收。
- C156-B11：`any_drm_window_on_screen` 只看 layer 0 的 owner 与窗口标题，不检查 URL path；Amazon 的 `/gp/video/` 规则只在 URL 路径生效，窗口标题回退只覆盖域名 base。
- C156-B12：Live/ignored 测试会打开 Comet、访问 Netflix 并操作 AppleScript；它们不是本项可运行验收，也不证明真实内容保护行为。

**风险与下一步**

- 真实 AX/CGWindowList、ScreenCaptureKit 释放、monitor watcher 停/启、SCK 音频停止、health 与 App UI recorder 未运行；21 个测试属性为静态核对（2 ignored、6 macOS 条件编译），acceptance 仍 not-run。
- 保持单一 DRM 暂停策略与 macOS Adapter；若未来引入 Windows/Linux 内容保护探测、把 UI recorder 停止接入 DRM 路径，或匹配规则需要独立配置，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C185 `crates/screenpipe-engine/src/snapshot_compaction.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`start_snapshot_compaction`（`:315`；crate 根 `lib.rs:120` re-export）。私有：`MIN_AGE_SECS=600`、`POLL_INTERVAL_SECS=300`、`MAX_FRAMES_PER_CHUNK=100`、`THROTTLED_FRAMES_PER_CHUNK=50`、`MIN_FRAMES_PER_CHUNK=25`、`MAX_DEFER_AGE_SECS=3600`、`PAUSE_CHECK_INTERVAL_MS=100`、`inter_chunk_pause`、`should_defer_chunk`、`next_poll_delay_secs`、`inspect_snapshot_jpeg`/`prepare_snapshot_batch`、`CompactionPauseReason`/`CompactionConditions`/`pause_reason_for`/`current_pause_reason`、`run_until_paused`、`PartialOutputGuard`、`start_snapshot_compaction` 的 loop、`run_compaction_cycle`、`compact_chunk`、`start_ffmpeg_lowpri`、`calculate_fps`。
- 生产 caller：App `capture_session.rs:317-328` 在 `!disable_snapshot_compaction` 时启动，传入 DB、video_quality、shutdown 订阅、power manager、hot frame cache；engine binary `screenpipe-engine.rs:1007-1017` 同样启动；`server_core.rs:357-359` 把快照压实计入 media-required 启动诊断。
- 依赖：DB `frames.rs:71-90` 的 `insert_video_chunk_with_fps` 与 `write_ops.rs:215-237` 的 `compact_snapshots_queued`/`clear_snapshot_paths_queued` 都走 write queue；`hot_frame_cache.rs:462-480` 用 `(frame_id, mp4_path, offset, fps)` 原地替换热帧指针；`CompactionEncoder::select`/`encode_args`/`record_encode_outcome` 负责 codec 选择、降级与参数。
- 测试：文件内 21 项（六类暂停门、partial-output guard 删除/保留、截断 JPEG 前置校验、只有 marker/缺失/目录 IO 分类、fps 单帧/空/2 帧/10 帧/上下 clamp、热状态暂停、<25 帧且未超 1h 延迟、大/老批次不延迟、backlog 快速/电池/热/无 backlog 延迟）。外部 `snapshot_compaction_test.rs` 4 项 tokio 测试覆盖 DB 指针更新/尾部/清理/混合状态；`query_plan_test.rs:1016-1053` 用本模块的 verbatim SQL 断言必须走 partial index；`compaction_encoder_test.rs` 属于 encoder 模块，不计入本项。静态计数未运行。

**职责与关键不变量**

- 单一 job：后台把单个 JPEG 快照压实成 MP4 chunk 的 worker。它负责选取 10 分钟以上的快照、按设备分组、按热/电状态选择批次、校验 JPEG、低优先级编码、在 DB 指针提交后删除源 JPEG，并更新热帧缓存；不拥有采集、OCR、DB schema 或 codec 探测本身。
- 选取合同：每轮 `SELECT ... WHERE snapshot_path IS NOT NULL AND timestamp < cutoff ORDER BY device_name, timestamp LIMIT 5000`；10 分钟内的 JPEG 留给前端快速加载；部分索引由 `query_plan_test` 守着。
- 批次合同：正常 100 帧/批，热 Serious/Critical 降到 50；少于 25 帧且最老帧未超过 3600s 时延迟，避免产生大量以关键帧为主的小 MP4；超过 1h 的极小批次仍压实，防止安静机器上的 JPEG 永久滞留（`:40-71/451-465`）。
- 暂停合同：六类条件按固定优先级暂停——system suspended、screen locked、on battery、OS low power、capture power-paused、battery-saver mode。周期开始、每批前、每帧前、读文件、写 ffmpeg、finish 前、首个 DB 变更前都会复查；暂停时中止 ffmpeg 并保留源 JPEG（`:190-273/417-419/467/521/606/624/639/673/726`）。
- JPEG 校验合同：编码前要求 SOI `FFD8`、EOI `FFD9`、可读尺寸且宽高 >0；缺失文件/截断/marker-only 归为 Invalid 并清空 DB 指针，其他 IO 错误归为 Retryable 留待下轮；避免 image2pipe 被一个坏首帧毒化整批（`:100-188`）。
- 编码合同：JPEG 原始字节直接喂 ffmpeg image2pipe（mjpeg），不经过 Rust 解码；unix 用 `nice -n 19`，Windows 用 `IDLE_PRIORITY_CLASS|CREATE_NO_WINDOW`；`kill_on_drop(true)` 防止暂停/shutdown 后留下后台编码器；只有 ffmpeg clean exit 且无写入错误才算成功，fragmented MP4 的非空前缀不能证明完整（`:587-706/815-877`）。
- 所有权合同：`PartialOutputGuard` 在首个 DB 变更前 `preserve()`；此后 MP4 归 DB 所有，shutdown 竞态最多留下孤儿文件，不会出现“指针指向已被删除的 MP4”；首个 DB 变更前仍失败则删除部分 MP4，源 JPEG 保持唯一真相（`:285-312/730-733`）。
- DB 合同：chunk 行与帧指针都走 write queue；`compact_snapshots_queued` 每 100 帧一批，批间 sleep 10ms，避免长时间持有写信号量饿死音频/帧写入；只更新实际写进视频的帧，`offset_index` 用真实视频位置而非数组下标（`:736-753`）。
- 删除合同：只删除 `encoded_frames` 里实际编码且已提交指针的 JPEG；读取失败/跳过的帧保留 JPEG 与指针，留给下轮；删除失败只 debug，不使整个 chunk 失败（`:755-768`）。
- 缓存合同：成功后用 `(frame_id, mp4_path, offset, fps)` 调 `HotFrameCache::update_compacted_frames`，使前端从 JPEG 直接切到视频 seek；缓存更新失败不影响已提交的 DB。
- fps 合同：首尾时间戳差至少 1s，`frames.len()/duration` clamp 0.1..30；单帧/空批 0.5；时间戳解析失败回退当前时间，可能把 fps 压到下限。
- 轮询合同：初始 60s 延迟让启动完成；正常 300s 一轮；仅当本轮 `frames_found>=5000`、AC、热 Nominal/Fair 时下一轮 5s 快速追赶；shutdown 在每个 sleep/encode 段落可中断。

**Depth / deletion test**

- 删除该 Module 会把 10 分钟选取、按设备分批、六类电源/热暂停、JPEG 前置校验、ffmpeg 低优先级生命周期、部分输出清理、DB 指针提交与源 JPEG 删除顺序推回 App capture session、engine binary 或 event-driven capture；这些步骤共享“先 MP4 落盘、再 DB 提交、最后删 JPEG”的所有权链，分散后极易出现数据丢失或指针指向已删除文件。
- 21 项文件内测试固定了策略/延迟/guard/fps/校验语义，DB 4 项与 partial-index 1 项固定了指针与查询合同；文件长来自一个后台媒体压实 worker 的完整生命周期，不是多个不相关 job。`CompactionEncoder` 已经是独立的 codec seam，拆出暂停策略或 ffmpeg 参数只会暴露内部状态，不增加 depth；没有第二种压实实现需要 seam。

**Behavior clues（不在本项修复）**

- C185-B1：`run_compaction_cycle` 返回的 `Completed(total)` 是“本轮查到的 eligible 行数”，包含被延迟或编码失败的帧，不是实际压实的帧数；`next_poll_delay_secs` 用它决定 5s 快速追赶。字段名与语义有偏差，但这是有意的 backlog 追赶信号。
- C185-B2：暂停分支睡满 300s 再复查；锁屏/电池条件解除后最多等一个 poll 周期，后台压实不追求即时恢复。
- C185-B3：`next_poll_delay_secs` 用的是本轮开始前读到的 `state`；长周期内电源/热状态变化不会改写本次 delay。
- C185-B4：`PreparedSnapshotBatch.invalid_ids` 会立即清空 DB 指针，但不会删除对应 JPEG 文件；损坏文件仍可能留在数据目录。
- C185-B5：chunk insert 成功但后续 `compact_snapshots_queued` 失败时，MP4 已被 `preserve()`，会留下没有完整帧指针的 chunk/孤儿文件；这是“文件比指针安全”的既有取舍。
- C185-B6：源 JPEG 删除失败只 debug；成功压实的文件可能残留在数据目录，不影响 DB 正确性。
- C185-B7：fps 解析失败回退 `Utc::now()`，首尾都失败时 duration 可能被压到 1s 下限，fps 落到 0.1；时间戳由 DB 按文本排序，正常路径不应出现。
- C185-B8：chunk 行与帧指针都走 write queue（`insert_video_chunk_with_fps` 在 `frames.rs:71-90` 也 submit），不是直接写 pool；这保持 SQLite 单 writer 合同，不要改成 `db.pool` 直写。
- C185-B9：`disable_snapshot_compaction` 只阻止 worker 启动；已存在的 JPEG 不会在本模块清理，需要另行走廊/维护逻辑。
- C185-B10：unix 依赖 `nice` 可执行文件；若 spawn `nice` 失败，本轮 chunk 失败并保留 JPEG，没有无 `nice` 回退。
- C185-B11：`start_ffmpeg_lowpri` 用 `image2pipe` + `-r fps` 输入，ffmpeg 假设所有 JPEG 同尺寸；`inspect_snapshot_jpeg` 只记录首帧尺寸，后续帧尺寸不一致时由 ffmpeg scale 处理，可能产生拉伸/编码失败。
- C185-B12：文件内测试不启动 ffmpeg/DB；DB 指针语义靠外部 4 项测试，查询索引靠 query_plan 1 项，真实编码/暂停中断仍 not-run。

**风险与下一步**

- 真实 ffmpeg/VideoToolbox/NVENC/QSV/AMF、SQLite write queue、hot frame cache、电源/热/锁屏事件、shutdown 竞态与真实 JPEG 目录未运行；21 项文件内测试、DB 4 项与 query-plan 1 项为静态核对，acceptance 仍 not-run。
- 保持单一后台快照压实 worker；若未来出现第二种压缩后端、需要把选取/暂停策略独立成跨 worker 调度器，或源文件删除改为事务式清理，再以具体变化重定 seam；B1..B12 不在本项顺手修。
