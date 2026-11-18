# Feature Specification: 浏览器开发反馈循环

**Feature Branch**: `feature/dev-feedback-evaluation`（沿用本轮独立评估 worktree）
**Created**: 2026-11-18
**Status**: Draft — 规划范围，未实施
**Input**: 用户希望减少每次修改后打包 macOS App 的等待；在评估及执行顺序讨论后调用 `/speckit-plan 那你现在可以直接写计划了，因为 SDD 001 还在 pending`。本文件将已讨论边界补为规划输入，不表示用户另行批准了未展示的实现或产品行为变更。

## Baseline & Scope

- **代码基线**：`01e9093478ebdda5f04c244419788899e24b9e2e`（本次复核时的 `Master-2`）。原规划基线是 `fa8a724850616eb51128957b62a4896bc1d02eae`，初版任务随文档提交 `95e42e1c9` 入库。实施前按 T001 复核实际 `HEAD` 和相关源码差异。
- **所属阶段**：工程流程；让正在推进的 001 能使用更短的反馈循环，不更改其 FR/SC。
- **覆盖模块**：`apps/screenpipe-app-tauri/lib/dev/`、既有 `dev:web` 入口、开发说明与相应窄测试。复用生产 Settings 与 Chat。每日总结只沿用现有会话事件合同；006 不读取真实数据目录或触发实际摘要执行。仅为开发模式增加必要的场景入口和提示。
- **来源**：本轮对话、`docs/superpowers/2026-11-18-development-feedback-evaluation.md`、001 的已提交规格与合同。复核基线的提交树缺少 `001 T003` fixture。006 的自有合成输入先行，正式版本进入共同基线后再绑定所需 case。001 的工作区文件不作为交付输入。
- **已确认决定**：已有浏览器/HMR/watch 立即使用，001 所需少量浏览器状态随功能补齐。隔离 E2E launcher 归 `001 T011`，原生耗时随本来需要的检查记录。Rust 模块拆分和缓存/profile 调整延后。本文的实现与验证步骤供 006 实施阶段使用。
- **待定事项**：无阻塞性产品问题。Provider 和 001 合成 fixture 的最终提交 SHA 属实施时可核验的交付依赖，不以询问用户代替代码核验。
- **非目标**：不重写桌面框架、不建立新 dev server/远程 IPC bridge/通用 mock 框架、不添加依赖或 package runner；不改变生产 Provider 默认值、选择、校验、consent 和持久化语义；不执行真实 Pi、Provider/引擎请求或真实摘要执行，不接管 launcher/Pi harness、TCC、录制或 SQLite；不调整 Cargo profile、target、sccache；不降低 001 的构建/后台/持久化/真实 capture/平台验收；不承诺整体构建提速倍数。

## User Scenarios & Testing

### User Story 1 - 修改页面后直接看到反馈（Priority: P1）

开发者修改设置编辑器、Chat 提示或每日总结界面时，希望保持浏览器开发服务运行，选择合成输入并操作真实组件，无需先生成、签名或安装 App。


**Why this priority**：001 频繁改动的 UI 和配置逻辑可以在已有浏览器边界验证，先减少高频等待。
- **独立测试**：启动 `dev:web`，打开有限场景，在真实组件内核对合成输入，并进行同文档编辑、刷新及窄 Vitest。无需 Rust 构建、Pi、真实 Provider 或 recorder。每日总结限设置/cache 展示，不实际执行生成。

产品验收按 `001 T002` 核对实际交付版本。旧 Cloud 编辑器修复依赖 `001 T014`，失效项修复和 Chat 选择依赖 `001 T014/T015`，每日总结的按次同意、取消和重试依赖 `001 T024`。交付前可预览当前代码，对应产品断言标 pending。

**Acceptance Scenarios**

