<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05 批次三十二：音频会议候选解析与帧缓存职责复核

基线：当前计划分支 HEAD `ab98b2c4eea63a025977e28895d92beee5dca354`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C164/C188 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C164 / C188 reviewed + keep**。本次是静态结构复核，未运行 Cargo、ffmpeg、SQLite、平台 A11y/音频 API、会议检测或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/meeting_watcher/audio_process/resolve.rs` 1172 行；`crates/screenpipe-engine/src/video_cache.rs` 1223 行。
- 核对模块边界：`audio_process/mod.rs:89-90` 的 `mod resolve; pub(crate) use resolve::*;`；`audio_process` 目录已拆成 `model/events/suppress/lifecycle/resolve/room_change/state/macos/windows/null/e2e/tests` 等子模块。
- 核对测试：C164 文件内联 6 项（`call_signal_target_tests` 1 + `little_arc_exclusion_tests` 5）；父模块 `tests.rs` 另有 4969 行测试，直接调用 `needs_ax_resolution`/`retain_candidates_with_required_call_signal`/`resolved_platform_identity`/`build_candidates`，不计入本文件声明数。C188 文件内联 4 项（全部覆盖 `pair_frames_with_offsets`），外部 `tests/video_cache_test.rs` 8 项 `#[tokio::test]`，需要真实 ffmpeg 与 DB。均静态计数未运行。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Cargo、ffmpeg、SQLite、平台音频/A11y 或会议检测。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C164 `crates/screenpipe-engine/src/meeting_watcher/audio_process/resolve.rs` — reviewed + keep

**Interface 与调用方**

- 文件是 `audio_process` 已拆出的候选解析子模块，父模块用 `pub(crate) use resolve::*;` 再导出。主要 `pub(crate)` 面：`resolve_tracked_candidates`、`needs_ax_resolution`、`resolved_platform_identity`、`should_use_ax_fallback`、`resolve_active_tab_url_candidate`、`little_arc_meet_candidate_excluding`、`little_arc_meet_candidate`、`db_find_browser_evidence`、`resolve_process_candidate`、`resolve_browser_evidence`、`resolve_ax_browser_candidate`、`resolve_native_platform`、`process_identity_fields`、`known_native_bundle_platform`、`browser_app_name`、`browser_name_for_bundle`、`normalize_browser_display_name`、`browser_names_match`、`platform_name_for_profile`、`title_case_ascii`、`candidate_is_ignored`、`acquire_input_processes`、`retain_candidates_with_required_call_signal`、`build_candidates`。
- 生产 caller：`audio_process/mod.rs:278` 调 `acquire_input_processes`；`:293` 调 `build_candidates`；`:390/499` 调 `resolved_platform_identity`；`tests.rs` 大量直接调用 `needs_ax_resolution`（`:1286` 起）、`retain_candidates_with_required_call_signal`（`:1351` 起）、`resolved_platform_identity`（`:2380` 起）与 `build_candidates`（`:4852`）。call-signal 扫描在 `build_candidates` 内由 `scan_messaging_call_signals` 串联；没有第二个生产模块直接调用该簇。
- 跨文件依赖：`MeetingDetectionProfile` 在 `meeting_watcher/shared/profiles.rs:64`；`ResolvedMeetingCandidate::call_signal_identity` 在 `audio_process/model.rs:150`；`CallSignalEvidence` 在 `model.rs:255`。call-signal 簇同时依赖同文件的 `candidate_call_signal_profile` 与 `platform_name_for_profile`。
- 测试：文件内联 6 项——`call_signal_target_tests` 1 项（browser UI process 选择、原生 PID、诊断 fixture 逐字比对），`little_arc_exclusion_tests` 5 项（full-window slug 排除、Little Arc 保留、trim 比较、空排除等价、非 Arc 拒绝）。父模块 `tests.rs` 的 4969 行覆盖更多 pipeline 行为，不与本文件声明数混报。静态计数未运行。

**职责与关键不变量**

