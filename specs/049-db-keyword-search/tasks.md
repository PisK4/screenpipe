# Tasks: 049 数据库关键词搜索职责归位

**Input**: `specs/049-db-keyword-search/` 的 spec、plan 与验收材料。
**Prerequisites**: `spec.md`、`plan.md`。
**代码基线**: `8b303bf5f29833ea83ccabded2f23e56f2344635`

## Format & Evidence

- 每项 Task 包含可检验结果；Task完成后独立本地提交。
- 任务勾选不替代 `acceptance.md` 中的实际测试证据。
- 未运行、失败或blocked如实保留，不以静态核对代替运行结果。

## Phase 1: User Story 1 - 保持关键词搜索兼容 (Priority: P1)

**Goal**: 帧关键词搜索职责归入私有Module，搜索及元素查询调用合同保持不变。
**Independent Test**: 精确的3项episode单元测试与2项关键词搜索集成测试在迁移前后均实际运行并通过；runner验证父/子原文和固定caller/依赖。
**Dependencies**: T002依赖T001建立冻结合同并通过before基线。

- [X] T001 在 `specs/049-db-keyword-search/scripts/checks.py` 与 `evidence/manifest.json` 冻结 `elements.rs`、`db/mod.rs`、`routes/search.rs`、两个关键词搜索集成测试及 `Cargo.toml`/`Cargo.lock` 基线；实现独占日志、隔离环境、精确测试名和成功集合断言，并在当前实现中运行3项 `episode_selection_*` 单元测试及两个指定integration binaries中的全部10项测试（按完整 `tests::` 名称逐项 `--exact`），记录before证据至 `evidence/before-authoritative.log`（13项全通过），通过后单独提交。
- [ ] T002 将两个帧搜索方法、两项常量、全部专用helper、`light_row` 和三项episode测试从 `crates/screenpipe-db/src/db/elements.rs` 机械迁入新建 `crates/screenpipe-db/src/db/keyword_search.rs`；在 `crates/screenpipe-db/src/db/mod.rs` 仅增加私有模块声明；更新runner验证父子移动片段、元素查询非移动文本、caller/依赖及锁文件不变；以精确五项测试重跑after并写入 `evidence/after.log`、`acceptance.md`，检查 `git diff --check` 后单独提交。

## Dependencies & Execution Order

`T001 → T002`。两者顺序执行且分别提交；没有可并行任务。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001/002, SC-001 | T002 | T001/T002 exact before/after logs |
| FR-003/004, SC-002 | T001/T002 | T002 runner verify + fixed hashes |
| FR-005, SC-003 | T001/T002 | 两个独占日志与 acceptance.md |

## Blocked & Remaining Work

C134整候选的其它职责和完整验收、039整轮尚未覆盖；本slice不得将其状态提升为整体passed或integrated。