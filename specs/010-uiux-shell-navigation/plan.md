<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: SDD 008 F2 主窗口外框与导航视觉

**Branch**: `feature/uiux-shell-navigation` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**Input**: `specs/010-uiux-shell-navigation/spec.md`
**代码基线**: `b65f2e58a7806490064205d874ac7e768541c0f9`

## Summary

在 F1 共享控件合同之上，整理主窗口持久外框、Home 主导航、Settings 分组导航、共享页脚和聊天列表的视觉层级。复用现有 shell、portal、状态源、Radix/DnD 组件和 Workflows 宽度 hook，只改必要的 className、可访问焦点和表面边界，不迁移导航所有权。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/app/(main)/{layout,home/page,settings/page}.tsx`；`components/{app-sidebar,sidebar-nav-list,sidebar-footer,chat-sidebar}.tsx`；回归测试分别为 `components/app-sidebar.window-drag.test.tsx`、`components/__tests__/sidebar-nav-list.test.tsx`、`components/workflows/workspace-width.test.tsx`、`components/__tests__/sidebar-contrast.test.ts`、`components/__tests__/sidebar-footer.test.tsx`，另有聊天列表焦点测试 `components/__tests__/chat-sidebar-focus.test.tsx`。
- **语言与依赖**：TypeScript/React/Tailwind；复用 F1 已有 Inter、语义 token、Radix、dnd-kit、Lucide、Vitest；不新增依赖。
- **接口与调用方**：保留 `AppSidebarLayout`、`AppSidebar`、`SidebarNavListProps`、`SidebarFooter`、`useSidebarWidth`、`screenpipe:sidebar-width`、`navigationFooter`、`data-testid`/E2E 锚点和 section URL。
- **数据与部署**：无新数据/API/设置；mock 仍使用内存 Tauri/引擎替代，不构建 Tauri。
- **验证工具**：Bun 定向 Vitest、typecheck、`bun run dev:web`、Ego Browser；触及窗口拖拽外观但不改原生实现，真实 Tauri/WebKit 保留为 not-run。仓库根 README 指定 `dev:web` 默认占用 1420，本轮已有其他 WorkTree 使用该端口；验证时使用空闲端口的等价 Next mock 服务，不停止他人服务。
- **性能与资源约束**：不新增 JS 轮询、布局状态或持续动画；仅使用已有 Tailwind 过渡和 CSS 布局。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | F2 单独规格、基线为 F1 完成 SHA；只承接主外框和导航视觉 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 保留 portal、状态 hook、section URL、DND、Workflows 宽度和恢复边界 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 本轮不触及录制、DB、权限、隐私或后端；不新增后台工作 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | 定向前端测试和 browser mock 必跑；原生拖拽/WebKit 不在视觉 mock 中，记录 not-run |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | tasks.md 映射 FR/SC；acceptance.md 保留 passed/not-run 边界 |

## Project Structure

### Documentation (this feature)

```text
specs/010-uiux-shell-navigation/
├── spec.md
├── plan.md
├── tasks.md
├── acceptance.md
└── checklists/requirements.md
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `components/app-sidebar.tsx` | 修改 | 持久 shell 的表面、边界、separator 和响应式约束；不改宽度/拖拽逻辑 |
| `components/sidebar-nav-list.tsx` | 修改 | Home nav 行、选中/焦点/菜单视觉；保留 test id、DND 与菜单行为 |
| `components/sidebar-footer.tsx` | 修改 | Settings/Help/Feedback/team 入口的一致密度和焦点；保留回调和菜单 |
| `app/(main)/home/page.tsx` | 修改 | Home 顶部 chrome、内容列和 sidebar portal 的视觉层级；不改 section 状态 |
| `app/(main)/settings/page.tsx` | 修改 | Settings sidebar/header/content 层级；不改 section 解析、搜索或表单 |
| `components/chat-sidebar.tsx` | 必要时最小修改 | 只整理聊天列表在 Home sidebar 中的表面/密度；保留会话选择、后台流和数据获取 |
| `components/app-sidebar.window-drag.test.tsx` | 复用/必要时修改 | 证明主窗口拖拽热区及交互控件不会误触发拖拽；不把 jsdom 结果当成原生窗口验证 |
| `components/__tests__/sidebar-nav-list.test.tsx` | 复用/必要时修改 | 证明导航选择、可访问选中态、拖动/右键菜单、隐藏与恢复、禁用项行为 |
| `components/workflows/workspace-width.test.tsx` | 复用/必要时修改 | 证明 Memory 与桌面 Workflows 宽度同步、独立 Web Workflows 宽度隔离 |
| `components/__tests__/sidebar-contrast.test.ts` | 复用/必要时修改 | 验证侧栏次要文字在亮暗背景的对比度；它是 `.test.ts`，不是 `.test.tsx` |
| `components/__tests__/sidebar-footer.test.tsx` | 复用/必要时修改 | 证明 Help、Feedback、Settings、Team 回调和既有锁定行为 |
| `components/__tests__/chat-sidebar-focus.test.tsx` | 复用/必要时修改 | 证明聊天列表选中、焦点和会话顺序语义；不重测聊天后台流 |
| `e2e/specs/{home-window,settings-sections,chat-settings-background-stream}.spec.ts` | 仅按变更影响复核 | 原生 E2E；本轮若只变更外观，记录未运行，不声称浏览器 mock 覆盖它们 |

