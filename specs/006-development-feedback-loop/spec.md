# Feature Specification: 浏览器开发反馈循环

**Feature Branch**: `feature/dev-feedback-evaluation`（沿用本轮独立评估 worktree）
**Created**: 2026-11-18
**Status**: Draft — 规划范围，未实施
**Input**: 用户希望减少每次修改后打包 macOS App 的等待；在评估及执行顺序讨论后调用 `/speckit-plan 那你现在可以直接写计划了，因为 SDD 001 还在 pending`。本文件将已讨论边界补为规划输入，不表示用户另行批准了未展示的实现或产品行为变更。

## Baseline & Scope

- **代码基线**：`fa8a724850616eb51128957b62a4896bc1d02eae`（当前 `Master-2`）。评估 worktree 早先位于 `ef68cc116`；期间已 fast-forward 到本 SHA。主 checkout 的 001 未提交差异仍未复制、未更改。
- **所属阶段**：工程流程；让正在推进的 001 能使用更短的反馈循环，不更改其 FR/SC。
- **覆盖模块**：`apps/screenpipe-app-tauri/lib/dev/`、既有 `dev:web` 入口、开发说明与相应窄测试。复用生产 Settings、Chat、每日总结组件及现有事件合同；只允许为开发模式增加最少的场景入口和提示。
- **来源**：本轮对话；`docs/superpowers/2026-11-18-development-feedback-evaluation.md`；001 的 `spec.md` 与合同。主 checkout 的 001 `plan.md`、`quickstart.md`、`tasks.md`、`acceptance.md` 和 T003 fixture 均有未提交或未跟踪状态；006 只引用责任分配，不覆盖、不复制 WIP、不把待交付内容当作已接入。T003 当前为未跟踪文件：只有其最终提交进入共同基线后才能引用场景数据；否则 006 场景绑定 pending。
- **已确认决定**：已有浏览器/HMR/watch 立即使用；001 所需少量浏览器状态随功能补齐；隔离 E2E launcher 归 001 T011；原生耗时随本来需要的检查记录；Rust 模块拆分和缓存/profile 调整延后。此轮只生成计划及设计文档，不执行应用实现、安装或发布。
- **待定事项**：无阻塞性产品问题。Provider 和 001 合成 fixture 的最终提交 SHA 属实施时可核验的交付依赖，不以询问用户代替代码核验。
- **非目标**：不重写桌面框架、不建立新 dev server/远程 IPC bridge/通用 mock 框架、不添加依赖或 package runner；不改变生产 Provider 默认值、选择、校验、consent 和持久化语义；不接管 launcher/Pi harness、TCC、录制或 SQLite；不调整 Cargo profile、target、sccache；不降低 001 的构建/后台/持久化/真实 capture/平台验收；不承诺整体构建提速倍数。

## User Scenarios & Testing

### User Story 1 - 修改页面后直接看到反馈（Priority: P1）

开发者修改设置编辑器、Chat 提示或每日总结界面时，希望保持浏览器开发服务运行，选择合成输入并操作真实组件，无需先生成、签名或安装 App。

**Why this priority**：001 频繁改动的 UI 和配置逻辑可以在已有浏览器边界验证，先减少高频等待。
**独立测试**：本地启动 `dev:web`，打开允许的 Provider mock 场景，编辑一个真实组件并在同一文档内检查内存状态与 store change，再运行场景初始化的定向 Vitest；不构建 Rust，不启动 Pi，不调用真实 Provider。

**001 产品依赖**：设置选择/修复展示依赖 Provider 与 001 T014 等产品交付；旧 Cloud 修复 UI 依赖 T014；每日总结 consent/取消/重试依赖 T024。交付前只验证场景解析、完整 Settings 种子与未模拟 IPC fail-closed，不宣称生产产品状态通过。

**Acceptance Scenarios**：

