<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G02 批次三十五：文本 PII 回填 worker 调度与按表 SQL 职责复核

基线：当前计划分支 HEAD `f946579e6991670d880f1754c8ddf18dfb857a09`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C200/C201 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C200 / C201 reviewed + keep**。本次是静态结构复核，未运行 Cargo、SQLite、ONNX、ffmpeg、HTTP、Tauri 或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-redact/src/worker/mod.rs` 1213 行；`crates/screenpipe-redact/src/worker/tables.rs` 1534 行。另核对相邻边界 `columns.rs`、`hybrid.rs`、`release.rs`、`backlog_tests.rs` 的职责与调用关系。
- 核对消费者：`worker/` 内 `tables::*` 调用点；`Worker`/`WorkerConfig`/`WorkerStatus`/`TargetTable`/`ALL_TARGET_TABLES`/`RedactColumns` 在 `screenpipe-engine`、App `server_core.rs` 与 redact crate 测试中的使用；`with_frame_storage`、`with_database_error_hook`、`spawn`/`spawn_with_shutdown`、`pause`/`resume`/`status` 的生产与测试调用。
- 测试按声明静态计数：C200 文件内联 0 项，但 `mod.rs:18` 声明的子模块 `backlog_tests.rs` 有 1 项 `#[tokio::test]` 直接调用私有 `process_one`；C201 文件内联 23 项 `#[tokio::test]`。外部 redact 测试：`tests/worker_integration.rs` 20 项、`tests/hybrid_frames.rs` 4 项、`tests/privacy_stress.rs` 6 项（6 项全部 `#[ignore]`，多为 `onnx-cpu` 门控）、`tests/privacy_release.rs` 43 项（3 项 `#[ignore]`，1 项 `onnx-cpu` 门控；默认 40 项可运行）。全部静态计数，未运行。
- `routes/privacy_release.rs:392` 与 `diagnostic_logs.rs:687` 的构造点都在 `#[cfg(test)] mod tests` 内；不计为生产 consumer。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Cargo、SQLite、ONNX、真实模型、HTTP 或真实录制。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C200 `crates/screenpipe-redact/src/worker/mod.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`WorkerConfig`（`:54`）、`WorkerStatus`（`:123`）、`Worker`（`:132`）；`pub use columns::{keys as column_keys, RedactColumns}`（`:40`）、`pub use tables::{TargetTable, ALL_TARGET_TABLES}`（`:41`）。`Worker` 的公开方法：`new`（`:147`）、`new_with_writer`（`:152`）、`with_database_error_hook`（`:183`）、`pause`（`:188`）、`resume`（`:192`）、`status`（`:197`）、`spawn`（`:207`）、`spawn_with_shutdown`（`:214`）。相邻子模块再挂载：`hybrid.rs:30` 的 `with_frame_storage`、`:38` 的 `process_hybrid_frames`；`release.rs:137` 的 `process_release_batch`、`:144` 的 `pub(super) process_release_slice`。
- 生产 caller（4 个构造点）：引擎 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1766-1784`（sessions-only scrub worker）与 `:1806/:1924-1932`（文本 PII worker）；App `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:1186-1201`（sessions-only）与 `:1214/:1337-1348`（文本 PII worker）。两个文本 worker 都链式调用 `.with_frame_storage(...).with_database_error_hook(...)`；App 用 `spawn_with_shutdown`，独立引擎用 `spawn`。
- `WorkerStatus` 是 `serde::Serialize` 的公开状态面，但本仓库内没有消费 `Worker::status()` 的生产 caller（仅测试读取）；`pause`/`resume` 只在 `tests/privacy_release.rs:615/619` 使用。`Worker::spawn` 仅用于独立引擎与测试；App 使用 `spawn_with_shutdown`。
- 测试：文件内联 0 项；同目录 `backlog_tests.rs` 1 项直接驱动 `Worker::process_one`，固定每个 surface 独立的新旧交替；外部 `worker_integration.rs` 20 项、`privacy_stress.rs` 6 项（全 ignored）、`hybrid_frames.rs` 4 项、`privacy_release.rs` 43 项（3 ignored）覆盖端到端行为。均静态计数未运行。

**职责与关键不变量**

