# R11 搜索相关标签局部调查

- **日期**：2026-11-27
- **基线**：`18fe2ca10`（本地 `Master-2`，104 缓存编码与键登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `7792619a16644c12c672f706f1c153f60007461d`，2347 行。
- **候选**：R11。本片只处理 “相关标签命名空间与分桶” 职责组，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 332–342 | `RELATED_TAGS_LIMIT`（30）、`RELATED_TAGS_TIMEOUT_SECS`（5）及 doc | 取多少条 co-occurring 标签、辅助查询超时上限与降级理由 |
| B | 347–379 | `related_namespace_key`、`group_related_tags` 及 doc | `person`→`people`、`company`→`companies`、未知加尾 `s`；无命名空间落 `tags`；桶内按首次出现去重 |

两块共 44 行（含 doc）。块间 343–345 的 `SEARCH_RETRY_AFTER_SECS` 属于 admission 门，留在父级。父级保留 `is_screenpipe_app`、渲染、缓存、权限、两个 handler、middleware 与 tests。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `RELATED_TAGS_LIMIT` | `pub(super) const` | 父 `search` handler `state.db.related_tags(tags, RELATED_TAGS_LIMIT)` |
| `RELATED_TAGS_TIMEOUT_SECS` | `pub(super) const` | 父 handler 超时包装与超时告警（两处） |
| `related_namespace_key` | `pub(super) fn` | 子 `group_related_tags`；父 tests `test_related_namespace_key_pluralizes` |
| `group_related_tags` | `pub(super) fn` | 父 handler `group_related_tags(rows)`；父 tests 两项分桶测试 |

无其他 crate 内调用方；`RELATED_TAGS_*` 与两个函数当前均为模块私有，迁移后仅放宽到 `pub(super)`，不新增 crate 级可见性。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的是：`test_related_namespace_key_pluralizes`、`test_group_related_tags_buckets_by_namespace`、`test_group_related_tags_dedupes_within_bucket`。`unrestricted_search_preserves_range_and_related_tags` 覆盖 handler 的 `related` 路径回归；其余测试覆盖权限、缓存、内容投影、admission 与 render。

## 结构判断

- 两个常量与两个函数是同一职责：`related` 块取数上限、超时上限与行→命名空间分桶。删掉它们，handler 里的超时包装与测试里的期望值会重新各自携带映射规则，属于响应形状知识扩散。
- 与父级只共享 `String`/`Vec`/`HashMap` 与 handler 的三处调用；两块原文只用 prelude 类型与全限定 `std::collections::HashMap`，子模块不需要 `use super::*`，照搬会触发 unused import。
- 不把 handler 中的超时/告警包装一起迁出：它属于 admission 与降级时序，留在父级保持“查询策略”与“请求编排”的分界。

## 风险与未运行

- 未运行真实 `/search HTTP`、engine 运行时 `related` 块、超时/错误降级路径、App/native、多平台、性能/负载；测试为合成内容。
- 超时与 DB 错误分支只有 handler 代码路径覆盖（`unrestricted_search_preserves_range_and_related_tags` 不触发这些分支），本片不新增故障注入。
- R11 的 handler、关键词端点与 middleware 其余职责未在本片调查；R11 顶层状态不提升。
