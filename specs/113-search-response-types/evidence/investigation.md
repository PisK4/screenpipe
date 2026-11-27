# R11 搜索响应类型簇局部调查

- **日期**：2026-11-27
- **基线**：`109ea29a8`（本地 `Master-2`，112 查询参数类型簇登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，1098 行；`crates/screenpipe-engine/src/routes/search/render.rs`，84 行。
- **候选**：R11。本片只处理响应类型簇，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 103–134 | `StarredSearchHit`（103–112）、`SearchResponse`（113–128）、`SearchPrivacy`（129–133）与尾空行（134） | 三个响应结构及派生宏；共 32 行 |

135 起为 `#[cfg(test)] mod tests`，保持原位。块前是查询类型接线（103 行之前为 `pub(crate) use query::{...}` 等），块后直接是 tests。

## 目标模块

`crates/screenpipe-engine/src/routes/search/render.rs` 已存在（84 行，末尾 `    )\n}\n`），承载 `captured_at`、`search_privacy`、`is_screenpipe_app` 与渲染函数，已有 `use super::*;`。响应类型与其职责相邻（渲染产出这些结构），追加到文件末尾即可，无需新增 `mod`。

## 可见性调整

无。`StarredSearchHit`/`SearchResponse`/`SearchPrivacy` 均为 `pub struct`，字段全部 `pub`；追加到子模块后仍是 `pub`，父级 `pub use render::{...}` 复导出保持 `crate::routes::search::` 路径。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `crates/screenpipe-engine/src/server.rs:133` | `pub use crate::routes::search::{SearchCacheEntry, SearchResponse};` | 父级 `pub use render::{... SearchResponse ...}` |
| `crates/screenpipe-engine/tests/endpoint_test.rs:16` | `use screenpipe_engine::routes::search::SearchResponse;` | 同上 |
| `crates/screenpipe-engine/src/routes/activity_summary.rs:246` | `super::search::SearchPrivacy` | 同上 |
| `crates/screenpipe-engine/src/routes/activity_ledger.rs:112` | `super::search::SearchPrivacy` | 同上 |

`SearchCacheEntry` 留在父级（缓存职责），本片不动。

## 块内引用

块内无 `super::`/`crate::` 路径字符串，无 serde 路径属性，无函数调用；只有类型定义与派生宏。因此零路径改写、零可见性调整。

## 接线

父级在 `pub use render::is_screenpipe_app;` 之后新增一行：

```
pub use render::{SearchPrivacy, SearchResponse, StarredSearchHit};
```

父文件净 −31 行（删 32、加 1），1098 → 1067 行；`render.rs` 84 → 116 行（`render + '\n' + block.rstrip('\n') + '\n'`）。

## 测试

`routes::search::tests` 29 项（0 ignored）。`test_search_response_cache_guard_rejects_large_payloads` 直接构造 `SearchResponse`；`accessibility_event_source_is_observable_in_search_response` 等断言响应字段；`render.rs` 的 `search_privacy` 测试覆盖隐私摘要构造；其余作为同二进制回归基线。

## 结构判断

- 响应类型是渲染模块的产出形状，与渲染函数同处一模块使“构造什么”和“怎么渲染”局部收敛。
- 保留 `SearchCacheEntry` 在父级，因为它是缓存键/条目职责，104 切片只负责其内部；本片不扩散边界。
- 保持 tests 在父级，不搬动测试模块。

## 风险与未运行

- 未运行真实 `GET /search` HTTP、序列化快照、App/native、多平台、性能/负载；测试为合成内容。
- `OaSchema` 声明与 JSON 字段顺序由父子逐字节相等与 29 项同二进制回归证明；无可见性或属性变化。
- R11 顶层状态不提升；本片不关闭 R11 或 039。