- 单一 job：文本 PII 的后台对账调度与按 surface 分派。它拥有 pause/全局 suspend 门控、每表自适应批次、最近/历史交替、CPU governor 冷却、错误分类与退避、shutdown race、agent session 日志扫描节流；不拥有 redactor 推理（crate trait/`Pipeline`）、SQL 与行形状（`tables.rs`）、列允许集（`columns.rs`）、hybrid payload 处理（`hybrid.rs`）、release job（`release.rs`）或图像 PII（`image/worker.rs`，已 reviewed keep）。
- 循环合同：paused 或 `background_work::is_suspended()` → `set_paused(true)` 并 sleep `poll_interval`；否则 `set_paused(false)`。按 `cfg.tables` 顺序逐表处理；`disabled` 目标永久跳过；先取 CPU permit（可被 shutdown 打断）；每表用独立 `WorkSliceController` 的 `current_units()` 作为 batch limit；`process_one` 与 shutdown race。成功且 `n > 0`：清除 corruption 标记、`observe` 本次耗时、按 CPU sample 冷却（冷却期间持有 permit）；成功且 `n == 0`：只清 corruption 标记。出错：先释放 permit、记录 `last_error`、通知 database hook；`no such table/column` → 本进程禁用该目标；DB hard fault → 只记一次、300s 退避、结束本轮表层；其他 → 2s 退避。整轮无工作时 sleep `poll_interval`。
- 分派合同：release policy 文本开启时，`FullText` 走 `process_release_slice`，其他表 `Ok(0)`；挂了 `frame_storage` 时，`FullText` 走 hybrid，`Accessibility` `Ok(0)`；否则 `FullText` → `process_frames_fulltext`、`UiEvents` → `process_ui_events`、`Elements` → `process_elements`、`AudioTranscription` → `Ok(0)`、`Accessibility` 受 `columns.accessibility_text` 门控、其余走单列 `process_table`。
- 顺序不变量（#4116/#4117）：`process_frames_fulltext` 必须先写派生副本、再给 `full_text` 打 watermark；每个派生副本有独立 `*_redacted_at` 守卫，失败时 `full_text` 保持未标记、整帧重试；畸形 JSON 只 warn 并留未标记，但不能阻塞 `full_text`。
- 交替不变量：`background_oldest`（`:173`）为每个 `TargetTable` 维护独立布尔位，每次 fetch 翻转，保证最近与历史都推进；`backlog_tests.rs` 专门固定“偶数个 surface 时历史不被饿死”。
- 批次与预算合同：每个配置表一个 `WorkSliceController`，从 `initial_batch_size` 起步、向 `batch_size` 自适应、目标 `target_batch_duration`；CPU permit 在工作与冷却期间都持有，错误退避前释放；采集路径不进入该背景 lane。
- session 扫描合同：`session_dir` 存在时使用独立的 `Pipeline::regex_only()`，与（可能模型化的）行 redactor 无关；path→mtime 去重、`session_min_idle` 默认 10 分钟、按 `poll_interval` 节流，且不依赖 `any_work`。
- shutdown 合同：CPU 获取、`process_one`、所有 sleep 都可被 `Notify` 打断；中途退出时直接 return。`spawn` 无 shutdown，文档建议生产使用 `spawn_with_shutdown`；独立引擎仍用 `spawn` 并有注释说明进程退出由 runtime 拆除。
- 元素合同：`process_elements` 把每行 `text` 与 `properties` 的可重命名字符串按文档顺序拍平进一次 `redact_batch`，再散回；畸形 `properties` warn + 跳过该 blob，但仍重命名 `text` 并打 watermark；输出数量不匹配直接报错。
- ui_events 合同：`process_ui_events` 只把非空普通列拍平；`element_ancestors` 排除在扁平批次外，走 JSON-aware 的 `name` 改写；畸形 ancestors warn 并保留原值；输出数量校验。
- 状态合同：`WorkerStatus.running` 在启动时置 true；`paused` 反映循环门控（API pause 或全局 suspend）；`redacted_total` / `last_error` / `last_redacted_at` 在成功处理时更新。
- `Worker::new` 用 `SqliteWritePool::standalone(pool.clone())` 包装同一 pool，保持单 writer 合同；`new_with_writer` 接受外部协调 writer。

**Depth / deletion test**

