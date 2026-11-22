# Feature Specification: 动效采用（状态切换与 reduced-motion 保障）

**Feature Branch**: `feature/uiux-motion-feedback`
**Created**: 2026-11-22
**Status**: In Progress
**Input**: 用户要求“Motion 参考站里的动效都挺好，希望能用就用上”，并在评估后明确“更新 SDD，然后使用新版 SDD 落地实现”。

## Baseline & Scope

- **代码基线**：`9d13d0a896f3deedbc4dad38b0737af982104b5b`（023 未合入 Master-2 的补丁尖端；集成分支 `b9126e439`）。
- **前序规格**：`specs/023-uiux-motion-feedback/`（已交付 Toast/Progress/详情/文件查看器/chevron/命令面板）与其 `gap-audit-next.md` 采用评估。本切片不重写 023 的 `acceptance.md`，只在其上新增行为。
- **本切片范围**（第一批采用，全部是“控件内部状态切换”与 reduced-motion 保障）：
  1. `components/chat/standalone/turn-status.tsx` 的 `ScanGlyph`：减少动态效果时停止装饰性 ticker，保留静态图形与阶段文字。
  2. 同文件执行状态行 chevron：补齐 transform 过渡。
  3. `components/meeting-notes/past-meetings.tsx` 会议行复制按钮：Copy → Loader2 → Check 固定尺寸交叉淡入。
  4. `components/settings/connections-section.tsx` 四个 MCP 工具面板的连接按钮：图标状态固定尺寸交叉淡入。
  5. `components/settings/acp-setup-progress.tsx`：步骤圆点/连接线与标题图标的状态承接。
- **非目标**：Tabs 移动指示器、侧栏跨行指示器（第二批，需独立评审共享组件）；活动/Pipes 首次内容淡入（第三批）；文件查看器与命令面板（023 已交付，只做 mock 验收）；不改业务状态源、请求逻辑、录制/音频/SQLite/授权/隐私；不改原生子窗口几何；不新增依赖或第二套组件库。
- **暂缓项**：参考站中的磁吸、粒子、视差、玻璃、整页转场等与本项目 `docs/DESIGN.md` 的克制合同冲突，本切片不采用。

## User Scenarios & Testing

### User Story 1 - 减少动态效果时执行状态不再持续扫描 (Priority: P1)

开启“减少动态效果”的用户在聊天执行期间看到的是一行静态状态图形和阶段文字，而不是每 100–200ms 变化的扫描动画；关闭该偏好时扫描照常。

**Independent Test**: 以 `matchMedia("(prefers-reduced-motion: reduce)")` 返回 `true` 渲染 `TurnStatus`，推进 fake timers 后格子 class 不变；默认偏好下推进一个周期后格子变化。

### User Story 2 - 执行步骤展开有一个可感知但不延迟的朝向变化 (Priority: P2)

用户点击执行状态行，chevron 以 150ms 旋转到展开朝向；`aria-expanded` 与 trace 列表同帧更新。

**Independent Test**: 组件测试断言 chevron 含 `transition-[color,transform]`、`duration-150`、`motion-reduce:transition-none`，展开后含 `rotate-90`。

### User Story 3 - 复制按钮反馈与真实结果一致 (Priority: P1)

用户点击“Copy full meeting”，图标在固定 12px 槽内从 Copy 淡入为 Loader2，写入成功后淡入 Check 并在 2s 后复位；失败立即恢复 Copy 并保留现有错误提示。

**Independent Test**: 控制 `copyMeetingToClipboard` 的 pending/resolve/reject，断言图标 `data-state` 依次变化，行点击不触发，失败回到 `idle`。

### User Story 4 - 连接按钮状态可读且不假装成功 (Priority: P1)

用户在设置中连接 MCP 工具时，图标在 Connect → Connecting → Retry 之间以 150ms 交叉淡入；按钮禁用与文案仍由真实连接结果驱动。

**Independent Test**: 渲染 `ConnectStateIcon` 三个 phase，断言同一时刻仅一个图标 `opacity-100` 且 `data-state` 正确。

### User Story 5 - ACP 安装步骤变化可感知 (Priority: P2)

ACP 预设安装时，步骤圆点完成/当前/未开始的状态变化与连接线以 150ms 颜色过渡呈现；不出现百分比或延迟的 ready。

**Independent Test**: 组件测试断言当前步骤圆点与连接线含 `transition-colors duration-150`，`data-step-state` 与步骤文案不变。

### Edge Cases

- 减少动态效果必须在首帧即为静态终态，不能先播放一个周期再停止。
- 运行中切换系统偏好时，扫描 ticker 必须随之停止/恢复（通过 `matchMedia` change 监听）。
- 复制失败、连接失败、组件卸载时必须清理定时器；不得让状态等待动画。
- 所有动画元素不得改变现有布局尺寸（固定槽），不得引入第二个可访问状态源。
- 关闭/隐藏仍立即生效，不播放退场。

## Requirements

### Functional Requirements

- **FR-001**：`ScanGlyph` 在减少动态效果时不得创建装饰性 interval，格子保持静态图形；阶段文字、`role="status"`、1s 耗时计时器与离线/停滞/结束语义不变。
- **FR-002**：系统偏好变化（`prefers-reduced-motion`）时扫描立即停止或恢复，无需重载页面。
- **FR-003**：执行状态行 chevron 使用 150ms 的 color+transform 过渡，减少动态效果时即时；`aria-expanded` 与 trace 挂载不延迟。
- **FR-004**：会议行复制按钮的 Copy/Loader2/Check 在固定 12px 槽内以 150ms 透明度交叉；只有 `copyMeetingToClipboard` 成功后才显示 Check；失败立即回到 Copy；2s 复位保留。
- **FR-005**：四个 MCP 工具面板的连接按钮图标在固定 12px 槽内交叉淡入；文案与禁用状态仍由真实连接结果驱动；失败显示 Retry。
- **FR-006**：ACP 进度步骤圆点、连接线与标题图标以 150ms 颜色/透明度承接状态变化；`data-current-step`、`data-total-steps`、`data-step-state` 与文案不变。
- **FR-007**：所有新增动效带 `motion-reduce` 静态终态；不新增依赖；不改请求、业务与可访问语义。

### Key Entities

无数据实体；只涉及展示层状态与类名。

## Success Criteria

### Measurable Outcomes

- **SC-001**：定向 Vitest 全部通过且匹配用例数大于零；`bun run typecheck` 退出码 0；`git diff --check` 退出码 0。
- **SC-002**：减少动态效果下 `ScanGlyph` 在推进计时器后 DOM 不变；默认偏好下同一周期内改变。
- **SC-003**：复制/连接按钮在失败与取消时立即回到可重试状态，不出现“成功的 Check”。
- **SC-004**：浏览器 mock 至少在 1440×900 与 640×720、亮/暗与 reduce 下复核上述表面；未执行的环境如实记 `not-run`。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **环境要求**：Vitest + jsdom 合成组件；浏览器 mock 使用合成数据；不提供真实 Provider、真实连接/授权或原生窗口。