## Implementation & Dependencies

1. T001 建立 F2 规格与基线记录。
2. T002 完成调用方、fixture 和测试盘点，固定必改文件。
3. T003 先补/调整行为合同测试，覆盖导航选择、隐藏/恢复、焦点、窗口拖拽和宽度。
4. T004–T006 按文件所有权顺序整理 shell、Home nav/聊天列表和 Settings/footer；同一文件不并行。
5. T007 执行定向测试、typecheck、diff 检查和浏览器 mock；保存改前/改后亮暗主题与 1440×900、1024×768、900×720 证据，标注字体状态、溢出结果和截图环境。若当前浏览器工具无法配置全部视口，按实际记录，不伪称覆盖。
6. T008 核对规格与范围，更新 SDD 008 的 F2 总任务状态并提交收尾。

## Migration & Recovery

无迁移。恢复时按提交边界回退 F2 的外观 className 和测试/规格文档，不触碰用户存储、聊天会话或导航状态。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001–003 / SC-001 | `bun x vitest run --config vitest.config.ts components/app-sidebar.window-drag.test.tsx components/__tests__/sidebar-nav-list.test.tsx components/workflows/workspace-width.test.tsx components/__tests__/sidebar-contrast.test.ts components/__tests__/sidebar-footer.test.tsx components/__tests__/chat-sidebar-focus.test.tsx` | jsdom、现有状态 mock | 侧栏拖拽、导航选择/菜单、宽度同步/隔离、页脚回调、聊天焦点和对比度通过 | `acceptance.md` |
| FR-001–004 / SC-002 | `bun run typecheck`; `git diff --check` | F2 WorkTree | 类型和空白检查通过；无业务/API/依赖变化 | `acceptance.md` |
| FR-005 / SC-002/004 | `bun run dev:web`，访问 `/home`、`/settings`；使用 1440×900、1024×768、900×720，亮暗主题和键盘 | Chromium mock、合成数据 | Home/Settings 来回切换、折叠/展开、当前项和无横向溢出可见；截图说明 mock 边界 | `acceptance.md` 与 evidence |
| FR-004 / SC-003 | `git diff --name-only ...`，检查 package/lockfile、API/存储关键字 | WorkTree | 没有新增依赖、API、数据迁移、权限或录制改动 | `acceptance.md` |

## Complexity Tracking

本轮不增加复杂度；复用既有 shell、状态源和测试。
