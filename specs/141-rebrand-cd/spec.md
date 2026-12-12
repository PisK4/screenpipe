# Feature Specification: Rebrand C＋D 连接与供给自主化

**Feature Branch**: `feature/rebrand-cd`
**Created**: 2026-12-03
**Status**: 本轮部分交付后停止扩展 — 2026-12-12 按用户原目标收敛；不代表原 C＋D 全部完成
**Input**: 用户原目标是移除商业内容与限制，不让工具受原项目方控制；2026-12-12 要求自评偏离并收敛不必要任务。

## 当前范围与停止条件（2026-12-12，优先于下方原规划）

此前把“移除产品账号、付费门禁和官方托管控制点”扩大成了完整供给自主化、依赖换源与分发审核；这些不再统一作为本轮 Rebrand 完成前提。普通上游下载、第三方客户端和开源依赖本身不等于商业门禁，也不要求全部自行托管。

- **原目标保留**：一个社区开源版本，移除产品账号、套餐、额度和官方托管对本地核心功能的限制；保留用户自选 Provider、第三方授权、现有本地认证及隐私／数据保护。140 的实际未验项不因此通过，本次不另扩展其任务。
- **真实依赖单列、按需推进**：T003–T006 的普通 Connector OAuth 仍有旧 broker 路线。这确实属于原项目方的运行服务依赖，不是普通下载链接；默认 broker 未退出，不能称连接器完全独立。但不再要求本轮完成 17 家注册与真实授权：保留已有直连机制、旧凭据和逐家状态，后续仅在实际需要某 provider 时单独恢复。
- **移出本轮**：T009–T011／T025 尚未完成的全入口统一、CLI 新增 local-only／密钥接入、全客户端实测和四平台随包；T012–T014／T026 的全面模型供给、推理及权利审查；T015–T022 的八项依赖换源与完整来源审查。已有 MCP 固定版本、随包能力、缓存校验和安全保护保留，不新增镜像或发布渠道。H 继续暂缓。
- **停止自动续做**：原 27 项中 7 项已有完成记录、20 项明确为 `deferred（移出本轮）`；当前新增产品实现队列为 0，不按“7/27”继续追任务。未来只针对明确需求或实际缺陷重新立项，不因旧清单未清零继续实现。
- **不可误报**：移出范围不是实现或测试通过。FR-008 等原未通过状态及原始证据保留；已经改动路径的真实故障、安全问题和发布前必要回归不能借收敛豁免。尤其第三方 `CC BY-NC 4.0` 等许可并未变成 MIT，其商业使用／分发限制须另行解决，本次不作权利裁定或发布授权。

下方场景、FR／SC 与完成条件保留为原 C＋D 规划基线，不再作为自动执行或全部验收的清单；当前处置以本节、`tasks.md` 的收敛表及 `acceptance.md` 的同日追加记录为准。本轮只交付范围收敛，不宣称整体 Rebrand 或完全独立已验收。

## Baseline & Scope（原规划，适用范围以上节为准）

