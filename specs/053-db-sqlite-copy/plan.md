# Implementation Plan: SQLite 物理 copy/compact 职责归位

**Branch**: `feature/refactor-053-sqlite-copy` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/053-db-sqlite-copy/spec.md`
**代码基线**: `579ac9a1dcdc21740ab28a1a08996cde10ded1ca`；与spec相同，尚无产品diff。

## Summary

把`storage/lifecycle.rs`中唯一不参与迁移编排的SQLite物理copy/compact实现（`compact_candidate`、`live_index_bytes`、`copy_sqlite`）逐字迁入私有`storage/sqlite_copy.rs`，`storage/mod.rs`加一行私有声明，`storage/maintenance.rs`只改import与三处调用前缀。保留全部签名、SQL、锁、步进、deadline、同步与错误文案；先冻结11项既有精确测试，再机械移动，两个Task逐个提交。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/storage/{lifecycle,mod,maintenance}.rs`与新增`storage/sqlite_copy.rs`。
- **语言与依赖**：现有Rust 2021、SQLx、tokio、fs2、libsqlite3-sys；无新增依赖。稳定Rust/Cargo 1.98，offline/locked，复用`.claude/worktrees/feature+atomic-text-writer/target`；无原生构建。
- **Interface**：三个函数签名逐字不变——
  - `pub(super) async fn compact_candidate(index: &Path, storage: &std::sync::Arc<HybridStorage>) -> Result<(), sqlx::Error>`
  - `pub(super) async fn live_index_bytes(conn: &mut sqlx::SqliteConnection) -> Result<u64, sqlx::Error>`
  - `pub(super) async fn copy_sqlite(pool: SqlitePool, destination: PathBuf, timeout_secs: u64) -> Result<(), sqlx::Error>`
- **调用方**：仅`storage/maintenance.rs`：`:286 live_index_bytes`、`:329 compact_candidate`、`:397 copy_sqlite`；`compact_candidate`内部自调`live_index_bytes`。`lifecycle::table_receipts`（`:315`、`:317`）与`lifecycle`其它用法不变。
- **数据与部署**：无schema/migration/部署变化。测试只用临时SQLite与临时Hybrid目录；不读真实用户库。
- **验证工具**：本片独立Python runner的纯文本核验及11个Cargo exact；不调用旧runner main，不改049/050/051/052冻结材料。
- **性能与资源约束**：256页backup步进、deadline、VACUUM INTO、磁盘预留原文保持；不新设性能SLA，墙钟/RSS/物理低盘/断电仍not-run。

## Constitution Check

规划前与设计完成后两次自查结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec固定SHA与四个产品路径；全轮授权只覆盖行为保持、本地Task提交与有界no-ff |
| 复用/兼容/恢复 | 原`pub(super)`签名与调用形状；只原文归位，不引入trait/wrapper/公开导出 |
| 录制/单writer/隐私/资源 | 三函数只服务离线compact/export；writer、调度与隐私链字节固定；合成磁盘预留失败/取消/重开合同 |
| 本地eval/平台 | stable1.98、禁网临时根、现有缓存；本片无需App/native，真实平台检查明确not-run；043仍blocked |
| 需求/任务/验收 | T001冻结11项before；T002相同11项after；精确日志与全文验证，局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/053-db-sqlite-copy/`仅spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py和evidence/manifest与独占日志。没有新数据模型或外部合同，不生成research/data-model/contracts空壳；独立源码调查与备选判断直接记在本计划。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/src/storage/lifecycle.rs` | T002删两个连续原块 | copy/compact三函数移出；migration/journal/parity/manager与内联测试原样；`:1763`的`use sqlx::Connection;`保留 |
| `crates/screenpipe-db/src/storage/sqlite_copy.rs` | T002新增 | 原header、最小import、三函数原块 |
| `crates/screenpipe-db/src/storage/mod.rs` | T002加一行`mod sqlite_copy;` | 8 fn + 3 type re-export零改动 |
| `crates/screenpipe-db/src/storage/maintenance.rs` | T002改import一行+三处前缀 | `table_receipts`两处不变 |

## Implementation & Dependencies

### 结构判断与替代

