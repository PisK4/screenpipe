# Feature Specification: 连接存储职责归位（C114 第三个局部）

**Feature Branch**: `feature/refactor-131-connections-store`
**Created**: 2026-11-28
**Status**: Implemented locally; pending Master-2 integration and independent ledger registration
**Input**: 接续 SDD 039 的实际代码重构；仅集中连接存储与实例 key 规则，保持调用方、持久化、恢复与隐私合同。

## Baseline & Scope

- **代码基线**：`4492fda0e5843d35d3439d11a218af69a917d572`，从本地 `Master-2` 创建的独立 worktree；父 `crates/screenpipe-connect/src/connections/mod.rs` 为 1415 行 / 49813 字节，blob `bf11d5efcebffe4c49a963f279ccbb9cbfffb930`，SHA-256 `74e6f07b3b2c1050f166e77e75700c599b0ae63dc337bbf05c83bb8889bec13e`。主 checkout 原九条 `docs/features` WIP 不属于本片，不读取其为已提交事实、不修改或暂存。
- **所属阶段**：本地全开放版的内部职责重构，不改变产品功能。
- **覆盖模块**：仅上述父文件与新增私有 `connections/store.rs`。三原文块为 381–456（76 行）、488–529（42 行）、830–901（72 行），共 190 行，保持顺序。父新增 6 行接线后为 1231 行；子标准 header 4 行、父级导入 2 行、190 行正文减 1 个尾空行，共 195 行。只有五个原私有函数增加最小 `pub(super)`；其余原文保持，可逆恢复完整基线。
- **来源与前序规格**：用户要求落地 SDD 039 及持续“继续”；129/130 已集成的局部、`docs/refactoring/evidence/c114-remaining-review.md` 是历史证据和本片职责依据，不是新的真人批准。此次在既有实施目标内推进已核实的最小切片。
- **已确认决定**：集中凭据归一、legacy 文件与 SecretStore 组合读写删除、实例 key 和实例合并；保持原公开路径与所有调用方。收益是维护 Locality，不声称公共 Interface 缩小、Depth 增长或新增 Adapter。
- **待定事项**：无需求澄清项；父级导入与 `context.rs:24` 的名字解析由本片演练实际编译验证，失败则停止，不预先声称可达。
- **非目标**：不迁移 `is_connection_configured`、`ConnectionManager`、tombstone、registry、trait、共享类型/通用 helper 或任何测试；不改 caller、129 client、130 context、格式、排序、错误或恢复策略；不补 C114-B1 测试矩阵，不新建依赖、wrapper、trait、配置或能力。不读真实活动/录制/凭据，不请求真实服务，不运行 App/native，不 push/PR/发布/安装，不重试 043，不关闭 C114 或 039。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有连接读写和实例调用不受职责迁移影响 (Priority: P1)

连接调用方继续沿用原入口与数据格式读取、保存、删除和列出连接。维护者能在一处查看存储组合规则，不必改变管理器、上下文渲染或调用方。

**Why this priority**: 持久化与凭据释放路径必须先保持兼容，不能用文件变短代替正确性。
**Independent Test**: 演练、before、after 运行同 120 个冻结全名并核对逐项结果；独立从实际父子文件撤回限定变换，逐字节恢复 1415 行 / 49813 字节基线；所有片外文件不变。

**Acceptance Scenarios**:

1. **Given** 既有默认或命名连接，**When** 原调用方读写、列举或渲染，**Then** 旧公开路径、现有字段、实例去重与排序及不释放凭据的合同不变。
2. **Given** SecretStore 缺失、返回空值或读取失败，**When** 读取凭据，**Then** 保留旧文件回落；保存失败不新增文件回退，删除失败的提前返回顺序不变。
3. **Given** 迁移后的实际文件，**When** 撤接线、子前缀和五处内部可见性，**Then** 完整恢复固定 Git 基线且所有原测试和 caller 未变。

### Edge Cases

