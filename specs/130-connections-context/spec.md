# Feature Specification: 连接上下文渲染职责归位

**Feature Branch**: `feature/refactor-130-connections-context`
**Created**: 2026-11-28
**Status**: T001/T002 产品实施与本片验收已通过；尚未集成，完整 C114/039 未关闭
**Input**: 承接用户要求实际落地 SDD 039 的持续任务，只处理 C114 的第二个局部，保持现有连接上下文行为。

## Baseline & Scope

- **代码基线**：本地 `Master-2@2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5`。独立 worktree `.claude/worktrees/feature+connections-context` 起始干净；主 checkout 原九条 `docs/features` WIP 不属于本轮，未修改或暂存。
- **所属阶段**：有界、保持行为的内部职责重构，不是产品能力新增。
- **覆盖 Module**：`crates/screenpipe-connect/src/connections/mod.rs` 内的连接上下文渲染及三个独占格式化 helper；涉及的类型别名随渲染归属。不迁多实例加载、存储或 manager。
- **来源与前序规格**：039 固定研究快照、当前 refactoring queue 的 C114、129 已集成客户端局部，以及本轮实际源码和调用方复核，见 [调查](evidence/investigation.md)。129 的日志、manifest 和验收是历史，不回填、不重跑。
- **已确认决定**：沿用逐 Task 实测后立即独立提交；局部通过后本地 `--no-ff`，核对后移除干净已合并 worktree、保留分支、独立登记。以上来自既有任务和工程约定，不把本轮评审建议当成新增授权。
- **待定事项**：本局部无；C114 余下职责及完整运行验收另行复核。
- **非目标**：不改 caller、原 imports、provider、公开类型或 trait、注册表、客户端、SecretStore/旧文件存取、ConnectionManager、其他 helper、测试正文或路径。不改说明文案、认证、权限、PII、数据格式或迁移。不修现存行为差异，不以行数达标为目的，不扩大可见性或增加 Adapter。不查真实活动、录制、凭据或 Keychain，不请求真实服务，不运行 App/native，不重试 043，不分派，不 push、开 PR、发布或安装，不关闭 C114 或 039 整轮。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 集中维护连接说明而不影响使用 (Priority: P1)

维护者需要在一处找到“哪些连接进入上下文、怎样说明本地代理、怎样不暴露凭据”的规则；聊天与任务调用方仍从原入口获取相同内容，无需迁移。

**Why this priority**: 渲染与独占格式化目前被多实例存储 helper 隔开。集中该职责可以减少维护跳转，不改变调用方须掌握的 Interface。
**Independent Test**: 在同一隔离环境，迁移前后精确执行相同 120 项既有测试，核对全名、顺序和逐项结果；另核对完整产品字节、逆变换及片外保护，不能只凭退出码或规格质量宣称通过。

**Acceptance Scenarios**:

1. **Given** 已启用的手工连接、OAuth 实例或 ICS 配置，**When** 调用原渲染入口，**Then** 保持筛选、顺序、分节、说明原文及空上下文行为。
2. **Given** 命名或混合手工/OAuth 实例，**When** 生成连接说明，**Then** 保持实例标题、查询编码和去重规则，不把 webhook 地址、凭据或令牌放入说明。
3. **Given** 完成职责归位，**When** 原聊天、Pipe 和 Trello 测试调用旧入口，**Then** 无需修改调用方；所有原测试保持原位置和全名。
4. **Given** 构建、隔离或验证失败，**When** 评估本片状态，**Then** 如实保留失败；演练恢复原产品，缺失的证据不能由任务勾选或历史测试替代。

### Edge Cases

