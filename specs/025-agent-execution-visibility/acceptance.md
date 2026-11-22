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

覆盖 T012 标题映射（`lib/chat/__tests__/run-state-title.test.ts`，5 passed）与 T011 的停止按钮接线单测（`components/chat/standalone/composer-controls-row.test.tsx` 中 `keeps one row and disables input controls while streaming`：运行态 `data-run-state="running"`、附件/听写禁用、模型与占用可用、点击 `Stop reply` 只调用一次既有 `onStop`）。该单测只证明按钮接回既有停止回调；真实 Provider 的 tool-call 中止边界沿用既有 `piAbort`，本次未改动、未做端到端演练。

### U3 composer 控制行（SC-004/SC-005）

浏览器 mock：`SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web`，打开既有会话 `Cursor billing recovery`。

| 证据 | 内容 |
|---|---|
| `evidence/u3-composer-1024.png` | 1024×820：附件、智能体选择、无占用环、听写、发送同一行，无横向滚动 |
| `evidence/u3-composer-1440.png` | 1440×900：同一行布局，内容区加宽后仍无横向滚动 |
| `evidence/u3-composer-compact-450.png` | 控制行 450px：听写已隐藏，附件、智能体/模型、上下文占用与发送保持可见。截图主体是 codex 会话，但 mock 没有 ACP session config，ACP 权限控件自身未渲染；该会话也无 worktree 状态，worktree 组件返回 null。因此这张图只能证明 secondary 的听写收起与主控件布局，worktree/ACP 权限的收起由下面的 DOM 计算样式断言证明 |

DOM 断言（两种宽度）：

- `[data-firstrun-target="composer-controls"]` 的 `scrollWidth === clientWidth`（1024px：733/733；1440px：901/901），`horizontalScroll: false`，行高 43px；控件为 `flex-nowrap`，没有第二排。
- 本 mock 会话没有上下文快照：`[data-testid="usage-popover-trigger"]` 的 `textContent` 为空，`aria-label` 不含 `%`；页面正文既无 `0%` 也无任何 `%`，即不显示 0% 或估算值（SC-005）。

容器宽度收起（T018）：

- 控制行以 `[container-type:inline-size]` 作为查询容器；`data-composer-priority="secondary"`（worktree、听写）在 `≤480px` 隐藏，`data-composer-priority="tertiary"`（ACP 权限）在 `≤400px` 隐藏，`app/globals.css` 中为 `display: none`。
- 浏览器内强制行宽并读取 wrapper 的计算样式：520px → secondary/tertiary 均为 `contents`；450px → secondary 为 `none`、tertiary 为 `contents`、听写按钮不可见、智能体/模型仍显示；350px → 两者均为 `none`；恢复宽度后均为 `contents`，`scrollWidth === clientWidth`（901/901），横向滚动为 false。该 mock 的 ACP 权限选择器没有 session config，`tertiary` wrapper 内没有实际按钮，所以 450px 截图不能视觉证明 ACP 控件被隐藏；`tertiary` 规则由 350px 的 `display: none` 断言和组件单测覆盖。
- 运行态（`isStreaming`）：行标记 `data-run-state="running"`，附件按钮、worktree 徽标、ACP 权限触发器与听写禁用；智能体/模型选择与上下文占用保持可用，发送键切换为 `Stop reply`。`composer-controls-row.test.tsx` 新增 `disables secondary controls and keeps the model surface while streaming`；`acp-permission-selector.test.tsx` 新增 `disables the trigger while a run owns the conversation` 与 `closes an open permission menu when a run starts`（运行开始时收起已打开的菜单，选项按钮同时受 `disabled` 约束，`apply` 内也有早退保护）。
- 运行态视觉未在浏览器 mock 中截取：mock 没有把会话强制置为 streaming 的钩子；运行态布局、禁用项与停止按钮由上述单测断言。真实 Stop 路径的端到端演练由 T021 补充（见 U4）；本次未修改 `handleStop → piAbort` 的既有停止语义。

