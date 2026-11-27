# R11 搜索路由内容投影局部调查

- **日期**：2026-11-27
- **基线**：`46107838f`（本地 `Master-2`，C140 剩余复核合入后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `d5c9218c6ce7c207da5e8e3f7338b3ca54c7e44d`，2862 行。
- **候选**：R11。本片只处理“搜索内容投影”职责组，不关闭 R11 或 039。

## 文件职责面

| 职责 | 行 | 说明 |
|---|---|---|
| OpenAPI 参数/权限 | 19–393 | `OptionalPipePerms`、`validate_pipe_search_permissions`、`pipe_can_access_content_item`、flexible bool | 
| 响应类型与隐私 | 395–470 | `StarredSearchHit`、`SearchResponse`、`SearchPrivacy`、`search_privacy`、相关标签/重试/帧常量 |
| 帧提取 | 461–520 | 并发 4、单请求内联上限 20、`attach_frames_to_ocr_items`（`buffered` 保序、失败跳过） |
| 相关标签分组 | 522–554 | `related_namespace_key`、`group_related_tags` |
| 搜索缓存 | 556–585、864–904 | `SearchCacheEntry`、大小上限、`compute_search_cache_key` |
| 截断 | 588–610 | `truncate_middle`（0 表示不截断） |
| 应用过滤 | 612–620 | `is_screenpipe_app`，被 CLI 与 `hot_frame_cache` 使用 |
| 内容投影 | 622–908 | `SearchResult → ContentItem`、语义投影、OCR/UI 去重 |
| 响应渲染 | 906–1034 | `render_search`、缓存/过载/超时/数据库错误响应、admission |
| `/search` handler | 1035–1709 | 参数校验、权限、缓存、并行查询、相关标签、帧附加、渲染 |
| 关键词 handler | 1711–1818 | `/search/keyword` 的平铺/分组查询与请求类型 |
| 测试 | 1870–2861 | 29 项 `routes::search::tests` |

本片选择“内容投影”组：`attach_frames_to_ocr_items`、`truncate_middle`、`search_result_to_content_item`、`semantic_kind_name`、`identity_quality_name`、`semantic_context_to_parsed_content`、`deduplicate_ocr_and_ui`。三块不连续（461–520、588–610、622–862），块间保留相关标签、缓存、应用过滤与渲染职责。

## Interface 与 caller

| 符号 | 可见性 | 调用点 |
|---|---|---|
| `search_result_to_content_item` | `pub` | `routes/search.rs:1475`；`crates/screenpipe-engine/src/cli/search.rs:26/93`；tests 2201/2205/2232 |
| `truncate_middle` | `pub` | `search_result_to_content_item` 与 `semantic_context_to_parsed_content`；tests 2794–2836；全仓无 crate 外直接调用 |
| `attach_frames_to_ocr_items` | 私有 | `routes/search.rs:1624`；tests 2330/2374/2416 |
| `semantic_context_to_parsed_content` | 私有 | `routes/search.rs:1481` |
| `deduplicate_ocr_and_ui` | 私有 | `routes/search.rs:1499`；tests 2169/2248 |
| `FRAME_EXTRACT_CONCURRENCY` | 私有 | `attach_frames_to_ocr_items`；tests 2358/2391/2392 |
| `MAX_INLINE_FRAMES_PER_SEARCH` | 私有 | `attach_frames_to_ocr_items`；tests 2368/2411/2425 |

`is_screenpipe_app` 虽与内容投影相邻，但被 CLI 与 `hot_frame_cache` 使用，且不参与转换，本片留在父级。`related_namespace_key`/`group_related_tags` 属相关标签，`SearchCacheEntry`/`compute_search_cache_key` 属缓存，均留在父级。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的至少有：`include_frames_skips_failed_ocr_without_misaligning_interleaved_items`、`include_frames_bounds_concurrent_extractions`、`include_frames_caps_inline_payload_count`、`matching_accessibility_item_can_upgrade_ocr_content`、`accessibility_item_without_an_ocr_page_match_remains_observable`、`ocr_text_json_is_not_observable_in_search_response`、`accessibility_event_source_is_observable_in_search_response`、`test_truncate_middle_short_text`、`test_truncate_middle_zero_means_full_text`、`test_truncate_middle_long_text`、`test_truncate_middle_unicode`。其余测试覆盖权限、缓存、相关标签、admission 与 render，作为同二进制回归基线。

## 结构判断

- 三块是同一职责：把数据库 `SearchResult` 投影成 HTTP/CLI 共用的 `ContentItem`，并处理文本截断、语义解析投影、OCR/UI 去重与可选内联帧。删掉它们，两个 caller 需重写同一套字段映射与截断/去重规则，知识会扩散；留在同一私有 Module 提升 Locality。
- 与父级其余职责零共享私有状态：只有 `SearchResult`/`ContentItem` 类型与 `truncate_middle` 在块内互调；`attach_frames_to_ocr_items` 的常量只服务本组。
- 本片不合并/改写任何测试；5 处可见性调整只为父级 handler 与 tests 继续调用。

## 风险与未运行

- 未运行真实 `/search` HTTP、engine 运行时、App/native、多平台、性能/负载；测试为合成内容。
- R11 的 handler、缓存、权限、关键词端点与 middleware 其余职责未在本片调查；R11 顶层状态不提升。
