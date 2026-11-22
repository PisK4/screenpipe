# Implementation Plan: 动效采用（状态切换与 reduced-motion 保障）

**Feature**: `specs/024-uiux-motion-adoption/`
**Baseline**: `9d13d0a8`（023 补丁尖端，未合入 Master-2）
**Worktree**: `screenpipe-worktrees/uiux-motion-feedback`，分支 `feature/uiux-motion-feedback`

## 技术方案

只改现有组件的 Tailwind 类名与少量局部状态，不新增依赖。动效统一 150ms、只作用于 `opacity`/`color`/`transform`；减少动态效果由组件级 `motion-reduce:*` 与 `app/globals.css` 的全局网共同兜底。

新增一个局部可测单元 `components/settings/connect-state-icon.tsx`：四个 MCP 面板共用同一套固定槽图标交叉，避免四处复制同一段 JSX。其余改动留在原文件。

## 文件与调用方

| 文件 | 改动 | 调用方/回归 |
|---|---|---|
| `components/chat/standalone/turn-status.tsx` | 新增局部 `usePrefersReducedMotion`（`matchMedia` + change 监听，懒初始化）；`ScanGlyph` 在 reduce 时冻结 `tick` 并跳过 interval；chevron 改 `transition-[color,transform] duration-150 motion-reduce:transition-none` | `components/chat/standalone/chat-message-list.tsx`；`turn-status.test.tsx` |
| `components/meeting-notes/past-meetings.tsx` | 复制按钮图标改为固定 `h-3 w-3` 槽内三层透明交叉，`data-state={copyState}` | `meeting-notes/list-view.tsx`；`past-meetings.test.tsx` |
| `components/settings/connect-state-icon.tsx`（新增） | `phase: "idle" | "busy" | "error"` 固定槽交叉图标，`data-state` 暴露测试锚点 | `connections-section.tsx`；新增 `__tests__/connect-state-icon.test.tsx` |
| `components/settings/connections-section.tsx` | Claude/Cursor/Codex/Grok 四个连接按钮改用 `ConnectStateIcon`，文案与禁用不变 | `post-install-connections-modal.tsx`、`workflows/integrated-workflows.tsx`；新增图标测试 + 现有 `connection-descriptions.test.tsx` 回归 |
| `components/settings/acp-setup-progress.tsx` | 标题图标固定 4x4 槽交叉；步骤圆点与连接线加 `transition-colors duration-150 motion-reduce:transition-none` | `acp-install-gate.tsx`、`acp-preset-defaults.tsx`；`acp-setup-progress.test.tsx` |

## 设计约束

- 固定槽：交叉淡入的图标必须绝对定位在同一尺寸容器内，按钮/步骤行不因状态切换改变布局。
- 成功语义：只有真实 `await` 成功后才显示 Check；失败/取消立即回退，不等待退场。
- reduce：首帧即静态终态；扫描 ticker 不创建；系统偏好变化通过 `matchMedia` 监听实时生效。
- 不碰 `chat-message-list.tsx` 外层 `motion.div`、共享 `Tabs`、侧栏与原生宿主几何。
- 不新增全局 CSS 规则，不引入 `transition-all`。

## 测试策略

- 扩展 `components/chat/standalone/turn-status.test.tsx`：reduce 下推进 fake timers 后格子 class 不变；默认下同周期内变化；chevron 过渡类与展开朝向；卸载后无残留定时器（`vi.getTimerCount()`）。
- 扩展 `components/meeting-notes/past-meetings.test.tsx`：pending → `copying`、resolve → `copied`、reject → `idle`；行点击不触发选择。
- 新增 `components/settings/__tests__/connect-state-icon.test.tsx`：三个 phase 的 `data-state` 与唯一可见图标。
- 扩展 `components/settings/acp-setup-progress.test.tsx`：步骤圆点/连接线过渡类与 `data-step-state` 不变。
- 回归：`components/__tests__/motion-feedback-contract.test.ts`、`components/__tests__/reduced-motion.test.ts`、`components/__tests__/dialog-motion.test.tsx`。
- 命令：`bun x vitest run --config vitest.config.ts <文件>`；`bun run typecheck`；`git diff --check`。

## 风险与边界

- jsdom 只证明类名与状态机，不证明中间帧；观感需浏览器 mock 与截图，未跑记 `not-run`。
- `matchMedia` 在 jsdom 中由 `vitest.setup.ts` 提供 no-op 默认；reduce 测试必须显式替换并在 `afterEach` 恢复，避免串扰。
- 连接按钮的文案宽度仍会随状态变化（既有行为），本切片只保证图标槽不跳动；不承诺整按钮尺寸动画。
- 若未来把 `ConnectStateIcon` 用于非 MCP 面板，需要重新确认合法状态集合。
