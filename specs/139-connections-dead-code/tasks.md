# Tasks: 连接设置死代码与类别顺序单一来源

**Input**: 本目录 spec.md、plan.md 与当前源码。
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`
**执行边界**: 用户已授权完整落地与逐任务本地提交；2026-12-01 追加授权合入 Master-2，不推送，不改公共账本或无关改动。

## Phase 1: 范围与前置条件

- [x] T001 完成 `specs/139-connections-dead-code/` 的规格、计划、检查表及 analysis.md；核对三个产品 blob、initialConnected 全部调用方、composioConnected 活链与 CATEGORY_ORDER/normalize 合同，记录安装及基线四文件 37 项、常量 20 项、typecheck 结果到 acceptance.md，对应 FR-001–004、SC-001/002。独立提交文档。

## Phase 2: User Story 1 - 清理后连接显示与操作合同保持不变 (P1)

- [x] T002 [US1] 在 `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` 删除 connected 无消费计算/失效注释及五处 initialConnected 父参，在 `components/settings/composio-card.tsx` 删除类型，在 `components/settings/__tests__/composio-card.test.tsx` 同步删除一处参数；精确全文变换证明其余代码不变，执行同口径四文件回归与 typecheck，把版本、命令、退出码记入 acceptance.md，更新本任务并立即独立提交，对应 FR-001/002/004、SC-001/002。

- [x] T003 [US1] 把原 18 项 CATEGORY_ORDER 原样搬到 `apps/screenpipe-app-tauri/lib/constants/connections.ts`，修改 `connections-section.tsx` 的 import 并删除原定义/同步注释，更新 constants 的过期同步说明；只扩充既有 `lib/constants/__tests__/connections-suggestions.test.ts` 的顺序与规范化合同测试。证明数组、比较器/normalize/BY_ID 及其他源码等价；运行完整四文件回归、常量测试、typecheck，审查五文件白名单和 diff、同步 spec/plan/tasks/acceptance 最终状态并独立提交，对应 FR-003/004、SC-001/002。

## Dependencies & Execution Order

T001 → T002 → T003。共三个任务，无并行标记；同一容器及文档不可并行编辑。每项完成立即本地 commit，不攒批。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T002 | T002 精确删除/回归，T003 最终范围 → acceptance.md |
| FR-002 | T002 | T002 全部调用点/类型/回归，T003 复验 → acceptance.md |
| FR-003 | T003 | T003 数组与源码等价、常量测试 → acceptance.md |
| FR-004 | T002/T003 | T002/T003 活动源码、回归、typecheck、范围 → acceptance.md |
| SC-001 | T002/T003 | T002/T003 精确变换与零残留 → acceptance.md |
| SC-002 | T002/T003 | 同口径回归、常量测试、类型和白名单 → acceptance.md |

## Blocked & Remaining Work

T001–T003 全部完成，无已知实施阻塞；本地验收见 acceptance.md。已获合入 Master-2 授权，集成复验另记，不推送。App、原生、真实 HTTP/OAuth/凭据、设备/磁盘及全仓运行验证不在本轮范围，不记为通过。