1. **Given** mock 服务已运行，**When** 依次选择未配置、旧 Cloud、失效引用和有效配置场景，**Then** 实际组件消费完整合成设置，页面显示“仅浏览器模拟”。有效配置的 preset 引用已启用模型及其连接。失效 active ID 的结果由当前生产 resolver 决定。
2. **Given** `001 T003` fixture 尚未进入共同基线，**When** 启动 Provider mock，**Then** 可以用 006 自有输入验证场景注入、编辑、选择及合成成功、三类故障和取消。共享 fixture 对照保持 blocked，产品断言按各自的交付条件判断。
3. **Given** 同一场景中的设置已编辑，**When** 同文档导航或 HMR，**Then** 内存状态与 `store://change` 按现有合同工作，无重复安装或覆盖编辑。完整刷新读取当前 query 并重建内存。

### User Story 2 - 模拟边界明确，不把空响应当成功（Priority: P1）

开发者需要分清表单/渲染、合成分析事件与真实原生派发；取消、失败和未模拟能力都不能静默成功或调用真实服务。

**Why this priority**：当前部分未知 IPC 返回 null，容易把缺失模拟误认为功能正常。
**Independent Test** — 用 006 自有输入验证状态读取、成功、三类故障、取消和未模拟操作。核对原事件消费者能读取合成结果，以及受检操作的实际出站记录。`001 T024` 交付后，再用 browser mock 的虚构数据目录、合成 Pi IPC 与事件验证每日总结生产组件的同意、取消与重试；不启动真实 Pi 或读取真实录制数据。

**Acceptance Scenarios**：

1. **Given** 该场景没有实现某个 AI 执行或 native HTTP 操作，**When** 调用它，**Then** 操作以不含敏感数据的明确开发提示拒绝，不走默认 null 成功路径，不代理到真实 Provider。
2. **Given** 场景选择固定合成成功或认证失败、超时、不可用结果，**When** 前端发起分析，**Then** 生产消费者通过现有 Pi 状态和 `agent_event` 观察对应结果。取消或停止使旧轮次的待投递结果失效，重试和其他会话各自继续。
3. **Given** 已交付 `001 T024` 的按次同意行为，**When** 在 browser mock 中取消或重试每日总结，**Then** 生产组件按原逻辑处理同意、取消与重试，合成 Pi IPC 和事件可供观察；数据目录命令只返回虚构路径。交付前产品断言保持 pending。此浏览器检查不启动真实 Pi、不访问录制数据；原生集成证据仍归 001。
4. **Given** live、普通 mock 或 packaged 构建，**When** 没有显式进入本轮 Provider mock 场景，**Then** 不启用新合成覆盖；live 仍接其既有真实引擎，packaged 应用不受 query 参数影响。

### User Story 3 - 为改动选择合适的验证层（Priority: P2）

开发者或后续 Agent 能从已有说明选择 browser、native test、live Tauri、Pi E2E 或签名 capture 路径，并复用同版本二进制与适用证据。

**独立测试**：从文档分别运行或规划 UI、原生校验、真实采集三个例子的现有入口，核对当前命令、前置条件与证据边界；原生耗时只复用既有检查，不增加冷构建。

### Edge Cases

- 未知场景 ID、live 中携带 Provider mock query、非 mock 构建、同文档导航、完整刷新、HMR、浏览器存储不可用。
- 设置默认对象在 mock 安装前导入造成循环依赖、只种子部分 Settings 导致生产组件缺字段、种子重复覆盖用户刚编辑的值。
- 前一次 Chat 选择、总结缓存或合成弹窗掩盖当前场景；只处理场景拥有的精确键/输入，不清空整个浏览器存储。
- 本机 API/Provider auth、真实 endpoint、用户上下文不能进入场景、错误或测量记录；合成 token 不能触发账号刷新外呼。
- 未实现 IPC、plugin HTTP、会话停止后晚到事件、多个 session 交错、刷新后重新初始化。
- 001 尚未交付时部分目标交互不可观察；fixture 初始化通过与产品行为通过分别记录。

## Requirements

### Functional Requirements

