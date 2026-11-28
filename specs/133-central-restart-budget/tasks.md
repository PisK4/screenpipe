# Tasks: 中央音频 handler 重启预算归位

**Input**: 本目录spec/plan/research/data-model/quickstart。
**代码基线**: `17476b82f8fe1c5732af0a37e42c5a1e13bf4764`

## Format & Evidence

仅两个执行Task，均未完成。每完成一个Task立即独立commit；本次保存blocked检查点不等于完成T001。不机械增加Setup/Polish任务，不把同一产品及共享状态并行编辑。

## Phase 1: 范围与前置条件

- [ ] T001 在 `specs/133-central-restart-budget/scripts/checks.py` 完成独立runner和负例自检，固定 `crates/screenpipe-audio/src/audio_manager/device_monitor.rs` 完整基线、44项原测试全名、四项映射及新增测试名单、其他产品/历史证据/主九WIP保护集合；只有隔离与4226共享缓存预检实际通过后才运行离线before，44项逐名全部ok且0 failed/ignored，将精确命令/版本/diff写入 `specs/133-central-restart-budget/acceptance.md` 后立即commit（FR-005–007，SC-003–004）。

## Phase 2: User Story 1 - 恢复节奏保持一致且可直接核验 (Priority: P1)

**Goal**: 四调用点共用真实生产预算，保留所有外部可观察行为（FR-001–004）。
**Independent Test**: before的40项原名加四项映射场景保持；after新增边界与独立基线模型序列逐步对照。记录/窗口恢复与调用点副作用分别核验。
**Dependencies**: T001实际完成；当前不得开始。

- [ ] T002 [US1] 在 `crates/screenpipe-audio/src/audio_manager/device_monitor/central_restart_budget.rs` 集中真实预算和直接测试，在 `crates/screenpipe-audio/src/audio_manager/device_monitor.rs` 仅替换四处记账、轮首恢复和局部状态，删除test-only RestartCooldown及四项替身测试；保持“初始false；记录后数量>=3置true；记录时不因过期清理而置false”“只有耗尽时轮首清理且len<3才恢复”“每次成功调用最多追加一个，即使两个handler均重启”，覆盖恰好300秒、部分过期、同刻两次、恢复后再耗尽及记录不自动解除sticky状态。保留四调用点的await/重启触发/全部日志/pending与this_cycle语句；通过本片runner执行40项公共名+四映射名+新增项（实际数量冻结），独立基线模型对照、实际产品许可逆转与全保护集合核验；更新 `specs/133-central-restart-budget/acceptance.md` 后立即独立commit（FR-001–007，SC-001–004）。

## 收尾与交付约束

T002包含需求/实现/证据一致性和最小代码审查，不另设只勾文档的产品任务。只有其实际passed后，另行总控登记局部实施/验收/集成，再no-ff合入Master-2、核双父/tree/路径/WIP，确认源worktree干净且已合并才非force移除并保留branch。不push、不PR、不安装、不发布。

## Dependencies & Execution Order

T001 → T002，无可并行任务。最小交付就是US1，不增加第二用户故事。blocked检查点可独立耐久提交，但两任务仍未勾选，不能将其计入产品落地。

## Requirement Coverage

| 需求/验收项 | 执行与证据 |
|---|---|
| FR001–004、SC001–002、US1 | T002真实策略/映射/新增用例/独立对照与接线；依赖T001基线 |
| FR005、SC003 | T001冻结；T002完整逆转、公开面/日志和非许可产品/WIP保护 |
| FR006–007、SC004 | T001/T002原始日志、acceptance与逐Task提交；顶层状态不提升 |

## Blocked & Remaining Work

2026-11-28：T001在预检阶段blocked，`evidence/preflight.log`记录sccache隔离启动exit2 Operation not permitted、整体exit1。true/rustc/cargo版本命令exit0不证明可构建。没有checks.py、冻结manifest、before/after或产品变更；44项测试全部not-run。T002 not-started。

保留此片与失败证据，当前不重跑、不诊断启动服务、不放宽隔离、不换端口或宿主编译；不将这次失败等同机器级队列整体不可用。继续其他独立静态候选不依赖解除本片阻塞。043/C125不重试，039未完成。