- **代码基线**：`f928bab7f4f9d297081f80024f34e9909774b18d`（`Master`）；实施 worktree 从此基线创建。唯一已知主 checkout 脏项 `docs/research/user-context-capture-comparison.md` 不属于本范围且不触碰。
- **所属阶段**：本地全开放版的连接器与运行/构建供给脱钩；不包含后续公开身份/数据根迁移。
- **覆盖模块**：17 个 Connector OAuth、MCP OAuth 回调、Composio consumer MCP、桌面 skills registry、第一方 MCP 预热与启动、模型/二进制来源、八个 Cargo Git 补丁依赖。
- **来源与前序规格**：用户目标与 Rebrand 定义；`docs/fork-audit/README.md` §3.2–3.6、`REMAINING-WORK.md` §0/C01/C02；历史 034 OAuth 评估；`specs/134-composio-account-decoupling/`；AB `specs/140-rebrand-ab-cleanup/` 当前验收记录；本轮静态证据见 `research.md`。
- **已确认决定**：保留用户连接、本地 API auth、Provider/OAuth/Composio 凭据、已有 Pipe/MCP 配置及本地核心能力；不静默删除、覆盖或改绑。C 普通 OAuth 逐家采用混合迁移：能使用直连 public client/PKCE 的逐家迁移；其余评估用户自带 OAuth app；获准暂留旧 broker 的路线须有退出清单，旧 broker 仍在默认路径时 C 不完成。MCP `token_endpoint` 维持 provider 直连。Composio 沿用 134 consumer 合同，保留旧 relay 项。D2 本轮目标是固定来源、版本/内容可追溯与失败不回退；仓库内本地随包供给是可选实现之一，不再是所有入口的硬要求（2026-12-11 用户决定：接受向用户提供上游官方获取途径；随包已实现能力保留，不撤回）。新 npm 源和之后重新打包/发布属于后续独立范围。用户确认我方已取得相关权利并已将项目完整转为 MIT；本规格据此继续规划 MIT 路线，但该口头确认不是本轮独立法律审查，任何实际依赖或模型的上游许可文本仍如实记录，不得伪造或替换第三方许可文件。
- **待定事项**：①逐家 Connector 需要外部供应商注册/用户 app 的具体条件；②D3 经确认权利后实际采用的受控来源/固定内容与校验；③D4 八个 Git 依赖中可安全切换的上游版本、补丁等价性及平台验收。用户授权沿 MIT 路线处理来源与依赖；未经明确目标确认，不创建/上传远端镜像或发布制品。相关不可验证路线保持 blocked 并注明解除条件。
- **本机验收范围决定（2026-12-10）**：用户明确本轮只要求在本机 macOS 编译、安装与验收；Windows/Linux 不作为本轮本机验收的阻塞条件。未执行的平台仍须如实记为未验或 blocked，不得因此标记 Task、FR/SC 或整体 Rebrand 通过，也不替代 140 T020/T021 与 FR-014/SC-006 的未关闭边界。
- **非目标**：重新引入产品账号/套餐；创建多租户 OAuth 平台；提前发明正式产品名、bundle id、scheme、数据目录或包身份；批量删除/迁移用户 OAuth token、MCP/Composio/第三方配置；真实第三方授权或撤权；创建远端仓库、上传制品、发布包；更新 feed、签名、rollback（归后续 H；用户 2026-12-11 已决定暂缓，非遗漏）；以本轮替代 AB T020/T021 或宣称整体 Rebrand 完成。
- **决策变更（2026-12-11）**：用户明确 ①第三方资源可直接向用户提供上游官方获取途径，不必自建供给或镜像；②随包本地供给是可选实现，保留已实现能力，不再作为所有入口的硬要求；③自有安装/更新渠道（H）暂缓。需求本身不变：固定版本/rev、来源与许可可追溯、失败不回退 `main/latest`、不阻塞录制。对应修订见 `plan.md` D2、`tasks.md` T009/T010/T025、`contracts/supply-resources.md` 与 `acceptance.md` 同日记录。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 保留连接并明确授权路径 (Priority: P1)

使用 Connector、通用 MCP OAuth 或 Composio 的用户，在产品无账户门禁的情况下仍可按已确认路线连接和刷新服务，并能区分本地配置状态与第三方实际授权状态。

**Why this priority**: 第三方连接是必须保留的本地产品能力，不能通过删功能来消除旧 broker。
**Independent Test**: 使用受控 HTTP 与临时 SecretStore 验证 callback/state、exchange/refresh 目的地、错误状态与配置保真；真实 provider 授权另按外部前提记录，不以 mock 代替。

**Acceptance Scenarios**:

1. **Given** 某 provider 的路线已获得必要授权并具备可用 client，**When** 用户完成授权和刷新，**Then** 请求只发往该路线声明的 callback/token 服务，状态与凭据实例保持正确，不依赖旧 broker。
2. **Given** provider 路线未获批准或外部注册不可用，**When** 用户启动连接/刷新，**Then** 系统不擅自切换 client、不谎称连接成功，保留原凭据并给出明确可恢复结果；该 provider 验收标为 blocked。
3. **Given** callback state 缺失、错误、重复或 provider 拒绝，**When** 完成回调，**Then** 拒绝不匹配流程，不写入 connected 状态，不在日志中记录 code/token/secret。
4. **Given** Composio consumer MCP 与旧 relay 条目同时存在，**When** 用户配置或更新 consumer，**Then** 使用实际 server id 和 consumer key 规则，不覆盖或自动删除旧条目/secret，也不将“configured”显示为逐应用授权成功。

### User Story 2 - 离线或来源故障时仍能启动与录制 (Priority: P1)

用户在断网、包源不可用或内容损坏时，仍可使用已有可用资源并启动录制；自动供给失败应明确失败/降级，而不是回退到旧发行方或阻塞已授权捕获。

