# Feature Specification: 本地 AI 默认配置与托管回退解除

**Feature Branch**: `fix/local-edition-pipes-e2e`（与规格目录名独立）
**Created**: 2026-11-17
**Status**: Draft
**Input**: 用户在讨论第一轮范围后调用 `/speckit-specify`；沿用上一轮提出的“取消默认托管模型与隐式 Cloud 回退”切片，先形成规格，不实施代码。

## Baseline & Scope

- **代码基线**：`3adbad2b958e74407e0b5bd8ec4604877180246d`。规格创建前，`AGENTS.md` 有未提交修改；`.claude/skills/speckit-*`、`.specify/`、`docs/sdd.md`、`docs/superpowers/plans/2026-11-17-spec-kit-sdd.md`、`scripts/spec-kit.test.ts` 和 `specs/` 为未跟踪的 SDD 接入资产。上述内容是当前流程环境，不是该提交已包含的文件；本轮不覆盖它们。创建时未发现应用运行时代码的未提交改动。
- **所属阶段**：本地全开放版；为保留自选 Provider 的内置 AI 解除默认托管依赖。
- **平台验收范围（2026-11-21，用户决定）**：本轮仅要求保证 macOS 平台，Windows/Linux 原生验证移出本轮验收范围，未验证不构成本轮阻塞，也不据此宣称其他平台通过。“所有桌面构建”仍包括 macOS 的 local-edition、普通构建及 managed 模式；T006 完整启动零副作用、T033/T034 真实桌面 E2E 和 T035 真实 capture 要求保持不变。
- **覆盖模块**：桌面所有构建的 AI preset 默认值、读取与回填、配置校验和错误呈现，以及桌面 raw Pi 的模型配置准备与派发。代码位置包括 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`components/settings/ai-presets.tsx`、`lib/utils/ai-preset-connection.ts`、`src-tauri/src/store.rs` 和 `src-tauri/src/pi.rs`。Chat 与每日总结作为主要用户验收入口；Activity、首启总结、Workflow 与定时 Pipe 复用桌面 Pi 的入口也纳入托管拒绝验证，文件级范围见 plan。
- **来源与前序规格**：
  - 本次用户要求：向本地 AI Infra 演进，保留自选 LLM Provider 的产品内分析，并通过现有接口供外部 Harness 使用；本轮仅落实其中的默认配置与托管回退行为。
  - 项目流程以 `docs/sdd.md` 和 `.specify/memory/constitution.md` 为准；此前没有本功能的业务规格。
  - 历史方向可通过 Git 对象 `ff559ab876887780724f7c2a149d3773b54d7952:docs/fork-audit/README.md` §16、同对象的 `DECISION-MATRIX.md` 和 `INFRA-化评估.md` 查阅；其中旧上游功能审计固定于 `c16ac155aab23368bd218529fcf95233da8321f6`，不作为当前实现证明。
  - 用户指定目录中的 `LOCAL-INFRA-CUT-PLAN.md` 调查基线为 `ff559ab876887780724f7c2a149d3773b54d7952`，增量核对至 `65a6717b7c313cb9be5b8d389b3dc1d015cd611e`。该文档关于批次 4a/4b/5 整体退出内部生成与执行的建议不作为本轮依据：用户当前要求保留内置 AI，具体自动化去留另行评估。规格创建时的 worktree 未包含 `docs/fork-audit/`，因此保留上述 Git 对象来源；本次文档 worktree 已随集成基线包含该目录，本轮不复制或更新它，也不把旧审计当作现状证明。
  - `docs/superpowers/plans/2026-11-17-local-ai-connections.md` 及其 schema 评审稿保留为历史参考。2026-11-18 用户选择 A，正式接受已合入的 `aiConnections` / `connectionId` 与既有迁移作为本规格当前基线；历史方案中的其他建议不自动纳入。
