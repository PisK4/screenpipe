# Feature Specification: MCP stdio 后端客户端职责整理

**Feature Branch**: `feature/mcp-client-responsibilities`（独立于规格编号）
**Created**: 2026-11-25
**Status**: Draft
**Input**: 039驱动的整轮结构重构，接续040阻塞检查点，选择独立非UI R15切片；只整理既有后端客户端职责，不改变产品行为。

## Baseline & Scope

- **代码基线**：本地Master-2=`e7203685b6f933116be7a5f9f825b653c775f163`，新worktree干净；`packages/screenpipe-mcp/src/index.ts` blob=`ed040b067a5071f076905a70786fa50112f7149e`。
- **所属阶段**：本地全开放版的工程结构整理；不改变MCP能力或产品边界。
- **覆盖模块**：`packages/screenpipe-mcp` 的stdio后端客户端、入口接线及相应离线测试；内部归属留plan设计。
- **来源与前序规格**：用户整轮授权；不可改写039=`14b02b63481333ee5e86ba80f3468052b4eec810`，其研究代码`c8f42f664c8faf112195da96a0ffc2f297475315`不作为源码搬移来源。总控分支`72a6daa11c6ce34d4b3940bcd7499e8071c973a6`的MCP调查仅供当前证据；040的T004仍blocked，不依赖或集成040。
- **已确认决定**：普通保持行为结构步骤、合成测试、逐Task本地commit已授权；先保证缺key测试不会运行真实认证CLI。认证、安全、单writer及录制不阻塞合同不能降低。
- **待定事项**：无需用户决定的行为未知；现行合同全部保留。测试工具的隔离机制在plan明确，没隔离前不运行缺key用例。
- **非目标**：不改工具目录、资源、dispatcher领域规则、notification daemon、stdio EOF清理、HTTP transport、URL解析、包入口/manifest/版本/发行清单，不修B06；不合并两种transport的不同行为，不增加产品跳过认证开关，不为减少行数继续拆入口。不改039、不生成HTML，不push/merge/安装/发布或清理worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - MCP连接与认证发现仍可靠 (Priority: P1)

MCP调用方使用既有启动方式时，不应因为认证发现尚未结束而连接失败；工具请求仍使用正确的同一凭据发现结果，维护者不必到多个位置协调这些规则。

**Why this priority**: 启动与认证发现的先后顺序是已有回归保护，结构移动不能恢复阻塞连接的旧问题，也不能让测试读取真实凭据。
**Independent Test**: 用隔离目录、受控发现和实际构建后的stdio进程完成initialize、目录读取及合成工具调用；发现挂起仍可连接，请求按既有规则等待发现。

**Acceptance Scenarios**:

1. **Given** 环境提供非空key，**When** 连接并调用工具，**Then** 不运行CLI发现，local key优先于generic key，后端收到既有认证头。
2. **Given** 没有key且发现挂起，**When** 完成连接，**Then** initialize在原8秒窗口内返回；后台预热与并发工具请求共用一次发现，不因请求重复启动CLI。
3. **Given** 所有发现候选都失败，**When** 调用后端，**Then** 只在stderr提示，不打印token，仍发送无key请求；同次进程不重复发现。
4. **Given** 受限PATH与不同平台的安装候选，**When** 发现key，**Then** 保留候选顺序、去重、单候选30秒/总60秒及剩余预算夹紧；测试只使用受控时钟，不等待真实一分钟。

### User Story 2 - 后端响应和调用方兼容不变 (Priority: P1)

现有工具调用方仍能收到相同成功数据和可操作错误，参数、取消与关联ID不因内部归属变化而丢失。

**Why this priority**: 客户端被多个领域复用，错误、请求头及响应消费的细微改变会影响现有工具与MCP宿主。
**Independent Test**: 同一客户端合成请求验证参数/头/成功Response/错误；实际stdio调用loopback后端验证各状态及原有不同错误envelope，HTTP与包自包含回归独立检查。

**Acceptance Scenarios**:

1. **Given** caller提供method/body/signal/自定义headers，**When** 请求，**Then** 参数原样传递，caller headers最后覆盖，client name和request id按请求时的上下文读取；成功Response不被预先消费。
2. **Given** 后端返回400/401/403/404/5xx或body不可读，**When** 处理结果，**Then** 保留错误名称、status、完整bodyText与原提示；仅显示的body摘要trim后限300字符。
3. **Given** fetch拒绝或取消，**When** 请求失败，**Then** 保留既有backend-down分类及cause，不自动重试或增加统一timeout。
4. **Given** 两个并发MCP请求，**When** 请求完成或报错，**Then** 每个后端请求头与其结果_meta关联ID相同，不串请求；export局部错误仍不同于通用isError错误。
5. **Given** 宿主退出stdin而某后端请求悬挂，**When** EOF，**Then** 仍按原500ms兜底清理本进程，不影响另一客户端。

### Edge Cases

