# R11 搜索缓存局部调查

- **日期**：2026-11-27
- **基线**：`3cd59847d`（本地 `Master-2`，103 Pipe 权限边界登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `61de237bb92c84d4a6164f97264aa9e07a9955a0`，2414 行。
- **候选**：R11。本片只处理 “缓存编码与缓存键” 职责组，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 375–404 | `SearchCacheEntry`、`SEARCH_CACHE_MAX_ITEMS`、`SEARCH_CACHE_MAX_RESPONSE_BYTES`、`weight()`、`build_search_cache_entry` | 缓存条目结构、200 条 / 2 MiB 可缓存性上限与 JSON 编码；`weight()` 供 moka weigher |
| B | 416–456 | `compute_search_cache_key` | 把约 24 个查询参数与 `content_type`/`order` 的 `Debug` 表示哈希为 `u64` 缓存键 |

两块共 71 行（含 doc）。父级保留 `is_screenpipe_app`（406–414）、`render_cached_search`、`render_search`、两个 handler、相关标签、middleware 与 tests。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `SearchCacheEntry` | `pub`，父级 `pub use cache::SearchCacheEntry;` | `server.rs:133` `pub use`、`server.rs:143` `SearchCache` 类型、父 `render_cached_search` 与 tests |
| `weight()` | `pub` | `server.rs:670` `.weigher(|_key, value| value.weight())`；父 tests `2331` |
| `privacy_epoch` | `pub(super)` | 父 `search` handler `752` 过滤、`1240` 写入 |
| `json_body` | `pub(super)` | 父 `render_cached_search` `482` 克隆、父 tests `2329/2331` |
| `build_search_cache_entry` | `pub(super) fn` | 父 `search` handler `1239`；父 tests `2328/2333/2338` |
| `compute_search_cache_key` | `pub(crate) fn`（不变） | 父 `search` handler `739`；父 tests `2071/2151/2201/2249` |
| `SEARCH_CACHE_MAX_ITEMS`/`..._RESPONSE_BYTES` | `pub(super) const` | 子 `build_search_cache_entry`；父 tests `2334/2340`，经 `#[cfg(test)] use` 接线 |

`crate::server` 的 `pub use crate::routes::search::{SearchCacheEntry, SearchResponse};` 要求 `SearchCacheEntry` 留在 `crate::routes::search` 路径；因此结构体保持 `pub` 并由父级 `pub use` 复导出。字段、常量与 build 只被父模块及其 tests 使用，改 `pub(super)` 即可。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的是：`test_search_cache_key_deterministic`、`test_search_cache_key_differs_for_different_queries`、`test_search_cache_key_distinguishes_include_related`、`test_search_cache_key_distinguishes_on_screen`、`test_search_response_cache_guard_rejects_large_payloads`。其余测试覆盖权限、内容投影、相关标签、admission 与 render，作为同二进制回归基线。`server.rs` 的 weigher 使用由编译与固定文件哈希证明不变。

## 结构判断

- 两块是同一职责：一个搜索结果响应“能不能进缓存、缓存里存什么、按什么键取”。删掉它们，可缓存性判断与键参数列表会重新散落在 handler 与测试之间，属于缓存一致性知识扩散。
- 与父级查询类型零共享私有状态：键函数只读 `SearchQuery` 的字段，子模块作为后代可直接访问；结构体字段被父 handler 读写，因此需要 `pub(super)`。
- 不把 `render_cached_search` 一起迁出：它属于响应渲染接缝，与 `render_search` 同组，留在父级可保持“渲染”与“缓存策略”两类职责的分界。

## 风险与未运行

- 未运行真实 `/search` HTTP、engine 运行时、moka 缓存命中统计、App/native、多平台、性能/负载；测试为合成内容。
- `server.rs` 的 weigher 只经编译与固定哈希证明路径不变，未运行 server 启动。
- R11 的 handler、关键词端点、相关标签与 middleware 其余职责未在本片调查；R11 顶层状态不提升。