- **已确认决定**：内置 Chat、摘要、建议与外部接入并行保留；本轮处理桌面所有构建的默认配置与共享 raw Pi 配置链，不删除内置 AI 能力。采用现有 preset → connection → model 关系，保留选择身份；组织来源、权限与设置策略保留，但不允许桌面 raw Pi 执行 Cloud。
- **待定事项**：本轮需求无阻塞性待澄清项。按需与定时分析的产品范围、连接模型后续扩展、其他托管调用以及团队/企业退出留给后续规格，不由本轮实施者自行扩展。
- **非目标**：不取消整个产品账号体系，不完整删除遥测、商业或企业逻辑；不新建第二套连接 schema 或第二条凭据迁移、不新增 Provider 协议或模型发现能力、不引入零 preset 合法化；不改变独立 CLI、core PiExecutor 或外部 Harness 的合同；不删除 Pi、Chat、Pipe、Workflow、建议或历史产物；不改建议、Pipe、STT、TTS、同步等独立执行链的托管调用与功能门禁；不改变采集、存储和隐私策略，不发布应用。
- **2026-11-18 范围修订**：用户明确选择“扩大为所有构建删 Cloud”。桌面应用内所有构建的 raw Pi 配置与派发链不再注册或使用 Screenpipe 托管推理，包括交互 Chat、每日总结、Activity/首启总结/Workflow 经 `run_background_pi_with_config` 的共用后台入口，以及定时 Pipe 投递到 Chat 的路径。独立 CLI、core PiExecutor（桌面 Pipes 的独立执行路径）、ACP、建议、STT/TTS、同步等仍按各自合同运行。组织策略保留，但其桌面 raw Pi Cloud 预设不再可执行；评审依据见 [review-stage1.md](review-stage1.md)。

- **2026-11-18 并行实施确认**：用户再次确认按 Pi 范围统一移除 Cloud，并要求将 Provider 工作线程的已确认方案视为会持续推进直至完成、落地的前置工作。本轮在其交付上核验并补齐 001，不从旧基线重复实现同一能力。预期落地不等于已完成或已验收；交付版本、重叠文件和证据由 [plan.md](plan.md) 与 [tasks.md](tasks.md) 逐项追踪。
- **本次文档位置**：`fix/local-ai-spec-analysis` 基于 `Master-2@ae436cf3635b295ff687e28e0595b09641a5f9da`，接入 `fix/local-edition-pipes-e2e@7fba33e410c485832a846d5c37bd9a4234b1d9c1` 的 2026-11-18 未提交规格修订后继续修正。该来源的原始基线与历史评审保留；本次未改动来源 worktree 或 Provider 实现。

- **2026-11-18 决定 A：采用当前连接模型**：Provider stages 2–5 已由 `dee87bb405f9e14409c6613a8901bc33d33904e9` 合入；本次修订观察点为 `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e`。`Settings.aiPresets` 保留角色与选择，`AIPreset.connectionId` 引用 `Settings.aiConnections`，连接保存协议、endpoint、凭据和模型目录。接受 `migrateAiConnections()` 作为唯一既有迁移入口，并保留幂等、凭据不丢失、已有连接不覆盖和身份不变的要求；接受模型不等于其全部实现或边界已验收。本决定替代旧的“不新增连接实体/不迁移凭据位置”限制，未授权应用源码修改或 006 实施。

- **连接与旧 provider 的优先级**：有效 ACP 先按 adapter 分流，显式旧 Cloud/已识别 hosted alias 仍须修复且不可执行。其余项若已有绑定，protocol/endpoint/key 由连接决定；旧 provider 缺失/null/未知字符串原样保留，不单独阻断完整有效图，也不能改变连接目标。未绑定的旧项才按 provider 识别兼容/迁移能力，缺失/未知时待修复。后文“缺失/未知 Provider”拒绝场景均指未绑定旧项，失效绑定不得因此走 legacy fallback。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 无账号开始使用并显式配置模型 (Priority: P1)

本地个人用户首次启动时，希望先录制和查询自己的数据，再选择本地或自带凭据的模型；无需先获得产品账号、托管额度或被默认分配托管推理。

**Why this priority**: 默认配置决定用户是否仍被绑定到运营方模型服务，是后续内置 AI 改造的起点。
**Independent Test**: 在隔离的新安装环境中，无产品 token、无模型凭据启动；检查配置入口、录制与历史查询，保存未配置状态并重启，再显式配置已有支持的 Provider。

**Acceptance Scenarios**:

1. **Given** 新安装且没有产品账号或模型配置，**When** 应用完成启动，**Then** 用户可录制和查询，AI 显示可编辑的“未配置”状态，不默认选择 Screenpipe 托管模型，也不自动选用本机可能存在的模型。
2. **Given** 模型尚未配置，**When** 用户尝试在 Chat 或每日总结中发起分析，**Then** 对应操作给出配置指引，不请求托管模型，也不要求购买套餐来修复配置。
3. **Given** 用户保留未配置状态或已经保存有效的自选配置，**When** 应用正常重启，**Then** 状态和用户设置保留，不被默认托管 preset 或旧快照意外替换。

