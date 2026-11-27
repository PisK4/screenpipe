# Implementation Plan: MCP server 文件存储职责归位

**Branch**: `feature/refactor-089-mcp-store` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/089-mcp-store/spec.md`
**代码基线**: `329fdb54978e41feb52a324a84da59b25a58039b`

## Summary

048 已把 HTTP 传输拆入私有 `http`，087 已把 stdio 传输拆入私有 `stdio`；本片把 `mcp_servers.json` 的 schema、路径、读取/损坏隔离、连接集合查询与原子写入迁入私有 `mcp_servers/store.rs`。父级保留 `McpServerStore` 方法、OAuth/SecretStore、配置校验、Pi-context 渲染与全部 31 项测试；两个公开查询由父级 `pub use` 保持路径。目标是文件存储知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace `crates/*` 包含 `screenpipe-connect`；既有 anyhow/serde/serde_json/tokio/screenpipe-fs，无新增依赖。
- 公共入口 `is_mcp_connection_configured`、`configured_mcp_connection_ids` 由父级 `pub use store::{...}` 保持；`lib.rs` 与 engine/App caller 零改动。
- 父级保留 `McpServerStore`（list/get/upsert/delete 等方法调用 `load_file`/`save_file`）、`McpServersFile` 值传递、`parse_mcp_connection_id`/`MCP_CONNECTION_PREFIX` re-export 与 `is_screenpipe_mcp_config`。
- 子模块通过 `use super::{is_screenpipe_mcp_config, parse_mcp_connection_id, McpServerConfig, MCP_CONNECTION_PREFIX};` 使用父级与 re-export；`load_file`/`save_file` 提为 `pub(super)`，`McpServersFile` 及其 `servers` 字段提为 `pub(super)`（父 impl 与 tests 构造/读取），`store_path` 保持私有。
- 父级 import 收缩：删除 `tokio::fs as tfs`（仅 store 层使用），`HashSet` 从 `std::collections` 收缩（迁移后父仅剩 `HashMap`）；`Path`/`PathBuf`/`serde`/`anyhow` 仍由父使用。
- 数据/配置/部署无迁移；测试只用临时目录与合成配置，不读取真实 `mcp_servers.json` 或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- 既有损坏隔离、`write → sync_all → rename` 原子顺序、`spawn_blocking` 与错误文案原样保留；不新增重试、缓存或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C115 store 文件层局部，非整个 `mcp_servers.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有函数与 schema；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-connect` 31 项声明（父 17 + http 14）前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-connect/src/mcp_servers.rs` | T002 移除文件层块（274–364 行，91 行含尾空行），删除 `tokio::fs as tfs`，收缩 `HashSet`，新增私有 `mod store;`、两个入口 `pub use` 与 `load_file`/`save_file`/`McpServersFile` 私有 `use`；保留 `McpServerStore`、OAuth/SecretStore、校验、上下文与 31 项测试 |
| `crates/screenpipe-connect/src/mcp_servers/store.rs` | 新建私有子模块；文件层整段迁入，补文件头/import，仅调可见性 |
| `specs/089-mcp-store/scripts/checks.py` | 原文/固定 caller/31 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C115 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/089-mcp-store/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件、`http.rs` 与 `stdio.rs`，解析父 17 项与 http 14 项，冻结 before/after 全名；`expected()` 以原文切分、两条 import 收缩、固定头/import 与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 31 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、31 项同组名单不变、`http.rs`/`stdio.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/089-mcp-store/scripts/checks.py selfcheck
python3 -I specs/089-mcp-store/scripts/checks.py rehearse
python3 -I specs/089-mcp-store/scripts/checks.py freeze
python3 -I specs/089-mcp-store/scripts/checks.py before specs/089-mcp-store/evidence/preflight-01.log
python3 -I specs/089-mcp-store/scripts/checks.py before specs/089-mcp-store/evidence/before.log
python3 -I specs/089-mcp-store/scripts/checks.py write
python3 -I specs/089-mcp-store/scripts/checks.py after specs/089-mcp-store/evidence/after.log
python3 -I specs/089-mcp-store/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-connect --lib`，测试 binary 以 `--exact --test-threads=1` 点名 31 项，在 Seatbelt 中禁全部网络（仅放行本轮预留的 24 个 localhost 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 31 项 `ok`、0 failed、0 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组31项前后（0 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. 损坏隔离改名 `.json.broken-<ts>`、错误日志与返回 Err 必须原文保留，不得静默覆盖。
2. `save_file` 的 `spawn_blocking`、`sync_all`、tmp→rename 顺序与错误文案必须整段迁移，不能留残片。
3. `McpServersFile` 的 serde 默认/字段与两个查询的启用/内置过滤、前缀拼接必须逐字保留。
4. 父级 import 收缩必须干净：`tfs`/`HashSet` 离开后父级不得再使用；子级不得漏 import。
5. 可见性只允许 `pub(super)` 四处（struct、字段、两个函数），不得新增顶层 `pub` 或 `pub(crate)`。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。