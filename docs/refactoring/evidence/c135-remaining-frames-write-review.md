# C135 frames.rs 剩余帧写入职责复核

- **日期**：2026-11-27
- **代码基线 / 调查分支**：`d817a1a13fac5407206182446ad7fbaac73afc3d` / `feature/refactor-c135-remaining-review`
- **路径与原文**：`crates/screenpipe-db/src/db/frames.rs`，Git blob `006cdf3f5a6c88dd3773835111329b5d6ffeffb7`，703 行。
- **范围决定**：051（时间线读）与 052（OCR/AX 元素写入）已交付并集成，剩余 14 个方法的帧写入职责判 **keep**，不再拆新 slice。C135 顶层 `decision` 记 `refactor`（两片已落地，剩余部分经复核不需要继续切分），顶层 implementation/acceptance/integration 不因此提高。

## 剩余 Interface

`frames.rs` 现只有一个 `impl DatabaseManager`，14 个方法，按职责可分四组：

- **video chunk 登记**：`insert_video_chunk`（`:8-15`，默认 fps 0.5 转调）、`insert_video_chunk_with_fps`（`:17-36`，提交 `WriteOp::InsertVideoChunkWithFps`）。
- **单帧写入**：`insert_frame`（`:45-108`，事务外取该设备最新 chunk、`offset_index=None` 时取 `MAX+1`，事务内单条 INSERT）、`insert_hd_index_frame`（`:117-137`，显式 chunk/offset，`focused=1`、`snapshot_path` 留 NULL）、`insert_snapshot_frame`（`:146-181`，转调 with_ocr）、`insert_snapshot_frame_with_ocr`（`:193-303`，合成 hybrid `full_text`、提交 `InsertSnapshotFrameWithOcr`、`tokio::spawn` 提交 `InsertDeferredElements`）。
- **批量写入**：`insert_frames_with_ocr_batch`（`:418-496`，提交 `InsertFramesBatch`）、`insert_multi_frames_with_ocr_batch`（`:503-616`，单事务逐帧 INSERT，同事务调 `Self::insert_ocr_elements`）。
- **迟到 OCR 与改名**：`insert_ocr_text`（`:337-390`，hybrid 下 3 次 `replace_frame_payload` 重试）、`update_frame_text_source`（`:393-411`）、`get_next_frame_offset`（`:307-330`）、`create_video_with_frames`（`:618-674`）、`update_frame_name`（`:677-686`）、`update_video_chunk_frames_names`（`:689-702`）。

真正持有 SQL 的仍是 `crate/write_queue.rs`：`InsertSnapshotFrameWithOcr`（`:1744-1826`）、`InsertFramesBatch`（`:2185`）、`InsertVideoChunkWithFps`（`:1869`）、`InsertDeferredElements`（`:1827`）。`frames.rs` 只承担两件实现层知识：hybrid `full_text` 合成规则，以及元素写入的延后 generation（`expected_generation = self.storage.as_ref().map(|_| 1)`，`:289`）。

## Caller 与测试

静态 `git grep`（含 `*.ts`，排除注释行；`benches/` 计入测试侧）：

| 方法 | 生产调用点 | 测试文件数 |
|---|---|---|
| `insert_video_chunk` | `routes/content.rs:554`、`routes/frames.rs:2472`、`routes/streaming.rs:1394`、`docs/testing/nas-storage/native-history-fixture.rs:21` | 19 |
| `insert_video_chunk_with_fps` | `storage/read_schema.rs:323`、`hd_recorder.rs:505`、`snapshot_compaction.rs:737` | 4 |
| `insert_frame` | `routes/content.rs:428`、`routes/frames.rs:2479`、nas fixture `:25` | 14 |
| `insert_hd_index_frame` | `hd_recorder.rs:667` | 0 |
| `insert_snapshot_frame` | `routes/frames.rs:2047,2111`、`retention.rs:764,855,1022`、`db/maintenance.rs:1874`、`semantic_worker.rs:716,785` | 12 |
| `insert_snapshot_frame_with_ocr` | `capture/paired_capture.rs:750`、`db/accessibility.rs:590`、`src-tauri/src/e2e/seeds.rs:253..503`（7 处） | 2 |
| `insert_ocr_text` | `routes/content.rs:441`、`routes/frames.rs:1982` | 11 |
| `insert_multi_frames_with_ocr_batch` | `routes/streaming.rs:1413` | 1 |
| `get_next_frame_offset` | 无 | 1（`tests/frame_offset_sync_test.rs`） |
| `insert_frames_with_ocr_batch` | 无（`write_queue.rs:1821` 只是 debug 文案） | 5 |
| `update_frame_text_source` / `create_video_with_frames` / `update_frame_name` / `update_video_chunk_frames_names` | 无 | 0 |