### User Story 2 - 旧配置得到明确的修复路径 (Priority: P1)

已有用户希望升级后仍保留角色、模型选择及凭据；遗留 Cloud 或无效自定义配置需要明确修复，不能悄悄使用另一家服务。

**Why this priority**: 遗留配置和隐式回退会让界面上的用户选择与实际请求目标不一致。
**Independent Test**: 分别载入遗留 Cloud、带旧产品 token 的 Cloud、缺失选择以及空白或无效 custom endpoint 的隔离配置，尝试配置检查和分析，再修复、保存并重启。

**Acceptance Scenarios**:

1. **Given** 旧的默认 preset 为 `screenpipe-cloud`，无论是否残留产品 token，**When** 打开设置或尝试共享执行链中的分析，**Then** 该条目可被识别并修复，托管推理不可执行，不自动替换成其他 Provider，也不删除原有设置。
2. **Given** 选择的 custom 配置缺少有效 endpoint、缺少必填模型或选择引用已失效，**When** 检查连接或发起分析，**Then** 返回对应的可操作配置错误，不回退到 Screenpipe 或另一条 preset。
3. **Given** 用户修复上述配置，**When** 保存并再次分析、随后重启，**Then** 使用修复后的选择；原有 preset ID、角色 prompt、限制参数、其他 preset 与无关设置保持兼容。

### User Story 3 - 自选模型可执行，失败时本地功能继续 (Priority: P1)

用户配置已有支持的本地或 BYOK Provider 后，希望 Chat 和每日总结使用自己的模型；连接失败只影响当前分析。

**Why this priority**: 解除托管默认值必须保留可用的内置 AI 路径，而非只让原有入口停止工作。
**Independent Test**: 在相同的隔离历史上，通过 Chat 与每日总结分别执行一次分析；使用可观测的本地模型和 BYOK 兼容测试端点验证目标，再注入配置、认证、超时和服务不可用错误，检查持续录制、历史查询和恢复。

**Acceptance Scenarios**:

1. **Given** 已显式选择有效且受支持的 Provider，**When** 发起 Chat 或每日总结，**Then** 请求使用所选 Provider 和模型，并可返回结果；不会为准备该次分析而访问 Screenpipe 托管模型目录。
2. **Given** 所选连接的协议无需密钥，或真正未迁移的兼容路径允许采用 Provider 既有默认 endpoint，**When** 配置和执行，**Then** 不误要求产品 token 或虚构密钥；已绑定连接必须使用其显式 endpoint，不从旧 preset 字段或默认地址补齐失效连接。
3. **Given** Provider 返回认证失败、超时或服务不可用，**When** 分析失败，**Then** 用户获得脱敏的错误与修复方向，录制继续持久化、历史仍可查询；修复后可以重新尝试，不静默更换模型或重试托管服务。

### Edge Cases

