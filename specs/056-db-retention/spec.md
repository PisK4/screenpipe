# Feature Specification: 内容生命周期删除/保留组职责归位

**Feature Branch**: `feature/refactor-056-db-retention`
**Created**: 2026-11-27
**Status**: Specified
**Input**: 承接039全仓职责重构，把`crates/screenpipe-db/src/db/maintenance.rs`中与 raw SQL、云归档上传跟踪、数据库健康维护零交叉的删除/保留实现集中到私有`db/retention.rs`；保持方法路径、SQL、事务、NULL 防御、anchor 迁移与游标语义。

## Baseline & Scope

- **代码基线**：`12c8dc7c5108e9a755c75c5209502aa905a7af73`（055 登记合入后的最新本地 Master-2），从当时最新本地 Master-2 创建独立 worktree；开始时 clean。主 checkout 其他会话的 `docs/features/*` WIP 不在本片。
- **所属阶段**：本地全开放版的行为保持结构重构，不增加采集或外发能力。
- **覆盖模块**：`crates/screenpipe-db/src/db/maintenance.rs` 的两段连续原文——
  - 第 160–1407 行（1-indexed，1248 行 / 53998 字节）：13 个方法（12 `pub async` + 私有 `delete_time_range_batch_inner`）；
  - 第 1801–2053 行（253 行 / 10539 字节）：`LARGE_RETENTION_FIXTURE`、4 个 retention 测试与私有 helper `check_retention_large_tree`。

  目标为新的私有 `db/retention.rs`；`db/mod.rs` 只增加一行 `mod retention;`。
- **来源与前序规格**：039 研究 `14b02b63481333ee5e86ba80f3468052b4eec810`；C136 调查证据 `docs/refactoring/evidence/g03-maintenance-setup-batch-review.md`；049–055 已各自产品集成并登记，本片不重跑它们的证据。
- **已确认决定**：删除/保留组与 raw SQL 组、云归档上传跟踪组、数据库健康维护组双向零引用；13 个方法中 12 个已是 `pub`，迁入同级私有 Module 后方法路径 `DatabaseManager::<name>` 完全不变，caller 一字不改。所需外部符号 `begin_immediate_with_retry`（`pub`，`db/setup.rs:1006`）、`storage::bulk::mutate_retention_elements`（`pub(crate)`）、`storage.strip_archived_frame_details`（`pub(crate)`，`storage/sealing.rs:19`）与 `DatabaseManager` 的 `pub pool` / `pub(crate) storage` 均已在当前可见性下可用，无需放宽。
- **待定事项**：无影响范围或安全策略的关键歧义；如果原文归位不能编译或冻结前发现合同与现实现不一致，先报告并修订未冻结计划，不静默改产品行为。
- **非目标**：不改删除/驱逐/剥离 SQL、事务顺序、`NOT IN (..., NULL)` 防御、anchor 迁移、`display_layout` 保留最新一条、bulk retention 路径、history 等待、retention 游标与错误；不移动 raw SQL 三件套与 `raw_sql_on_pool`/`raw_sql_rows`、4 个零 caller 云上传方法、`repair_database`、planner 统计、WAL/启动完整性/checkpoint 与三个 free helper、`backup_to`、`compact`；不删除死方法（B1..B12 不在本项修）；不新增 trait、抽象、配置或依赖；不改 schema/migration。不关闭 C136、`maintenance.rs` 所属候选或 039；不改 049–055 旧材料。不运行真实录制、真实用户库、真实服务、凭据、OS 授权或 App/native；不下载、分派、push、开 PR、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 删除、驱逐、剥离与 retention 结果不变，维护者能在一个文件里找到它 (Priority: P1)