## 结构判断：Depth、Locality 与 deletion test

**没有可切的深 Module。** 051/052 之后，剩余 14 个方法之间不存在共享私有 helper：唯一的交叉调用是 `insert_video_chunk → with_fps`、`insert_snapshot_frame → with_ocr` 两个纯转调，以及 `insert_multi_frames_with_ocr_batch → Self::insert_ocr_elements`（后者已在 052 迁入 `db/element_write.rs`）。把任一组再拆成 `db/frame_write.rs` 之类，得到的文件只装几个提交 `WriteOp` 的转调或单条 SQL 事务，Interface 几乎等于 Implementation，是典型的浅 Module：导航成本增加，Locality 不增，因为真正的写入知识（SQL、批量顺序、generation）在 `write_queue.rs`。

**deletion test 支持保留方法、不支持再切文件。** 删掉这 14 个方法，5 个 crate 的 caller 需要各自重写「最新 chunk 查找 + offset 计算」「hybrid full_text 合并」「延后元素 generation」「迟到 OCR 重试」——知识会扩散，说明方法本身挣得其位。但这些知识已经集中在同一个 `DatabaseManager` Interface 后面；再切一层文件不改变 caller 需要知道的东西，只是把 703 行拆成两个更浅的文件。这与 C141 判 keep 的理由同类：行数和「看起来像第二个 job」不是拆分依据。

**不主张的行为改进**：四组方法的 SQL/事务/错误语义均不改；死方法（4 项零引用）与仅测试使用的 `get_next_frame_offset` 不在本次删除——删公共方法是 Interface 变更，需要独立决策与验收，不属于纯搬移。

## 仅登记的行为线索

- **C135-B12 — `insert_frame` 的 offset 竞态是设计的一部分**：`offset_index=None` 时在事务外读 `MAX+1`，同一采集周期的多个窗口应共享同一 offset（doc 已注明）。调用方若各自调用会得到递增 offset，不是 bug。
- **C135-B13 — 属性与文档注释重复**：`:144-145` 连续两个 `#[allow(clippy::too_many_arguments)]`；`:183-192` 在 `#[allow]` 两侧各有一段 doc comment。无功能影响，本次不改，避免与 052 已核全文冲突。
- **C135-B14 — `expected_generation` 硬编码 1**：`insert_snapshot_frame_with_ocr` 用 `self.storage.as_ref().map(|_| 1)` 判断是否有 storage，而非读取真实 generation。deferred 元素写入依赖该值决定是否写入；改为真实 generation 属行为变更，需单独验证。
- **C135-B15 — `insert_frames_with_ocr_batch` 已无生产调用**：streaming 路由走 `insert_multi_frames_with_ocr_batch`；前者仍有 12 处测试调用，作为批量写合同保留。`update_frame_text_source` 零引用但会 bump `storage_metadata.revision`，若将来启用需验证 revision 语义。
- **C135-B16 — `insert_multi_frames_with_ocr_batch` 的单事务边界**：空 windows 也会插入裸帧（时间线可见性），元素写入在同一事务内（052 迁出的 `insert_ocr_elements` 仍被本方法调用）。搬移任何一方都会破坏这个事务边界，是 keep 的又一理由。

## 本次未运行

未运行任何 Cargo/测试/构建；上表为静态 `git grep` 计数，不构成 acceptance。051 的 18 项与 052 的 16 项局部 before/after 仍是各自 slice 的证据，不累加为 C135 整体验收。真实 Hybrid、App/native、多平台、性能与负载均 not-run。
