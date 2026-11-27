# R11 搜索路由 Pipe 权限边界局部调查

- **日期**：2026-11-27
- **基线**：`409bbe74e`（本地 `Master-2`，102 内容投影登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `e621b149734160094a9a5b173c073f37c2ea2396`，2542 行。
- **候选**：R11。本片只处理 “Pipe 权限边界” 职责组，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 18–46 | `OptionalPipePerms`、`FromRequestParts` impl、`OaParameter` impl | 从 request extensions 取 `Arc<PipePermissions>` 的 axum extractor；`pub(crate)`，被多个兄弟路由模块使用 |
| B | 254–355 | `validate_pipe_search_permissions`、`pipe_can_access_content_item` | 校验 `content_type`、`app_name`、`window_name`、`include_related`；按结果内容类型/应用/窗口/时间窗逐项过滤 |

两块共 131 行（含 doc）。父级保留 `SearchContentType`/`SearchQuery`/`PaginationQuery`、`deserialize_number_from_string`、`deserialize_flexible_bool*`、`parse_flexible_bool`、缓存/相关标签/render、两个 handler、middleware 与 tests。

## Interface 与 caller

| 符号 | 可见性 | 调用点 |
|---|---|---|
| `OptionalPipePerms` | `pub(crate)` | `agent_chats.rs:6/85`；`routes/activity_summary.rs:323`；`routes/starred.rs:4/73/160`；`routes/workflow_edits.rs:7/516/887/925/941/962`；`routes/workflow_pipeline.rs:7/85/343`；`routes/workflow_workspace.rs:5/44/69`；`routes/workflows.rs:6/158/195`；`routes/workflow_catalog.rs:7/28/49/68/90/275/611/757` |
| `validate_pipe_search_permissions` | 私有 | `routes/search.rs:741`；tests 1789/1795/1801/1817 |
| `pipe_can_access_content_item` | 私有 | `routes/search.rs:1170`；tests 1826/1833 |

`OptionalPipePerms` 的 crate 内路径必须保持 `crate::routes::search::OptionalPipePerms`，因此父级使用 `pub(crate) use permissions::OptionalPipePerms;`；两个函数改为 `pub(super)` 供父级 handler 与 tests 调用。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的是：`pipe_search_rejects_broad_and_denied_content_types`、`pipe_search_rejects_denied_app_filters_and_rows`。其余测试覆盖缓存、相关标签、admission、render、内容投影与历史访问，作为同二进制回归基线。兄弟路由模块对 `OptionalPipePerms` 的构造/解构由编译与固定文件哈希证明不变。

## 结构判断

- 两块是同一职责：Pipe 权限如何从请求进入、如何映射内容类型、如何在结果侧执行应用/窗口/时间窗过滤。删掉它们，extractor 与过滤规则会重新散落到多个路由模块，属于安全边界知识扩散。
- 与父级查询类型零共享私有状态：权限函数只读 `SearchQuery` 的四个字段并调用 `SearchContentType::permission_name`；这些类型留在父级，子模块作为后代可直接访问私有字段，无需字段可见性调整。
- 不把 `SearchQuery`/`PaginationQuery`/`SearchContentType` 一起迁出：那需要给约 30 个字段与两个方法加 `pub(super)`，改动面远大于本片收益，且查询反序列化与权限是两类职责。

## 风险与未运行

- 未运行真实 `/search` HTTP、engine 运行时、App/native、多平台、性能/负载；测试为合成内容。
- 兄弟路由模块只经编译与固定哈希证明路径不变，未运行其路由测试。
- R11 的 handler、缓存、关键词端点、相关标签与 middleware 其余职责未在本片调查；R11 顶层状态不提升。
