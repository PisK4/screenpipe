# C140 search.rs 剩余搜索职责复核

- **日期**：2026-11-27
- **代码基线 / 调查分支**：`c12fb10f737c3baa49ebc986be91c9090c4ba570` / `feature/refactor-c140-remaining-review`
- **路径与原文**：`crates/screenpipe-db/src/db/search.rs`，Git blob `30156a5697392f0aa4ab940316b85406a19fb747`，230 行，SHA-256 `f9899c7e25e92e736a6fc043d9996df01f303ed70f2e6b4479ba57cce0e69951`。
- **范围决定**：050（帧媒体定位）与 096–101（音频、OCR、计数、投影、相关标签、帧读侧/时间戳）七个局部已交付并集成，`search.rs` 余下四个公开检索入口判 **keep**，不再拆新 slice。C140 顶层 `decision` 仍 `refactor`（七片已落地，剩余部分经复核不需要继续切分），顶层 implementation/acceptance/integration 不因此提高。

## 剩余 Interface

`search.rs` 现只有 `use super::*;`、六个私有 `mod` 与一个 `impl DatabaseManager`，四个公开方法全部是单层转调：

| 入口 | 行 | 参数 | 转调目标 |
|---|---|---|---|
| `search` | `:16-59` | 18 个检索参数 | `search_with_tags(..., &[])` |
| `search_with_tags` | `:71-117` | 18 + `tags`（19） | `search_with_tags_ordered(..., input_context_only=false, Order::Descending)` |
| `search_with_tags_ordered` | `:122-171` | 18 + `input_context_only` + `tags` + `order`（21） | `search_with_tags_ordered_projection(..., include_text_json=true)` |
| `search_with_tags_ordered_lightweight` | `:179-228` | 同上（21） | `search_with_tags_ordered_projection(..., include_text_json=false)` |

四个方法都带 `#[allow(clippy::too_many_arguments)]`（父级共 4 个），签名即公共 Interface；真正的检索实现已全部在私有子模块：

| 子模块 | 行数 | 接口 | 来源切片 |
|---|---|---|---|
| `search/audio.rs` | 583 | `search_audio`、`search_audio_ordered`、`count_live_meeting_transcript_results`（`pub(super)`）与两个私有 helper | 096 |
| `search/ocr.rs` | 338 | `search_ocr`（`pub(super)`）与两个私有 helper | 097 |
| `search/count.rs` | 532 | 三个公开计数方法 | 098 |
| `search/projection.rs` | 383 | `search_with_tags_ordered_projection`（`pub(super)`） | 099 |
| `search/related_tags.rs` | 107 | `related_tags`（`pub`） | 100 |
| `search/frame_reads.rs` | 105 | 四个公开帧读/时间戳方法 | 101 |

跨子模块调用只有两处：`projection` 调 `search_ocr`（`:75/153/218`）与 `search_audio_ordered`（`:94/243`）；`frame_reads`、`count`、`audio` 的其余互调都在各自文件内，`related_tags` 独立。

## Caller 与测试

生产侧静态 `git grep`：

| 方法 | 生产调用点 |
|---|---|
| `search` | `crates/screenpipe-engine/src/cli/search.rs:58` |
| `search_with_tags_ordered_lightweight` | `crates/screenpipe-engine/src/routes/search.rs:1272`、`crates/screenpipe-db/src/storage/validation.rs:368` |
| `count_search_results_with_tags_filtered` | `crates/screenpipe-engine/src/routes/search.rs:1299` |
| `related_tags` | `crates/screenpipe-engine/src/routes/search.rs:1433` |
| `get_frame_ocr_text_json` | `routes/frames/data.rs:98`、`tests/memory_pressure_test.rs:313` |
| `get_frame_accessibility_data` | `routes/frames/{data.rs:105,ocr.rs:54/101,context.rs:72}`、`capture/paired_capture.rs:1199/1226/1330`、`memory_pressure_test.rs:314` |
| `get_frame_text_positions` | `routes/frames/{context.rs:188,ocr.rs:44/193}` |
| `get_latest_timestamps` | 无 |
| `search_with_tags` / `search_with_tags_ordered` | 无直接生产调用，仅父级转调与测试 |

