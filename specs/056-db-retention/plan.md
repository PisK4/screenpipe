# Implementation Plan: 内容生命周期删除/保留组职责归位

**Branch**: `feature/refactor-056-db-retention` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/056-db-retention/spec.md`
**代码基线**: `12c8dc7c5108e9a755c75c5209502aa905a7af73`；与 spec 相同，尚无产品 diff。

## Summary

把 `crates/screenpipe-db/src/db/maintenance.rs` 的两段连续原文——第 160–1407 行的 13 个删除/保留方法（1248 行 / 53998 字节）与第 1801–2053 行的 4 个 retention 测试 + `check_retention_large_tree` + `LARGE_RETENTION_FIXTURE`（253 行 / 10539 字节）——逐字迁入新的私有 `db/retention.rs`，`db/mod.rs` 只加一行 `mod retention;`。保留全部签名、SQL、事务、NULL 防御、anchor 迁移与游标语义；先冻结 47 项既有精确测试，再机械移动，两个 Task 逐个提交。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/db/{maintenance,mod}.rs` 与新增 `db/retention.rs`。
- **语言与依赖**：现有 Rust 2021、SQLx、tokio、chrono；无新增依赖。稳定 Rust/Cargo 1.98，offline/locked，复用 `.claude/worktrees/feature+atomic-text-writer/target`；无原生构建。
- **Interface**：12 个 `pub async fn` 签名逐字不变——
  - `delete_time_range(&self, start: DateTime<Utc>, end: DateTime<Utc>) -> Result<DeleteTimeRangeResult, sqlx::Error>`
  - `delete_time_range_local(...)`
  - `evict_media_in_range(...) -> Result<EvictMediaResult, sqlx::Error>`
  - `strip_heavy_text_in_range(...) -> Result<StripTextResult, sqlx::Error>`
  - `estimate_evictable_bytes(...)`
  - `delete_time_range_batch(...)`
  - `delete_retention_time_slice(...)`
  - `cleanup_orphaned_chunks(&self) -> Result<(u64, u64), sqlx::Error>`
  - `next_retention_timestamp(...)`
  - `get_oldest_timestamp(&self) -> Result<Option<DateTime<Utc>>, sqlx::Error>`
  - `delete_by_machine_id(...)`
  - `count_by_machine_id(&self) -> Result<Vec<(String, i64, i64)>, sqlx::Error>`
  - 私有 `async fn delete_time_range_batch_inner(...)` 留在新文件。
- **调用方**：engine `retention.rs`（`delete_retention_time_slice`/`next_retention_timestamp`/`delete_time_range_batch`/`cleanup_orphaned_chunks`）、`strip.rs`、routes `data.rs`；全部经 `DatabaseManager` 调用，本片零改动。
- **数据与部署**：无 schema/migration/部署变化。测试只用临时 SQLite 与临时 Hybrid 根；不读真实用户库。
- **验证工具**：本片独立 Python runner 的纯文本核验与 47 个 exact；不调用旧 runner main，不改 049–055 冻结材料。
- **性能与资源约束**：SQL、事务顺序与查询形状原文保持；不新设性能 SLA，墙钟/RSS 仍 not-run。

## Constitution Check

规划前与设计完成后两次自查结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec 固定 SHA 与三个产品路径；全轮授权只覆盖行为保持、本地 Task 提交与有界 no-ff |
| 复用/兼容/恢复 | 原 `pub` 方法与调用形状；只原文归位，不引入 trait/wrapper/公开导出 |
| 录制/单writer/隐私/资源 | 被移函数只服务删除/驱逐/剥离/游标；writer、调度与隐私链字节固定；合成临时库合同 |
| 本地eval/平台 | stable 1.98、禁网临时根、现有缓存；engine 二进制宿主离线构建后沙箱执行，真实平台检查明确 not-run；043 仍 blocked |
| 需求/任务/验收 | T001 冻结 47 项 before；T002 相同 47 项 after；精确日志与全文验证，局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/056-db-retention/` 仅 spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py 和 evidence/manifest 与独占日志。没有新数据模型或外部合同，不生成 research/data-model/contracts 空壳；独立源码调查与备选判断直接记在本计划。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/src/db/maintenance.rs` | T002 删两段连续原块（160–1407、1801–2053） | 删除/保留组与 retention 测试移出；raw SQL、云上传、`repair_database`、planner、WAL/完整性/checkpoint、`backup_to`、`compact` 与其余测试原样 |
| `crates/screenpipe-db/src/db/retention.rs` | T002 新增 | 原 header、`use super::*;`、`impl DatabaseManager` 与 13 个函数原块，末尾 `#[cfg(test)] mod retention_tests` 装 5 项测试 |
| `crates/screenpipe-db/src/db/mod.rs` | T002 加一行 `mod retention;` | 既有导入与 re-export 零改动 |

## Implementation & Dependencies

### 结构判断与替代

