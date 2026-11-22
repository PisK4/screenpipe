<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: 智能体运行可见性

**Branch**: `feature/agent-execution-visibility`（建议） | **Date**: 2026-11-22 | **Spec**: [spec.md](spec.md)
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`

## Summary

把一轮回复的 trace 变成可读的执行摘要：阶段芯片、工具用量、耗时、列表/时间线双视图；把 composer 的现有控制项收敛到一行并显示真实上下文占用；运行中把状态推到窗口标题。阶段归并用规则完成，不调用模型、不改 trace 持久化格式。`lib/chat/context-usage.ts`、`useContextUsage`、`UsagePopover` 与 composer 的发送/停止已存在，本轮复用并只补缺口，不重写。

## Technical Context

- **前端**：`apps/screenpipe-app-tauri`（Next.js + React）。消息与工具事件已在 `lib/chat/types.ts` 中建模为 `ContentBlock` 联合（`type: "thinking" | "tool" | "text"` 等），工具调用是 `ToolCall`（`toolName`、`startedAtMs`/`endedAtMs`、`isRunning`/`isError`、`kind`）；`lib/chat/message-rendering.ts`、`tool-presentation.ts` 负责渲染，本切片复用并在派生层归一化。既有 `lib/chat/context-usage.ts`、`components/chat/standalone/hooks/use-context-usage.ts`、`components/usage/context-usage-panel.tsx`、`UsagePopover` 提供上下文占用，不新建。
- **原生**：窗口标题经 `@tauri-apps/api/window` 的 `getCurrentWindow().setTitle()`；需要 `src-tauri/capabilities/` 中的窗口权限。
- **文案**：既有 `ui()` + `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`。
- **测试**：`TZ=UTC bun run test:vitest`（纯逻辑与 jsdom）、`bun run typecheck`；窗口标题映射用纯函数单测，原生标题用 `test:tauri` 或人工录屏。
- **不做**：不改 Pi 事件协议、不新增持久化字段、不新增模型调用、不改助手消息气泡版式。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | 只读现有 trace；非目标列出未做的版式与工作区面板。 |
| 复用现有模块 | 复用 `message-rendering`、`tool-presentation`、`composer-controls-row`；不新建数据层。 |
| 录制与资源约束 | 不触及采集、音频、SQLite；无新增后台任务与网络请求。 |
| 本地 eval 与目标平台 | 纯逻辑用 vitest；标题用原生或人工。 |
| 需求与验收对应 | FR-001–010 逐条映射到 U1–U5。 |

## Project Structure

```text
apps/screenpipe-app-tauri/
├── lib/chat/agent-flow.ts                     # 新增：阶段归并（纯函数，输入归一化后的 contentBlocks）
├── lib/chat/run-state-title.ts                # 新增：运行态 → 标题纯函数
├── lib/chat/__tests__/agent-flow.test.ts      # 新增
├── lib/chat/__tests__/run-state-title.test.ts # 新增
├── components/chat/agent-flow/
│   ├── agent-flow.tsx                         # 新增：折叠/展开容器
│   ├── phase-chips.tsx                        # 新增
│   ├── trace-list.tsx                         # 新增（超过阈值分页/虚拟化）
│   ├── trace-timeline.tsx                     # 新增
│   └── follow-bottom.tsx                      # 新增
├── components/chat/standalone/composer-controls-row.tsx   # 修改：复用已有 UsagePopover，补智能体选择与一行优先级
├── components/chat/standalone/*（消息渲染调用点）          # 修改：挂载活动块
├── lib/chat/context-usage.ts                  # 已存在：复用，只在必要时扩展
└── src-tauri/capabilities/*.json              # 修改：窗口标题权限
```

## Implementation & Dependencies

1. **U1 阶段归并纯逻辑**（FR-002、FR-003）
   - `lib/chat/agent-flow.ts`：输入从 `ContentBlock[]` 归一化后的 turn events（`thinking`、`tool` → 工具名/读取或执行、`text`），输出 `Phase[]`；固定词表 `thinking / exploring / executing / writing`；阶段边界取工具调用前后与文本块起点；不读网络。
   - 单测覆盖：零事件、纯文本、单工具、连续思考、工具失败、事件缺字段（含 `startedAtMs` 缺失）。
2. **U2 活动块 UI**（FR-001、FR-003、FR-004、FR-009）
   - `agent-flow.tsx` 接收事件序列与 `Phase[]`，渲染汇总条与折叠；`trace-list` / `trace-timeline` 共用同一事件数组，只换渲染；`trace-list` 在事件超过阈值（默认 200）时分页/虚拟化；`follow-bottom` 在用户上滚后出现。
   - 无工具调用时不渲染（FR-001 边界）。
3. **U3 Composer 控制行**（FR-005、FR-006、FR-008）
   - 复用现有 `UsagePopover` 与 `useContextUsage`；在 `composer-controls-row.tsx` 现有模型、推理档、工具控件旁补智能体选择，并保证一行优先级；窄窗口隐藏次要项而不是换行。
   - 百分比使用既有 `contextUsagePercent`；`totalUsedTokens`/`maxTokens` 缺失时返回 `null` 并隐藏该位置，不把 ring 的 0 当作真实值；运行态由现有 streaming 状态与 `isStopMode` 驱动，停止沿用现有中止入口并等待当前工具调用边界。
4. **U4 窗口标题**（FR-007）
   - 新增 `lib/chat/run-state-title.ts` 纯函数：`(state, conversationTitle) → "进行中 · <title>"` 或空闲标题；在运行态变化处调用 `setTitle`，只作用于当前前台窗口。
   - 多窗口：按窗口维护 run-state 所有权；后台窗口的运行完成不得覆盖前台标题；会话切换先复位本窗口标题。方案在实现前写入本文件。
   - 在 `src-tauri/capabilities/` 增加 `core:window:allow-set-title`；失败降级为不改标题，不影响运行。
5. **U5 文案、回归与证据**（FR-010、SC-001–006）
   - 新增文案进 `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`；补 `agent-flow`、`run-state-title` 与既有 `context-usage` 的单测；浏览器 mock 截图折叠/展开、双视图、长 trace、运行态、窄窗口；原生标题人工录屏。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 预期 | 证据 |
|---|---|---|---|
| U1 阶段归并（FR-002） | `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib/chat/__tests__/agent-flow.test.ts` | 六类输入全部符合词表与边界 | acceptance.md U1 |
| U2 双视图（FR-004） | `TZ=UTC bun run test:vitest components/chat/agent-flow/__tests__/agent-flow.test.tsx` | 切换前后事件条数与文本一致；长 trace 分页生效 | acceptance.md U2 |
| U3 控制行（FR-005/008） | `SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web` → 1024px 截图 | 一行、无横向滚动、无用量时不显示百分比 | acceptance.md U3 |
| U4 标题（FR-007） | `TZ=UTC bun run test:vitest lib/chat/__tests__/run-state-title.test.ts`；`bun run test:tauri window_title::` 或人工录屏（Mission Control） | 映射单测通过；运行中「进行中」，停止后 3 秒内恢复 | acceptance.md U4 |
| U5 回归（SC-006） | `bun run typecheck`；`TZ=UTC bun run test:vitest lib/chat components/chat` | 与基线一致；标题映射与停止边界有断言 | acceptance.md SC-006 |

## Complexity Tracking

| 新增复杂度 | 必要性 | 替代方案与影响 |
|---|---|---|
| 规则阶段归并 | 用户要看到「经过哪些阶段」，模型归并每轮多一次调用与成本 | 只显示工具列表——失去可读摘要，回到原始 trace |
| 独立的活动块组件 | 消息体内联会让长 trace 撑爆气泡，且无法折叠 | 内联渲染——滚动与性能不可控 |
| 窗口标题权限 | 运行状态需要离开窗口内可见 | 只在窗口内显示——最小化/切走后不可见 |
