# Feature Specification: 搜索历史访问策略应用职责归位

**Feature Branch**: `feature/refactor-106-search-history-access`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第五个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `apply_search_history_access` 与 `apply_search_query_history_access` 原文迁入私有 `routes/search/history.rs`

## User Scenarios & Testing

### User Story 1 - 既有历史访问裁剪与 related 抑制行为兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到历史访问 Module 的接线，而“把账户历史策略应用到搜索时间范围、判定整段范围是否已不可见、受限时抑制 related 扩展”集中在一个私有 Module；`/search` 与关键词端点的范围裁剪、空响应短路与 `include_related` 抑制保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；裁剪边界或短路判定变化会直接改变用户能看到的搜索范围，属于隐私语义。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** restricted 策略且查询缺 `start_time`，**When** 应用策略，**Then** `start_time` 被 clamp 到 cutoff；范围完全早于 cutoff 时返回 `true`，handler 直接返回空结果而不触 DB。
2. **Given** 查询起点晚于 cutoff，**When** 应用策略，**Then** 起点保留；整段完全旧的范围被标记为空。
3. **Given** restricted 策略，**When** 应用查询级策略，**Then** `include_related` 强制为 `false`（`related_tags` 无时间边界形式，避免泄露旧标签关联）；unrestricted 策略保留 `include_related` 原值。

### Edge Cases

- 迁移块在单测 `try_acquire_search_permit` 之后、`empty_search_response` 之前，424–455（32 行）连续，两个函数之间仅一空行；含块尾空行共 33 行。
- 2 处可见性调整：两个函数改 `pub(super) fn`。
- 子模块经 `use super::*` 取得父级私有 `use` 绑定与定义：`HistoryAccessPolicy`（父 40 行）、`SearchQuery`（父 115 行 `pub(crate) struct`）、`DateTime`/`Utc`（父 19 行）。照搬父 glob 不产生 unused import，因为四者都被函数签名使用。
- 父级新增 `mod history;` 与 `use history::{apply_search_history_access, apply_search_query_history_access};`；两个 handler 与 tests 的调用点不改。
- 父 tests 模块原字节保留，经 `use super::*` 取得两个函数。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 424–455 行（32 行）原文迁入新建私有 `routes/search/history.rs`，含 doc 注释与行内隐私理由注释。
- **FR002**: 按 Edge Cases 完成 2 处 `pub(super)` 可见性调整与父级 `mod history;` + 分组 `use` 接线。
- **FR003**: 两个 handler 的调用点、`empty_search_response`、`classified_search_database_response`、`try_acquire_search_permit`、渲染、缓存、权限与 middleware 留在父级且不改。
- **FR004**: clamp 语义（`start.max(cutoff)`）、`wholly_before_cutoff` 判定、`policy.cutoff(now)` 与 `policy.is_restricted()` 条件逐字保留；不新增抽象、依赖、trait 或 wrapper。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod history;` 与接线并把块合回原位置可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2277 行、子 38 行、迁移块 32 行（含尾空行 33）、2 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：`restricted_search_clamps_missing_and_old_starts`、`restricted_search_preserves_recent_start_and_marks_wholly_old_ranges_empty`、`restricted_search_suppresses_all_time_related_tag_expansion` 直接覆盖两个迁移函数；`unrestricted_search_preserves_range_and_related_tags` 覆盖 unrestricted 路径。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
