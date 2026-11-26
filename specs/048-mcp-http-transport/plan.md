# Implementation Plan: MCP HTTP 传输职责归位

**Branch**: `feature/mcp-http-transport` | **Date**: 2026-11-26 | **Spec**: [spec.md](spec.md)
**Input**: `specs/048-mcp-http-transport/spec.md`
**代码基线**: `9ec950403659c46c60347b615a4bb898610780e2`

## Summary

既有 HTTP 与 stdio 已有真实分流，不新造 trait/Adapter。只将 HTTP 协议及专属测试迁入私有 `http` Module，父级保留 store 的状态和策略。目标是协议知识与验证的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace `crates/*` 包含 `screenpipe-connect`；既有 reqwest/serde_json/tokio/wiremock，无新增依赖。
- 私有入口保持 `probe_mcp_server(&reqwest::Client, &str, &[McpHeader]) -> Result<Vec<McpToolDescriptor>>`、`call_mcp_tool(&reqwest::Client, &str, &[McpHeader], &str, Value) -> Result<Value>`，async，只有可见性改为 `pub(super)`。
- engine `mcp_servers_api.rs` 的 test/list/call/OAuth；`server.rs` store 构造；`connections_api.rs` 列表；`pipes_api.rs` context；App `pi.rs` 连接投影和 connect/lib 的配置查询全部保持。
- 数据/配置/部署无迁移。`SecretStore::new(:memory:, None)` 只建内存表，不读取 keychain；不使用 `open_for_data_dir`。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`；offline/locked，不下载或启动缓存 daemon。
- 既有 20s 探测/初始化、5s 通知、client 300s 调用、十页上限、现有截断和 SSE 容错原样保留，不做性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C115 HTTP 局部，非整个 MCP 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有函数和测试；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；合成 SecretStore 是内存 SQLite；调用方保护字节不变 |
| 窄 eval 与平台 | 同组精确 31 项前后测试；macOS 合成，不外推 native/Windows/Linux |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-connect/src/mcp_servers.rs` | 先加入合同测试和测试端口 fixture；再移除 HTTP 块和14项HTTP测试，`mod http; use http::{call_mcp_tool, probe_mcp_server};`；truncate 留父 |
| `crates/screenpipe-connect/src/mcp_servers/http.rs` | 新建；原1685–2033整块，仅两个入口增加pub(super)；使用父truncate/McpHeader/McpToolDescriptor；8原+6新增HTTP测试同归属 |
| `specs/048-mcp-http-transport/scripts/checks.py` | 原文/固定caller/测试名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/research/contracts/quickstart/acceptance及冻结manifest、日志 |
| `docs/refactoring/queue.json`、`README.md` | 仅登记C115调查与本局部状态，整候选不提升 |

## Implementation & Dependencies

T001：生产零改动，增加6项合同测试和测试专用假服务器构造。原25项断言不改，11处左右的 `MockServer::start` 换同一个 fixture helper。helper 从 `SCREENPIPE_MCP_TEST_PORTS` 取按次分配的端口并绑定127.0.0.1；缺少环境变量、端口数量不足或端口无效时直接 panic/fail-closed，不回退任意 Wiremock 端口；本轮runner总是提供端口。runner预留足够随机端口、沙箱精确允许这些端口，释放后启动测试；若被抢占则bind失败，不访问占用者或扩大白名单。全部测试串行运行。本段为事后文字勘误，不改冻结runner、manifest、before/after日志或既有验收证据。

新增六项HTTP合同：探测session/顺序、调用session/参数、initialize失败后继续、SSE/响应边界、十页上限、UTF-8错误摘要。它们在旧实现先通过。测试fixture helper留父tests，子tests显式引用；只测试模块可见，不增加生产Interface。

T002：按manifest从T001原文生成期望父子全文；HTTP测试14项迁子，其余17项留父。共享 `NotContains` 只HTTP使用，迁子；OAuth的 `CodeVerifierWithinSpec` 留父。wiremock通用test imports留父，用于并发与OAuth测试。两个生产入口通过父私有use供四个原调用点使用，不改调用方法体。31项前后名称只允许14项增加 `http::`，断言内容不变。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目header，新注释中文。T001和T002完成后立即各自commit，最后验收记录单独提交。

## Validation Plan

从本worktree执行：

```sh
python3 -I specs/048-mcp-http-transport/scripts/checks.py freeze
python3 -I specs/048-mcp-http-transport/scripts/checks.py before specs/048-mcp-http-transport/evidence/before.log
python3 -I specs/048-mcp-http-transport/scripts/checks.py after specs/048-mcp-http-transport/evidence/after.log
python3 -I specs/048-mcp-http-transport/scripts/checks.py verify
```

runner内：`cargo test --offline --locked -p screenpipe-connect --lib --no-run --message-format=json`，从编译产物中提取唯一测试binary；显式env和Seatbelt禁网/真实HOME/Keychains读保护。执行该binary时仅放行预留fixture的127.0.0.1端口，`--exact --test-threads=1 <manifest中31个完整名称>`，核实实际31项及零ignored。原25项逐项保留；机械全文比较保证非HTTP生产块、锁、OAuth、stdio和truncate不变。固定所有相关Rust caller及Cargo锁/manifest摘要，保护历史证据摘要；不依赖其他worktree注册集合静止。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/2入口/固定caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组31项前后，包括HTTP14项、父级17项 | before/after独占日志 |
| FR005、SC003 | env、sandbox精确端口、临时目录、仅内存凭据 | 原始argv/profile/退出状态 |

## Review Focus

1. session 必须跟随探测和调用的通知及后续请求：两项新合同固定。
2. 初始化失败不能提前返回：新合同分别验证probe/call。
3. SSE header丢失、notification/损坏数据/id不匹配：新边界合同固定现有容错。
4. 目录持续nextCursor不能超过十页：新合同验证真实收到的请求数量。
5. 非ASCII错误摘要保留当前行为：新合同固定UTF-8截断，不趁搬移修复。

`research.md` 记录职责与删除测试；`contracts/http.md` 是本片冻结合同。无新实体或生命周期，不生成重复data-model。不存在extensions配置，无前后hooks。