测试侧：`db.rs` 42 项覆盖 `search`、`search_with_tags` 与 `related_tags`；`query_plan_test` 19 项覆盖 ordered/lightweight 与计数 SQL 计划；`fts_dots_test` 13、`keyword_search_order_test` 3、`keyword_search_accessibility_test` 7、`search_ocr_snapshot_test` 4；096/098 另有 `audio_search_speaker_join_test`、`audio_segment_search_test`、`continuous_audio_recall_test`、`untranscribed_chunks_test`。`tag_filter_bench`、`hybrid_storage`、`memory_pressure_test` 为 ignored/压力/集成测试，本复核未运行。

## 结构判断：Depth、Locality 与 deletion test

**剩余四个入口是外观，不是第二个 job。** 18–21 个参数的重载签名、空 tags 默认、`Descending` 默认与 `include_text_json` 真/假两个版本，是给 engine CLI、HTTP route 与测试共用的稳定 Interface；检索知识集中在 `projection`（376 行）与其余五个子模块。删掉任一入口，caller 需要各自展开默认参数或直接调用 `projection` 的内部标志，知识会扩散；但把四个转调再搬进 `db/search/public.rs`，caller 需要知道的东西完全不变，只是多一层空壳，Locality 不增。引入参数 struct 是跨 engine/tests 的 Interface 变更，不是原文搬移，需独立决定与验收。

**Hybrid/storage 不在本候选的剩余范围内。** `search.rs` 及其子模块没有创建或管理 Hybrid：`self.storage` 是 `db/mod.rs:301` 的 `Option<Arc<HybridStorage>>` 字段；子模块只在 5 处按 `self.storage.is_some()` 选择 SQL 列或 `frame_payloads` 路径——`ocr.rs:148`、`count.rs:117/334`、`frame_reads.rs:15/46`。真正的实体归 storage 候选：`reader.rs:192 frame_payloads`（C146 已判 keep）、`schema.rs:181 hybrid_fts_schema`（C147 keep）、`lifecycle.rs:1640 new_hybrid`（C145，053 已交付）与 `backup.rs:26 backup_hybrid`。再切一层只会让这些子模块反过来依赖新模块，不改变 Hybrid 生命周期、写队列或 schema，故判 keep。

**deletion test 支持保留方法、不支持再切文件。** 七片已经把原 2228 行的检索职责按 job 归位；剩余 230 行的唯一职责是保持公共搜索 Interface 与私有装配。050/096–101 的局部 before/after 不累加为 C140 整体验收，真实 `/search` HTTP、engine 运行时、Hybrid 迁移/回退仍 not-run。

## 仅登记的行为线索

- **C140-B19 — 四个入口的默认值就是合同**：`search` 固定空 tags；`search_with_tags` 固定 `input_context_only=false` 与 `Order::Descending`；ordered/lightweight 只在 `include_text_json` 上不同。任何收拢签名的改动都必须先迁移 `routes/search.rs`、`storage/validation.rs`、CLI 与测试 caller。
- **C140-B20 — `get_latest_timestamps` 全仓零引用**：只有定义，无生产或测试 caller；作为公开 API 保留，删除属 Interface 变更，需独立决策。`search_audio`/`search_ocr` 是 `pub`，但当前只被测试/`projection` 使用，本复核不收紧可见性。
- **C140-B21 — Hybrid 分支是编译期选列，不是运行时职责**：五处 `self.storage.is_some()` 只决定 SQL 片段或 `frame_payloads` 路径，无状态、无生命周期；真实 Hybrid 行为由 `tests/hybrid_storage.rs` 一类集成测试覆盖，本复核未运行。
- **C140-B22 — 父级仍保留四个 `#[allow(clippy::too_many_arguments)]`**：若未来再移动这四个入口，属性必须随方法迁移（099 已发生过一次边界遗漏），否则属性会改挂到相邻方法。

## 本次未运行

未运行任何 Cargo/测试/构建；上表为静态 `git grep` 计数，不构成 acceptance。050/096–101 的局部 before/after 仍是各自 slice 的证据，不累加为 C140 整体验收。真实 `/search` HTTP、engine 运行时查询、Hybrid 迁移/回退、App/native、多平台、性能与负载均 not-run。
