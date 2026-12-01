# Feature Specification: 连接设置死代码与类别顺序单一来源

**Feature Branch**: `feature/connections-dead-code`
**Created**: 2026-12-01
**Status**: 已实施、本地验收并按 2026-12-01 追加授权合入 Master-2，集成复验通过；未推送
**Input**: 用户要求继续完整落地 C035 与 R09，逐 Task 本地提交；2026-12-01 追加授权合入 Master-2，不推送。

## Baseline & Scope

- **代码基线**：`15687042cac103807721a52546581aa06b491ec3`；本独立 worktree 开工时 clean，无相关未提交产品改动。
- **所属阶段**：本地全开放版的 SDD039 有界内部清理，不改变产品边界。
- **覆盖模块**：应用目录 `apps/screenpipe-app-tauri/` 下的 `components/settings/connections-section.tsx`、`components/settings/composio-card.tsx`、`lib/constants/connections.ts`，以及既有测试 `components/settings/__tests__/composio-card.test.tsx`、`lib/constants/__tests__/connections-suggestions.test.ts`。
- **源码身份**：上述三个产品文件的基线 blob 依次为 `bc066f2bd16eeb86303d5083b8ae13bbc5285fbe`、`3fc0bf8ea852ad732550bd742dbc8e3ffde5e53a`、`4f371f1bd73ff3f4d94e741253eda6ce70030b87`。
- **来源与前序规格**：R09 静态调查 `docs/refactoring/evidence/r09-connections-section-review.md` 位于调查分支；其主审提交 `13c26443257b8eba5ef133bd8de94f225d501817`、产品基线 `d40a77e1f050fafc700dafbad5d17beea175a80f` 仅作来源。本轮已重新核对当前源码，不能把调查中未运行的检查当作验收。
- **已确认决定**：删除无消费者的局部计算和未被组件解构的 prop；把原 18 项类别顺序搬到现有 constants 模块，保留比较器与规范化实现。`composioConnected` 的活动读取、状态、`onChanged` 全部保留。用户要求完整落地 R09，不再重复阶段询问。
- **待定事项**：无阻塞实施的待定事项。139 是本轮在可见分支范围选用的编号，非全局预留。
- **非目标**：不拆容器、不更改请求/缓存/重试/OAuth/API key/命名实例/凭据处理、连接状态、筛选、UI 或公开导出行为；不改 `use-chat-connections.ts`、数据模型、依赖、全局测试配置、锁文件、公共账本和其他候选。不证明整个项目的遥测历史。

## User Scenarios & Testing

### User Story 1 - 清理后连接显示与操作合同保持不变 (Priority: P1)

使用者查看和配置连接时，连接状态、类别分组和错误反馈与清理前一致；维护者只需在现有 constants 模块维护类别顺序，不再跨文件手工同步顺序来源。

**Why this priority**: 三项均有当前源码证据，可以同一有界切片移除无消费知识并消除真实同步义务，而不用改变状态所有者或认证流程。

**Independent Test**: 精确变换比对证明除列明删除/数组搬移/import/注释外源码不变；运行既有四文件回归、常量测试和全应用类型检查。

**Acceptance Scenarios**:

1. **Given** 请求或缓存取得连接列表，**When** 列表状态更新，**Then** 30 秒缓存、loaded、返回位置及失败重试保持原样，不再计算无人消费的 connected ID 列表。
2. **Given** 五种 Composio 卡片，**When** 渲染或配置 consumer key，**Then** 不再传递未使用的 initialConnected，现有配置、错误及 onChanged 行为不变，不能把配置成功当成每个应用已授权。
3. **Given** 已知、空白或未知类别，**When** 规范化并分组排序，**Then** 原 18 项顺序不变，Other 仍在已知顺序末尾，未知组在已知组后并按 localeCompare 排序；未知非空类别不会被强制改成 Other。

### Edge Cases

