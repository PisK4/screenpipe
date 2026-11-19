# UI/UX 规划研究与决定

代码基线：`ae90fc63d19ea45a1c247cd04be1079a7f78d400`。这是静态源码研究和方案设计，不是改版后的运行证据。已解决本轮技术方向所需的未知项；各实施切片仍须在开始时核对新基线、消费者和平台条件。

## R1：三种原型如何进入产品

- **决定**：正式产品只有一套主工作区骨架；A/B/C 是评审工具。保留当前持久侧栏作为起点，页面内部按任务安排内容。既有导航排序/隐藏、侧栏折叠、主窗口 Memory/Workflows 切换继续有效。
- **理由**：A 体现专注阅读，B 体现内容与上下文并置，C 体现任务入口；这三种用途可以由页面自身提供，不需要增加全局布局配置。
- **考虑过的方案**：三套布局自由切换会引入偏好持久化、快捷键、路由与截图组合；直接把 C 设为全应用默认会提前改变信息架构。两者均不进入当前计划。
- **实现边界补充**：`AppSidebarLayout` 提供持久外框；Home 与 Settings 分别通过 `AppSidebar` portal 提交各自侧栏内容。当前 portal 只有一个内容槽，因此 F2 只统一外框和内容呈现，不迁移两页导航所有权或引入并行侧栏槽。相关宽度、折叠、窗口拖拽、菜单排序/隐藏和 Workflows 共用行为均要在新基线复查。
- **证据**：`app/(main)/layout.tsx:16` 复用 `AppSidebarLayout`；`components/app-sidebar.tsx:130-167` 定义单一 slot，`:143` 维护外框；`:267-278` 接收页面内容；`app/(main)/home/page.tsx` 和 `app/(main)/settings/page.tsx` 分别提供不同侧栏；`components/sidebar-nav-list.tsx:63` 已提供排序与隐藏能力。路径均位于 `apps/screenpipe-app-tauri/`。

## R2：圆角与动效究竟缺在哪里

- **决定**：沿用 4/6/8px 分层作为起点，先校准共享控件，再逐页面检查自建控件。结构画布、全屏媒体、下划线标签页等保留合理例外，不做类名批量替换。
- **理由**：`components/ui/button.tsx:13` 已有 6px 与 150ms，`select.tsx:27` 已有 6px，`switch.tsx:19` 已有轨道/滑块过渡。差异包括按下反馈、焦点表现、显式动画属性以及页面覆写，而不是缺少任何基础实现。
- **考虑过的方案**：全局扩大到 12–16px 会改变结构几何；统一给所有按钮加悬停上浮会造成密集工具栏抖动。保留几何层级，动效主要过渡颜色、边框、透明度，选中态就近变化。
- **证据**：`tailwind.config.ts:175` 已定义半径映射；`components/__tests__/design-token-contract.test.ts:79` 覆盖分层及结构几何；44 条 `rounded-none` 匹配包含测试、骨架和完整画布，不代表 44 个缺陷。

## R3：字体角色与中文回退

- **决定**：正文、导航、按钮、普通输入使用同一无衬线角色，复用已有 Inter 和系统字体；时间、代码、路径、模型标识按需使用等宽角色。为简体中文明确系统回退。保留已存在的 Workflows 标题字体变量，不在本轮替换它。
- **理由**：根布局 `app/layout.tsx:39`、`:335` 已加载并应用 Inter；Tailwind `fontFamily.sans` 与 `mono` 却相同。`docs/DESIGN.md` 仍要求 Crimson Text 正文，与当前载入和实际类名使用不一致。应统一文档、根布局、CSS 变量和 Tailwind，而不是再引入字体。
- **考虑过的方案**：补装 Crimson Text、增加第三套显示字体或自托管完整中文字体都会扩大依赖与下载。本规划选择现有字体和系统 CJK（中日韩文字）回退；字形跨平台不同是明确接受的取舍。
- **落点**：后续基础切片在 `app/layout.tsx` 为已有 Inter 暴露 `--font-ui` 变量；Tailwind `sans` 使用该变量及系统回退，`mono` 使用共享 `--font-mono` 栈；核对 `ui/codeblock.tsx` 和 Markdown 文件已读取的该变量。字体方案详见 [设计合同](contracts/design-system.md)。
- **补充风险**：`app/notification-panel/layout.tsx`、`app/shortcut-reminder/layout.tsx` 有独立字体样式，归入浮层切片核对；新增字体不得依赖运行时联网。

## R4：焦点、状态与减少动态效果

- **决定**：复用 Radix、全局减少动态效果规则和现有测试；普通控件采用可见的中性色焦点环，错误通过语义属性和关联文字表达。Dialog 保持 150ms 透明度动效，不写覆盖居中定位的 transform 动画。
- **理由**：Input 当前主要改变边框，Tabs 用 2px 环，Button 用 1px 环，缺少统一体验。`app/globals.css:1162` 已把时长压到 0.01ms 并限制循环，`app/providers.tsx` 已使用 `MotionConfig reducedMotion="user"`；删掉这些机制会使依赖结束事件的行为失效。
- **考虑过的方案**：全面替换 Radix、全局 `animation: none`、安装新动效库均不必要。已有 Framer Motion 仅在局部连续布局确有用途时复用，不为 hover 增加 JS。
- **测试落点**：复用 `components/__tests__/dialog-motion.test.tsx`、`reduced-motion.test.ts`、`sidebar-contrast.test.ts`、`design-token-contract.test.ts`；基础切片补渲染和键盘合同，视觉验收使用真实组件陈列，不新建图片快照框架。