**Why this priority**: 本地采集与持久化是产品核心，供给变化不得变成录制启动依赖。
**Independent Test**: 使用隔离 home、假网络、损坏响应和预置缓存，观察已有内容是否保留、失败是否可见、是否发生旧源请求及录制路径是否被等待。

**Acceptance Scenarios**:

1. **Given** registry/包源/模型源断网或返回坏内容，**When** 应用或 Agent 启动，**Then** 不回退旧发行方，不破坏已有可用缓存/配置，授权录制不等待该后台工作。
2. **Given** MCP 预热失败或超时但后续 spawn 可用，**When** 桌面启动，**Then** 录制启动不被预热阻塞，spawn 使用同一固定来源/版本合同并明确报告自身失败。
3. **Given** 下载校验失败或只有部分文件，**When** 后台尝试更新资源，**Then** 原可用文件不被覆盖，残缺文件不被判定为可用。

### User Story 3 - 补丁来源与许可可追溯 (Priority: P1)

维护者在构建产品前，能确认每个关键依赖/模型/运行时包的实际来源、固定内容、许可及目标平台特性；缺乏控制权或许可依据时不会把构建描述为自主且可分发。

**Why this priority**: 构建可重复不等于来源可控；当前盘点记录了 OPF 与 redact 权重上游的 CC-BY-NC-4.0 声明。用户已确认我方有权并要求项目转 MIT；本规格如实保留上游许可文本，不据此改写第三方声明。
**Independent Test**: 对 manifest、lock、固定 rev、补丁差异、内容 checksum、license/NOTICE 与目标平台编译证据逐项映射；未决来源标 blocked。

**Acceptance Scenarios**:

1. **Given** 依赖来源与许可已确认，**When** 固定版本并构建，**Then** 解析内容与记录一致，补丁/平台 feature 没有丢失，相关许可随制品说明。
2. **Given** 许可冲突或没有受控来源，**When** 评估该依赖/资源，**Then** 不伪称自主可分发、不创建未获授权镜像，明确记录阻塞决定与解除条件。

### Edge Cases

