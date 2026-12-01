# Feature Specification: 去掉 LOCAL_EDITION 构建分流

**Feature Branch**: `feature/remove-local-edition`
**Created**: 2026-12-01
**Status**: Draft
**Input**: User description: "去掉 LOCAL_EDITION 构建分流，收敛为单一产品形态。范围：删除 SCREENPIPE_LOCAL_EDITION / NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION / cfg(screenpipe_local_edition) / crate::local_edition 的全部产品分支与默认值分叉，统一为：新装 uiLocale=system、uiLocalizationEnabled=true、analyticsEnabled=false；已有用户已保存的语言、本地化开关、遥测、隐私、暂停/过滤等设置保持不变。保留 SCREENPIPE_I18N_MODE 的 off/cached/generate 三态（与 edition 正交，不删除）；本地安装与 E2E 构建仍须保证离线翻译快照完整。非目标：全局改名、E2E 文件名改名、identifier/scheme/包名/数据根/keychain 变更、用户数据迁移、OAuth/feed 供给自主化、账号/付费/hosted 入口、重做 MIT 修复、N1/136。审阅补充：遥测已退役，`analyticsEnabled` / `analyticsId` 从代码中整体移除，不保留默认关闭的空选项。"

## Baseline & Scope

- **代码基线**：`15687042cac103807721a52546581aa06b491ec3`（Master-2，提交 `merge(spec): 同步 136 规格实施与集成状态`）。本规格在独立 worktree `screenpipe-worktrees/feature/remove-local-edition` 编写，分支 `feature/remove-local-edition`；该 worktree 起始时无未提交改动。主 checkout 中未提交的 `docs/rebrand/2026-11-29/assessment.md` 是调查记录，不属于本切片，不随本切片提交。
- **所属阶段**：取消产品登录与商业分级后的本地全开放版收敛；本切片只处理「构建/运行不再区分本地个人版与通用版」，并清掉已退役遥测留下的设置项。
- **覆盖模块**：
  - `apps/screenpipe-app-tauri`：Next.js 前端默认值、设置校验与本地化 provider、Tauri Rust 设置存储与本地化状态、构建脚本与前端缓存、安装脚本、E2E 夹具与规格、mock 模式说明。
  - 仓库根：`AGENTS.md`、`README.md`、`apps/screenpipe-app-tauri/README.md`、现行构建文档中仍以 edition 分叉的命令与叙述。
  - `crates/screenpipe-core`：仅清理以 edition 命名的测试叙述，不改变运行时行为。
- **来源与前序规格**：
  - 用户交接单 `screenpipe-local-edition-handoff-2026-12-01.md`（A 包：去掉 LOCAL_EDITION 分流）与主 checkout 的调查记录 `docs/rebrand/2026-11-29/assessment.md` A 节。
  - 商业账号与遥测退役的既有实施（当前代码已无账号、付费、hosted 默认入口与遥测消费者）。
  - 本规格不重开 N1/136，也不把评估建议当作实施授权。
- **已确认决定**：
  - 最终只保留一个开源社区产品形态，不再有 Local Edition 与通用版的构建分叉；本切片不决定新名称。
  - 已有用户已保存的语言、本地化开关、Provider、隐私、暂停/过滤等设置必须保留，不能重置 store，不能生成空 DB 或空 store。
  - `SCREENPIPE_I18N_MODE` 的 `off` / `cached` / `generate` 是与 edition 正交的独立轴，本切片不删除、不改语义。
  - 本地安装与 E2E 构建必须继续获得完整离线翻译快照，不能因为删除 edition 而静默退化为空快照或在线翻译。
  - 审阅确认：新装 `uiLocale=system`、本地化启用；遥测功能已退役，`analyticsEnabled` / `analyticsId` 不保留为默认关闭的设置项，而是从设置类型、默认值、校验与 UI 相关逻辑中整体移除，不留空选项。
  - 历史记录（`docs/retirement-audit-*`、`docs/refactoring/*`、`docs/fork-audit/*`、`docs/superpowers/*`、`specs/*` 既有内容、发布说明中的历史叙述）不重写。
- **待定事项**：无。
- **非目标**：
  - 全局产品改名、新名称、品牌文案统一替换。
  - 更换 identifier、URL scheme、包名、数据根、keychain 身份，或搬迁/迁移用户数据。
  - E2E 文件名改名（`e2e/local-edition.e2e.ts`、`e2e/specs/first-run-local-edition.spec.ts`）。
  - 退出其余商业消费者、OAuth/feed/供给自主化、账号/付费/hosted 入口、重做已完成的 MIT 修复。
  - 新做「跟随系统语言」的解析算法、改变 `SCREENPIPE_I18N_MODE` 三态语义、在线翻译。
  - 删除旧 store 中残留的遥测键；兼容读取由现有宽读机制承担，本切片只移除产品设置项。
  - 处理 N1/136。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 新装用户拿到单一产品形态 (Priority: P1)

