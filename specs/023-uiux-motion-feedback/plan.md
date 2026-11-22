# Implementation Plan: UI 动效补足

**Feature**: `specs/023-uiux-motion-feedback/`
**Baseline**: `b9126e439`（SDD 008 已合入 Master-2）
**Worktree**: `screenpipe-worktrees/uiux-motion-feedback`，分支 `feature/uiux-motion-feedback`

## 技术方案

只改 Tailwind 类名，不新增组件、依赖或 JS 动画。现有栈：Tailwind + `tailwindcss-animate` + Radix；全局 reduced-motion 规则在 `app/globals.css`，`MotionConfig` 在 `app/providers.tsx:66`。

## 文件与调用方

| 文件 | 改动 | 调用方/回归 |
|---|---|---|
| `components/ui/toast.tsx:28` | `transition-all` → `transition-[transform,opacity] duration-150` | `toaster.tsx`、`use-toast`；滑动关闭仍走 transform |
| `components/ui/progress.tsx:21` | `transition-all` → `transition-transform duration-150` | 设置页进度、上传进度 |
| `components/settings/pipe-detail-viewport.tsx:170` | 打开的 `<aside>` 增加 `animate-in fade-in-0 duration-150 motion-reduce:animate-none` | `pipes-section.tsx`；现有测试 `__tests__/pipe-detail-viewport.test.tsx` |
| `components/settings/connection-detail-viewport.tsx:162` | 同上 | `connections-section.tsx`；现有测试 `__tests__/connection-detail-viewport.test.tsx` |
| `components/file-viewer.tsx:287` | 内容存在时根容器增加 `animate-in fade-in-0 duration-150 motion-reduce:animate-none` | 文件查看器调用方；新增源码合同测试 |
| `components/activity-ledger.tsx:2350` | 宽窗活动详情 aside 增加同类入场 | 活动详情测试 `activity-ledger.test.tsx` |
| `components/chat/standalone/message-content.tsx:616,1524` | 执行步骤 chevron 改为单个 `ChevronRight` + `rotate-90` 150ms 过渡 | 6 个 message-content 定向测试 |
| `components/ui/command.tsx:40` | 恢复 Dialog 默认 150ms opacity 淡入，不再 `animate-none` | `command-palette.test.tsx` |

## 设计约束

- 关闭详情面板不播放退场：保持 `hidden` 立即生效，满足"关闭立即退出可访问树且焦点归还"。
- 宽窗详情是 grid 列宽变化，不做宽高动画；只让内容淡入。
- 文件查看器只在内容出现时应用入场类，skeleton 不加。
- 不触碰 `app/globals.css` 全局 reduced-motion 规则。
- Tabs 与侧栏的移动指示本切片不做：会改变现有视觉结构，需单独设计决定。

## 测试策略

- 扩展 `components/settings/__tests__/{pipe-detail-viewport,connection-detail-viewport}.test.tsx`：断言打开时 aside 含 `animate-in`、`duration-150`、`motion-reduce:animate-none`；关闭时 `aria-hidden="true"`。
- 新增 `components/__tests__/motion-feedback-contract.test.ts`：读取源码断言 Toast/Progress 不含 `transition-all` 且含 `duration-150`；文件查看器内容入场含 reduced-motion 兜底。
- 回归：`components/ui/shared-controls.test.tsx`、`components/__tests__/reduced-motion.test.ts`、`components/__tests__/dialog-motion.test.tsx`。
- 命令：`bun x vitest run --config vitest.config.ts <文件>`；`bun run typecheck`。

## 风险与边界

- 类名改动不证明真实观感、帧率或 WebKit；浏览器 mock 与录屏未跑时记 `not-run`。
- Toast 收窄过渡属性后，若未来有高度/背景过渡需求需显式加回，不用 `transition-all`。
- 详情面板若未来改为异步内容，淡入可能覆盖加载态；当前内容同步。
