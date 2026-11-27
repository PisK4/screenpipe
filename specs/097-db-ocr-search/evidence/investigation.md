# 097 调查：数据库 OCR 搜索职责边界（C140 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@ddc984fe0ff8913288bccc50de112824a9279621`（096 登记后）；`crates/screenpipe-db/src/db/search.rs` 1654 行，blob `b49196cd0814db53296da54b30eebfe1d5f47dfb`，SHA256 `73d0cfcaf900342ad96d94fd4b307efac5befc91224e13f64c3bf9a665ec3414`。
- 050 已把帧媒体定位 8 方法迁入私有 `db/frame_media.rs`；096 已把音频搜索簇迁入私有 `db/search/audio.rs`；本片处理父文件剩余的 OCR 搜索簇。

## 本次边界

`search.rs` 中连续的一段（601–931 行，331 行）：

- `search_ocr_browse_page`：无过滤浏览的候选 CTE（时间索引 + LIMIT/OFFSET）、`frames`/`video_chunks`/`vision_tags` join、`text_json` 投影、hydration。
- `into_ocr_results`：`OCRResultRaw` → `OCRResult` 的行转换与 tags 拆分。
- `search_ocr`：重读许可、无过滤浏览短路、`frames_fts` join 与 FTS 条件、长度/设备/机器/焦点/帧名过滤、`json_each` 标签过滤、排序分页与 hydration。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `search.rs` 父级 `search_with_tags_ordered_projection` | 三处调用 `self.search_ocr(`（两处直接、一处链式） | 子模块内改 `pub(super)`，父模块可调用 |
| `search_ocr_browse_page` / `into_ocr_results` | 仅被本簇内部调用 | 子模块私有 |
| `screenpipe-engine` HTTP/查询层 | 只经 `DatabaseManager::search` / `search_with_tags*` 公开方法 | 公开面与路径不变 |
| `storage/reader.rs` 的 `hydrate_ocr_rows` | 既有 `pub(crate)` 方法，被本簇调用 | 不改 storage 任何字节 |

## import 与路径

- `search.rs` 顶部只有 `use super::*;` 与 `mod audio;`；子模块同样以 `use super::*;` 取得 `DateTime/Utc`、`sqlx`、`Order`、`OCRResult`、`OCRResultRaw`、`DatabaseManager` 等名字。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 的私有字段（`heavy_read_semaphore`）；`storage` 为 `pub(crate)`。`acquire_search_read` 与 `hydrate_ocr_rows` 是既有方法与既有可见性。
- 唯一正文内联调整：`async fn search_ocr(` → `pub(super) async fn search_ocr(`（父模块调用所需，与 096 的 `pub(super)` 同构）。
- 父级新增 `mod ocr;`，不新增 `pub use`；所有公开方法仍在 `DatabaseManager` 上，无接口变化。

## 同组验证

集成测试二进制（临时 SQLite，无模型/网络）：

- `tests/search_ocr_snapshot_test.rs`：4 项（#2336 快照帧、#2339 双 offset、all 分页两项）。
- `tests/fts_dots_test.rs`：13 项（含 OCR app/browser/window/special chars 与 count 过滤）。
- `tests/keyword_search_order_test.rs`：3 项（descending/ascending/同时间 relevancy）。
- `tests/keyword_search_accessibility_test.rs`：7 项（含 OCR 与 AX 混合检索）。
- `tests/query_plan_test.rs`：19 项（含 `test_search_ocr_with_time_range_uses_index`、`ocr_fts_plan_materializes_ids_before_heavy_rows_and_tags`、`ocr_late_materialization_preserves_results_and_public_text_json`）。

合计 46 项声明、46 常规、0 ignored；命令 `cargo test --offline --locked -p screenpipe-db --test ... -- --test-threads=1`。

## 边界结论

零产品交叉：被迁块只依赖 `use super::*` 带入的既有名字、`DatabaseManager` 既有方法与字段；父文件保留检索/计数/帧 OCR/AX payload/时间戳与标签等其余方法与 `use super::*`；`db/mod.rs`、storage、engine 调用方、SQL、排序、hydration、标签过滤与隐私合同均不改。迁移后父文件 1324 行、子文件 338 行；撤销 `mod ocr;` 并合回块可逐字节还原基线。
