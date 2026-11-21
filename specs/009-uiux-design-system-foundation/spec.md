<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Feature Specification: SDD 008 F1 设计规范与共享控件

**Feature Branch**: `feature/uiux-design-system-implementation`
**Created**: 2026-11-20
**Status**: 已完成
**Input**: 实施并验收 `specs/008-uiux-design-system-refresh/` 中 F1（T001–T008）。

## Baseline & Scope

- **代码基线**：`3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`，本次 WorkTree 起点；与 SDD 008 的规划基线 `ae90fc63d19ea45a1c247cd04be1079a7f78d400` 不同，实施判断以当前基线源码为准。集成分支在本地可用，远端没有 `Master-2` 引用。
- **所属阶段**：本地个人版桌面 App 的前端视觉基础；不改变运行行为。
- **覆盖模块**：`docs/DESIGN.md`、`docs/VISION.md`、`apps/screenpipe-app-tauri/app/`、`components/ui/`、开发用控件陈列和相关测试。
- **来源与前序规格**：`specs/008-uiux-design-system-refresh/{spec.md,plan.md,roadmap.md,contracts/design-system.md,quickstart.md}`；该轮约定 F1 先建立共享规则和控件合同。
- **已确认决定**：正文沿用根布局已经加载的 Inter；技术文本使用等宽字体角色；维持亮/暗主题和现有字号设置；普通控件按 4/6/8px 层级；保留画布、时间线等结构直角；不增加依赖。
- **待定事项**：token 色值是否需校准，以本轮对比度检查结果决定；若现有值不达标，优先调整语义 token 并覆盖两种主题。
- **非目标**：不改页面布局、导航、路由、业务状态、持久化设置、录制、权限、API、用户数据或原生组件；不替换 Radix、不安装字体或图标依赖、不批量改写页面圆角；开发陈列不得出现在正式产品导航或访问后端。

## User Story 1 - 正文、控件和状态呈现一致 (Priority: P1)

用户在聊天、设置等不同页面使用共用控件时，能得到清楚、可读且可键盘操作的同类反馈。

**Why this priority**：共享规则是后续页面调整的基础；先修正字体角色并明确焦点、禁用、选中和动效约定，避免各页面继续累积不同默认值。

**Independent Test**：在开发专用陈列页以合成内容检查主要控件、亮暗主题、键盘焦点和减少动态效果；运行定向 Vitest 与 TypeScript 检查。浏览器检查只证明 Chromium 开发 mock 的呈现，不替代原生 WebView 验收。

**Acceptance Scenarios**:

1. **Given** 正文、标题、输入控件和技术标识同屏，**When** 用户浏览，**Then** 普通文字采用已有无衬线字体，技术值可采用等宽字体，用户字号设置仍有效。
2. **Given** 用户通过键盘操作共享控件，**When** 控件获得焦点、被禁用或选中，**Then** 状态有可见且不只依靠颜色的反馈，原有 props、ref、Radix 键盘行为和受控用法保持有效。
3. **Given** 系统启用了减少动态效果，**When** 打开或关闭弹窗、切换控件，**Then** 动画完成状态仍触发，等待和关闭流程结束。
4. **Given** 开发者打开控件陈列页，**When** 以合成状态操作，**Then** 页面不调用后端、不写入持久化，并且正式构建不会提供该页面。

## Edge Cases

- 亮暗主题下焦点环、边框、次要文字仍可辨认；错误和运行状态必须有形状、图标或文字支持。
- 窄视口下对话框留有窗口边距，长菜单项不覆盖触发器内容或图标。
- 代码块、路径、模型 ID 等技术文本不继承普通正文字体。
- 浏览器中 Inter 网络字体不可用时，记录实际回退字体；不把回退呈现误记为 Inter 字形验收。

## Requirements

