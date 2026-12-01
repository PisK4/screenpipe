# Feature Specification: 录制设置封闭死代码清理

**Feature Branch**: `feature/recording-settings-dead-code`
**Created**: 2026-12-01
**Status**: 已实施、本地验收并按 2026-12-01 追加授权合入 Master-2，集成复验通过；未推送
**Input**: 用户要求继续完整落地 C035 与 R09；本规格仅承接 C035，逐任务本地提交，不推送、不合并。

## Baseline & Scope

- **代码基线**：`15687042cac103807721a52546581aa06b491ec3`；开工时工作区干净。
- **源码身份**：`apps/screenpipe-app-tauri/components/settings/recording-settings.tsx` blob `893184135ac44656983112bee14ed814d2703a8a`，与 C035 静态调查一致。
- **所属阶段**：本地全开放版内部维护，无产品行为变化。
- **覆盖模块**：仅上述录制设置文件；本目录保存规格、计划、任务和验收。
- **来源与前序规格**：C035 调查 `docs/refactoring/evidence/c035-recording-settings-review.md`（调查工作树版本主审 `13c26443257b8eba5ef133bd8de94f225d501817`，产品调查基线 `d40a77e1f050fafc700dafbad5d17beea175a80f`）。调查不作为运行验收。
- **已确认决定**：删除未调用的三个私有 helper、仅服务该死链的 `formatCount`/`getAppIconUrl` 与 `AppWindowMac` import、未使用的解构项与 state 声明、空 effect；保留仍有活跃调用的 `Globe`。用户已授权完整落地和本地提交，无须重复阶段审批。
- **待定事项**：无。
- **非目标**：不删除两个 `useSqlAutocomplete` 挂载订阅；不改设置写入队列、Apply、flush、音频排除、server/capture restart、公共导出、调用方、权限或存储；不改公共调查账本。
- **编号**：138 为本次可见分支核对后的可用编号，不代表全局预留。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 清理后录制设置行为不变 (Priority: P1)

用户打开录制设置并保存配置时，不应因内部死代码清理而改变选项、订阅、副作用或应用设置的顺序。

**Why this priority**: 删除无消费者的局部知识，避免维护者误认为存在第二套选项生成或订阅刷新流程。
**Independent Test**: 精确删除变换与基线逐字符比对；相同相关测试及应用类型检查在前后均通过。

**Acceptance Scenarios**:

1. **Given** 当前设置与自动补全缓存，**When** 打开录制设置，**Then** 保留 window/url 两个订阅及现有选项流程。
2. **Given** 待保存配置或写入失败，**When** 应用配置，**Then** 写入、flush、错误传播与重启编排源码保持原样。

### Edge Cases

- 本地私有 `getFaviconUrl` 与 `components/rewind/timeline/favicon-utils.tsx` 的同名导出不是同一符号；后者及其 `message-content.tsx` 调用不改。
- 删除 helper 不等于取消 SQL 自动补全订阅；订阅仍参与共享缓存预热，缓存 TTL 不改。
- 现有导航测试 mock 了 RecordingSettings，不能宣称其覆盖组件真实 Apply 或设备操作。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 只删除封闭未调用链 `createWindowOptions`、本地 `getFaviconUrl`、`createUrlOptions`，以及仅被该链消费的 `formatCount`、`getAppIconUrl` 与 `AppWindowMac` import；保留仍使用的 `Globe`，不删除其他模块的同名符号。
- **FR-002**: 只删除 `useSettings` 中未用的 `loadUser` 解构项、未读写的 `isRefreshingSubscription`/setter 与空 effect。
- **FR-003**: 两个 SQL 自动补全订阅、写入队列、Apply 与所有其他源码逐字符保持不变。
- **FR-004**: 公共导出、调用方、配置与持久化格式、权限及错误行为不变；验证结果必须区分静态证明与隔离测试。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 私有选项 helper | 仅定义，favicon helper 只被死链内部引用 | 删除 | 无外部调用需要迁移 |
| 未消费声明/空 effect | 不产生有效业务行为 | 删除 | 保留其余 hook 顺序和副作用逻辑 |
| 自动补全和应用设置 | 两个挂载订阅、串行写入/flush 与应用编排 | 保留 | 不改调用、时序与失败处理 |
| 搜索索引与调用方 | 三个 searchIndex 导出及既有调用 | 保留 | 无 API 或数据迁移 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置或 schema 迁移。
- **恢复要求**：需要回退时通过新的 revert 提交恢复本切片，不重写他人历史。
- **数据保护**：不操作用户目录、不改 migration、不清空数据。
- **安全边界**：权限、暂停、过滤、隐私及完整性保护源码不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 精确应用 FR-001/002 的删除后，与实际产品文件逐字符相等；不允许额外产品修改。
- **SC-002**: 同组 3 个相关测试文件与应用类型检查均记录基线和改动后结果，全部退出 0；不把导航 mock 或队列模块单测说成组件实机证明。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001/002 与 SC-001 对应引用核对及精确差异；FR-003/004 与 SC-002 对应源码不变量、相关回归和类型检查。
- **环境要求**：锁文件安装的本地依赖、Vitest 隔离 fixture；不启动 App、引擎、设备或真实数据流程。
- **完成条件**：记录精确命令、代码版本、退出码、真实数字和限制；不编造行为修复红灯。

## Assumptions

- 基线源码身份已核；本切片为纯删除，无新增依赖。
- 回归只提供其实际边界内的证据；真实录制设置交互未执行时必须保留 not-run。