- 新装首次默认值、前端设置加载、原生启动回填和重启恢复在所有桌面构建中都遵守同一规则；不能先短暂选中托管模型再靠界面修正。登录或订阅变化也不能重播种已保存项、丢失其 ID/prompt/限制或引用。
- 空串、纯空白、格式无效的 custom endpoint，以及缺失或未知 Provider、缺失选择、缺失必填模型，应得到配置错误；不把所有可省略 endpoint 的已有 Provider 一并判为无效。
- 遗留 Cloud preset 无论为默认、非默认、被恢复快照带回，还是带有旧产品 token，均不能通过本轮执行链发起托管推理。
- 配置中存在多个有效 preset 时，修复某一项不得覆盖其他项；用户取消修复时仍可使用本地录制与查询。
- 已保存但暂时不可达的本地模型保持用户选择；连通性失败不构成恢复默认配置的理由。
- 损坏或截断的设置仍沿用恢复保护；有意未配置不能被误认作损坏。恢复得到的遗留 Cloud 配置同样需要修复。
- 独立 CLI、core PiExecutor、ACP 和未纳入本轮的云功能不能被误判为本轮已改造或已停止外呼；桌面共享后台入口按 FR-010 纳入。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 桌面应用所有构建的新安装必须提供可编辑、可保存的未配置 AI 状态，不默认选择 Screenpipe 托管推理或自动选用任一其他模型；该状态不拦截授权录制和本地查询。组织策略允许的空 preset 集合例外保持。
- **FR-002**: 在桌面所有构建的默认值、设置回填、配置检查、模型列表准备和 raw Pi 配置/派发链（含共享后台入口）中，不得访问 Screenpipe 托管模型目录或推理服务；残留产品 token 不改变此行为。ACP 与独立执行链按 FR-010 单列，该要求不等于应用所有网络请求归零。
- **FR-003**: 遗留 `screenpipe-cloud` preset 必须可识别、可修复且在桌面 raw Pi 链不可执行；不得自动改用另一 Provider、冒充有效本地配置或清除条目和凭据。
- **FR-004**: 未绑定旧项的缺失/未知 Provider、失效 preset/connection 引用、不支持的协议、缺失或禁用的模型、缺少协议必需凭据及无效 endpoint 必须在调用模型前失败，并告知用户修复哪个配置；不得回退到托管服务、其他 preset/connection 或已绑定 preset 的旧连接字段。完整有效绑定不因旧 provider 缺失/null/未知而失败，旧值无损保留；显式 Cloud/hosted alias 仍按 FR-003 拒绝，有效 ACP 先按原 adapter 合同分流。
- **FR-005**: 现有支持的连接协议与认证来源继续可用；无密钥本地服务不要求虚构 key，ChatGPT OAuth 保留独立凭据来源。已绑定配置以 connection 的 protocol/endpoint/apiKey 和启用模型为执行依据；仅真正未迁移的兼容路径保留原 Provider 默认 endpoint 规则，不以默认值修复无效绑定。配置检查成功或模型发现成功不应被表述为真实分析已通过。
- **FR-006**: 采用已合入的 `Settings.aiConnections`、`AIPreset.connectionId` 与 `migrateAiConnections()`。迁移必须保留 preset ID、默认选择、角色 prompt、模型选择、限制及无关设置；已绑定项和已有连接不得被覆盖或默默重绑定。旧 key 仅在连接数据与绑定安全地同批持久化时从 preset 移至 connection，失败、冲突或重跑不得丢失凭据。普通编辑不得改写未编辑的 preset/connection；显式编辑共享连接可影响其引用方，须呈现该关系。不得另建第二套 schema 或迁移。
- **FR-007**: 用户显式选择有效配置后，Chat 与每日总结经共享桌面执行链使用所选 Provider 和模型完成分析；新装、设置回填及再次启动不能把该选择改回托管默认值。
- **FR-008**: 有意未配置和用户修复后的配置必须跨重启保留；现有损坏恢复与凭据保护继续有效，不得为了接受未配置状态而削弱损坏、截断或解密失败的识别。
- **FR-009**: 未配置及 Provider 认证失败、超时、服务不可用只影响相应分析；不得暂停、拒绝或丢弃已授权录制，不影响持久历史查询。错误不得暴露凭据、完整模型响应或用户上下文原文。
- **FR-010**: 桌面应用所有构建的 raw Pi 配置生成与派发（含交互 Chat、每日总结、Activity/首启总结/Workflow 共用的后台入口及定时 Pipe 到 Chat 的投递）不再注册或派发 Screenpipe 托管推理。后台入口保留既有选择与重试规则；Chat/每日总结按 FR-004、FR-007 处理有效选择，不能用“保留旧规则”继续回退失效引用。独立 CLI、core PiExecutor、现有 ACP 配置及建议、Pipe、STT/TTS、同步等未纳入本轮的执行链继续遵循其已有行为；不得把本轮结果宣称为所有云服务均已脱离托管。内置能力的删除不在本轮授权内。

### Current & Target Contract

下表代码位置固定于原始研究基线 `3adbad2b958e74407e0b5bd8ec4604877180246d`，仅提供当时行为证据，不描述当前集成现状。决定 A 后的连接基线见上文、[data-model.md](data-model.md) 与 [acceptance.md](acceptance.md)；原行号不随新版本改写。

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 桌面构建模式 | `src-tauri/src/local_edition.rs:6`、`:12`、`:16` 通过编译开关与 managed 状态区分个人放行 | 桌面所有构建的 Pi 链移除托管派发；组织策略与其他企业功能保留 | 不改变组织判定或授予组织权限 |
| 新装与默认回填 | `lib/hooks/use-settings.tsx:681`、`:741` 默认使用 Cloud；`src-tauri/src/store.rs:2071` 同样构造 Cloud 默认项 | 桌面所有构建稳定呈现未配置状态 | 前端、原生与恢复一致；已存用户配置不被默认值或登录覆盖；组织空列表例外保持 |
| 模型配置准备 | `src-tauri/src/pi.rs:2321` 注册 Cloud 并请求其模型目录 | 桌面 raw Pi 不准备或请求托管模型 | 保留所选受支持 Provider 的可用配置与模型行为 |
| 配置派发 | `src-tauri/src/pi.rs:2812` 的映射将空 custom URL 和未知值落回 `screenpipe` | 缺失或无效配置显式失败 | 保留各有效 Provider 的既有 endpoint 规则和 ACP 路径 |
| 分析调用方 | `lib/daily-summary-pi.ts:41` 从 preset 构造配置；`:215` 起执行 Pi；Chat 同样传入 active preset | Chat 与每日总结验证自选模型和失败隔离；共享后台同样拒绝 Cloud | 保留 preset 引用、分析入口及结果；后台选择/重试与独立执行链按 FR-010 区分 |
| 设置健康与恢复 | `src-tauri/src/store.rs:345` 区分非空个人 presets 与组织策略允许的空集合 | 未配置状态可持久保存，损坏设置仍可恢复 | 不要求零 preset 合法化，不削弱原有恢复语义 |