- 单一 job：把一轮音频输入进程快照归因为会议候选。它拥有浏览器 AX/active-tab/DB frame 证据解析、Arc Little Arc fallback、原生平台识别、浏览器名称规范化、忽略词过滤、call-signal 门控与 `build_candidates` 顺序；不拥有进程快照传感器、状态机、抑制窗口或事件发布。
- 解析顺序合同：浏览器进程先看 live AX/active-tab（`live_evidence: true`），再看 DB frame evidence（`live_evidence: false`），都没有则 `UnresolvedBrowser`；live 证据优先于最多 10s 旧的 DB 证据，且只有 live 证据允许单次观测启动会议。原生进程先查 `known_native_bundle_platform`，再按 profile 的 macOS app names / Windows process names 匹配。
- DB 证据合同：`db_find_browser_evidence` 只查最近 10s、按 `MAX(timestamp)` 最新优先、`app_name/window_name` 非空、结果再按 `is_browser_app` 过滤；注释明确 frames.timestamp 是 RFC3339，不能用 SQLite `datetime()` 字符串做词法比较。
- Signal 合同（#4776/#4998）：仅当 `bundle_id`/`owner_bundle_id` 至少一个存在且不含 `renderer` 时阻止（voice note helper）；Windows 上两字段结构性地为 `None` 时必须 fail open，不能把每个 Windows Signal 都拦掉。
- Arc 合同：`arc_window_title_meet_code` 只接受长度 12、`xxx-yyyy-zzz`、全小写 ASCII 的裸 code；Little Arc 只对 Arc 生效，先排除 AppleScript 可见的 full-window 标题（trim 比较），再经 `resolve_active_tab_url_candidate` 以 canonical `https://meet.google.com/<code>` 走同一 profile/ignore 路径。
- 名称合同：`process_identity_fields` 去掉控制字符与 U+200E/U+200F/U+200B/U+FEFF、trim、小写、丢空；`browser_name_for_bundle`/`normalize_browser_display_name` 把 Chrome/Safari/Arc/Firefox/Edge/Brave/Chromium/Opera/Vivaldi/Zen 归一；`browser_names_match` 允许双向 contains，因此调用方必须传已归一化的展示名。
- 平台名合同：`platform_name_for_profile` 按 URL/title pattern 顺序映射 Meet、Zoom、Teams、Slack Huddle（browser）/Slack（native）、Discord、Daily、Webex、WhatsApp、Telegram、FaceTime、Signal；最后回退 macOS app name、URL host 或 `"Meeting"`。这个顺序影响 UI 平台标签与 profile 匹配，不能重排。
- 忽略合同：`ignored_terms` 为空时快速返回 false；否则检查 platform、browser app、meeting URL、title 与进程身份字段的规范化包含；profile 存在时先走 `meeting_app_is_ignored_with_terms`。
- AX 解析合同：`needs_ax_resolution` 在 Idle/Candidate 等 pre-active 状态为 true；Active/Ending 只有 `session_key.is_reattached()` 时为 true，避免会议中每 poll 重走树；`resolved_platform_identity` 只接受 platform 匹配且 `pid.is_some()` 的 resolved session，未解析的浏览器不能被当成可 tap 的进程。
- call-signal 合同：只对 `requires_call_signal` 的 profile 扫描；目标按 session/platform/pid/profile 排序去重；macOS 浏览器用 UI 进程 PID（helper 不行），原生用自身 PID；5s `timeout`、任务失败或超时都返回空证据，随后 `retain_candidates_with_required_call_signal` 扣留候选（fail-closed）；非 macOS/Windows 的 stub 返回空，同样会扣留需要 call signal 的候选。
- 平台 cfg 合同：`CallSignalScanTarget` 是 `#[cfg(any(target_os = "macos", target_os = "windows", test))]`，`browser_app` 字段与 `call_signal_scan_pid` 是 `#[cfg(any(target_os = "macos", test))]`；任何搬移必须保留 `test` 分支，否则非 macOS 的跨平台回归面消失。
- 测试 fixture 合同：`include_str!("../../../tests/fixtures/slack-missing-browser-diagnostic.txt")` 是相对本文件的三级路径；若文件再下沉一层，必须同步改为四级，否则 Linux CI 编译失败。

**Depth / deletion test**

