# Implementation Plan: Screenpipe UI/UX 现代化重构

**Branch**: `feature/uiux-design-system-plan` | **Date**: 2026-11-19 | **Spec**: [spec.md](spec.md)
**Input**: `specs/008-uiux-design-system-refresh/spec.md`
**代码基线**: `ae90fc63d19ea45a1c247cd04be1079a7f78d400`
**阶段说明**：以下为原设计与拆分计划，不是实际验收。SDD 007/022 合入后的文件范围和验证见 [Master-2 收敛计划](implementation-master2.md) 及 [验收](acceptance.md)。

## Summary

以一套稳定主工作区、清晰内容层级和一致控件反馈完成现代化方向。复用当前 Next.js、Radix、Tailwind、Lucide、持久侧栏及浏览器 mock，统一设计角色后分页面推进。仅在页面确实需要时提供可收起的局部上下文面板；不新增布局设置、接口或原型假数据。A/B/C 只是参考用途的对比，不变成产品选项。

阅读顺序：本页掌握范围 → [设计合同](contracts/design-system.md)与[页面合同](contracts/workspace.md)掌握目标 → [实施切片](roadmap.md)选择下一轮 → [验证指南](quickstart.md)执行验收。研究取舍见 [research.md](research.md)，概念和状态见 [data-model.md](data-model.md)。

## Technical Context

- **模块与路径**：桌面前端 `apps/screenpipe-app-tauri/`；设计入口 `docs/DESIGN.md`、`docs/VISION.md`。本轮写入只在当前规格目录。后续切片的准确文件和调用者样本见下表及 roadmap。
- **语言与依赖**：TypeScript `^5.9.3`、Next.js `15.5.21`、React `^18.3.1`、Tailwind `^3.4.19`；现有 Radix 原语、CVA、`lucide-react ^0.414.0`、Framer Motion `^11.18.2`、Vitest `^1.6.1`、Testing Library。以上为前端 `package.json` 声明，执行时以锁文件解析为准。本规划不新增依赖或工具链。
- **接口与调用方**：保留 `Button`/`buttonVariants`、Input 及 Radix Select/Switch/Tabs/Dialog 公共导出、props、ref、事件和受控/非受控能力；保留 `AppSidebarLayout`/`AppSidebar`、`SidebarNavListProps`、URL `section`、主题/字号/导航设置。消费者包括聊天、会议、Pipes、连接、设置、首启和独立窗口，不能仅验证陈列页。
- **数据与部署**：无新增数据实体、API、设置、迁移或服务；Windows/macOS/Linux 保持已有 WebView 和部署边界。开发验证使用内存 mock 与虚构数据，不用真实账户凭据或录制库填充陈列。
- **验证工具**：当前只做文件、链接、需求覆盖和版本检查；后续使用 Bun 的定向 Vitest、typecheck、`dev:web` 与按边界选择的官方原生入口，精确场景见 quickstart。
- **性能与资源约束**：不新增后台查询、轮询或录制热路径工作；hover 不依赖 JS；动画不重挂会话或逐帧触发 React 更新。基础改版用相同 fixture 比较长列表滚动/输入响应、控件位置和字体加载，不虚构 CPU 或帧率收益。
- **研究阶段结论**：R1–R7 已解决布局定位、字体来源、依赖选择、状态表达、原生验证边界和参考取舍；无阻止规划的技术未知。页面最终视觉稿和平台运行结果是后续切片的交付项。

## Constitution Check

| 检查 | 规划前 | 设计完成后 |
|---|---|---|
| 范围、基线与授权明确 | 记录新 worktree、完整 SHA；用户要求先规划 | 仅新增规划文档、实施总任务清单和旧原型参考图；没有生产实现，任务清单不构成实施授权 |
| 复用模块，兼容与恢复明确 | 读取现有控件、shell、字体、设置与测试 | 复用现有接口/状态；无迁移；每个实现切片有独立回退边界 |
| 录制、单 writer、权限/隐私保护 | 前端设计不涉及采集和 DB | 保留暂停、过滤、授权、来源；不得顺带改变 Provider、写入或上传行为 |
| 本地 eval 与平台边界明确 | 普通 UI 默认 browser mock，原生行为另验 | quickstart 列明浏览器/真实 App 分界及官方入口；每批记录实际测试数和视觉证据 |
| 需求与证据对应，资产来源统一 | 007 作为历史材料，不能当新基线运行证明 | FR/SC 映射在本页；规划审查见 planning-review，实施验收另写 acceptance，不预填 passed |

门禁结论：规划前及设计后均无未经说明的原则偏离。没有因为参考产品或实施路线图而新增功能或删码授权。

## Project Structure

### Documentation (this feature)