- `load_store` 读失败或解析失败返回空 map；`save_store` 保留现有非原子写入，不借重构修复或加强保证。
- 有 SecretStore 时，读取仅在成功且有值时优先返回；保存失败直接传播，不回退旧文件；删除失败提前返回，成功后才清理旧文件，非两处原子事务。
- 实例无名字、名字中有冒号、双存储同名实例：保留首冒号拆分、SecretStore 优先、按可选名字去重与最终排序。
- 凭据归一仍仅移除已声明字段中 trim 后为空的字符串，不新增 required 校验；未知字段及其他值的处理不变。
- 现有 18 项父测试不完整覆盖双存储优先级、损坏文件恢复及双删矩阵；本片通过原文与逆变换核对保持实现，不把此证据说成上述矩阵已运行。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 只集中三块存储/实例规则，保持原顺序与正文；仅允许五处最小内部可见性、限定接线与子前缀/尾空行变化，完整可逆。
- **FR-002**: 保留所有旧公开入口与调用方可观察行为，管理器和上下文继续获取原内部能力，不扩大外部公开面。
- **FR-003**: 保持旧文件与 SecretStore 的读取优先级、保存错误传播、删除顺序、实例编码/合并/排序、归一与恢复语义；不改变凭据释放或数据保护。
- **FR-004**: 本片独立冻结验证合同，演练、before、after 使用相同 120 个全名，拒绝零项、错名、重复、ignored、失败及错误列表，不扩大执行范围。
- **FR-005**: 验证仅用隔离合成 fixture、既有缓存与禁外网环境；固定/历史保护内容、主九条 WIP 和历史证据不变；前提不可用即停止并记录 blocked。
- **FR-006**: 两个严格串行 Task 各自实测通过立即独立提交；产品仅由冻结 manifest 机械生成。合并后核验再移除已合并干净 worktree、保留分支，独立登记而不提升完整候选状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公开入口 | `SavedConnection`、`load_store`、`save_store`、`load_connection`、`parse_connection_key` 位于父 Module；engine `external_memory_sync` 使用前两项中的读取与类型 | 父级复导出保持路径 | 所有 caller 不动；其余公开名字不变 |
| 内部消费者 | manager 使用归一、保存、删除、key 和多实例加载；context 从父级获取加载器 | 仅五个原私有函数最小 `pub(super)`，`store_path` 私有 | 实编译核对父/兄弟 Module 解析，不预设已通过 |
| 存储与恢复 | 现有三块实现及 C114 静态报告 | 原文迁移，不修复存储策略 | 不改文件格式、键、失败/回退/删除/恢复顺序 |
| 配置就绪与生命周期 | `is_connection_configured` 组合 registry/OAuth；manager 处理 tombstone 与 memory 清理恢复 | 留父级原位 | 不迁移跨职责协调 |
| 回归范围 | 130 connect 21 + engine 99；父 18 跨职责覆盖 | 全名、顺序、逐项结果相同 | Bee 两项仅离线 CA，不代表 pairing 协议或真实 TLS |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动源码；不执行用户数据迁移，不访问真实文件或 SecretStore，不改变 schema、依赖或磁盘写入策略。
- **恢复要求**：演练无论成功失败均 finally 恢复原父并移除本轮临时子；正式逆变换必须以实际 `read_bytes()` 为输入，不以 manifest 目标全文代替独立检查。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据。
- **安全边界**：不改变 OS 授权、暂停/过滤、PII、认证、完整性保护、SQLite 单 writer 或已授权录制关键路径；禁外网、真实 HOME/Keychains 保护，隔离失效不回退。

### Key Entities *(include if feature involves data)*

- `SavedConnection`：原 `enabled` 与 credentials map 不变。
- 连接 key：默认 id 或 `id:instance`，首冒号分割。
- SecretStore / legacy 文件：既有两种存储来源，不新增 Adapter 或事务保证。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 迁移后三块规则在一处可定位；原公开入口和所有调用方零修改，其他生产职责与全部测试保持原文（FR-001/002）。
- **SC-002**: 独立实际字节逆变换完整恢复 1415 行 / 49813 字节固定基线，且只有限定的两产品路径改变（FR-001/003）。
- **SC-003**: 演练、before、after 每次均精确 120 项逐名通过，0 failed / 0 ignored；名单、顺序及列表核验一致，片外内容和历史证据不变（FR-004/005）。
- **SC-004**: 两个 Task 各自形成已验证的独立提交；局部集成和清理可核验，未运行/阻塞项与完整候选状态明确保留（FR-006）。

## Acceptance Evidence

- **证据记录**：本目录 `evidence/acceptance.md`；精确命令在 `plan.md` 与 `quickstart.md`，独立 runner、manifest、rehearsal/before/after 日志留在本目录。
- **对应关系**：FR-001/002/003、SC-001/002 → 全文变换、独立实际 bytes 逆转、片外哈希与实编译；FR-004/005、SC-003 → 列表/ignored 交集/逐项运行、隔离与保护核验；FR-006、SC-004 → Task 提交与后续独立集成登记。
- **环境要求**：macOS arm64、既有 stable rustc 1.98/ORT/target/sccache、offline/locked；仅 localhost 合成 mock、临时 HOME/TMPDIR/data，不读真实数据。精确设置在 plan 固定，不可用即 blocked。
- **完成条件**：适用检查通过并记录版本、命令和结果；failed、blocked、not-run 必须保留，不能由任务勾选或 Converged 替代；原 120 项与字节等价不等于完整存储矩阵或 C114 全验收。

## Assumptions

- 存储规则具有独立维护价值；不新增抽象层，删除它只会将同一规则散回管理器及调用方。
- 本片只证明限定结构保持与既有回归面；真实 provider/凭据/Keychain、App/native、多平台、性能和新增故障矩阵均不在运行范围。
- 不修改 129/130 runner、manifest 或日志；新片需重算固定/保护集合，不能重绑历史合同或在主分支重跑历史 runner。
