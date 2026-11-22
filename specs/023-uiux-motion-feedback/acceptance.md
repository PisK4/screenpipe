# Acceptance: UI 动效补足

## 状态

- 当前状态：T001–T009 完成。
- 代码基线：`b9126e439fb1a189e0ec2c297eef4afa602931c8`。
- WorkTree：`feature/uiux-motion-feedback`。

## 范围核对（T001）

SDD 008 落地已交付 Ask 右栏（M01）、引用展开（M03）、发送按钮（M05）的 150ms 与 reduced-motion，并有对应测试；本切片不重复。剩余真实缺口为 Toast/Progress 的 `transition-all`、Pipes/连接/活动详情与文件查看器无内容入场。

## 实际改动

- `components/ui/toast.tsx:28`：`transition-all` → `transition-[transform,opacity] duration-150`，保留 swipe transform。
- `components/ui/progress.tsx:21`：`transition-all` → `transition-transform duration-150`。
- `components/settings/pipe-detail-viewport.tsx`：打开的 aside 增加 `animate-in fade-in-0 duration-150 motion-reduce:animate-none`；关闭仍 `hidden` 并保留焦点归还。
- `components/settings/connection-detail-viewport.tsx`：同上。
- `components/activity-ledger.tsx`：宽窗活动详情 aside 增加同类入场。
- `components/file-viewer.tsx`：内容存在时根容器增加同类入场。
- `components/chat/standalone/message-content.tsx`：执行步骤 chevron 从图标瞬时替换改为单个 `ChevronRight` + `rotate-90` 150ms 过渡。
- `components/ui/command.tsx`：移除 `animate-none` 与内联 `animation: none`，恢复共享 Dialog 的 150ms opacity 淡入。
- 测试：扩展两个详情视口测试与活动详情测试；新增 `components/__tests__/motion-feedback-contract.test.ts`（5 项）。

## 验证结果

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  components/settings/__tests__/pipe-detail-viewport.test.tsx \
  components/settings/__tests__/connection-detail-viewport.test.tsx \
  components/activity-ledger.test.tsx \
  components/__tests__/motion-feedback-contract.test.ts \
  components/ui/shared-controls.test.tsx \
  components/__tests__/reduced-motion.test.ts \
  components/__tests__/dialog-motion.test.tsx \
  components/__tests__/command-palette.test.tsx \
  components/chat/standalone/message-content.activity-icons.test.tsx \
  components/chat/standalone/message-content.repeated-tools.test.tsx \
  components/chat/standalone/message-content.agent-action.test.tsx
```

结果：11 个测试文件、114 项通过，退出码 0。Vitest 输出既有 Vite CJS Node API 弃用提示，不影响结果。

```bash
bun run typecheck
```

结果：退出码 0。

```bash
git diff --check
```

结果：退出码 0。

## 未运行与边界

- 未运行浏览器 mock、真实 App、WebKit 或录屏；不能声称实际观感、帧率、耗电或 WebKit 表现已改善。
- Tabs 移动指示与侧栏选中指示未实现：两者都会改变现有视觉结构，需单独设计决定，记 `deferred`。
- 组件测试只证明类名与开关语义，不证明动画在真实渲染中的中间帧。