- 已有 OAuth refresh token 由旧 client 获取而新路线不能刷新；不得静默换 client、覆写或删除 token，须要求用户重新授权或保留明确过渡策略。
- OAuth state 错误/过期/重复回调、交换失败、refresh token 轮换失败、撤权不可达；错误不得泄漏授权码或凭据，也不得误报 connected。
- MCP localhost 与 scheme/relay 路由不可混用；最终 scheme 等后续身份规格决定，本轮不生成新的 scheme。
- registry 空/坏 JSON、bundled 内容缺失、安装路径越界、用户修改或 opt-out、显式 disconnect；只允许清理本项目拥有且未被用户改写的条目。
- MCP 最新包与仓库版本/许可不一致；模型 checksum 错误、缓存只读、部分下载、平台不支持；不得覆盖已有可用资源或阻塞录制。
- 旧源不可用、镜像授权未获批、平台编译缺失；不得暗中回退，按 provider/资源/平台保留 blocked 状态。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**：普通 Connector OAuth 必须按 provider 明确 callback、exchange、refresh、client、实例键与 revoke/删除边界；仅在每家获批路线具备实际可用授权时计为迁移完成。C 的整体完成口径是默认运行不再依赖旧 OAuth broker；任何默认 broker 调用仍存在时不得宣称 C 完成。
- **FR-002**：旧 client token 不承诺可迁移；系统不得静默换 client、发送到新不明服务、删除或覆盖 token。需要换 client 时明确要求用户重新授权；只有经批准的过渡路线可继续保留旧 client/broker，并须列出退出条件，不计 C 完成。
- **FR-003**：OAuth state 必须绑定发起流程；缺失/不匹配/过期/重复回调、provider 拒绝、exchange/refresh 失败不得写成 connected 或覆盖最后有效凭据；日志/错误不得包含 code、token、client secret。
- **FR-004**：provider refresh、实例识别、token 合并及并发刷新现有语义须保留；不得将多实例连接合并或覆盖到错误实例。真实 provider 登录/撤权是独立 live 验收。
- **FR-005**：MCP OAuth 保持 localhost 与 scheme/relay 为两份独立合同；MCP token exchange/refresh 仍直连 provider `token_endpoint`，不得误发普通 Connector broker。最终新 scheme 属后续身份迭代，本轮不发明。
- **FR-006**：Composio 沿用用户 consumer MCP endpoint/key 与 134 配置保留合同；不调用旧产品 relay、不覆盖/自动删除旧 MCP 条目与 secret；配置成功不等于具体应用已授权。134 的真实 OAuth、重启、只读工具与撤权未验收项继续标记。
- **FR-007**：Skills registry 故障时可使用经许可/来源确认的随包内容或明确失败；用户已安装内容与用户修改配置须保留。不得在后台无提示地从旧发行方或任意 `main/latest` 回退。
- **FR-008**：第一方 MCP 的预热与实际 spawn 必须使用同一经确认来源和固定版本/内容；离线、缺包、超时或进程失败时不回退旧 `@latest`，不阻塞录制启动，并提供可诊断状态。未经许可确认的已发布包不得被当作已批准供给。
- **FR-009**：模型/二进制下载必须使用经确认的固定来源和内容校验；失败或损坏不得覆盖已有可用文件、不得把残缺文件当作可用资源、不得隐式回退旧发行方或阻塞录制。用户已确认我方有权并要求按 MIT 路线处理；计划仍须准确保留第三方权利声明和真实许可文件，不得把权利方尚未授权的内容擅自改写成 MIT。来源、许可证据或所需权利链无法核实时，对应制品的对外分发验收保持 blocked。
- **FR-010**：八个 Cargo Git 依赖按项记录 manifest 与全部 lock 消费者、rev、tree/patch 差异、目标平台 feature 和 license/NOTICE；固定 rev 仍依赖旧源不算来源自主。用户授权按 MIT 路线补足权属/许可证据及必要上游替代核查；不得把第三方声明改成我方 MIT 或虚构授权。新远端镜像、具体目标仓库创建或上传仍需确认目标；无受控来源或已确认上游可替代项时保持 blocked。
- **FR-011**：用户设置、SecretStore、既有 OAuth/MCP/Composio 凭据、Pipe、workflow 和录制历史不得被供给调整清空或静默改写；用户显式 disconnect 只清理本项目拥有且未被用户更改的条目。
- **FR-012**：registry、MCP 预热、模型下载、依赖解析等后台工作不得阻塞已授权录制写入或破坏 SQLite 单 writer、OS 权限、暂停/过滤、PII 释放、API auth 与磁盘完整性保护。
- **FR-013**：本规格 acceptance 必须区分合成/隔离/mock/真实服务证据；逐 provider、资源来源和平台分别记录 passed、failed、blocked、not-run。Mock 不证明外部服务、真实授权、分发许可或多平台可用。
- **FR-014**：继承 `specs/140-rebrand-ab-cleanup/acceptance.md` 中 T020/T021 未关闭边界：持续授权采集写入/查询、运行期单 writer 与资源/token 等待观测、完整配置/历史保真、撤回后实际运行及 Windows/Linux 原生验证不得被本轮 mock 或局部测试覆盖宣称通过。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| Connector OAuth | 17 家 exchange/refresh 走 `screenpi.pe/api/oauth/exchange`；5 家旧 HTTPS redirect、12 家 localhost；见 `research.md` | 获批路线逐家处理；默认运行不再依赖旧 broker 才算 C 完成 | 保留 OAuth 实例标识、SecretStore、有效 token；旧 token 可能需用户重新授权，不静默迁移 |
| MCP OAuth | localhost 直接回调；scheme 回跳走旧 relay；token exchange/refresh 直连 provider | 分离保持；按 E 后续身份决策处理 scheme | 不混用普通 broker；不自动改写用户 server 配置 |
| Composio | 用户 consumer MCP；旧 relay 条目和 secret 保留 | 延续 134 合同与未关闭真实验收 | 不覆盖/删除用户项；configured ≠ per-app authorized |
| Skills | 远端 `main` registry 优先，异常时 bundled fallback | 来源、内容、许可确认；保留已有安装和用户更改 | 不静默信任可变 ref 或回退旧发行方 |
| 第一方 MCP | `screenpipe-mcp@latest` 预热与 spawn；每次启动联网预热 | 同源固定内容；故障不阻塞录制且不隐式回退 | 保留 Pi 第三方包与现有 localhost MCP 接线 |
| 模型/二进制 | 多个旧方 GitHub/Hugging Face 来源，校验/许可差异见 research | 只切换至获准且内容/许可可核的路线 | 现有可用缓存不破坏；必要第三方模型继续保留 |
| Git 补丁依赖 | 八项 manifest 固定 Git rev，根/桌面/SDK lock 不完全相同 | 逐项来源控制、补丁/许可核对与平台验证 | 不丢 target feature 或补丁；未获授权不建镜像 |