- **FR-001**：复用 `dev:web` 与现有 Vitest/watch 入口；本轮浏览器场景运行不需要 Rust 构建、签名、App 安装或 native 权限。
- **FR-002** — 提供有界、可重复的输入，包括未配置、旧 Cloud、失效引用和有效本地配置。有效 preset 绑定虚构连接与启用模型。认证失败、超时、不可用共用有效绑定，由合成执行返回对应结果。
- **FR-003** — 复用生产 Settings、Chat、active preset 和 connection resolver。`001 T024` 交付前，每日总结限于 settings/cache 预览；交付后可在 browser mock 中通过虚构数据目录、合成 Pi IPC 与事件复验生产组件的按次同意、取消和重试。任何阶段都不启动真实 Pi 或读取录制数据。正式 `001 T003` fixture 从共同基线读取后固定 case 和版本；交付前用 006 自有输入验证工具边界。选择、迁移、校验和 consent 仍由生产代码执行。
- **FR-004** — 有效的 opt-in 场景对实际调用、尚未模拟的 AI/native HTTP 操作明确报错，并提供不含敏感数据的开发诊断。已模拟的命令遵守原返回类型和事件合同，其余调用保留现有行为。
- **FR-005** — 合成成功和三类故障复用 `agent_event` 与现有会话生命周期。取消或停止后旧轮次结果停止投递，新轮次和其他会话正常工作。Pi/Chat 合成消息和调用记录只存在于当前页面内存。
- **FR-006** — 仅在 `NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock` 且有合法 `mockProvider` ID 时启用覆盖。页面可见提示标注“仅浏览器模拟”和当前场景，未知 ID 显示提示且无覆盖。默认 `ready/empty/backend-error`、live 和 packaged 保留原行为。
- **FR-007** — 同一文档保留设置编辑，包含同文档导航和 HMR。完整刷新按 query 重建。仅暂时占用场景所用的 active preset 与摘要日期键；页面普通卸载时恢复原值或原缺失状态，BFCache 保留文档不重置。存储不可用时保留内存预览并显示提示。不保证浏览器异常退出后恢复。save/reload 维持内存模拟。
- **FR-008**：开发说明给出按改动选择入口的命令、同版本 E2E binary 复用及失效条件、原生队列与生产录制保护。原生测试/构建耗时随已有检查记到所属规格验收，不新建采样服务或额外冷编译。
- **FR-009**：不改 001 的需求、任务完成状态或验收门槛；明确 006 工具自检、001 产品行为和真实 capture 的证据区别。001 T011/对应原生任务保留其所有权；006 不是 001 新增的整体开工前置。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 浏览器入口 | `scripts/dev-web.ts:16`、`lib/dev/browser-runtime.ts:24`：mock/live 与三个通用场景 | 增加 mock-only 的小型 Provider 场景选择与可见提示 | 保留现有命令与通用场景，live 不注入 |
| store 与选择 | `lib/dev/browser-tauri-mock.ts:757`、`:811` 的 Map 和 save/reload no-op，`lib/active-ai-preset.ts:88` 的选择规则 | 完整 Settings、精确选择输入、同文档状态与刷新边界 | 复用生产选择和连接解析，真实 store 保持既有合同 |
| 未实现能力 | `lib/dev/browser-tauri-mock.ts:917` 的现有 Pi 分支、`:1092` 的默认兜底 | opt-in 场景中明确拒绝相关未模拟 AI/HTTP 操作 | 保留已支持命令及其他兜底行为 |
| 结果展示 | `lib/utils/tauri.ts:3607` 的 `PiInfo`、`lib/events/types.ts:81` 的 envelope、`lib/daily-summary-pi.ts:167` 的消费逻辑 | 合成状态、成功与故障结果、按会话和轮次取消 | 使用既有命令与事件消费者 |
| 原生与集成 | `scripts/native-build-queue.ts:443`；001 `tasks.md` T011/T033–T035 | 文档引用现有层次，测量与复用有版本约束 | 不实现第二套 launcher，不绕过队列或降低 capture 证据 |

短路径相对于 `apps/screenpipe-app-tauri`；行号固定本规格基线。

### Migration & Recovery Boundaries

