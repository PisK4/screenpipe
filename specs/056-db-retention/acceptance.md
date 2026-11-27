# 056 内容生命周期删除/保留组局部验收

## 当前状态与基线

- 日期：2026-11-27。
- 分支：`feature/refactor-056-db-retention`；worktree：`.claude/worktrees/feature+db-retention`。
- 代码基线：`12c8dc7c5108e9a755c75c5209502aa905a7af73`，开始时 clean；`db/maintenance.rs` blob `f7b34556690efcd6aa81ff072eb4581ba0cc92ba`，`db/mod.rs` blob `4acf50ae722a24b1b7341ed3b285a9f712eeb8d7`。
- 只读 analyze：12 项 FR、4 项 SC 均映射两个串行 Task，无阻断。规格质量 16/16，不表示代码验收。
- T001 只增加 `specs/056-db-retention/` 下的 spec/plan/tasks/runner/质量清单/quickstart/acceptance 与冻结证据；三个产品路径、caller、测试与 049–055 材料均未改。

## 实施前静态调查（T001 依据）

| 检查 | 结果 |
|---|---|
| 切点 | 生产块起点唯一 `pub async fn delete_time_range(`，前接 `raw_sql_rows` 收尾的 `    }\n\n`；终点唯一 `count_by_machine_id` 的 `Ok(map.into_iter()…)` 收尾，后接一个空行与留在父文件的云上传 banner。测试块起点唯一（两行说明注释 + `LARGE_RETENTION_FIXTURE`），终点唯一（`retention_cursor_*` 的 `db.close().await;` 收尾），前后各一个空行边界 |
| 尺寸 | 生产块 1248 行 / 53998 字节；测试块 253 行 / 10539 字节；迁后 `maintenance.rs` 989 行 / 41765 字节；两段按原位插回可完整还原基线文件（`restore: True`） |
| 双向零引用 | 13 个方法名在父文件剩余部分（含剩余 6 个测试）计数均为 0；5 个被移测试名与 `LARGE_RETENTION_FIXTURE` 在父文件剩余部分计数为 0；块内对保留项零引用 |
| 生产块依赖 | 0 条 `use`、0 个属性；`self.` 仅 `begin_immediate_with_retry`(7)/`delete_time_range_batch_inner`/`pool`(7)/`storage`(2)/`strip_archived_frame_details`(1)；唯一 `crate::` 路径 `crate::storage::bulk::mutate_retention_elements`(2)；`tokio::fs::metadata`、`tokio::select`；`sqlx::` 6 种；`debug!`(7)/`error!`(7)；`std::collections::HashMap`、`chrono::Duration::seconds` 全限定；`DateTime<Utc>`(22) 经 `use super::*;` |
| 测试块依赖 | `DbConfig`(1)、`Arc`(2)、`Duration`(1)、`tempfile`(2)、`Notify`(1)、`timeout`(1)、`spawn`(1)；`DeviceTier` 0 次（不导入）；`chrono`/`std::time::Instant`/`crate::storage::{migrate, is_revision_change}`/`tokio::sync::Mutex` 全限定 |
| 可见性 | 12 个方法已是 `pub`，迁入同级私有 Module 后 `DatabaseManager::<name>` 路径不变；`begin_immediate_with_retry` 为 `pub`（`db/setup.rs:1006`），`mutate_retention_elements` 为 `pub(crate)` re-export（`storage/bulk/mod.rs:20`），`strip_archived_frame_details` 为 `pub(crate)`（`storage/sealing.rs:19`）；`DatabaseManager` 的 `pool` 为 `pub`、`storage` 为 `pub(crate)`。无需放宽任何可见性 |
| 架构不变量 | 父文件迁后仍含 `online SQLite repair is disabled`（`repair_database` 留在该文件），且不含 `PRAGMA locking_mode = EXCLUSIVE`、`PRAGMA synchronous = OFF`、`wal_checkpoint(RESTART)`；`setup.rs` 计数不变 |
| 测试名单 | 全部由 `cargo test -- --list` 采集，非手写：db 6 个集成二进制 29 项 + db lib 被移 4 项 + engine `retention_lean_test` 4 项 + engine `retention::tests` 10 项 = 47 项。另有基线既有失败 `credential_readers_resolve_the_existing_os_vault_key` 排除在合同外（见下） |
| 构建边界 | engine 测试二进制链接 whisper.cpp 与 ORT；宿主离线 `cargo test --no-run` 需要 `ORT_LIB_PATH`，否则链接失败（实测）；db 集成测试无此依赖，可沙箱内 `cargo` |

