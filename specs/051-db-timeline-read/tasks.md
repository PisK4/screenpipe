# Tasks: 时间线读查询职责归位

**Input**: `specs/051-db-timeline-read/` 的spec、plan、quickstart。
**Prerequisites**: 上述文件；质量清单16/16，spec/plan/tasks只读一致性分析无阻断。
**代码基线**: `15d5a6bad291681cfc777c59712d2aea6267bf52`

## Format & Evidence

两个Task均属于US1，严格串行；每项满足下述证据后立即独立本地commit。没有空setup/polish任务，不分派。所有命令显式051cwd与feature环境，不持久化pointer。运行与文本检查不得以任务勾选代替；失败日志不覆盖，冻结不重做。提交带约定署名，不push/install/publish/delete worktree。

## Phase 1: User Story 1 - 回看同一时段仍得到相同时间线 (Priority: P1)

**Goal**: 保留现有时间线Interface及可观察结果，仅改善读侧规则Locality（FR-001–007）。
**Independent Test**: plan固定6新增+12既有=18项逐名exact before/after、完整三文件目标与固定hash核验。
**Dependencies**: T002依赖T001已成功提交；无并行任务。

- [X] T001 [US1] 在 `crates/screenpipe-db/tests/timeline_read_contract_test.rs` 新增plan所列六项合成合同；在 `specs/051-db-timeline-read/scripts/checks.py` 实现基线/原文可逆迁移/精确输出拒绝自检、已核050隔离profile、固定文件清单和独占日志；运行self-check、同18项preflight，一次freeze写 `evidence/manifest.json`，正式同18项before与audit成功，更新本目录 `acceptance.md`、spec/tasks后立即单独commit（FR-001–007、SC-001–003）。
- [X] T002 [US1] 只按manifest期望全文修改 `crates/screenpipe-db/src/db/frames.rs`、新建私有 `crates/screenpipe-db/src/db/timeline.rs` 并在 `crates/screenpipe-db/src/db/mod.rs` 增加声明；冻结runner verify全部文本与固定hash，同18项after及before/after audit成功，核写侧/caller/依赖/旧证据未变，更新本目录 `acceptance.md`、spec/tasks后立即单独commit（FR-001–007、SC-001–003）。

### T001执行要点

- 六项名字/断言、12既有完整名字以plan的18项表为唯一名单；不运行整个lib或无关测试binary。
- 所有fixtures在内存/临时SQLite，临时Parquet回归是既有测试；媒体只写路径字符串，不调用真实录制、服务、ffmpeg或凭据。
- runner只用stdlib，稳定1.98/既有target/offline/locked，显式环境、临时HOME/TMPDIR/data，Seatbelt禁全部网络与真实HOME/Keychains保护；不可用即blocked，不下载或放宽。
- freeze前允许修fixture/runner并保留失败日志；freeze后不改runner、manifest、测试、固定源码或日志，不重冻。preflight不是正式before，不合并轮次计覆盖。
- T001不改产品源码；成功后不等待T002一起提交。

### T002执行要点

- 顶部helper含原注释与连续读块原字节迁移，不手动格式化；父完整写侧不变，新Module只有原header/导入/helper/inherent impl，mod只加声明。
- 查询SQL、常量值、独立辅助预算、错误与资源释放保持；公共入口、caller、依赖、migration、049/050材料都不改。
- after只能新增独占日志，runner自身hash必须与T001冻结值相等；日志18指定成功、18exit0、单RESULT、无traceback。
- Task commit后只在局部验收通过的条件下本地no-ff产品集成；集成核主线分支/双父/tree/路径与实时WIP，独立总账登记不伪填自身SHA。

## Dependencies & Execution Order

`specify → plan → tasks → analyze → T001测试/冻结/before/commit → T002原文移动/after/commit → 局部no-ff产品集成 → 独立总账登记集成`。

没有并行机会：共享父源码、冻结状态与证据，顺序是合同的一部分。MVP就是US1完整局部，不用一个未验收的移动作为半成品交付。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 Interface/caller | T002 | T001固定caller，T002全文verify与同18项 |
| FR-002范围/排序/预算 | T002原文 | T001新增前三项及live index before，T002同组after |
| FR-003媒体/preview | T002原文 | T001媒体合同与既有Parquet before，T002同组after |
| FR-004音频/live | T002原文 | T001两新增与frameless/live before，T002同组after |
| FR-005保护/writer | T002仅移动 | T001固定全部DB与依赖，T002全文/固定hash；真实负载不外推 |
| FR-006逐Task/冻结 | T001、T002 | self-check/freeze/verify/audit、独占日志与各Task commit |
| FR-007隔离/边界 | T001、T002 | 环境/profile/工具链及日志，acceptance列not-run |
| SC-001–003 / US1 | T001、T002 | 同18项before/after与文本、caller、独占证据 |

## Blocked & Remaining Work

T001=`63647c24d4caa02abfa51487f18d7217b6716040`、T002局部实现与同组验收已完成；随后本地no-ff集成和独立总账登记仍需按实际SHA单独记录。preflight、before、after分别18/18单轮通过，不合并计数。C135完整调查仍pending，候选顶层状态不提升；App/native、真实用户库/录制、媒体/外部服务、多平台、实际性能/RSS/故障和完整隐私/权限链not-run。039整轮未完成；043原生blocked不由本片处理。