- 删除该文件会把 URL/AX/DB/Arc/原生平台解析、忽略词过滤与 call-signal 门控推回 `audio_process/mod.rs` 或状态机；父模块 4969 行测试与 `mod.rs:278/293/390/499` 的 caller 会断裂。该文件已经是 9481 行 `audio_process` 模块拆出的稳定边界，继续拆的门槛高于首次拆分。
- call-signal 簇看起来像独立 job，但它依赖同文件的 `candidate_call_signal_profile`/`platform_name_for_profile` 与 `model.rs` 的 `call_signal_identity`；拆出后这些 helper 必须变成 `pub(super)` 或被复制，而 `build_candidates` 仍是两者的唯一串联点。它带两组平台 cfg、相对 fixture 路径与 fail-closed 空实现，搬移的回归面大于 Locality 收益；按“不按行数拆”的原则保持原位。
- `acquire_input_processes` 虽然更像传感器适配，但它只被检测循环调用，且需要同步状态/flag/detector；搬到 lifecycle/state 反而扩大公开面。`build_candidates` 的顺序是本文件的核心合同，留在解析模块内最易核对。

**Behavior clues（不在本项修复）**

- C164-B1：文件内联 6 项（call-signal 1 + Little Arc 5）；父模块 `tests.rs` 的 4969 行测试另计，不能把 `needs_ax_resolution`/`retain...`/`resolved_platform_identity` 的父模块调用算成本文件声明数。
- C164-B2：`CallSignalScanTarget` 与 `call_signal_scan_pid` 的 cfg 分别带 `test`；搬移时必须保留，否则 macOS/Linux 上的跨平台回归面丢失。
- C164-B3：测试 fixture 是 `include_str!("../../../tests/fixtures/slack-missing-browser-diagnostic.txt")`；文件下沉会改变相对层级。
- C164-B4：`scan_messaging_call_signals` 在非 macOS/Windows 返回空；5s 超时/任务失败也返回空，随后 call-signal 门控扣留候选——这是“扫描失败即不启动会议”的 fail-closed 合同。
- C164-B5：浏览器解析顺序是 live AX/active-tab → DB evidence → UnresolvedBrowser；只有 live 证据允许单次观测启动会议，DB 证据最多 10s 旧且不能压过 live。
- C164-B6：Signal 只在 bundle/owner_bundle 至少一个存在且不含 `renderer` 时阻止；Windows 两字段为 None 时 fail open。
- C164-B7：Little Arc 只接受长度 12 的 `xxx-yyyy-zzz` 全小写裸 code；full-window 标题先 trim 排除，只有 Arc 生效。
- C164-B8：`needs_ax_resolution` 在 Active/Ending 且 session_key 非 reattached 时返回 false；reattached 合成 key 会继续解析直到身份愈合。
- C164-B9：`resolved_platform_identity` 只接受 platform 匹配且 pid 存在的 resolved session；未解析浏览器不能提供 tap 目标。
- C164-B10：`platform_name_for_profile` 的顺序固定为 Meet/Zoom/Teams/Slack huddle/Discord/Daily/Webex/WhatsApp/Telegram/FaceTime/Signal；Slack 在 browser 与 native 下名称不同。
- C164-B11：`process_identity_fields` 去掉控制字符与 U+200E/F/Z/BOM 并小写；`browser_names_match` 是归一化后的双向 contains，调用方必须先归一化。
- C164-B12：`db_find_browser_evidence` 的 10s 窗口用 `strftime('%Y-%m-%dT%H:%M:%f+00:00')` 生成 RFC3339 边界，并按最新时间排序；不能改回 `datetime()` 词法比较。6 项内联测试静态计数，Cargo/平台 API/真实会议未运行。

**风险与下一步**

- 未运行 Cargo/ffmpeg/SQLite/平台音频或 A11y API/真实会议；6 项内联与父模块测试均为静态计数，acceptance 仍 not-run。
- 若未来 call-signal 扫描出现第二个消费者，或需要独立平台后端，先以具体变化重定 seam；本项不按行数拆 call-signal/Arc/acquire，也不改任何 cfg 或 fail-closed 语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称会议候选解析或 call-signal 门控已验收。

