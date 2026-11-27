# 089 调查：C115 MCP server 文件存储局部职责

日期：2026-11-27。基线 `329fdb54978e41feb52a324a84da59b25a58039b`。只做静态源码/caller 核对，未运行 Cargo 或测试。

## 当前形态

`crates/screenpipe-connect/src/mcp_servers.rs` 共 2006 行，blob `e3d016c75cf26ffab60ceacd5768f91fda18c039`。048 已把 HTTP 传输与 14 项测试迁入私有 `http.rs`（blob `f9e8252f16f34c76416d7cca847e56b6e1b27eef`）；087 已把 stdio 传输迁入私有 `stdio.rs`（blob `dc7b0d056292b0ffd61b8c46f5102737a7a0f8eb`）。父级保留文件层、`McpServerStore`、OAuth/SecretStore、配置校验、Pi-context 与 31 项测试。

文件层边界：

| 范围 | 内容 |
|---|---|
| 274–279 | `/// File schema` 注释、derive、`McpServersFile { servers }` |
| 281–283 | `store_path`：`mcp_servers.json` |
| 285–295 | `is_mcp_connection_configured`：解析连接 ID、启用/内置过滤 |
| 297–305 | `configured_mcp_connection_ids`：返回 `mcp:{id}` 集合 |
| 307–336 | `load_file`：缺失返回空、损坏隔离 `.json.broken-<ts>` 并 Err |
| 338–363 | `save_file`：pretty JSON、spawn_blocking、write→sync_all→rename |

本片迁 274–364（91 行，含尾空行）。

## Caller 与共享依赖

- `lib.rs:53` 调 `mcp_servers::is_mcp_connection_configured`，`:65` 调 `configured_mcp_connection_ids`；父级 `pub use store::{...}` 保持路径，`lib.rs` 零改动。其余 caller（engine `mcp_servers_api.rs`/`server.rs`、App `pi.rs`）只用 `McpServerStore`/`McpTransport`/`is_screenpipe_mcp_config`/`parse_mcp_connection_id`，不直接触及文件层。
- 父 `impl McpServerStore` 的 `list`、`get`、`upsert`、`delete`、`read_headers`/`write_headers`、`mark_oauth_connected` 等 8 处调用 `load_file`/`save_file`；`render_context_for_ids` 另调 `load_file`。父级私有 `use store::{...}` 保持解析。
- 父 tests 中 `legacy_screenpipe_mcp_is_not_exposed_to_in_app_agents` 构造 `McpServersFile` 并调 `save_file`、两个查询；`mcp_connection_configured_requires_existing_enabled_server` 调 `is_mcp_connection_configured`。测试不迁移；父级 `use` 使 `use super::*` 继续解析。
- 可见性：`McpServersFile` 及其 `servers` 字段必须 `pub(super)`（父 impl 读取、父 tests 构造），`load_file`/`save_file` 必须 `pub(super)`；`store_path` 保持私有。两个公开查询保持 `pub` 并由父 re-export。
- 父级 import 收缩：`tokio::fs as tfs` 仅文件层使用，删除；`std::collections::{HashMap, HashSet}` 收缩为 `HashMap`；`Path` 仍由 `render_context` 使用，`PathBuf` 仍由 `McpServerStore` 字段与 `temp_dir` 使用，保留。

## 测试与隔离

- `mcp_servers::` 共 31 项声明：父 `mcp_servers::tests::*` 17 项 + `mcp_servers::http::tests::*` 14 项，0 ignored。本片不移动测试，全名不变。
- 隔离沿用 087：stable 1.98、`--offline --locked`、既有 target、临时 HOME/TMPDIR/data、Seatbelt 禁全部网络并只放行 24 个预留 localhost 端口（HTTP 测试的 wiremock 需要）、真实 HOME 只读白名单、Keychains 拒绝。

## 风险与未验证

- 未运行编译或测试；可见性调整、import 收缩与 31 项名单需在 runner selfcheck/演练中实测。
- 未执行真实 `mcp_servers.json` 损坏/只读/磁盘满场景、真实 HTTP/stdio MCP、Windows/Linux、App native 或完整权限链。
- 文件层与 `McpServerStore` 方法仍同属 C115；本片不关闭 C115、048、087 或 039。