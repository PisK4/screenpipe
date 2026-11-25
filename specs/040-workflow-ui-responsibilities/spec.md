# Feature Specification: 共享工作流 UI 职责整理

**Feature Branch**: `feature/workflow-ui-responsibilities`
**Created**: 2026-11-25
**Status**: Draft
**Input**: User description: "基于 SDD 039 推进全仓职责重构；本片只整理共享工作流 UI，保持现有行为、调用方式、权限与资源合同。"

## Baseline & Scope

- **代码基线**：`e7203685b6f933116be7a5f9f825b653c775f163`，创建 worktree 时干净；本规格开始时没有产品源码改动。
- **所属阶段**：本地全开放版的行为保持结构整理。
- **覆盖模块**：`packages/workflows-ui` 的工作区外壳、工作流详情及 Context 视图；调用方为桌面宿主、Web 宿主与包内 cloud editor。
- **来源与前序规格**：039 固定研究提交 `14b02b63481333ee5e86ba80f3468052b4eec810` 的 R16；其研究代码基线 `c8f42f664c8faf112195da96a0ffc2f297475315` 不作为实施源码。独立持续总账位于 `feature/refactor-control:docs/refactoring/`。
- **已确认决定**：普通保持行为的结构步骤及逐 Task 本地提交已授权；不以行数达标、不搬测试凑行数、不扩展调用方必须学习的 interface。具体 Implementation 留在 plan。
- **待定事项**：无阻塞本片的行为决定。B07（列表未消费 reviewIds/documentFilters）独立登记，不推断为缺陷或夹带修复。
- **非目标**：不改变平台能力、UI 文案/布局/交互、导航 URL、设置键、模型/采集/工作流执行、权限、revision/409、错误/恢复、轮询预算；不修改 039、不统一相似回调、不清除无关代码、不增加依赖。不 push、merge、安装、真实数据操作或生成 HTML。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 原调用方继续提供相同工作区 (Priority: P1)

桌面、Web 及共享编辑器的维护者能够按原导入路径和调用方式使用工作流工作区；用户继续浏览列表、切换导航与 Context、使用命令面板和打开工作流，不因内部职责整理调整配置或操作。

**Why this priority**: 结构收益不能以破坏共享调用方或改变用户操作为代价。
**Independent Test**: 在合成数据下验证原导入的身份与可用性，并经两个宿主的类型、构建和隔离页面检查导航、键盘、详情及 Context。

**Acceptance Scenarios**:

1. **Given** 原调用路径和合成工作流，**When** 调用方显示列表并打开详情，**Then** 所有旧导出仍可用，操作与显示内容不变。
2. **Given** 可用与禁用命令，**When** 用户搜索、按方向键、Enter、Escape 或点击遮罩，**Then** 筛选、焦点、关闭与动作顺序遵循基线，禁用命令不执行。
3. **Given** 桌面嵌入、独立页面及窄屏，**When** 切换导航/侧栏/assistant，**Then** 保留原键盘启用条件、拖动条件、可访问标签、侧栏持久化与详情 breadcrumb 规则。

### User Story 2 - 编辑与异步恢复不丢草稿 (Priority: P1)

用户在更新、切换页面或提交发生冲突时，保留当前草稿及原可见错误，并继续按原能力限制修改工作流、生成/安装 skill 或编辑 Context。

**Why this priority**: 抽取视图不能改变挂载身份、状态 owner 或异步请求生命周期。
**Independent Test**: 通过合成平台与受控 Promise 验证刷新期间的同一编辑实例、409 草稿保留、取消/旧响应隔离、Context 隐藏再显示以及 skill 保存的失败/锁定状态。

**Acceptance Scenarios**:

1. **Given** 未保存编辑或 Context 草稿，**When** 工作区刷新或暂时切换视图后返回，**Then** 基线规定保留的实例与草稿仍在，不被重新挂载或旧响应覆盖。
2. **Given** 保存时返回 409，**When** 获取新版本，**Then** 保留原冲突/重试提示及用户草稿，不把刷新当作保存成功。
3. **Given** 正在加载、重连、切换 scope 或卸载，**When** 旧请求/轮询完成，**Then** 取消、late response 隔离、重试时序和加载状态不变。
4. **Given** 不同 scope 与平台能力，**When** 显示编辑/回答/修正/skill 操作，**Then** 原有能力限制、清理、失败和保存中禁止关闭行为不变。

### Edge Cases

