# 100 调查：数据库相关标签聚合职责边界（C140 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@eaebb25fb69e5523e4d14f1d9627be866d0884c0`（099 登记后）；`crates/screenpipe-db/src/db/search.rs` 425 行，blob `9b0b0014e94a734b5d9c4d7821f04c079d4eaad1`，SHA256 `f8ef2c1aff1ab61ee51780829a2d37c9486d66e119c1a4958c7465f0064cdeaa`。
- 050/096/097/098/099 已分别交付帧媒体定位、音频搜索、OCR 搜索、计数与投影分发；本片处理检索入口之后的标签共现聚合方法。

## 本次边界

`search.rs` 文件尾部连续块（326–424 行，99 行）：

- 326–347 行为方法 doc 注释：语义、对 `GET /search?...&include_related=true` 的用途、空 tags 与重复输入行为、代价与 `tag_filter_bench` 参考。
- 348–424 行为 `pub async fn related_tags(&self, tags: &[String], limit: u32)`：
  - 空 tags 短路返回空 vec；
  - 输入 tags 序列化为 JSON，`input`/`n` CTE 去重并计数；
  - `vision_tags`、`audio_tags` 与 `memories.tags` 三路 `*_matches` CTE，`HAVING` 要求包含全部输入标签；
  - `co` 联合三路共现标签，排除输入标签，按 `count DESC, name ASC` 排序并 `LIMIT`；
  - `memories.tags` 读取用 `CASE WHEN json_valid(...)` 守卫；
  - 使用 `acquire_search_read()`，结束后释放连接。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `screenpipe-engine/src/routes/search.rs:1433` | `state.db.related_tags(tags, RELATED_TAGS_LIMIT)` | 方法仍 `pub`，路径不变 |
| `crates/screenpipe-db/tests/db.rs` | `test_related_tags_co_occurrence`、`test_related_tags_edge_cases` | 同二进制 42 项回归 |
| `tests/tag_filter_bench.rs` | `bench_related_tags_scaling`（ignored） | 不运行，不改 |

## import 与路径

- `search.rs` 顶部只有 `use super::*;` 与 `mod audio; mod count; mod ocr; mod projection;`；子模块同样以 `use super::*;` 取得 `serde_json`、`sqlx`、`DatabaseManager` 等名字。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 私有字段与方法；本方法只调用 `acquire_search_read`，保持原可见性。
- 方法本身已是 `pub`，父模块不调用它，因此**零可见性调整**；父级新增 `mod related_tags;`，不新增 `pub use`。
- 迁移块位于 impl 尾部、紧接 impl 结束，无前后交叉引用。

## 同组验证

`crates/screenpipe-db/tests/db.rs` 集成测试二进制（临时 SQLite，无模型/网络）：

- 42 项声明、42 常规、0 ignored；其中 `test_related_tags_co_occurrence` 与 `test_related_tags_edge_cases` 直接覆盖本方法（共现、limit、空输入、重复输入、坏 JSON、无匹配）。
- 命令 `cargo test --offline --locked -p screenpipe-db --test db -- --test-threads=1`。

## 边界结论

零产品交叉：被迁块只依赖 `use super::*` 带入的既有名字与 `DatabaseManager` 既有方法；父文件保留四个检索入口与帧 payload/时间戳等其余方法（327 行）；`db/mod.rs`、其他子模块、storage、engine 调用方与 SQL 均不改。迁移后子文件 107 行；撤销 `mod related_tags;` 并合回块可逐字节还原基线。