`lifecycle.rs`含五个职责面：migration journal/阶段编排、logical parity/receipt、SQLite文件级copy/compact、`DatabaseManager` storage方法、内联receipt oracle测试。只有copy/compact组具备零交叉边界：三函数只被`maintenance.rs`的compact/export使用，与migration/parity/manager无互相调用，且已是`pub(super)`，迁入私有Module不需要改re-export或放宽可见性。删除拟集中Module后，VACUUM INTO、256页backup、deadline、磁盘预留这些实现知识仍须重新分散回migration编排文件，因此不是pass-through；归位只改善Locality，不宣称Interface缩小或Depth提升。

拒绝的替代：把parity拆出需放宽`source_identity`/`verification_frame_batch`等私有helper到`pub(super)`并改多个sibling import，接口扰动大于收益；把整个lifecycle拆成多个Module会破坏migration与parity的共享helper；为此新增wrapper或trait是纯增接口。

### T001：同一组11项合同与冻结before

三项`--lib`（`storage::lifecycle::tests::`）：

| 名称 | 覆盖 |
|---|---|
| `migration_search_term_uses_fts_safe_unicode_words` | 剩余parity搜索词oracle原样 |
| `parity_includes_domain_payload_columns_and_minimum_rowids` | 剩余parity哈希原样 |
| `streaming_parity_matches_existing_receipts_for_every_storage_class` | 剩余流式parity原样 |

八项集成测试（`-p screenpipe-db`）：

| binary | 名称 | 覆盖 |
|---|---|---|
| `storage_compaction` | `tests::failed_preflight_keeps_database_usable_and_persists_cause` | `live_index_bytes` + 磁盘预留失败路径 |
| `storage_compaction` | `tests::cancellation_rejects_a_journal_that_aliases_the_authoritative_index` | maintenance cancel守卫 |
| `storage_compaction` | `tests::cancellation_recovers_a_preflight_marker_from_an_older_cli` | maintenance cancel清理 |
| `hybrid_storage` | `tests::compact_and_legacy_export_preserve_logical_records` | `compact_candidate` + `copy_sqlite` |
| `hybrid_storage` | `tests::legacy_exports_can_be_migrated_again` | `copy_sqlite` + 再迁移 |
| `bulk_storage` | `tests::bulk_backup_export_and_snapshot_leases_preserve_records` | `copy_sqlite`（含lease） |
| `bulk_storage` | `tests::element_parent_order_and_export_preserve_complete_transactions` | `copy_sqlite` |
| `in_place_migration` | `tests::reuses_index_and_preserves_history_and_compact_backup` | `copy_sqlite` |

每项命令为`cargo test --offline --locked -p screenpipe-db <selector> <完整名称> -- --exact --test-threads=1`，外层用Seatbelt；输出必须恰有该名称一次成功、1 passed/0 failed/0 ignored。拒绝零测试、错名、ignored、重复summary、伪造RESULT和Traceback。

**engine级测试的范围决定**：C145调查里列的`screenpipe-engine --test storage_compaction_api`整个binary唯一测试带`#[ignore = "explicit API parity and timing acceptance"]`，无法以`--exact`正常命中；`retention_lean_test::compact_returns_free_pages_to_the_os_after_deletion`调用的是`DatabaseManager::compact`（VACUUM），不经`storage::compact`/`export_sqlite`。两者都不覆盖被移代码，因此不纳入本片11项；此决定写在acceptance，不把跳过说成通过。

Runner基于自身绝对path解析ROOT、断言baseline HEAD/branch/三原文件blob，允许T001只增加`specs/053-db-sqlite-copy/`。固定全部已跟踪`crates/screenpipe-db`源码/tests/migrations、所有workspace manifest/build.rs/根Cargo.lock/.cargo/toolchain、相关caller以及049/050/051/052全部材料（排除三个将改的产品文件）。manifest保存完整原lifecycle/mod/maintenance、完整expected parent/child/mod/maintenance、runner/profile/preflight hash和11项精确名单。先同组preflight以独占日志运行，成功后一次freeze，再正式before。冻结后不改runner、manifest、测试或固定材料，立即提交T001（同时更新tasks/acceptance，不伪填自身SHA）。

