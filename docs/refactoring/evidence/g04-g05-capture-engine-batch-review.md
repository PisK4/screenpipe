<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G04/G05 批次二：屏幕采集、macOS 会议扫描与语义投影职责复核

基线：当前计划分支 HEAD `109400b2436869550c17b366d62f512bfdc27d1f`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C203 / C165 / C182 reviewed + keep**；C203 的旧轮询采集面在当前树内没有生产 caller，但其退役属于公共 API/产品决定，不在本批实施。本次是静态结构复核，未运行 Cargo、AX、DB、真实采集、PII 链或平台流程；候选 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-screen/src/core.rs` 815 行（含 1 项测试）、`crates/screenpipe-engine/src/meeting_watcher/ui_scan/macos.rs` 828 行（4 项测试，其中 2 项 ignored）、`crates/screenpipe-engine/src/semantic_worker.rs` 829 行（9 项测试）。
- caller 用根目录 `rg --glob '*.rs'` 覆盖全仓（含 `crates/`、`apps/screenpipe-app-tauri/src-tauri/src`、benches/examples/integration tests）；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或迁移；没有启动真实 App、采集、AX 扫描、数据库或网络。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照（206 pending / 34 reviewed）；为避免与主线 checkout 的 048 登记改动冲突，本分支未改 README。本批以 HANDOFF 顶部与 queue 为准，README 计数与批次证据入口由集成 Agent 合并时统一刷新。

## C203 `crates/screenpipe-screen/src/core.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`continuous_capture`（`core.rs:157`）、`process_ocr_task`（`:390`）、`CaptureResult`（`:112`）、`WindowOcrResult`（`:121`）、`RawCaptureResult`（`:132`）、`ContinuousCaptureError`（`:140`）、`OcrTaskResult`（`:384`）、`RealtimeVisionEvent`（`:683`）、`WindowOcr`（`:688`）；私有 helper 负责图像/Instant 序列化、窗口 OCR 分派、JSON 解析与屏幕坐标变换。
- 当前树内未找到 `continuous_capture` / `process_ocr_task` 的生产 caller。仅有的引用是：
  - `crates/screenpipe-screen/src/lib.rs:31` 的 `pub mod core;` 与 `:49` 的 `pub use core::RealtimeVisionEvent;`；`RealtimeVisionEvent` 在仓库内没有其他消费者。
  - `crates/screenpipe-screen/tests/windows_vision_test.rs:12` 在 `#[cfg(target_os = "windows")]` 下导入并测试这两个函数（`:61`、`:83`）。
  - `crates/screenpipe-screen/tests/capture_retry_test.rs:1-29` 只是把 `continuous_capture` 的重试分支复制到测试里，不调用生产函数。
- 根目录全仓复核中，`crates/screenpipe-redact/tests/privacy_release.rs:234` 只是测试函数名包含 `continuous_capture`，不引用该函数；其余匹配均为上述 Windows-only 测试、复制逻辑测试、`event_driven_capture.rs:7/916` 的两处注释与 `lib.rs` re-export。这是“本地树内未见 caller”，不是对外部消费者的死代码证明。
- 生产采集已走 `crates/screenpipe-capture/src/paired_capture.rs` 与 `crates/screenpipe-engine/src/event_driven_capture.rs`；后者在 `:7`、`:916` 明确写明替代 polling 的 `continuous_capture`，并在 `paired_capture.rs:554/574/580` 直接按平台选择 OCR 后端，不引用本文件的 `OcrEngine` 分派。
- 本文件只有 `core.rs:709` 的 1 项测试；它走 OCR cache 命中路径，不覆盖真实采集或真实 OCR 引擎。

**职责与关键发现**

- 文件内容是一套旧的轮询采集/窗口 OCR 管线：定时截屏、帧比较、窗口截图、每窗口 OCR 与缓存、JSON 坐标变换、旧实时视觉事件 DTO。职责本身并列且完整，不是同一职责的重复实现。
- 关键事实是：在本地全仓当前树内找不到生产 caller；`continuous_capture` 的 loop 和 `process_ocr_task` 的 OCR worker 只剩历史/测试入口。不能据此断言外部消费者不存在或该 surface 可永久删除。`crates/screenpipe-screen/Cargo.toml` 未声明 `publish = false`，因此“删除公共面”不能仅凭仓库内无 caller 推定安全；外部 fork/下游消费者无法从本地证据排除。
- `screenpipe-connect` 在本 crate 内只被 `core.rs:26` 的云 OCR 使用；`base64` 还被 `custom_ocr.rs:2` 使用。若未来退役，依赖清理需要单独核对，不能顺手改 Cargo。