```text
specs/008-uiux-design-system-refresh/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   ├── design-system.md
│   └── workspace.md
├── roadmap.md
├── quickstart.md
├── planning-review.md
├── tasks.md
└── evidence/reference/          # 007 原型三张图和来源说明
```

`tasks.md` 将 F1–F9 整理为依赖清楚的实施总清单；它不替代各切片自己的 `tasks.md`，也不代表产品 UI 已实施或验收。`planning-review.md` 只记录规划文件与任务清单检查，不声称 UI 已完成。

### Source Code (repository root，未来落点)

以下相对路径中，前端文件均以 `apps/screenpipe-app-tauri/` 为根；另行写明的 `docs/`、`packages/`、`apps/screenpipe-workflows-web/` 从仓库根计算。

| 路径 | 后续操作与归属 | 消费者/fixture 影响 |
|---|---|---|
| `docs/DESIGN.md`；`docs/VISION.md` | F1：更新设计规则及 VISION 视觉段落 | 不改产品方向；和合同、token、测试一同交付 |
| `app/layout.tsx`；`app/globals.css`；`tailwind.config.ts` | F1：统一字体角色与明确过渡/焦点约定 | 会影响各窗口；保留透明窗口、主题初始化、字号、Workflows 标题变量和 reduced motion |
| `components/ui/{button,input,select,switch,tabs,dialog}.tsx` | F1：六类核心控件的呈现和无障碍合同 | 原有 API/导出不变，抽查实际消费者；不用新包装层 |
| `components/ui/{alert-dialog,textarea,label,checkbox,validated-input,validated-textarea,model-picker,popover,dropdown-menu,context-menu,tooltip,card,codeblock}.tsx`；`components/markdown/code-block.tsx`；`components/file-viewer.tsx` | F1：相邻继承与字体/焦点冲突；只修同一合同必需的部分 | 保留业务校验、代码字体与自定义覆写；文件编辑时按仓库规则补 header |
| `app/dev/ui-controls/page.tsx`（拟新增） | F1：仅 mock 可见的真实组件陈列 | 本地状态与长文案/错误/禁用 fixture；生产不显示，不调用后端 |
| `components/__tests__/{design-token-contract.test.ts,reduced-motion.test.ts,dialog-motion.test.tsx,sidebar-contrast.test.ts,ui-controls-contract.test.tsx}`（最后一项拟新增） | F1：保留现有保护，补共享交互与关联语义 | 不用大规模源码类名字符串断言替代真实渲染/视觉检查 |
| `app/(main)/{layout.tsx,home/page.tsx,settings/page.tsx}`；`components/{app-sidebar,sidebar-nav-list,sidebar-footer,chat-sidebar}.tsx` | F2：持久外框及两个现有侧栏内容的视觉一致性；F7：设置内容。共享文件按 roadmap 所有权顺序执行 | 宽度/导航偏好、深链、快捷键、后台聊天、窗口拖拽；当前单 portal 槽的页面所有权必须保留 |
| `components/standalone-chat.tsx`；`components/chat/standalone/`；`components/activity-ledger.tsx`；`components/rewind/`；`components/meeting-notes/` | F3/F4/F5：按任务拆开的高频内容 | 使用既有聊天、活动、时间线与会议 fixture/测试，不更换状态与数据获取层 |
| `components/settings/{pipes-section,connections-section,display-section}.tsx`；`components/settings/tool-logos.tsx`；`components/connected-share-app-icon.tsx`；`public/images/` | F6/F7：管理与品牌资产 | Pipes 配置/运行、连接授权、设置保存不变；素材按需、来源可追溯 |
| `components/workflows/`；仓库 `packages/workflows-ui/`；`apps/screenpipe-workflows-web/` | F8：现有跨工作区视觉衔接；共享包变化需另核消费者 | 不在 F1 顺带重写另一应用 token；本地/云、共享 UI 与独立预览需共同验收 |
| `app/{notification-panel,shortcut-reminder}/layout.tsx`；`components/browser-sidebar.tsx` | F9：独立窗口/原生衔接核对；主界面 `ShortcutGuide` 已退役，原生时间线归 F4 | 原生焦点须在隔离 App 验证；只允许 [SDD 021](../021-uiux-independent-windows/spec.md) 明列的 E2E 隔离和观察支持，不改生产窗口或安装策略 |

这些是经源码核对的起点，不是允许大批量修改整个目录。每轮实施规格必须把本轮准确文件与完整相关调用者缩小列出；若需要表外的业务行为变化，先修订范围。

## Implementation & Dependencies

顺序：F1 基础 → F2 持久外框 → F3 聊天、F4 活动/时间线、F5 会议 → F6 自动化/连接、F7 设置、F8 跨工作区 → F9 独立窗口与总体验收。详见 [roadmap.md](roadmap.md)。每个 F 编号是后续 SDD 切片建议，需由实施者按最新基线核对、拆分并生成任务；不是当前执行任务编号，也不授权实施。

