# Feature Specification: 搜索关键词端点 handler 职责归位

**Feature Branch**: `feature/refactor-110-search-keyword-handler`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第九个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `keyword_search_handler` 原文迁入私有 `routes/search/keyword.rs`

## User Scenarios & Testing

### User Story 1 - 既有 `/search/keyword` 分组与平铺结果兼容（Priority: P1）

维护者需要在 `routes/search.rs` 中只看到关键词端点的接线，而“历史访问裁剪、分组/平铺分支、自身应用过滤与错误响应”集中在一个私有 Module；`GET /search/keyword` 的返回形状与错误语义保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；分组字段、平铺字段、过滤顺序或错误正文变化会直接改变客户端看到的结果。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** `group=false`，**When** 调用 `/search/keyword`，**Then** 经 `search_with_text_positions` 返回平铺匹配，过滤掉 screenpipe 自身应用。
2. **Given** `group=true`，**When** 调用，**Then** 经 `search_grouped_matches` 返回分组，并对每组代表应用做同样的过滤。
3. **Given** 历史访问裁剪掉整个查询范围，**When** 调用，**Then** 直接返回空数组 `[]`，不触数据库。
4. **Given** 数据库返回错误，**When** 调用，**Then** 返回 500 与 `{"error": ...}` 正文。

### Edge Cases

- 单块 1012–1082（`#[oasgen]` + handler + 尾空行，71 行）：整段迁入新建私有 `routes/search/keyword.rs`。
- 零可见性调整：函数保持 `pub(crate) async fn`；父级新增 `mod keyword;` 与 `pub(crate) use keyword::keyword_search_handler;`，`server.rs:64/817` 的导入与注册路径不变。
- 子模块经 `use super::*` 取得 `KeywordSearchRequest`、`Query`/`State`/`Arc`/`AppState`、`JsonResponse`/`Value`/`StatusCode`/`json!`/`Utc`、`apply_search_history_access` 与 `is_screenpipe_app`；均为块内实际使用，无 unused import。
- `KeywordSearchRequest`、`from_comma_separated_string`、`KeywordSearchRequest` 的 serde 属性与 `search` handler、`SearchQuery`、`SearchContentType`、`KeywordSearchRequest` 等类型留在父级；`from_comma_separated_string` 等辅助位置不变。
- 父级新增 3 行接线（`mod keyword;`、`pub(crate) use` 与空行）；handler 内部 `query.*` 字段访问、分组/平铺分支与过滤顺序逐字保留。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 1012–1082 行（71 行，含尾空行）原文迁入新建私有 `routes/search/keyword.rs`，含 `#[oasgen]` 属性。
- **FR002**: 父级新增 `mod keyword;` 与 `pub(crate) use keyword::keyword_search_handler;`；函数保持 `pub(crate) async fn`，零可见性调整。
- **FR003**: 历史访问裁剪后的空数组短路、`search_grouped_matches` 分组分支、`search_with_text_positions` 平铺分支、`is_screenpipe_app` 过滤与 500 错误正文逐字保留；`KeywordSearchRequest`、请求辅助与 `search` handler 留在父级。
- **FR004**: 不新增抽象、依赖、trait 或 wrapper；handler 保持原有调用与错误映射。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销接线并把块合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2066 行、子 76 行、迁移块 71 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移（含 `server.rs`）、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线；`keyword_search_handler` 无专属单测，`server.rs` 导入与路由注册由固定哈希证明未变。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
