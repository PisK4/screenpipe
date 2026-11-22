<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Data Model: 智能体运行可见性

本切片不新增持久化。以下均为运行时派生结构，来自本轮已有事件。

## Turn Trace

输入是现有 `lib/chat/types.ts` 的 `ContentBlock[]`，派生前归一化为只读事件列表：

| 归一化字段 | 来源 | 说明 |
|---|---|---|
| `events[]` | `ContentBlock` 联合 | `type: "thinking"` / `type: "tool"`（内含 `ToolCall`）/ `type: "text"`；`plan`、`agent_action` 等非执行块跳过 |
| `toolName` | `ToolCall.toolName` | 用于探索/执行分类 |
| `startedAtMs` / `endedAtMs` | `ToolCall.startedAtMs` / `endedAtMs` | 任一缺失时该工具耗时隐藏 |
| `isRunning` / `isError` | `ToolCall.isRunning` / `isError` | 用于「已停止」与失败样式 |
| `turnStartedAt` / `turnEndedAt` | 现有 streaming 状态 | 用于总耗时；缺失时隐藏耗时 |

约束：事件只读；不做持久化格式变更；不落盘新的 trace 结构。

## Phase（派生）

| 字段 | 说明 |
|---|---|
| `kind` | 固定词表：`thinking` / `exploring` / `executing` / `writing`；中文 label 依次为「思考 / 探索 / 执行 / 写作」 |
| `label` | 经 `ui()` 本地化后的显示名 |
| `startIndex` / `endIndex` | 在归一化 `events[]` 中的闭区间 |

归并规则（按顺序匹配，先命中先切分）：

1. 连续的 `thinking` 事件 → `thinking`。
2. `tool` 事件且 `ToolCall.kind` 属于读取/搜索类 → `exploring`。
3. 其余 `tool` 事件 → `executing`。
4. 连续的 `text` 事件 → `writing`。

相邻同 `kind` 的阶段合并；空阶段不产出。事件缺 `type` 或 `kind` 时跳过，不报错。

## Tool Summary（派生）

| 字段 | 说明 |
|---|---|
| `toolCount` | 本轮 `tool` 事件数 |
| `durationMs` | `turnEndedAt - turnStartedAt`；任一缺失则为 `null` |
| `stopped` | 本轮被用户停止（存在 `isRunning === false` 且未正常结束，或现有 stop 状态）时为 true，汇总条显示「已停止」 |

## Context Usage（派生）

| 字段 | 说明 |
|---|---|
| `usedTokens` / `maxTokens` | 既有 `ContextUsageSnapshot.totalUsedTokens` / `maxTokens`（`useContextUsage`） |
| `percent` | `contextUsagePercent(snapshot)`，向上取整到整数 |

`percent` 仅在 `totalUsedTokens` 与 `maxTokens > 0` 都存在时产出；否则为 `null`，UI 不渲染该位置。既有 `UsagePopover` 的 ring 不得把 `0` 当作真实读数。

## 不变量

1. 活动块的事件条数与原始 `events[]` 一致，不合并、不丢弃（阶段只做索引切分）。
2. 双视图切换不发起请求、不改变任何持久化状态。
3. 上下文占用不估算、不缓存跨轮次复用。
4. 停止后保留已产生事件，汇总条标记 `stopped`。
5. 新增文案全部经 `ui()`。

## 需要覆盖的断言

- 零事件 / 纯文本：不产出活动块。
- 单工具、连续工具、工具失败：阶段切分与计数正确。
- 双视图：同一事件数组下条数与文本一致。
- 无 `maxTokens`：`percent` 为 `null`。
- 停止：`stopped` 为 true，事件不丢。

## 既有字段核对（T002）

核对文件：`apps/screenpipe-app-tauri/lib/chat/types.ts`、`lib/chat/message-rendering.ts`。

| 本轮需要 | 既有字段 | 结论 |
|---|---|---|
| 事件种类 | `ContentBlock.type`：`text` / `tool` / `thinking` / `plan` / `agent_action` / `connection_action` | 只用 `text`/`tool`/`thinking`；其余跳过，不改联合类型 |
| 工具名 | `ToolCall.toolName`（必填） | 直接读取 |
| 探索/执行分类 | `ToolCall.kind`（可选，ACP read/search/execute 等） | 有则按 kind，无则按工具名只读推断 |
| 工具耗时 | `ToolCall.startedAtMs` / `endedAtMs`（可选） | 任一缺失时该行不显示耗时 |
| 状态 | `ToolCall.isRunning`（必填）、`isError`（可选） | 只读映射为运行/失败样式 |
| 本轮起止 | `Message.timestamp`、`Message.workDurationMs`（可选） | 两者都有时计算总耗时，否则 `null` |
| 停止 | `Message.stoppedByUser`（可选） | 汇总条显示 `stopped` |
| 应用中断 | `Message.interruptedByQuit`（可选） | 沿用既有「中断」呈现，不混同用户停止 |

结论：字段齐全，不需要补映射字段、不改 Pi 事件协议、不改持久化格式；`plan`/`agent_action`/`connection_action` 不参与执行摘要。
