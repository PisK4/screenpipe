# Feature Specification: 搜索主 handler 职责归位

**Feature Branch**: `feature/refactor-111-search-handler`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第十个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `search` handler 原文迁入私有 `routes/search/handler.rs`

## User Scenarios & Testing

### User Story 1 - 既有 `GET /search` 响应形状与错误语义兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到搜索主 handler 的接线，而“请求解析、缓存键与命中、历史访问裁剪、权限过滤、分页/渲染与错误映射”集中在一个私有 Module；`GET /search` 的返回形状、状态码与侧路径保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；handler 的请求解析顺序、缓存命中/写回、过滤与渲染路径或错误正文任一变化都会直接改变客户端看到的结果。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 一次常规搜索请求，**When** 调用 `/search`，**Then** handler 按既有顺序解析参数、查缓存、查数据库、过滤并渲染响应。
2. **Given** 缓存命中，**When** 调用，**Then** 直接返回缓存响应，不重复查询数据库。
3. **Given** 历史访问策略裁剪掉查询范围，**When** 调用，**Then** 走既有空响应路径并保留隐私摘要。
4. **Given** 数据库或渲染失败，**When** 调用，**Then** 返回既有状态码与 `{"error": ...}` 正文。

### Edge Cases

- 单块 338–1014（`// Update the search function`、`#[oasgen]`、`search` handler 与尾空行，677 行）：整段迁入新建私有 `routes/search/handler.rs`。
- 零可见性调整：函数保持 `pub(crate) async fn`；父级新增 `mod handler;` 与 `pub(crate) use handler::search;`，`server.rs` 的导入与注册路径不变。
- 块内两处 `&super::starred::stamp(` 随块下移一层，改写为 `&super::super::starred::stamp(`；`crate::privacy_filter::global()` 为绝对路径，保持原样。
- 块内局部 `enum SearchPage` 与 `enum Field` 随块迁移，不提升可见性。
- 子模块经 `use super::*` 取得父级类型、私有 `use` 绑定与 `pub(super)` 辅助；均为块内实际使用。
- `SearchQuery`/`PaginationQuery`/`SearchContentType`、请求反序列化辅助、`keyword_search_handler`、缓存/权限/历史访问/admission/middleware/render 与 tests 留在父级。
- 父级新增 3 行接线（`mod handler;`、`pub(crate) use` 与空行）；handler 内部请求解析、缓存、过滤、渲染与错误映射逐字保留。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 338–1014 行（677 行，含尾空行）原文迁入新建私有 `routes/search/handler.rs`，含注释、`#[oasgen]` 与局部 enum。
- **FR002**: 父级新增 `mod handler;` 与 `pub(crate) use handler::search;`；函数保持 `pub(crate) async fn`，零可见性调整。
- **FR003**: 块内两处 `&super::starred::stamp(` 改为 `&super::super::starred::stamp(`；`crate::privacy_filter::global()` 与其余路径、请求解析、缓存与渲染调用逐字保留。
- **FR004**: 不新增抽象、依赖、trait 或 wrapper；局部 `enum SearchPage`/`enum Field` 保持私有并随块迁移。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销接线并把块合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 1392 行、子 682 行、迁移块 677 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移（含 `server.rs`）、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线；handler 无专属单测，`server.rs` 导入与路由注册由固定哈希证明未变。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
