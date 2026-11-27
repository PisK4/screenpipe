# R11 搜索查询参数类型簇局部调查

- **日期**：2026-11-27
- **基线**：`6c181c37a`（本地 `Master-2`，111 搜索主 handler 登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `e3b92fe4c24b1c219fa7fb5a71a72efa51a48add`，1392 行，SHA256 `85e6bf5dbdb949dd827fd82f9ab8a52a2762e50a3b17951ce186f4165ce6371f`。
- **候选**：R11。本片只处理查询参数类型簇，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 95–136 | `SearchContentType` enum 与 impl 及尾空行（42 行） | 七种内容类型、serde 别名、`database_type` 与 `permission_name` 映射 |
| B | 137–308 | `SearchQuery`、`PaginationQuery`、布尔/数字反序列化及尾空行（172 行） | 30 个查询字段与 serde 属性；分页；`deserialize_number_from_string`/`deserialize_flexible_bool`/`_option`/`parse_flexible_bool` |
| C | 341–428 | 逗号分隔辅助、`KeywordSearchRequest`、默认值及尾空行（88 行） | `from_comma_separated_string`/`array`/`string_array`、`default_limit`/`default_speaker_ids`、关键词请求九字段 |

三段共 302 行。段间 309–340 的 `StarredSearchHit`/`SearchResponse`/`SearchPrivacy` 是响应类型，留在父级。

## 可见性调整

| 符号 | 迁移后 | 原因 |
|---|---|---|
| `SearchContentType::database_type`/`permission_name` | `pub(super) fn` | 被兄弟模块 `handler.rs`/`permissions.rs` 与 tests 调用 |
| `SearchQuery` 30 个字段 | `pub(super)` | 被兄弟模块 `handler.rs`/`history.rs`/`permissions.rs`/`render.rs` 与父 tests 读取/构造 |
| `PaginationQuery` 2 个字段 | `pub(super)` | 父 tests 构造字面量 |
| `KeywordSearchRequest` 9 个字段 | `pub(super)` | 兄弟模块 `keyword.rs` 读取 `query`/`limit`/`offset`/时间/`fuzzy_match`/`order`/`app_names`/`group` |
| `deserialize_flexible_bool`/`_option`/`parse_flexible_bool` | `pub(super) fn` | 父 tests 直接调用 `parse_flexible_bool`；三者经 `use super::*` 可达 |
| 类型本身与 `from_comma_separated_*`/`default_limit`/`default_speaker_ids`/`deserialize_number_from_string` | 保持 `pub(crate)`/`pub` | `speakers.rs:15` 经 `crate::routes::search::` 路径导入两个辅助；serde 属性按名解析 |

路径改写：A/B/C 内共 4 处 `"super::time::deserialize_flexible_datetime_option"` 改为 `"super::super::time::..."`。

## Interface 与 caller

- `SearchQuery`/`PaginationQuery`/`SearchContentType`/`KeywordSearchRequest` 只在本模块与 `routes/search/` 子模块使用，无 crate 外引用。
- `speakers.rs:15` 的 `use super::search::{default_speaker_ids, from_comma_separated_array};` 由父级 `pub(crate) use` 保持一致。
- 父 tests 直接调用 `parse_flexible_bool`、构造 `SearchQuery`/`PaginationQuery`/`SearchContentType` 字面量，由父级私有 `use query::parse_flexible_bool;` 与 `pub(super)` 字段保持可达。
- `keyword.rs` 读取 `KeywordSearchRequest` 字段，依赖子模块对父模块后代的字段可见性。

## 测试

`routes::search::tests` 29 项（0 ignored）。`flexible_bool_accepts_common_truthy_falsy_values` 直接覆盖迁移的 `parse_flexible_bool`；`test_search_cache_key_*` 与 `unrestricted/restricted_search_*` 通过 `SearchQuery` 字面量覆盖字段与 serde 语义；其余作为同二进制回归基线。

## 结构判断

- 查询参数类型簇是单一职责：定义请求形状并把 URL 字符串翻译成结构化查询；删掉它，父模块会重新携带 302 行声明与反序列化辅助。
- 保留响应类型在父级，是因为它们是 `OaSchema`/`Serialize` 的公开响应合同，与查询解析不是同一职责。
- `KeywordSearchRequest` 随本片迁入，因为它与 `SearchQuery` 共享逗号分隔/默认值辅助与时间反序列化路径；110 的“留在父级”是那一片的边界，本片统一收拢。

## 风险与未运行

- 未运行真实 `GET /search`/`GET /search/keyword` HTTP、参数组合矩阵、App/native、多平台、性能/负载；测试为合成内容。
- 可见性放宽到 `pub(super)` 只覆盖父模块及其后代，不扩大 crate 公共 API；由编译期与固定哈希证明。
- R11 顶层状态不提升；本片不关闭 R11 或 039。