### Migration & Recovery Boundaries

- **保留与迁移**：不主动迁移、读取或清理真实用户凭据、MCP 配置、SecretStore、Pipe/workflow/录制数据。OAuth 变更如需更换 client，明确要求用户重新授权；旧 token 原样保留到用户采取明确操作。
- **恢复要求**：下载或来源替换失败时保留原缓存/配置与其可用状态；坏 registry、坏响应、错误 hash、包不可用或回滚不完整均失败关闭并给出可诊断结果。用户显式 disconnect 不删除他人条目或覆盖用户修改。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据。
- **安全边界**：保留 OS 授权、用户暂停/过滤、PII 释放、调用方认证、SecretStore 与磁盘完整性；来源请求不记录授权码、token、secret，不阻塞录制关键路径。

### Key Entities

- **Connector OAuth provider**：provider 路线、callback/client/token endpoint、refresh/revoke 条件与启用状态。
- **OAuth credential instance**：provider id 与可选实例 identity 绑定的 token；生命周期含有效、refresh 失败、需重新授权和用户显式删除。
- **供给资源**：registry 项、MCP 包、模型/二进制或 Git 依赖，关联来源、固定版本/rev、内容校验、许可证据、平台范围与缓存状态。
- **用户配置条目**：MCP server/外部工具条目，区分本项目管理、用户修改、opt-out 与显式 disconnect。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**：17 个 Connector provider 均有明确的当前/目标授权路线及外部前提；默认运行中对旧 exchange/refresh broker 的调用尝试为零，或 C 总体验收保持未完成。
- **SC-002**：受控回归证明旧 refresh token 在失败/换路线时原样保留，错误 callback 不创建 connected 状态，错误日志不含授权材料；真实授权结果按 provider 单列。
- **SC-003**：MCP localhost/scheme 回调与 token endpoint 路由可通过隔离测试区分；Composio 旧条目、secret 与第三方授权状态语义不被静默改写。
- **SC-004**：每个 D 资源有可复核的来源、版本/rev、校验方式、license/NOTICE、离线失败行为和平台验证状态；任何空项以 blocked/未完成表示，不以固定版本代替来源自主。
- **SC-005**：在离线、坏响应与缓存损坏场景中，已有可用资源保持可用或明确失败；无旧发行方回退，录制写入不等待 registry、MCP 预热或模型下载。
- **SC-006**：AB 的未关闭验收义务在本轮报告中仍清晰标出；本轮合成/隔离测试不被用作持续采集、完整档案、撤回运行或三平台证据。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001–004 → 各 provider OAuth 与 credential/state 回归；FR-005–006 → MCP/Composio 独立合同；FR-007–010 → registry、第一方 MCP、模型与补丁来源逐项矩阵；FR-011–014 → 配置保真、录制关键路径、证据边界及 AB 前置义务。精确路径与命令在 `plan.md`/`tasks.md` 定稿。
- **环境要求**：合成 HTTP/SecretStore fixture 只证明请求路由、错误和本地保真；隔离原生环境证明所测平台的启动/队列合同；真实 provider 授权、真实消费者/MCP 调用、制品许可和发布可用性需独立批准与证据。D2/D3 的 `src-tauri` 检查只走项目官方队列，并需与 AB 机器级构建协调人确认时段。
- **完成条件**：适用检查通过并记录版本、命令和结果；failed、blocked、not-run 必须保留。旧 broker 默认调用未退出则 C 不完成；来源或许可未决则对应 D 不完成；T020/T021 不因本规格而改勾。

## Assumptions

- 本轮按一个有界 SDD 覆盖 C 与 D 两条独立任务线；各 Task 可分别交付，但共用一份需求、研究和验收证据。
- 供应商注册政策、OAuth client 与 redirect 可行性、Composio 真实账户、registry/包源权属及每个资源的固定内容均未从本地源码证明。用户已对权利与 MIT 路线作出业务确认；本地盘点仍须保留实际上游许可字段/文件，不能把用户确认描述成独立核实。
- 已确认的路线政策可继续拆为 Task；任何需要具体供应商注册、来源固定内容或目标平台验证而尚未满足的 provider/资源/平台，对应实现 Task 必须 blocked 并写明解除条件。
