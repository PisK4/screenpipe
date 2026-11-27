# 调查：C173 `routes/elements.rs` 的元素视图簇

日期：2026-11-27。只读调查，基线 `Master-2@c2e52663a7d5cc0ee03b39333909329c3ded3ed6`。

## 文件结构（基线 1618 行，blob `9bba5bb8f523e69318116a908536507fa5a6061a`）

| 行 | 内容 |
|---|---|
| 1-29 | 文件头与 imports |
| 30-74 | `ElementsQuery`（含 `default_limit` serde 默认） |
| 76-78 | `default_limit` |
| 80-773 | **响应结构 + 行转换 + outline/automation 文本视图**（本片迁出） |
| 80-128 | `ElementResponse`、`BoundsResponse`、`ElementState` 与文档 |
| 129-157 | `parse_element_state`（`is_enabled` 取反、无状态返回 `None`） |
| 158-213 | `PaginationResponse`、`ElementsListResponse`、`impl From<Element>` |
| 215-407 | `OUTLINE_*`、`wants_outline`/`wants_automation`/`wants_preferred`/`prefers_automation`、`outline_clip`、`elements_outline_text`、`elements_outline_response` |
| 408-773 | `AUTOMATION_*`、`property_value`/`property_bool`/`normalized_key_part`/`automation_name`/`automation_actions`/`key_material`/`short_sha256`/`automation_context_text`/`automation_context_response` |
| 774-847 | `search_elements` handler（保留） |
| 849-924 | `get_frame_elements` handler（保留） |
| 926-1613 | **测试模块 26 项**（本片迁出） |
| 1615-1618 | `FrameElementsQuery`（保留） |

## 调用关系

- `server.rs` 只引用 `elements::{get_frame_elements, search_elements}`；两个 handler 在父文件内。
- 父 handler 对迁出项的调用：
  - `wants_preferred`（2 次）、`prefers_automation`（2 次）、`wants_automation`（2 次）、`wants_outline`（2 次）；
  - `automation_context_response`（2 次）、`elements_outline_response`（2 次）；
  - `ElementResponse::from`（2 次）、`ElementsListResponse`/`PaginationResponse` 构造（2 次）。
- 全仓 `git grep HEAD -- '*.rs'`：`ElementResponse`、`ElementState`、`BoundsResponse`、`ElementsListResponse`、`PaginationResponse`、`parse_element_state`、`wants_outline`、`wants_automation`、`wants_preferred`、`prefers_automation`、`outline_clip`、`elements_outline_text`、`elements_outline_response`、`property_value`（仅 `vendor/cpal` 同名无关函数）、`property_bool`、`normalized_key_part`、`automation_name`、`automation_actions`、`key_material`、`short_sha256`、`automation_context_text`、`automation_context_response`、`OUTLINE_MAX_LINES`、`OUTLINE_TEXT_CLIP`、`AUTOMATION_MAX_LINES`、`AUTOMATION_TEXT_CLIP` 在 `elements.rs` 之外均无引用。

## 测试清单（26 项，25 常规 + 1 ignored）

- `parse_element_state_extracts_flags_and_inverts_enabled`
- `outline_inlines_interaction_state`、`outline_escapes_quotes_in_text`、`outline_drops_empty_text_structural_nodes`、`outline_collapses_identical_runs_into_count`、`outline_flags_off_screen_and_drops_bounds`、`outline_groups_by_frame_with_headers_in_first_seen_order`、`outline_caps_body_and_notes_truncation`、`outline_collapses_whitespace_and_clips_long_text`、`outline_is_far_cheaper_than_json`、`outline_handles_no_text_bearing_input`、`outline_is_char_safe_with_unicode_and_clips_by_char`、`outline_caps_indent_for_deeply_nested`、`outline_dedup_is_adjacent_only_preserving_structure`、`outline_buckets_interleaved_frames`、`outline_keeps_one_line_per_element_through_quotes_and_newlines`
- `wants_outline_matches_outline_and_tree_only`、`wants_automation_accepts_explicit_computer_use_aliases`
- `automation_view_uses_response_local_refs_and_action_metadata`、`strong_stable_key_survives_sibling_insertion_and_database_id_changes`、`duplicate_weak_keys_are_marked_ambiguous`、`automation_view_redacts_password_text_and_value`、`automation_actions_cover_native_windows_and_linux_control_roles`、`automation_view_is_bounded_and_smaller_than_raw_rows`、`automation_view_exact_token_eval_preserves_actions_with_major_savings`
- `#[ignore] dump_token_samples`（写临时文件的 token 测量 harness；只迁移定义）

测试全部直接调用迁出 helper/结构，无 router、HTTP、数据库或 App 依赖；`automation_view_exact_token_eval_*` 使用 crate 既有 `tiktoken-rs` 依赖。

## 选片结论

优点：

- 生产块 80-773（694 行）与测试块 926-1613（688 行）均为连续区间，可整块原文迁移；无跨块正文调整。
- 26 项测试与 moved 簇一一对应，迁移后短名/断言/顺序不变，验证语义强。
- 全仓无外部引用，父 handler 是唯一调用方；接口可用 5 类型 + 2 函数重导出 + 4 个 `pub(super)` 保持。

已比较但暂不选：

- C175 `routes/health.rs`：音频分类/capture_status 簇可切，但响应结构与 handler 交织、测试模块混合多类断言，需拆分测试，风险高于本片。
- C176 `routes/meetings.rs`：summary 簇连续但几乎无测试覆盖，迁移的验证收益弱。
- C111 `tree_walker_worker.rs`：测试覆盖整文件 worker，无法按职责零交叉切分。
- C178 `routes/streaming.rs`、C166 `pipe_store.rs`：helper 与 handler/impl 交织，需进一步调查。

## 访问假设与风险

- `ElementState`/`BoundsResponse` 字段均 `pub`，子测试构造 `ElementResponse` 不依赖私有字段。
- 子测试原 `use super::*` 的父级私有导入不再覆盖 `Element`/`ElementSource`，迁移时显式补 `screenpipe_db` 导入。
- 移动后 oasgen 仍按 struct 标识符生成 schema；未做运行时 `/openapi.json` 字节断言。
- 未运行 ignored harness、真实 HTTP/DB/App；本片只证明同名同结果、逐字节目标与产品路径边界。