## 基线既有失败（排除项）

`sqlite_architecture_invariants_test::credential_readers_resolve_the_existing_os_vault_key` 在基线上即失败，与本片无关：

| 项 | 事实 |
|---|---|
| 失败点 | `crates/screenpipe-db/tests/sqlite_architecture_invariants_test.rs:178`，要求 `apps/screenpipe-app-tauri/src-tauri/src/main.rs` 含 `store::read_startup_store(` |
| 引入提交 | `543c4d475`（2026-11-20，`refactor(007)`）删除该 `main.rs` 的 `store::read_startup_store(&store_path)` 调用，未同步测试读者清单 |
| 与本片关系 | `main.rs` 与基线 blob 完全一致（`git diff 12c8dc7c5 -- main.rs` 为空）；在宿主（非沙箱）直接运行同一测试同样失败，退出 101 |
| 处置 | 不纳入本片 47 项合同，不在本片修复；失败日志 `evidence/preflight-01.log` 原样保留，理由记入 `evidence/names.json` 的 `baseline_red` |

真正约束本片父文件的 `sqlite_lifecycle_has_one_owner_per_physical_database`（断言 `maintenance.rs` 含 `online SQLite repair is disabled` 且不含三个被禁 PRAGMA）在同一二进制，基线为绿，仍在本片合同内。

## 已执行的检查

| 轮次 | 命令 | 结果 | 证据 |
|---|---|---|---|
| 自检 | `python3 -I -B specs/056-db-retention/scripts/checks.py self-check` | `SELF-CHECK: reversible three targets/47 names/exact-output rejection passed`，exit 0 | acceptance |
| preflight-01 | 同 runner `preflight …/evidence/preflight-01.log` | **失败**：33 项 db/lib 通过后，`credential_readers_resolve_the_existing_os_vault_key` 退出 101（基线既有红，见下节）。日志原样保留 | `evidence/preflight-01.log` |
| 排除该项后 preflight-02 | 同 runner `preflight …/evidence/preflight-02.log` | 47 项全通过（db 29 + lib 4 + engine_lean 4 + engine_lib 10），`RESULT: 47 exact tests passed` | `evidence/preflight-02.log` |
| before-01 | 同 runner `before …/evidence/before.log` | **失败**：db 29 + lib 4 全通过；`engine_lean` 退出 2（`unexpected argument '--test-threads'`）。根因是 runner 缺陷，不是产品问题，见下节 | `evidence/before-01.log` |
| before-01 冻结物 | 同 runner `freeze` | 已产出，随后因 runner 缺陷作废；改名保留，不删除 | `evidence/manifest-01.json` |
| 修正后 self-check | 同 runner `self-check` | `SELF-CHECK: reversible three targets/47 names/exact-output rejection passed`，exit 0 | 本文件 |
| preflight-03 | 同 runner `preflight …/evidence/preflight-03.log` | **47 项全通过**（db 29 + lib 4 + engine_lean 4 + engine_lib 10），`RESULT: 47 exact tests passed; 0 failed; 0 ignored.` | `evidence/preflight-03.log` |
| 正式 freeze | 同 runner `freeze` | 一次成功，产出当前有效冻结物；`fixed` 412 个文件，`test_cases_before/after` 各 47 | `evidence/manifest.json` |
| 正式 before | 同 runner `before …/evidence/before.log` | **47 项全通过**，`GROUP: engine_lean 4 passed`、`GROUP: engine_lib 10 passed`，`RESULT: 47 exact tests passed; 0 failed; 0 ignored.` | `evidence/before.log` |
| before 审计 | 同 runner `audit-log …/evidence/before.log` | `AUDITED: 47 exact successful tests; single result; no traceback`，exit 0 | 同上 |

### 当前有效冻结物

| 文件 | SHA256 |
|---|---|
| `evidence/manifest.json` | `71bc1f595a32c52ea7aee69d2e65287e09f7c3fb7344a4dba80965c103509527` |
| `evidence/preflight-03.log` | `55f66a1cdc017b2539b7ca786bd5080e22c3bd4c96d9fb921de3105dbffbe4d0` |
| `evidence/before.log` | `2aa7e4615cef08ce7face92b2cb728ede25cb0fb28c9ca393e41786175299350` |
| `evidence/names.json` | `eb59290aad2640ea6fed853a170f2fe8c173b1ba90a718046a63452b94afff88` |
| `scripts/checks.py` | `6888c8636a32c24d81bd1333b523ee196ba0c43cfaa768bec73bf61032dddbe2` |