第一次安装应用的用户不再面对「本地个人版」与「通用版」两种构建或两套默认值；无论安装包来自本机构建还是发布渠道，应用都以同一套语言与本地化默认值启动，离线翻译资源完整，设置中也不出现已退役的遥测选项。

**Why this priority**: 这是本切片的直接目标；只要新装路径仍因 edition 变量产生两套行为，分叉就没有真正删除。

**Independent Test**: 在全新隔离配置目录、未设置任何 edition 环境变量的条件下启动应用，检查产品入口、语言、本地化默认值、离线语言资源以及设置项清单；再用旧 edition 变量重复启动，行为应完全一致。

**Acceptance Scenarios**:

1. **Given** 全新隔离配置且未设置 `SCREENPIPE_LOCAL_EDITION`，**When** 首次启动，**Then** 只出现一个产品形态，`uiLocale` 为 `system`，本地化启用，界面语言按系统语言解析且离线可用，设置中不存在遥测开关或 `analyticsEnabled` 字段。
2. **Given** 同一全新配置，**When** 显式设置 `SCREENPIPE_LOCAL_EDITION=1` 或 `0` 后启动，**Then** 产品形态、默认值和功能入口与未设置时完全一致，环境变量不再改变行为。
3. **Given** 使用本机构建安装流程或 E2E 构建，**When** 未在命令中额外指定翻译模式，**Then** 构建结果仍包含完整离线翻译快照，界面不会退化为只能显示英文或依赖在线翻译。

### User Story 2 - 已有用户的设置不被重置 (Priority: P1)

已安装用户升级到单一产品形态后，原先保存的界面语言、本地化开关、AI Provider、隐私、暂停与过滤等设置原样保留；升级不创建空数据库、不生成空 store、不要求重新登录或重新配置。旧 store 里残留的遥测键不会阻止加载，也不会被重新解释为其他功能。

**Why this priority**: 删除构建分叉不能以重置用户配置为代价；这是硬边界，失败会直接破坏现有用户的数据与信任。

**Independent Test**: 用包含显式语言、本地化、Provider、隐私与暂停/过滤值的旧设置 store 启动新构建，逐项比对升级前后的设置与数据目录；再启动一次确认没有新增空 DB 或空 store。

**Acceptance Scenarios**:

1. **Given** 旧 store 中 `ui_locale` 为 `en`、`ui_localization_enabled` 为 `false` 且 Provider、隐私等字段有显式值，**When** 启动新构建，**Then** 这些值保持不变，界面继续使用英文且语言选择器的可见性与升级前一致。
2. **Given** 旧 store 缺少 `ui_localization_enabled` 字段，**When** 启动新构建，**Then** 字段按新默认回落到启用（本规格已声明的预期变化），其余已保存字段不受影响。
3. **Given** 升级前的数据目录与设置文件，**When** 启动新构建并正常退出，**Then** 不出现新的空数据库、空设置 store 或数据迁移失败提示；旧 `analyticsEnabled` / `analyticsId` 键被忽略并保留为未知数据，不触发上传或新设置项。

### User Story 3 - 构建与验收入口不再按 edition 分叉 (Priority: P2)

维护者执行前端测试、原生测试、E2E、本机构建或发布构建时，不再需要为「本地个人版」设置额外变量；命令、测试夹具与缓存键只保留一个产品形态，同时翻译模式仍可独立选择。

**Why this priority**: 只要构建入口和测试仍要求 edition 变量，分叉会在日常流程中存活，并在后续改动中重新长出来。

**Independent Test**: 按现行文档执行前端测试、目标原生测试、E2E 构建和本机构建检查，确认命令中不含 edition 变量、缓存不因 edition 变化产生不同产物、翻译模式仍可独立切换。

**Acceptance Scenarios**:

1. **Given** 现行开发文档与 `AGENTS.md`，**When** 执行其中列出的测试、E2E 构建和本机构建命令，**Then** 命令不含 edition 变量，且行为与删除前设置 edition 时一致。
2. **Given** 前端构建缓存，**When** 仅切换 `SCREENPIPE_I18N_MODE`，**Then** 缓存键仍按翻译模式变化；**When** 设置或取消旧 edition 变量，**Then** 缓存键与产物不再变化。
3. **Given** 原生测试，**When** 运行原先被 edition 条件包住的设置与本地化测试，**Then** 这些测试在普通构建下也会执行并通过。

