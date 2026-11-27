# Feature Specification: SQLite 物理 copy/compact 职责归位

**Feature Branch**: `feature/refactor-053-sqlite-copy`
**Created**: 2026-11-27
**Status**: Specified
**Input**: 承接039全仓职责重构，把`storage/lifecycle.rs`中唯一具备零交叉边界的SQLite文件级copy/compact实现集中到私有`storage/sqlite_copy.rs`；保持调用方、SQL、事务、锁、同步与失败语义。

## Baseline & Scope

- **代码基线**：`579ac9a1dcdc21740ab28a1a08996cde10ded1ca`，从当时最新本地Master-2创建独立worktree；开始时clean。主checkout其他会话的`docs/features/*` WIP不在本片。
- **所属阶段**：本地全开放版的行为保持结构重构，不增加采集或外发能力。
- **覆盖模块**：`crates/screenpipe-db/src/storage/lifecycle.rs`中连续的两个块——`compact_candidate`与`live_index_bytes`（:1395-1459，含doc）以及`copy_sqlite`（:1687-1761，含doc）；目标为同一个私有`storage/sqlite_copy.rs`。`storage/mod.rs`只增加`mod sqlite_copy;`；`storage/maintenance.rs`只在import中增加`sqlite_copy`并把三处调用前缀由`lifecycle::`改为`sqlite_copy::`。
- **来源与前序规格**：039研究`14b02b63481333ee5e86ba80f3468052b4eec810`；C145调查证据`docs/refactoring/evidence/g03-search-lifecycle-batch-review.md`；051/052已产品集成并各自登记，本片不重跑它们的证据。
- **已确认决定**：这三个函数是lifecycle.rs中唯一不参与迁移/journal/parity/manager编排的一组；它们只被`storage/maintenance.rs`的compact与export路径使用，彼此只在`compact_candidate → live_index_bytes`一处内部调用。迁出后不需要改任何re-export或可见性。保留原有`pub(super)`、SQL、256页backup步进、deadline、VACUUM INTO、磁盘预留、锁/同步/日志与错误文案。两个Task依次冻结合同、原文归位；每Task完成立即本地commit，局部验收后no-ff集成并独立登记。
- **待定事项**：无影响范围或安全策略的关键歧义；如果原文归位不能编译或冻结前发现合同与现实现不一致，先报告并修订未冻结计划，不静默改产品行为。
- **非目标**：不移动或拆分migration、journal、parity、`DatabaseManager`方法、`TableParity`/`source_identity`/`verification_frame_batch`等；不改`storage/mod.rs`的8个free fn与3个type re-export；不放宽任何可见性；不改`lifecycle.rs`中部仍被剩余代码使用的`use sqlx::Connection;`；不改SQL、事务、阶段顺序、journal/descriptor写入、锁、sync、错误或日志；不删除任何方法；不新增测试文件、抽象、配置或依赖。不关闭完整C145、lifecycle.rs所属候选或039；不改049/050/051/052旧材料。不运行真实录制、迁移、服务、凭据、OS授权或App/native；不下载、分派、push、开PR、安装、发布或删除worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 压缩与导出结果不变，记录仍可用 (Priority: P1)

维护者在执行存储压缩或导出旧格式副本时，压缩后的索引仍保留全部已提交记录与搜索能力，导出文件仍能被重新打开并再次迁移；磁盘不足、超时或中断时的保留与报错行为与重构前一致。维护者可以在一个文件里找到全部SQLite物理copy/compact知识，不再在migration编排文件中翻找。

**Why this priority**: 压缩会替换权威索引，导出会产出用户可带走的副本；两者都在数据关键路径上，职责整理必须先锁定既有行为。
**Independent Test**: 对隔离的合成临时SQLite与临时Hybrid目录，在迁移前后运行同名11项精确检查，比较压缩前后逻辑记录/搜索、导出文件可读性、磁盘不足失败与恢复、取消与恢复；完整文本核验确保只归位已确定实现。

**Acceptance Scenarios**:

1. **Given** 一个已封存payload的临时Hybrid库，**When** 执行压缩，**Then** 新索引的代际变化、payload目录不变、旧索引移除，逻辑记录与搜索结果与压缩前一致。
2. **Given** 同一Hybrid库，**When** 导出为legacy SQLite，**Then** 导出文件以Sqlite模式打开、搜索与payload与源一致，且可被再次迁移并保留记录。
3. **Given** 磁盘预留大于可用空间，**When** 执行压缩，**Then** 在`compact_copy_preflight`阶段失败、保留源索引与数据库可用性、持久化失败原因，不产生候选目录。
4. **Given** 存在未激活的maintenance journal，**When** 取消，**Then** 已知scratch文件被清理、未知文件保留、权威索引字节不变、逻辑记录不变。
5. **Given** 导出目标父目录不存在或目标已存在，**When** 导出，**Then** 仍按原错误路径失败，不覆盖既有文件、不产生半成品副本。

### Edge Cases