- 环境key为空/非sp前缀；CLI输出空白或不以sp-开头；候选重复、缺失、超时、最后budget耗尽。
- 发现成功、空结果或意外异常均只执行一次；构造/import不触发发现，不提前读取握手前client name。
- caller覆盖Authorization/request-id/client/agent的既有顺序；不顺手归一化HeadersInit表示差异。
- 成功body保持未读，错误body读取失败保留空串；300字符不是响应读取硬预算。
- 无真实后端、无PATH、孤立发行包；stdout非空行必须是协议JSON，诊断仅stderr。
- 测试必须拦实际CommonJS builtin执行与候选探测；仅清PATH/临时HOME/指定Bun路径均不充分。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留现有启动/连接/非阻塞预热/请求等待顺序；客户端构造无发现或惰性标识副作用，同一实例发现结果最多产生一次。
- **FR-002**: 保留认证来源优先级、全部平台候选、去重、CLI输出校验、30秒/60秒预算及无key降级/诊断，不直接读取录制库、secret store或keychain。
- **FR-003**: 保留请求URL与options、headers覆盖顺序、动态关联ID/agent读取、原成功Response与全部backend错误合同，不新增超时、重试或响应上限。
- **FR-004**: 保持现有工具/resource/schema/顺序、领域预算、HTTP差异、stdio清理、公开入口和自包含打包；旧caller无需学习新配置或迁移。
- **FR-005**: 完整封装客户端状态及策略以提高Locality，不创建转发层、假Adapter或新public包出口；旧入口的领域职责不随客户端移动。
- **FR-006**: 所有验证仅合成/隔离环境；先证明缺key发现不会运行真实子进程或探测本机候选，再运行这些用例。记录当前基线与精确实测，缺必需验证不能完成。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 认证/启动 | index.ts:69–266,2043–2068；stdio-startup、stdio-lifecycle | 保留全部规则和顺序，职责集中 | 无新env、CLI flag或跳过认证开关 |
| 请求/错误 | index.ts:1066–1154；request-context/qualified-value | 保持Response、覆盖顺序、hint/cause/status/body | 31直接调用与3领域注入无需迁移 |
| 工具/resource/HTTP | index现有目录/资源/dispatcher；http-server.ts | 完全保留，不合并不同行为 | B06只登记，不修export与通用envelope差异 |
| 包/发行 | cli.ts、scripts/build.mjs、manifest、pack gate | 保留三bundle入口和无runtime dependencies | 不新增发行文件或公开出口 |

### Migration & Recovery Boundaries

- **保留与迁移**：无数据、用户配置或公开导入迁移；现有CLI/HTTP/package入口不变。
- **恢复要求**：失败仍按当前分类、hint和资源清理处理；无新增重试。未集成工作分支不影响用户运行App，不修改历史回退。
- **数据保护**：不读/写用户录制、pipes或真实凭据；临时fixture只处理明确新建的目录，不重写migration或清用户数据。
- **安全边界**：调用方认证、OS授权、暂停/过滤、PII释放、单writer与完整性保护不变；不调用真实录制控制/文件写入工具验证结构。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 隔离认证/启动用例全部通过；缺key和无PATH均在原8秒窗口内完成连接；受控发现验证30秒/60秒预算及每实例至多一次。
- **SC-002**: 成功/400/401/403/404/5xx/不可达/取消/不可读body、头覆盖、并发关联ID和两种错误envelope均通过合同验证；caller/目录/resource/生命周期兼容回归全部通过。
- **SC-003**: 当前源码类型检查、实际构建、自包含包检查及built transport合成运行全部通过，实际运行的stdout无非协议输出，未运行真实认证CLI、真实采集或外部业务。
- **SC-004**: 结构审查能定位一个完整客户端owner、无回导入口/透传wrapper，原非客户端块保持；逐Task独立提交和全部FR对应证据齐全，未集成状态明确。

## Acceptance Evidence

- **证据记录**：本目录`acceptance.md`，日志/必要fixture证据在本目录evidence，精确命令由plan确定。
- **对应关系**：US1/FR001–002→隔离发现及built启动；US2/FR003–004→客户端/transport/HTTP/打包回归；FR005→结构对照；FR006→临时目录、受控native探测/exec、无外网验证与实际状态。
- **环境要求**：临时HOME/假key、受控时钟/平台/child_process/fs/fetch、loopback随机端口；不把模拟Windows候选当Windows实机认证。
- **完成条件**：以上必需项都通过，记录完整SHA、未提交差异、命令/退出/fixture/限制；failed/blocked/not-run不勾完成，不用历史pass替代。040的阻塞不影响本片独立性，也不因此自动关闭。

## Assumptions

- 纯结构片不改变产品合同，无关键未知，跳过clarify；不能按调查建议自行改变认证、错误或HTTP差异。
- 本地Bun1.4.4/Node24.19.0可用；新worktree尚无依赖，依赖准备与测试隔离是实施前置，不预写通过。
- 不新增依赖；使用现有锁定SDK、Vitest和打包工具。跨平台候选用受控fixture验证，真实平台/真实认证不在本片验收范围。