- 没有可用连接时保持空字符串；禁用、空凭据和不可读取配置的现有处理不改变。
- 手工与 OAuth 共享同名实例时，保留共享标题以及各自说明规则；独立实例不合并。
- 保持 webhook、普通代理、专用本地端点、无代理 OAuth 和 ICS 的各自分支，不将其统一成新规则。
- 保持实例查询的逐字节百分号编码与 ICS feed 名称/数量说明；没有针对这些全部边界的直接运行证明时标记未覆盖，不能借 engine 路由测试外推。
- 两处非连续原文归位时，不删除中间存储 helper 或留下孤立分节标题；必须能够完整还原迁移前产品。
- 缓存、sccache 或隔离不可用即停止，无下载、入口回退或真实服务补测。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 — 职责与兼容入口**：渲染及仅供其使用的类型别名、三个格式化 helper 集中归属；保持旧公开入口、参数、返回及 caller；不得改变任何现有可见性或迁走原测试。
- **FR-002 — 输出与隐私不变**：手工/OAuth/ICS 筛选、排序、混合实例去重、代理/本地端点说明、查询编码、空输出和错误降级规则原文保持；凭据、webhook 目标和令牌继续不进入模型上下文。这里是兼容承诺，不声称本片新增或验证完整系统安全性。
- **FR-003 — 机械且有界**：只允许计划定义的父/子产品改动；两个原文区段完整机械生成、零可见性变化，逆变换逐字节重建基线。其余产品和全部原测试、caller、129 证据不变。
- **FR-004 — 同集实际回归**：迁移前后在同一隔离环境精确运行 120 项既有测试（connect 21、engine 99，包含 Trello 渲染测试）。必须核对实际 binary 名单、所选 ignored 交集为空和逐项结果，拒绝零项、错名、重名、ignored 或失败的伪通过；不宽泛执行 provider 测试。
- **FR-005 — 数据与历史保护**：仅用合成临时数据、内存存储和 localhost mock；真实 HOME/Keychains 与外网隔离，使用既有离线缓存。冻结固定/历史保护集合及哈希；主九条 WIP、所有旧日志和 manifest 不改。失败日志保留，新日志在捕获时去行尾空白，不事后清理。
- **FR-006 — 可追溯交付**：两个串行 Task 各自实测后立即独立 commit；提交检查失败必须短路。局部实施、验收、集成与完整候选状态分开；本地合并后核对已测 tree、双父、精确路径、产品与 WIP，确认干净再非 force 移除源 worktree，保留分支，独立登记且不回填历史证据。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 渲染入口 | `connections::render_context`；聊天和 Pipe 调用；父 8 个渲染测试及 Trello 1 个直接调用测试 | 集中维护同一职责 | caller、原测试路径和 Interface 不变 |
| 输出与隐私 | `mod.rs` 渲染正文、格式化 helper 及既有合成断言 | 原文保持，无新输出 | 不改筛选、顺序、去重、编码或凭据释放规则 |
| 存取依赖 | 渲染调用父私有 `load_all_instances` 和现有 OAuth/ICS helper | 继续复用 | 不先迁存储，不扩大可见性，不新建抽象 |
| 局部验收 | 129 历史 119 项未含 Trello 渲染测试 | 本片新跑 120 项 before/after | 历史通过不替代本片运行；完整路由、provider 与 native 未验收 |

### Migration & Recovery Boundaries

- **保留与迁移**：仅产品源码职责归位，无用户数据、配置、Schema、凭据或 migration 变更。
- **恢复要求**：临时演练无论成功或失败都恢复原父并移除自己创建的临时子文件；正式产品可通过两块完整逆变换核对。提交后的集成以独立合并提交作为评审/回滚单元，不 reset 或改写他人历史。
- **数据保护**：不删除或改写已执行 migration，不移动、清空、覆盖或查询真实用户数据。原九条 WIP 逐路径身份保持。
- **安全边界**：OS 授权、暂停/过滤、PII、调用方认证、低盘完整性、录制关键路径及单 writer 合同不变；本片不启动采集或真实凭据存取。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**：维护者能在同一处找到完整渲染和三个独占格式化规则；旧入口及全部 caller 无需调整，零可见性变化。（FR-001/002）
- **SC-002**：迁移前后相同 120 个全名逐项通过，0 failed、0 ignored；实际名单和输出核对通过，不以零项或历史结果替代。（FR-004）
- **SC-003**：产品逆变换完整还原基线，所有片外固定文件、历史保护文件和主九条 WIP 的内容不变；合成验证不读真实数据。（FR-003/005）
- **SC-004**：两个 Task 各有即时独立提交及对应实测证据；集成后身份核对和 worktree 清理均有记录，完整 C114/039 状态未被局部结果提升。（FR-006）

## Acceptance Evidence

- **证据记录**：`evidence/acceptance.md` 与独占原始运行日志；集成事实在之后的独立 refactoring 登记中记录。
- **对应关系**：FR-001/002、SC-001 → 旧 caller、完整原文、相同回归；FR-003/005、SC-003 → 机械生成、独立字节逆转、范围与哈希；FR-004、SC-002 → 实际 binary 列表/ignored/精确运行；FR-006、SC-004 → Task 提交、后续集成/清理身份。
- **环境要求**：macOS 合成隔离；临时 HOME/TMPDIR/data、内存 SecretStore、禁外网仅 localhost。精确入口与前提见 plan/quickstart；真实 TLS/provider、凭据、活动/录制、App/native、多平台、性能均未运行。
- **完成条件**：实际命令、代码版本、相关 dirty diff、结果和限制入库；失败/blocked/not-run 保留。质量清单和 analyze 不证明运行 passed。

## Assumptions

- 私有子 Module 可使用父的私有加载函数；这一事实由 Rust 名字作用域支持，仍须本片编译与回归证明，无需先拆存储。
- 本片仅改善维护 Locality，不缩小公共 Interface、不声称 Depth 增长、性能提升或阅读耗时下降。
- 当前完整 C114 仍 pending/undecided；存储和生命周期职责另行判断，不以父文件剩余行数要求继续拆。039 固定研究规格不回填为当前实施状态。
