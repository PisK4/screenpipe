<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: 智能体运行可见性

**Input**: `specs/025-agent-execution-visibility/` 的 [spec.md](spec.md)、[plan.md](plan.md)、[data-model.md](data-model.md)。
**Prerequisites**: [023-agent-role-identity](../023-agent-role-identity/tasks.md) 已完成，智能体身份与会话绑定可用。
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`

## Format & Evidence

- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务。
- 不新增持久化字段、不新增模型调用、不改 Pi 事件协议。
- 勾选表示工作完成；验收结果写入 `acceptance.md`。

## Phase 1: 范围与前置条件

- [x] T001 记录本切片基线：`cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib/chat components/chat`、`bun run typecheck` 的退出码与失败清单，写入 `specs/025-agent-execution-visibility/acceptance.md`，对应 SC-006。
- [x] T002 [P] 核对 `apps/screenpipe-app-tauri/lib/chat/types.ts` 与 `lib/chat/message-rendering.ts` 中本轮事件的既有字段（`ContentBlock.type`、`ToolCall.toolName`、`startedAtMs`/`endedAtMs`、`isRunning`/`isError`、`kind`）；缺字段时只补只读映射，不改事件协议，把结论写入 [data-model.md](data-model.md) 的 Turn Trace，对应 FR-001。

## Phase 2: User Story 1 - 看见智能体做了什么 (Priority: P1)

**Goal**: 助手消息头部出现执行摘要：阶段芯片、工具用量、耗时、列表/时间线双视图、跟随底部。对应 FR-001–FR-004、FR-009。
**Independent Test**: 合成一轮含 3 次工具调用与 2 段思考的事件，活动块显示阶段、`用了 3 个工具`、耗时；双视图事件条数一致；纯文本轮不渲染。
**Dependencies**: T001、T002。

- [x] T003 [P] [US1] 新增 `apps/screenpipe-app-tauri/lib/chat/agent-flow.ts`：先把 `ContentBlock[]` 归一化为只读事件列表，再按 [data-model.md](data-model.md) 的规则切分为 `Phase[]`（固定词表 `thinking/exploring/executing/writing`，相邻同类合并，空阶段不产出），并计算 `toolCount`、`durationMs`、`stopped`；不发起任何请求，对应 FR-002。
- [x] T004 [P] [US1] 新增 `apps/screenpipe-app-tauri/lib/chat/__tests__/agent-flow.test.ts`：覆盖零事件、纯文本、单工具、连续工具、工具失败、缺字段六类输入，对应 FR-002、SC-006。
- [x] T005 [US1] 新增 `apps/screenpipe-app-tauri/components/chat/agent-flow/agent-flow.tsx` 与 `phase-chips.tsx`：折叠/展开、阶段芯片可点击跳转、当前阶段高亮；无工具调用时不渲染整个活动块，对应 FR-001、FR-003。
- [x] T006 [P] [US1] 新增 `apps/screenpipe-app-tauri/components/chat/agent-flow/trace-list.tsx` 与 `trace-timeline.tsx`：同一归一化事件数组的两种渲染，切换只改视图不改数据；`trace-list` 在超过阈值（默认 200 事件）时分页或虚拟化，对应 FR-004 与长 trace 边界。
- [x] T007 [P] [US1] 新增 `apps/screenpipe-app-tauri/components/chat/agent-flow/follow-bottom.tsx`：用户上滚后出现「跟随底部」，点击回到底部并恢复跟随，对应 FR-009。
- [x] T008 [US1] 在 `apps/screenpipe-app-tauri/components/standalone-chat.tsx` 与 `apps/screenpipe-app-tauri/components/chat/standalone/message-content.tsx` 的助手消息渲染处挂载活动块，传入本轮事件；长 trace 默认折叠，对应 FR-001、SC-001。
- [x] T009 [US1] 新增并执行 `TZ=UTC bun run test:vitest components/chat/agent-flow/__tests__/agent-flow.test.tsx`，覆盖双视图一致性与长 trace 分页；用 `SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web` 截图折叠/展开、双视图、长 trace、纯文本轮；结果写入 `acceptance.md` U2，对应 SC-001、SC-002。

## Phase 3: User Story 2 - 运行中随时知道状态并能停 (Priority: P1)

**Goal**: composer 控制项一行完成、上下文占用真实可见、运行态可停、窗口标题反映状态。对应 FR-005–FR-008。
**Independent Test**: 1024px 下控制行不换行、无横向滚动；无 token 用量时不显示百分比；运行中标题显示「进行中」，停止后恢复。
**Dependencies**: T001、T002。

- [x] T010 [P] [US2] 复用既有的 `apps/screenpipe-app-tauri/lib/chat/context-usage.ts`、`components/usage/context-usage-panel.tsx` 与 `useContextUsage`：确认/补齐 `contextUsagePercent` 在 `totalUsedTokens` 与 `maxTokens > 0` 都存在时返回整数百分比，否则 `null`；不估算、不缓存跨轮次，不重写既有快照解析，对应 FR-008。
- [x] T011 [US2] 修改 `apps/screenpipe-app-tauri/components/chat/standalone/composer-controls-row.tsx`：复用现有 `UsagePopover` 与发送/停止按钮，补智能体选择并把智能体、模型、推理档、工具开关、上下文占用、发送/停止排成一行；窄窗口按优先级隐藏次要项而非换行；运行中除模型与占用外禁用，发送变停止；停止等待当前工具调用边界，对应 FR-005、FR-006。
- [x] T012 [US2] 新增 `apps/screenpipe-app-tauri/lib/chat/run-state-title.ts` 纯函数并加单测；在 `apps/screenpipe-app-tauri/src-tauri/capabilities/` 增加 `core:window:allow-set-title`，在前端运行态变化处调用 `getCurrentWindow().setTitle()`：运行中「进行中 · <会话标题>」，空闲恢复；按窗口维护 run-state 所有权，后台会话运行不得覆盖前台标题，切换会话先复位；失败降级为不改标题，对应 FR-007。
- [x] T013 [US2] 执行验收：`TZ=UTC bun run test:vitest components/chat lib/chat`（含 `run-state-title.test.ts` 与停止边界断言）；`bun run test:tauri window_title:: -- --nocapture` 或人工录屏（Mission Control / ⌘Tab）；1024px 与 1440px 截图；结果写入 `acceptance.md` U3/U4，对应 SC-003、SC-004、SC-005、SC-006。

## Phase 4: 收尾与交付

- [x] T014 把新增文案加入 `apps/screenpipe-app-tauri` 的 `ui()` 调用与 `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`，确认中文默认、英文可切换，对应 FR-010。
- [x] T015 核对 `specs/025-agent-execution-visibility/` 的 `spec.md`、`plan.md`、`data-model.md`、`tasks.md` 与实现一致；确认没有新增持久化字段、没有模型调用、没有事件协议变更，结论写入 `acceptance.md`。
- [x] T016 运行全量相关回归并与 T001 基线比对：`bun run typecheck`；`TZ=UTC bun run test:vitest lib/chat components/chat`。结果写入 `acceptance.md` SC-006。
- [ ] T017 若准备 PR：从 `specs/025-agent-execution-visibility/acceptance.md` 摘入 T009、T013、T016 的精确命令与结果，附截图与标题录屏；提交/推送按用户授权单独执行。
- [x] T018 [US2] 补齐 FR-005/FR-006 的合并后缺口：composer 控制行按容器宽度隐藏次要项（worktree、听写、ACP 权限）而不是裁切；运行中禁用 worktree 与 ACP 权限控件，智能体/模型与上下文占用保持可用；补单测并更新 U3。
- [x] T019 [US2] 用 E2E 的 `plugin:e2e|emit_agent_stream` 触发合成运行，通过 Tauri 窗口 API 读取原生标题：运行中显示 `Running`（中文 `进行中`），结束后恢复会话标题；结果写入 U4，替代原生标题 blocked 项。运行前缀的源文案已由 T020 改为 `In progress`。
- [x] T020 [US2] 补齐窗口标题验收：为窗口标题建立独立源文案 `In progress`（zh-CN「进行中」），不复用全局 `Running`；E2E 同时通过 System Events 读取原生窗口标题（OS 层），并覆盖运行中切换会话的复位与后台 `agent_end` 不覆盖前台标题；结果写入 U4。
- [x] T021 [US2] 用本地 mock model server 驱动真实 Pi 子进程与真实 Chat 发送/停止路径：运行中点击 Stop 后 3 秒内原生标题恢复会话标题；结果写入 U4。

## Dependencies & Execution Order

- T001 → T002 → T003/T004（纯逻辑可并行）→ T005/T006/T007（组件可并行）→ T008 → T009。
- US2：T010 与 T012 可并行；T011 依赖 T010；T013 依赖 T011、T012。
- 收尾依赖两个用户故事。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T005、T008 | T009 → acceptance.md U2 |
| FR-002 | T003、T004 | T004、T009 |
| FR-003 | T005 | T009（芯片跳转截图） |
| FR-004 | T006 | T009（双视图一致性；长 trace 分页） |
| FR-005 | T011 | T013 → U3 |
| FR-006 | T011 | T013 → U3（停止边界断言） |
| FR-007 | T012 | T013 → U4（映射单测 + 原生标题） |
| FR-008 | T010、T011 | T013 → U3 |
| FR-009 | T007 | T009 |
| FR-010 | T014 | T015 |
| SC-001、SC-002 | T005–T008 | T009 |
| SC-003、SC-004、SC-005 | T011、T012 | T013 |
| SC-006 | T004、T012、T016 | T013（标题映射单测）、T016 与基线比对 |

## Blocked & Remaining Work

无。若 `test:tauri` 的原生构建队列不可用，窗口标题项记录 `blocked` 并用人工录屏补证，不以裸 Cargo/Tauri 绕过。
