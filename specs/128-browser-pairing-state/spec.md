# Feature Specification: Browser pairing 内存状态职责归位

**Feature Branch**: `feature/refactor-128-browser-pairing-state`
**Created**: 2026-11-28
**Status**: Ready for planning
**Input**: 承接用户要求实际落地 SDD 039 的整轮重构；本轮仅处理 R10 第十五个局部，配对状态归位而不改变配对体验或认证。

## Baseline & Scope

- **代码基线**：`49a5b621da3c209a898d53cb866d0c5e83feb863`，最新本地 Master-2 的 127 登记提交。独立 worktree 起点干净；主 checkout 原有 9 条 docs/features WIP 不属于本轮，保持不动。
- **所属阶段**：本地全开放版的工程重构，不裁剪内置 AI。
- **覆盖模块**：R10 `crates/screenpipe-engine/src/connections_api.rs` 中 Browser pairing 内存状态职责；结构、路径和机械变换详见 `plan.md`、`evidence/investigation.md`。
- **来源与前序规格**：用户要求落地 039、每 Task 即时独立提交、局部验收后本地 no-ff 集成并移除干净 worktree/保留分支；前序 `specs/114-connection-instances/` 至 `specs/127-connections-management/` 为历史切片。Advisor 的评估仅作建议，不当作新增授权。
- **已确认决定**：只迁职责，不重设计 Interface；原公开类型路径、默认构造、共享状态、请求/响应及父级测试兼容；历史产物不改写。
- **待定事项**：无需求澄清项；可见性与旧 handler 不改能否编译必须由冻结前演练证明，失败时复原后处理，不降低兼容要求。
- **非目标**：不改变 TTL、批准、拒绝、去重、认证、序列化；不移动或重写测试，不修改已有子模块/依赖，不以行数软目标硬拆；不关闭 R10/039；不重试 043 native；不 push、PR、发布或安装。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 配对规则不变且维护位置明确 (Priority: P1)

扩展用户仍在桌面显式批准后获得本地 token；维护者能集中找到请求生命周期与过期规则，而无需在共享类型区搜寻状态实现。

**Why this priority**: 这是一块仍留在父文件中的内聚生产职责，先保持可观察合同，再改善维护 Locality。
**Independent Test**: 同一组 99 项隔离回归的全名、顺序和结果前后相同；四项状态测试直接覆盖批准/拒绝/未知请求/同扩展替换，一项 guard 测试覆盖 loopback/Origin。结构与全文逆变换另行验证，不冒充真实扩展验收。

**Acceptance Scenarios**:

1. **Given** 新请求尚未批准，**When** 查询、批准后再查询，**Then** 未批准时无 token，批准后保持既有 token 投递与不可再次批准行为。
2. **Given** 拒绝、未知请求或同扩展的旧 Pending 请求，**When** 查询或发起替代请求，**Then** 拒绝不投递 token、未知/被替换项保持 Expired、最新请求仍为 Pending。
3. **Given** 已有调用方和历史测试，**When** 职责归位，**Then** 原公开路径、默认构造、路由行为、字段/序列化和测试正文不变。

### Edge Cases