manifest 内记录 `preflight_sha256`、`names_sha256`、`runner_sha256`，三者与上表一致；`before.log` 由同一 runner 在同一冻结物下产出。T001 至此通过，产品路径仍未改动。

## 冻结前的 runner 缺陷与修正

`build_host()` 原先用 `executables[-1]` 取宿主构建产物。`cargo test --no-run` 为满足 `CARGO_BIN_EXE_*` 也会构建包内 bin，增量构建时主二进制 `target/debug/screenpipe` 与测试二进制都会出现在 `--message-format=json` 里，`[-1]` 取到了 CLI，于是拿 `screenpipe --test-threads=1` 去执行并退出 2。preflight-02 只是顺序上恰好取对，未暴露。

修正：只接受 `reason == "compiler-artifact"`、`profile.test is True` 且有 `executable` 的产物，并断言恰好 1 个。修正后 `runner_sha256` 改变，原冻结物作废，按「单次 freeze」重新冻结一次，依据改为 `preflight-03.log`；`preflight-01/02`、`before-01`、`manifest-01` 全部原样保留为历史记录。

## T002 机械迁移与 after

T001 提交 `413e818c0`。迁移前先断言工作区仍等于冻结的 `before` / `before_modules` 且 `retention.rs` 不存在，再把 `expected_parent` / `expected_modules` / `expected_child` 原样写出，未格式化、未改注释、未加可见性。目标 blob 与尺寸：

| 目标 | 行 | 字节 | blob |
|---|---|---|---|
| `crates/screenpipe-db/src/db/maintenance.rs` | 989 | 41765 | `105fb3dc7bd8bf2078965949fb6e6712513516ad` |
| `crates/screenpipe-db/src/db/mod.rs` | 396 | 17280 | `acdaaa24ee806bc2ad4aa89c809133ccc468f0e2` |
| `crates/screenpipe-db/src/db/retention.rs`（新增） | 1515 | 64855 | `d21711170814d714a6dd57f8afcfb9c6d657c249` |

| 检查 | 命令 | 结果 |
|---|---|---|
| verify | `checks.py verify` | `VERIFIED: after`，exit 0；三目标全文与冻结目标逐字节相等 |
| after | `checks.py after …/evidence/after.log` | **47 项全通过**，`GROUP: engine_lean 4 passed`、`GROUP: engine_lib 10 passed`，`RESULT: 47 exact tests passed; 0 failed; 0 ignored.`，exit 0 |
| before 审计 | `checks.py audit-log …/evidence/before.log` | `AUDITED: 47 exact successful tests; single result; no traceback` |
| after 审计 | `checks.py audit-log …/evidence/after.log` | 同左 |
| 编译 | 离线 locked `cargo check -p screenpipe-db`（复用既有 target） | `Finished dev profile`，exit 0 |
| 空白 | `git diff --check` | exit 0 |

`after.log` SHA256 `14acb1effeb72e8842f091fd61c64d63f818550ce626604c6a9e3f8ad8d93226`。`lib_moved` 4 项在 after 以 `db::retention::retention_tests::*` 全名命中，其余 43 项在前后同名同二进制命中；before/after 各 47 项，不把两轮相加称 94 项覆盖。

## 未运行与限制

- 未运行真实用户数据库、真实 Hybrid 索引、真实录制/媒体/服务/凭据；只跑合成临时 SQLite 与临时 Hybrid 根。
- 未运行 App / native / Tauri、Windows/Linux、多显示器与窗口相关行为。
- 未测性能、RSS、物理低盘、断电与完整崩溃恢复；合成 fixture 的关闭重开不外推真实断电恢复。
- `hybrid_storage` 20 项中只取 `lean_retention_replaces_archived_details_and_preserves_search`，其余 19 项不属本片合同。
- 未外推完整 PII 释放 / OS 授权 / 隐私过滤链；本片不改这些路径，但也不因此证明它们。
- 局部通过不关闭 C136、`maintenance.rs` 所属完整候选或 039。
- 043 必需 native 仍 blocked，本片不解除。
