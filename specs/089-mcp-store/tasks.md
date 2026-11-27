# Tasks: MCP server 文件存储职责归位

**Input**: 本目录 spec、plan、quickstart。
**代码基线**: `329fdb54978e41feb52a324a84da59b25a58039b`

## Phase 1: User Story 1 - 固定兼容合同 (P1)

**Goal**: 先证明旧实现满足本片合同，测试只访问隔离 fixture。
**Independent Test**: selfcheck + rehearsal + freeze + before；31 项声明、31 passed / 0 failed / 0 ignored，生产原文等于基线。

- [x] T001 [US1] 新建 `specs/089-mcp-store/scripts/checks.py`，实现原文切分、31 项全名解析、父子期望全文、固定 caller/Cargo/历史证据摘要与隔离 runner；先跑 `selfcheck`，再跑不留证据的 `rehearse`（写入父子、同 after 合同、按基线恢复），随后一次 `freeze` 冻结 `evidence/manifest.json`，执行 `preflight-01.log` 与正式 `evidence/before.log`，填写 `acceptance.md`，通过后立即独立 commit（runner 需 `git add -f`）。对应 FR001/003/004/005/006、SC001/003。

T001 断言：产品源码与基线逐字节相同；父 2006 → 1918 行，子 104 行；31 项声明 = 父 `mcp_servers::tests` 17 + `mcp_servers::http::tests` 14；父级保留 `McpServerStore`/OAuth/校验/上下文；`http.rs`/`stdio.rs` 等于基线。

## Phase 2: User Story 1 - 文件层与调用方同归属 (P1)

**Goal**: `mcp_servers.json` 文件层归入一个私有 Module，不改变 caller 或其他 owner。
**Independent Test**: `write` + after + verify；完整父子期望相等，31 项同组且全名不变。
**Dependencies**: T001 提交后。

- [x] T002 [US1] 运行 `python3 -I specs/089-mcp-store/scripts/checks.py write`，只从冻结 manifest 机械写入父/子目标；运行 `after.log` 与 `verify`，`git diff --check` 对两个产品路径 exit 0，逐项填写 `acceptance.md`，通过后立即独立 commit。对应 FR001–006、SC001–004；随后总控局部登记与真实 no-ff 集成另记提交，不在代码提交中伪填 merge SHA。

T002 断言：父仅移除文件层块并收缩两条 import，新增 `mod store;`、两个入口 `pub use` 与三个私有名字 `use`；子文件全文等于 manifest；父级无 `McpServersFile`/`store_path`/`load_file`/`save_file` 定义残片与 `tfs`/`HashSet` 旧 import；`McpServerStore`、OAuth/SecretStore、配置校验、Pi-context 与 31 项测试原位。

## Dependencies & Execution Order

T001 → T002 → 总控登记/本地集成。两 Task 触及同文件和冻结基线，无并行执行；不另拆建目录、调查或空壳 Task。不依赖 087/088 worktree 状态。

## Requirement Coverage

| 需求 | Task 与证据 |
|---|---|
| FR001/002、SC002 | T002 原文/双入口/caller 固定 |
| FR003/004、SC001 | T001 before 与 T002 after 同组 31 项（0 ignored） |
| FR005、SC003 | T001/T002 环境和沙箱日志 |
| FR006、SC004 | 逐 Task 提交、验收、后续总控局部登记与真实合并 |

## Blocked & Remaining Work

本片只完成 C115 的 `mcp_servers.json` 文件层机械迁移与同组回归。`McpServerStore` 方法、per-server 锁、OAuth/SecretStore、配置校验、Pi-context 与真实 HTTP/stdio、Windows/Linux、App native、负载与完整权限/隐私链仍未覆盖。C115 整体和 039 整轮均未关闭。