1. **Given** mock 服务已运行且场景输入可用，**When** 依次选择未配置、旧 Cloud、失效引用和有效配置场景，**Then** 生产页面呈现当前代码及相应合成输入，明确标注“仅浏览器模拟”，无需生成或安装 App。旧 Cloud 修复或失效选择的最终产品提示依赖 001 T014，交付前如实呈现当前回退行为并标 pending。
2. **Given** T003 fixture 尚未进入共同基线，**When** 启动 Provider mock，**Then** 只验证有限场景解析、完整默认设置种子与状态初始化；不导入未提交文件、不复制 WIP，不声称旧 Cloud 修复、失效选择或每日总结产品场景已通过。
3. **Given** 同一场景中的设置已编辑，**When** 在同一文档内继续操作，**Then** 内存状态和 store change 事件按现有合同工作；完整刷新重新种子化，不把它表述为跨重启持久化。

### User Story 2 - 模拟边界明确，不把空响应当成功（Priority: P1）

开发者需要分清表单/渲染、合成分析事件与真实原生派发；取消、失败和未模拟能力都不能静默成功或调用真实服务。

**Why this priority**：当前部分未知 IPC 返回 null，容易把缺失模拟误认为功能正常。
**Independent Test**：在 opt-in Provider mock 场景执行必要的读取、保存、合成成功/错误/取消流程与未支持操作；断言原事件消费者收到有 sessionId 的响应，未支持命令给出明确错误，无真实请求/磁盘操作。旧 Cloud 修复提示依赖 001 T014，每日总结 consent/取消/重试依赖 T024；对应 001 行为交付前只验证模拟边界，并将产品断言标为 pending。

**Acceptance Scenarios**：

1. **Given** 该场景没有实现某个 AI 执行或 native HTTP 操作，**When** 调用它，**Then** 明确返回未模拟错误/开发提示，不走默认 null 成功路径，不代理到真实 Provider。
2. **Given** 场景选择固定合成成功或认证/超时/不可用结果，**When** 真实前端发起并在需要时同意分析，**Then** 通过现有 Pi/agent_event 形状返回固定合成结果；取消后不再投递旧会话结果。
3. **Given** 已交付 001 的总结按次同意行为，**When** 取消或重试，**Then** 浏览器可复验生产组件的行为和合成调用记录；缺少该交付时对应产品断言保留 pending，mock 不实现 consent 策略。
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
- **FR-002**：提供有界、可重复的 Provider mock 场景输入：未配置、旧 Cloud、失效引用和有效配置，以及认证失败/超时/不可用合成结果。未配置与当前 Settings 能消费的输入可先做；目标 Cloud/失效提示呈现分别依赖 001 T014 等产品交付，未交付时仅验证 fixture 注入和当前行为，不承诺最终业务文案。每日总结 consent/取消/retry 的生产组件交互依赖 001 T024，交付前只测试场景基础设施。场景只修改内存 fixture/现有选择缓存的开发副本，不改变生产实现。
- **FR-003**：场景使用生产组件和既有调用合同；共享 preset fixture 仅从已交付版本接入，优先选择 001 T003 的输入。未交付时不复制其他 worktree 的 WIP，不把预期语义写成 mock 中的生产校验逻辑。
- **FR-004**：本轮 opt-in 场景的 AI/native HTTP 未模拟操作必须明确失败；显式模拟的命令返回正确类型与事件。既有普通 mock/live 的非目标能力保持兼容，不以全局 strict 模式破坏其他预览。
- **FR-005**：合成成功/故障（仅当其场景/UI 已进入当前代码）复用 `agent_event` 和 session 生命周期；停止/取消不再投递该会话的旧结果。不得启动真实 Pi、子进程、文件写入或收费 Provider；不把合成输出视作真实 adapter 验收。
- **FR-006**：新覆盖仅在 `NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock` 且明确选择本轮场景时启用；live 和 packaged 均不能因 URL 参数启用它。场景与模拟属性对开发者可见，默认 ready/empty/backend-error 不被重新定义。
- **FR-007**：场景内的设置编辑保留到当前文档结束；刷新重新按场景初始化。标明 save/reload 的内存模拟限制，不新增可靠持久化/共享存储能力，不声称证明 001 重启恢复。
- **FR-008**：开发说明给出按改动选择入口的命令、同版本 E2E binary 复用及失效条件、原生队列与生产录制保护。原生测试/构建耗时随已有检查记到所属规格验收，不新建采样服务或额外冷编译。
- **FR-009**：不改 001 的需求、任务完成状态或验收门槛；明确 006 工具自检、001 产品行为和真实 capture 的证据区别。001 T011/对应原生任务保留其所有权；006 不是 001 新增的整体开工前置。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 浏览器入口 | `scripts/dev-web.ts:16`、`lib/dev/browser-runtime.ts:24`：mock/live 与三个通用场景 | 增加 mock-only 的小型 Provider 场景选择 | 保留现有命令与通用场景，live 不注入 |
| store 模拟 | `lib/dev/browser-tauri-mock.ts:491`、`:757`、`:811`：Map、save/reload no-op | 完整 Settings 种子、同文档状态与明示的刷新边界 | 不改真实 store 或恢复语义 |
| 未实现能力 | 同文件 `:1092`：未知命令/plugin 可返回 null | opt-in 场景内相关 AI/HTTP 命令显式未模拟 | 非目标命令维持原行为，不全局改 strict |
| 结果展示 | `lib/events/types.ts:81`、`lib/daily-summary-pi.ts:157`：session envelope 与结束事件 | 最少合成结果/故障及可取消的投递 | 使用相同消费者，不添加生产 transport |
| 原生与集成 | `scripts/native-build-queue.ts:443`；001 `tasks.md` T011/T033–T035 | 文档引用现有层次，测量与复用有版本约束 | 不实现第二套 launcher，不绕过队列或降低 capture 证据 |

