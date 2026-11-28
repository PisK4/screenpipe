<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C174 帧路由剩余职责复核

日期：2026-11-28。本次为完整静态调查与账本登记，不改产品，不运行 Cargo、测试、HTTP、App、真实数据库、ffmpeg/OCR 或模型。

## 基线、范围与结论

- 基线：`4172f01da1abe0e931fc7060e2861edccda513a8`；分支：`feature/refactor-c174-remaining-review`；worktree `.claude/worktrees/feature+c174-remaining-review`。
- 完整阅读 075/088/091/092/093/094 之后的父装配层与六个私有子模块（合计 2692 行），并核对 server 注册、workflows 直调、DB 读取 owner、读取快照与隐私释放中间件、视频抽帧与 OCR 平台分支。相邻文件只按所述调用合同阅读，不据此关闭其他候选。
- **六片迁移之后的剩余结构判 keep，不新增产品 slice**。C174 investigation 推进 reviewed，decision 保持 refactor，以保留六项历史重构事实；顶层 implementation / acceptance / integration 仍为 not-started / not-run / not-integrated。
- 结论依据是职责已归位、公共 Interface 未变、deletion test 不指向新的净收益；不以“父文件只剩 37 行”或“某函数单 caller”作为 keep 或拆分的唯一理由。

## 七文件身份

`reviewed_against` 统一为 `4172f01da1abe0e931fc7060e2861edccda513a8`；blob 由 `git rev-parse <sha>:<path>` 复算，SHA-256 由工作树同字节计算，两者是不同身份。

| 路径（相对仓库根） | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | 37 | 1305 | `84cd301c2cef09bc07c3bd48daef0bb8d9760c08` | `d2a4284c5b3d00614e7a66a942a09b4a10440dcc47ccf07cd0ad1621eaaf1c02` |
| `crates/screenpipe-engine/src/routes/frames/access.rs` | 119 | 3658 | `4e219a661166dad3c63296b588e4eb69b4b3192d` | `bd28a2de90d453256452c41ff92f8d65438a832aa76e85aba1fb16c4b0dfb487` |
| `crates/screenpipe-engine/src/routes/frames/context.rs` | 253 | 8974 | `1c886e036a9d513a6de435b73a52ab0f99565132` | `5c6c6cbb5ed522a8a6639597a5387f40b669d79f10e04ab250fe2e20adfe3e34` |
| `crates/screenpipe-engine/src/routes/frames/data.rs` | 357 | 16703 | `eba9deaaacb4da91367ebb138a439bca5590d413` | `b075677e9b2806dc346718737c0a9329bfdf88190f733bfcff20b63cd11fa679` |
| `crates/screenpipe-engine/src/routes/frames/frame_media.rs` | 1265 | 44024 | `610907a113b8520c52beb023f3b906ef80baf6a9` | `efc3d696b388ef40dbc7ae85662959fc14dd05e42c71d72a9d422ffff58eb8e2` |
| `crates/screenpipe-engine/src/routes/frames/meta.rs` | 163 | 5253 | `edeba65c65acd4ef46d5506434c150fd257c0b46` | `3e783f3552944063d0d40d072414923bcf54d2e4821bad06ae27dd23e96e19e2` |
| `crates/screenpipe-engine/src/routes/frames/ocr.rs` | 498 | 19566 | `dbcced8b375ad8e9f635e984719e5451a1427485` | `80450b103fb42ce40e975044518e85a11b985241bb78a0b0be2b33dc26ea6ea9` |

origin 记录保持 039 研究时点：snapshot `14b02b63481333ee5e86ba80f3468052b4eec810`、baseline `c8f42f664c8faf112195da96a0ffc2f297475315`、blob `1269fe3c3171a694bffcbddd7f681fc7c5e57b92`、2563 行；历史六片的 spec/manifest/runner/日志/Task commit 只读，不重跑、不改写。

## 职责分区

- `frames.rs`（37 行）：纯装配。`mod` 六个私有子模块；除 `access` 用私有 `use`（守卫只在簇内可见）外均为 `pub use`，维持 `routes::frames::<name>` 旧路径。另保留两条历史兼容 re-export：`pub use super::content::FrameContent;` 与 `pub use crate::video_utils::extract_high_quality_frame as extract_hq_frame;`。
- `frame_media.rs`（1265 行）：预览候选查询与校验、10 秒桶去重、均匀采样、预览媒体单段 Range/206/416、缩略图 `FrameThumbnailCache`（字节上限 LRU + TTL + `generation_locks` 合并同 key 生成）、10 秒超时 + 邻近回退、JPEG 缩放与 ETag。`FrameDataQuery`、`FrameThumbnailQuery` 两个请求类型及共用 `default_frame_fallback` 也在此。
- `ocr.rs`（498 行）：`get_frame_text_data` 的 OCR/AX 合并与纯 AX 回退、`run_frame_ocr` 的早返/信号量/平台三分支/`ON_DEMAND_OCR_INFLIGHT`、`persist_on_demand_ocr` 的 canonical 文本与搜索索引写入。
- `context.rs`（253 行）：四个上下文类型、`get_frame_context` 的 AX 优先/OCR 回退/`include_empty`/properties 白名单/URL 收集，以及两个私有 URL 辅助。
- `data.rs`（357 行）：`get_frame_data` 的 5 秒超时、非隐私缓存命中（TTL 1800 秒）、精确重解析 2 次、`cloud://` 404、snapshot 直服、legacy 抽帧，以及两个仅内部使用的 `try_*` 辅助。
- `meta.rs`（163 行）：`get_next_valid_frame`（方向默认 forward、limit 默认 50、历史窗口跳过）、`get_frame_metadata`，以及 `FrameTextResponse`/`FrameTextQuery` 两个供 OCR 复用的类型。
- `access.rs`（119 行）：`history_forbidden`、`require_frame_history_access`、`require_image_release` 三个 `pub(super)` 守卫与 `serve_file`（`pub(crate)`）。

