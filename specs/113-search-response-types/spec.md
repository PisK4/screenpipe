# Feature Specification: 搜索响应类型簇职责归位

**Feature Branch**: `feature/refactor-113-search-response-types`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第十二个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的响应类型三件套（`StarredSearchHit`、`SearchResponse`、`SearchPrivacy`）原文迁入已有 `routes/search/render.rs`

## User Scenarios & Testing

### User Story 1 - `GET /search` 响应合同与对外复导出保持不变（Priority: P1）

维护者需要在 `routes/search.rs` 中不再看到响应结构声明，而“搜索响应形状与隐私摘要”与渲染函数同处一个私有 Module；`server.rs` 对 `SearchResponse` 的复导出、engine 集成测试的导入、`activity_summary.rs`/`activity_ledger.rs` 对 `SearchPrivacy` 的使用路径全部保持可解析，serde/`OaSchema` 输出逐字节不变。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；字段顺序、serde 属性或类型可见性任一变化都会改变对外 JSON 合同或让其他模块无法构造/读取响应。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 一个成功的 `/search` 响应，**When** 序列化，**Then** `SearchResponse` 的字段名、顺序、类型（含 `StarredSearchHit`、`PaginationInfo`、`related`）与迁移前完全一致。
2. **Given** 一个带隐私摘要的响应，**When** 构造 `SearchPrivacy`，**Then** `completeness`/`status_url` 字段与派生宏保持不变。
3. **Given** `server.rs` 复导出 `SearchResponse`、`endpoint_test.rs` 导入 `SearchResponse`、两个 activity 路由使用 `SearchPrivacy`，**When** 编译，**Then** 原路径 `crate::routes::search::` 保持可解析。
4. **Given** `render.rs` 现有渲染函数，**When** 追加响应类型，**Then** 原 84 行字节不变、原有 `use super::*` 语义不变。

### Edge Cases

- 单块迁移：103–134（32 行），含 `StarredSearchHit`、`SearchResponse`、`SearchPrivacy` 三个类型定义与尾空行；135 起为 `#[cfg(test)] mod tests`，保持原位。
- 零可见性调整：三个类型均为 `pub`、所有字段 `pub`，追加到 `render.rs` 后由父级 `pub use` 复导出保持原路径。
- 父级只新增一行 `pub use render::{SearchPrivacy, SearchResponse, StarredSearchHit};`（置于 `pub use render::is_screenpipe_app;` 之后），1098 → 1067 行（−32 +1）。
- 子模块 `render.rs` 由 84 行变为 116 行（84 + 空行 + 31 行）。
- 块内无 `super::`/`crate::` 路径引用，无可见性调整、无路径改写。
- 缓存/权限/历史访问/admission/middleware/两个 handler/查询类型与 tests 留在父级。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 103–134（32 行，三个响应类型与尾空行）原文迁入已有私有 `routes/search/render.rs` 末尾。
- **FR002**: 父级只新增 `pub use render::{SearchPrivacy, SearchResponse, StarredSearchHit};` 一行复导出，保持 `crate::routes::search::` 路径；不新增其他接线。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变字段名、顺序、类型、serde 属性或派生宏。
- **FR004**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；`render.rs` 原 84 行前缀逐字节不变、追加段可逐字节还原。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 1067 行、子 116 行、块 32 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移（含 `server.rs`、`endpoint_test.rs`、两个 activity 路由）、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件 `routes/search/render.rs` 已存在且已跟踪，本片只追加，不新建文件。
- 以 engine lib 的 `routes::search::tests` 作为回归基线；`server.rs`/`endpoint_test.rs`/activity 路由的路径依赖由固定哈希与编译期解析证明。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
