---
description: "面向现有工程的有界重构任务与验收模板"
---

# Tasks: [迭代名称]

**Input**: `specs/[本轮目录]/` 的 spec、plan 与实际存在的设计材料。
**Prerequisites**: `spec.md`、`plan.md`；其他文档仅在被本轮引用时需要。
**代码基线**: [与 spec/plan 一致的完整 SHA]

## Format & Evidence

- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务；`[US1]` 对应实际用户故事。
- 根据风险与计划加入相关 eval、回归及迁移/恢复检查。已有覆盖可复用，不为纯文字改动强写测试。
- 任务勾选表示该项工作完成；功能验收必须另有实际检查结果，不能由勾选或 Converged 推断。
- blocked、failed、not-run 项保持未完成，并在下方记录原因和下一步。生成物中删除所有示例任务。

## Phase 1: 范围与前置条件

[只加入本轮需要的前置工作；不重新初始化已有工程、数据库框架或身份系统。]

- [ ] T001 核对 [基线路径与调用方] 的 [FR/SC]，记录影响分析于 plan.md。

## Phase 2: User Story 1 - [可独立验收的目标] (Priority: P1)

**Goal**: [目标与对应 FR]
**Independent Test**: [对应 plan 的具体检查]
**Dependencies**: [前置任务；没有则写无]

- [ ] T002 [US1] 在 [准确路径] 完成 [必要回归/合同检查或复用现有覆盖]，对应 [FR/SC]。
- [ ] T003 [US1] 在 [准确路径] 实施 [最小改动及调用方同步]，对应 [FR/SC]。
- [ ] T004 [US1] 执行 plan.md 的 [精确检查]，将环境、版本、命令与结果写入 acceptance.md，对应 [FR/SC]。

[其余用户故事仅在实际存在时按相同方式展开，不机械增加 Setup/Polish 工作。]

## Phase 3: 收尾与交付

- [ ] T005 核对 spec.md、plan.md、tasks.md 与实际实现的一致性；保留重要决策理由。
- [ ] T006 完成适用兼容/迁移/恢复检查，更新 acceptance.md 的证据、限制与剩余缺口。
- [ ] T007 运行本地相关 eval 和改动检查；如准备 PR，将精确命令与结果写入 PR；提交/推送按用户授权单独执行。

## Dependencies & Execution Order

[列出真实的阻塞关系、顺序和可并行部分；不要把改同一文件的任务并行分发。]

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| [FR/SC/US] | [Txxx] | [Txxx → acceptance.md 条目] |

## Blocked & Remaining Work

[记录未完成任务、failed/blocked/not-run 原因、受影响验收项及下一步；没有则明确写无。
`converge` 可在本文件追加 Convergence 任务，但不能改写既定需求来接受当前代码。]
