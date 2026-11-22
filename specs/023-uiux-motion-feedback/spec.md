# Feature Specification: UI 动效补足

**Feature Branch**: `feature/uiux-motion-feedback`
**Created**: 2026-11-21
**Status**: In Progress
**Input**: 用户要求补足 SDD 008 落地后仍未实现的动效部分；以 `docs/DESIGN.md` 的 Motion & Animation 合同为准。

## Baseline & Scope

- **代码基线**：`b9126e439fb1a189e0ec2c297eef4afa602931c8`（SDD 008 已合入 Master-2，31/32 任务；T030 F9 原生焦点仍 blocked）。
- **所属阶段**：SDD 008 之后的动效补足切片，不重开设计方向。
- **覆盖模块**：`apps/screenpipe-app-tauri/components/` 的 Toast、Progress、Pipes 详情视口、连接详情视口、活动详情、文件查看器、聊天执行步骤 chevron、命令面板。
- **来源与前序规格**：SDD 008 `specs/008-uiux-design-system-refresh/`；017 交互状态反馈；`docs/DESIGN.md:225-247`。
- **已确认决定**：SDD 008 已交付 Ask 右栏（M01）、引用展开（M03）、发送按钮（M05）的 150ms 与 reduced-motion；本切片不重复这些。
- **非目标**：不新增依赖、不引入第二套组件库、不改业务状态、不碰录制/音频/SQLite/授权/隐私、不做全局 `transition-all`、不做页面级转场、不改原生子窗口几何。
- **暂缓项**：Tabs 移动指示与侧栏选中指示（均需设计决定，且会改变现有视觉结构）。

## User Scenarios & Testing

### User Story 1 - 共享反馈符合 150ms 合同 (Priority: P1)

用户看到 Toast 进出和 Progress 变化时，动效只作用于位移与透明度，时长 150ms，不夹带无关属性过渡。

**Independent Test**: 渲染 Progress 与 Toast，断言类名不含 `transition-all`、含 150ms；定向 Vitest 通过。

### User Story 2 - 详情面板打开时有可感知的入场 (Priority: P1)

用户在 Pipes 或连接页打开详情时，内容以 150ms 淡入出现；关闭仍立即退出可访问树并归还焦点。

**Independent Test**: 组件测试断言打开的 `<aside>` 含 `animate-in`/`duration-150`/`motion-reduce:animate-none`，关闭后 `aria-hidden="true"` 且焦点恢复。

### User Story 3 - 文件查看器内容不再瞬时跳入 (Priority: P2)

用户在文件查看器等待加载后，内容以 150ms 淡入出现，减少动态效果时直接显示。

**Independent Test**: 源码合同测试断言内容容器含入场类与 reduced-motion 兜底。

### Edge Cases

- 减少动态效果下所有入场必须落到静态终态，不依赖动画完成事件。
- 关闭详情面板不得为播放退场动画而延迟 `hidden`/焦点归还。
- 详情面板隐藏时保留已输入内容与选择。

## Requirements

### Functional Requirements

- **FR-001**：Toast 根只过渡 `transform` 与 `opacity`，时长 150ms；滑动手势行为不变。
- **FR-002**：Progress 指示条只过渡 `transform`，时长 150ms；数值与无障碍语义不变。
- **FR-003**：Pipes 与连接详情面板打开时淡入 150ms；关闭立即隐藏并归还焦点；宽窄布局行为不变。
- **FR-004**：文件查看器内容加载完成后淡入 150ms；skeleton 与内容不重叠。
- **FR-005**：所有新增动效带 `motion-reduce` 静态终态；不新增 JS 动画或依赖。
- **FR-006**：每项改动由定向测试覆盖，测试不得把静态类名断言描述成真实观感或 WebKit 证据。

### Key Entities

无数据实体；只涉及展示层类名与状态切换。

## Success Criteria

### Measurable Outcomes

- **SC-001**：定向 Vitest 全部通过且匹配数大于零；`bun run typecheck` 退出码 0。
- **SC-002**：Toast/Progress 不再含 `transition-all`；详情与文件查看器入场均含 150ms 与 reduced-motion 兜底。
- **SC-003**：详情面板关闭后 `aria-hidden="true"`、焦点回到触发按钮；内容与选择不重置。
- **SC-004**：验收记录区分组件测试与未运行的浏览器/WebKit 证据。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **环境要求**：Vitest 合成组件；不提供真实 Provider、录制环境或原生窗口。
