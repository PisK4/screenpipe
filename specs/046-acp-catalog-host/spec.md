# Feature Specification: ACP catalog 宿主职责归位

**Feature Branch**: `feature/acp-catalog-host`
**Created**: 2026-11-26
**Status**: Draft
**Input**: 承接用户“完整落地SDD039引出的仓库职责重构、完整验收并合入主分支”的目标；本切片只归位C119中catalog驱动的启动、安装和登录职责，保持调用者可观察行为。

## Baseline & Scope

- **代码基线**：`5b0c29823f7d8e217300bba6a21420cfeb293287`，从当时最新本地Master-2创建独立worktree，开始时无未提交产品修改。
- **所属阶段**：本地全开放版中的行为保持职责重构，不退役内置AI或Provider能力。
- **覆盖模块**：ACP runtime的静态Agent目录、宿主CLI启动/安装/登录职责；生产路径 `crates/screenpipe-core/src/agents/acp/runtime.rs`，其现有App与executor调用面保持。目标私有Module与精确迁移清单在plan固定。
- **来源与前序规格**：039固定研究不回写；045已在`d253008a0fd9a1093f73189294b41c08653c64ac`集成纯事件转换；完整C119调查及57项窄测在`b35a1767da255abc284105c7bc05c011bcf1e40b`提交并随本基线集成，见 `docs/refactoring/evidence/c119-acp-runtime-review.md`。
- **已确认决定**：同一静态目录驱动的启动、显示、HTTP MCP选择、cloud routing、安装、外部登录、terminal login和账户profile隔离归一个私有深Module；现有导出和调用者不增加知识，无wrapper、第二实现、依赖或数据迁移。用户已授权逐Task本地commit和验收后no-ff集成，不授权push、发布、安装或删除worktree。
- **待定事项**：无影响范围、兼容或安全策略的待定事项；无需澄清。
- **非目标**：不改变目录资产、版本pin、凭据政策、URL/PATH规则或C119-B1..6。进程树、terminal、RuntimeState、MCP注册/进程、权限/鉴权协商、session/turn/observer/协议命令循环、stderr阶段映射和清理顺序不移动不修改。不改App/engine caller、043阻塞或构建基础设施；不做真实登录/安装/模型/采集/权限或平台验收。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有Agent调用保持兼容 (Priority: P1)

用户在App配置Agent或让Pipe执行Agent时，需要目录识别、启动参数、安装提示、显式登录及账户隔离继续遵循原有规则。维护者需要在同一个owner修改这些目录驱动的规则，而不是进入协议状态机或让不同宿主各复制一份。

**Why this priority**: 职责归位不能以安装/登录回归或扩大凭据接触面为代价；目录由多个真实caller共享。

**Independent Test**: 使用固定合成输入，比较迁移前后同一组目录、路由、登录配置及相关协议回归结果，并确认原调用路径无需修改；不运行真实安装/登录。

**Acceptance Scenarios**:

1. **Given** 已知Npx或Binary Agent，**When** 原caller请求识别、启动信息、显示或HTTP MCP选择，**Then** 与基线相同的目录值、参数顺序及缺失回退返回，caller不学习原始目录结构。
2. **Given** token或gateway缺失、未知ID、缺Bun或没有支持的installer，**When** caller执行对应查询或准备流程，**Then** 保留原错误/回退和all-or-nothing路由，不新增网络或安装动作。
3. **Given** 临时合成profile中的外部与App账户目录，**When** 构造登录/重启子进程环境，**Then** 两项隔离变量仍指向App独有profile，外部合成凭据不变，其他Agent不受覆盖。
4. **Given** 原协议回合、权限、MCP与退出流程，**When** 运行同一组窄回归，**Then** 其结果及非迁移生产文本保持，不因目录归位改变状态或清理owner。

### Edge Cases

