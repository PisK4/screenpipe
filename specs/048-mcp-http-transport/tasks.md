# Tasks: MCP HTTP 传输职责归位

**Input**: 本目录 spec、plan、research、contracts/http.md、quickstart。
**代码基线**: `9ec950403659c46c60347b615a4bb898610780e2`

## Phase 1: User Story 1 - 固定兼容合同 (P1)

**Goal**: 先证明旧实现满足本片合同，测试只访问隔离fixture。
**Independent Test**: freeze + before；31项exact、0 failed/ignored，生产原文等于基线。

- [x] T001 [US1] 在 `crates/screenpipe-connect/src/mcp_servers.rs` 的tests增加 `http_probe_preserves_session_and_order`、`http_call_preserves_session_and_arguments`、`http_initialize_failure_continues`、`http_sse_response_edges`、`http_probe_stops_after_ten_pages`、`http_error_preserves_utf8_summary` 六项合同和精确端口fake helper；生产零改动，原25项断言不变。在 `specs/048-mcp-http-transport/scripts/checks.py` 实现冻结原文/固定caller/测试归属与隔离runner，冻结 `evidence/manifest.json`，执行before同组31项，结果写 `acceptance.md`，通过后立即独立commit。对应FR001/003/004/005/006、SC001/003。

T001断言：session/通知/顺序和参数均从wiremock实际收到的请求核对；初始化500后probe/call继续；SSE通知/损坏数据/id容错与缺result保持；十页含10个tools/list；UTF-8摘要等于原truncate结果。端口helper必须先bind成功才发请求，env缺端口/解析失败不回退宽泛访问。

## Phase 2: User Story 1 - 协议与测试同归属 (P1)

**Goal**: 协议及测试归入一个私有Module，不改变caller或其他owner。
**Independent Test**: after + verify；完整父子期望相等，31项同组exact，14新路径/17原路径。
**Dependencies**: T001提交后。

- [x] T002 [US1] 从冻结全文机械迁移HTTP协议与14项专属测试到 `crates/screenpipe-connect/src/mcp_servers/http.rs`；父 `mcp_servers.rs` 仅增加私有mod与两入口use、移除原HTTP块/专属测试，truncate留父且仅一份。只两入口pub(super)，NotContains迁子，CodeVerifierWithinSpec及17项测试留父。运行after/verify、`git diff --check`并逐项填写 `specs/048-mcp-http-transport/acceptance.md`，通过后立即独立commit。对应FR001–006、SC001–004；随后总控局部登记与真实no-ff集成另记提交，不在代码提交中伪填merge SHA。

## Dependencies & Execution Order

T001 → T002 → 总控登记/本地集成。两Task触及同文件和冻结基线，无并行执行；不另拆建目录、调查或空壳Task。不依赖043缓存恢复、不重复047。

## Requirement Coverage

| 需求 | Task与证据 |
|---|---|
| FR001/002、SC002 | T002原文/私有入口/caller固定 |
| FR003/004、SC001 | T001 before与T002 after相同31项 |
| FR005、SC003 | T001/T002环境和沙箱日志 |
| FR006、SC004 | 逐Task提交、验收、后续总控局部登记与真实合并 |

## Blocked & Remaining Work

本地HTTP传输切片已完成机械迁移，31项前后隔离回归通过；这些结果不代表候选整体验收。C115的stdio/Windows实现、配置存储、OAuth/SecretStore及per-server调用锁仍留在原owner，未作为本片范围实施或验收；真实MCP/OAuth端点、跨平台、App native与负载也未运行。C115整体和039整轮均未关闭。