用户点击"删除最近 15 分钟"、切换 lean 保留、或让自动 retention 到点时，被删的行、被驱逐的 mp4/wav/jpeg、被剥离的元素树与 `ui_events`、跨范围 anchor 的迁移去向、`display_layout` 保留下来的那一条，以及 retention 游标下一跳，都与重构前完全一致；含 NULL chunk 引用的帧不会让删除静默返回 0。维护者要改删除/保留策略时，只需读一个文件，不必在 raw SQL 与健康维护里翻找。

**Why this priority**: 删除/保留直接作用于用户录制数据，误删或漏删不可恢复；职责整理必须先锁定既有行为。

**Independent Test**: 对隔离的合成临时 SQLite 与临时 Hybrid 根，在迁移前后运行同组 47 项精确检查（db 6 个集成二进制 29 项 + 被移 4 项 lib 测试 + engine `retention_lean_test` 4 项 + engine `retention::tests` 10 项），并比对完整文本与固定文件。

**Acceptance Scenarios**:

1. **Given** 范围内帧引用范围外 anchor 的元素，**When** 执行任一路径的 time-range 删除，**Then** 元素迁到 `MIN(id)` 引用帧、`elements_ref_frame_id` 重写、新 anchor 的 ref 清空，元素不丢失。
2. **Given** 范围内存在 `video_chunk_id`/`audio_chunk_id` 为 NULL 的帧，**When** 执行删除、批删除、驱逐或字节估算，**Then** 仍收集到范围内全部文件路径，不因 `NOT IN (..., NULL)` 变 UNKNOWN 而返回 0。
3. **Given** 一个 chunk 的所有帧都在范围内，**When** 执行媒体驱逐，**Then** 该 chunk 写 `file_path=''`、`evicted_at`，快照写 `snapshot_path=NULL`；跨越范围的 chunk 原样保留。
4. **Given** 旧帧带元素树、`accessibility_tree_json`、`text_json` 与 `ui_events`，**When** 执行重文本剥离，**Then** 元素与 `ui_events` 被删、两个 JSON 清空，`full_text`/转录/memories 保留，FTS 同步，archived 计数计入 `frames_stripped`。
5. **Given** 一段范围内有多条 `display_layout` 行，**When** 执行 retention 时间片删除，**Then** 只保留范围内最新一条布局，其余表仍按批次删除；游标按全部流给出下一跳。

### Edge Cases

