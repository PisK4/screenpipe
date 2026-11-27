# R11 搜索 admission 局部调查

- **日期**：2026-11-27
- **基线**：`974b0bfc9`（本地 `Master-2`，106 历史访问切片登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `c5e8ae802d648f4b5184d22dceed21f02d794f9e`，2277 行。
- **候选**：R11。本片只处理“admission 许可与数据库降级响应”职责组，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 340–343 | `SEARCH_RETRY_AFTER_SECS`（1 秒）及 doc | 路由级 admission 门满时的标准 `Retry-After` 延迟；JSON 正文同时携带毫秒 |
| B | 382–409 | `search_overloaded_response`、`search_timeout_response` | 503（busy，带 `Retry-After` 与 `retry_after_ms`）与 408（30s 超时文案）响应构造 |
| C | 410–426 | `classified_search_database_response` 及 doc、`try_acquire_search_permit` | `PoolTimedOut`→503、SQLite interrupt→408、其他→None；许可 `try_acquire_owned().ok()` |

三块共 49 行（含接缝空行）。块间 344–381 的 `is_screenpipe_app`、`render_search`、`render_cached_search` 属于渲染簇，留在父级；`empty_search_response` 与两个 handler 亦留在父级。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `SEARCH_RETRY_AFTER_SECS` | `pub(super) const` | 子 `search_overloaded_response`（两处）；父 tests `search_admission_fails_fast_with_retry_after` |
| `search_overloaded_response` | `pub(super) fn` | 父 `search` handler（636）；子 `classified_search_database_response`；父 tests（1687） |
| `search_timeout_response` | `pub(super) fn` | 父 `search` handler（812）；子 `classified_search_database_response` |
| `classified_search_database_response` | `pub(super) fn` | 父 `search` handler（825）；父 tests（1715/1729/1734） |
| `try_acquire_search_permit` | `pub(super) fn` | 父 `search` handler（632）；父 tests（1675/1679/1684/1707） |

无其他 crate 内调用方；五个符号当前均为模块私有，迁移后仅放宽到 `pub(super)`，不新增 crate 级可见性。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的是：`search_admission_fails_fast_with_retry_after`（许可耗尽、503 状态、`Retry-After` 与 `retry_after_ms`）与 `database_failures_map_to_retryable_http_semantics`（PoolTimedOut/interrupt/internal 三分支）。其余测试覆盖权限、缓存、内容投影、历史访问、相关标签与 render，作为同二进制回归基线。

## 结构判断

- 五个符号是同一职责：把资源压力翻译成可重试的 HTTP 降级响应，并提供一个非阻塞的许可尝试。删掉它，两个 handler 会各自重新携带状态码、重试头与分类分支，属于降级契约知识扩散。
- 与父级只共享响应类型、`json!`、信号量与 `sqlx`/`screenpipe_db`；子模块 `use super::*` 均被实际使用。
- 不把 `is_screenpipe_app` 或 `render_search` 一起迁出：它们属于响应渲染与过滤，留在父级保持“降级响应”与“正常响应渲染”的分界。

## 风险与未运行

- 未运行真实 `/search HTTP`、engine 运行时信号量耗尽、真实 SQLite interrupt/PoolTimedOut 注入、App/native、多平台、性能/负载；测试为合成内容。
- `search_admission_fails_fast_with_retry_after` 直接使用真实 `Semaphore` 类型但无网络/DB；`database_failures_map_to_retryable_http_semantics` 只构造 `sqlx::Error`，不触发真实池超时。
- R11 的 handler、关键词端点、middleware 与渲染簇未在本片调查；R11 顶层状态不提升。