- 空库、仅secrets的旧库、含FTS虚拟表与`elements`表的库沿用既有compact/export路径，不重解释。
- 压缩时源索引带只读连接遗留的WAL：仍以`journal_mode=DELETE`打开并checkpoint后替换。
- 导出时源连接在阻塞线程上被独占，异步调用被取消不泄漏borrowed handle。
- `disk_reserve_bytes`为0或`u64::MAX`沿用既有预留计算与失败文案。
- 临时库重开与一次临时Hybrid生成只证明相应fixture，不外推真实迁移、故障盘、断电或性能。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 迁移后`compact_candidate`、`live_index_bytes`、`copy_sqlite`的签名、参数、返回类型与`pub(super)`可见性逐字不变，唯一调用方`storage/maintenance.rs`的调用形状不变。
- **FR-002**: 压缩路径保持VACUUM INTO到`.compacting.sqlite`、先按live page数加预留检查可用空间、`journal_mode=DELETE`打开、关闭后sync文件/rename/sync目录、失败保留源。
- **FR-003**: 导出路径保持SQLite backup API、256页步进、deadline超时返回`SQLITE_INTERRUPT`、目标由本线程独占、完成后sync文件与目录。
- **FR-004**: 迁移与journal/parity/manager行为零变化；`lifecycle.rs`剩余代码不引用被移项，`use sqlx::Connection;`保留给其既有使用者。
- **FR-005**: `storage/mod.rs`的公开Interface（8个free fn + 3个type）与所有re-export保持原字节；新Module为私有，不新增`pub`。
- **FR-006**: 已授权录制、单writer、用户暂停/过滤、PII释放、OS授权与磁盘完整性保护全部保留；不新增后台工作或资源生命周期。
- **FR-007**: 本片只改四个产品路径（`lifecycle.rs`、新增`sqlite_copy.rs`、`mod.rs`、`maintenance.rs`）；测试文件、迁移、caller、依赖与049/050/051/052材料保持原字节。
- **FR-008**: 以一次冻结的同组11项迁移前后验收、全文与固定文件核验交付；所有失败、blocked及not-run保留，不由局部成功提高完整候选状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| compact | `compact_candidate`用`VACUUM INTO`，先查`live_index_bytes`与`fs2::available_space`，失败报`insufficient compact scratch reserve`并保留源 | 原文迁入私有Module | 签名、SQL、错误文案、sync顺序不变 |
| export | `copy_sqlite`在`spawn_blocking`内持`LockedSqliteHandle`，256页一步，deadline转`SQLITE_INTERRUPT` | 原文迁入私有Module | 签名、unsafe块、页步进、deadline不变 |
| live bytes | `live_index_bytes`用`pragma_page_count/freelist_count/page_size`算live页 | 与compact同文件 | SQL与`u64::try_from`映射不变 |
| 调用面 | `maintenance.rs:286/329/397`三处`lifecycle::`；`table_receipts`两处不变 | 三处改`sqlite_copy::` | import只增`sqlite_copy`一项 |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动源代码，不迁移用户数据、配置或历史记录；无数据格式升级或回退。
- **恢复要求**：合成磁盘预留失败保留源并持久化原因；取消清理已知scratch并保留未知文件；显式关闭重开临时库结果不变。真实断电、物理坏盘或完整崩溃恢复不由这些fixture证明。
- **数据保护**：不得删除或改写已执行migration，不移动、清空或覆盖用户数据。
- **安全边界**：已授权录制不被后台工作阻塞，SQLite保持单writer；OS授权、暂停/过滤、PII释放和磁盘完整性保护均不改，不读取真实用户数据库或Keychains。

### Key Entities

- **权威索引**：`storage.json`描述的当前代际`index.sqlite`；压缩只在其非活动时被替换。
- **候选与scratch**：`.compacting.sqlite`与`storage-maintenance.json`描述的一次压缩尝试。
- **导出副本**：由backup API产出、可独立打开或再次迁移的legacy SQLite文件。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 同名11项独立检查在归位前后各全部通过，零失败、零忽略、零空跑；preflight、before、after各为独立单轮，不相加（FR-001至FR-006）。
- **SC-002**: 压缩后代际/payload/旧索引状态、逻辑记录与搜索，导出文件的可读性与再迁移结果，与基线一致（FR-002、FR-003）。
- **SC-003**: `cargo check -p screenpipe-db`在before与after各成功一次；生产差异只在四个产品路径，`storage/mod.rs`的re-export零改动、零新增`pub`，所有固定材料字节不变（FR-001、FR-005、FR-007）。
- **SC-004**: 证据逐项区分运行通过、未运行与阻塞；只登记局部实施/验收/集成，不把完整候选或039写成已完成（FR-008）。

## Acceptance Evidence

- **证据记录**：本目录`acceptance.md`；冻结manifest与独占原始日志在`evidence/`。
- **对应关系**：FR-002/003由压缩与导出既有回归承接；FR-004由`--lib`三项parity/搜索词既有测试与全文核验承接；FR-005/007由`mod.rs`与固定文件hash承接；FR-001/006由caller原文固定与`cargo check`承接；FR-008由精确日志、逐Task提交与audit承接。
- **环境要求**：stable Rust/Cargo 1.98、offline/locked、既有target/cache、临时HOME/TMPDIR/data、显式env白名单；复用已核SHA的050 Seatbelt生成器，禁止全部网络及真实HOME/Keychains读取。仅内存/临时SQLite与临时Hybrid目录；不读真实用户库。
- **完成条件**：适用检查真实运行并记录版本、命令、退出码和范围；冻结后不改runner/manifest/固定文件。T001 before成功立即独立commit，T002 after成功立即独立commit；集成与总账另核，不push或安装。

## Assumptions

- 全仓`git grep`确认三个函数只在`lifecycle.rs`定义、只在`maintenance.rs`调用，`compact_candidate`内部自调`live_index_bytes`。
- 同级私有Module可访问父Module的私有项（`super::faults`、`super::sync_file`、`super::bulk`），不需要放宽可见性；实际编译由after证据确认，不以假设代替运行。
- 本片不改变用户可见行为，所以不改功能说明和索引；只更新SDD与独立重构总账。性能、实机、真实迁移恢复与完整隐私/权限链保持not-run，043的native blocked不由此解除。