**Depth / deletion test**

- 如果只按职责拆分，`continuous_capture`、`process_ocr_task`、序列化/坐标变换可以继续分文件，但会制造围绕旧管线的浅 Module；当前唯一合理的“删除测试”是整个模块退役——删除后生产路径不损失任何行为，复杂度直接消失。
- 但这是一次公共 surface 的删除，不是保持 Interface 的结构归位。queue 的默认不变量是保持现有公共 interface，因此本项不能把“仓库内无 caller”当成删除授权。

**保持理由**

- 保持现状，不拆分、不迁 owner。当前文件不是与生产路径重复实现的活跃 Module，而是待退役的旧 surface；按行拆分只会把死代码分散到更多文件。
- 真正的收益来自退役，而不是重构文件内部；退役需要明确的产品/API 支持窗口决定，不能混在“职责拆分”里静默执行。

**Behavior clues（不在本项修复）**

- C203-B1：`continuous_capture` / `process_ocr_task` 在当前树内没有生产 caller；唯一编译期消费者是 Windows-only 测试，`capture_retry_test.rs` 是复制逻辑的孤立测试。
- C203-B2：`RealtimeVisionEvent` 的 crate 级 re-export 没有仓库内消费者；公共面是否存在外部消费者未知，删除需 owner 决定。
- C203-B3：旧管线仍包含帧比较、窗口捕获与 OCR 缓存的完整实现，但生产路径已由 `paired_capture`/`event_driven_capture` 承担；阅读时容易被误导为现行采集实现。

**条件退役草案（未批准，不执行）**

- 前置：维护者明确 `screenpipe-screen` 的旧公共面无外部兼容承诺，或给出弃用窗口；否则保持现状。
- 边界：删除 `core.rs`、`lib.rs` 的 `pub mod core;` / `RealtimeVisionEvent` re-export、`tests/windows_vision_test.rs` 与 `tests/capture_retry_test.rs`；不触碰 `paired_capture`、`event_driven_capture`、`OcrEngine` 枚举或 DB/配置映射。
- 验收前置：macOS 上 `cargo check/test -p screenpipe-screen` 通过；Windows 编译由平台 CI 或真实 Windows 环境确认；`rg` 证明无残留引用。删除 `capture_retry_test.rs` 前，先确认 `event_driven_capture`/monitor refresh 仍覆盖等价的重试与连续失败恢复合同；若该测试是唯一文档化证据，先把断言迁到生产路径或保留为合同测试，不直接丢弃。依赖清理单列一步，不以删除模块为名改 `Cargo.toml`。
- 当前状态：未创建 spec、未写产品代码；若 owner 不做该决定，本候选保持 keep。

**风险与下一步**

- 真实采集、Windows OCR、帧比较、隐私过滤、PII 与性能路径均未运行；keep 不是功能验收。
- 保持；若要退役，先取得公共 API 授权并另立有界切片，不并入本批，也不以“无 caller”替代外部兼容判断。

## C165 `crates/screenpipe-engine/src/meeting_watcher/ui_scan/macos.rs` — reviewed + keep

**Interface 与调用方**

- 平台公共面由 `ui_scan/mod.rs:32-43` 分发：macOS 导出 `find_running_meeting_apps`（`macos.rs:317`）、`discord_profile`（`:569`）、`resolve_browser_pid`（`:605`）、`browser_window_titles`（`:425`）；`MeetingUiScanner::scan_process`（`:454`）是共享 scanner 的 macOS 实现。
- 生产 caller：`ui_scan/pipeline.rs:140`（发现应用）、`:205`（扫描进程）；`audio_process/macos.rs:47`（解析浏览器 PID）、`:79`（窗口标题）、`:113`（发现应用）；`audio_process/resolve.rs:996`（浏览器 PID）与 `:1002`（扫描）；`shared/profiles.rs:598`（Discord profile）。
- `process_name_for_pid`（`:40`）、`walk_for_signals`（`:64`）、`PrecomputedSignal`（`:167`）、`check_signal_match_precomputed`（`:206`）、`get_ax_string_attr`（`:260`）、`get_ax_identifier`（`:278`）、`get_app_name_for_pid`（`:301`）、`has_browser_meeting_url`（`:395`）为 `pub(crate)`/私有；`rg` 未找到模块外的实际 caller（`shared/signal_match.rs` 只在文档中引用 `walk_for_signals` 与 `check_signal_match_precomputed`）。
- 测试：`live_tests`（`:621`）与 `live_tests2`（`:712`）各 1 项，均 `#[ignore]`；`runtime_smoke`（`:790`）有 2 项非 ignored：进程名解码边界与 250 次短进程/NSWorkspace 枚举。`ui_scan/tests.rs` 覆盖共享 `check_signal_match`、`AttrNeeds` 与 `window_title_is_ignored`，没有直接覆盖 macOS 的 `check_signal_match_precomputed`。

