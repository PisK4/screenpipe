# F5 实际验收记录

## 当前状态

- 状态：已完成；T001–T006 均已完成。
- WorkTree：`feature/uiux-meetings`
- 基线：`3cd459dc8c3d370211230b84c5575ff888bf0946`
- Task 提交：T001 `1c7c25823`、T002 `4a14e92fe`、T003 `bf24a2928`、T004 `522bb0ea6`、T005 `68edda8f8`、T006 `57bb505db`。
- 数据与环境：测试使用合成会议；浏览器检查使用 `dev:web` mock。

## 验收结果

| 需求 | 检查 | 结果 | 证据/限制 |
|---|---|---|---|
| FR-001–002 | 会议组件定向 Vitest | passed；3 文件、73 项通过，退出码 0 | `meeting-workspace.test.tsx`、`meeting-chat-panel.test.tsx`、`index.test.tsx` |
| FR-003–004 | `dev:web` 合成会议交互；四种视口、亮暗主题 | passed；横向溢出 0；字体 loaded | `evidence/` 共 16 张改前/改后截图；关闭/Escape 均恢复焦点，会议与转录滚动位置保留 |
| FR-005 | 调用链与差异范围静态核对 | passed；`git diff --check` 退出码 0 | 未触及录制、会议 API、日历、分享、转录数据或原生窗口 |

### T003 实现与定向回归

- 会议聊天按钮改用 `aria-expanded` 与稳定 `aria-controls`，收起时保留隐藏关联目标；关闭按钮和面板内 Escape 关闭后由共享焦点钩子归还焦点。
- 面板保持绝对定位，纪要/转录主区域继续挂载，聊天状态由 NoteView 保持。
- `bun x vitest run --config vitest.config.ts components/meeting-notes/meeting-workspace.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/index.test.tsx`：3 个文件、73 项通过，退出码 0。
- `bun run typecheck`：退出码 0；`git diff --check`：退出码 0。
- 既有面板图片测试输出 Tauri mock 的媒体读取错误、React nesting/act 警告，但测试通过；该测试路径与本次改动无关，本轮未调整。
- T003 提交：`bf24a2928`。

### T002 测试先行

- `bun x vitest run --config vitest.config.ts components/meeting-notes/meeting-workspace.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx`：66 项中 63 项通过、3 项预期失败，退出码 1。
- 预期失败分别是待新增的 `MeetingContextToggle`、聊天面板稳定 ID、Escape 一次按键关闭；未通过的其它测试：无。

### T004 定向回归

- 会议聊天按钮使用 `aria-expanded` 和稳定 `aria-controls`；收起时保留隐藏关联目标，关闭后焦点返回按钮。
- `bun x vitest run --config vitest.config.ts components/meeting-notes/meeting-workspace.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/index.test.tsx`：3 个文件、73 项通过，退出码 0。
- `bun run typecheck`：退出码 0；`git diff --check`：退出码 0。
- 面板内 Escape 会关闭浮层；关闭按钮和 Escape 都已在 Chromium 中观察到触发按钮得到焦点。
- 既有面板图片用例会因 Vitest 中没有真实 Tauri runtime 而输出媒体读取错误、React nesting/act 警告，但测试通过；未更改该路径。

### T005 浏览器验收

- `dev:web` 从 `/home` 打开合成 `sample meeting`；在 1440×900、1024×768、900×720、640×720，各亮/暗主题记录面板打开时截图，与原始基线 `3cd459dc8c3d370211230b84c5575ff888bf0946` 下相同 fixture/页面/标签/视口/字体条件配对，共 16 张。
- 合成会议的时间标签按运行时钟生成，前后截图会有数分钟差异；这些图片用于检查布局和状态，不用于像素差异测量。
- Chromium 检查四种视口横向溢出均为 0，字体状态为 loaded。开合/Escape 前后，会议标题和选中“Transcript”标签不变，转录局部滚动位置保持 90px；关闭后焦点返回 `meeting-chat-toggle`。
- 草稿未在 browser mock 实际输入验证：样例没有可用 AI preset，输入框为 disabled。组件测试验证面板继续消费父级传入的 draft/onDraftChange，但有效配置下的草稿端到端恢复为未运行。
- 浏览器 mock 只证明合成会议与 Chromium 中的呈现/键盘交互，不覆盖 Tauri/WebKit、原生录音或音频权限。

## 平台与风险

- Tauri/WebKit、原生录音、转录与系统音频：not-run；本轮只修改 React 呈现和键盘交互。

### T006 范围与交付核对

- F5 相对基线的差异只涉及 `meeting-notes` 的三个组件、一个面板 ID 常量及对应测试和切片规格；没有修改 Home 调用方、会议列表选择、查询、持久化、录音、日历、转录、分享 API、权限或原生窗口。
- `MeetingNotesSection` 仍持有当前会议选择；NoteView 仍持有标签、聊天草稿和会话。上下文开合不卸载 NoteView，也不新增会议或转录请求。
- SDD 008 总任务 T012 已标记完成，并链接本验收。
- T006 关闭切片与更新总任务提交：`57bb505db`。
