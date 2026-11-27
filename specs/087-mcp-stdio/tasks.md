# Tasks: MCP stdio 传输职责归位

**Input**: 本目录 spec、plan、quickstart。
**代码基线**: `3b3a5eb43b5f97994201a25591a6fe59a5739ee2`

## Phase 1: User Story 1 - 固定兼容合同 (P1)

**Goal**: 先证明旧实现满足本片合同，测试只访问隔离 fixture。
**Independent Test**: selfcheck + rehearsal + freeze + before；31 项 exact、0 failed/ignored，生产原文等于基线。

- [ ] T001 [US1] 新建 `specs/087-mcp-stdio/scripts/checks.py`，实现原文切分、31 项全名解析、父子期望全文、固定 caller/Cargo/历史证据摘要与隔离 runner；先跑 `selfcheck`，再跑不留证据的 `rehearse`（写入父子、同 after 合同、按基线恢复），随后一次 `freeze` 冻结 `evidence/manifest.json`，执行 `preflight-01.log` 与正式 `evidence/before.log`，填写 `acceptance.md`，通过后立即独立 commit（runner 需 `git add -f`）。对应 FR001/003/004/005/006、SC001/003。

T001 断言：产品源码与基线逐字节相同；父 2370 → 2006 行，子 379 行；父 17 项、`http` 14 项，全名不变；`truncate` 与 `McpToolDescriptor` 留父；子模块仅两个 `pub(super)` 入口、零 `pub`、零 `#[cfg(test)]`。

## Phase 2: User Story 1 - stdio 与测试边界同归属 (P1)

**Goal**: stdio 传输归入一个私有 Module，不改变 caller 或其他 owner。
**Independent Test**: `write` + after + verify；完整父子期望相等，31 项同组 exact，父 17/http 14 不变。
**Dependencies**: T001 提交后。

- [ ] T002 [US1] 运行 `python3 -I specs/087-mcp-stdio/scripts/checks.py write`，只从冻结 manifest 机械写入父/子目标；运行 `after.log` 与 `verify`，`git diff --check` 对两个产品路径 exit 0，逐项填写 `acceptance.md`，通过后立即独立 commit。对应 FR001–006、SC001–004；随后总控局部登记与真实 no-ff 集成另记提交，不在代码提交中伪填 merge SHA。

T002 断言：父仅删 367 行、加 3 行（`mod stdio;`、两入口 use、空行）；子文件全文等于 manifest；父级无 `StdioSession`/`registry_path`/`ProcessStdio`/`BufReader` 残片；`truncate` 只有父级一份。

## Dependencies & Execution Order

T001 → T002 → 总控登记/本地集成。两 Task 触及同文件和冻结基线，无并行执行；不另拆建目录、调查或空壳 Task。不依赖 048 既有 worktree 状态。

## Requirement Coverage

| 需求 | Task 与证据 |
|---|---|
| FR001/002、SC002 | T002 原文/私有入口/caller 固定 |
| FR003/004、SC001 | T001 before 与 T002 after 相同 31 项 |
| FR005、SC003 | T001/T002 环境和沙箱日志 |
| FR006、SC004 | 逐 Task 提交、验收、后续总控局部登记与真实合并 |

## Blocked & Remaining Work

本片只完成 C115 的 stdio 局部机械迁移与 31 项前后隔离回归。C115 的 store/OAuth/SecretStore/per-server 锁仍留原 owner；真实 stdio 子进程、真实命令、Windows/Linux、App native、负载与完整权限/隐私链未运行。C115 整体和 039 整轮均未关闭。