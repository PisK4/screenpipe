<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: SDD 008 F2 主窗口外框与导航视觉

## 当前状态

- 状态：已完成；T001–T008 均已完成。
- WorkTree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/uiux-shell-navigation`
- 分支：`feature/uiux-shell-navigation`
- 实施起始基线：`b65f2e58a7806490064205d874ac7e768541c0f9`

## 检查记录

| 需求/场景 | 检查与精确命令 | 环境、代码 SHA 与 diff | 结果/退出状态 | 证据、限制和下一步 |
|---|---|---|---|---|
| FR-001–005：T001 范围建立 | 已阅读 AGENTS、VISION、DESIGN、SDD 008 spec/plan/roadmap/workspace/quickstart、F1 acceptance 和 F2 调用方 | `b65f2e58a7806490064205d874ac7e768541c0f9`；仅 F2 文档新增 | passed（文档范围） | 不代表产品行为已验收 |
| FR-001–003：T002 调用方与 fixture 盘点 | `rg --files` 和定向 `rg -n` 阅读页面、portal、侧栏、宽度 hook、测试和 README；`bun x vitest run --config vitest.config.ts components/app-sidebar.window-drag.test.tsx components/__tests__/sidebar-nav-list.test.tsx components/workflows/workspace-width.test.tsx components/__tests__/sidebar-contrast.test.ts components/__tests__/sidebar-footer.test.tsx` | 基线 `b65f2e58a7806490064205d874ac7e768541c0f9`；前端测试用共享只读 node_modules symlink；浏览器服务尚未验证 | passed；5 个文件、54 项通过 | `plan.md` 固定文件所有权、行为约束与 E2E 边界。`chat-sidebar-focus.test.tsx` 已纳入后续定向验收；静态盘点和 jsdom 不证明真实视觉、拖拽几何或 WebKit 行为 |
| FR-001–003：T003 交互合同 | `bun x vitest run --config vitest.config.ts components/app-sidebar.window-drag.test.tsx components/__tests__/sidebar-nav-list.test.tsx components/workflows/workspace-width.test.tsx components/__tests__/sidebar-contrast.test.ts components/__tests__/sidebar-footer.test.tsx components/__tests__/chat-sidebar-focus.test.tsx` | `b65f2e58a7806490064205d874ac7e768541c0f9` + `components/__tests__/sidebar-nav-list.test.tsx` 焦点回归 | passed；6 个文件、75 项通过 | 新断言验证导航当前项、导航选项按钮可由键盘聚焦，并暴露可辨认焦点环类；隐藏/恢复、拖拽热区、宽度合同、页脚回调和聊天焦点复用既有回归。jsdom 不证明真实焦点环对比和原生 WebView 拖拽 |
| FR-001–003：T004 外框与 Home 顶部 chrome | `bun x vitest run --config vitest.config.ts components/app-sidebar.window-drag.test.tsx`; `bun run typecheck`; `git diff --check` | 修改前 HEAD `bcb45e021`；修改 `components/app-sidebar.tsx`、`app/(main)/home/page.tsx`；复用 node_modules symlink | passed；23 项通过，typecheck 通过，diff 检查通过 | 外框分隔线明确使用语义边框色；折叠、搜索、会议按钮统一 150ms 颜色过渡、键盘焦点环和 reduced-motion 类。拖拽判断、portal、状态、尺寸均未修改。真实 Tauri/WebKit 拖拽未运行 |
| FR-002–003：T005 Home 导航和聊天列表 | `bun x vitest run --config vitest.config.ts components/__tests__/sidebar-nav-list.test.tsx components/__tests__/chat-sidebar-focus.test.tsx`; `bun run typecheck`; `git diff --check` | 修改前 HEAD `1656f3a99`；修改 `components/sidebar-nav-list.tsx`、`components/chat-sidebar.tsx` 及聊天焦点测试 | passed；2 个文件、41 项通过，typecheck 通过，diff 检查通过 | 菜单项统一紧凑半径、150ms 颜色过渡和焦点环；聊天行统一 32px 最小高度、150ms 颜色过渡，并给会话按钮加可见键盘焦点环。选择、排序、隐藏恢复、右键菜单和后台流没有改动。截图留待 T007 |
| FR-002–003：T006 Settings 导航与共享页脚 | `bun x vitest run --config vitest.config.ts components/__tests__/sidebar-footer.test.tsx components/__tests__/sidebar-nav-list.test.tsx components/__tests__/sidebar-contrast.test.ts`; `bun run typecheck`; `git diff --check` | 修改 `app/(main)/settings/page.tsx`、`components/sidebar-footer.tsx` 和页脚焦点测试 | passed；3 个文件、30 项通过；typecheck 和 diff 检查通过 | Settings 分组导航、返回入口和页脚统一 F1 半径、150ms 颜色过渡及焦点环；当前项改用中性选中表面，不新增业务色。深链、搜索、过滤、页脚回调和 Workflows 共用实现未变 |
| FR-001–005：T007 最终回归 | `bun x vitest run --config vitest.config.ts components/app-sidebar.window-drag.test.tsx components/__tests__/sidebar-nav-list.test.tsx components/workflows/workspace-width.test.tsx components/__tests__/sidebar-contrast.test.ts components/__tests__/sidebar-footer.test.tsx components/__tests__/chat-sidebar-focus.test.tsx`; `bun run typecheck`; `git diff --check` | F2 WorkTree；测试依赖使用只读 `node_modules` symlink；Chromium 浏览器 mock | passed；6 个测试文件、77 项通过；类型检查和 diff 检查退出 0 | Home/Settings 在亮暗主题与 1440×900、1024×768、900×720 视口有改前后截图。截图文件信息已检查；浏览器实走 Home→Settings，字体状态为 loaded，视口无页面横向溢出。浏览器 mock 不证明 Tauri/WebKit、原生拖拽或其它操作系统行为 |
| FR-003–005：T007 浏览器 mock | 打开 Home 与 Settings 页面，检查导航结构、页面标题、字体加载和横向溢出 | 服务 `http://127.0.0.1:1422`；Chromium mock；实走视口 1917×957 | passed（mock 范围） | 页面截图位于 `evidence/`。Tauri/WebKit、Windows、Linux 和原生窗口拖拽仍为 not-run |
| FR-002–005：T008 范围复核 | `git diff b65f2e58a7806490064205d874ac7e768541c0f9..HEAD --name-only`；检查源码 diff；浏览器 mock 切换 Home、Settings、Workflows | F2 WorkTree；F2 修改范围为 Home/Settings/sidebar/chat-sidebar 视觉类名和焦点测试；浏览器实走工作区切换 | passed（mock 范围） | 浏览器保留各 workspace 自己的侧栏和 Workflows 列表，字体已加载，未发现整页横向溢出。diff 未改依赖、API、持久化数据、权限、录制状态或业务回调。Tauri/WebKit 和跨平台未实测；后续 F3 以 F2 分支验收提交为代码基线 |

## Visual Evidence

- 改前截图：`evidence/before-{home,settings}-{1440x900,1024x768,900x720}-{light,dark}.png`（另存一张旧尺寸 Home 截图）。
- 改后截图：`evidence/after-{home,settings}-{1440x900,1024x768,900x720}-{light,dark}.png`。
- Tauri/WebKit、Windows、Linux：not-run；浏览器 mock 不替代原生或跨平台证据。

## Blocked & Remaining Work

- F2 已完成；F3 聊天与 Ask 为后续切片，需在独立 WorkTree 中固定新的基线、规格和验收记录。