表中短路径均相对于 `apps/screenpipe-app-tauri/`。本轮不新增或改变 HTTP、MCP、CLI 的公共合同。

### Migration & Recovery Boundaries

- **保留与迁移**：复用既有 `migrateAiConnections()` 将受支持的未绑定旧 preset 迁入连接图；每项独立连接，不按 endpoint/key 合并，不复制 preset limits 为显式 model options。已有绑定、ACP、旧 Cloud 及不支持值保持原记录；旧 Cloud 由用户显式修复。`conn:<preset.id>` 碰撞时必须先证明现存连接与迁移数据一致，否则保留原 key/绑定并报待修复，不能复用冲突连接后清空旧 key。具体合同见 data-model。
- **恢复要求**：连接新增、绑定和旧 key 清空必须通过既有设置写入口同批保存；失败时保留最后完整设置及已有健康快照，不清空重建。恢复得到旧快照时安全重跑同一迁移，得到已迁移快照时不重复创建或覆盖。正常/异常重启不重播种托管项。旧版只读 preset key 时可能无法使用迁移后配置；JSON 可读不代表凭据与派发兼容，回退不得自动反向搬移 key。
- **数据保护**：不删除 migration 历史，不移动或清空用户数据目录、历史、会话和独立凭据。仅允许 FR-006 定义的既有同批 key 迁移；不修改共享 Pi auth。验证使用隔离合成数据。
- **安全边界**：OS 权限、用户暂停与过滤、PII 释放、本地 API 认证、真实低盘和数据完整性保护继续有效；不将免产品账号扩大为匿名网络访问，不默认上传上下文。

### Key Entities

- **AI preset**：稳定的角色与选择项，保留 ID、connectionId、模型选择、prompt、默认标记及限制；旧 provider/url/apiKey 仅作兼容表示或迁移输入，不能覆盖已绑定连接。
- **AI connection / model**：既有 `Settings.aiConnections` 中的连接保存协议、endpoint、凭据及模型目录；preset.model 引用该连接中的启用模型。执行快照同时固定连接身份、目标、模型与有效限制。
- **配置状态**：未配置、待修复、可执行；描述用户可见状态，不要求新增持久化字段。可执行配置的服务暂时不可用不等于设置损坏，也不自动触发模型替换。
- **分析操作**：一次使用所选配置的 Chat 或每日总结请求；成功或失败均不改变采集授权和历史可读性。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 新安装、默认回填、正常重启和异常重启四类隔离场景均能保留未配置或用户已保存的配置；默认托管选择和未经用户确认的模型替换均为 0。（FR-001、FR-006、FR-008）
- **SC-002**: 对新装未配置、遗留 Cloud、带旧 token 的 Cloud、空白/无效 custom endpoint、未知 Provider 和失效选择的检查与分析尝试，本轮范围内托管模型目录与推理请求数均为 0；每种失败都有可操作的修复说明。（FR-002、FR-003、FR-004）
- **SC-003**: Chat、每日总结两类入口分别使用本地与 BYOK 两类有效配置，共四组场景均可返回分析结果，且实际目标和模型与用户选择一致。（FR-005、FR-007）
- **SC-004**: 迁移前/后、再次迁移、连接 ID 冲突、保存失败及快照恢复均有隔离对照；除声明的 key 位置与 connectionId 变化外，preset 身份/选择/角色/限制、已有连接、凭据和无关设置均保留，冲突不丢 key。未配置状态不会误触恢复，损坏设置仍能恢复。（FR-006、FR-008）
- **SC-005**: 无配置、认证失败、超时、服务不可用四类场景中，已授权采集均持续产生可持久读取的新记录、旧历史仍可查；恢复 Provider 后可重新发起分析，错误中无凭据或上下文原文。（FR-009）
- **SC-006**: 桌面所有构建的 raw Pi 链（Chat、每日总结、Activity、首启总结、Workflow 与定时 Pipe 到 Chat 的投递）对 Cloud 预设执行失败并给出可操作错误、托管目录与推理请求为 0；组织策略、独立 CLI、core PiExecutor 与 ACP 的相关兼容检查通过，未纳入链的已知缺口逐项列明，不以本轮成功代替它们的验证。（FR-010）

