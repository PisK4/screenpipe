# Feature Specification: 搜索 admission 与降级响应职责归位

**Feature Branch**: `feature/refactor-107-search-admission`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第六个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 admission 重试常量、两个降级响应构造器、数据库错误分类与许可尝试原文迁入私有 `routes/search/admission.rs`

## User Scenarios & Testing

### User Story 1 - 既有 admission 拒绝与数据库降级响应兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到 admission Module 的接线，而“重试延迟、503/408 响应形状、PoolTimedOut 与 SQLite interrupt 的分类、非阻塞许可尝试”集中在一个私有 Module；搜索繁忙与超时时的 HTTP 状态、`Retry-After` 头与 JSON 正文保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；重试头、错误文案或分类分支变化会直接改变客户端看到的降级响应。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 路由级搜索许可已耗尽，**When** 进程再次进入 `/search`，**Then** 返回 503，带 `Retry-After: 1` 与 `retry_after_ms: 1000`，正文文案不变。
2. **Given** 数据库返回 `PoolTimedOut`，**When** 分类错误，**Then** 映射为上述 503；SQLite interrupt 映射为 408 超时响应；其他错误保持内部失败。
3. **Given** 许可可用，**When** 尝试获取，**Then** 立即取得 permit；不可用时返回 `None` 而不阻塞。

### Edge Cases

- 三块不连续：340–343（`SEARCH_RETRY_AFTER_SECS` 及 doc，3 行内容）、382–409（`search_overloaded_response`、`search_timeout_response`，26 行内容）、410–426（`classified_search_database_response` 及 doc、`try_acquire_search_permit`，16 行内容）；块间 344–381 的 `is_screenpipe_app`、`render_search`、`render_cached_search` 属于渲染簇，留在父级。
- 5 处可见性调整：`SEARCH_RETRY_AFTER_SECS` 改 `pub(super) const`，四个函数改 `pub(super) fn`。
- 子模块经 `use super::*` 取得父级 use 绑定：`Response`/`Body`/`StatusCode`/`header`、`json!`、`Arc`/`Semaphore`/`OwnedSemaphorePermit`、`sqlx`、`screenpipe_db`；均为块内实际使用，无 unused import。
- 父级新增 `mod admission;` 与五名字分组 `use`；两个 handler 的五处调用点与 tests 六处调用点不改。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 340–343、382–409、410–426 行（共 49 行，含接缝空行）原文迁入新建私有 `routes/search/admission.rs`，含 doc 注释。
- **FR002**: 按 Edge Cases 完成 5 处 `pub(super)` 可见性调整与父级 `mod admission;` + 分组 `use` 接线。
- **FR003**: 503/408 的 status、`Retry-After`、JSON 文案与 `PoolTimedOut`/`is_sqlite_interrupt`/其他错误的三分支逐字保留；`is_screenpipe_app`、渲染、缓存、权限、历史访问、两个 handler、middleware 与 tests 留在父级。
- **FR004**: 不新增抽象、依赖、trait 或 wrapper；`try_acquire_search_permit` 仍为 `try_acquire_owned().ok()`。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod admission;` 与接线并把三块按原顺序合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2234 行、子 54 行、迁移块 49 行、5 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：`search_admission_fails_fast_with_retry_after` 覆盖许可尝试与 503 响应，`database_failures_map_to_retryable_http_semantics` 覆盖错误分类；其余测试作为同二进制回归基线。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
