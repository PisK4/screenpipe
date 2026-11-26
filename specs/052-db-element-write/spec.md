# Feature Specification: OCR/AX 元素写入职责归位

**Feature Branch**: `feature/refactor-052-db-element-write`
**Created**: 2026-11-27
**Status**: Implemented (局部)
**Input**: 承接039全仓职责重构，集中目前散在帧写入与数据库根Module的OCR/AX元素写入实现；保持调用方、写入顺序、失败降级与数据合同。

## Baseline & Scope

- **代码基线**：`ee38bf9b9c276eed0a284810be0cef4d41bcaa30`，从当时最新本地Master-2创建独立worktree；开始时clean。主checkout其他会话的九份文档WIP不在本片。
- **所属阶段**：本地全开放版的行为保持结构重构，不增加采集或外发能力。
- **覆盖模块**：C135 `crates/screenpipe-db/src/db/frames.rs`中两个元素写入关联函数，以及`db/mod.rs`中仅供它们使用的两种行类型和两个批量写入helper；目标是同一个私有元素写入Module。既有元素查询不在本片。
- **来源与前序规格**：固定039研究 `14b02b63481333ee5e86ba80f3468052b4eec810:specs/039-large-file-navigation/`；051时间线读取已产品集成并单独登记。本片基于当前源码、完整引用检索和现有测试独立判断，不套用peer计划。
- **已确认决定**：两个元素写入入口和四个专用类型/helper应在一起维护，消除跨父/子文件分散；只改善Locality，不缩公共Interface、不声称Depth或性能改善。保留原有可见性、关联函数路径和调用方所有权。两Task依次冻结合同、原文归位；每Task完成立即本地commit，局部验收后no-ff集成并独立登记。
- **待定事项**：无影响范围或安全策略的关键歧义；如果原文归位不能编译或冻结前发现合同与现实现不一致，先报告并修订未冻结计划，不静默改产品行为。
- **非目标**：不移动帧/视频提交、批量帧写入、rename、晚到OCR、延后spawn与generation检查、writer/事务实现、storage validation、元素查询；不改变050/051读侧、不修改caller/依赖/migration/存储格式、不修行为线索。不关闭完整C135、根Module所属完整候选或039；不改旧runner/manifest/日志。不运行真实录制、媒体解码、服务、凭据、OS授权或App/native；不下载、分派、push、开PR、安装、发布或删除worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 记录仍可用，元素行为保持一致 (Priority: P1)

用户回看或搜索已授权记录时，OCR与AX元素的文字、坐标、层级、顺序和可见性线索应与重构前一致；补充元素解析或写入失败不能把本可保存的主帧变成失败。维护者可以在同一处理解元素转换与批量写入，不再跨根Module追专用helper。

**Why this priority**: 元素既是回看与搜索的数据，也在写入关键链附近；职责整理必须先锁定已有降级和事务行为。
**Independent Test**: 对隔离的合成输入，在迁移前后运行同名16项精确检查，比较元素行、主帧、回滚及临时库重开结果；完整文本核验确保只归位已确定实现。

**Acceptance Scenarios**:

1. **Given** 混合平面OCR与分层OCR、跨批量边界的AX树，**When** 保存元素，**Then** 文字、父子关系、顺序、坐标、置信度及属性与基线一致。
2. **Given** 缺失可选字段、空或损坏负载，**When** 保存主帧并处理补充元素，**Then** 原有空值/降级结果保留，主帧仍可提交，后续有效输入仍可写入。
3. **Given** 后续批次被合成写入错误拒绝，**When** 调用方按原策略提交，**Then** 主帧和早先成功语句的元素前缀保留；不把现有部分成功改成全有或全无。
4. **Given** 调用方回滚或关闭后重开临时数据库，**When** 再读取，**Then** 回滚元素不出现，已提交帧及元素仍保持相同字段与关系。
5. **Given** 已封存或已替换的延后元素输入，**When** 既有generation保护处理它们，**Then** 封存有效输入仍可补写，过期输入不复活。

### Edge Cases

