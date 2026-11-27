# R11 search.rs 剩余职责复核

- **日期**：2026-11-27
- **代码基线**：`950781a02576de9ef792434889e0d6aed07ecbcd`（本地 `Master-2`，113 登记后）
- **路径与原文**：`crates/screenpipe-engine/src/routes/search.rs`，Git blob `41716b7a1b85b7f166a65c132e4fc2c0dffc328d`，1067 行，SHA-256 `c0e0a95318870e8a2f54327b87a13ca8c4bf90374cc33c34de242ad6efe4373b`。
- **范围决定**：102–113 十二个局部已交付并集成后，`search.rs` 余下 104 行装配层与 963 行 tests 判 **keep**，不再拆新 slice。R11 顶层 `decision` 保持 `refactor`（十二片已落地，剩余部分经复核不需要继续切分），顶层 implementation/acceptance/integration 不因此提高。

## 剩余结构

`search.rs` 1067 行分为两段：

| 段 | 行 | 内容 |
|---|---|---|
| 装配层 | 1–104 | 文件头、外部 `use`、11 个私有 `mod` 声明、父级 `use` 绑定与 `pub`/`pub(crate)` re-export |
| tests | 105–1067 | `#[cfg(test)] mod tests`，`use super::*;` 与 29 项测试、4 个测试辅助函数、2 个测试专用 `impl`/错误类型 |

装配层没有函数体或业务逻辑：只有 `mod content/permissions/cache/related_tags/history/admission/middleware/render/keyword/handler/query;` 与保持外部路径的 re-export。逐项：

| re-export | 可见性 | 外部用途 |
|---|---|---|
| `search_result_to_content_item`、`truncate_middle` | `pub` | CLI search 与 tests |
| `OptionalPipePerms` | `pub(crate)` | `server.rs` 提取器注册 |
| `SearchCacheEntry` | `pub` | `server.rs:133` 复导出与 cache weigher |
| `storage_snapshot_middleware` | `pub(crate)` | `server.rs:1335` 注册 |
| `search_privacy` | `pub(crate)` | activity 路由与 hot frame cache |
| `is_screenpipe_app`、`SearchPrivacy`、`SearchResponse`、`StarredSearchHit` | `pub` | 两个 activity 路由、`server.rs:133`、`endpoint_test.rs:16` |
| `keyword_search_handler` | `pub(crate)` | `server.rs:64/817` 注册 |
| `search` | `pub(crate)` | `server.rs` 导入与 `GET /search` 注册 |
| `query::{default_limit, default_speaker_ids, from_comma_separated_array, from_comma_separated_string, from_comma_separated_string_array, KeywordSearchRequest, PaginationQuery, SearchContentType, SearchQuery}` | `pub(crate)` | `speakers.rs:15`、handler/keyword 子模块与 tests |

`use super::response_format::...` 与 `use crate::video_utils::extract_frame` 等父级导入只服务 tests（tests 经 `use super::*` 取得它们），不是生产依赖；这部分空壳无法再拆出独立职责。

## 测试

`tests` 963 行、29 项（全部常规、0 ignored），覆盖 102–113 迁出的全部子模块：

| 子模块 | 覆盖测试 |
|---|---|
| content | `test_truncate_middle_*`（5）、`include_frames_*`（3）、`matching_accessibility_item_can_upgrade_ocr_content` |
| permissions | `pipe_search_rejects_broad_and_denied_content_types`、`pipe_search_rejects_denied_app_filters_and_rows` |
| cache | `test_search_cache_key_*`（4）、`test_search_response_cache_guard_rejects_large_payloads` |
| related_tags | `test_related_namespace_key_pluralizes`、`test_group_related_tags_*`（2） |
| history | `restricted_search_*`（3）、`unrestricted_search_preserves_range_and_related_tags` |
| admission | `search_admission_fails_fast_with_retry_after`、`database_failures_map_to_retryable_http_semantics` |
| render | `test_is_screenpipe_app_case_insensitive`、响应可观察性 3 项 |
| query | `flexible_bool_accepts_common_truthy_falsy_values` |

测试辅助 `restricted_pipe_permissions`、`search_query`（构造 30 字段 `SearchQuery`）、`fixed_now` 与两个测试专用错误/内容类型依赖 `pub(super)` 字段与父级 re-export；搬迁 tests 需要修改已冻结的 11 个子模块文件或进一步放宽可见性，收益只是把测试挪走，Locality 不增。

## 结构判断：deletion test

**装配层是稳定的外部路径合同，不是第二个 job。** 删掉任一 re-export，`server.rs`、`speakers.rs`、两个 activity 路由、CLI 与 `endpoint_test.rs` 都要改导入路径；把 1–104 行再搬进 `mod.rs` 之类的文件，caller 需要知道的东西完全不变，只多一层空壳。102–113 已把每段生产逻辑按职责归位，剩余装配层是这些子模块的公开外观。

**tests 留原位是局部性最优。** 29 项测试跨全部 11 个子模块，且直接使用父级 `use super::*` 的 glob 名字与 `pub(super)` 字段；迁入任一子模块都会让其他子模块的测试不可见或需要新增 `pub(crate)`。保持 tests 在父级，正是“一个文件的回归基线覆盖整个目录”的既有形态；再拆只是搬运。

**候选剩余无生产职责可切。** 1067 行中生产代码为 104 行纯接线；`render.rs` 在 113 后 116 行（84 行渲染函数 + 3 个响应类型），已是单一“响应形状与渲染”职责。真实 `/search` HTTP、engine 运行时、数据库查询与性能仍需运行验收，但那是验收事项，不是新的代码切片。

## 仅登记的行为线索

- **R11-B28**：`search.rs` 剩余 104 行装配层的 re-export 清单是外部路径合同（`server.rs`、`speakers.rs:15`、两个 activity 路由、CLI、`endpoint_test.rs:16` 与 tests）；任何后续整理不得收窄或改名义上的导出路径，需要时先迁移 caller。
- **R11-B29**：tests 963 行 29 项跨全部 11 个子模块，直接依赖父级 `use super::*` 的 glob 名字与 `pub(super)` 字段/方法；搬迁 tests 会迫使改动已冻结的子模块或扩大可见性，不构成 Locality 收益。
- **R11-B30**：父级 `use` 中包含只服务 tests 的导入（`response_format`、`video_utils::extract_frame`、`PipePermissions` 等）；生产侧实际使用集中在 handler/keyword/render 等子模块。清理未使用导入属独立事项，本复核不动源码。

## 未运行

- 本复核为静态源码/caller/测试阅读，未运行 Cargo、真实 `GET /search`/`GET /search/keyword` HTTP、engine 运行时、数据库查询、App/native、多平台或性能/负载；`routes::search::tests` 29 项的最后一次运行是 113 的 after 证据（`3738572f…`）。
- R11 顶层 implementation 仍 `not-started`、acceptance 仍 `not-run`、integration 仍 `not-integrated`；十二片局部与本次复核不累加为整候选交付。
