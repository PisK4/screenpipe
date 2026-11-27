# Tasks: Browser pairing 内存状态职责归位

**Input**: 本目录 spec、plan、quickstart、evidence/investigation。
**Prerequisites**: spec/plan 已明确；实施前只读 analyze 与 requirements 16/16 门槛。
**代码基线**: `49a5b621da3c209a898d53cb866d0c5e83feb863`

## Format & Evidence

两 Task 均属 US1，严格串行；每项实际验证通过、记录与勾选后立即单独 commit，不攒批。勾选不代替实际验收。无独立空 setup/polish Task，无并行标记或分派。

## Phase 1: User Story 1 - 配对兼容且维护位置明确 (Priority: P1)

**Goal**: 原公开路径及行为不变，内存状态职责集中。
**Independent Test**: 精确99项、五负例、演练复原、单次freeze、before/after、实际bytes逆变换与固定/保护集合。
**Dependencies**: T001→T002。

- [X] T001 [US1] 在 `specs/128-browser-pairing-state/scripts/checks.py` 从127派生独立runner，固化188行/16可见性/6接线/父2458/子193/公开State复导出，sandbox_profile与check_output AST及99全名保持；执行selfcheck五负例、rehearse自动复原、再次selfcheck、单次freeze、preflight-01和正式before精确99，通过基线/调用方/固定保护哈希与范围空白审计，在 `specs/128-browser-pairing-state/evidence/acceptance.md` 记录实际身份/命令/结果与未测项，立即勾选并独立commit（FR-001–006，SC-001–004）。
- [X] T002 [US1] 只运行manifest write机械生成 `crates/screenpipe-engine/src/connections_api.rs` 与 `crates/screenpipe-engine/src/connections_api/browser_pairing_state.rs`，不手写产品正文；after同99、verify、独立bytes撤销16可见性/尾空行/header/use/父6接线还原完整基线，审计router/四tests后缀、公开State路径、其他产品和历史证据集合/哈希、精确范围及空白，通过后更新 `specs/128-browser-pairing-state/evidence/acceptance.md`、勾选并立即独立commit（FR-001–006，SC-001–004）。

## Dependencies & Execution Order

US1/T001→即时提交→US1/T002→即时提交。两个Task共用产品与证据状态，不能并行。验收后按既有授权本地no-ff、双父/已测tree/变化路径/产品/原9WIP核对，移除干净源worktree保留branch，再独立总账登记。剩余职责另作实测复核，不把本片升为完整候选或039完成。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/002，SC-001 | T001冻结结构、T002机械迁移 | 演练编译/公开路径接线/同99/全文逆变换 |
| FR-003，SC-003 | T001固定保护、T002范围 | manifest、verify、独立bytes、router/tests后缀 |
| FR-004，SC-002 | T001、T002 | 五负例及preflight/before/after同99日志 |
| FR-005 | T001、T002 | 白名单env、Seatbelt、既有缓存/sccache、日志隔离记录 |
| FR-006，SC-004 | T001、T002 | 实际acceptance、两次即时独立commit、局部集成记录 |

## Blocked & Remaining Work

T001已独立提交`678ece5db9167da007d31e984f43c23f87a907e2`；T002实测通过并随实际证据立即独立提交，无失败或blocked Task。真实挂钟TTL、完整HTTP/扩展端到端、真实活动/录制/凭据/服务、App/native、多平台和性能不运行，043继续blocked不重试。不push/PR/publish/install；原9WIP、旧子模块、imports/paths、共享类型/router/tests、依赖不动；不关闭R10/039。