**职责与关键不变量**

- macOS AX 扫描 adapter：用 `NSWorkspace` 枚举运行应用，用 libproc 解析进程名，按 profile 匹配原生应用名或浏览器 URL/title，遍历所有窗口的 AX 树查找 call signals。
- 关键安全/行为合同：
  - `process_name_for_pid` 走 libproc，不使用可能在 Intel macOS 退出时产生无效 CFString 的 `NSRunningApplication.localizedName`；这是防止 `CFStringGetLength` 段错误的既有原因，不能换成更“自然”的 Foundation API。
  - `scan_process` 用 `catch_unwind` 包住 cidre/ObjC FFI 调用，panic 返回空匹配而不是终止扫描；每窗口有 messaging timeout，按 `max_depth`/`scan_timeout` 提前退出。
  - `find_running_meeting_apps` 在 `currently_tracking` 命中时仍把该浏览器进程纳入结果，即使当前标签页已没有 URL；否则用户切换标签会丢会议。
  - 浏览器窗口判定先用 AXDocument URL，再对无 URL 的窗口使用锚定的 `browser_title_patterns`；`ignore_window_titles` 按窗口精确匹配，避免把同一进程的消息窗口当成会议窗口。
  - Discord profile 要求 `Disconnect` + `Mute` 两个信号（min=2），避免仅凭常驻的 Mute/Deafen 控件误判。

**Depth / deletion test**

- 同一 Interface 在 `ui_scan` 下有三个真实 Adapter：`macos.rs`、`windows.rs`、`null.rs`；平台分发在 `ui_scan/mod.rs`。删除 macOS 实现会把 ObjC/AX/libproc 知识推回 `pipeline.rs`、`audio_process` 或共享 scanner，并留下 Windows/null 两套行为无法对齐。
- 828 行是平台 adapter 的完整实现（发现、URL 判定、AX 遍历、忽略规则、profile），不是多个职责的重复；拆分 `walk_for_signals`/match/profile 文件只会围绕同一次扫描传递状态，增加浅层文件。没有第二个 macOS 扫描策略或第二个消费者。
- 内部 helper 的 `pub(crate)` 面比实际需要宽（C165-B2），但收紧可见性是清理，不构成 Module 拆分收益。

**保持理由**

- 保持 macOS adapter 为单一 owner，平台 seam 已由 `ui_scan` 分发承担；不因 828 行或 helper 数量拆文件。
- `process_name_for_pid` 的安全原因、`catch_unwind`、per-window 忽略与 URL-first 匹配是同一扫描合同，不能拆散。

**Behavior clues（不在本项修复）**

- C165-B1：macOS 的 `check_signal_match_precomputed` 没有直接单元测试；共享 matcher 的测试覆盖的是另一条 Windows/test 路径。两条 matcher 必须保持语义一致，后续改动需要同时核对。
- C165-B2：`walk_for_signals`、`PrecomputedSignal`、`check_signal_match_precomputed`、`get_ax_string_attr`、`get_ax_identifier`、`get_app_name_for_pid`、`has_browser_meeting_url` 目前没有模块外 caller，`pub(crate)` 面可收紧；这是可见性清理线索，不是功能缺陷。
- C165-B3：`runtime_smoke` 的第二项会 spawn 250 个 `/usr/bin/true` 并调用真实 `NSWorkspace` 枚举；本轮未运行，真实 AX 权限、会议应用、Little Arc 与 Windows/Linux 均 not-run。

**风险与下一步**

- 真实 macOS AX 扫描、会议应用行为、辅助功能权限、Intel/Apple Silicon 差异、Windows/Linux 均未运行；4 项测试是静态核对，acceptance 仍 not-run。
- 保持；若未来出现第二种 macOS 扫描策略或共享的跨平台 AX walker，再以具体变化重定 seam；不以行数触发拆分。

## C182 `crates/screenpipe-engine/src/semantic_worker.rs` — reviewed + keep

