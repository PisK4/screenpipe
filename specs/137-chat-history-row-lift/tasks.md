# Tasks: 聊天历史行身份稳定化

**Input**：本目录的 `spec.md`、`plan.md`、`research.md`。
**代码基线**：`15687042cac103807721a52546581aa06b491ec3`；目标源码 blob `c1d6584b90922711d3a6eb7b388c18189cab6be1`。
**授权更新**：用户已批准规格、计划及四份文档的两次本地提交；随后明确“不需要一直地去问我，直接完整落地就好”。据此继续本切片的 tasks/analyze、实现、依赖准备、本地测试和逐任务提交，不再逐阶段询问；不推送、不合并、不操作公共账本或其他候选。spec/plan 中先前的阶段状态是历史记录，最终依据实际结果更新。

## Format & Evidence

任务完成才勾选；有效身份红灯不是环境失败，最终验收仍要求产品绿灯及相关回归。每个任务完成后独立本地提交，失败/阻塞不伪装通过。所有产品修改限 `apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx` 与同目录 `chat-history-view.test.tsx`；文档在本目录维护。

## Phase 1: 范围与前置条件

- [x] T001 在 `specs/137-chat-history-row-lift/analysis.md` 完成 spec/plan/tasks 一致性分析；复核目标源码 blob、唯一 caller 与白名单，在 `apps/screenpipe-app-tauri` 按既有 `bun.lock` 准备本地测试依赖（不改锁文件、不运行不必要安装脚本），将环境及安装结果记入本目录 `acceptance.md`，对应 FR-005/006、SC-003。

## Phase 2: User Story 1 — 连续操作保留仍在列表中的历史行 (Priority: P1)

**Goal**：同文件稳定 Row 类型，保留现有数据流、展示、交互和操作合同（FR-001–006）。
**Independent Test**：通过真实 ChatHistoryView 触发选择、取消选择、菜单打开和关闭，对持续存在的两条行检查 DOM/token 和 mount/cleanup 增量；至少一条在原结构中有效失败，提升后全部通过。
**Dependencies**：T001；下列任务共享源码与测试文件，严格顺序执行，不标 `[P]`。

- [x] T002 [US1] 在 `apps/screenpipe-app-tauri/components/chat/chat-history-view.test.tsx` 创建合成 fixture、外部 I/O mock 和稳定的真实 Checkbox 包装探针；测试名包含 `row identity`，用四类父级更新验证 FR-001/002/006、SC-001，在未改产品时运行计划 V-02 并将有效身份失败的命令、退出码、断言记入 `specs/137-chat-history-row-lift/acceptance.md`；此任务提交明确为预期红灯。
- [x] T003 [US1] 在 `apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx` 同文件提升私有 Row，按 plan 传递 16 项输入，保持行 useGT、父级 formatter、key、state 和操作块不变；运行同一身份测试得到绿灯并记入本目录 `acceptance.md`，对应 FR-001/002/003、SC-001。
- [x] T004 [US1] 扩充 `apps/screenpipe-app-tauri/components/chat/chat-history-view.test.tsx` 的展示、选择/键盘/冒泡、pending、分组及置顶/归档撤销/取消归档/移组/删除确认正常与相关失败合同；使用可控 Promise、调用轨迹并保留真实控件，执行计划 V-04/05，证据记入本目录 `acceptance.md`，对应 FR-002/003/004/006、SC-002。
- [x] T005 [US1] 在 `apps/screenpipe-app-tauri/components/chat/chat-history-view.test.tsx` 补加载/空态/reset 失败、旧 token 丢弃与 append offset 检查，执行计划 V-06 及直接视图全量测试；不重写父级加载、搜索、批量或删除流程，证据记入本目录 `acceptance.md`，对应 FR-005/006、SC-003。

## Phase 3: 收尾与交付

- [ ] T006 执行 `specs/137-chat-history-row-lift/plan.md` 的 V-07 三个既有回归和 V-08 差异/兼容检查；在本目录 `acceptance.md` 记录精确版本、相关 diff、命令/退出码、FR/SC 结果与真实限制，更新 spec/plan/tasks 的最终状态；核实白名单、依赖/锁文件不变、工作树干净并完成本地提交，不推送不合并，对应 FR-002–006、SC-003。

## Dependencies & Execution Order

`T001 → T002（有效红灯）→ T003（同测绿灯）→ T004（行合同）→ T005（父级不变）→ T006（相关回归与收尾）`。

唯一故事 US1 即全部 MVP，不新增故事、并行代理或其他候选。没有可安全并行写入的任务：测试文件、证据及同一视图共享，既有回归可在最终测试命令中顺序选择执行，不为追求并行引入协调。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001 / SC-001 | T002、T003 | 原始身份红灯与提升绿灯 → acceptance before/after-identity |
| FR-002 | T003、T004 | 最新输入、hook 与私有 Interface 审查；身份及状态测试 |
| FR-003 | T003、T004 | 标题/日期/图标、选择/键盘/冒泡、pending/菜单/分组；formatter 创建点差异审查 |
| FR-004 / SC-002 | T004 | 置顶、归档/撤销、取消归档、移组与确认删除的参数/顺序/失败合同 |
| FR-005 | T001、T005、T006 | 基线/白名单、加载/空态/旧 token/offset、父级完整块差异审查 |
| FR-006 / SC-003 | T001–T006 | 真实父视图、有效判别、直接视图及相关回归、最终范围检查 |

## Blocked & Remaining Work

初始：六项均待执行；node_modules 缺失，须先完成依赖准备。若依赖不可用、身份红灯不能区分结构、源码漂移或需要扩大白名单，则记录具体阻塞，不绕过条件或放宽验收。没有实际失败/阻塞前不预填结果。