- 范围内无文件可删时返回 0 且不报错，仍清理孤儿 chunk。
- 自动 retention 在 `storage.is_some()` 时等待 `storage.history.write()`；closing 取消返回 `PoolClosed`。显式用户删除、本地删除、媒体驱逐不等待历史读页。
- 同一 anchor 被多个范围外帧引用时按 `MIN(id)` 选取，行为与基线一致。
- 被移测试模块路径由 `db::maintenance::wal_maintenance_tests::` 变为 `db::retention::retention_tests::`，这是本片批准的测试归位；生产方法路径不变。
- 合成临时库/临时 Hybrid 只证明相应 fixture，不外推真实录制、真实用户库、断电或性能。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 迁移后 12 个 `pub async fn` 与私有 `delete_time_range_batch_inner` 的签名、参数、返回类型与可见性逐字不变；`DatabaseManager::<name>` 调用路径与所有 caller 不变。
- **FR-002**: time-range 删除保持 `begin_immediate_with_retry` 事务边界、逐表删除顺序、孤儿 chunk 清理、返回结构体字段与错误类型。
- **FR-003**: 所有范围反连接保持显式排除 NULL 的 `frames.video_chunk_id` 与 `audio_transcriptions.audio_chunk_id`（#4843 防御），注释原文随代码迁移。
- **FR-004**: anchor 迁移保持把范围内被范围外帧引用的 anchor 元素移到 `MIN(id)` 引用帧、重写 `elements_ref_frame_id`、清空新 anchor 的 ref；bulk storage 下 `delete_time_range_batch_inner` 仍走 `mutate_retention_elements`，非 bulk 仍逐帧 DELETE。
- **FR-005**: `display_layout` 删除保持"范围内只保留最新一条"，`delete_retention_time_slice` 仍以 `range_start` 作为布局起点。
- **FR-006**: `evict_media_in_range` 保持"所有帧都在范围内才驱逐"、`file_path=''`/`evicted_at`/`snapshot_path=NULL` 写入、跨范围 chunk 原样；`estimate_evictable_bytes` 仍逐个 `tokio::fs::metadata` 求和且只统计存在的文件。
- **FR-007**: `strip_heavy_text_in_range` 保持先 `strip_archived_frame_details`、再删 elements、清两个 JSON、删 `ui_events`，保留 `full_text`/转录/memories，archived 计入 `frames_stripped`。
- **FR-008**: `maintenance.rs` 剩余代码不引用被移项；raw SQL、云上传、`repair_database`、planner 统计、WAL/启动完整性/checkpoint 与 free helper、`backup_to`、`compact` 原字节保留，其中 `repair_database` 仍留在该文件以满足架构不变量测试。
- **FR-009**: `db/mod.rs` 只增加一行私有 `mod retention;`，不新增 `pub`、不改既有导入与 re-export。
- **FR-010**: 本片只改三个产品路径（`db/maintenance.rs`、新增 `db/retention.rs`、`db/mod.rs`）；测试文件、迁移、caller、依赖与 049–055 材料保持原字节。
- **FR-011**: 已授权录制、单 writer、用户暂停/过滤、PII 释放、OS 授权与磁盘完整性保护全部保留；不新增后台工作或资源生命周期。
- **FR-012**: 以一次冻结的同组 47 项迁移前后验收、全文与固定文件核验交付；所有失败、blocked 及 not-run 保留，不由局部成功提高完整候选状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| time-range 删除 | `delete_time_range`/`_local`/`_batch`/`_batch_inner` 在同一事务内逐表删除并清理孤儿 chunk | 原文迁入私有 Module | 签名、SQL、事务、NULL 防御、错误不变 |
| 媒体驱逐 | `evict_media_in_range` 只驱逐全范围 chunk，写 `file_path=''` | 原文迁入私有 Module | 条件、写入字段、跨范围保留不变 |
| 字节估算 | `estimate_evictable_bytes` 对路径逐个 metadata 求和 | 原文迁入私有 Module | 只统计存在的文件不变 |
| 重文本剥离 | `strip_heavy_text_in_range` 先归档剥离再删元素/JSON/ui_events | 原文迁入私有 Module | 顺序、保留字段、FTS 同步不变 |
| retention 游标 | `delete_retention_time_slice`/`next_retention_timestamp` 以全部流与时间拼写取下一跳 | 原文迁入私有 Module | 游标语义与 `range_start` 布局起点不变 |
| 设备同步清理 | `delete_by_machine_id`/`count_by_machine_id` 按机器删/计数 | 原文迁入私有 Module | 返回结构与 NULL 防御不变 |
| 调用面 | 13 个方法经 `DatabaseManager` 由 engine `retention.rs`、routes `data.rs` 等调用 | 路径不变 | 零 caller 改动 |
| 测试归属 | 5 项 retention fixture/测试在 `wal_maintenance_tests` | 迁入新文件 `#[cfg(test)] mod retention_tests` | 测试体字节不变，模块路径按批准变更 |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动源代码，不迁移用户数据、配置或历史记录；无数据格式升级或回退。
- **恢复要求**：合成临时库/临时 Hybrid 上的显式关闭重开沿用既有 fixture；真实断电、物理坏盘或完整崩溃恢复不由这些 fixture 证明。
- **数据保护**：不得删除或改写已执行 migration，不移动、清空或覆盖用户数据。
- **安全边界**：已授权录制不被后台工作阻塞，SQLite 保持单 writer；OS 授权、暂停/过滤、PII 释放和磁盘完整性保护均不改，不读取真实用户数据库或 Keychains。