## R5：Lucide 和 Simple Icons 如何分工

- **决定**：继续使用已有 `lucide-react` 表达导航和操作。第三方品牌优先复用现有本地资产；缺少时按实际服务引入 Simple Icons 单个图形并固定来源版本，不添加整套运行时图标库或图标选择器。
- **理由**：桌面清单有 `lucide-react ^0.414.0`，无 Simple Icons 依赖。`components/settings/tool-logos.tsx`、`components/connected-share-app-icon.tsx` 和 `public/images/` 已含品牌资源；`docs/meeting-provider-icons.md` 已有固定来源的记录方式。
- **考虑过的方案**：把服务 logo 改成 Lucide 通用形状会损失身份识别；一次引入全套品牌资源增加维护面。动作与品牌分工，并让连接状态独立于品牌色表达。
- **外部核对**：[Lucide 官方仓库](https://github.com/lucide-icons/lucide) 标注 ISC 并明确不收录品牌 logo；[Simple Icons 官方说明](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md) 明确项目采用 CC0 不表示每个图形都同样授权，使用时核对具体图标元数据和品牌规范。MotionSites 是发现入口，不作为包版本或单个图标许可的最终来源。

## R6：主窗口与原生的关系

- **决定**：复用当前 shell、portal、查询参数和挂载生命周期。页面视觉整理先在浏览器 mock 验证；涉及拖拽区、原生时间线/浏览器面板边界、透明窗口、原生焦点或快捷键交接时进入真实 App 验收。
- **理由**：`app-sidebar.tsx:172` 触发 `startDragging()`，`:207` 的宽度动画在拖动和 hydration 时刻意停用；`home/page.tsx:1701` 保持聊天挂载以继续接收流式输出。重新挂载或重排容器可能中断会话或影响原生子窗口坐标。
- **考虑过的方案**：新建一套壳、重写窗口管理或把所有页面改为独立路由会扩大兼容风险，本规划不采用。

## R7：参考材料采用什么

| 来源与观察日期 | 可采用的模式 | 不直接迁移的内容 |
|---|---|---|
| Beautiful UI 本地档案，2026-08-12；本轮复读 README、观察记录、组件清单 | 低噪声、状态就近表达、来源可核验、紧凑工具区与舒适阅读区分开 | 代码片段、配色、字段、全套组件；本地档案含旧 Cue 采用者记录，不能据此迁入 Cue 设计 |
| [用户指定的 Atrium Desktop](https://github.com/wynter-yaxley/atrium-desktop)，2026-11-19 | README 中的统一圆角/间距/字体/动效语言、保持既有用法、悬停反馈靠近目标 | 液态玻璃实现、Windows 桌面模块、波浪放大、布局设置；未运行应用。README 配图自述为离线渲染，不当作实机截图 |
| [MotionSites 图标目录](https://motionsites.org/zh/icons#svg)，前一轮观察 | 发现 Lucide 与 Simple Icons | 本轮正文获取失败，不据此补写新观察；图标用途与许可用官方资料交叉确认 |
| 007 A/B/C 合成原型，2026-11-19 | 比较专注内容、上下文并列、任务总览三种用途 | 原型切换器、示例计数、虚构状态和卡片排列，不作为已批准产品结构 |

本轮技术方向已明确。具体页面最终图稿、每批品牌资产列表与目标平台实测属于相应实施切片的输入和验收，不影响规划完整性，也不能跳过。

## R8：B 方案右侧面板如何工作

- **决定**：需要上下文的页面才提供右侧面板；宽窗口默认与内容并排，并可从页头收起/展开。窄窗口默认收起，用户可从页头打开临时浮层，并以关闭按钮或 Escape 退出。
- **状态保留**：收起不清空聊天来源、当前活动/会议/自动化选择或其已加载详情。开合不增加接口或触发额外查询。状态仅存在当前页面运行期间，不增加路由参数、用户设置或 localStorage。
- **理由**：B 的价值是让用户在需要时看到证据和对象详情；永久占位会挤压内容，窄窗强行并排也不合理。显式收起保留用户控制，同时不把全局布局选择增加给用户。
- **原型验证**：更新后的 `evidence/prototype/uiux-design-review.html` 在 B 的 Ask、活动、会议、自动化页支持开合；收起只切换面板显示，不重建页面，避免丢失草稿。窄窗以浮层呈现，支持点外关闭、关闭按钮和 Escape。内容仍是虚构评审数据。
- **实施边界**：没有一个接口一次返回右栏所有内容。聊天来源来自已有消息引用；活动、会议和 Pipes 分别使用各自页面已有数据。面板只组合当前页面已经取得的数据；“相关记录”和聚合统计需要真实字段或可验证的前端计算，不从原型文案反推接口。
