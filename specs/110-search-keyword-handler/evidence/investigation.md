# R11 搜索关键词端点 handler 局部调查

- **日期**：2026-11-27
- **基线**：`26ab77b23`（本地 `Master-2`，109 搜索响应渲染簇登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `0245766643f32ef222f7e1b9db116ad9b8299b52`，2134 行，SHA256 `e771ef4f44b481b973e73c24aedd1714b2c7443c41baf8c5a3a27dd424bb3192`。
- **候选**：R11。本片只处理关键词端点 handler，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 1012–1082 | `#[oasgen] keyword_search_handler` 及尾空行（71 行） | 历史访问裁剪为空时短路；`group=true` 走 `search_grouped_matches` 并对代表应用过滤；否则走 `search_with_text_positions`；数据库错误映射 500 与 `{"error": ...}` |

单块迁移。父级保留 `KeywordSearchRequest`、`from_comma_separated_string`、`default_limit`/`default_speaker_ids`/`from_comma_separated_array`/`from_comma_separated_string_array`、`SearchQuery`/`PaginationQuery`/`SearchContentType`、`search` handler、缓存、权限、历史访问、admission、middleware、render 与 tests。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `keyword_search_handler` | 保持 `pub(crate) async fn`，父级 `pub(crate) use` | `server.rs:64` 导入、`server.rs:817` 注册 `GET /search/keyword`；父 tests 无直接调用 |

零可见性调整；子模块经 `use super::*` 取得 `KeywordSearchRequest`（父级私有字段对后代可见）、`Query`/`State`/`Arc`/`AppState`、`JsonResponse`/`Value`/`StatusCode`/`json!`/`Utc`、`apply_search_history_access`（`pub(super)`，对父及其后代可见）与 `is_screenpipe_app`（父级 `pub use` 复导出）。

## 测试

`routes::search::tests` 29 项（0 ignored）。`keyword_search_handler` 无专属单测；`flexible_bool_accepts_common_truthy_falsy_values` 覆盖其请求类型的布尔反序列化辅助，其余测试作为同二进制回归基线。

## 结构判断

- handler 是单一职责：把关键词查询请求翻译成数据库调用与 JSON 响应，并统一自身应用过滤与错误正文。删掉它，`server.rs` 会重新携带分组/平铺分支与过滤逻辑。
- 与父级共享请求类型与历史访问/过滤辅助；子模块 `use super::*` 均被实际使用。
- 不把 `KeywordSearchRequest` 或其反序列化辅助一起迁出：它们同时服务 `SearchQuery` 与 `keyword_search_handler`，留在父级避免跨片耦合；查询类型簇（`SearchQuery` 字段可见性）另片评估。
- `search` handler 仍留在父级本片不触碰；后续 handler 切片另行冻结。

## 风险与未运行

- 未运行真实 `GET /search/keyword` HTTP、分组/平铺真实数据库查询、App/native、多平台、性能/负载；测试为合成内容。
- handler 无专属单测；本片由编译期类型检查、父子逐字节与 `server.rs` 固定哈希证明注册路径与调用形状不变，不构成 HTTP 端到端验收。
- R11 的 `search` handler 与查询参数类型簇未在本片调查；R11 顶层状态不提升。