- **FR-001**：正式设计文档必须定义正文/技术字体、语义颜色、4/6/8px 控件半径、间距与密度、表面、焦点及动效规则，并同步根 CSS、Tailwind 角色和已有根布局字体变量。
- **FR-002**：Button、Input、Select、Switch、Tabs、Dialog 必须符合共享控件状态合同，并保留公开 props、ref、Radix 行为、受控/非受控接口及现有调用方语义。
- **FR-003**：按需检查相邻共享控件和代码/文件查看器，修正造成字体、圆角、焦点或可访问名称明显不一致之处；保留错误关联和平台兼容。
- **FR-004**：提供仅开发浏览器 mock 可访问的共享控件陈列和合成状态合同测试；页面不在正式产品导航出现，不请求后端，不持久化状态。
- **FR-005**：对受影响 token、控件、减少动态效果和对比度运行定向测试、类型检查及浏览器 mock 视觉检查；实际命令、结果、截图和未测边界记录在本轮 `acceptance.md`。
- **FR-006**：不新增依赖或改变产品设置、业务/API、数据、权限、录制和原生行为。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 字体 | 根布局加载 Inter，但 Tailwind `font-sans` 与 `font-mono` 都指向等宽字体栈 | 正文使用已有 Inter 与系统回退；技术内容使用等宽栈 | 保留 `--font-workflow-heading`、动态字号和系统离线回退 |
| token | `app/globals.css` 已有亮暗语义 token、`--radius` 和 reduced-motion 全局兜底 | 按设计合同验证颜色/对比度、半径和焦点；只在证据要求时校准 token | 保留语义 token 名称、用户主题及字号设置、结构几何和动画结束事件 |
| 共享控件 | `components/ui/` 已使用 Radix、CVA、forwardRef 及调用方覆写 | 对齐字体、控件状态、焦点和适用圆角 | 不移除 props、改状态源或打破 Windows 原生 select 兼容 |
| 开发预览 | 仓库已有 `/dev/workflows-ux` 浏览器 mock 陈列模式 | 以同类开发专用路由展示真实共享组件和虚构状态 | 仅开发环境挂载，无产品导航、网络请求和持久写入 |

## Migration & Recovery Boundaries

- 无数据、设置、API 或路由迁移；本轮只调整前端设计规则和开发预览。
- 若视觉或可访问性回归，回退本切片的 token/组件/文档变更；保留状态合同测试，不清空用户设置或存储。
- OS 权限、采集控制、隐私和数据完整性边界不受本轮影响。

## Success Criteria

- **SC-001**：根布局、Tailwind 与正式设计文档对正文和技术字体角色一致；字号变量和 Workflow 标题字体不回退。
- **SC-002**：六类共享控件的适用焦点、禁用、按下、选中与减少动态效果合同由真实组件测试覆盖，原有调用方测试和类型检查通过。
- **SC-003**：陈列页只在开发浏览器 mock 中可访问，使用合成值且无持久化/后端副作用。
- **SC-004**：亮暗主题关键文字达到 WCAG AA 对比度要求（正文 4.5:1；必要图形与焦点标记 3:1），或在验收中明确记录未达到项及修复。
- **SC-005**：浏览器视觉证据使用同一陈列路由、fixture、视口、主题和字号记录改前/改后，并说明字体加载情况和浏览器证据边界。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001/SC-001 → 文档、token 和字体检查；FR-002/003/SC-002/004 → 共享控件测试、类型检查和对比度检查；FR-004/SC-003 → 陈列页合同测试；FR-005/SC-005 → 浏览器 mock 截图及执行记录；FR-006 → diff 与依赖审查。
- **环境要求**：Vitest/jsdom 合同、TypeScript 与开发浏览器 mock；不声称完成 Tauri/WebKit 或跨平台实机验收。
- **完成条件**：适用检查通过并记录代码版本、实际命令、截图和限制；阻塞或未执行的检查如实保留。

## Assumptions

- SDD 008 的设计合同是目标方向；如本轮对比度测量显示现有色值不合格，按该合同校准既有语义 token，不引入主题模式。
- 主页面组件只作为调用方回归样本，不在 F1 扩展为页面重设计。