回归命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/chat lib/chat
# exit 0；122 passed files；1226 passed tests
bun run typecheck
# exit 0
```

状态：passed（布局、容器收起、无用量与运行态单测）；运行态中止的端到端演练见 T021。

### U4 窗口标题（SC-003/SC-006）

- 映射单测 `runStateTitle`：运行中 `Running · <title>`、无标题仅 `Running`、空闲恢复标题、`untitled` 视为无标题、中文标签可替换；5 passed。
- `src-tauri/capabilities/main.json` 已包含 `core:window:allow-set-title`；前端在 `isStreaming`/会话标题变化时调用 `getCurrentWindow().setTitle()`，失败静默降级，卸载时恢复基线标题。
- 原生标题自动验证（T019）：`e2e/specs/chat-window-title-run-state.spec.ts`，英文与中文两个用例，均在 WebView 内通过 `__TAURI_INTERNALS__.invoke("plugin:window|title", { label: "home" })` 读回原生标题：
  - 英文用例：seed 后先跑完一轮，让会话标题从占位 `E2e` 稳定为消息文本 `E2E run-state window title`；第一轮覆盖 `Running · E2e`，第二轮覆盖运行中 `Running · E2E run-state window title` 与 `agent_end` 后恢复同值。
  - 中文用例：`pinUiLocale("zh-CN")` 后等待 UI 出现「设置」，新会话运行中读回 `进行中 · E2e`，结束后恢复为派生的 `E2E run-state window title`。早期实现复用了全局 `Running`（译文「运行中」），T020 已改为窗口标题独立源文案 `In progress`（zh-CN「进行中」），不再影响其它界面。
- 命令与结果（退出码直接取自命令，不经管道）：

  ```bash
  cd apps/screenpipe-app-tauri
  PATH="/opt/homebrew/opt/rustup/bin:$PATH" \
    SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
  # exit 0；Built .../target/debug-dev/screenpipe-app
  strings -a src-tauri/target/debug-dev/screenpipe-app | rg -qi webdriver
  # exit 0（构建含 e2e WebDriver）
  bun run test:e2e -- --spec e2e/specs/chat-window-title-run-state.spec.ts > /tmp/e2e-title.log 2>&1
  echo $?
  # 0；2 passing (16.8s)；连续两次均 exit 0
  ```

- 迭代记录：首次 `build:tauri:e2e` 未带 rustup PATH，Tauri CLI 报 `cargo metadata ... No such file or directory`；补 PATH 后构建通过。初版 E2E 误以为 seed 标题等于消息文本，实际 seed 先写占位标题 `E2e`，导致前置断言两次失败；最终用例改为「第一轮稳定标题、第二轮断言运行态与恢复」，并增加中文用例。
- E2E TypeScript：`bun x tsc -p e2e/tsconfig.json --noEmit` 目前有既有错误（`Bun` 类型缺失及若干历史 spec），不能作为全量门禁；新增 spec 与改动 helper 用等价的单文件 tsc 配置检查 exit 0。
- 证据：`evidence/u4-window-title-running.png`（英文运行态断言命中时）、`evidence/u4-window-title-restored.png`（英文结束恢复后）、`evidence/u4-window-title-zh-running.png`（中文运行态断言命中时）。WebDriver 的 `browser.saveScreenshot`/`getTitle()` 只覆盖 WebView（`tauri-plugin-webdriver` 的 `get_title()` 返回 `document.title`，此应用为空），所以原生标题的断言语义来自 Tauri window API 读回，而不是截图或 WebDriver 标题。

已验证：

- Tauri 窗口标题状态：英文 `In progress · <会话标题>`、中文 `进行中 · <会话标题>`，以及 `agent_end` 自然结束后的恢复（E2E）。
- OS 层可见性：`osascript`/System Events 读取 `screenpipe*` 进程的原生窗口标题，运行中读到 `In progress · <标题>`，结束后回到会话标题且不再包含运行前缀（T020；中文文案由 Tauri 标题用例覆盖）。
- 会话切换：运行中切到另一个会话，标题立即复位为目标会话标题；后台会话的 `agent_end` 不覆盖前台标题（T020）。
- Stop 恢复：真实 Pi 子进程 + 本地 mock model server + 真实 Chat 发送路径，点击 Stop 后 3 秒内标题恢复（T021）。
- 标题映射单测与 `core:window:allow-set-title` 权限。

剩余限制：

- OS 证据是 System Events 读回的原生窗口标题（窗口管理器/⌘Tab 使用的同一属性），没有对 Mission Control 做像素级截图。
- 无人值守会话未做人工录屏复核。

SC-003 状态：passed（OS 层标题读回、运行中/结束恢复、切换会话复位、Stop 后 3 秒恢复；未做 Mission Control 像素截图）。

### T020/T021 收口命令与结果

```bash
cd apps/screenpipe-app-tauri
bun run test:e2e -- --spec e2e/specs/chat-window-title-run-state.spec.ts
# exit 0；4 passing (33.8s)
#   ✓ 合成运行中显示 In progress · <标题>，agent_end 恢复
#   ✓ System Events 原生窗口列表读到运行中标题与恢复后的标题
#   ✓ 运行中切换会话复位，后台结束不覆盖前台
#   ✓ 中文运行中显示 进行中 · <标题>，结束后恢复
#   无辅助功能权限时 OS 用例 skip，不退化为 WebView 截图

