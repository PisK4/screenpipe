# Feature Specification: 搜索相关标签分组与命名空间职责归位

**Feature Branch**: `feature/refactor-105-search-related-tags`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第四个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的两个相关标签常量、`related_namespace_key` 与 `group_related_tags` 原文迁入私有 `routes/search/related_tags.rs`

## User Scenarios & Testing

### User Story 1 - 既有 related 块内容与降级行为兼容（Priority: P1）

维护者需要在 `routes/search.rs` 顶部只看到相关标签 Module 的接线，而“取多少条、超时上限、命名空间复数化与分桶去重”集中在一个私有 Module；`include_related=true` 的 `/search` 响应中 `related` 块的内容、顺序与超时/错误降级保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；分桶键或去重语义变化会直接改变 API 响应中的 `related` 对象。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** co-occurring 行 `person:louis`，**When** 分组，**Then** 落在 `{"people": ["louis"]}`；`company:*` 落 `companies`，未知命名空间加尾 `s`，无命名空间落 `tags`。
2. **Given** 同一 namespace 内重复值，**When** 分组，**Then** 保留首次出现顺序且桶内去重。
3. **Given** 相关标签查询超时或报错，**When** `/search` 继续，**Then** `related` 为 `None` 并告警，正文搜索不受影响；`RELATED_TAGS_LIMIT=30` 与 `RELATED_TAGS_TIMEOUT_SECS=5` 逐字不变。

### Edge Cases

- 两个迁移块在原文件中不连续：332–342（两个常量及 doc）、347–379（两个函数及 doc）；块间 343–345 的 `SEARCH_RETRY_AFTER_SECS` 属于 admission 门，留在父级。
- 4 处可见性调整：`RELATED_TAGS_LIMIT`、`RELATED_TAGS_TIMEOUT_SECS` 改 `pub(super) const`，`related_namespace_key`、`group_related_tags` 改 `pub(super) fn`；子模块不引入 `use super::*`（只用 prelude 与全限定 `std::collections::HashMap`），避免 unused import 告警。
- 父级新增 `mod related_tags;` 与一条分组 `use`；handler 的超时包装、告警文案与 `include_related` 条件不改。
- 父 tests 模块原字节保留，经 `use super::*` 取得两个函数与常量。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 332–342、347–379 行（共 44 行）原文迁入新建私有 `routes/search/related_tags.rs`，含 doc 注释。
- **FR002**: 按 Edge Cases 完成 4 处 `pub(super)` 可见性调整与父级 `mod related_tags;` + 分组 `use` 接线。
- **FR003**: 父级 handler 的超时包装、`RELATED_TAGS_LIMIT` 参数、告警文案与 `include_related && !tags.is_empty()` 条件不改；`SEARCH_RETRY_AFTER_SECS`、`is_screenpipe_app`、渲染、缓存、权限与 middleware 留在父级。
- **FR004**: 命名空间映射、分桶键、桶内去重与顺序逐字保留；不新增抽象、依赖、trait 或 wrapper。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod related_tags;` 与接线并把两个块按原顺序合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2307 行、子 49 行、迁移块 44 行、4 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：`test_related_namespace_key_pluralizes`、`test_group_related_tags_buckets_by_namespace`、`test_group_related_tags_dedupes_within_bucket` 直接覆盖迁移函数；`unrestricted_search_preserves_range_and_related_tags` 覆盖 handler 路径回归。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
