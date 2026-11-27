<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G02/G04/G05 批次十：ONNX 文本打码、视觉管线指标与外部记忆同步职责复核

基线：当前计划分支 HEAD `7f9c9470a`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C196/C204 的 queue `current.blob` 等于工作树与 `Master-2`，`drift` 为 `unchanged`；C157 的 queue 记录 `drift=modified`（origin `d5683f4f…`，current `96b32f39…`），当前 blob 同样等于工作树与 `Master-2`，本批按 current 源码复核。结论为 **C196 / C204 / C157 reviewed + keep**。本次是静态结构复核，未运行 Cargo、ONNX Runtime、模型下载、真实图像/文本、App、Tauri、SQLite、真实记忆同步或磁盘写入；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-redact/src/adapters/onnx.rs` 1190 行（6 项文件内测试，其中 4 项在 `onnx-cpu` runtime 内、2 项跨特性）、`crates/screenpipe-screen/src/metrics.rs` 1209 行（17 项文件内测试）、`crates/screenpipe-engine/src/external_memory_sync.rs` 931 行（14 项文件内测试）。
- C196 另核对 `screenpipe-redact/src/lib.rs:278` 的版本拼接、engine `bin/screenpipe-engine.rs:1861`、App `server_core.rs:1285`、examples 与 privacy 集成测试；C204 另核对 `screenpipe-screen/src/lib.rs:50` 的 re-export、engine `server.rs`/`event_driven_capture.rs`/`recording_coverage.rs`/`routes/websocket.rs` 与 App `server_core.rs`；C157 另核对 engine `routes/memories.rs:387`、App `server_core.rs:72/769/1465` 与 `screenpipe-core` 的渲染/写入层。
- caller 用根目录 `rg` 核对 Rust crate、App、engine、examples 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置、模型或测试；没有启动 App、Tauri、ONNX、模型下载、真实图像/文本、SQLite、记忆同步或磁盘写入。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C196 `crates/screenpipe-redact/src/adapters/onnx.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`OnnxConfig`（`:64`，`model_dir`/`model_file`/`max_seq_len`）、`OnnxConfig::default_model_dir`（`:88`）、`HF_REPO_BASE`（`:113`）、`FILES`（`:132`，四个文件名 + SHA-256）、`ensure_model_present`（`:163`）；`OnnxRedactor`（无 `onnx-cpu` 时 stub `:294`，有特性时 runtime `:352`）、`load_or_download`（`:369`）、`load`（`:374`）；`Redactor` 的 `name`/`version`/`redact_batch`/`required_session`/`preferred_batch_size` 实现。
- 私有面：`sha256_matches`（`:227`）、`hex_encode`（`:237`）、`map_label`（`:247`）、`render_redacted`（`:268`）；runtime 内 `infer`（`:436`）、`infer_batch`（`:480`）、`run_window`（`:552`）、`run_windows`（`:561`）、`infer_windowed`（`:682`）、`RequiredOnnx`（`:727`）、`window_shape`（`:789`）、`bio_decode`（`:833`）、`merge_spans`（`:930`）、`load_remap`（`:954`）、`parse_id2label`（`:985`）、`build_session`（`:1013`）。
- 生产 caller：
  - `screenpipe-redact/src/lib.rs:278` 把 `ONNX_REDACTOR_VERSION` 拼进 `release_model_identity`；
  - engine `bin/screenpipe-engine.rs:1802/1861` 与 App `server_core.rs:1280/1285` 用 `OnnxRedactor::load_or_download(OnnxConfig::default())`；
  - `ImageRedactor` 的兄弟 `RfdetrRedactor` 与 `Redactor` 的 regex/opf adapter 共享 trait；examples `onnx_text_memory_probe.rs`、`work_slice_benchmark.rs`、`v45_phase3_smoke.rs` 与 `tests/privacy_release.rs`/`privacy_stress.rs` 使用同一 Interface。
- 文件内 6 项测试（`:1074-1189`，静态计数）：标签映射已知/未知、BIO 解码、窗口重叠合并、`[SENSITIVE]` 渲染、缺失模型返回 `Unavailable`；其中 label/bio/merge 在 `onnx-cpu` 下。

**职责与关键不变量**

