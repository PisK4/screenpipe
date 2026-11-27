# Tasks: 通用连接管理职责归位

**Input**: `specs/127-connections-management/` 的 spec、plan、investigation 与 quickstart。
**代码基线**: `f1e5b81c052977d53b0252209e8bb44f26bb3eb7`

## Phase 1: User Story 1 - 冻结与迁移前验证 (Priority: P1)

**Goal**: 冻结唯一两路径机械迁移合同，确认同 99 项回归可运行，正式产品仍为基线。
**Independent Test**: selfcheck、演练复原、一次 freeze、preflight-01/before 通过。

- [X] T001 [US1] 完成 `specs/127-connections-management/` 的规格/计划/调查/quickstart/checklist 与只读一致性分析；创建独立 `scripts/checks.py`，冻结 319 行迁移、父 2640/子 324 行、6 处可见性/7 行接线完整可逆与 router/tests 后缀不动；串行运行 selfcheck（拒绝零测试/错名/重复名/ignored/FAILED）、rehearse（同 99 项后 finally 复原）、一次 freeze、before 到 `evidence/preflight-01.log` 与 `evidence/before.log`，同一 lib 99 全名且均 99 passed / 0 failed / 0 ignored，全部固定/保护路径与哈希不漂移；确认父基线/子不存在，记录 `evidence/acceptance.md`、勾选本 Task 后立即独立 commit（FR-001–006、SC-001–004）。

## Phase 2: User Story 1 - 机械迁移与局部验收 (Priority: P1)

**Dependencies**: T001 已单独提交，runner/manifest 冻结。
**Independent Test**: after 同 99 项、verify 全文/可逆/固定保护/范围与空白通过。

- [X] T002 [US1] 仅用 `python3 -I specs/127-connections-management/scripts/checks.py write` 从 manifest 机械生成 `crates/screenpipe-engine/src/connections_api.rs` 与新 `crates/screenpipe-engine/src/connections_api/management.rs`；运行 after 到 `evidence/after.log`、verify、范围/空白/产品身份与独立 router 起至 EOF/四测试模块逐字节审计，确认 319 行、6 可见性、7 接线可逆且共享类型/旧子模块/依赖不动；将实际命令、环境/HEAD/diff、结果/blob/哈希及未运行项写入 `evidence/acceptance.md`，勾选后立即独立 commit（FR-001–006、SC-001–004）。

## Dependencies & Execution Order

T001 → T002 严格串行，无 `[P]`；不得并发演练与自检。T002 产品子文件禁止手写，只能 manifest 写出。每 Task 独立通过立即提交，不把勾选/分析当运行验收。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证证据 |
|---|---|---|
| FR-001/002/003、SC-001/003 | T001 定合同；T002 迁移 | 全文、router/tests、两路径与公共路径检查 |
| FR-004、SC-002 | T001 三轮；T002 after | 同 lib 99 全名/结果和输出负例 |
| FR-005、SC-001/003 | T001 freeze；T002 write/verify | manifest、完整逆变换、固定/保护集合与哈希 |
| FR-006 | T001/T002 | 已核 profile AST、离线/cache/临时 HOME/白名单 env 与隔离日志 |
| SC-004 | T001/T002 | acceptance、独立 Task 提交、未运行边界 |

## Blocked & Remaining Work

T001 已通过并单独提交 `2c02859aa3d3c46ae9f73ff6bea65f91071c387a`。T002 已通过：仅 manifest 写产品，after 同 99 项 passed，完整可逆/独立字节/范围空白审计通过，1568 固定/1753 保护文件不漂移，随证据立即独立提交。真实 MCP-OAuth/凭据 CRUD/上游 Test、五 handler 全面 HTTP 合同、App/native、多平台、性能与真实数据未运行，非本片已验证范围；043 仍 blocked 不重试。局部通过后按已有授权本地 no-ff、核对集成、移除本片干净 worktree 保留分支并独立总账登记，不关闭 R10 或 SDD 039。