## Acceptance Evidence

- **证据记录**：实施阶段在本目录 `acceptance.md` 记录代码版本、相关未提交差异、精确命令、环境、退出状态及证据位置。当前文档切片包含规格修订、计划、任务与一致性分析，不提前填写实现通过记录。
- **对应关系**：

  | 场景/需求 | 检查边界 | 预期与证据要求 |
  |---|---|---|
  | US1；FR-001、FR-008；SC-001 | 隔离设置的新装、回填、保存与重启 | 记录个人/组织模式、实际配置和恢复行为；不读取生产凭据 |
  | US2；FR-002、FR-003、FR-004；SC-002 | 配置检查、模型目录准备与派发的请求观测 | 用遗留 token/无效配置 fixture 证明托管请求为 0，不能仅检查 UI 隐藏 |
  | US3；FR-005、FR-007；SC-003 | 两类入口与两类 Provider 的执行链 | 记录实际目标、模型、返回结果和运行环境；模拟服务只能证明配置/执行合同 |
  | US2；FR-006、FR-008；SC-004 | pre/post migration、多 preset/connection 保存、碰撞、写失败与快照恢复 | 对照完整图、声明的 key 位置变化与重跑；身份/选择/限制/已有连接/凭据保真，凭据值不写证据正文 |
  | US3；FR-009；SC-005 | 隔离实例中的故障、持久写入、查询与恢复 | 验证故障期间新增记录实际持久化，不能只读取 running 标志或用静态 UI mock 替代 |
  | FR-010；SC-006 | 桌面 Pi 链（交互、Activity、首启、Workflow）拒绝 Cloud 的请求观测，以及组织策略、独立 CLI、core PiExecutor、ACP 兼容回归 | 记录已覆盖路径及 not-run/blocked 的路径，列出独立托管调用的范围限制 |

- **环境要求**：优先使用现有隔离设置、模型响应 fixture 和可观测测试端点；真实采集与重启在隔离实例验证，受影响平台由 plan 明确。真实本地模型结果与模拟结果分开记录；真实远程 BYOK 请求须事先获得授权，不自动使用用户现有凭据产生费用。原生验证遵守项目官方构建队列规则。
- **已有证据限制**：`docs/superpowers/2026-11-17-local-pipes-e2e-acceptance.md` 可作免账号与历史查询的前序参考，但其中隔离实例的真实暂停/恢复及音频仍有缺口；它不证明本规格目标已通过。
- **完成条件**：需求质量清单仅证明规格可进入规划。实现完成须有对应 FR/SC 的实际证据；failed、blocked、not-run 保留原状，不以任务勾选、静态定位或 Converged 代替运行结果。

## Assumptions

- 用户空参数调用 `/speckit-specify` 承接紧邻上一轮提出的第一切片；本规格将该上下文写入 Input，未将长期 Infra 目标整体扩为一次实施范围。
- “本地”指本机核心能力不依赖 Screenpipe 产品账号及托管推理；用户显式配置的远程 Provider 仍依赖其凭据、网络、费用和服务规则，本轮不承诺全软件离线。
- 沿用现有个人设置集合的合法性约束，以可编辑的未配置项表达尚未设置模型；不要求空集合成为新的产品状态。具体表示与保护恢复的实现由 plan 决定。
- 当前内置 AI 的不同入口并不天然共享全部选择与门禁逻辑。Chat 与每日总结验证共享执行链；Workflow、Activity、首启总结经共用 Pi 后台入口按 FR-010 一并拒绝托管派发，但其产品选择与替代体验仍需后续规格；自动建议、Pipe 和其他摘要入口仍独立评估，保留能力不等于本轮已完成全部 Provider 改造。
- 本轮未运行应用、模型或真实采集验收；基线行为来自明确版本的源码定位，未来技术规划须复核当时相关代码差异。
