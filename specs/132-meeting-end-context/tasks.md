# Tasks: 会议结束上下文职责归位

**Input**: 本目录 spec、plan、quickstart。
**Prerequisites**: 规格质量 16/16；实施前须 analyze 无阻塞。
**代码基线**: `ec2adfab3663ceb4d9425590ff19b791bb591167`

## Format & Evidence

两任务同属 US1，严格串行。每个 Task 实测且范围/空白/WIP 门槛通过后立即独立 commit；不攒批，不把勾选当验收。不新设空 Setup/Polish 任务，不分派或并行。失败停止，日志保留，blocked 不勾选。

## Phase 1: User Story 1 - 固定可观察行为 (Priority: P1)

**Goal**: 补齐直接追加路径证据，冻结同名单基线。
**Independent Test**: selfcheck 结构/名单负例通过，rehearsal 与 before 各129逐名成功；演练恢复、before生产零diff。
**Dependencies**: 无未完成实施任务。

- [X] T001 [US1] 在 `crates/screenpipe-db/tests/meeting_context_append_test.rs` 新建单用例 `append_context_preserves_note_order_generation_and_switches`，用合成临时 SQLite/固定时间覆盖文本+文件、文本单独、文件单独、都空、append=false、原 note/标题/顺序/双换行/路径去重排序/窗外排除、duplicate 首代次与原因升级。在 `specs/132-meeting-end-context/scripts/checks.py` 建独立 runner，固定 base/branch/189行7087字节marker/876-196-397行目标，profile AST同131、严格binary artifact/list/ignored/exact和日志/名单负例；读取055历史engine115全名而不运行旧main。运行 `selfcheck`、独占 `rehearse evidence/rehearsal.log`（129实际构建运行，finally还原两父/移除自建子）、一次 `freeze`、正式 `before evidence/before.log`（DB14+engine115同129，零failed/ignored）；固定所有旧源码/tests/caller/历史证据，新测试与runner冻结后不变。验证生产零diff、主九WIP/范围/所有新旧文件空白，将版本/命令/结果记入本目录 `acceptance.md`，勾本任务后立即精确暂存本目录全部材料和新测试并单独提交。对应 FR-001..006、SC-001..004。

## Phase 2: User Story 1 - 原文归位并交付 (Priority: P1)

**Goal**: 三方法集中，旧 Interface 与观察结果不变。
**Independent Test**: after同129；独立实际字节恢复完整两个基线。
**Dependencies**: T001 已提交且所有证据真实通过。

- [X] T002 [US1] 仅运行冻结 runner 的 `write` 由 manifest 机械生成 `crates/screenpipe-db/src/db/{meetings.rs,meeting_context.rs,mod.rs}`：原189行块归位，父876行34637字节/子196行7347字节/mod397行17301字节，只有一条私有mod接线、零可见性/caller变更。执行正式 `after evidence/after.log` 同129全名/顺序/结果、`verify`、`quickstart.md` 独立实际read_bytes逆转两个完整基线及基线无子检查；核fixed/protected、新测试不变、主九WIP、精确范围和全量空白。把结果/被测HEAD与未提交产品diff/局部限制记入 `specs/132-meeting-end-context/acceptance.md`，同步spec状态并勾本任务后立即独立commit三产品与本片状态证据；提交后只读再核。后续按既有授权no-ff集成并核双父/tree/路径/产品/WIP，非force移除干净已合并worktree保留branch，独立总账只记局部。对应FR-001..006、SC-001..004。

## Dependencies & Execution Order

T001 → T001 commit → T002 → T002 commit → 本地集成/清理 → 独立总账。共享产品/manifest和基线，不存在可并行例子。MVP 就是 US1 的完整两Task，不把基线冻结单独报成产品交付。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001 / SC-002 | T002 | T001演练编译；T002可见性/方法/caller及engine编译 |
| FR-002 / SC-001 | T001,T002 | 原文可逆、旧offset与新追加测试，同129日志 |
| FR-003 / SC-001 | T001,T002 | 首代次/重复/开关/顺序，事务原文保持 |
| FR-004 / SC-001 | T001 | 新单用例迁前迁后同名单与哈希 |
| FR-005 / SC-004 | T001,T002 | profile AST、白名单env、隔离命令与日志；失败blocked |
| FR-006 / SC-003..004 | T001,T002 | 每Task提交、实际bytes逆转、范围/WIP/历史、集成身份 |

## Blocked & Remaining Work

T001、T002均已实测通过：rehearsal/before/after各129，正式verify及独立实际字节逆转通过；本地集成与独立总账随后进行。无本片已确认blocked。若target/ORT/sccache/Seatbelt/编译不可用，停止并如实记录，不切宿主、不下载、不缩名单。真实数据/OS检测/录制/App/native、其他平台、性能/低盘/断电与完整故障矩阵not-run，043持续blocked不重试。局部完成不提升C137五状态、不关闭039。
