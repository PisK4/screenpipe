# Feature Specification: 搜索缓存编码与键职责归位

**Feature Branch**: `feature/refactor-104-search-cache`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第三个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `SearchCacheEntry`、两个缓存上限常量、`build_search_cache_entry` 与 `compute_search_cache_key` 原文迁入私有 `routes/search/cache.rs`

## User Scenarios & Testing

### User Story 1 - 既有搜索缓存行为与 crate 内路径兼容（Priority: P1）

维护者需要在 `routes/search.rs` 入口附近只看到缓存 Module 的接线，而“什么响应可缓存、缓存键包含哪些查询参数、单条上限”集中在一个私有 Module；`/search` 与 `keyword_search_handler` 的命中/未命中行为、`crate::server::SearchCacheEntry` 路径与 `weight()` 调用保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；缓存键漏参数会返回错误结果集，上限失守会放大内存占用。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 两个仅 `include_related` 或 `on_screen` 不同的查询，**When** 计算缓存键，**Then** 结果不同，与迁移前一致。
2. **Given** 超过 200 条结果或序列化后超过 2 MiB 的响应，**When** 调用 `build_search_cache_entry`，**Then** 返回 `None`；可缓存响应返回带 `privacy_epoch` 与 `json_body` 的条目。
3. **Given** `crate::server` 的 `SearchCache = MokaCache<u64, Arc<SearchCacheEntry>>` 与 `.weigher(|_, value| value.weight())`，**When** 编译并运行缓存路径，**Then** `crate::routes::search::SearchCacheEntry` 路径、`weight()` 可见性与行为不变。

### Edge Cases

- 两个迁移块在原文件中不连续：375–404（`SearchCacheEntry`、两个常量、`weight`、`build_search_cache_entry`）、416–456（`compute_search_cache_key`）；块间 406–414 的 `is_screenpipe_app` 留在父级。
- 5 处可见性调整：`privacy_epoch`、`json_body` 两个字段与 `SEARCH_CACHE_MAX_ITEMS`、`SEARCH_CACHE_MAX_RESPONSE_BYTES` 两个常量改 `pub(super)`，`build_search_cache_entry` 改 `pub(super) fn`；`SearchCacheEntry` 保持 `pub` 并由父级 `pub use cache::SearchCacheEntry;` 保持 crate 内路径；`weight()` 保持 `pub`；`compute_search_cache_key` 保持 `pub(crate)`。
- 两个常量只被 `build_search_cache_entry` 与父 tests 使用，父级以 `#[cfg(test)] use cache::{SEARCH_CACHE_MAX_ITEMS, SEARCH_CACHE_MAX_RESPONSE_BYTES};` 接线；父 handler 通过父子模块可见性直接使用字段与函数。
- 父 tests 模块原字节保留，经 `use super::*` 取得缓存符号与两个常量。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 375–404、416–456 行（共 71 行）原文迁入新建私有 `routes/search/cache.rs`，含 doc 注释。
- **FR002**: 按 Edge Cases 所述完成 5 处可见性调整与父级 `pub use cache::SearchCacheEntry;` 复导出；crate 内 `crate::routes::search::SearchCacheEntry` 与 `weight()` 的 `pub` 可见性不变。
- **FR003**: 父级只新增 `mod cache;`、函数私有 `use`、`#[cfg(test)]` 常量 `use` 与 `pub use` 复导出；handler、`render_cached_search`、`is_screenpipe_app`、相关标签、middleware、`server.rs` 与路由注册不改。
- **FR004**: 缓存键的输入字段与顺序、`DefaultHasher` 用法、200 条 / 2 MiB 上限与 `weight()` 饱和转换逐字保留；不新增抽象、依赖、trait 或 wrapper。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod cache;` 与接线并把两个块按原顺序合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2347 行、子 78 行、迁移块 71 行、5 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：4 项 `test_search_cache_key_*` 直接覆盖键计算，`test_search_response_cache_guard_rejects_large_payloads` 直接覆盖上限；其余测试覆盖权限、内容投影、相关标签与 render 回归。
- `server.rs` 对 `SearchCacheEntry` 与 `weight()` 的使用由编译与固定文件哈希证明不变；不为验证启动 App/engine。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