bun run test:e2e -- --spec e2e/specs/chat-window-title-stop-recovery.spec.ts
# exit 0；1 passing (32.6s)
#   ✓ 运行中点击 Stop，3 秒内恢复会话标题
```

SC-006 状态：passed（122 files / 1226 tests 全绿；新增标题映射与 E2E 覆盖）。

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

## T015 规格与实现一致性审计

审计范围：`specs/025-agent-execution-visibility/spec.md`、`plan.md`、`data-model.md`、`tasks.md` 与 `5781aaef2..HEAD` 的实现差异。

### 三项硬约束

```bash
git diff --stat 5781aaef2..HEAD -- apps/screenpipe-app-tauri/src-tauri/src apps/screenpipe-app-tauri/lib/chat/types.ts
# 无输出

git diff --name-status 5781aaef2..HEAD -- apps/screenpipe-app-tauri/src-tauri
# M apps/screenpipe-app-tauri/src-tauri/capabilities/main.json
```

- **无新增持久化字段**：Rust 侧只有 `capabilities/main.json` 增加 `core:window:allow-set-title`；`lib/chat/types.ts` 未改，无 store/DB/migration 变更。
- **无新增模型调用**：新文件 `lib/chat/agent-flow.ts`、`lib/chat/run-state-title.ts` 与 `components/chat/agent-flow/*` 均未出现 `fetch(`、`invoke(`、`commands.`；阶段归并是纯函数。
- **无事件协议变更**：`ContentBlock` 联合与 `ToolCall` 字段未改；`lib/dev/browser-tauri-mock.ts` 只给 mock 会话补 `contentBlocks` 夹具，不进入运行时代码路径。

### 需求与证据对照

| 需求 | 实现 | 证据 | 结论 |
|---|---|---|---|
| FR-001 | `message-content.tsx` 仅对非用户消息且 `toolCount > 0` 挂载 `AgentFlow` | U2 纯文本轮无 `agent-flow`；组件测试无工具不渲染 | 一致 |
| FR-002 | `lib/chat/agent-flow.ts` 规则归并，固定四阶段词表 | 9 条纯逻辑测试 | 一致 |
| FR-003 | `phase-chips.tsx` 按钮 + `aria-pressed` + 起始事件索引跳转 | 组件测试点击芯片断言滚动目标 | 一致 |
| FR-004 | `trace-list` / `trace-timeline` 共用同一事件数组；200 条分页 | 双视图条数/文本一致；250 条夹具首屏 200 | 一致 |
| FR-005 | `composer-controls-row.tsx` 一行 `flex-nowrap`，智能体/模型/推理/占用/发送同排 | 1024/1440 截图；800/900px DOM `scrollWidth === clientWidth` | 基本一致；显式优先级隐藏未实现（见残余风险） |
| FR-006 | 运行态禁用附件/听写，保留智能体、模型与占用；发送变停止 | `composer-controls-row.test.tsx` 运行态断言；停止调用既有 `handleStop` | 控件行为一致；工具调用边界沿用既有 `piAbort`，未新增/未端到端演练 |
| FR-007 | `run-state-title.ts` + 每窗口 `getCurrentWindow().setTitle()`，卸载恢复基线 | 5 条映射测试；`capabilities/main.json` 权限；E2E 原生标题读回 + System Events OS 层读回 + Stop 恢复 | 一致；中文「进行中」、OS 可见性、切换会话复位与 Stop 后 3 秒恢复均已验证（U4，T020/T021） |
| FR-008 | `contextUsagePercent` 整数百分比；无快照或无上限返回 `null` | 7 条 usage-popover 测试；浏览器无用量时无 `%` 文本 | 一致 |
| FR-009 | `follow-bottom.tsx` + `agent-flow-scroll` 滚动监听 | 组件测试上滚出现、点击回底 | 一致 |
| FR-010 | 10 条新文案进 `zh-CN.json`；既有 6 条复用 | i18n:prepare + 双语浏览器断言 | 一致 |

### 文档修正与残余风险

- `tasks.md` T008 原先写 `lib/chat/message-rendering.ts`，实际挂载点是 `components/chat/standalone/message-content.tsx`（`standalone-chat.tsx` 的消息渲染器）；已按实现更正任务文本，`plan.md` 的「standalone/*（消息渲染调用点）」本就一致。
- FR-005 的「按优先级隐藏次要项」没有写成断点显式隐藏；当前是 `flex-nowrap + overflow-x-clip + 智能体选择器可收缩`。在支持的最小窗口 800×600（`src-tauri/src/window/show.rs:815`）下实测 6 个控件仍全部可见且无横向滚动；更窄或 ACP 额外控件同时出现时存在被裁切的风险，未验证。
- FR-006 的停止边界没有新增代码；`handleStop → piAbort` 是既有路径，本切片只保证运行态按钮进入该路径。T021 已用真实 Pi + mock model server 验证 Stop 后标题恢复；「持久化不中断」由既有 piAbort 路径承担，本轮未单独断言落盘完整性。
- FR-007 的「按窗口维护 run-state 所有权」以每个窗口各自 `setTitle` 与其基线标题恢复实现，没有跨窗口所有权表；后台窗口不会改写前台窗口标题。T020 已验证同窗口运行中切换会话的复位与后台 `agent_end` 不覆盖前台标题。

状态：passed（三项硬约束与需求映射核对完成）；文档已更正 1 处路径，残余风险如上。

## T016 全量相关回归（SC-006）

命令与结果：

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | `tsc --noEmit` 无输出 |
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib/chat components/chat` | 0 | 122 passed files；1223 passed tests；0 failed；0 skipped |

与 T001 基线（119 files / 1202 tests）比对：

- 文件数 +3：`lib/chat/__tests__/agent-flow.test.ts`、`lib/chat/__tests__/run-state-title.test.ts`、`components/chat/agent-flow/__tests__/agent-flow.test.tsx`。
- 测试数 +21：三个新文件贡献 20（9 + 5 + 6），`composer-controls-row.test.tsx` 新增运行态断言 1。
- `components/usage/usage-popover.test.tsx` 的整数百分比测试不在本命令范围（`components/usage`），已在 T010 单独执行：7 passed。
- 无删除的测试文件或测试用例；无失败、无跳过。

状态：passed。

## T017 PR 准备

not-run：用户未要求 PR 或 push，本轮只按授权把分支合并到 `Master-2`。PR 所需证据已分别落在 T009、T013、T016；若后续需要 PR，直接摘入即可。

## 合并后集成回归

`feature/agent-role-identity` 以 `--no-ff` 合并进 `Master-2`，合并提交 `97f34fa36`（第一父 `99a4f3ea7`，第二父 `5320fc5ec`）。

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && bun install` | 0 | 刷新 `file:../../packages/workflows-ui` 依赖副本 |
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 |
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest` | 0 | 583 passed / 1 skipped files；6403 passed / 1 skipped tests |

首次合并后回归曾失败：`workflow-model-selector.tsx` 报 `agent:${string}` 不能赋给 `WorkflowModelMode`，另有 2 条 `lib/workflows` 测试失败。根因是主 checkout 的 `node_modules/@screenpipe/workflows-ui` 仍是 11 月 16 日的 `preset:` 旧副本（feature worktree 已刷新为 `agent:`）；源码合并结果本身一致。`bun install` 刷新副本后恢复全绿，未改动源码。该环境问题同时记录在 `specs/024-agent-terminology/acceptance.md` 的「分支与集成状态」。

状态：passed。

## 修复分支合并（T018/T019）

`fix/agent-visibility-gaps` 以 `--no-ff` 合并进 `Master-2`，合并提交 `fb01ec076`（第一父 `834d377b3`，第二父 `29693ef21`）。T018 补 composer 窄宽度收起与运行态禁用，T019 新增原生标题 E2E，把 U4 从 blocked 推进到部分通过（运行中与 `agent_end` 恢复已验证；OS 显示与停止恢复仍未验证）；T017（PR）维持 not-run。

合并后集成回归（主 checkout，未改动源码）：

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 |
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest components/chat lib/chat` | 0 | 122 passed files；1225 passed tests |

E2E 证据来自该分支在合并前构建的 `--features e2e` 二进制；合并后未重新构建 E2E 产物。worktree 与分支保留，未推送、未开 PR。

## 修复分支二次合并（ACP 权限收紧 / 中文标题）

`fix/agent-visibility-gaps` 在第一次合并后继续收口，并以 `--no-ff` 再次合并进 `Master-2`：合并提交 `1f46891c7`（第一父 `81367c567`，第二父 `da9d29c91`）。内容包括运行开始时收起已打开的 ACP 权限菜单、选项按钮禁用与 `apply` 早退，以及 E2E 的 zh-CN 原生标题断言和 U3/U4 修正。

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 |
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest components/chat lib/chat` | 0 | 122 passed files；1226 passed tests |

E2E 二进制在第二次合并前用 `PATH="/opt/homebrew/opt/rustup/bin:$PATH" SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` 重新构建（exit 0）；标题 spec 英文+中文 2 passing，连续两次 exit 0。worktree 与分支保留，未推送、未开 PR。

## 验收修复分支合并（T020/T021 / 024 T018）

`fix/agent-role-acceptance` 以 `--no-ff` 合并进 `Master-2`，合并提交 `fa8b42f2e`（第一父 `201291bc4`，第二父 `93c0e52fa`）。该切片补齐 025 的 OS 标题读回、会话切换与 Stop 恢复，024 的真实 App 旧 store 升级 E2E 与历史 Rust 基线比对，以及 023 T025 的 blocked 记录。E2E 证据来自合并前在 worktree 构建的 `--features e2e` 二进制；合并后未重新构建 E2E 产物。

合并后集成回归（主 checkout）：

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && bun install` | 0 | 刷新 `file:../../packages/workflows-ui` 依赖副本 |
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 |
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest` | 0 | 583 passed / 1 skipped files；6406 passed / 1 skipped tests |

worktree 与分支保留，未推送、未开 PR。