- 删除该文件会把 pause/suspend、每表自适应批次、交替顺序、CPU governor 冷却、错误分类/退避/禁用、shutdown race、session 扫描与五个 surface 的分派复制回 4 个生产构造点或引擎 server；`WorkerStatus`/`WorkerConfig` 的公开契约与外部 73 项测试（20+6+4+43）会断裂。公共接口只有构造、生命期与一个状态读取，内部行为很多，是 deep Module。
- 目录已经按 job 拆出 `columns`、`tables`、`hybrid`、`release`，这是既定的内部 seam 纪律；`process_*` 的排序与水位不变量跨 `run` 与各 surface 函数阅读，再按行数拆“surface processing”只会把 #4116/#4117 的顺序合同推过文件边界，且当前没有第二个消费者。若未来出现一次性/CLI 重命名消费者，才值得重新评估该 seam。
- `hybrid` 与 `release` 是真实 Adapter 面：独立引擎与 App 都挂 `.with_frame_storage(...)`；release policy 由 `screenpipe-db` 的 `ReleasePolicy` 驱动。它们已经证明“按存储模式/释放策略变化”的 seam 成立，不需要把 `mod.rs` 再切一层。

**Behavior clues（不在本项修复）**

- C200-B1：文件内联 0 项；`mod.rs:18` 的子模块 `backlog_tests.rs` 1 项直接驱动 `process_one`。外部测试 20+6+4+43 项（privacy_stress 6 项全 ignored，privacy_release 3 项 ignored、1 项 onnx-gated），均静态计数未运行。
- C200-B2：`WorkerStatus`/`status()`/`pause()`/`resume()` 当前没有生产 caller；这是保留的公开状态/控制面，不能因“无调用”在本批删除。
- C200-B3：`running` 只在启动时置 true，退出时没有置 false；`paused` 表示循环门控状态，不等同于 API 的 pause 位。
- C200-B4：`TargetTable::AudioTranscription` 留在 `ALL_TARGET_TABLES`，但 `process_one` 固定返回 `Ok(0)`；音频的释放/收据路径由 `release.rs` 单独处理，通用文本路径刻意不再重命名音频。
- C200-B5：`redacted_total` 的语义不统一——`process_frames_fulltext` 按“列写入数”累加（含派生副本），`process_table`/`process_elements`/`process_ui_events` 按行数累加；当前没有生产状态消费者，但未来接线前必须统一口径。
- C200-B6：`spawn_with_shutdown` 的文档称生产应使用它，但独立引擎 `screenpipe-engine.rs:1782/1929` 仍用 `spawn()` 并注释说明进程退出由 runtime 拆除；这是有意权衡，不是遗漏。
- C200-B7：`background_order` 是每表独立的交替位，不能用单个全局位替代；`backlog_tests.rs` 固定了偶数 surface 下的历史推进。
- C200-B8：派生副本必须先于 `full_text` 写入；畸形 JSON 留未标记但不阻塞 `full_text`；每个副本的 watermark 独立，重试幂等。
- C200-B9：`process_elements` 的拍平顺序是每行 `text` 再 `properties` 文档序；散回依赖同一顺序，输出数量必须与输入相等。
- C200-B10：`process_ui_events` 的 `element_ancestors` 不走扁平字符串批次，只改写 JSON hop 的 `name`；畸形 blob warn 并保留原值。
- C200-B11：CPU permit 在冷却期间保持持有；错误退避前释放；missing object 永久禁用该目标；hard fault 300s 后结束本轮，transient 2s 后继续。
- C200-B12：session 扫描使用独立 regex-only pipeline、path→mtime 去重、10 分钟 idle 门槛与 `poll_interval` 节流；引擎/App 的 sessions-only worker 都设置空 `tables` 与 5 分钟 poll。

**风险与下一步**

- 未运行 Cargo/SQLite/ONNX/HTTP/App；文件内联 0 项、子模块 1 项与外部 73 项均为静态计数，acceptance 仍 not-run。
- 若未来出现第二个一次性重命名消费者或状态 HTTP 面，先以具体调用方重定 `surface processing` 或状态 seam；本项不按行数拆 `process_*`，也不删 `AudioTranscription` 或 `WorkerStatus`。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称文本 PII 回填 worker、派生副本传播或 session 清洗已验收。

## C201 `crates/screenpipe-redact/src/worker/tables.rs` — reviewed + keep

**Interface 与调用方**

