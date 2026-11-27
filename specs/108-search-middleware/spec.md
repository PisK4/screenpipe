# Feature Specification: 搜索读快照 middleware 职责归位

**Feature Branch**: `feature/refactor-108-search-middleware`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第七个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `storage_snapshot_middleware` 原文迁入私有 `routes/search/middleware.rs`

## User Scenarios & Testing

### User Story 1 - 既有读快照中间件行为兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到 middleware Module 的接线，而“哪些读路径需要共享同一 DB 读快照、非读请求直接放行、快照建立失败返回 503”集中在一个私有 Module；server 注册的中间件路径与行为保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；路径匹配、放行条件或 `read_snapshot` 失败响应变化会直接改变搜索/元素/帧读取的一致性语义。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** GET `/search`、`/search/keyword`、`/elements` 或帧子路径（`/text`、`/ocr`、`/context`、`/metadata`、`/elements`），**When** 经过中间件，**Then** 在同一个 DB 读快照内执行 `next`。
2. **Given** POST `/raw_sql`，**When** 经过中间件，**Then** 同样在读快照内执行。
3. **Given** 非读请求，**When** 经过中间件，**Then** 不建立快照直接 `next.run`；快照建立失败返回 503 与 `{"error": ...}`。

### Edge Cases

- 单块位于文件末尾 2207–2234（28 行，含 doc），函数后无空行；迁移时连同前导空行（2206）一起删除，父文件以 tests 模块的 `}` 结束，避免 EOF 空行。
- 无可加性调整：函数保持 `pub(crate) async fn`；父级新增 `mod middleware;` 与 `pub(crate) use middleware::storage_snapshot_middleware;`，保持 `crate::routes::search::storage_snapshot_middleware` 路径供 `server.rs:1335` 使用。
- 子模块经 `use super::*` 取得 `AppState`、`Arc`、`StatusCode`；函数体保留原有全限定 `axum::...` 与 `IntoResponse` 局部 use。
- 父级 tests 模块、两个 handler、渲染簇、缓存、权限、历史访问与 admission 留在父级且不改。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 2207–2234 行（28 行）原文迁入新建私有 `routes/search/middleware.rs`，含 doc 注释。
- **FR002**: 函数保持 `pub(crate)`；父级新增 `mod middleware;` 与 `pub(crate) use middleware::storage_snapshot_middleware;` 保持 crate 内路径。
- **FR003**: 路径匹配集合、GET/POST 条件、非读放行与 `read_snapshot` 失败 503 逐字保留；`server.rs` 零改动。
- **FR004**: 不新增抽象、依赖、trait 或 wrapper；不改变中间件注册顺序或路由。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod middleware;` 与复导出并把块合回文件末尾可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2208 行、子 34 行、迁移块 28 行、零可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化；`server.rs` 哈希不变。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 中间件无专属单测；以 engine lib 的 `routes::search::tests` 29 项作为同二进制回归基线，并由固定文件哈希证明 `server.rs` 注册点未变。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
