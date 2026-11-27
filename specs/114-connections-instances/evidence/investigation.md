# R10 连接命名实例路由局部调查

- **日期**：2026-11-27
- **基线**：`08a20825f`（本地 `Master-2`，R11 剩余复核后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5880 行。
- **候选**：R10。本片只处理 Multi-instance 路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 623–746 | 分区注释（623–625）、`list_instances`（626–707）、`connect_instance`（709–724）、`disconnect_instance_route`（727–745）与尾空行（746） | 命名实例 CRUD；`list_instances` 合并 OAuth 实例与 `ConnectionManager` 实例 |

共 124 行。块前 622 为空行；块后 747 起为 WhatsApp 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/instances.rs`（目录与文件均为新建），子模块以标准 header + `use super::*;` 开头，正文为迁移块（三个 handler 改 `pub(super) async fn`）。

父级在 `use screenpipe_connect::connections::browser::{...};` 之后新增：

```
mod instances;
use instances::{connect_instance, disconnect_instance_route, list_instances};
```

父级 `router` 中的注册行不变：

```
.route("/:id/instances", get(list_instances))
.route("/:id/instances/:instance",
    axum::routing::put(connect_instance).delete(disconnect_instance_route))
```

父文件 5880 → 5759 行；子 129 行。

## 可见性与路径

- 三个 handler 私有 → `pub(super) async fn`（父 router 调用）。
- `ConnectionsState`（父 `pub struct`）、`ConnectRequest`（父 `pub struct`）、`StatusCode`/`Json`/`Path`/`State`、`json!`/`Value`、`oauth_store` 别名与 `screenpipe_connect` crate 路径经 `use super::*` 或绝对路径可用；零路径改写。
- 块内无 `super::`/`crate::` 路径字符串。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 三个 handler 名字与注册路径 | 父级 `use instances::{...}` |
| `screenpipe_connect::connections::{all_integrations, safe_connection_config}` | `list_instances` 合并逻辑 | 绝对路径 |
| `screenpipe_connect::oauth`（别名 `oauth_store`） | OAuth 实例列表/令牌/连接状态 | 父级 use + `use super::*` |
| `ConnectionManager::{get_all_instances, find_def, connect_instance, disconnect_instance}` | 普通实例 CRUD | `state.cm` |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）：

- `connections_api::tests` 86 项（router 端到端、OAuth callback、代理、浏览器、日历、ICS、IMAP、WhatsApp 等）；
- `connections_api::calendar_error_response_tests` 6 项；
- `connections_api::gcal_merge_tests` 4 项；
- `connections_api::mcp_oauth_connector_tests` 3 项。

`connection_reads_deduplicate_hybrid_named_instances` 通过 `/teams/instances` 与 `/teams/instances/work` 直接覆盖本块；其余作为同二进制回归基线。

## 环境注意

99 项中有 8 项使用 wiremock/本地 ICS feed（loopback HTTP）。Seatbelt profile 需放行 `network-bind`/`network-inbound`（local tcp）与 `network-outbound`（`localhost:*`），仍禁全部外网；测试为合成内容，不接真实服务。

## 结构判断

- Multi-instance 路由是单一职责：把 OAuth 实例与连接管理器实例合并成安全响应，并转发命名实例 CRUD；与 generic connection CRUD、代理、浏览器、日历等分区无交叉。
- 迁入私有子模块提升 Locality：R10 后续可按分区继续拆出 WhatsApp/日历/OAuth callback/代理/浏览器等块。
- 不关闭 R10：剩余约 5700 行（含 tests）职责未调查。

## 风险与未运行

- 未运行真实 `GET/PUT/DELETE /connections/:id/instances` HTTP、真实连接管理器/OAuth 存储、App/native、多平台与性能；测试为合成内容。
- 本片只迁移 124 行，R10 顶层 implementation/acceptance/integration 不提升。
