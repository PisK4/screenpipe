# 098 调查：数据库搜索计数职责边界（C140 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@ef3e13d9956922dcb1a43fd7103f117bae73169d`（097 登记后）；`crates/screenpipe-db/src/db/search.rs` 1324 行，blob `c7f47c51acf8b080519a73e9b7c93911aaea2cdc`，SHA256 `c9cfefdcffe704c36df27a564ab7b9e00d96ae4459ac85f59a4172b4e15869af`。
- 050 已交付帧媒体定位、096 音频搜索、097 OCR 搜索；本片处理父文件剩余的计数簇。

## 本次边界

`search.rs` 中连续的一段（677–1201 行，525 行）：

- `count_search_results`：无标签入口，转发 `count_search_results_with_tags`。
- `count_search_results_with_tags`：标签入口，转发 `count_search_results_with_tags_filtered`（`input_context_only=false`）。
- `count_search_results_with_tags_filtered`：OCR/AX/音频/UI/记忆各内容类型计数；`on_screen` 经 `count_accessibility_visible` 短路；标签 JSON 过滤；实时会议计数与 `audio::count_live_meeting_transcript_results` 合并。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `screenpipe-engine` HTTP/查询层 | 三个 `DatabaseManager::count_search_results*` 公开方法 | 方法仍在 `impl DatabaseManager`（新私有子模块内），crate 外路径不变 |
| 本簇内部 | `count_search_results` → `with_tags` → `with_tags_filtered` | 子模块内互调，无需可见性调整 |
| 父文件其余方法 | 不调用计数方法 | 父级只新增 `mod count;` |
| `cancellable_query.rs` / `storage/reader.rs` / `db/accessibility.rs` | `acquire_search_read`、`consistent_read`、`count_accessibility_visible` | 既有可见性，不改字节 |
| `search/audio.rs` | `count_live_meeting_transcript_results`（`pub(super)`） | 兄弟子模块可见，不改字节 |

## import 与路径

- `search.rs` 顶部只有 `use super::*;`、`mod audio;`、`mod ocr;`；子模块同样以 `use super::*;` 取得 `DateTime/Utc`、`sqlx`、`ContentType`、`Order`、`DatabaseManager` 等名字。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 私有字段；被调方法与字段均保持原可见性。
- 本片无正文内联调整、无 `pub(super)`/`pub(crate)` 变化。
- 父级新增 `mod count;`，不新增 `pub use`；所有公开方法仍在 `DatabaseManager` 上，无接口变化。

## 同组验证

集成测试二进制（临时 SQLite，无模型/网络）：

- `tests/fts_dots_test.rs`：13 项（含两项 `count_search_results` 带点 app 名与 all 内容类型）。
- `tests/untranscribed_chunks_test.rs`：14 项（第 556 行调用 `count_search_results`）。
- `tests/query_plan_test.rs`：19 项（含 `test_count_audio_with_time_range_uses_index`、`test_count_ocr_with_time_range_uses_index`）。

合计 46 项声明、46 常规、0 ignored；命令 `cargo test --offline --locked -p screenpipe-db --test ... -- --test-threads=1`。

## 边界结论

零产品交叉：被迁块只依赖 `use super::*` 带入的既有名字与 `DatabaseManager` 既有方法/字段；父文件保留检索投影/帧 OCR/AX payload/时间戳与标签等其余方法与 `use super::*`；`db/mod.rs`、storage、accessibility、audio、engine 调用方与 SQL 均不改。迁移后父文件 800 行、子文件 532 行；撤销 `mod count;` 并合回块可逐字节还原基线。