- 单一 ONNX 文本打码 Adapter：模型工件下载/校验、tokenizer/配置/remap 加载、ORT session 构建、滑窗推理、BIO 解码、span 合并与占位符渲染都在同一 Module 后面。
- 模型工件合同：默认 `~/.screenpipe/models/v50_distilled6l/`；优先 `model_quantized.onnx`，否则 `model.onnx`；`tokenizer.json` + `config.json` + 可选 `remap.json`；`FILES` 的 SHA-256 与 `ONNX_REDACTOR_VERSION`、`HF_REPO_BASE` 必须一起升。下载先写 `.partial`、校验后原子 rename；SHA 仍是 `REPLACE_` 时跳过校验。
- 长文本合同：tokenizer 关闭内置 truncation，`infer` 自己按 `max_seq_len` 滑窗（`window_shape` 留 1/4 重叠、最多 48 token），每个窗口复用 `<s>`/`</s>`；`merge_spans` 负责排序、去重、合并窗口边缘拆开的实体。批量路径只对短输入按 2 的幂长度分桶并一次最多 16 条推理，长输入回落到 `infer`，不会重新引入截断。
- 模型/vocab 合同：`remap.json` 把完整 tokenizer id 映射到剪枝后的 embedding 行，缺失 id 用 `unk_new`；BIO 解码遇到同标签连续 `B-X` 会合并（CJK 常见），`I-X` 无对应 `B-X` 时按新 span 处理；未知标签按 `O`。
- session 合同：`build_session` 用 `catch_unwind` 把 ORT 初始化 panic 转成 `Runtime`；关闭 memory pattern、intra/inter-op spinning、CPU arena，`intra_threads(1)`；文本模型刻意不挂 CoreML EP（动态序列长度，ANE 编译器拒绝），仅 DirectML 可选 + CPU 回退。
- 版本/命名合同：`ONNX_REDACTOR_NAME` 必须保留 `_onnx` 后缀，`Pipeline::name` 用它匹配 `pipeline+onnx`；`ONNX_REDACTOR_VERSION=7` 是发布身份的一部分。

**Depth / deletion test**

- 删除该 Module 会把模型下载/校验、tokenizer 配置、滑窗/批量推理、BIO 解码、span 合并与 ORT session 策略推回 engine/App 调用点或 examples；6 项测试通过 `OnnxConfig`、`map_label`、`bio_decode`、`merge_spans` 与 `load` 固定了最容易静默回归的模型路径与解码语义。
- `Redactor` 是真实的运行时 seam（regex/opf/onnx 三个 adapter），本文件是 ONNX 侧的一个 Adapter；把配置/下载拆成 `config.rs`、推理拆成 `infer.rs` 会让“必须一起升”的 model/version/SHA 合同与消费点分开，并要求公共路径 re-export 才能保持 examples/callers 不变。没有第二种文本 ONNX 推理策略需要内部 seam。

**Behavior clues（不在本项修复）**

- C196-B1：`ensure_model_present` 首次运行会真实下载约 116 MB 的模型 + tokenizer/config/remap，并校验 SHA；测试只覆盖缺失模型路径，不是下载验收。
- C196-B2：`model_quantized.onnx` 优先于 `model.onnx`；若两者并存但 quantized 损坏，SHA 校验失败会重下 quantized，不会自动回退 full 模型。
- C196-B3：tokenizer 的 truncation 必须关闭；否则超过 256 token 的 PII 在滑窗前就被丢弃。
- C196-B4：`infer_batch` 只批处理 `len <= max_seq_len` 的输入，长输入逐条走 `infer`；分桶按 `next_power_of_two`，桶内 padding 用 mask 屏蔽。
- C196-B5：`remap` 缺失 id 映射到 `unk_new`；`remap.json` 存在但缺 `remap`/`unk_new` 会直接 `Runtime` 错误，不会静默当 full-vocab。
- C196-B6：`merge_spans` 在标签冲突时保留先出现 span 的 label，但范围取并集；下游渲染只依赖非重叠覆盖。
- C196-B7：文本模型不挂 CoreML EP 是刻意决定；不要因为“有 onnx-coreml feature”就把它加回来，动态序列长度会被 ANE 编译器拒绝。
- C196-B8：`#![allow(dead_code)]` 覆盖特性门控下的工具函数；删除前需确认所有 feature 组合。
- C196-B9：`ONNX_REDACTOR_NAME` 的 `_onnx` 后缀与 `release_model_identity` 的版本串是发布合同；改名会破坏 pipeline 名称匹配。

**风险与下一步**

