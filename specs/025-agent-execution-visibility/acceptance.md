<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: 智能体运行可见性（025）

**Feature**: `specs/025-agent-execution-visibility/`
**执行环境**: macOS arm64（Darwin 27.0.0），bun、vitest、Rust stable 工具链经 PATH 显式加入。
**日期**: 2026-11-22

本文只记录实际执行过的命令与结果；failed、blocked、not-run 保留原样，不用任务勾选替代。

## T001 基线（SC-006）

**HEAD**: `5781aaef2`（`feature/agent-role-identity`，023 已完成）。

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib/chat components/chat` | 0 | 119 passed files；1202 passed tests；0 failed |
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 |

基线失败清单：无。

状态：passed。

## T009 活动块测试与截图（U2，SC-001/SC-002）

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/chat/agent-flow/__tests__/agent-flow.test.tsx
# exit 0；6 passed
```

覆盖：折叠摘要（阶段芯片、`Tools used: 3`、`42s`）、列表/时间线事件条数与文字一致、长 trace 首屏 200 条并可追加、纯文本轮不渲染、停止标记与缺失耗时隐藏、点击阶段芯片与上滚后的跟随入口。

浏览器 mock（`SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web`，合成本轮 trace 写入 `lib/dev/browser-tauri-mock.ts` 的 `browser-chat-1` 与 `browser-chat-11`）：

| 证据 | 内容 |
|---|---|
| `evidence/u2-collapsed.png` | 折叠态：Thinking / Exploring / Executing / Writing 芯片、`Tools used: 3`、`42s` |
| `evidence/u2-expanded-list.png` | 展开列表：思考、Grep、Read、Edit、文本共 5 条 |
| `evidence/u2-expanded-timeline.png` | 同 5 条事件的时间线排布 |
| `evidence/u2-long-trace-page1.png` | 232 条事件首屏 200 条 + `Show more steps` |
| `evidence/u2-plain-text-no-block.png` | 纯文本轮无活动块（DOM 中无 `agent-flow`） |

浏览器内断言：列表与时间线各 5 条 `[data-event-index]`；长 trace 首屏 200 条，点击 `Show more steps` 后 232 条且按钮消失；纯文本会话 `document.querySelector('[data-testid="agent-flow"]')` 为 null。

状态：passed。
