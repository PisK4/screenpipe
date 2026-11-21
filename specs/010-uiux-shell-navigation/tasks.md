<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: SDD 008 F2 主窗口外框与导航视觉

**Input**: `spec.md`、`plan.md`、SDD 008 workspace contract。
**代码基线**: `b65f2e58a7806490064205d874ac7e768541c0f9`

## Format & Evidence

- 每个任务完成并本地验证后独立提交到 `feature/uiux-shell-navigation`。
- 只修改本任务范围内的文件；任务勾选不替代 `acceptance.md` 中的实际证据。
- 浏览器截图是 Chromium mock 证据，不替代 Tauri/WebKit 或跨平台实机证据。

## Phase 1: 范围与前置条件

- [X] T001 固定 F2 独立 SDD、WorkTree 基线和范围，把主外框、Home/Settings 导航、共享页脚和聊天列表调用方映射到 FR-001–005、SC-001–004。
- [X] T002 盘点 `app/(main)/{layout,home/page,settings/page}.tsx`、`components/{app-sidebar,sidebar-nav-list,sidebar-footer,chat-sidebar}.tsx` 及现有拖拽、导航、宽度、对比度和 Workflows fixture，更新 `plan.md` 的准确文件与非目标，对应 FR-001–003、SC-001。

## Phase 2: 合同与实现

- [X] T003 在 `components/app-sidebar.window-drag.test.tsx`、`components/__tests__/sidebar-nav-list.test.tsx`、`components/workflows/workspace-width.test.tsx` 和适用的页脚测试中补足 F2 所需的选择、隐藏/恢复、焦点、拖拽、宽度同步和回调合同，对应 FR-001–003、SC-001。
- [X] T004 在 `components/app-sidebar.tsx` 与 `app/(main)/home/page.tsx` 整理持久外框、顶部 chrome、Home 内容列和折叠入口的视觉层级；保留 portal、宽度、拖拽、section 状态、主题和字号，对应 FR-001–003、SC-002。
- [X] T005 在 `components/sidebar-nav-list.tsx` 与 `components/chat-sidebar.tsx` 统一 Home 导航行、菜单、当前 rail、焦点、聊天列表和滚动区域的层级与密度；保留 DND、右键、隐藏/恢复、会话选择和后台流，对应 FR-002–003、SC-001–002。
- [X] T006 在 `app/(main)/settings/page.tsx` 与 `components/sidebar-footer.tsx` 对齐 Settings 分组导航、返回入口、页头、页脚、Help/Feedback/Team 操作的视觉状态；保留搜索、section 深链、策略过滤、回调和 Workflows 页脚，对应 FR-002–003、SC-001–002。

## Phase 3: 验收与收尾

- [X] T007 执行 plan.md 的定向 Vitest、`bun run typecheck`、`git diff --check` 和浏览器 mock 走查；保存 Home/Settings 亮暗主题及 1440×900、1024×768、900×720 证据，记录字体、横向溢出和原生边界限制，对应 FR-003–005、SC-001–004。
- [X] T008 核对 F2 spec/plan/tasks/acceptance 与实际 diff 一致，确认无依赖/API/数据/权限/录制外溢，更新 SDD 008 F2 总任务状态并记录后续 F3 依赖，对应 FR-004–005、SC-003–004。

## Dependencies & Execution Order

```text
T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008
```

## Requirement Coverage

| 需求 | 实施任务 | 验收证据 |
|---|---|---|
| FR-001 | T001–T005 | T007 → `acceptance.md` |
| FR-002 | T002–T006 | T007 → `acceptance.md` |
| FR-003 | T003–T007 | T007 → `acceptance.md` |
| FR-004 | T001–T008 | T008 → `acceptance.md` |
| FR-005 | T002、T007、T008 | T007/T008 → `acceptance.md` |
| SC-001–004 | T003–T008 | `acceptance.md` 与 evidence |

## Blocked & Remaining Work

- T001–T008 均已完成；实际检查和限制见 `acceptance.md`。
