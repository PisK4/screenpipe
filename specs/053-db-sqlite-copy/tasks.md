# Tasks: SQLite 物理 copy/compact 职责归位

**Input**: `specs/053-db-sqlite-copy/` 的spec、plan、quickstart。
**Prerequisites**: `spec.md`、`plan.md`、规格质量检查；实施前须只读analyze。
**代码基线**: `579ac9a1dcdc21740ab28a1a08996cde10ded1ca`

## Format & Evidence

本片只有两个串行[US1] Task，冻结、文档和提交随各自交付合并，不造Setup/Polish空任务。完成一个Task立即独立本地commit，不能等两个完成一起提交。勾选不能替代`acceptance.md`的真实运行结果。

## Phase 1: User Story 1 - 压缩与导出结果不变 (Priority: P1)

**Goal**: 按FR-001至FR-008把SQLite物理copy/compact实现原文归位，不改调用、SQL、锁、同步与失败合同。
**Independent Test**: [plan.md](plan.md)列明的3项`--lib` + 8项集成测试，共11项同名exact before/after，以及完整目标/固定材料核验与`cargo check -p screenpipe-db`。
**Dependencies**: T001无前置实施任务；T002须T001已通过并提交。

- [x] T001 [US1] 创建`specs/053-db-sqlite-copy/scripts/checks.py`：以四个唯一marker（lifecycle块A起点/块B起点、`pub(crate) mod sql;`、maintenance import整行）和按位置切片实现可逆还原，生成lifecycle/mod/maintenance完整目标与`sqlite_copy.rs`完整目标；固定全部`crates/screenpipe-db`已跟踪源码/tests/migrations、workspace manifest/build.rs/根Cargo.lock/.cargo/toolchain、相关caller及049/050/051/052材料，固定11项精确名单。先self-check与禁网preflight，成功后一次freeze及正式before/audit。T001不得改四个产品路径或caller。记录真实命令/状态/hash/限制到`specs/053-db-sqlite-copy/acceptance.md`，只在全部通过后勾本Task并立即独立本地commit（FR-001..008、SC-001..004）。

- [x] T002 [US1] 只按冻结manifest的完整expected目标写`crates/screenpipe-db/src/storage/lifecycle.rs`、`crates/screenpipe-db/src/storage/mod.rs`、`crates/screenpipe-db/src/storage/maintenance.rs`与新`crates/screenpipe-db/src/storage/sqlite_copy.rs`：三函数及doc原文归位，mod只加一行私有声明，maintenance只改import与三处前缀；不格式化、不新增抽象、不扩大可见性、不删`use sqlx::Connection;`。以同一runner执行verify、同名11项exact after、before/after审计，并运行`cargo check -p screenpipe-db`；固定文件/旧证据不变。记录T001真实SHA及本Task实际运行与未验边界到`specs/053-db-sqlite-copy/acceptance.md`，核spec/plan/tasks一致。全部成功后勾本Task并立即独立本地commit；失败则保留日志和未完成标记，不靠更改冻结物通过（FR-001..008、SC-001..004）。

## Dependencies & Execution Order

`T001: runner → self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: manifest全文归位 → verify → after → audit → cargo check → acceptance/commit`。

无[P]任务：共享manifest和源文件，不并发、不分派。preflight、before、after是独立单轮各11项，不累加覆盖数。单次freeze；每份日志独占单句柄，不覆盖。原文移动的编译由`cargo check`与after确认。

Task后依既有整轮授权做本地no-ff产品集成，核双父/tree/merge-tree/路径与主checkout WIP；然后新登记worktree维护总账，不在已消费产品分支继续写。C145另记本片slice，不提升完整候选，不关闭lifecycle.rs所属候选或039。不push、开PR、安装、发布或删worktree。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/007 调用兼容、原文范围 | T002 | T001固定完整目标/caller；T002全文verify与`cargo check` |
| FR-002 compact 行为 | T002 | `failed_preflight...`、`compact_and_legacy_export...` 同名after |
| FR-003 export 行为 | T002 | `legacy_exports_can_be_migrated_again`、bulk两项、`reuses_index...` |
| FR-004 迁移/parity 零变化 | T002 | `--lib`三项parity原样 + 全文核验 |
| FR-005/007 Interface与固定材料 | T002 | `mod.rs`re-export零改动、固定文件hash |
| FR-006 单writer/隐私/资源 | T002不改caller | T001固定caller与maintenance原文；不外推完整隐私链 |
| FR-008、SC-001..004 | T001、T002 | 两轮精确11项、固定文件/hash、独占日志、逐Taskcommit及acceptance |

## Blocked & Remaining Work

`screenpipe-engine --test storage_compaction_api`唯一测试带`#[ignore]`，`retention_lean_test::compact_returns_free_pages_to_the_os_after_deletion`走`DatabaseManager::compact`（VACUUM），两者都不覆盖被移代码，本片明确not-run并记入acceptance。不运行真实Hybrid/用户库、App/native、Windows/Linux、墙钟/RSS、真实采集/媒体/服务/凭据、物理低盘/断电或完整PII/OS权限链。043必需native继续blocked；局部通过不代表完整候选或039完成。