## C188 `crates/screenpipe-engine/src/video_cache.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`FrameCache`（`:452`，`new`/`get_frames` 及 `screenpipe_dir` 字段）、wire 类型 `TimeSeriesFrame`（`:25`）、`DeviceFrame`（`:34`）、`AudioEntry`（`:44`）、`FrameMetadata`（`:79`）。内部实现：`FrameDiskCache`、`CacheMessage`、`CachedFrame`、`CompressionType`、`OrderedFrameStreamer`、ffmpeg 提取与 `pair_frames_with_offsets`。
- 生产 caller：`server.rs:641` 调 `FrameCache::new`；`server.rs:168` 把 `Option<Arc<FrameCache>>` 放进服务状态；`routes/streaming.rs:27` 导入四个 wire 类型并实现 `From<TimeSeriesFrame> for StreamTimeSeriesResponse`；`hot_frame_cache.rs:18` 复用四个 wire 类型生成时间线响应；`lib.rs:98` 公开模块。
- 测试：文件内联 4 项，全部覆盖 `pair_frames_with_offsets`（完整批次、短批次、长批次、offset 唯一）；外部 `crates/screenpipe-engine/tests/video_cache_test.rs` 627 行、8 项 `#[tokio::test]`，覆盖 JPEG 完整性、不同时间取帧、长时间范围、metadata、基础取帧、顺序、缓存有效性与清理，需要真实 ffmpeg 与 DB。均静态计数未运行。

**职责与关键不变量**

