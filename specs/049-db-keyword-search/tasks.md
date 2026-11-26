# Tasks: 049 数据库关键词搜索职责归位

**Input**: `specs/049-db-keyword-search/` 的 spec、plan 与验收材料。
**Prerequisites**: `spec.md`、`plan.md`。
**代码基线**: `8b303bf5f29833ea83ccabded2f23e56f2344635`

## Format & Evidence

- 每项 Task 包含可检验结果；Task 完成后独立本地提交。
- 任务勾选不替代 `acceptance.md` 中的实际测试证据。
- 未运行、失败或 blocked 如实保留，不以静态核对代替运行结果。

## Phase 1: User Story 1 - 保持关键词搜索兼容 (Priority: P1)

**Goal**: 帧关键词搜索职责归入私有 Module，搜索及元素查询调用合同保持不变。
**Independent Test**: 精确的 3 项 episode 单元测试与两个关键词搜索集成测试文件中的全部 10 项测试，共 13 项在迁移前后均实际运行并通过；冻结 runner 验证父/子全文和固定 caller/依赖。
**Dependencies**: T002 依赖 T001 建立冻结合同并通过 before 基线。

- [X] T001 [US1] 在 `specs/049-db-keyword-search/scripts/checks.py` 与 `evidence/manifest.json` 冻结 `elements.rs`、`db/mod.rs`、`routes/search.rs`、两个关键词搜索集成测试文件及 `Cargo.toml`/`Cargo.lock` 基线；实现独占日志、隔离环境、精确测试名和成功集合断言，并在当前 Implementation 中运行 3 项 `episode_selection_*` 单元测试及两个指定 integration binaries 中的全部 10 项测试（按完整 `tests::` 名称逐项 `--exact`），记录 before 证据至 `evidence/before-authoritative.log`（13 项全通过），通过后单独提交。初始提交漏提被忽略的 runner，原字节入库由独立修正提交补齐。
- [ ] T002 [US1] 从冻结 manifest 的 `expected_parent`、`expected_child`、`expected_modules` 直接写出 `crates/screenpipe-db/src/db/elements.rs`、新建的 `crates/screenpipe-db/src/db/keyword_search.rs` 及 `crates/screenpipe-db/src/db/mod.rs`：两个帧搜索方法、两项常量、全部专用 helper、`light_row` 和三项 episode 测试机械归位，元素查询原文保留，mod.rs 仅增加私有声明。使用冻结 runner（不修改 runner 或 manifest）验证父子全文、caller/依赖及锁文件不变；以同组 13 项精确测试运行 after，写入独占 `evidence/after-authoritative.log` 和 `acceptance.md`；检查 `git diff --check` 后单独提交。

## Dependencies & Execution Order

`T001 → T002`。两者顺序执行且分别提交；没有可并行任务。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001/002, SC-001 | T002 | T001/T002 的 13 项 exact before/after logs |
| FR-003/004, SC-002 | T001/T002 | T002 runner verify + fixed hashes |
| FR-005, SC-003 | T001/T002 | 两个权威独占日志与 acceptance.md |

## Blocked & Remaining Work

保留的两项元素 unit tests、broader storage tests、真实数据库及 Hybrid/App/native 未纳入本片运行验收；C134 整候选的其他职责和完整验收、039 整轮尚未覆盖。本片通过不能提升候选整体状态。