- 空浏览器名仍回退既有名称；无扩展 ID 时仍按原 Origin/浏览器匹配规则去重，非 Pending 项不被替换。
- 两分钟 TTL、清理时机、最早 Pending 选择、剩余秒数饱和减法均保持。未知/被替换测试不等于真实两分钟挂钟过期已测。
- loopback/扩展 Origin guard 与 pending/approve 的正常认证路径保持；没有新绕过或真实凭据访问。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 将配对内存状态的创建、状态查询、待批读取、批准/拒绝、清理和显示投影作为一个维护职责归位；不增加新的运行逻辑、抽象或依赖。
- **FR-002**: 保持请求、响应、序列化、TTL、去重、锁与调用顺序和所有 token 投递/错误语义；已有 handler、router、测试正文及公共类型路径完全兼容。
- **FR-003**: 仅做可逆结构迁移与必要的最小可见性调整；其他产品及前序规格、runner、manifest、日志的内容和集合均不得漂移。
- **FR-004**: 用同组 99 项精确全名回归、输出负例、机械变换演练及全文/哈希/逆变换核对验证，不把零测试、ignored 或错名当通过。
- **FR-005**: 验证只使用隔离合成环境和既有离线缓存；真实活动、录制、服务、凭据及 App/native 不触碰，资源不可用即停止。
- **FR-006**: 按两项串行 Task 实测后即时独立提交，验收记录实际版本/命令/结果与未测项；集成、清理与独立登记保留局部定位。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 状态生命周期 | 父文件配对状态块与四项状态测试 | 仅职责位置变化 | 默认值、TTL、锁、状态与 token 规则不变 |
| HTTP 配对 | 已有 browser_pairing handler 与 guard 测试 | handler 原文保留 | 路由、Origin/loopback、正常认证和 JSON 不变 |
| 公开类型与调用方 | 公开状态类型及 ConnectionsState 字段 | 原路径持续可用 | 不增加公共方法，不修改调用方 |
| 验证及历史证据 | 127 的 99 项名单与隔离 runner | 新片独立证据 | 历史不回填，单次冻结，日志独占创建 |

### Migration & Recovery Boundaries

- **保留与迁移**：只迁源码职责，无用户数据、配置、持久化格式或数据库 migration。
- **恢复要求**：冻结前演练 finally 恢复父基线并移除仅本片临时子文件；正式变换可逐字节逆向恢复。产品集成保留 no-ff 评审/回滚单元，不 reset 或改写历史。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据。
- **安全边界**：保留 OS 授权、暂停/过滤、PII 释放、认证及磁盘完整性保护；本轮无录制写入、SQLite writer 或后台处理改变。

### Key Entities

- 配对状态容器：共享的临时内存请求集合；无持久化新增。
- 配对请求/状态：Pending、Approved、Denied、Expired 及原两分钟生命周期。
- 配对输入与显示响应：原字段、缺省值、序列化和剩余秒数投影，不新增外部契约。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 生命周期实现集中到一个维护位置，原公开调用路径和所有既有调用方无需修改；无新增公共方法或运行分支（FR-001/002）。
- **SC-002**: 同组 99 项全名在迁移前后全部通过，0 failed、0 ignored；五类伪通过输出全部被拒绝（FR-004）。
- **SC-003**: 变换逐字节可逆，router/tests 完整后缀相同，其他固定与保护文件集合和哈希零漂移（FR-003）。
- **SC-004**: 两 Task 分别即时提交，实际验收与未运行项、隔离限制、局部集成和清理如实留证，不提升整轮完成状态（FR-005/006）。

## Acceptance Evidence

- **证据记录**：`evidence/acceptance.md`。
- **对应关系**：FR/SC → 演练与恢复、单次冻结、精确 before/after、全文可逆和范围/哈希审计；精确命令见 `plan.md` 与 `quickstart.md`。
- **环境要求**：本机离线隔离 lib 回归、合成 mock、临时 HOME/TMPDIR/data，外网禁用；仅证明结构/编译和既有窄回归，不证明真实服务、扩展或凭据。
- **完成条件**：适用检查通过并记录版本、命令和结果；failed、blocked、not-run 必须保留，不能由任务勾选或 Converged 替代。

## Assumptions

- 已有缓存、stable 1.98 和 sccache 可复用；运行时重新检查，不默认成功，不做下载或编译回退。
- 现有测试没有独立真实挂钟 TTL、完整配对 HTTP、扩展端到端、真实凭据、App/native、多平台或性能覆盖；保留这些未运行项。
- 父文件其余职责在本片后另做源码复核；本规格不预判其去留，也不把单个局部升格为 R10/039 完成。