- 未知/空ID，Npx与Binary、空Bun路径、无login或installer声明、无cloud routing。
- token空白、gateway缺失、现有base处理的有效/无效样本；不提升现有URL校验能力。
- installer错误URL/redirect、输入上限/脚本头/timeout/错误尾部，以及非Unix平台不支持；只固定原实现，不真正下载或执行。
- PATH miss会启动login shell并更新进程PATH，Bun cache是best-effort；保留现状，不把查询误描述为纯函数。
- profile与secret环境清理由唯一实现承接；真实Keychain及用户凭据不进入fixture。
- 迁移后编译期资产仍是原目录，测试的Module路径可变化但逻辑名称、输入与断言不变。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 目录宿主职责由一个私有Module拥有，隐藏原始目录schema；保持全部既有公共导出及caller使用方式，不引入透传wrapper或重复实现。
- **FR-002**: 已知/未知Agent、Npx/Binary参数与顺序、显示名、HTTP MCP标志、目录资产及pin、安装/缓存/PATH语义保持基线行为。
- **FR-003**: cloud routing的成对set/clear、空值回退，catalog与advertised terminal-auth的不同参数来源、300秒登录预算、错误和账户profile隔离保持；不访问或迁移真实凭据。
- **FR-004**: 显式installer原有URL/最终redirect检查、128KiB输入上限、脚本头、30秒下载/180秒执行预算、环境清理、退出与2000字符错误尾部保持；不触发实际安装。
- **FR-005**: 运行时secret清理列表保持单一来源；所有非迁移生产文本、状态/权限/恢复/清理顺序、stderr阶段映射、App/engine/executor caller、依赖和资产保持。
- **FR-006**: 迁移前后运行同一固定逻辑白名单，每个完整测试名称都实际执行并通过；测试随owner归位但输入、断言及逻辑名称不改。0项或意外filter不算通过。
- **FR-007**: 验收固定原文保真及资产/依赖/caller/其他worktree指针，并分开记录passed、blocked、failed、not-run；不将结构切片验收外推为C119或全仓实机安全验收。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| Agent目录与宿主调用 | C119报告的App四commands、App启动、executor及runtime caller | 同一owner承接目录知识 | 原导出、参数、错误与未知ID回退不变 |
| 安装与缓存提示 | runtime现行显式安装、Bun cache与PATH Implementation | 归位不重写 | 不新开网络、不改timeout、平台分支或进程环境语义 |
| 登录与账户隔离 | profile两变量、catalog/advertised argv、secret列表 | 唯一实现，原流程调用 | 不复制外部凭据、不改变auth policy |
| 协议与生命周期 | 045转换及C119状态owner调查/窄测 | 原处保持 | 不改权限、terminal、session、事件或退出次序 |

### Migration & Recovery Boundaries

- **保留与迁移**：只迁移源码职责和对应测试，不变更用户配置、目录资产或持久化格式，无用户数据迁移。
- **恢复要求**：保留全部错误与资源清理行为；源码回退可通过独立切片提交处理，无不可逆用户动作。不通过reset、改写历史或移动旧实现覆盖现行修复。
- **数据保护**：不得删除或改写已执行migration，不移动/清空用户数据。
- **安全边界**：OS授权、用户暂停/过滤、PII释放、调用方认证、录制持久化与SQLite单writer不变。本轮测试只使用隔离合成数据，禁网且拒读未授权用户目录和Keychain，不降低保护重试。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 全部既有调用面无需修改，固定合成目录/启动/路由/登录用例迁移前后100%通过，对应FR-001–004。
- **SC-002**: 零目录资产、依赖、用户数据/配置或非目标行为变更；同一secret清理规则及账户隔离结果保持，对应FR-002–005。
- **SC-003**: 所有既定窄回归逐项运行，原文/调用/指针校验全部通过；每个未执行平台或真实业务检查明确列出，不以任务勾选代替证据，对应FR-006–007。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`；原始日志和可复验入口保存在本目录evidence，不覆盖前序历史。
- **对应关系**：场景1/2→目录与路由测试；场景3→合成profile测试；场景4→状态/协议回归及非迁移原文校验。精确清单和命令由plan固定。
- **环境要求**：macOS现有stable1.98、离线锁依赖、临时HOME与环境白名单、Seatbelt禁网/用户目录保护、复用已有core target。不执行真实Provider、模型、登录/安装/MCP进程/录制或App native，Windows/Linux与pin1.94明确not-run。
- **完成条件**：适用检查通过并记录被测版本、命令、退出和限制；失败或前置blocked不能靠放宽保护变passed。验收后本地no-ff合入Master-2并核对分支、HEAD、文件与tree；不push、安装或删worktree。

## Assumptions

- C119当前源码已完整调查，但结构结论与57项窄测不构成真实Provider或平台验收；本切片不填补这些无关缺口。
- `install_status_only_gates_binary_agents`可能执行login shell，默认不运行；新切片用原文保真与其余安全白名单，不修改既有测试fixture冒充已覆盖。
- 唯一职责账仍是 `docs/refactoring/queue.json`；039及045历史验收不回写。每Task立即单独commit，总控登记单独提交。
