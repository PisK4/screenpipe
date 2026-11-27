# Tasks: 内容生命周期删除/保留组职责归位

**Input**: `specs/056-db-retention/` 的 spec、plan、quickstart。
**Prerequisites**: `spec.md`、`plan.md`、规格质量检查；实施前须只读 analyze。
**代码基线**: `12c8dc7c5108e9a755c75c5209502aa905a7af73`

## Format & Evidence

本片只有两个串行 [US1] Task，冻结、文档和提交随各自交付合并，不造 Setup/Polish 空任务。完成一个 Task 立即独立本地 commit，不能等两个完成一起提交。勾选不能替代 `acceptance.md` 的真实运行结果。

## Phase 1: User Story 1 - 删除/驱逐/剥离与 retention 结果不变 (Priority: P1)

**Goal**: 按 FR-001 至 FR-012 把删除/保留实现与 5 项 retention 测试原文归位，不改调用、SQL、事务、NULL 防御、anchor 迁移与游标。
**Independent Test**: [plan.md](plan.md) 列明的 db 6 个集成二进制 29 项、db lib 被移 4 项、engine `retention_lean_test` 4 项、engine `retention::tests` 10 项，共 47 项同名 before/after，以及完整目标/固定材料核验与 `cargo check -p screenpipe-db`。
**Dependencies**: T001 无前置实施任务；T002 须 T001 已通过并提交。

- [X] T001 [US1] 创建 `specs/056-db-retention/scripts/checks.py`：以唯一 marker（生产块起点 `pub async fn delete_time_range(`、生产块终点 `count_by_machine_id` 的 `Ok(map...)` 收尾、测试块起点两行注释 + `LARGE_RETENTION_FIXTURE`、测试块终点 `retention_cursor_*` 的 `db.close().await;` 收尾、`mod memories;`）与按位置切片实现可逆还原，生成 maintenance/mod 完整目标与 `retention.rs` 完整目标；固定全部 `crates/screenpipe-db` 已跟踪源码/tests/migrations、workspace manifest/build.rs/根 Cargo.lock/.cargo/toolchain 以及 049–055 材料，固定 47 项精确名单（`lib_moved` 保存 before/after 双全名；基线既有的 `credential_readers_resolve_the_existing_os_vault_key` 不纳入，理由记入 `names.json` 的 `baseline_red`）。db 组在 Seatbelt 内 `cargo`；engine 两组宿主离线 `--no-run` 构建后在 Seatbelt 内直接执行二进制，日志分别标注构建与执行边界。先 self-check 与禁网 preflight，成功后一次 freeze 及正式 before/audit。T001 不得改三个产品路径或 caller。记录真实命令/状态/hash/限制到 `specs/056-db-retention/acceptance.md`，只在全部通过后勾本 Task 并立即独立本地 commit（FR-001..012、SC-001..004）。

- [X] T002 [US1] 只按冻结 manifest 的完整 expected 目标写 `crates/screenpipe-db/src/db/maintenance.rs`、`crates/screenpipe-db/src/db/mod.rs` 与新 `crates/screenpipe-db/src/db/retention.rs`：13 个方法与 5 项 retention 测试原文归位，mod 只加一行私有声明；不格式化、不新增抽象、不扩大可见性、不删既有导入。以同一 runner 执行 verify、同名 47 项 after、before/after 审计，并运行 `cargo check -p screenpipe-db`；固定文件/旧证据不变。记录 T001 真实 SHA 及本 Task 实际运行与未验边界到 `specs/056-db-retention/acceptance.md`，核 spec/plan/tasks 一致。全部成功后勾本 Task 并立即独立本地 commit；失败则保留日志和未完成标记，不靠更改冻结物通过（FR-001..012、SC-001..004）。

## Dependencies & Execution Order

`T001: runner → self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: manifest 全文归位 → verify → after → audit → cargo check → acceptance/commit`。

无 [P] 任务：共享 manifest 和源文件，不并发、不分派。preflight、before、after 是独立单轮各 47 项，不累加覆盖数。单次 freeze；每份日志独占单句柄，不覆盖。原文移动的编译由 `cargo check` 与 after 确认。

Task 后依既有整轮授权做本地 no-ff 产品集成，核双父/tree/merge-tree/路径与主 checkout WIP；集成后移除该 worktree、保留 `feature/refactor-056-db-retention` 分支；然后新登记 worktree 维护总账，不在已消费产品分支继续写。C136 另记本片 slice，不提升完整候选，不关闭 `maintenance.rs` 所属候选或 039。不 push、开 PR、安装或发布。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/008/009 调用兼容、原文范围 | T002 | T001 固定完整目标/caller；T002 全文 verify 与 `cargo check` |
| FR-002 time-range 删除 | T002 | `orphan_chunk_null_poisoning_test` 7 项、`storage_snapshots` 5 项 |
| FR-003 NULL chunk 防御 | T002 | `orphan_chunk_null_poisoning_test` 7 项、`evict_media_null_chunk_test` 2 项 |
| FR-004 anchor 迁移与 bulk 路径 | T002 | 被移 4 项 lib 测试、`storage_snapshots` 的 snapshot 项 |
| FR-005 display_layout 保留 | T002 | 被移 `retention_cursor_uses_all_streams_and_preserves_time_spelling`、engine `retention::tests` 10 项 |
| FR-006 媒体驱逐与字节估算 | T002 | `evict_media_null_chunk_test` 2 项、`estimate_evictable_bytes_*` |
| FR-007 重文本剥离 | T002 | `hybrid_storage::lean_retention_*`、engine `retention_lean_test` 4 项 |
| FR-011 单writer/隐私/资源 | T002 不改 caller | T001 固定 caller 原文；不外推完整隐私链 |
| FR-010 固定材料 | T002 | 固定文件 hash、三路径 diff 上界 |
| FR-012、SC-001..004 | T001、T002 | 两轮精确 47 项、固定文件/hash、独占日志、逐 Task commit 及 acceptance |

## Blocked & Remaining Work

engine 的 whisper.cpp C++ build script 在禁网 Seatbelt 内会被 cargo 判脏并尝试调用宿主 `cmake`/`sccache`（实测失败），因此 engine 两组固定为「宿主离线 `--no-run` 构建 + 沙箱内执行二进制」，日志分别标注，不写成沙箱内构建。`hybrid_storage` 20 项中只取 `lean_retention_replaces_archived_details_and_preserves_search`，其余 19 项不属本片合同。不运行真实用户库/真实 Hybrid、App/native、Windows/Linux、墙钟/RSS、真实采集/媒体/服务/凭据、物理低盘/断电或完整 PII/OS 权限链。043 必需 native 继续 blocked；局部通过不代表完整候选或 039 完成。
