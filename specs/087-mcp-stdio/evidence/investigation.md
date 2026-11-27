# 087 调查：C115 stdio 传输局部职责

日期：2026-11-27。基线 `3b3a5eb43b5f97994201a25591a6fe59a5739ee2`。只做静态源码/caller 核对，未运行 Cargo 或测试。

## 当前形态

`crates/screenpipe-connect/src/mcp_servers.rs` 共 2370 行，blob `78a7a31be7d844fdc43ff442595bf3b64e5319ea`。048 已把 HTTP 传输与 14 项专属测试迁入私有 `mcp_servers/http.rs`；父级仍保留 stdio 子进程传输与 17 项测试。

stdio 簇连续边界：

| 范围 | 内容 |
|---|---|
| 1324–1333 | 传输段落注释（spawn-per-call、每 probe/call 新进程、由 per-server 锁串行） |
| 1335–1375 | `#[cfg(windows)] fn registry_path()` 文档与实现 |
| 1378–1389 | `struct StdioSession`（writer/reader/next_id/stderr_buf/_child/pid） |
| 1391–1563 | `impl StdioSession`：`spawn`/`send`/`notify` |
| 1566–1578 | `#[cfg(windows)] impl Drop`（`taskkill /F /T`） |
| 1581–1591 | `#[cfg(unix)] impl Drop`（`kill -9 -pid`） |
| 1593–1651 | `async fn probe_stdio_server` |
| 1653–1687 | `async fn call_stdio_tool` |

`1688` 为空行，`1689–1700` 是 `truncate`，`1702` 起为 Pi-context rendering。切分段取 1324–1688（含尾空行），`truncate` 与后续全部留父。

## Caller 与共享依赖

- 父生产调用：`probe_stdio_server` 在 1044、1074；`call_stdio_tool` 在 1101。迁出后由父级 `use stdio::{call_stdio_tool, probe_stdio_server};` 保持原名。
- `truncate` 仍被父级 stdio 错误摘要与 `http.rs` 使用：`http.rs:5` 为 `use super::{truncate, McpHeader, McpToolDescriptor};`，并在 272/277/300 调用。因此 `truncate` 不迁、不复制。
- 子模块通过 `use super::{truncate, McpToolDescriptor};` 使用父私有 item；`McpToolDescriptor` 是父级 `pub struct`，`truncate` 是父级私有 fn，子模块可访问祖先私有 item。
- 迁出后父级不再使用 `ProcessStdio`、`AsyncBufReadExt`、`AsyncWriteExt`、`BufReader`、`BufWriter`；`HashMap`、`HashSet`、`Arc`、`Mutex`、`Duration`、`json`、`tfs`、`Path/PathBuf` 仍由父级 store/OAuth/context 使用，保留。
- 子模块所需 import：`super::{truncate, McpToolDescriptor}`、`anyhow::{anyhow, Result}`、`serde_json::{json, Value}`、`collections::HashMap`、`process::Stdio as ProcessStdio`、`sync::Arc`、`time::Duration`、`tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader, BufWriter}`、`tokio::sync::Mutex`。

## 测试与可见性

- 父 `mcp_servers::tests` 17 项，`mcp_servers::http::tests` 14 项，共 31 项；本片不移动测试，迁移前后全名与断言均不变。父 `tests::mock_server` 为 `pub(super)`，仅供 http 测试通过 `super::super::tests::mock_server` 使用。
- 本片仅把 `probe_stdio_server` 与 `call_stdio_tool` 改为 `pub(super)`；`StdioSession`、方法、两个 Drop、`registry_path` 保持子模块私有。无新增 `pub(crate)`/顶层 `pub`。
- 测试端口走 `SCREENPIPE_MCP_TEST_PORTS` 的预留 loopback 端口；缺变量/不足/无效时 panic fail-closed。

## 风险与未验证

- 未运行编译或测试；import 收缩、父子可见性和 31 项名单需在 runner selfcheck/演练中实测。
- 未启动真实 stdio 子进程，未验证 Windows `cmd /c`/注册表 PATH/`taskkill` 或 Unix 进程组清理；只在 macOS 合成测试范围内成立。
- 未覆盖真实 MCP 服务、真实命令、凭据、App native、负载、跨平台或完整隐私链；不关闭 C115 或 039。