- `null`、`undefined`、空串和纯空白规范化为 Other；未知非空值仍按原分词/首字母规则规范化；全大写缩写保持。
- 双未知类别使用 localeCompare；单未知类别后置；不把 indexOf 未命中的 -1 直接当排序优先值。
- 空列表、服务未启动、三次重试耗尽、OAuth 超时、API key 验证失败和命名实例断开均保留现有实现，不借清理修改错误处理。

## Requirements

### Functional Requirements

- **FR-001**: 只删除 fetchIntegrations 中无消费者的 connected 局部计算及对应失效注释；保留缓存、请求、状态更新、return、catch 和重试语义。
- **FR-002**: 删除 ComposioCard 类型中的 initialConnected、父级五处传参及既有测试一处传参；保留 toolkit/onChanged 与 composioConnected 活链。
- **FR-003**: 将原 18 项 CATEGORY_ORDER 原样集中到现有 `lib/constants/connections.ts`，组件使用该来源；不改变 indexOf 比较器、BY_ID 映射或 normalizeConnectionCategory 实现，并同步移除过期跨文件同步说明。
- **FR-004**: 保留公共调用方、凭据保护、30 秒 TTL、三次尝试/2000ms、OAuth 2 秒/120 秒、API key 先测试后 PUT 和 disconnected:<id>[:<instance>] 合同；以精确源码变换及适用回归/类型检查记录证据与局限。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 列表读取 | fetchIntegrations 更新缓存和状态后计算未消费列表 | 只删除该计算及失效注释 | 其他函数体逐字符保持 |
| ComposioCard | 类型接受但函数不读取 initialConnected | 删除闲置类型和全部七处声明/传参命中 | 状态与 onChanged、配置和安全提示保留 |
| 分组类别 | 本地 18 项数组；constants 注释要求跨文件同步 | 同模块导出顺序、组件命名导入 | 内容/顺序、Other、未知排序和 normalize 全保留 |
| 外部消费 | constants 还由 standalone chat 命名导入 | 只新增顺序导出，不改其他导出 | 不改其他 caller、存储、配置或协议 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置、凭据和 schema 迁移；不启动真实连接或第三方授权。
- **恢复要求**：各 Task 独立本地提交；需要恢复时由后续明确授权选择对应提交反向变更，不改写他人历史、不清理用户目录。
- **数据保护**：不修改 migration，不移动或清空用户数据。
- **安全边界**：不触碰 OS 权限、采集暂停/过滤、PII、调用方认证或持久化写入。

## Success Criteria

### Measurable Outcomes

- **SC-001**: 两项删除与数组搬移可由基线精确变换全文比对复验；initialConnected 在应用源码零残留、局部 connected 计算消失，活动状态链与排序/规范化实现不变。
- **SC-002**: 同口径四文件回归保持基线 4 files / 37 passed，应用 typecheck 保持 exit 0；既有常量测试扩充后通过，新增断言锁定原顺序与规范化边界；改动限于五文件及本规格目录。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001/002 → 精确删除与四文件回归；FR-003 → 数组/比较器/规范化等价核对及常量测试；FR-004、SC-001/002 → 范围审查、前后同口径回归与类型检查。
- **环境要求**：本地 Bun/Vitest/jsdom 与合成 fixture，外部 HTTP/Tauri/凭据 I/O 由既有测试隔离；类型检查不是 App、真实授权或服务运行证明。
- **完成条件**：记录被测 SHA、命令、退出码、数字与限制；不强造红灯，不把勾选当产品证据。

## Assumptions

- 当前源码确认 initialConnected 仅有类型、五父参和一测试参数，ComposioCard 函数仅解构 toolkit/onChanged。
- 原调查 B3 的“未知类别回退 Other”不准确：仅缺失/空白回退，未知非空仍规范化保留；本轮以实际实现为准。
- 新导出位于已有依赖模块，未增加模块关系或第三方依赖；不承诺性能提升。