- 文件是 `worker` 的私有子模块（`mod.rs:23` 的 `mod tables;`），只通过 `mod.rs:41` 再导出 `TargetTable` 与 `ALL_TARGET_TABLES`。内部公开面：`TargetTable`（`:55`）、`ALL_TARGET_TABLES`（`:92`）、`UI_EVENT_TEXT_COLS`（`:133`）、`UnredactedRow`（`:144`）、`FrameTextRow`（`:302`）、`ElementRow`（`:491`）、`UiEventTextRow`（`:656`）；函数 `fetch_unredacted`（`:240`）、`fetch_unredacted_frames_fulltext`（`:336`）、`write_redacted_tree`（`:396`）、`write_redacted_text_json`（`:420`）、`write_redacted_window_name`（`:443`）、`write_redacted_browser_url`（`:466`）、`fetch_unredacted_elements`（`:504`）、`write_redacted_element`（`:552`）、`write_redacted`（`:588`）、`fetch_unredacted_ui_events`（`:670`）、`write_redacted_ui_events`（`:732`）；私有 `is_unique_violation`（`:643`）。`TargetTable` 方法：`table`/`source_col`/`source_cols`/`redacted_at_col`/`pk_col`/`extra_filter`/`label`（`:149-235`）。
- 调用方：仅 `worker/mod.rs` 的 19 个 `tables::*` 调用点（fetch/write 各 surface），以及 `hybrid.rs:56` 通过 `super::TargetTable` 使用枚举；没有引擎、App 或其他 crate 直接调用这些 fetch/write 函数。`TargetTable`/`ALL_TARGET_TABLES` 被引擎 `screenpipe-engine.rs:1806/1925`、App `server_core.rs:1214/1343` 与 redact 集成测试使用。
- 测试：文件内联 23 项 `#[tokio::test]`，全部使用 `sqlite::memory:`、`max_connections(1)` 的临时 schema；没有 `#[ignore]` 或 feature gate。静态计数未运行。

**职责与关键不变量**

- 单一 job：文本 PII worker 的按表 SQL、行形状与水位管理。五个逻辑 surface（`frames.full_text`、`frames.accessibility_text`、`audio_transcriptions`、`ui_events`、`elements`）的物理表、源列、水位列、主键、取数与写回都集中在这里；不拥有调度、redactor 推理或 JSON 内部字段遍历（由 `tree_json`/`ocr_json`/`a11y_context` 提供）。
- 破坏性合同：写回覆盖源列并打 `*_redacted_at`，没有并行的“redacted text”列；“需要处理”的唯一谓词是水位 `IS NULL`；首次处理后原文即消失。
- 表映射合同：`AudioTranscription → audio_transcriptions.transcription/redacted_at`；`Accessibility → frames.accessibility_text/accessibility_redacted_at`；`Elements → elements.text/redacted_at`；`FullText → frames.full_text/full_text_redacted_at`；`UiEvents → ui_events` 多列 + 单一 `redacted_at`，`source_col()` 对 UiEvents `unreachable!`，通用 fetch/write 用 `debug_assert` 防误用。
- 顺序合同：`ALL_TARGET_TABLES` 把 `FullText` 放首位，让“一次检测 + 派生传播”先跑，`Accessibility` 只做兜底；顺序影响调度与覆盖率，不能重排。
- ui_events 列合同：`UI_EVENT_TEXT_COLS` 为 `text_content`、`element_value`、`window_title`、`element_name`、`element_description`、`element_ancestors`；`element_ancestors` 是唯一 JSON 成员，由 worker 的 JSON-aware 路径处理；`element_role`/`automation_id`/`bounds` 等结构标识不动。fetch/write 对未知列返回 `sqlx::Error::Protocol`，写入要求 `redacted` 与 `cols` 等长。
- 取数合同：单列 fetch 过滤非空源列 + 水位 NULL，按主键 DESC（`oldest` 为 true 时 ASC）并 `LIMIT`；`extra_filter` 当前恒为 `None`，保留调用点稳定性；UI events fetch 在请求列中任一非空即取，不按 `event_type` 过滤。
- 写回合同：单列/元素/UI events 都在同一 UPDATE 里打 `strftime('%s','now')`；派生副本各有独立 writer（tree/text_json/window_name/browser_url），只改自己的列与水位；`window_name`/`browser_url` 是 `frames_fts` 列，由 `frames_au` 触发器同步索引；`text_json` 不是 FTS 列。
- 音频去重合同：`write_redacted` 遇到 `AudioTranscription` 的 UNIQUE 冲突（扩展码 2067 或文本 “UNIQUE constraint failed”）时删除重复行——该行携带未重命名原文，删除即去 PII，且让 worker 继续推进；其他目标的 UNIQUE 错误原样上抛。
- 元素合同：`fetch_unredacted_elements` 用 LIKE 预过滤 `properties` 中的 `value`/`placeholder`/`help_text`/`role_description`/`url`，容器节点与结构-only 行不进入模型；`write_redacted_element` 只为 `Some` 的列生成 SET，但总是打 `redacted_at`。
- 健壮性合同：所有取数用 `Vec<u8>` + `String::from_utf8_lossy`，避免非法 UTF-8 让 worker 线程 panic；SQL 由静态内部标识符 `format!` 构造并包 `AssertSqlSafe`，所有用户值走 bind；UI events 的动态列先经白名单校验。
- 测试 schema 合同：`setup()`/`setup_audio()` 镜像生产 schema（含两个 `frames` 前缀水位与 audio UNIQUE 索引），测试覆盖取数过滤、破坏性写回、水位独立、派生 writer、音频冲突删除、元素 LIKE 预过滤与 clean-row 打标。

