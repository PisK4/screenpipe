# Tasks: 连接存储职责归位

**Input**: `specs/131-connections-store/` 的 spec、plan、quickstart。
**Prerequisites**: 三份材料及需求质量16/16；实施前 analyze。
**代码基线**: `4492fda0e5843d35d3439d11a218af69a917d572`。

## Format & Evidence

只有 US1 两个严格串行任务，无空 setup/polish 或并行任务。每个 Task 实测及门槛全部通过，立即单独 commit；失败短路、不攒批、不把后任务产品混入前任务。勾选不替代实际日志。所有路径以下均相对仓库根。

## Phase 1: User Story 1 - 连接读写与实例调用兼容 (Priority: P1)

**Goal**: 集中独立存储规则，保持旧入口、原文/错误/恢复/隐私与调用方（FR-001–006）。
**Independent Test**: selfcheck、演练/before/after 同120全名21+99、fixed/protected全文与哈希、quickstart实际bytes逆转、精确范围及空白门槛。
**Dependencies**: T001 → T002。

- [x] T001 [US1] 在 `specs/131-connections-store/scripts/checks.py` 由130派生独立runner，绑定本片完整基线/分支/子路径与三marker；确定76+42+72原块、6接线、5处最小pub(super)、父1231/子195，完整逆变换；120全名与profile AST等于130。selfcheck拒绝零项/错名/重名/ignored/FAILED和缺项/重名列表，核日志捕获去尾空白。演练临时产品、实编译及同120实跑并finally恢复原父/移除临时子；仅成功后独占freeze重新fixed/protected，before同120逐项通过且产品零diff。更新本片 `evidence/investigation.md`、`evidence/analysis.md`、`evidence/acceptance.md`，保留manifest、rehearsal.log、before.log，勾本Task后核精确stage/全量空白/旧历史与主九WIP不变，立即独立commit。对应FR-001–006、SC-001–004；不得正式写产品或勾T002。
- [ ] T002 [US1] 仅用 `specs/131-connections-store/evidence/manifest.json` 机械写 `crates/screenpipe-connect/src/connections/mod.rs` 与新增 `crates/screenpipe-connect/src/connections/store.rs`；运行after同120全名/顺序/逐项及verify，记录 `evidence/after.log`。执行quickstart中不导入runner、不读取manifest的实际read_bytes独立逆变换，完整重建1415行/49813字节Git基线并核子在基线不存在。核fixed/protected/所有旧tests和caller/client/context、精确两产品+本spec范围、主九WIP和全量空白；更新spec状态与 `evidence/acceptance.md`，勾本Task，立即独立commit。对应FR-001–006、SC-001–004。沿用已授权本地no-ff后核双父/feature与merge tree/after产品blob/精确路径/WIP，再非force移除干净已合并worktree、保留branch，独立总账登记，不改历史或提升完整候选状态。
- [ ] T002 [US1] 仅用 `specs/131-connections-store/evidence/manifest.json` 机械写 `crates/screenpipe-connect/src/connections/mod.rs` 与新增 `crates/screenpipe-connect/src/connections/store.rs`；运行after同120全名/顺序/逐项及verify，记录 `evidence/after.log`。执行quickstart中不导入runner、不读取manifest的实际read_bytes独立逆变换，完整重建1415行/49813字节Git基线并核子在基线不存在。核fixed/protected/所有旧tests和caller/client/context、精确两产品+本spec范围、主九WIP和全量空白；更新spec状态与 `evidence/acceptance.md`，勾本Task，立即独立commit。对应FR-001–006、SC-001–004。沿用已授权本地no-ff后核双父/feature与merge tree/after产品blob/精确路径/WIP，再非force移除干净已合并worktree、保留branch，独立总账登记，不改历史或提升完整候选状态。

## Dependencies & Execution Order

T001 的产品必须恢复基线且独立commit完成，才允许T002。共同runner冻结后不改；无可并行机会，不分派。Task门槛失败立即停止并保留failed/blocked证据，不篡改名单/历史以接受结果。

运行环境与命令以plan/quickstart为准：stable1.98/offline/locked、既有绝对target与ORT、sccache4266、`/tmp/sp131-*` HOME/TMPDIR/data、显式env、Seatbelt130profile AST禁外网且真实HOME/Keychains保护；仅localhost合成mock/sccache。先核实际binary scoped列表父18/engine99、精确列表与ignored交集空，再exact单线程21+99。不许不可用时下载、换入口回退或跑native。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 / SC-001 | T002 | T001 expected/selfcheck/rehearse；T002独立bytes/全文 |
| FR-002 | T002 | T001实编译；T002同120/旧路径及片外hash |
| FR-003 / SC-002 | T002 | T001逆变换合同；T002实际bytes完整基线 |
| FR-004 / SC-003 | T001/T002 | 120名单/ignored/逐项输出，rehearsal/before/after日志 |
| FR-005 | T001/T002 | profile/env/fixed/protected/主WIP核验 |
| FR-006 / SC-004 | T001/T002 | 即时独立Task提交、后续集成登记 |

## Blocked & Remaining Work

初始：两个Task未运行；正式rehearse/before/after尚未执行，不冒称通过。无新增测试；双存储优先级/损坏恢复/双删完整矩阵仍未运行。真实服务/provider/凭据/Keychain/活动录制、App/native、多平台、性能not-run，043blocked不重试；不push/PR/发布/安装，不关闭C114/039。