## 调用点与外围合同

- `crates/screenpipe-engine/src/server.rs:41-46` 导入 9 个 handler 与 `FrameThumbnailCache`；`:169/:171` 持有 `frame_image_cache` 与 `frame_thumbnail_cache`；`:656/:659` 构造；`:756-768` 注册 **11 条路由映射到 9 个 handler**：preview-samples、preview-media、`:frame_id`、thumbnail、text（GET）、ocr（GET，deprecated alias，同一 handler）、text（POST）、ocr（POST，deprecated alias，同一 handler）、context、metadata、next-valid。`next-valid` 与 `:frame_id` 同前缀，依赖框架静态段优先匹配；本轮未构造 router 验证。
- `crates/screenpipe-engine/src/routes/workflows.rs:256,275` 直接调用 `get_frame_metadata` 与 `get_frame_context`，并在 `:249-255` 用 `OptionalPipePerms::is_endpoint_allowed` 模拟 `/metadata`、`/context` 权限；该路径不经过 HTTP 中间件。
- 簇外消费者：App/MCP 通过上述 HTTP 路径读取，没有对子模块的 Rust 直接引用；`extract_hq_frame` 与 `FrameContent` 由视频导出路径使用。
- 外围合同（不属本簇职责，本片未改）：`routes/search/middleware.rs:16-26` 把 GET `/frames/*` 的 `text/ocr/context/metadata/elements` 包进 `read_snapshot`（图片本体、thumbnail、preview-* 不在快照内）；`routes/privacy_release.rs:23-60` 在 `protected_reads_enabled()` 时对 `/frames/preview-media/`、`/stream/frames`、POST `/frames/*/ocr|text` 直接 503 并带 `retry-after: 5`。
- DB owner（只读核对）：`crates/screenpipe-db/src/db/frame_media.rs:89-192` 预览候选、`:255-296` `get_frames_near`、`:203-214` 视频段范围；`crates/screenpipe-db/src/db/search/frame_reads.rs:41-81` AX 数据与文本位置。
- 抽帧/OCR owner：`crates/screenpipe-engine/src/video_utils.rs:1105` 起写 `/tmp/screenpipe_frames` 并清理旧文件；`crates/screenpipe-core/src/ffmpeg.rs:216-231` 设 `kill_on_drop(true)`；平台 OCR 走 `screenpipe_capture::ocr_semaphore()` 与 macOS/Windows/其他三分支。

## 测试静态清单（全部未运行）

`routes::frames::` 共 **13 项声明**：

- `frame_media::thumbnail_tests` 11 项 = 10 项常规（`preview_sample_query_is_bounded_and_normalizes_domains`、`preview_domain_matching_is_exact`、`preview_sampling_preserves_first_and_last_frames`、`preview_candidates_keep_only_one_frame_per_ten_seconds`、`preview_media_range_parser_is_bounded`、`thumbnail_cache_is_byte_bounded_and_lru`、`thumbnail_cache_evicts_entries_after_ttl`、`thumbnail_generation_locks_are_bounded`、`thumbnail_dimensions_are_bounded_and_preserve_aspect_ratio`、`thumbnail_generation_never_upscales`）+ 1 项 `#[ignore = "manual real-data benchmark"]` 的 async `benchmark_real_frame_thumbnail_workload`（读 `SCREENPIPE_BENCH_DB` 真实库，本轮不执行）。
- `ocr::ocr_tests` 2 项 async：`read_only_ocr_preserves_canonical_text_and_search_index`、`persisting_ocr_writes_when_the_caller_opts_in`。
- `access.rs`、`context.rs`、`data.rs`、`meta.rs` 无 `#[cfg(test)]` 模块；四个文件的行为本轮只有编译期类型检查、父子原文逐字节与 caller 解析作为静态证据。