短路径相对于 `apps/screenpipe-app-tauri`；行号固定本规格基线。

### Migration & Recovery Boundaries

- **保留与迁移**：无产品数据、设置 schema、数据库或凭据迁移。仅 opt-in 开发内存与合成输入；共享 fixture 接入固定版本并保留 sourceCaseId。
- **恢复要求**：关闭页面/服务退出开发模式；完整刷新重建该场景内存。移除开发场景模块可回到原 mock；不得以清空用户目录、真实 store 或全局 browser storage 作回退。
- **数据保护**：不访问生产历史与 key，不移动或清空用户数据，不改 migration、不添加 SQLite writer。
- **安全边界**：不代理真实 native IPC，不接真实 Provider；OS 权限、录制暂停/过滤、API auth、PII 与低盘保护继续由既有产品链负责。

### Key Entities

- **开发场景**：有限 ID、来源用例、内存 Settings 输入、选择输入和固定结果；不是产品配置类型。
- **合成会话**：sessionId、运行/停止状态、待投递事件和合成调用摘要；仅当前页面内存有效。
- **验证记录**：源码版本/相关 diff、冷暖状态、命令、用例数、结果及所证明的层次；没有可靠起止点的耗时标为 unavailable。

## Success Criteria

- **SC-001**：本轮可交付的未配置设置场景在生产前端展示；没有原生构建时通过同文档交互读取和更新 fixture state。HMR 与窄测试记录本轮实际时间，不用旧测量充当稳定性能承诺。旧 Cloud、失效引用及每日总结的产品状态只在相应 001 交付后验收。（FR-001–FR-003、FR-007）
- **SC-002**：未模拟的相关 AI/HTTP 操作得到明确失败；合成成功/三类故障/取消事件正确，取消后旧结果为 0；该受控 mock 操作不向 Provider 或引擎发真实分析请求。（FR-004–FR-005）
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
