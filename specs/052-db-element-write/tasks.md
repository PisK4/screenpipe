# Tasks: OCR/AX 元素写入职责归位

**Input**: `specs/052-db-element-write/` 的spec、plan、quickstart。
**Prerequisites**: `spec.md`、`plan.md`、16/16规格质量检查；实施前须只读analyze。
**代码基线**: `ee38bf9b9c276eed0a284810be0cef4d41bcaa30`

## Format & Evidence

本片只有两个串行[US1] Task，测试、冻结、文档和提交随各自交付合并，不造Setup/Polish空任务。完成一个Task立即独立本地commit，不能等两个完成一起提交。勾选不能替代`acceptance.md`的真实运行结果。

## Phase 1: User Story 1 - 记录可用与元素行为一致 (Priority: P1)

**Goal**: 按FR-001至FR-008归位元素写入Implementation而不改变调用、持久化与失败合同。
**Independent Test**: [plan.md](plan.md)列明的六新增lib合同+十既有测试，共16项同名exact before/after，以及完整目标/固定材料核验。
**Dependencies**: T001无前置实施任务；T002须T001已通过并提交。

- [X] T001 [US1] 在`crates/screenpipe-db/src/db/tests.rs`仅追加`mod element_write_contract;`，创建`crates/screenpipe-db/src/db/tests/element_write_contract.rs`实现plan固定六项：OCR混排/数字降级、AX字段/三态/栈、坏负载不丢主帧、RAISE(ABORT)后成功前缀与主帧进展、调用方rollback、temp库close/reopen；创建`specs/052-db-element-write/scripts/checks.py`，以四个唯一marker和可逆还原生成三文件全文目标，固定全部DB/迁移/测试/依赖/caller及049/050/051材料、测试接线和精确16名单；先self-check与禁网preflight，成功后一次freeze及正式before/audit。T001不得改frames/mod或caller。记录真实命令/状态/hash/限制到`specs/052-db-element-write/acceptance.md`，只在全部通过后勾本Task并立即独立本地commit（FR-001..008、SC-001..004）。

- [X] T002 [US1] 只按冻结manifest的完整expected目标写`crates/screenpipe-db/src/db/frames.rs`、`crates/screenpipe-db/src/db/mod.rs`、新`crates/screenpipe-db/src/db/element_write.rs`：原两入口及注释和原四个专用实现项归位，mod只删除原块并加私有声明；不格式化、不新增抽象、不扩大可见性。以同一runner执行verify、同名16exact after、before/after审计，固定文件/旧证据不变；记录T001真实SHA及本Task实际运行与未验边界到`specs/052-db-element-write/acceptance.md`，核spec/plan/tasks一致。全部成功后勾本Task并立即独立本地commit；失败则保留日志和未完成标记，不靠更改冻结物通过（FR-001..008、SC-001..004）。

## Dependencies & Execution Order

`T001: test → self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: manifest全文归位 → verify → after → audit → acceptance/commit`。

无[P]任务：共享测试、manifest和源文件，不并发、不分派。preflight、before、after是独立单轮各16项，不累加覆盖数。单次freeze；每份日志独占单句柄，不覆盖。原文移动的编译与私有import接线由after确认。

Task后依既有整轮授权做本地no-ff产品集成，核双父/tree/merge-tree/路径与主checkout WIP；然后新登记worktree维护总账，不在已消费产品分支继续写。保留051 slice，052另记局部，不关闭C135、根Module完整候选或039。不push、开PR、安装、发布或删worktree。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/007 调用兼容、原文范围 | T002 | T001固定完整目标/caller；T002全文verify与编译 |
| FR-002/003 OCR与AX字段/层级 | T002 | T001六合同中前两项及既有OCR4/AX1；T002同名after |
| FR-004/005 降级/部分成功/事务/重开 | T002 | T001坏负载/触发器失败/rollback/reopen四项；T002同名after |
| FR-006 单writer/先主帧/代际与隐私 | T002不改caller | T001固定caller、on_screen4、deferred1；T002逐字核验，不外推完整隐私链 |
| FR-008、SC-001..004 | T001、T002 | 两轮精确16项、固定文件/hash、独占日志、逐Taskcommit及acceptance |

## Blocked & Remaining Work

2026-11-27登记时文档勘误：原段误留“尚未实施、analyze待执行”的计划时点文字；实际只读analyze已通过，T001=`54721e5580b8b1442d3b72c27b750adb8ff0c95e`、T002=`945d30378bc0c2ab9dcdfd128c136515569f5d50`均已逐Task提交；同名16项before/after及完整目标核验通过，产品已以`67ecf5b8d0d8775f3a03086c96b904dc9bf85c2c`本地no-ff集成。详见[acceptance](acceptance.md)与[集成记录](../../docs/refactoring/052-integration-2026-11-27.md)。此处只更正文档状态，不改Task提交、runner、manifest、测试或日志，不新增Cargo轮次。

不运行真实Hybrid/用户库、App/native、Windows/Linux、墙钟/RSS、真实采集/媒体/服务/凭据、物理低盘/断电或完整PII/OS权限链。临时generation仅单fixture。043必需native继续blocked；局部通过不代表完整候选或039完成。
