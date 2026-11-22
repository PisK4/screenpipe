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

## T013 运行态验收（U3/U4，SC-003/SC-004/SC-005/SC-006）

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/chat lib/chat
# exit 0；122 passed files；1223 passed tests；0 failed
```

覆盖 T012 标题映射（`lib/chat/__tests__/run-state-title.test.ts`，5 passed）与 T011 停止边界断言（`components/chat/standalone/composer-controls-row.test.tsx` 中 `keeps one row and disables input controls while streaming`：运行态 `data-run-state="running"`、附件/听写禁用、模型与占用可用、点击 `Stop reply` 只调用一次既有 `onStop`）。

### U3 composer 控制行（SC-004/SC-005）

浏览器 mock：`SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web`，打开既有会话 `Cursor billing recovery`。

| 证据 | 内容 |
|---|---|
| `evidence/u3-composer-1024.png` | 1024×820：附件、智能体选择、无占用环、听写、发送同一行，无横向滚动 |
| `evidence/u3-composer-1440.png` | 1440×900：同一行布局，内容区加宽后仍无横向滚动 |

DOM 断言（两种宽度）：

- `[data-firstrun-target="composer-controls"]` 的 `scrollWidth === clientWidth`（1024px：733/733；1440px：901/901），`horizontalScroll: false`，行高 43px；控件为 `flex-nowrap`，没有第二排。
- 本 mock 会话没有上下文快照：`[data-testid="usage-popover-trigger"]` 的 `textContent` 为空，`aria-label` 不含 `%`；页面正文既无 `0%` 也无任何 `%`，即不显示 0% 或估算值（SC-005）。
- 运行态视觉未在浏览器 mock 中截取：mock 没有把会话强制置为 streaming 的钩子；运行态布局、禁用项与停止按钮由上述单测断言。真实 Provider 的中止/持久化边界未做端到端演练（not-run）；本次未修改 `handleStop → piAbort` 的既有停止语义。

状态：passed（布局与无用量两项）；运行态中止的端到端演练 not-run。

### U4 窗口标题（SC-003/SC-006）

- 映射单测 `runStateTitle`：运行中 `Running · <title>`、无标题仅 `Running`、空闲恢复标题、`untitled` 视为无标题、中文标签可替换；5 passed。
- `src-tauri/capabilities/main.json` 已包含 `core:window:allow-set-title`；前端在 `isStreaming`/会话标题变化时调用 `getCurrentWindow().setTitle()`，失败静默降级，卸载时恢复基线标题。
- 原生标题自动验证：尝试 `PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run test:tauri window_title:: -- --nocapture`，exit 0，但 `running 0 tests`（1183 filtered out）——仓库没有名为 `window_title` 的原生测试，无法用该命令观察 NSWindow 标题。WebDriver 也不行：`tauri-plugin-webdriver-0.2.1/src/platform/executor.rs:161-162` 的 `get_title()` 执行的是 `document.title`，读不到原生窗口标题。人工录屏在当前无人值守会话中没有执行条件。

SC-003 状态：blocked（自动命令不适用、WebDriver 不可观测、人工录屏不可用）。人工复核步骤：

1. `cd apps/screenpipe-app-tauri && bun run dev:tauri` 启动真实应用。
2. 打开已有会话，发送一个会触发工具调用的请求；在 Mission Control 或 ⌘Tab 中确认标题为「Running · <会话标题>」（中文界面为「进行中 · <会话标题>」）。
3. 点击停止，确认 3 秒内标题恢复为会话标题；再切换会话，确认不残留运行前缀。

SC-006 状态：passed（122 files / 1223 tests 全绿；新增标题映射覆盖）。

## T014 新增文案本地化（FR-010）

新增字典条目（`apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`）：

| 源文案 | 中文 |
|---|---|
| `Thinking` | 思考 |
| `Exploring` | 探索 |
| `Executing` | 执行 |
| `Writing` | 撰写 |
| `Tools used: {count}` | 已用工具：{count} |
| `Show execution details` | 显示执行详情 |
| `Hide execution details` | 隐藏执行详情 |
| `Execution trace view` | 执行轨迹视图 |
| `Show more steps` | 显示更多步骤 |
| `Follow latest output` | 跟随最新输出 |

`Stopped`、`List`、`Timeline`、`Failed`、`Running`、`Context usage, {percent}% full` 已有中文条目，直接复用。

校验命令与结果：

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_I18N_MODE=cached bun run i18n:prepare
# exit 0
# [i18n] zh-CN: frontend 5213/5433; native 353/353
```

从 `.localization/source/en.json` 取上述 10 条源文案的 id，逐一在 `lib/i18n/generated.json` 的 `translations["zh-CN"]` 中确认命中上表中文；`fallbacks["zh-CN"]` 对这 10 个 id 均为 `null`。

浏览器 mock 双语核对（`SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web`）：

| URL 参数 | 断言 |
|---|---|
| `?mockLocalization=true&mockLocale=zh-CN` | 阶段芯片「思考探索执行撰写」；摘要「已用工具：3」「42s」；折叠头「显示执行详情」；展开后「隐藏执行详情」、tablist「执行轨迹视图」、「列表/时间线」；长 trace「显示更多步骤」；上滚出现「跟随最新输出」 |
| `?mockLocalization=true&mockLocale=en-US` | 同一位置显示 `Thinking Exploring Executing Writing`、`Tools used: 3`、`Show/Hide execution details`、`Execution trace view`、`List/Timeline`、`Show more steps`、`Follow latest output` |

证据：`evidence/u5-agent-flow-zh-CN.png`、`u5-agent-flow-zh-CN-expanded.png`、`u5-agent-flow-en.png`、`u5-long-trace-zh-CN.png`、`u5-long-trace-en.png`。

状态：passed。