**Interface 与调用方**

- 模块 Interface：`spawn_semantic_projection_worker(db, runtime) -> SemanticProjectionSender`（`:84`）、`SemanticProjectionSender::submit(job) -> bool`（`:79`）、`SemanticProjectionJob::from_capture(...)`（`:55`）；worker、watch channel、缓存、批处理、PII 清洗与 DB 写入均为私有实现。
- 生产 caller：`crates/screenpipe-engine/src/vision_manager/manager.rs:231` 仅在 `enable_semantic_context && semantic_context_mode.includes_memory()` 时构造 worker；`event_driven_capture.rs:16/328/1041` 传递 sender，`:4128` 在 `paired_capture` 返回后、且 `monitor_hosts_focus && ax_screenshot_coherent` 时提交。
- 测试：9 项（`:520`），包括缓存边界/淘汰、批处理、watch 只保留最新任务、结构节点合并顺序、locale 归一化，以及两项使用 `sqlite::memory:` 的 worker/DB 集成测试（`:704`、`:778`）；没有 ignored 测试。

**职责与关键不变量**

- 捕获后的语义投影 worker：watch channel 只保留一个待处理任务，捕获循环从不等待解析或数据库容量；关闭配置时根本不构造 worker。
- 有界解析运行缓存（`SEMANTIC_RUN_CACHE_CAPACITY = 256`）按与持久化 fingerprint 相同的字段缓存 run；删除 run 后从缓存剔除，避免把新帧挂到已删除 run。
- 附件批处理（32 条或 2 秒 deadline）；flush 失败时清空缓存与待写批次，帧保留通用采集，下一次同一屏幕会重新投影；worker 用 Arc 指针身份清除待处理槽，避免清掉捕获线程刚发布的新任务。
- PII 在构造 `CapturedAccessibilityNode` 前清洗；parser registry 每个 worker 构建一次；不支持的应用在复制节点字符串前就返回；空树/未处理/空结果都是正常 no-op。

**Depth / deletion test**

- 删除该 Module 会把 watch channel 语义、缓存边界、批处理与失败恢复、PII 清洗和 DB attachment 写回复制到 `vision_manager`/`event_driven_capture` 的捕获热路径；这正是捕获循环不能承担的阻塞与状态知识。
- 没有第二种投影策略或第二个 worker；把 cache/state/sanitize 拆成子文件会围绕同一个 `SemanticProjectionState` 传递，增加浅层。当前分区可读，不需要按文件行数拆分。

**保持理由**

- 保持单一 worker owner，维持“捕获只投递、不等待”的合同；9 项测试通过同一 Interface 覆盖缓存/批处理/PII/DB 路径。
- `submit` 的 latest-only 语义与 capture 的顺序/时序强相关，不能外移到 caller。

**Behavior clues（不在本项修复）**

- C182-B1：`semantic_locale_hint` 的 env 选择（`LC_ALL`/`LC_TIME`/`LANG`）只缓存一次；测试覆盖 `normalize_locale_hint`，没有覆盖 env 优先级/空值路径。
- C182-B2：worker 忙时“指针身份清除待处理槽”的交错没有直接测试；现有测试只验证 watch 槽保留最新任务。
- C182-B3：`SemanticRunCacheKey` 不包含 parser manifest/registry 版本，正确性依赖 worker 生命周期内 registry 不变；若未来支持运行时热更新 parser registry，需要重新核对缓存键。
- C182-B4：attachment flush 失败会丢弃本批待写项并清空缓存，这是有意的恢复策略（通用采集保留，下一次重新投影）；日志只有 warn，未提供重试计数/可观测指标。

**风险与下一步**

- 真实 SQLite 文件、录制/捕获、PII 规则、App AX 树、Windows/Linux 与长期运行未验证；9 项测试为静态核对，acceptance 仍 not-run。
- 保持；若 parser registry 变为运行时可变，或出现第二个投影消费者，再评估缓存键与 seam；B1..B4 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖或配置。
- C203 的旧轮询采集面在当前树内无生产 caller；这是候选退役线索，不是本批授权。退役需要公共 API/产品决定，已写入条件草案与重新打开条件。
- C165 的 macOS/Windows/null 三 Adapter 是真实平台 seam；C182 的捕获后 worker 是深 Module。二者均不因行数或 helper 可见性拆分。
- 本次只把“为什么保持”和“重新打开条件”落账；真实 AX/采集/OCR/DB/平台验收仍未运行，候选 acceptance 仍 not-run。
