# R11 搜索历史访问策略局部调查

- **日期**：2026-11-27
- **基线**：`7ea8898b5`（本地 `Master-2`，105 相关标签切片登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `a3bdc9881fd8031ca27bff44bbe6902a13778525`，2307 行。
- **候选**：R11。本片只处理“账户历史策略应用到搜索范围/查询”职责组，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 424–455 | `apply_search_history_access`、`apply_search_query_history_access` 及 doc/行内注释 | 前者把策略 cutoff clamp 进 `start_time` 并判定范围是否完全早于 cutoff；后者复用前者并在 restricted 时清空 `include_related`（`related_tags` 无时间边界形式，避免泄露旧标签关联） |

单块 32 行（含 doc），无块间保留项；`empty_search_response` 从 457 行起，留在父级。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `apply_search_history_access` | `pub(super) fn` | 子 `apply_search_query_history_access`（448）；父 `keyword_search_handler`（1161）；父 tests 四处（1385/1394/1408/1417） |
| `apply_search_query_history_access` | `pub(super) fn` | 父 `search` handler（586）；父 tests 两处（1434/1450） |

`HistoryAccessPolicy` 由父 40 行 `use crate::history_access::HistoryAccessPolicy;` 引入；`SearchQuery` 在父 115 行定义（`pub(crate)`）；`DateTime`/`Utc` 由父 19 行 `use chrono::{...}` 引入。子模块 `use super::*` 取得这些绑定与定义，四者都被签名使用，不产生 unused import。两个函数当前均为模块私有，迁移后仅放宽到 `pub(super)`，不新增 crate 级可见性。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的是：`restricted_search_clamps_missing_and_old_starts`、`restricted_search_preserves_recent_start_and_marks_wholly_old_ranges_empty`、`restricted_search_suppresses_all_time_related_tag_expansion`。`unrestricted_search_preserves_range_and_related_tags` 覆盖 unrestricted 的保留路径；其余测试覆盖权限、缓存、内容投影、admission 与 render。

## 结构判断

- 两个函数是同一职责：把“账户历史策略”翻译成搜索时间范围与查询标志。删掉它们，`search` 与 `keyword_search_handler` 会各自重新携带 clamp 规则与 `include_related` 隐私理由，属于隐私边界知识扩散。
- 与父级只共享 `HistoryAccessPolicy`/`SearchQuery`/`DateTime`/`Utc` 与两处 handler 调用；子模块无需额外 import，保持纯移动。
- 不把 `empty_search_response` 或 `try_acquire_search_permit` 一起迁出：它们分别属于响应渲染与 admission，留在父级保持“策略应用”与“请求编排/响应”的分界。

## 风险与未运行

- 未运行真实 `/search HTTP`、engine 运行时范围裁剪、DB 错误/超时分支、App/native、多平台、性能/负载；测试为合成内容。
- 3 项 `restricted_search_*` 直接覆盖两个迁移函数，但 `policy.cutoff(now)` 的账户时间源未在本片注入；不构成端到端验收。
- R11 的 handler、关键词端点与 middleware 其余职责未在本片调查；R11 顶层状态不提升。