**Depth / deletion test**

- 删除该文件会把五张表的表名/列名/水位、取数与写回 SQL、音频 UNIQUE 去重和 ui_events 动态列校验推回 `worker/mod.rs`；`hybrid.rs` 对 `TargetTable` 的共享、19 个调度调用点与 23 项表级测试会断裂或需要重建。它是 Worker 内部一个有明确不变量集的 seam，而不是公共浅接口。
- 按表拆成五个模块会产生五个浅 Module：每个都重复“覆盖源列 + 打水位 + 取数谓词”的合同，且 `TargetTable` 的枚举与 `ALL_TARGET_TABLES` 顺序还要跨文件维护；按 fetch/write 拆则把同一 watermark 合同与测试对半切开。都只增加文件跳转，不增加 Depth。
- 把 `TargetTable` 元数据单独拆文件也没有第二个消费者：它只服务本文件的函数与 worker/hybrid 的 Enqueue 判定；保持同文件更容易核对枚举变体与 SQL 的穷尽性。

**Behavior clues（不在本项修复）**

- C201-B1：23 项测试全部是 `#[tokio::test]` + 内存 SQLite，无 ignore/feature gate；静态计数未运行。
- C201-B2：`ui_events_write_overwrites_present_cols_and_stamps_watermark` 的注释仍称 `element_name` “OUT of scope”，但 `UI_EVENT_TEXT_COLS` 已包含它；测试因只写传入的 `Some` 单元格而仍成立。注释与现状不一致，属文档线索。
- C201-B3：音频 UNIQUE 冲突会删除重复行（破坏性），只对 `AudioTranscription` 生效；2067 与文本匹配都识别。
- C201-B4：SQL 由内部静态标识符拼装并包 `AssertSqlSafe`；ui_events 的动态列先白名单校验，值全部 bind。
- C201-B5：`extra_filter()` 恒为 `None`，注释说明为调用点稳定与未来目标保留；当前不是死代码清理项。
- C201-B6：`fetch_unredacted_frames_fulltext` 一次带出 5 个派生副本及各自水位；JSON 解析失败由 worker 处理，不在本文件。
- C201-B7：两个 `frames` 变体靠前缀水位独立（`accessibility_redacted_at` / `full_text_redacted_at`），测试固定“只重命名一列不得打另一列水位”。
- C201-B8：非法 UTF-8 用 lossy 解码（#4139），避免 decode panic 让 worker 永久重取同一行。
- C201-B9：所有 writer 即使内容未变也打水位，保证 clean row 只处理一次；fetch 只看 `IS NULL`。
- C201-B10：elements 的 LIKE 预过滤只认 5 个可重命名字段，结构-only 节点不会进入模型。
- C201-B11：ui_events fetch/write 都校验列白名单与并行长度；写入只为 `Some` 单元格生成 SET。
- C201-B12：`ALL_TARGET_TABLES` 的 `FullText` 首位是传播优先级的合同，不是任意排序。

**风险与下一步**

- 未运行 Cargo/SQLite；23 项内存库测试为静态计数，acceptance 仍 not-run。
- 若未来新增第六个 surface 或第二套存储 schema，先以具体表结构重定 `TargetTable`/fetch-write seam；本项不按表拆文件，也不改音频去重或水位语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称表级取数、破坏性写回或音频去重已验收。
