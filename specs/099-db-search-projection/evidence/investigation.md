# 099 调查：数据库搜索投影分发职责边界（C140 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@90d68d93ce9d8e49ce93cb8083e310cd6f2be582`（098 登记后）；`crates/screenpipe-db/src/db/search.rs` 800 行，blob `f2d605a760ab015ecf6946aae14f793b73577100`，SHA256 `eca56cf2e08de538680593ee0fe3e21525e701959a05aa7ad8cbabcaca0aafc9`。
- 050/096/097/098 已分别交付帧媒体定位、音频搜索、OCR 搜索与计数；本片处理核心投影分发方法。

## 本次边界

`search.rs` 中连续的 `search_with_tags_ordered_projection`（227–602 行，376 行，含方法上方的 `#[allow(clippy::too_many_arguments)]`；属性随方法迁移）：

- 内容类型分发：All、OCR、Accessibility、Audio、UI、Input、Memory 各分支。
- 过滤参数：时间、长度、app/window/frame/browser/focused/device/machine/说话人/`on_screen` 与 tags。
- 并行子查询（`tokio::try_join!`）、结果合并、按时间/相关性排序与 `ContentType::All` 的全局 `skip/take` 分页。
- 轻量投影标志与 `include_text_json` 传递。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `search_with_tags_ordered`（143 行） | `self.search_with_tags_ordered_projection(...)` | 子模块内改 `pub(super)`，父模块可调用 |
| `search_with_tags_ordered_lightweight`（200 行） | 同上 | 同上 |
| `search` / `search_with_tags` | 只经上述两个公开入口转发 | 公开面不变 |
| `ocr::search_ocr` | 兄弟子模块 `pub(super)` | `db::search` 的后代可见，不改 |
| `audio::*` | 公开方法 | 不改 |

## import 与路径

- `search.rs` 顶部只有 `use super::*;` 与 `mod audio; mod count; mod ocr;`；子模块同样以 `use super::*;` 取得 `DateTime/Utc`、`sqlx`、`ContentType`、`SearchResult`、`Order`、`DatabaseManager` 等名字。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 私有字段；被调方法与字段均保持原可见性。
- 唯一正文内联调整：`async fn search_with_tags_ordered_projection(` → `pub(super) async fn search_with_tags_ordered_projection(`（父模块两处调用所需）。
- 父级新增 `mod projection;`，不新增 `pub use`；所有公开方法仍在 `DatabaseManager` 上，无接口变化。

## 同组验证

集成测试二进制（临时 SQLite，无模型/网络）：

- `tests/search_ocr_snapshot_test.rs`：4 项（#2336/#2339 与 all 分页）。
- `tests/fts_dots_test.rs`：13 项（OCR/AX/all 检索与计数）。
- `tests/keyword_search_order_test.rs`：3 项（时间排序与同时间 relevancy）。
- `tests/keyword_search_accessibility_test.rs`：7 项（OCR 与 AX 混合检索）。
- `tests/query_plan_test.rs`：19 项（检索/计数 SQL 计划）。

合计 46 项声明、46 常规、0 ignored；命令 `cargo test --offline --locked -p screenpipe-db --test ... -- --test-threads=1`。

## 边界结论

零产品交叉：被迁块只依赖 `use super::*` 带入的既有名字、`DatabaseManager` 既有方法与兄弟子模块公开/`pub(super)` 方法；父文件保留帧 payload/时间戳/标签等其余方法（425 行）；`db/mod.rs`、`ocr.rs`、`audio.rs`、`count.rs`、storage、engine 调用方与 SQL 均不改。迁移后子文件 383 行；撤销 `mod projection;` 并合回块可逐字节还原基线。
