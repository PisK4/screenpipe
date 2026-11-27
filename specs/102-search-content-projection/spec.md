# Feature Specification: 搜索路由内容投影职责归位

**Feature Branch**: `feature/refactor-102-search-content-projection`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `SearchResult → ContentItem` 转换、语义投影、OCR/UI 去重、内联帧提取与 middle-truncate 原文迁入私有 `routes/search/content.rs`

## User Scenarios & Testing

### User Story 1 - 既有 `/search` 与 CLI 输出兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到 HTTP 检索入口、缓存/权限/相关标签与响应渲染；`/search` 的响应内容、`include_frames` 行为与 `screenpipe search` CLI 的终端输出保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何调用方可见变化都不可接受。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 迁移后的 crate，**When** HTTP `/search` 返回 OCR/Audio/UI/Input/Memory/Parsed 结果，**Then** `ContentItem` 字段、截断与去重行为不变。
2. **Given** `include_frames=true`，**When** 搜索结果附加帧，**Then** 并发上限、内联帧上限、失败跳过与顺序保持逐字不变。
3. **Given** `screenpipe search` CLI 与 `hot_frame_cache`，**When** 使用 `crate::routes::search::search_result_to_content_item` 与 `is_screenpipe_app`，**Then** 路径与签名不变。

### Edge Cases

- 三个迁移块在原文件中不连续：461–520（帧提取常量与 `attach_frames_to_ocr_items`）、588–610（`truncate_middle`）、622–862（转换/语义投影/去重）；块间保留 `related_namespace_key`、`SearchCacheEntry`、`is_screenpipe_app` 等父级职责。
- 迁移块含 5 处可见性调整：两个帧提取常量与 `attach_frames_to_ocr_items` 改 `pub(super)`；`semantic_context_to_parsed_content` 与 `deduplicate_ocr_and_ui` 改 `pub(super)`。`search_result_to_content_item` 与 `truncate_middle` 保持 `pub`，父级以 `pub use` 保持 crate 内路径。
- 父 tests 模块原字节保留，经 `use super::*` 取得 `#[cfg(test)] use` 的两个上限常量与三个私有 helper；测试全名不变。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 461–520、588–610、622–862 行（共 324 行）原文迁入新建私有 `routes/search/content.rs`，含各自 doc 注释。
- **FR002**: 两个帧提取常量与 `attach_frames_to_ocr_items`、`semantic_context_to_parsed_content`、`deduplicate_ocr_and_ui` 改 `pub(super)`；`search_result_to_content_item` 与 `truncate_middle` 保持 `pub`，父级 `pub use` 保持 `crate::routes::search::*` 路径。
- **FR003**: 父级只新增 `mod content;`、三个私有 `use`、`#[cfg(test)] use` 两个常量与两个 `pub use`；handler、缓存、权限、相关标签、`is_screenpipe_app`、`compute_search_cache_key`、`render_search`、middleware 与路由注册不改。
- **FR004**: 转换匹配分支、截断语义、去重规则、帧提取并发/上限/失败处理和语义投影字段逐字保留；不新增抽象、依赖、trait 或 wrapper。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod content;` 与接线并把三个块按原顺序合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2542 行、子 332 行、迁移块 324 行、5 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 新目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：`include_frames_*` 3 项直接覆盖帧提取，转换/去重测试直接覆盖内容投影，`test_truncate_middle_*` 4 项直接覆盖截断。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