- 单一 job：视频帧的磁盘缓存与按时间范围取帧。公共接口小（构造 + 取帧），内部拥有 bincode 索引、逐帧文件、SHA256 校验、按天/容量清理、ffmpeg 批量/逐帧提取、60s 桶有序流式发送与超时/取消。它不拥有数据库写入、热缓存或 WebSocket 协议。
- 磁盘布局合同：`cache_index.bin` 反序列化为 `Vec<CachedFrame>`；`CachedFrame` 字段顺序与 `#[serde(with = "chrono::serde::ts_microseconds")]` 是旧索引兼容面；`AudioEntry.captured_at` 带 `#[serde(skip)]`，为保持 bincode 磁盘布局；逐帧文件名为 `<timestamp_micros>_<device_id>.cache`，device_id 的 `/`、`\`、`:` 替换为 `_`。
- 索引写入合同：`save_index` 写 `.tmp` 后 rename，避免半写索引；空缓存也写入一个合法空 `Vec`；索引加载时逐条检查文件 metadata，缺失文件不入 entries。
- 校验合同：store 时计算 SHA256；get 时只在文件大小变化或 `fastrand::u32(0..100)==0` 时重算校验和，不匹配返回 `Ok(None)`（cache miss），不是错误；这是性能与损坏检测的折中。
- 清理合同：每小时一次；先按 `frame_retention_days` 删过期，再在总量超 `max_cache_size_gb` 时按 BTreeMap 时间顺序删最旧；`total_size` 用 `saturating_sub`；删除失败只 debug，不中止清理；最后原子保存索引。
- 提取合同：第一遍处理缓存命中并立即发送；未命中的 `(FrameData, OCREntry)` 按视频文件分组；第二遍用 ffmpeg 一次性 select 多个 ordinal（`eq(n\,X)` 连接），按 offset 分组，同一帧的多个任务共享同一份字节；fps 过滤为近期 0.1fps、超过 24h 0.05fps；输出缩放 0.8、mjpeg q12–15、单线程。
- 配对合同：`pair_frames_with_offsets` 只在帧数与请求 ordinal 数完全相等时按顺序配对；短批次或长批次都返回 `None`，调用方改用 `extract_frames_individually` 逐帧重提取，绝不能位置错配。
- 流式合同：`OrderedFrameStreamer` 以 60s 桶缓冲，ascending/descending 的 bucket range 与 flush 顺序不同；同一 timestamp 内按首个 device_id 排序；`finish` 按方向排序后发送剩余帧。`get_frames` 的超时是 `10s * duration_minutes`，超时后 abort 并 join 提取任务，返回 `Ok(())`（超时不是 API 错误）。
- 文件完整性合同：`is_video_file_complete` 把修改时间 <60s 的文件视为未完成；否则用 ffmpeg `-f null` 解码判断；metadata 读取失败时直接进入 ffmpeg 检查；空文件/非普通文件在 `extract_frame` 早期跳过。
- 时间戳合同：`parse_timestamp` 先试 RFC3339，再处理 `" UTC"` 后缀与空格转 `T`，缺时区补 `Z`；无法解析返回 anyhow 错误（store 路径）或 cache miss（get 路径）。

**Depth / deletion test**

- 删除该文件会让 `server`、`routes/streaming` 与 `hot_frame_cache` 失去帧缓存与 wire 类型，或被迫各自实现 bincode 索引、ffmpeg 提取、校验与排序；公共接口只有构造与取帧，内部复杂度高，是典型的 deep Module。
- 内部确实有“磁盘缓存 / 提取 / 流式”三段，但它们共享 `CachedFrame`、`AudioEntry`、`FrameMetadata` 与同一请求生命周期，拆开只会把索引格式、配对规则与 bucket 顺序跨文件暴露；按类型拆“wire 类型 vs 实现”更会制造浅 Module。没有第二个 Adapter，也没有可替换的存储后端，当前没有新 seam。
- `hot_frame_cache.rs` 是并行的内存热缓存（今天帧，避免重查询），与 `FrameCache` 的“历史帧磁盘缓存”职责不同；两者是否重复是独立的产品/架构问题，不在本批合并或拆分。

**Behavior clues（不在本项修复）**

- C188-B1：文件内联 4 项只测 `pair_frames_with_offsets`；外部 `video_cache_test.rs` 8 项需真 ffmpeg 与 DB。不能写成“12 项纯单元测试”。
- C188-B2：`cache_index.bin` 是 `Vec<CachedFrame>` 的 bincode；字段顺序、`ts_microseconds` 与 `AudioEntry.captured_at` 的 `#[serde(skip)]` 是旧索引兼容面。
- C188-B3：逐帧文件名是 `<timestamp_micros>_<device_id>.cache`，device_id 的 `/`、`\`、`:` 替换为 `_`。
- C188-B4：`get_frame_data` 只在文件大小变化或 1/100 概率时重算 SHA256；不匹配返回 cache miss，不是错误。
- C188-B5：cleanup 每小时一次，先删超过 `frame_retention_days` 的帧，再按最旧优先删到 `max_cache_size_gb` 以下；`total_size` saturating_sub。
- C188-B6：提取第一遍缓存命中、第二遍 ffmpeg；fps 过滤近期 0.1fps、超过 24h 0.05fps；同一 offset 的多个任务共享同一帧字节。
- C188-B7：`pair_frames_with_offsets` 数量不符必须返回 None 并走逐帧重提取；短/长批次都不能位置配对。
- C188-B8：`OrderedFrameStreamer` 的 60s 桶在 ascending/descending 下 range 与 flush 顺序相反；同一 timestamp 内按首个 device_id 排序。
- C188-B9：`get_frames` 超时为 `10s * duration_minutes`，超时 abort 并 join 提取任务后返回 `Ok(())`。
- C188-B10：`is_video_file_complete` 把修改时间 <60s 的文件视为未完成；否则用 ffmpeg null decode 判断。
- C188-B11：`parse_timestamp` 支持 RFC3339 与 `" UTC"` 后缀；store 路径错误上抛，get 路径错误视为 cache miss。
- C188-B12：`hot_frame_cache.rs` 是并行的内存热缓存，复用同一 wire 类型；与 `FrameCache` 的磁盘历史缓存职责不同，是否合并留待单独判断。12 项测试全部静态计数，Cargo/ffmpeg/SQLite/App 未运行。

**风险与下一步**

- 未运行 Cargo/ffmpeg/SQLite/App；内联 4 项与外部 8 项均为静态计数，acceptance 仍 not-run。
- 若未来 `hot_frame_cache.rs` 与 `FrameCache` 确认职责重叠，再以具体数据模型决定归并；本项不拆 wire 类型、不拆磁盘缓存/提取/流式，也不改 bincode 布局。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称帧缓存、ffmpeg 提取或时间线流式已验收。