- 空列表、未确认加载、重连、非瞬时加载失败、取消和过期响应。
- 禁用命令、没有匹配项、可编辑目标、非活动嵌入工作区、窄屏、没有原生拖动能力。
- 无可用 guide/skill 能力、生成或安装失败、保存中 Escape/遮罩、旧 skill 位置回退。
- 409 后刷新失败；编辑草稿仍保留原错误，不能被次要错误覆盖。
- Context 的字段长度、KPI 上限、hourly 范围与 personal/blended basis 保持基线。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 所有原公开导出及旧导入路径保持兼容；两个宿主和包内 cloud editor 不需要新增配置或改变调用方式。
- **FR-002**: 工作区外壳、详情、Context 的职责能够分别定位和修改；不把实现复制到调用方，不新增只透传的运行层。
- **FR-003**: 保留 UI 文案、DOM 可访问合同、样式、导航/快捷键/焦点/拖动条件、侧栏持久化及 breadcrumb 行为。
- **FR-004**: 保留工作流与 Context 的挂载位置、草稿、保存/修正/skill 生命周期及 revision/409 合同；不合并语义不同的错误路径。
- **FR-005**: 保留 loading、重连、取消、scope 隔离、能力 gate 与轮询/条数等资源上限；不改变平台 interface 或后台处理。
- **FR-006**: 本片仅使用合成 fixture、mock 与隔离环境验证；完整记录基线、命令、退出状态、结果和限制。缺少必需验证时不得标为完成。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 共享调用方式 | `src/index.ts`、`src/workflows-app.tsx`；桌面 integrated-workflows、Web workflows-client、cloud-workflow-editor | 旧入口继续提供相同功能 | 保留 CommandPalette/AppShell/WorkflowsView/WorkflowDetail/CatalogPlaceholder/WorkflowsApp 及现有包别名 |
| 外壳与导航 | `workflows-app.tsx` 外壳/面板及 context；context-navigation 等回归 | 仅职责局部化 | 原键盘、嵌入、侧栏、breadcrumb、assistant 与拖动条件不变 |
| 详情与 Context | `workflows-app.tsx` 详情、skill、修正、Profile；guide/context/editor 回归 | 仅职责局部化 | 原状态 owner、保存/409、挂载身份、能力与长度限制不变 |
| 异步目录 | `workflows-app.tsx` 控制流程；workflow-loading 回归 | 保持原控制流程 | 请求身份、AbortSignal、重试/轮询预算与 draft 保留不变 |

### Migration & Recovery Boundaries

- **保留与迁移**：无数据、配置、导入路径或存储迁移。不移动用户数据；原 localStorage/sessionStorage 键不变。
- **恢复要求**：保留基线失败提示、重试、取消、草稿、409 冲突及旧响应隔离。结构回退可恢复本片代码，不要求改用户数据。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据。
- **安全边界**：不接入真实引擎、录制、凭据、付费模型或外部业务；不启动采集、不修改 OS 授权、不安装 App。不改变个人/共享 scope 能力或 PII 释放规则。

### Key Entities

- 工作区外壳与命令：导航/显示状态及已有动作，不新增持久化实体。
- 工作流详情：当前工作流、revision、草稿、guide/skill 与修正的既有生命周期。
- Context：按现有 scope 归属的 profile、KPI 与本地草稿；不改格式或 owner。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: FR-001 的六个旧公开导出、现有包别名和三个调用类别全部经本轮兼容检查，无调用方迁移。
- **SC-002**: 两条用户故事及所列边界的必需自动回归全部通过；无新增 UI 文案、交互或用户配置差异。
- **SC-003**: 两个宿主均通过本轮类型/构建验证，并有合成页面交互证据；不依赖历史通过。
- **SC-004**: 结构评审能指出三个职责的独立实现归属，未增加调用方知识/重复规则/透传运行层；任务与本地提交可逐项追溯。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001/SC-001 → 旧导出身份及真实 caller；FR-002/SC-004 → diff/结构评审；FR-003 → shell/keyboard 与合成页面；FR-004/005 → 草稿/409/Context/guide/loading/scope 回归；FR-006/SC-003 → 两宿主类型/构建/隔离交互记录。精确命令在 plan 确定。
- **环境要求**：jsdom 与受控平台证明状态和错误合同；浏览器合成页面证明共享 UI 的 DOM/布局/键盘与宿主接线。它们不证明 OS 拖动/原生窗口、真实模型、真实引擎或真实录制。
- **完成条件**：适用检查通过并记录版本、命令和结果；failed、blocked、not-run 必须保留，不能由任务勾选或 Converged 替代。

## Assumptions

- 当前 R16 blob 与 039 代码基线相同，但本轮仍重新读取实现、caller 与测试；不能把 blob 相同当作当前验收。
- 本片不修改原生窗口/IPC 或 Provider；Browser Mock 与隔离 Web fixture 是默认验证环境，不需要真实录制或付费模型。
- 行为保持已有合理默认，无需 clarify；发现必须改变行为的事项时另开线索，不夹带修复。