### Key Entities

- **frame**：`frames` 表一行，含 `timestamp`、`video_chunk_id`（可 NULL）、`elements_ref_frame_id`、`accessibility_tree_json`/`text_json`。
- **video/audio chunk**：被驱逐单位，`file_path`/`evicted_at`/`snapshot_path` 由驱逐写入。
- **element**：`elements` 表中挂在 frame 下的树节点，anchor 迁移时被搬到引用帧。
- **retention 游标**：`next_retention_timestamp` 返回的下一跳时间，跨全部流取值。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`；冻结 manifest 与独占原始日志在 `evidence/`。
- **对应关系**：FR-002..007 由 `orphan_chunk_null_poisoning_test`、`evict_media_null_chunk_test`、`semantic_storage_test`、`storage_snapshots`、`hybrid_storage::lean_retention_*`、engine `retention_lean_test`、engine `retention::tests` 与迁移后的 4 项 lib 测试承接；FR-001/008/009 由全文核验与 `cargo check` 承接；FR-010 由固定文件 hash 承接；FR-012 由精确日志、逐 Task 提交与 audit 承接。
- **环境要求**：stable Rust/Cargo 1.98、offline/locked、既有 target/cache、临时 HOME/TMPDIR/data、显式 env 白名单；复用已核 SHA 的 050 Seatbelt 生成器，禁止全部网络及真实 HOME/Keychains 读取。仅合成临时 SQLite 与临时 Hybrid 根；不读真实用户库。
- **构建与执行边界**：`screenpipe-db` 的检查在 Seatbelt 内用 `cargo` 完成。`screenpipe-engine` 测试二进制依赖 whisper.cpp 的 C++ build script，该脚本在禁网沙箱内会被判脏并尝试调用宿主 `cmake`/`sccache`，因此先在**沙箱外**用同一白名单 env 与 `CARGO_NET_OFFLINE=true` 离线构建（`--no-run`），再在 Seatbelt 内**直接执行**已构建的测试二进制。构建与执行在日志中分别标注，不把沙箱外构建写成沙箱内完成。
- **完成条件**：适用检查真实运行并记录版本、命令、退出码和范围；冻结后不改 runner/manifest/固定文件。T001 before 成功立即独立 commit，T002 after 成功立即独立 commit；集成与总账另核，不 push 或安装。

## Assumptions

- 全仓 `git grep` 确认 13 个方法只在 `maintenance.rs` 定义；块内不引用父文件任何保留定义，父文件剩余代码（含剩余测试）不引用 13 个方法；被移 5 项测试不引用 maintenance 模块级项。
- 同级私有 Module 通过 `use super::*;` 可访问父 Module 的私有导入、宏与 `DatabaseManager` 私有字段；二级 `use super::*;` 传递可见性已用最小 rustc 样例验证；实际编译由 after 证据确认，不以假设代替运行。
- 本片不改变用户可见行为，所以不改功能说明和索引；只更新 SDD 与独立重构总账。性能、实机、真实录制恢复与完整隐私/权限链保持 not-run，043 的 native blocked 不由此解除。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 同组 47 项精确检查在归位前后各全部通过，零失败、零忽略、零空跑；preflight、before、after 各为独立单轮，不相加（FR-001 至 FR-011）。
- **SC-002**: anchor 迁移、NULL chunk 防御、媒体驱逐、重文本剥离、布局保留与 retention 游标结果与基线一致（FR-003 至 FR-007）。
- **SC-003**: `cargo check -p screenpipe-db` 在 before 与 after 各成功一次；生产差异只在三个产品路径，`db/mod.rs` 零新增 `pub`，所有固定材料字节不变（FR-008 至 FR-010）。
- **SC-004**: 证据逐项区分运行通过、未运行与阻塞；只登记局部实施/验收/集成，不把完整候选或 039 写成已完成（FR-012）。