### T002：原文归位与同组after

四个独占marker，按位置切片，断言按原位插回可完整还原各基线文件：

- lifecycle块A：`/// Compact a closed, inactive candidate with one destination-sized scratch`起，至`fn quote(name: &str) -> String {`前（含两函数与doc，共66行，末尾带空行）。
- lifecycle块B：`/// Owns the source connection and snapshot on the blocking thread, including`起，至`use sqlx::Connection;`前（含`copy_sqlite`与doc，共76行，末尾带空行）。
- mod声明：在唯一`pub(crate) mod sql;`后插入`mod sqlite_copy;`。
- maintenance import：唯一`    checked_path, diagnostics, durable_json, lifecycle, storage_error, sync_directory,`整行替换为含`sqlite_copy`的版本；三处`lifecycle::`前缀各自唯一替换。

新文件结构：原三行header + 最小import（`use super::{storage_error, sync_directory, HybridStorage};`、`use sqlx::{Connection, SqlitePool};`、`use std::path::{Path, PathBuf};`）+ 块A + 块B。不格式化迁移源码、不翻译既有英文注释；`fs2::`、`libsqlite3_sys::`、`super::bulk`、`super::faults`、`super::sync_file`、`super::diagnostics`保持原路径写法。

执行verify → after → audit before/after，原11项全部通过后更新acceptance/task/spec并立即提交T002。产品相对基线仅四个路径，其他材料固定。之后在既有本地集成授权内no-ff合入，再从新主线另建登记worktree，只改总账和集成报告。C145记`slice`/`additional_slices`的局部状态，不提升完整候选。

## Migration & Recovery

无用户数据或配置迁移，无daemon/安装/启停。仅有源代码归位，原存储/读写恢复实现不变。合成磁盘预留失败与取消清理是临时目录中的既有CLI行为，不是物理故障模拟；显式关闭重开不证明断电恢复。不得修改043环境、全局构建设置或既有migration。

## Validation Plan

所有命令由Python subprocess显式`cwd=<本片绝对根>`启动；不依赖默认shell cwd。

| 需求/场景 | 精确命令或操作 | 环境与fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..008 | `python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py self-check` | 原实现 | marker/可逆/11项/拒绝伪输出自检通过 | acceptance |
| 预检 | 同runner `preflight specs/053-db-sqlite-copy/evidence/preflight-03.log` | 原实现，禁网临时根 | 11 exact单轮成功，独占日志 | preflight-03.log |
| 冻结 | 同runner `freeze` | 原完整三文件及固定集合 | manifest只创建一次，拒绝覆盖 | manifest.json |
| FR-001..006 | 同runner `before specs/053-db-sqlite-copy/evidence/before.log` | 原实现，manifest不变 | 同11 exact单轮成功 | before.log |
| FR-001/007 | 同runner `verify` | 四目标全文、固定文件 | 精确匹配、caller/旧证据无漂移 | acceptance |
| FR-001..006 | 同runner `after specs/053-db-sqlite-copy/evidence/after.log` | 四文件归位后的实现 | 同11 exact单轮成功 | after.log |
| FR-008 | 同runner `audit-log <before或after绝对日志路径>` | 只读历史本片日志 | 完整名单/顺序/唯一RESULT，0失败/忽略 | acceptance |
| 集成 | 双父/tree/merge-tree/限定路径与主checkout WIP状态及hash | 实际主线，仅Git/文件 | 产品树与已验收feature一致，WIP不变 | 后续独立登记 |

隔离生成器来自050，先校验SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`；只import其函数，不执行其main/freeze/tests，将其内存ROOT绑定为本片ROOT生成profile，不改文件。禁所有网络，真实HOME/Keychains保护；只放行本片/既有target/cache/toolchain及必要祖先元数据。env白名单不继承provider或服务凭据。每轮临时HOME/TMPDIR/SCREENPIPE_DATA_DIR。日志独占`open('x')`、单句柄，超时/异常保留原输出。

未运行：App/native/真实用户库/真实迁移恢复、Windows/Linux、性能/RSS/积压/物理低盘/断电、真实capture与权限/PII链。not-run不冒充blocked或passed；043必需native仍blocked。