### Edge Cases

- **旧 store 缺字段**：Rust 反序列化通过 serde 默认值补齐，前端读取裸 store 与处理设置变更通知时也必须对缺失的 `uiLocale` / `uiLocalizationEnabled` 分别补为 `system` / `true`，不能只修改初始 state。只补缺失值，不覆盖显式语言与 `false`，不改变其他设置的缺省语义。缺本地化开关的老用户会从「关闭」变为「启用」，这是已声明的预期变化，必须在变更说明中明确。
- **旧环境变量残留**：用户 shell、旧安装脚本或 CI 中仍存在 `SCREENPIPE_LOCAL_EDITION` / `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION` 时，应用与构建应忽略它们，而不是报错或回到旧分支。
- **旧 store 遥测键**：`analyticsEnabled` / `analyticsId` 已退役；Rust 宽读把未知顶层键留在 `extra`，回写不丢数据；前端不再读取、不再展示、不再校验。不得因残留键启用上传或恢复空选项。
- **翻译模式显式设为 `off`**：开发者仍可为纯英文开发构建选择 `off`；但本机构建安装与 E2E 构建不得在未声明的情况下落入空快照。
- **浏览器 mock 模式**：删除 edition 后，mock 默认本地化启用；用于验证「关闭本地化」的路径必须通过显式设置夹具完成，不能依赖 edition 或残留 query 参数。
- **历史资产命名**：E2E 文件名仍含 `local-edition`，但文件内叙述不得再声称验证双版本；覆盖说明只更新描述，不改文件名键。
- **发布构建**：发布工作流原本就不设 edition、只固定翻译模式；删除 edition 后发布链行为应保持不变。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 构建与运行路径不得再读取 edition 环境变量、编译 cfg 或 edition 模块来决定产品形态；所有产品行为只保留一条执行分支。禁止用「所有地方固定传 1」或等价常量替代删除。允许仅为清除或排除退役输入、以及负向回归断言保留旧变量名，但不得据其取值分叉；静态扫描允许项按 `plan.md` 的逐项清单核对。
- **FR-002**: 全新安装的默认设置必须统一为：界面语言 `system`、本地化启用；不得依赖 edition 才能得到该组合。
- **FR-003**: 已有设置 store 中的显式值必须优先于新默认；升级不得重置语言、本地化开关、Provider、隐私、暂停/过滤等任何仍存在的已保存字段。
- **FR-004**: 首次启动的语言解析必须沿用现有系统语言解析与随包语言资源，离线可用；不得引入在线翻译运行时依赖或新的语言解析算法。
- **FR-005**: 本地化是否启用只能由用户已保存的偏好决定，不得再由构建期开关强制覆盖。
- **FR-006**: `SCREENPIPE_I18N_MODE` 的 `off` / `cached` / `generate` 三态必须保留且语义不变；删除 edition 不得删除、改名或复用该轴。
- **FR-007**: 本机构建安装入口必须继续强制使用完整离线翻译快照；E2E 构建入口必须在调用方未显式选择翻译模式时采用 `cached`，或在无法保证快照时明确失败，不得静默退化为空快照。
- **FR-008**: 当前开发文档、根 README、应用 README、`AGENTS.md` 与现行构建说明中，凡以 edition 分叉的命令、默认值和叙述必须改为单一形态；历史记录与既有规格不重写。
- **FR-009**: 升级不得创建空数据库、空设置 store，不得迁移或删除用户数据；旧 edition 环境变量残留不得触发任何初始化分支。
- **FR-010**: 本地 API 认证、OS 权限、PII 保护、SQLite 单 writer、磁盘完整性保护必须保持不变；不得因删除 edition 重新引入账号、付费、hosted 默认入口或遥测上传。
- **FR-011**: 原先按 edition 参数化或条件编译的测试必须收敛为单一产品路径的断言；原先被 edition 条件包住但行为已无条件生效的测试应保留并去掉条件，不得删除测试覆盖。
- **FR-012**: E2E 资产的内部叙述与覆盖说明必须与单一产品形态一致；本切片不改文件名，文件名清理留给后续全局重命名包。
- **FR-013**: 前端构建缓存键不得再包含 `SCREENPIPE_LOCAL_EDITION` 或 `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION` 输入，包括动态收集的 `NEXT_PUBLIC_*` 键；翻译模式仍必须影响缓存键与产物，其他有效 public 输入仍参与缓存，避免不同翻译快照或配置共用错误缓存。
- **FR-014**: 设置默认值必须保持一致：前端初始 state、旧 store 加载后的缺省填充、设置变更通知、Rust 设置默认值与旧 store 反序列化回落不得互相矛盾（仅语言与本地化两项）。缺失时补 `system` / `true`，显式语言与 `false` 必须保留；不得借此合并全部默认值而改变其他字段语义。
- **FR-015**: 已退役遥测的设置项必须从代码中移除：`analyticsEnabled` / `analyticsId` 不再出现在前端设置类型、默认值、校验 schema 或任何 UI 中；Rust 宽读保留旧键作为未知数据即可，不新增类型字段，不引入替代选项。
- **FR-016**: 旧 store 含 `analyticsEnabled` / `analyticsId` 时必须正常加载，不得报错、不得清空其他设置、不得因残留值改变任何行为。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 产品形态开关 | 前端 `lib/local-edition.ts` 从 `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION` 派生；Next 配置从 `SCREENPIPE_LOCAL_EDITION` 注入；Rust `local_edition::ENABLED` 由 `cfg(screenpipe_local_edition)` 决定 | 删除常量、模块、cfg、注入与按旧输入取值分叉的行为 | 旧环境变量残留不改变行为；仅允许清理/排除输入与负向测试保留变量名，无替代常量 |
| 新装默认设置 | 前端默认值随 edition 在 `zh-CN`/`system` 与本地化开/关之间分叉；Rust `SettingsStore::default()` 同样分叉 | 统一为 `system` / 本地化启用 | 与 FR-002、FR-014 一致 |
| 遥测设置项 | 前端设置默认值与校验 schema 仍含 `analyticsEnabled` / `analyticsId`，但已无遥测消费者，也无 UI 开关 | 从设置类型、默认值、校验与相关逻辑中移除 | 旧 store 键由 Rust 宽读保留为未知数据；不新增替代选项 |
| 已有设置兼容 | `SettingsStore` 使用 serde 默认值填充缺失字段，未知顶层键保留在 `extra` | 显式保存值原样保留；缺字段按新默认；旧遥测键不阻断加载 | 不重置 store；预期变化显式记录 |
| 本地化启用条件 | Rust `localization::refresh` 使用 `ENABLED || 用户偏好`；前端 provider 使用 `LOCAL_EDITION || 用户偏好` | 只使用用户偏好 | 旧用户显式关闭时保持关闭 |
| 翻译快照构建 | edition 构建在 `build.rs` 中断言必须使用 `cached`；本机安装脚本硬编码 edition + cached | 删除 edition 断言与变量；安装脚本继续强制 cached；E2E 构建默认 cached | `SCREENPIPE_I18N_MODE` 三态不变；发布链不变 |
| 前端构建缓存 | 缓存输入包含 edition 环境变量 | 缓存输入删除 edition，保留翻译模式 | 翻译模式变化仍产生不同缓存键 |
| 测试夹具与规格 | 多个前端测试 mock edition 并参数化 true/false；E2E 夹具设置 edition + cached | 收敛为单一路径；E2E 夹具不再设 edition，保留 cached | 断言英文文案的规格继续显式固定 locale |
| 现行文档与命令 | 根 README、应用 README、`AGENTS.md`、构建文档含 edition 命令与「中文本地个人版」叙述 | 改为单一产品形态；删除 edition 变量 | 历史记录、既有规格、发布说明历史段落不改 |
| 发布工作流 | 不设置 edition，固定 `cached` 翻译模式 | 保持不变 | 不在本切片修改发布逻辑 |
| 原生测试 | 本地个人版 Pipe 数量测试被 `cfg(screenpipe_local_edition)` 包住；本地化测试按 `ENABLED` 断言 | 去掉条件并保留测试；断言固定新默认 | 行为已无条件生效，不降低覆盖 |

