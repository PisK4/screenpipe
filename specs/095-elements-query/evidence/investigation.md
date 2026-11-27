# 095 调查：元素查询端点职责边界（C173 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@b928b80432ec2b838dcb92aeffdb9befc8c14e44`（094 登记后）；`crates/screenpipe-engine/src/routes/elements.rs` 255 行，blob `9120ae91a9d8e1cdf512e151f38547091fe8fa02`，SHA256 `11f5ff023fa97c8ab59e24b58b95202996feeb16ff846fb63dd4984be5e4953c`。
- 077 已把 `element_views.rs`（1391 行）拆出：响应结构、`From<Element>`、outline/automation 文本视图与 26 项测试；本片处理父文件剩余的两个 handler 与查询类型。

## 本次边界

`elements.rs` 36 行至 EOF（220 行）连续块：

- `ElementsQuery`（FTS/时间/应用/`on_screen`/分页/格式/字段查询参数）与 `default_limit`（50）。
- `search_elements`：格式协商（outline/automation/preferred）、`history_access.clamp_start`、`db.search_elements`、错误 500 JSON、列表/自动上下文/outline/透传/表格渲染分支。
- `get_frame_elements`：历史窗口守卫、`db.get_frame_elements`、同一套格式与渲染分支。
- `FrameElementsQuery`（source/format/fields）。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `server.rs:40` | `elements::{get_frame_elements, search_elements}` | 父级 `pub(crate) use query::{...}` |
| `server.rs:833/834` | 注册两条路由 | 同上 |
| 其他 crate 路径 | 无 `elements::ElementsQuery`/`FrameElementsQuery` 引用 | 无需额外 re-export |

父级保留 `mod element_views;`、私有 `use element_views::{...}` 与 `pub(crate) use element_views::{...}`；新增 `mod query;` 与两个 handler 的 `pub(crate) use`。子模块经 `super::` 使用父级已导入的 9 个视图名字，经 `super::super::response_format` 使用通用格式协商。

## import 收缩（仅父级）

- 整块删除 axum/oasgen/chrono/`ElementSource`/serde/serde_json/`Arc`/tracing/`response_format`/`AppState`（原 5–25 行）。
- 父级仅保留 `use element_views::{...}`；子模块补齐上述 import 并把 `super::response_format` 改为 `super::super::response_format`。

## 同组验证

- `routes::elements::element_views::tests::*` 26 项声明（25 常规 + 1 ignored `dump_token_samples`），迁移前后全名不变；本片不移动测试，元素查询端点无专属测试。
- 测试命令 `cargo test --offline --locked -p screenpipe-engine --lib routes::elements:: -- --test-threads=1`。

## 边界结论

零交叉：查询块仅依赖 `element_views` 已公开的视图函数/类型与通用 `response_format`；`element_views.rs` 字节不变。唯一正文内联调整是 `ElementsQuery` 两处 serde 路径 `super::time::deserialize_flexible_datetime_option` → `super::super::time::deserialize_flexible_datetime_option`（`routes::time` 为祖父模块，与 075 同一先例）。迁移不改变参数默认值、格式协商、历史窗口裁剪、数据库调用顺序、错误 JSON 或渲染输出；父文件成为纯装配层。
