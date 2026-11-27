# R11 搜索主 handler 局部调查

- **日期**：2026-11-27
- **基线**：`40d2a4a1e`（本地 `Master-2`，110 搜索关键词端点 handler 登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `9d9cd3dfb2bc94e4d40e9d683c72f856a4363e4b`，2066 行，SHA256 `3261f92facafb76d14274a10ff3d65966b51167965e4a38f82062ca8fbc61109`。
- **候选**：R11。本片只处理搜索主 handler，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 338–1014 | `// Update the search function`、`#[oasgen] search` 及尾空行（677 行） | 请求解析与格式预检；权限校验；历史访问裁剪与空响应；缓存键计算与命中；admission 许可；数据库查询与错误分类；相关标签分组；内容投影、权限过滤与 OCR/UI 去重；按需附加帧；隐私摘要；缓存条目构建与渲染 |

单块迁移。块内局部 `enum SearchPage`（533）与 `enum Field`（814）随块迁移，保持私有。父级保留 `SearchQuery`/`PaginationQuery`/`SearchContentType`、请求反序列化辅助（`from_comma_separated_string` 等）、`keyword_search_handler`、缓存、权限、历史访问、admission、middleware、render 与 tests。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `search` | 保持 `pub(crate) async fn`，父级 `pub(crate) use` | `server.rs` 导入与注册 `GET /search`；父 tests 无直接调用 |

零可见性调整；子模块经 `use super::*` 取得 `SearchQuery`（父级私有字段对后代可见）、`SearchResponse`/`SearchPrivacy`、`Query`/`State`/`Arc`/`AppState`、`JsonResponse`/`Body`/`StatusCode`/`json!`/`Utc`、缓存/权限/历史访问/admission/middleware/render 的父级绑定与 `pub(super)` 辅助。

## 路径改写

- 块内两处 `&super::starred::stamp(`（原 651/652）随块下移一层，改为 `&super::super::starred::stamp(`。
- `crate::privacy_filter::global()` 为绝对路径，保持原样。
- 无其他 `super::`/`self::`/局部 `use` 需要调整。

## 测试

`routes::search::tests` 29 项（0 ignored）。`search` handler 无专属单测；`database_failures_map_to_retryable_http_semantics` 覆盖其错误分类辅助，`search_admission_fails_fast_with_retry_after` 覆盖 admission 响应，其余测试作为同二进制回归基线。

## 结构判断

- handler 是单一职责：把搜索请求翻译成权限、缓存、数据库与渲染管线，并统一错误映射。删掉它，`server.rs` 会重新携带整条查询管线。
- 与父级共享查询类型、缓存/权限/历史访问/admission/render 辅助；子模块 `use super::*` 均被实际使用。
- 不把查询参数类型簇一起迁出：其字段可见性同时服务 tests 与多个兄弟模块，留待独立切片评估。
- 本片是 R11 迄今最大单块（677 行），逻辑内部按顺序分段但无独立状态，整段迁移不改变调用顺序。

## 风险与未运行

- 未运行真实 `GET /search` HTTP、缓存命中/写回、数据库查询、App/native、多平台、性能/负载；测试为合成内容。
- handler 无专属单测；本片由编译期类型检查、父子逐字节与 `server.rs` 固定哈希证明注册路径与调用形状不变，不构成 HTTP 端到端验收。
- R11 的查询参数类型簇未在本片调查；R11 顶层状态不提升。