- 真实 ONNX Runtime、模型下载/SHA、tokenizer、CPU/DirectML、长文本滑窗、CJK BIO、真实 PII 与内存/CPU 行为未运行；6 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 ONNX Adapter；若未来出现第二种文本模型运行时、模型工件需要独立发布流程，或配置/下载需要被非推理 consumer 复用，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C204 `crates/screenpipe-screen/src/metrics.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`OcrGateDecision`（`:49`）、`CaptureLoopStage`（`:69`，append-only `u8` discriminator）、`ScreenshotCaptureState`（`:123`，`resolve`/`as_str`/`is_disabled`）、`PipelineMetrics`（`:223`）及其全部 `record_*`/`snapshot`/lean accessors、`MetricsSnapshot`（`:767`，`Serialize`）。`RollingLatencyWindow`（`:14`）与 `db_latency_window`（`:340`）私有。
- `screenpipe-screen/src/lib.rs:50` re-export `CaptureLoopStage`、`MetricsSnapshot`、`OcrGateDecision`、`PipelineMetrics`、`ScreenshotCaptureState`。
- 生产 caller：
  - engine `server.rs:191/256/388/597/680` 持有/克隆 `Arc<PipelineMetrics>`，`:1004` 挂 `/vision/metrics`；`routes/websocket.rs:700` 取 vision snapshot；
  - `event_driven_capture.rs` 在采集循环记录 attempt/heartbeat/stage/screenshot state/dedup/corrupt/OCR/gate；`recording_coverage.rs:160/179/195` 用 lean accessor 判定覆盖；
  - App `server_core.rs:38/621/661/1413` 与 `capture_session.rs:141` 持有同一 metrics；
  - `screenpipe-capture/src/paired_capture.rs` 产出 `OcrGateDecision`，由 engine 记入 metrics。
- 文件内 17 项测试（`:830-1209`，静态计数）：screenshot state roundtrip/未知值/名称、loop heartbeat、silent loss/drop rate、fully accounted、corrupt skips、corrupt 推进时钟、healthy zero、OCR counters、cache hit、gate counters、lean accessors、drop helpers、stage roundtrip、ALL_STAGES 完整性、trigger wait/drain 区分。

**职责与关键不变量**

- 单一视觉管线指标 owner：原子计数器 + 两个 `AtomicU8` 状态 + 一个 `Mutex<RollingLatencyWindow>`，覆盖 capture/OCR/video/DB/queue/stall/时间戳/损坏跳帧；`snapshot` 一次性读出一致视图，lean accessor 避免锁延迟窗口。
- 损失核算：`silent_loss = attempts - written - dedup - corrupt - dropped`，`silent_loss_rate = silent_loss / (attempts - dedup - corrupt)`；`frame_drop_rate = dropped / (dropped + written)`。这是“未归因残差”canary，不是 headline。
- 时钟合同：`record_dedup_skip` 与 `record_corrupt_skip` 都推进 `last_db_write_ts`，因为“没有新内容可写”是健康；否则静态屏幕/DRM 黑屏会误报 stall。`record_db_write` 同时推进并只在第一次写时 CAS `first_frame_at_us`。
- 状态合同：`CaptureLoopStage` 的 discriminant 只追加、不重排；`ScreenshotCaptureState::resolve` 让 config 优先于 power profile；未知 discriminant 读作 `Enabled`/`Unknown`，避免 watchdog 为新写入者发明错误状态。
- 并发合同：所有计数器 `Relaxed`，只要求近似；`snapshot` 的 `db_latency_window.lock()` 失败时回退 lifetime average，不 panic。rolling window 固定 200，早期尖峰不会永久抬高平均。
- 音频侧 `screenpipe-audio/src/metrics.rs` 是形状相似的兄弟，不是同一类型；两者没有共享 trait 或跨 crate 聚合。

**Depth / deletion test**

- 删除该 Module 会把计数定义、损失核算、rolling latency、capture stage/screenshot state 的 wire 合同与 `/vision/metrics`/health 判定推回采集循环、engine state 与 App；17 项测试通过 `PipelineMetrics` 与枚举固定了这些公式和稳定性合同。
- 计数器、rolling window、snapshot 与状态枚举共享同一 `PipelineMetrics` 实例和同一 wire 名称；按 capture/OCR/DB 拆文件会让同一原子字段跨文件读写，并破坏 `snapshot` 的一次性视图。没有第二种视觉指标策略或第二个聚合器。

**Behavior clues（不在本项修复）**

- C204-B1：`silent_loss` 是残差，不是直接计数；新增一种“有意不写”的路径必须同时从残差里减去，否则会误报泄漏。
- C204-B2：`record_dedup_skip` / `record_corrupt_skip` 推进 `last_db_write_ts` 是健康 stall 检测的负载合同，不是写成功计数。
- C204-B3：`CaptureLoopStage` / `ScreenshotCaptureState` 的 discriminant 已存进 `AtomicU8`；只允许追加新 variant，不能重排。
- C204-B4：未知 `ScreenshotCaptureState` discriminant 读作 `Enabled`，未知 stage 读作 `Unknown`；这是给 watchdog 的保守回退。
- C204-B5：`frame_drop_rate` 的分母是 `dropped + written`（终态），不是 `captured`；后者只在成功写时递增，旧公式结构性约等于 0。
- C204-B6：`avg_db_latency_ms` 优先 rolling window（最近约 200 次），窗口为空才回退 lifetime average。
- C204-B7：`record_ocr` 同时增加 `ocr_completed` 与 `ocr_cache_misses`；缓存命中只能走 `record_ocr_cache_hit`，两者互斥。
- C204-B8：`snapshot` 会锁 `db_latency_window`；5 秒覆盖采样器应使用 `last_db_write_ts`/`uptime_secs` lean accessor，避免锁竞争。
- C204-B9：音频 `AudioPipelineMetrics` 是独立实现，字段/公式不同；不要把两侧合并成一个泛型指标。

**风险与下一步**

- 真实采集循环、OCR/DB 计时、health/watchdog、`/vision/metrics`、App 长运行与多显示器未验证；17 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 `PipelineMetrics` owner；若未来需要跨 crate 指标聚合、第二种视觉后端或独立 wire schema，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C157 `crates/screenpipe-engine/src/external_memory_sync.rs` — reviewed + keep（drift=modified，按 current 复核）

**Interface 与调用方**

- 公共面：`SCAN_INTERVAL`（`:51`，5 分钟）、`STARTUP_DELAY`（`:55`，30 秒）、`IMPORTANCE_FLOOR`（`:59`，0.4）、`ExternalSyncMetrics`（`:77`）、`ExternalMemorySyncScheduler`（`:86`，`new`/`snapshot`/`start`/`stop`）、`ExternalSyncResult`（`:201`）、`run_once`（`:252`）。
- 私有面：`MetricsInner`（`:67`）、`record_outcomes`（`:180`）、`serialize_outcome`（`:207`）、`any_destination_enabled`（`:234`）、`sync_destination`（`:308`）、`apply`（`:372`）、三个 path resolver（`:443/447/455`）、`load_memory_entries`（`:459`）、`parse_tags_for_agent`（`:492`）、`sleep_cancellable`（`:502`）、`now_unix`（`:514`）。
- 生产 caller：
  - App `server_core.rs:72/769/773` 创建并持有 scheduler，`:1465` 停止；engine `server.rs:291/401` 保存可选的 scheduler；
  - engine `routes/memories.rs:387` 在 HTTP trigger 调 `run_once`；
  - `screenpipe-engine/src/lib.rs:53` 公开模块；渲染/写入在 `screenpipe-core::memories::external_sync`，目的地定义在 `screenpipe-connect::connections::{claude_code,codex,obsidian_memories}`。
- 文件内 14 项测试（`:521-932`，静态计数）：malformed tags fail closed、CLAUDE.md marker/import 不含记忆体、重复 apply 幂等、agent 文件在记忆变化时不变、v2→v3 迁移、Obsidian owned note、Obsidian 幂等、run_once 覆盖 Obsidian、resolver 错误、无目的地 idle、未配置/已禁用 skip、enabled 写入、写入中连接消失的清理。

**职责与关键不变量**

- 单一外部记忆同步 orchestrator：每 5 分钟（首 tick 延迟 30 秒）检查是否有 enabled 目的地；没有则 idle，不读 memories、不扫目录。`background_work::is_suspended()` 时同样跳过。
- `run_once` 每 tick 只读一次 memories（importance ≥ 0.4、最多 1000 行、按 importance desc），然后依次同步 Claude Code、Codex、Obsidian 三个目的地，返回每个目的地的 outcome 供 HTTP trigger 渲染。
- 目的地门控：从 SecretStore（`cred:{id}`）或 legacy 文件 `load_connection` 读 enabled；未配置/禁用返回 `Skipped`，不写空文件。Agent 目的地只在 `apply` 成功后二次检查 enabled；若同步期间断开，删除已注入的 marker/import 并返回 skipped。
- 渲染/写入分工：`screenpipe-core::memories::external_sync` 负责 `render_block_body`/`render_digest`/`render_owned_note`/`write_atomic*`；本模块只决定目的地、路径、enabled 与 outcome。`owns_target`（Obsidian）写整篇 digest，不走 marker/sidecar；非 owned 目的地写外层 marker 块 + 可选 sidecar，sidecar 永远只含静态 MCP recall 指引，不嵌记忆行。
- 关键不变量：agent 启动文件不嵌记忆内容（测试固定）；marker/import 只由 writer 维护；`owns_target` 与 `sidecar_filename` 不能同时设置（`debug_assert!`）；malformed 非空 tags 使 `agent_eligible=false`（fail closed）；所有写入原子；stop 只置位，任务在 5 秒 sleep 边界退出。

**Depth / deletion test**

- 删除该 Module 会把“哪个目的地 enabled、何时 idle、何时读 memories、失败如何按目的地隔离、连接中途断开如何清理”推回 App/engine 启动点或 HTTP handler；14 项测试通过 `ExternalMemorySyncScheduler`/`run_once`/`sync_destination`/`apply` 固定了门控与写入语义。
- 渲染/写入已经外置到 core，目的地定义已经在 connect；本文件剩余的正是 orchestrator 的职责。把 scheduler 与 `run_once` 拆成两个文件只会让 metrics/门控/目的地列表跨文件传递；没有第二个调度器或第二个同步触发路径。

**Behavior clues（不在本项修复）**

- C157-B1：没有任何 enabled 目的地时循环只做门控，不读 memories、不扫目录；每轮重探，用户后配置即恢复。
- C157-B2：首 tick 延迟 30 秒，之后每 5 分钟；`sleep_cancellable` 每 5 秒检查 running，stop 不必等满 5 分钟。
- C157-B3：`run_once` 只在开头读一次 memories；三个目的地共享同一 `entries`，不存在每目的地重复查询。
- C157-B4：Claude Code/Codex 的 agent 文件只写静态 MCP recall 指引 + marker/import；记忆内容只进 Obsidian owned note 或（旧版）sidecar 已迁移清除。
- C157-B5：agent 目的地写成功后二次检查 enabled；若同步期间断开，删除 marker/import 并返回 skipped，避免留下已被撤销的注入。
- C157-B6：`parse_tags_for_agent(None)` → 空 tags + eligible；合法 JSON 数组 → eligible；非空但不是 JSON → 空 tags + 不 eligible（fail closed）。
- C157-B7：`owns_target` 目的地忽略 sidecar；当前 Obsidian 是唯一 owned target，调试断言防止未来目的地同时声明两者。
- C157-B8：metrics 的 `syncs_attempted` 对每个目的地计数；`Wrote`/`Unchanged`/`Skipped` 都算 skipped，只有 `Err` 算 failed；`ticks_completed` 每轮加一。
- C157-B9：HTTP trigger 与后台 scheduler 共用 `run_once`；trigger 不经过 scheduler 的 idle 门控，但仍逐个目的地检查 enabled。
- C157-B10：本文件 queue 记录 `drift=modified`；origin 与 current 的差异来自 S09 门控提交（`d87cc7592`/`25948617c`/`652986fa3`），本批按 current 复核，不把历史 blob 当作现状。

**风险与下一步**

- 真实 SecretStore/legacy connections、记忆 DB、CLAUDE.md/AGENTS.md/Obsidian 写入、连接中途断开、App/engine 启动与 14 项测试未运行；acceptance 仍 not-run。
- 保持单一 orchestrator；若出现第二个同步触发宿主、第二种写入目标类型或需要把调度器复用到非记忆场景，再以具体变化重定 seam；B1..B10 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖、配置、模型或测试。
- C196 是 `Redactor` seam 上的 ONNX 文本 Adapter；C204 是视觉管线唯一指标 owner（原子计数/损失核算/stage/screenshot state）；C157 是外部记忆同步的唯一 orchestrator（渲染/写入已外置）。三者均不因行数、兄弟实现或内部 helper 数量拆分。
- 真实 Cargo/ONNX/模型下载、采集循环/metrics、记忆同步/磁盘写入、App/Tauri 与平台验收均 not-run；三个候选 acceptance 仍 not-run，integration 仍 not-integrated。