- **保留与迁移** — 无产品数据、设置 schema、数据库或凭据迁移。正式 fixture 按源提交、blob SHA 和 `sourceCaseId` 追溯。
- **恢复要求** — 仅暂时占用开发上下文中的精确 active-preset/当日摘要键。普通页面卸载时恢复原值，无原值则只移除对应键；BFCache 保留的文档延续原状态。完整刷新重建场景，保留的文档延续内存状态。关闭服务或移除入口可回到原 mock；清理限于场景所写的键。浏览器异常退出不保证执行恢复。
- **数据保护** — 使用合成输入与独立浏览器上下文。原生 store、数据库和迁移保留原路径。
- **安全边界** — 场景分析仅由内存和合成事件执行，真实 Pi、原生写入、Provider、模型网关和真实引擎分析请求均在范围外。OS 权限、录制暂停和过滤、API auth、PII 与低盘保护仍由现有产品链负责。

### Key Entities

- **开发场景**：有限 ID、来源用例、内存 Settings 输入、选择输入和固定结果；不是产品配置类型。
- **合成会话**：sessionId、运行/停止状态、待投递事件和合成调用摘要；仅当前页面内存有效。
- **验证记录**：源码版本/相关 diff、冷暖状态、命令、用例数、结果及所证明的层次；没有可靠起止点的耗时标为 unavailable。

## Success Criteria

- **SC-001**：未配置与有效本地场景均能操作实际设置组件，且在无原生构建、签名或安装时可编辑与读回同文档状态。HMR 和窄测试记录本轮实际时间。`001 T024` 交付前每日总结只验收 cache/settings 预览；交付后用虚构数据目录、合成 Pi IPC 与事件在浏览器复验按次同意、取消和重试，不启动真实 Pi 或访问录制数据。旧 Cloud 和失效引用修复按相应 001 交付验收。（FR-001–FR-003、FR-007）
- **SC-002**：未模拟的 AI/HTTP 操作明确失败；合成成功、三类故障、取消、停止和多会话均符合状态及事件合同，取消/停止后的旧轮次结果为 0。对受检操作，访问 Provider/模型网关、真实引擎分析端点或产品账号刷新端点的尝试均为 0；被拦截的尝试也计入。必须分别核对调用边界和浏览器出站观测（包括 fetch/XHR 被拦截的尝试）；仅有 IPC ledger 或 DevTools 空记录不足以证明零尝试。任何相关边界未能观测，结果标 `not-run`，不得按零通过。（FR-004–FR-005）
- **SC-003**：mock-only 保护、未知场景处理和普通 mock/live 不变的回归通过；不启用 browser runtime 的生产构建不会应用 query 或 fixture。（FR-006）
- **SC-004**：开发说明与 001 的责任映射可执行，区分工具自检/产品行为/原生集成/真实采集；原生测量与已有检查共用一次运行，未测项如实保留。（FR-008–FR-009）

## Acceptance Evidence

- **证据记录**：实施阶段在本目录创建 `acceptance.md`，当前不预填通过记录。
- **对应关系**：SC-001→种子/编辑/HMR；SC-002→受控 IPC/事件与请求观测；SC-003→模式隔离与兼容；SC-004→命令说明和 001 责任核对。
- **环境要求**：Bun、已有前端依赖、浏览器 mock、合成输入。原生/真实 Pi/重启/capture 保留在 001。缺其交付的目标交互标 pending/blocked，不伪造前端行为。
**完工条件**：适用检查实际通过并有版本、命令与结果；开发工具自检、可交付产品 UI 和 001 仍未实现的产品断言分别报告，未测/失败/阻塞不因计划生成而通过。

## Assumptions

- 本轮规划授权沿用前述改进顺序；不自行把延后项目升级为本轮实现。
- 001 的目标行为仍未全部进入本 checkout；006 可以先准备入口、场景传输与说明，需产品交付的完整 UI 断言随 001 进行。
- 评估的 46 tests / 3.11s、Next ready / 3s、首次页面 / 25s、暖访问 / 2.75s、HMR / 1.60s 均为旧基线的单次样本，不能证明原生耗时或 006 已实现。