### Migration & Recovery Boundaries

- **保留与迁移**：不执行数据 migration，不改变数据格式与目录。Rust 读取使用 serde 默认值，前端读取与变更通知只为缺失的两项本地化字段补默认；显式保存的语言、本地化、Provider、隐私、暂停/过滤值全部保留。无数据库 schema 变更。已退役的 `analyticsEnabled` / `analyticsId` 不再是产品设置项，但作为未知键由 Rust 宽读原样保留，回写不丢数据。
- **恢复要求**：本切片不执行不可逆 migration，但正常保存设置可能将原本缺失的本地化字段物化为 `system` / `true`。代码回退不自动改写设置，也不保证恢复缺字段状态；若这些字段已落盘，旧代码会按显式值读取。验收须分别记录“仅读取、未落盘”和“正常保存后”的回退结果。若需恢复升级前的精确设置状态，只能在用户另行授权后使用升级前 store 副本，并说明这会覆盖副本之后的设置修改；本切片不自动执行恢复。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据；升级不得生成空 DB 或空 store。
- **安全边界**：本地 API 认证、OS 权限、PII 保护、SQLite 单 writer、磁盘完整性保护保持不变；不新增账号、付费、hosted、遥测上传或在线服务依赖。

### Key Entities

- **SettingsStore**：持久化用户设置；本切片涉及 `ui_locale`、`ui_localization_enabled` 的默认值与缺省回落，其他字段只验证不被重置；旧遥测键留在未知数据区。
- **LocaleState**：本地化运行时状态；本切片涉及启用条件从「构建开关或用户偏好」收敛为「仅用户偏好」，解析与可用语言集合不变。
- **构建输入**：翻译模式与前端缓存输入；本切片删除 edition 输入，保留 `SCREENPIPE_I18N_MODE` 三态。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 全新隔离配置下，未设置任何 edition 变量启动，产品只呈现一个形态；界面语言与本地化两项默认值与 FR-002 完全一致，设置中不存在遥测选项或 `analyticsEnabled` 字段；显式设置旧 edition 变量前后，可观察行为无差异（对应 US1、FR-001、FR-002、FR-009、FR-015）。
- **SC-002**: 使用含显式语言、本地化、Provider、隐私、暂停/过滤值的旧 store 升级，逐项比对全部保持；旧遥测键不阻断加载；数据目录中不新增空 DB 或空 store（对应 US2、FR-003、FR-009、FR-016）。
- **SC-003**: 本机构建安装与 E2E 构建在未额外指定翻译模式时仍产出完整离线快照；`SCREENPIPE_I18N_MODE=off/cached/generate` 仍分别可用，前端缓存键随翻译模式变化而不随旧 edition 变量变化（对应 US1、US3、FR-006、FR-007、FR-013）。
- **SC-004**: 前端测试、目标原生测试与构建缓存测试通过；原先被 edition 条件包住的测试在普通构建下执行并通过；仓库现行文档与命令中不再出现 edition 分叉（对应 US3、FR-008、FR-011、FR-012）。
- **SC-005**: 采集、搜索、时间线、内置 AI 与自选 Provider 的既有回归检查不退化；本地 API 认证、OS 权限、PII、单 writer、磁盘完整性检查保持通过（对应 FR-010）。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：
  - 验收矩阵 ①（全新隔离配置）→ SC-001、SC-003；检查单一形态、默认值、离线资源、旧变量无效、无遥测选项。
  - 验收矩阵 ②（已有用户配置夹具）→ SC-002；检查设置保持、无空 DB/空 store、旧变量不改变形态、旧遥测键不阻断加载。
  - 验收矩阵 ③（共同回归）→ SC-004、SC-005；检查采集/搜索/时间线/内置 AI/自选 Provider 与测试、构建、现行命令。