`maintenance.rs` 含四个职责面：raw SQL 隐私门控、云归档上传跟踪（当前零 caller）、数据库健康维护（WAL/完整性/checkpoint/backup/compact/repair），以及删除/保留（time-range 删除、媒体驱逐、字节估算、重文本剥离、retention 游标、设备同步清理）。只有第四组具备零交叉边界：13 个方法不调用前三组，前三组也不调用它们，双向零引用；12 个已是 `pub`，迁入同级私有 Module 后路径不变。删除拟集中 Module 后，NULL 防御、anchor 迁移、`display_layout` 保留最新一条、bulk/non-bulk 双路径与游标跨流取值的实现知识仍须重新分散回 `maintenance.rs`，因此不是 pass-through；归位只改善 Locality，不宣称 Interface 缩小或 Depth 提升。

拒绝的替代：把云上传死面一起迁出会新增第四个私有 Module 且其零 caller 状态与删除策略无关（B1..B12 明确不在本项修）；把 `repair_database` 移走会让 `sqlite_architecture_invariants_test` 的 `online SQLite repair is disabled` 断言失去目标文件；新增 trait 或 wrapper 是纯增接口。

### T001：同一组 47 项合同与冻结 before

**db 集成测试（29 项，`-p screenpipe-db --test`）**

| binary | 数量 | 覆盖 |
|---|---|---|
| `orphan_chunk_null_poisoning_test` | 7 | NULL chunk 防御：删除、批删除、驱逐、字节估算、孤儿清理、设备删除 |
| `evict_media_null_chunk_test` | 2 | 全范围驱逐与跨范围跳过 |
| `semantic_storage_test` | 13 | 元素/语义写入与释放连接 |
| `storage_snapshots` | 5 | 快照、后台删除与读页租约 |
| `hybrid_storage` | 1 | `lean_retention_replaces_archived_details_and_preserves_search` |
| `sqlite_architecture_invariants_test` | 1 | `maintenance.rs` 不变量（`sqlite_lifecycle_has_one_owner_per_physical_database`） |

**db lib（4 项，`-p screenpipe-db --lib`）**：被移的 4 个 retention 测试。before 全名为 `db::maintenance::wal_maintenance_tests::<name>`，after 为 `db::retention::retention_tests::<name>`；runner 按 `names.json` 的 `before`/`after` 字段分别执行并核对，同名后缀不变。

**engine（4 + 10 项）**：`-p screenpipe-engine --test retention_lean_test` 4 项；`-p screenpipe-engine --lib` 前缀 `retention::tests::` 10 项。

冻结前 `build_host()` 曾用 `executables[-1]` 误取包内 bin 导致 before 失败，已改为只接受 `profile.test is True` 的测试产物；修正后重新冻结。

基线既有失败 `credential_readers_resolve_the_existing_os_vault_key` 不纳入合同：`543c4d475` 删除 `main.rs` 的 `store::read_startup_store(` 调用后未同步该测试读者清单，`main.rs` 与基线 blob 一致、宿主直跑同样红；它检查凭据读取路径而非 retention，本片不修，失败日志 `preflight-01.log` 原样保留，名单与理由记在 `names.json` 的 `baseline_red`。

db 组每项命令为 `cargo test --offline --locked -p screenpipe-db <selector> <完整名称> -- --exact --test-threads=1`，外层用 Seatbelt；输出必须恰有该名称一次成功、1 passed/0 failed/0 ignored。engine 用宿主离线 `cargo test --no-run --message-format=json` 取得二进制路径，再在 Seatbelt 内直接执行（engine 用前缀过滤整组，逐项 exact 复跑成本过高，改为一次过滤运行并在日志中固定总数）。拒绝零测试、错名、ignored、重复 summary、伪造 RESULT 和 Traceback。

**构建边界（沿用 055）**：`screenpipe-engine` 测试二进制链接 whisper.cpp；其 C++ build script 在禁网沙箱内会被 cargo 判脏并尝试调用宿主 `cmake`/`sccache`，实测失败。因此 runner 对 engine 两组执行「宿主离线 `--no-run` 构建 → Seatbelt 内直接执行二进制」，日志分别标注 `BUILD(host, offline):` 与 `RUN(sandbox):`。db 组仍是沙箱内 `cargo`。不把宿主构建写成沙箱内完成，也不因此跳过任何一组。

Runner 基于自身绝对 path 解析 ROOT、断言 baseline HEAD/branch/两原文件 blob，允许 T001 只增加 `specs/056-db-retention/`。固定全部已跟踪 `crates/screenpipe-db` 源码/tests/migrations、所有 workspace manifest/build.rs/根 Cargo.lock/.cargo/toolchain 以及 049–055 全部材料（排除三个将改的产品文件）。manifest 保存完整原 maintenance/mod、完整 expected parent/child/mod、runner/profile/preflight hash 与 47 项精确名单。先同组 preflight 以独占日志运行，成功后一次 freeze，再正式 before。冻结后不改 runner、manifest、测试或固定材料，立即提交 T001（同时更新 tasks/acceptance，不伪填自身 SHA）。

### T002：原文归位与同组 after

两个独占 marker，按位置切片，断言按原位插回可完整还原各基线文件：

