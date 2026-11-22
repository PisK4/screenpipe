# Tasks: UI 动效补足

**Feature**: `specs/023-uiux-motion-feedback/`
**Baseline**: `b9126e439`
**Input**: 用户要求补足 008 落地后仍未实现的动效。

## Phase 1: 基线与范围

- [X] T001 核对 `b9126e439` 上 M01/M03/M05 已由 008 交付，确认本切片只做剩余缺口；记录调用方与测试入口，对应 FR-001–FR-006。

## Phase 2: 共享反馈

- [X] T002 收窄 `components/ui/toast.tsx` 根过渡为 `transition-[transform,opacity] duration-150`，保留 swipe transform；对应 FR-001。
- [X] T003 收窄 `components/ui/progress.tsx` 指示条过渡为 `transition-transform duration-150`；对应 FR-002。

## Phase 3: 入场反馈

- [X] T004 在 `components/settings/pipe-detail-viewport.tsx` 打开的 aside 增加 `animate-in fade-in-0 duration-150 motion-reduce:animate-none`；关闭仍立即 `hidden`；对应 FR-003。
- [X] T005 在 `components/settings/connection-detail-viewport.tsx` 打开的 aside 增加同类入场；对应 FR-003。
- [X] T006 在 `components/file-viewer.tsx` 内容容器增加同类入场；对应 FR-004。
- [X] T010 在 `components/activity-ledger.tsx` 宽窗活动详情 aside 增加同类入场；对应 FR-003。
- [X] T011 在 `components/chat/standalone/message-content.tsx` 把执行步骤 chevron 改为旋转过渡；对应 FR-005。
- [X] T012 恢复 `components/ui/command.tsx` 的共享 Dialog 150ms 淡入，移除 `animate-none`；对应 FR-005。

## Phase 4: 回归与验收

- [X] T007 扩展 `components/settings/__tests__/{pipe-detail-viewport,connection-detail-viewport}.test.tsx` 的动效与关闭语义断言；对应 FR-003、FR-006。
- [X] T008 新增 `components/__tests__/motion-feedback-contract.test.ts` 覆盖 Toast/Progress/文件查看器/chevron/命令面板合同；对应 FR-001、FR-002、FR-004–FR-006。
- [X] T009 运行定向 Vitest、`bun run typecheck` 与 `git diff --check`，把精确命令和结果写入 `acceptance.md`；对应 SC-001–SC-004。