- **环境要求**：前端用 Browser Mock 只证明 React 行为；原生设置与本地化行为必须用受管 Tauri 测试或隔离安装实例证明；E2E 与安装构建须用隔离数据根，合成历史不能当作生产环境证明。
- **完成条件**：适用检查通过并记录版本、精确命令、退出状态与证据位置；failed、blocked、not-run 必须保留，不能由任务勾选或 Converged 替代。

## Assumptions

- 审阅已确认新装默认值为 `uiLocale=system`、本地化启用；原拟议的「遥测默认关闭」被审阅改为「整体移除已退役遥测设置项」。
- `analyticsEnabled` / `analyticsId` 当前没有遥测消费者，移除设置项不启用任何上传；旧 store 中的同名键由 Rust 宽读保留为未知数据，不回写类型字段。
- 本地化 provider 使用本地 loader、`runtimeUrl: null`，语言资源随包提供；本切片不新增在线翻译依赖。
- `SettingsStore` 的 serde 默认值仅保证 Rust 读取回落；前端裸 store 的加载与变更通知仍须补齐缺失的两项本地化字段，无需数据 migration。缺字段老用户从关闭变为启用是已声明的预期变化，正常保存可能将新默认写入 store。
- 发布工作流已固定 `cached` 且不设 edition，本切片不改发布逻辑；本机构建安装脚本继续强制 `cached`。
- E2E 文件名改名会牵连覆盖矩阵与历史引用，收益低于风险，因此留给后续全局重命名包；本切片只修正文件内叙述。
- 历史文档与既有规格是证据而非现状说明，不在本切片重写；现行文档必须与代码一致。
- 构建队列或 sccache 不可用时，原生构建与原生测试记为 blocked，不回退裸 Cargo/Tauri。
