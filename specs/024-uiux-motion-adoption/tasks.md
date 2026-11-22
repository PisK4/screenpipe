# Tasks: 动效采用（状态切换与 reduced-motion 保障）

**Feature**: `specs/024-uiux-motion-adoption/`
**Baseline**: `9d13d0a8`
**Input**: `specs/023-uiux-motion-feedback/gap-audit-next.md` §6.1 的 C0/C1/A1/A2/A3。

## Phase 1: 基线与采用范围

- [X] T001 核对 023 已交付范围与 `gap-audit-next.md` 采用清单，确认本切片只做 C0、C1、A1、A2、A3；记录调用方、测试入口与不可回退的 023 验收记录，对应 FR-001–FR-007。

## Phase 2: reduced-motion 前置保障

- [X] T002 在 `components/chat/standalone/turn-status.tsx` 增加局部 `usePrefersReducedMotion`（懒初始化 + `matchMedia` change 监听 + 卸载清理），对应 FR-002。
- [X] T003 `ScanGlyph` 在 reduce 时冻结格子并跳过装饰性 interval，保留 1s 耗时计时器与 `role="status"`，对应 FR-001、FR-002。
- [X] T004 执行状态行 chevron 改为 `transition-[color,transform] duration-150 motion-reduce:transition-none`，对应 FR-003。
- [X] T005 扩展 `components/chat/standalone/turn-status.test.tsx`：reduce 冻结、默认变化、chevron 类与展开朝向、定时器清理；对应 FR-001–FR-003、SC-002。

## Phase 3: 控件内部状态切换

- [X] T006 会议行复制按钮改为固定 12px 槽三层交叉（Copy/Loader2/Check），暴露 `data-state`，对应 FR-004。
- [X] T007 扩展 `components/meeting-notes/past-meetings.test.tsx`：pending/resolve/reject 与行点击隔离；对应 FR-004、SC-003。
- [X] T008 新增 `components/settings/connect-state-icon.tsx`，`phase: idle | busy | error`，固定 12px 槽交叉；对应 FR-005、FR-007。
- [X] T009 新增 `components/settings/__tests__/connect-state-icon.test.tsx`：三 phase 的 `data-state` 与唯一可见图标；对应 FR-005。
- [X] T010 四个 MCP 面板连接按钮改用 `ConnectStateIcon`，文案与禁用状态不变；对应 FR-005。
- [X] T011 `components/settings/acp-setup-progress.tsx` 标题图标固定槽交叉，步骤圆点/连接线加 150ms 颜色过渡；对应 FR-006。
- [X] T012 扩展 `components/settings/acp-setup-progress.test.tsx`：过渡类与 `data-step-state` 不变；对应 FR-006。

## Phase 4: 回归与验收

- [X] T013 运行定向 Vitest（新增与回归文件）、`bun run typecheck`、`git diff --check`，把精确命令、用例数与退出状态写入 `acceptance.md`；对应 SC-001。
- [X] T014 启动浏览器 mock（未占用端口，`SCREENPIPE_I18N_MODE=cached`），在 1440×900 与 640×720、亮/暗、reduce 下复核复制按钮、连接按钮、ACP 步骤与执行状态行，保留截图；不可执行的组合记 `not-run`；对应 SC-004。
- [X] T015 在 `acceptance.md` 记录 passed/failed/blocked/not-run 与剩余风险（连接按钮失败即时性、reduce 动态切换、WebKit 未覆盖），不提交、不推送、不合并。
