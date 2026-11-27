# Feature Specification: 搜索查询参数类型簇职责归位

**Feature Branch**: `feature/refactor-112-search-query-types`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第十一个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的查询参数类型与反序列化辅助（`SearchContentType`、`SearchQuery`、`PaginationQuery`、`KeywordSearchRequest` 与逗号分隔/默认值辅助）原文迁入私有 `routes/search/query.rs`

## User Scenarios & Testing

### User Story 1 - 既有 `GET /search` 与 `GET /search/keyword` 查询参数语义兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到查询类型的接线，而“查询参数结构、内容类型映射、逗号分隔/布尔/数字反序列化与默认值”集中在一个私有 Module；两个端点的参数解析、默认值、别名与错误文案保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；字段可见性、serde 属性路径、默认值或别名任一变化都会改变参数解析结果或让其他模块无法读取查询。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 一个带 `content_type`、分页、时间与逗号分隔参数的 `/search` 请求，**When** 解析，**Then** `SearchContentType`/`SearchQuery`/`PaginationQuery` 的字段、默认值与别名保持原样。
2. **Given** 一个 `/search/keyword` 请求，**When** 解析，**Then** `KeywordSearchRequest` 的字段、默认值与 `group` 语义保持原样。
3. **Given** `?flag=1`、`?flag=` 或 `?tags=a,b`，**When** 解析，**Then** 布尔/逗号分隔辅助返回与原实现相同的结果。
4. **Given** `speakers.rs` 使用 `default_speaker_ids`/`from_comma_separated_array`，**When** 编译，**Then** `crate::routes::search::` 路径保持可解析。

### Edge Cases

- 三段迁移：A 95–136（`SearchContentType` 与 impl，42 行）、B 137–308（`SearchQuery`/`PaginationQuery` 与布尔/数字反序列化，172 行）、C 341–428（逗号分隔辅助、`KeywordSearchRequest` 与默认值，88 行），共 302 行。
- 可见性调整：`SearchContentType` 的 `database_type`/`permission_name`、`SearchQuery` 30 个字段、`PaginationQuery` 2 个字段、`KeywordSearchRequest` 9 个字段、`deserialize_flexible_bool`/`_option`/`parse_flexible_bool` 改为 `pub(super)`；其余类型保持 `pub(crate)`/`pub`。
- 路径改写：A/B/C 内共 4 处 `"super::time::deserialize_flexible_datetime_option"` 改为 `"super::super::time::..."`。
- 父级新增 `mod query;`、私有 `use query::parse_flexible_bool;` 与多行 `pub(crate) use query::{...}`，保持 `crate::routes::search::` 路径与 tests 可见性。
- `StarredSearchHit`/`SearchResponse`/`SearchPrivacy`、`search`/`keyword_search_handler`、缓存/权限/历史访问/admission/middleware/render 与 tests 留在父级。
- 父文件 diff 净 +8 行（3 行接线替换为 11 行）；1392 → 1098 行；子 307 行。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 A 95–136、B 137–308、C 341–428 三段（共 302 行，含接缝空行）原文迁入新建私有 `routes/search/query.rs`。
- **FR002**: 按上表调整字段与辅助函数可见性为 `pub(super)`；类型本身保持原可见性，父级 `pub(crate) use` 复导出保持路径。
- **FR003**: 4 处 `"super::time::deserialize_flexible_datetime_option"` 改为 `"super::super::time::..."`；serde 属性、默认值与别名逐字保留。
- **FR004**: 不新增抽象、依赖、trait 或 wrapper；不改变任何参数解析顺序或默认值。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销接线并把三段合回可逐字节还原基线；可见性/路径逆变换可逐字节还原。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 1098 行、子 307 行、三段 42/172/88 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移（含 `speakers.rs`）、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线；`speakers.rs` 对两个辅助函数的路径依赖由固定哈希与编译期解析证明。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