簇外集成测试（只定位，不运行）：`crates/screenpipe-engine/tests/endpoint_test.rs` 七项（`:394`、`:498`、`:579`、`:661`、`:726`、`:780`、`:861`，多项依赖真实 ffmpeg）；`crates/screenpipe-engine/tests/storage_compaction_api.rs:97-99` 一项 `#[ignore]`；`crates/screenpipe-engine/src/routes/privacy_release.rs:624-631` 两项 e2e（含 `/frames/1` 与 `/frames/1/ocr?persist=false` 的 503 断言）。

## 结构判断

- **Depth**：公共 Interface 是 9 个 handler、1 个缓存类型与约 10 个请求/响应类型，六片前后不变；拆分只改变内部 Locality，不增加 caller 可用的行为，因此不宣称 Depth 提升。
- **Locality**：预览查询校验/Range 解析/缓存与缩略图生成同处 `frame_media.rs`，OCR 信号量与持久化同处 `ocr.rs`，守卫与文件服务同处 `access.rs`；新知识若出现，落点明确。
- deletion test 三个候选 seam：
  1. 再把 `frame_media.rs` 拆成 preview 与 thumbnail 两个模块：两半各自有常量、校验与测试，删除该拆分后复杂度不会回到多个 caller，只会回到同一文件的相邻段落；净 Locality 不足以抵消新增模块、父级 re-export 与跨模块共享类型（`FrameSourceCandidate`、响应类型）的成本。判 keep。
  2. 把 `FrameThumbnailCache` 抽成独立 Module：缓存键构造、ETag、缓存命中/淘汰与生成锁都和缩略图 handler 紧耦合，删除该 Module 后复杂度会集中在 `frame_media.rs` 一处而非分散到 caller；一个 adapter 只是假设的 seam。判 keep。
  3. 把三个守卫提升为 `routes` 级共享 Module：当前只有 frames 簇使用，提升会扩大可见性并让“历史窗口/图片释放”合同脱离其唯一调用者。判 keep。
- 六片历史交付保持 implemented/passed/integrated；本报告不重开、不改写其 spec、日志或提交。

## 行为线索（续号，仅登记不修复）

- C174-B11：父文件对 `access` 用私有 `use`，五个子模块经 `super::` 取守卫；`access` 不导出公共路径，外部只能经 handler 触达。
- C174-B12：两条 re-export（`FrameContent`、`extract_hq_frame`）是历史兼容面而非 frames 职责；删除会破坏视频导出路径，保留则父子职责边界永久含这两个别名。
- C174-B13：11 条路由映射 9 个 handler，`/text` 与 `/ocr` 两对 GET/POST 共用 handler，`/ocr` 为 deprecated alias；OpenAPI 生成依赖 `#[oasgen]` 注解，本轮未运行。
- C174-B14：`workflows.rs` 直调 handler 绕过 HTTP 中间件，读取快照与隐私释放 503 不作用于该路径；权限仅由 `OptionalPipePerms` 的 endpoint 字符串检查模拟，两条路径的合同不完全等价。
- C174-B15：`get_frame_data` 的图片缓存命中要求 `!protected_reads_enabled()`，TTL 1800 秒；`for attempt in 0..2` 对同一 frame id 精确重解析；`cloud://` 直接 404 并附 remote device 元数据。
- C174-B16：缩略图回退为 backward 3 + forward 3 共最多 6 个邻近候选，整体 10 秒超时；每个候选先 `require_image_release`；`<1024` 字节的非 snapshot 源视为不可用。
- C174-B17：`run_frame_ocr` 把 permit 移入 `spawn_blocking` 闭包，`ON_DEMAND_OCR_INFLIGHT` 在闭包内增减；请求 abort 时 `kill_on_drop` 只保证 ffmpeg 子进程被杀，已在 blocking 线程中的 OCR 不会被打断。
- C174-B18：`require_image_release` 仅在 `protected_reads_enabled()` 时生效；`release_policy()` 失败映射为 503 `privacy_pending`，`release_ready` 查询失败按未就绪处理。
- C174-B19：`get_frame_context` 的 URL 收集有 link role 与全文正则两路，正则要求 `len() > 10` 后去重；properties 白名单 16 个 key，bounds 全字段解析。
- C174-B20：`get_next_valid_frame` 对历史窗口不允许的候选 `skipped += 1` 后继续，不提前返回；`metadata.is_file()` 失败按无效候选跳过。

## 未运行与状态

- 未运行：Cargo/check/编译、任何测试（13 项簇内声明与簇外集成测试）、真实 `/frames/*` HTTP、router/`/openapi.json` 构造、真实 DB/Hybrid、隐私释放链、ffmpeg 抽帧、平台 OCR、Windows/Linux、性能与并发故障。
- 因此 C174 顶层三维不提升：implementation not-started、acceptance not-run、integration not-integrated；039 未完成，六片历史 passed 不作为本轮验收。
- 计数变化只来自 investigation：**95 → 94 pending / 145 → 146 reviewed**；decision 仍 92 undecided / 123 keep / 25 refactor，implementation 235 not-started / 5 implemented，acceptance 235 not-run / 1 blocked / 4 passed，integration 236 not-integrated / 4 integrated，其他 239 候选不变。