- 生产块起点：唯一 `    pub async fn delete_time_range(\n`；起点前是 `raw_sql_rows` 收尾的 `    }\n\n`。
- 生产块终点：唯一 `        Ok(map.into_iter().map(|(mid, (f, a))| (mid, f, a)).collect())\n    }\n`；终点后是一个空行再接 `    // ====` 云上传 banner（该 banner 留在父文件）。
- 测试块起点：唯一 `    // Keep the two large latency fixtures from competing with each other;\n` 起始的三行（两行注释 + `LARGE_RETENTION_FIXTURE`）。
- 测试块终点：唯一 `        db.close().await;\n    }\n` 之前的 `retention_cursor_uses_all_streams_and_preserves_time_spelling` 收尾；终点后是一个空行再接 `    #[tokio::test]\n`。
- mod 声明：在唯一 `mod memories;\n` 后插入 `mod retention;\n`。

新文件结构：原三行 header + 空行 + `use super::*;` + 空行 + `impl DatabaseManager {` + 生产块 + `}` + 空行 + `#[cfg(test)]\nmod retention_tests {\n    use super::*;\n\n` + 测试块 + `}`。不格式化迁移源码、不翻译既有英文注释；`chrono::`、`std::collections::HashMap`、`tokio::sync::Notify`、`crate::storage::*` 等全限定写法原样保留。生产块内零 `use` 语句、零属性；外部依赖仅 `begin_immediate_with_retry`、`mutate_retention_elements`、`strip_archived_frame_details`、`DatabaseManager` 的 `pool`/`storage`、`DateTime`/`Utc`、`sqlx`、`debug!`/`error!` 与三个结果结构体，全部经 `use super::*;` 取得。测试块原导入 `DbConfig`、`Arc`、`Duration` 同样经二级 `use super::*;` 取得，`DeviceTier` 实测 0 次引用，不导入。

执行 verify → after → audit before/after，原 47 项全部通过后更新 acceptance/task/spec 并立即提交 T002。产品相对基线仅三个路径，其他材料固定。之后在既有本地集成授权内 no-ff 合入，再从新主线另建登记 worktree，只改总账和集成报告。C136 记 `slice` 的局部状态，不提升完整候选。

## Migration & Recovery

无用户数据或配置迁移，无 daemon/安装/启停。仅有源代码归位，原存储/读写恢复实现不变。合成临时库与临时 Hybrid 根的显式关闭重开是既有 fixture 行为，不证明断电恢复。不得修改 043 环境、全局构建设置或既有 migration。

## Validation Plan

所有命令由 Python subprocess 显式 `cwd=<本片绝对根>` 启动；不依赖默认 shell cwd。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..012 | `python3 -I -B specs/056-db-retention/scripts/checks.py self-check` | 原实现 | marker/可逆/47 项/拒绝伪输出自检通过 | acceptance |
| 预检 | 同 runner `preflight specs/056-db-retention/evidence/preflight-03.log` | 原实现，禁网临时根 | 47 项单轮成功，独占日志；`preflight-01.log`（基线既有红）与 `preflight-02.log`（runner 缺陷）原样保留 | preflight-03.log |
| 冻结 | 同 runner `freeze` | 原完整两文件及固定集合 | manifest 只创建一次，拒绝覆盖 | manifest.json |
| FR-001..012 | 同 runner `before specs/056-db-retention/evidence/before.log` | 原实现，manifest 不变 | 同 47 项单轮成功 | before.log |
| FR-008..010 | 同 runner `verify` | 三目标全文、固定文件 | 精确匹配、caller/旧证据无漂移 | acceptance |
| FR-001..012 | 同 runner `after specs/056-db-retention/evidence/after.log` | 三文件归位后的实现 | 同 47 项单轮成功 | after.log |
| FR-012 | 同 runner `audit-log <before 或 after 绝对日志路径>` | 只读历史本片日志 | 完整名单/顺序/唯一 RESULT，0 失败/忽略 | acceptance |
| 集成 | 双父/tree/merge-tree/限定路径与主 checkout WIP 状态及 hash | 实际主线，仅 Git/文件 | 产品树与已验收 feature 一致，WIP 不变；worktree 移除、分支保留 | 后续独立登记 |

隔离生成器来自 050，先校验 SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`；只 import 其函数，不执行其 main/freeze/tests，将其内存 ROOT 绑定为本片 ROOT 生成 profile，不改文件。禁所有网络，真实 HOME/Keychains 保护；只放行本片/既有 target/cache/toolchain 及必要祖先元数据，以及 ORT 静态库缓存。env 白名单不继承 provider 或服务凭据。每轮临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR。

**本片相对 055 的 runner 差异**：`lib_moved` 4 项的模块路径在归位前后不同（`db::maintenance::wal_maintenance_tests::` → `db::retention::retention_tests::`），因此 `names.json` 对每项保存 `name`/`before`/`after`，runner 在 before 与 after 分别用对应全名执行 `--exact`，并只断言同名后缀不变；其余组沿用 055 的逐项/按组执行与审计方式。

未运行：App/native/真实用户库/真实录制恢复、Windows/Linux、性能/RSS/积压/物理低盘/断电、真实 capture 与权限/PII 链。not-run 不冒充 blocked 或 passed；043 必需 native 仍 blocked。