- 平面OCR与page/block/paragraph/line/word混排，重复层级标识、空白文字、未知level以及不可解析数字保留现有处理。
- OCR每80行和AX每70行分块；缺父层级、多个根、深度回退、跨块父子关系不重解释。
- AX空文字转空值；bounds缺失、on_screen真/假/未知、全部可选属性缺失与显式false保持区别。
- 解析失败整份跳过；数据库语句失败停止当前元素写入，先前语句是否保留仍由调用方事务决定。
- 临时SQLite重开及一项临时Hybrid generation回归仅证明相应fixture，不外推真实Hybrid、故障盘、性能或完整隐私链。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 迁移后所有既有元素写入调用方式、参数、返回及失败语义不变，不增加调用方需要了解的新步骤。
- **FR-002**: OCR平面与分层输入生成的角色、文字、父子、深度、顺序、坐标及置信度保持基线，包括空白、重复层级与数字降级规则。
- **FR-003**: AX输入的父子栈、预分配标识、文字/坐标空值、属性及可见性三态保持基线；跨批量边界不改关系。
- **FR-004**: 元素解析或单个批量语句失败仍按现有方式降级；不得使主帧提交失败，不得擅自清除已成功语句或继续执行原本停止的尾部。
- **FR-005**: 元素沿用调用方的同一连接与事务；提交、回滚和重开结果保持，不新增writer、独立事务、任务或资源生命周期。
- **FR-006**: 延后元素调度与generation、帧先提交、用户暂停/过滤、PII释放、OS授权和完整性保护全部保留；不把补充工作加回主帧等待链。
- **FR-007**: 本片只归位两入口及其四个专用实现项；无关生产代码、依赖、迁移、调用方和旧验收材料保持原字节。
- **FR-008**: 以一次冻结的同组16项迁移前后验收、全文与固定文件核验交付；所有失败、blocked及not-run保留，不由局部成功提高完整候选状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 元素写入入口 | `frames.rs`的`insert_ocr_elements`、`insert_accessibility_elements`，writer、multi-frame与storage validation复用 | 两入口和专用行/SQL实现集中维护 | 既有`DatabaseManager`关联路径、`pub(crate)`及参数不变 |
| 元素行形状 | OCR80行/AX70行分块，原有层级/NULL/属性规则；OCR4项及AX跨块测试 | 逐项保持 | 不改SQL、bind顺序、字段或序号算法 |
| 主帧与失败 | 入口吞并解析/元素语句错误；snapshot先提交、另行延后元素；generation检查在writer | 保持原有部分成功和事务所有权 | 不挪动调度，不改generation或writer路径 |
| 读取与数据格式 | `get_frame_elements`/`search_elements`消费同一元素表；visibility回归与临时Hybrid测试 | 保持 | 不改查询、schema、migration、持久化或导入格式 |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动源代码，不迁移用户数据、配置或历史记录；无数据格式升级或回退。
- **恢复要求**：合成坏负载和语句失败后主帧可提交，已成功前缀遵从原事务；显式回滚撤销元素，提交数据关闭重开不变。真实磁盘故障、断电或完整恢复不由这些fixture证明。
- **数据保护**：不得删除或改写已执行migration，不移动、清空或覆盖用户数据。
- **安全边界**：已授权录制不被后台工作阻塞，SQLite保持单writer；OS授权、暂停/过滤、PII释放和磁盘完整性保护均不改，不读取真实用户数据库或Keychains。

### Key Entities

- **主帧**：元素所属的已捕获记录；补充元素失败不否定其已授权持久化。
- **OCR/AX元素**：包含来源、角色、文字、父子/深度/顺序、可选坐标、置信度、属性和可见性线索。
- **元素批次与事务**：批量语句可能部分成功；最终提交/回滚仍由既有调用方决定。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 同名16项独立检查在归位前后各全部通过，零失败、零忽略、零空跑；既有10项与新增6项不跨轮累加（FR-001至FR-006）。
- **SC-002**: 归位后全部覆盖输入的元素字段与关系、主帧保留、回滚及重开结果与基线一致（FR-002至FR-005）。
- **SC-003**: 既有调用方式零修改、可见性零扩大；生产差异只在两个原文件和一个目标私有Module，所有固定材料字节不变（FR-001、FR-006、FR-007）。
- **SC-004**: 证据逐项区分运行通过、未运行与阻塞；只登记局部实施/验收/集成，不把完整候选或039写成已完成（FR-008）。

## Acceptance Evidence

- **证据记录**：本目录`acceptance.md`；冻结manifest与独占原始日志在`evidence/`。
- **对应关系**：FR-002/003由新增混排/字段合同和OCR/AX既有回归承接；FR-004/005由坏负载、语句失败、回滚、重开合同承接；FR-006由generation和visibility既有回归及caller原文固定承接；FR-001/007/008由全文、清单、精确日志与逐Task提交核验承接。精确名称、命令与文件集合在plan固定。
- **环境要求**：stable Rust/Cargo 1.98、offline/locked、既有target/cache、临时HOME/TMPDIR/data、显式env白名单；复用已核SHA的050 Seatbelt生成器，禁止全部网络及真实HOME/Keychains读取。仅内存/临时SQLite和一项临时Hybrid fixture；媒体路径只是字符串。
- **完成条件**：适用检查真实运行并记录版本、命令、退出码和范围；冻结后不改runner/manifest/测试或固定文件。T001 before成功立即独立commit，T002 after成功立即独立commit；集成与总账另核，不push或安装。

## Assumptions

- 全仓Rust引用检索确认四个专用helper/类型只在`frames.rs`与`db/mod.rs`出现；两入口另被writer、storage validation和DB测试复用，故保留关联函数Interface而集中其Implementation。
- 同级私有Module可为`DatabaseManager`实现inherent方法；不为迁移增加trait/wrapper或扩大可见性。实际编译由本片after证据确认，不以假设代替运行。
- 本片不改变用户可见行为，所以不改功能说明和索引；只更新SDD与独立重构总账。性能、实机和完整隐私/权限链保持not-run，043的native blocked不由此解除。
