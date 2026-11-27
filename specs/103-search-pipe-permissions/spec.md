# Feature Specification: 搜索路由 Pipe 权限边界职责归位

**Feature Branch**: `feature/refactor-103-search-pipe-permissions`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R11 第二个局部切片：将 `crates/screenpipe-engine/src/routes/search.rs` 的 `OptionalPipePerms` 提取器与 `validate_pipe_search_permissions`/`pipe_can_access_content_item` 原文迁入私有 `routes/search/permissions.rs`

## User Scenarios & Testing

### User Story 1 - 既有 Pipe 权限行为与调用路径兼容（Priority: P1）

维护者需要在 `routes/search.rs` 顶部与中段只看到查询类型、缓存/相关标签与响应渲染，而 Pipe 权限边界集中在一个私有 Module；所有 `/search`、`/workflows`、`/starred`、Agent chats 等使用 `OptionalPipePerms` 的端点与权限拒绝行为保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；权限边界一旦出现调用方可见变化，属于安全问题。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，29 项测试全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 带 `PipePermissions` 的请求，**When** `/search` 校验 `content_type`、`app_name`、`window_name` 与 `include_related`，**Then** 允许/拒绝结果与错误文案逐字不变。
2. **Given** 检索结果包含 OCR/Audio/UI/Input/Memory/Parsed，**When** 逐项过滤，**Then** 内容类型、应用/窗口与时间窗判定逐字不变。
3. **Given** `agent_chats`、`starred`、`workflows`、`workflow_*` 等兄弟模块，**When** 通过 `routes::search::OptionalPipePerms` 或 `super::search::OptionalPipePerms` 构造/解构，**Then** crate 内路径与 tuple 字段可见性不变。

### Edge Cases

- 两个迁移块在原文件中不连续：18–46（`OptionalPipePerms` 与其 `FromRequestParts`、`OaParameter` impl）、254–355（`validate_pipe_search_permissions` 与 `pipe_can_access_content_item`）；块间保留 `SearchContentType`、`SearchQuery`、`PaginationQuery` 与 `deserialize_number_from_string`。
- 2 处可见性调整：两个权限函数改 `pub(super)`，供父级 handler 与 tests 调用；`OptionalPipePerms` 保持 `pub(crate)`，父级以 `pub(crate) use` 精确保持 crate 内路径与可见性。
- 父级 import 调整：axum 去掉仅被提取器使用的 `FromRequestParts`/`Parts`；`PipePermissions` 改为 `#[cfg(test)]` 导入（仅测试 helper 使用）；子模块直接导入 `FromRequestParts`、`Parts` 与 `PipePermissions`。
- 父 tests 模块原字节保留，经 `use super::*` 取得两个 `pub(super)` 权限函数与 `PipePermissions`。

## Requirements

### Functional Requirements

- **FR001**: 将 `routes/search.rs` 的 18–46、254–355 行（共 131 行）原文迁入新建私有 `routes/search/permissions.rs`，含 doc 注释。
- **FR002**: `validate_pipe_search_permissions` 与 `pipe_can_access_content_item` 改 `pub(super)`；`OptionalPipePerms` 保持 `pub(crate)`，父级以 `pub(crate) use permissions::OptionalPipePerms;` 保持 crate 内路径。
- **FR003**: 父级只新增 `mod permissions;`、两个函数私有 `use` 与 `pub(crate) use` 复导出；axum import 去掉 `FromRequestParts`/`Parts`，`PipePermissions` 改为 `#[cfg(test)]`；handler、缓存、相关标签、`is_screenpipe_app`、`compute_search_cache_key`、`render_search`、middleware 与路由注册不改。
- **FR004**: 权限判定顺序、错误文案、内容类型映射、应用/窗口/时间窗检查与本地时区换算逐字保留；不新增抽象、依赖、trait 或 wrapper。
- **FR005**: 迁移前后 `routes::search::tests` 29 项声明、全名与结果一致；测试模块原字节保留。
- **FR006**: 撤销 `mod permissions;` 与接线并把两个块按原顺序合回可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 2414 行、子 142 行、迁移块 131 行、2 处可见性调整与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 29 项声明均 29 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `routes/search/` 现有目录。
- 以 engine lib 的 `routes::search::tests` 作为回归基线：`pipe_search_rejects_broad_and_denied_content_types` 与 `pipe_search_rejects_denied_app_filters_and_rows` 直接覆盖权限校验；其余测试覆盖 handler 与缓存回归。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R11 完整候选或 039。