1. F1 建立正式规范、真实组件陈列与状态回归，提供 `font-sans`、`font-mono`、现有语义色/半径和组件接口。复用当前 API，不为设计统一发明业务状态层。
2. F2 消费 F1 规则，保留持久外框、页面单槽 portal 与 URL/state 归属。只整理层级与反馈，不改变菜单自定义、宽度和挂载策略；Home 与 Settings 的导航所有权不在此轮合并。
3. 页面切片消费相同规则；一个切片修改共享文件时，其他切片等其稳定或明确文件所有权，不能按页面名称假定天然可并行。
4. F9 汇总此前目标平台检查及长列表/字号/主题回归。原生相关检查在各切片发生时就做，不到最终阶段才补第一次检查。

## Migration & Recovery

本轮无迁移、启停、部署、安装或用户数据变化。新增的规划材料可独立移除，不影响产品；不操作其他 checkout 的未提交变更。

未来每个切片以独立 PR/merge 为可逆边界。若不符合视觉或行为验收，停止推进后续切片，修正该切片或仅恢复该切片的样式/布局变更，保留其他人的工作与已有数据。共享默认值出错时同时恢复相关 token/控件与对应合同，不能只删保护测试。涉及不可逆数据/权限变化时必须另立规格，此路线图不授权执行。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果与证据 |
|---|---|---|---|
| FR-001/011、SC-004：当前阶段 | `git status --short --branch`；`git diff --check`；本目录文件空白/链接/占位检查 | 规划 worktree，指定 SHA | 仅有当前规格目录变更，0 生产改动；设计、路线图和任务清单一致，实际结果见 [planning-review.md](planning-review.md) |
| FR-002/003/007、SC-001 | 对照 workspace 合同逐页审阅；检查参考图 provenance | 文档、旧合成图 | 主骨架明确、A/B/C 非功能、必要文案未被误删 |
| FR-012、SC-006 | 对照 workspace 合同、data-model、quickstart 与页面切片验收条目 | 规划文件 | 桌面可折叠、窄窗可打开、内容状态保留、焦点可回归；无新持久化/API |
| FR-004/005/006、SC-002 | 对照 design-system 合同检查字体、半径、状态、焦点、图标及现有保护 | 源码静态阅读 | 每项有落点、保留行为与未来验证；未声称通过运行检查 |
| FR-008/009/010、SC-003/005 | 对照 roadmap 和 quickstart，核对准确测试路径和调用者检查命令 | 当前代码和各未来切片 | 每批有独立范围、依赖、行为/视觉证据与原生边界 |
| 后续 F1 组件回归 | 在前端目录执行 `bun x vitest run --config vitest.config.ts components/__tests__/design-token-contract.test.ts components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx components/__tests__/sidebar-contrast.test.ts components/ui/model-picker.test.tsx components/ui/validated-input.test.tsx`；`bun run typecheck` | 独立实施 worktree；合成 fixture | 实际测试数与退出状态写入其 acceptance；新渲染合同另运行，命令见 quickstart |
| 后续页面/平台 | 按 quickstart 的 URL、操作与各批定向命令检查，前后截图/录屏；有原生边界时走官方入口 | 明确 mock/原生、主题/字号/窗口/平台 | 各批 acceptance 记录 SHA、diff、命令、结果和限制；未跑平台记 not-run，不以 Chromium 替代 |

### Requirement Coverage

| 需求/成功标准 | 设计证据 | 后续实施/验收位置 |
|---|---|---|
| FR-001；SC-004 | spec 基线、research 版本边界 | 每轮新基线；planning-review 当前范围检查 |
| FR-002/003；SC-001 | workspace 固定骨架与页面表 | F2，各页面切片及浏览器路径 |
| FR-012；SC-006 | workspace 面板行为合同、data-model 临时 UI 状态 | F3–F6 中实际采用右侧上下文面板的页面；quickstart 统一检查 |
| FR-004/005；SC-002 | design-system 视觉与控件合同、data-model 状态 | F1 陈列/状态/键盘回归；各页面自建控件 |
| FR-006；SC-002 | research R5、图标合同 | F1 通用图标规则；F6b 品牌来源与实例 |
| FR-007；SC-001/002 | 内容与状态规则、页面合同 | F3–F8 的空/错/满状态对照 |
| FR-008 | spec 非目标、原生与恢复边界 | 每批既有行为回归，相关实机检查 |
| FR-009/010；SC-003/005 | roadmap 切片、文件/fixture、quickstart | 实施者为所选切片生成独立 spec/plan/tasks/acceptance |
| FR-011；SC-004 | 本阶段交付范围 | `tasks.md` 与 planning-review；任务仅作规划，不声称实施完成 |

本轮没有引入新的运行复杂度或原则例外，因此不保留空的 Complexity Tracking 表。
