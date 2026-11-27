# Implementation Plan: MCP stdio 传输职责归位

**Branch**: `feature/refactor-087-mcp-stdio` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/087-mcp-stdio/spec.md`
**代码基线**: `3b3a5eb43b5f97994201a25591a6fe59a5739ee2`

## Summary

048 已把 HTTP 传输拆入私有 `http` Module；本片把剩余的 stdio 子进程传输迁入私有 `stdio` Module。只搬移 `registry_path`、`StdioSession`、两个 Drop、`probe_stdio_server`、`call_stdio_tool` 及描述该传输的原文注释；父级保留 store/OAuth 与两处调用，共享 `truncate` 继续留父。31 项测试全部不移动。目标是协议知识与验证的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace `crates/*` 包含 `screenpipe-connect`；既有 tokio/serde_json/anyhow/tracing，无新增依赖。
- 私有入口保持 `probe_stdio_server(&str, &[String], &HashMap<String, String>) -> Result<Vec<McpToolDescriptor>>`、`call_stdio_tool(&str, &[String], &HashMap<String, String>, &str, Value) -> Result<Value>`，async，只有可见性改为 `pub(super)`。
- 父级生产调用点：`mcp_servers.rs:1044`、`1074` 调用 probe，`1101` 调用 call；父级只新增私有 `mod stdio;` 与 `use stdio::{call_stdio_tool, probe_stdio_server};`。
- 父级 import 收缩：删除 `std::process::Stdio as ProcessStdio` 与 `tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader, BufWriter}`；`HashMap`、`HashSet`、`Arc`、`Mutex`、`Duration`、`json`、`tfs`、`Path` 继续留父。
- 子级 import：`use super::{truncate, McpToolDescriptor};` 加 anyhow、serde_json、`HashMap`、`ProcessStdio`、`Arc`、`Duration`、tokio io、`Mutex`。`truncate` 与 `McpToolDescriptor` 由父级私有可见性提供，不复制、不新增 public。
- 数据/配置/部署无迁移；`SCREENPIPE_MCP_TEST_PORTS` 只提供本进程 loopback 预留端口，`SecretStore` 只用内存合成值。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`；offline/locked，不下载或启动缓存 daemon。
- 既有 30s 探测、20s 初始化、300s 调用、十页上限、stderr 600 字符截断与 SSE/JSON 容错原样保留，不做性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C115 stdio 局部，非整个 MCP 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有函数；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；合成 SecretStore 是内存 SQLite；调用方保护字节不变 |
| 窄 eval 与平台 | 同组精确 31 项前后测试；macOS 合成，不外推 native/Windows/Linux |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-connect/src/mcp_servers.rs` | T002 移除 1324–1688 行 stdio 块与两条专用 import，新增私有 `mod stdio;` 与两入口 use；保留 17 项测试与 `truncate` |
| `crates/screenpipe-connect/src/mcp_servers/stdio.rs` | 新建私有子模块；原 stdio 块整段迁入，仅两个入口增加 `pub(super)`，补文件头与 import |
| `specs/087-mcp-stdio/scripts/checks.py` | 原文/固定 caller/31 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C115 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/087-mcp-stdio/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件与 `http.rs`，解析父 17 项 + http 14 项共 31 项全名；`expected()` 以原文切分、两个可见性替换、两条 import 收缩和固定头部/import 生成冻结父子全文。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次，固定 `before`/`parent`/`child`/31 项全名/相关 caller 与 Cargo 摘要/历史规格与总账摘要；`evidence/manifest.json` 独占创建。随后跑 `preflight-01.log` 与正式 `before.log`，各断言 31 项 exact、0 failed/ignored；通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标（不重新计算、不手改源码）；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、31 项同名同结果、`http.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/087-mcp-stdio/scripts/checks.py selfcheck
python3 -I specs/087-mcp-stdio/scripts/checks.py rehearse
python3 -I specs/087-mcp-stdio/scripts/checks.py freeze
python3 -I specs/087-mcp-stdio/scripts/checks.py before specs/087-mcp-stdio/evidence/preflight-01.log
python3 -I specs/087-mcp-stdio/scripts/checks.py before specs/087-mcp-stdio/evidence/before.log
python3 -I specs/087-mcp-stdio/scripts/checks.py write
python3 -I specs/087-mcp-stdio/scripts/checks.py after specs/087-mcp-stdio/evidence/after.log
python3 -I specs/087-mcp-stdio/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-connect --lib --no-run --message-format=json`，从编译产物中提取唯一测试 binary；显式 env 和 Seatbelt 禁网、禁真实 HOME 读、禁 Keychains。执行该 binary 时仅放行本轮预留的 24 个 `localhost` 端口，`--exact --test-threads=1 <manifest 中 31 个完整名称>`，核实实际 31 项及零 ignored。`verify` 逐字节比较父/子全文，固定相关 Rust caller、`http.rs`、Cargo 锁/manifest、历史规格与总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/2入口/固定caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组31项前后，包括父17项与http14项 | before/after独占日志 |
| FR005、SC003 | env、sandbox精确端口、临时目录、仅内存凭据 | 原始argv/profile/退出状态 |

## Review Focus

1. stdio 握手必须保留 initialize + initialized 通知 + tools/list 的顺序与 id：迁移只改可见性，不改函数体。
2. 进程清理必须两个 Drop impl 都整段进子文件，不能在父级留下 cfg(windows)/cfg(unix) 残片。
3. `truncate` 是 HTTP 与 stdio 共用函数，必须留父且只有一份；子级通过 `use super::truncate;`。
4. 父级 import 收缩必须干净：删除 `ProcessStdio` 与 tokio io 后父级不得再使用；子级不得漏 import。
5. 31 项测试不移动，任何 `stdio::tests` 或名称漂移都说明动错了地方。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。