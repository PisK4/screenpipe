# Feature Specification: 搜索渲染簇职责归位

**Feature Branch**: `feature/refactor-109-search-render`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第八个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的命中时间戳、隐私摘要、本应用过滤、响应渲染、缓存响应与空结果响应原文迁入私有 `routes/search/render.rs`

## User Scenarios & Testing

### User Story 1 - 既有搜索响应渲染与缓存命中兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到渲染簇的接线，而“命中时间戳、隐私摘要、screenpipe 自身应用过滤、JSON/CSV/TSV 渲染、缓存命中响应与空结果响应”集中在一个私有 Module；`/search` 的默认 JSON 直通、列式渲染、缓存正文与空结果形状保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；渲染分支、缓存正文或空结果分页变化会直接改变客户端看到的响应。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 请求默认 `json` 且无 `fields`，**When** 渲染搜索结果，**Then** 返回与迁移前完全相同的类型化响应体（含可选 `cloud` 字段）。
2. **Given** 请求 `format=csv|tsv` 或 `fields=` 选择器，**When** 渲染搜索结果，**Then** 经列式渲染器输出，分页值来源不变。
3. **Given** 搜索命中缓存，**When** 渲染，**Then** 原样返回缓存 `json_body` 且 `Content-Type` 为 `application/json`；缓存不可用时返回 500。
4. **Given** 时间范围被裁剪为空，**When** 返回空结果，**Then** `privacy`、空 `data` 与请求的 `limit`/`offset` 分页形状不变。

### Edge Cases

- 五块不连续：A 308–319（`captured_at` 及尾空行，12 行）、B 342–348（`search_privacy` 及尾空行，7 行）、C 349–358（`is_screenpipe_app` 及 doc，10 行）、D 359–386（`render_search` 及 doc、`render_cached_search`，28 行）、E 387–408（`empty_search_response`，22 行）；共 79 行（含接缝空行）。块间 320–341 的 `SearchResponse`、`SearchPrivacy` 是公开响应类型，留在父级。
- 4 处可见性调整：`captured_at`、`render_search`、`render_cached_search`、`empty_search_response` 改 `pub(super) fn`。
- `search_privacy` 保持 `pub(crate) fn`，父级 `pub(crate) use` 复导出；`is_screenpipe_app` 保持 `pub fn`，父级 `pub use` 复导出；外部路径 `crate::routes::search::{search_privacy, is_screenpipe_app}` 不变。
- 子模块经 `use super::*` 取得父级 use 绑定与私有类型：`ContentItem`/`PaginationInfo`、`OutputFormat`、`Response`/`Body`、`JsonResponse`、`header`/`StatusCode`、`is_passthrough`/`render_list`/`rows_from`、`SearchCacheEntry`、`SearchQuery`/`SearchResponse`/`SearchPrivacy`、`json!`；均为块内实际使用，无 unused import。
- 路径改写：`captured_at` 内 `super::starred::stamp` 改为 `super::super::starred::stamp`（仅一处；用 count 断言，避免 `super::starred::stamp` 作为子串误判）。
- 父级新增 `mod render;`、三分组 `use`/复导出与一个空行；handler、缓存、权限、历史访问、admission、middleware 与 tests 的调用点零改动。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 308–319、342–348、349–358、359–386、387–408 行（共 79 行，含接缝空行）原文迁入新建私有 `routes/search/render.rs`，含 doc 注释。
- **FR002**: 按 Edge Cases 完成 4 处 `pub(super)` 调整、两处复导出接线与一处 `super::super::starred` 路径改写。
- **FR003**: 默认 JSON 直通、列式渲染、缓存正文/`Content-Type`/500 回退、空结果 `privacy`/分页逐字保留；`SearchResponse`/`SearchPrivacy`、两个 handler、缓存、权限、历史访问、admission、middleware 与 tests 留在父级。
- **FR004**: 不新增抽象、依赖、trait 或 wrapper；渲染逻辑保持原有分支与调用。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销接线并把五块按原顺序合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2134 行、子 84 行、迁移块 79 行、4 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：`test_is_screenpipe_app_case_insensitive` 直接覆盖迁移的过滤函数，其余测试覆盖权限、缓存、内容投影、历史访问、相关标签与空结果，作为同二进制回归基线。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
