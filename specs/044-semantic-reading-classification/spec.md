# Feature Specification: 专用阅读面分类职责归属

**Feature Branch**: `feature/semantic-reading-classification`
**Created**: 2026-11-26
**Status**: T001/T002本地合成验收通过；待提交与实际集成回执
**Input**: 接续039整轮行为保持重构；修正semantic catalog与专用阅读解析之间的分类知识反向依赖。

## Baseline & Scope

- **代码基线**：`d8ec4486da76568522231104c291e06afc9d12e1`，创建时最新本地Master-2；独立worktree初始clean，无产品未提交改动。
- **所属阶段**：本地全开放版的有界内部职责重构；不改变产品能力。
- **覆盖模块**：`crates/screenpipe-semantic/src/parsers/{catalog,web_content,mod}.rs`的专用阅读面分类及直接caller合同；对应总控C210/C214，不把六项调查整体视为本切片实施。
- **来源与前序规格**：039固定研究`14b02b63481333ee5e86ba80f3468052b4eec810`；动态总控`docs/refactoring/queue.json`；用户要求完整落地、验收并本地合入主分支。遵守AGENTS.md、docs/sdd.md及constitution，不改写039历史。
- **已确认决定**：行为保持；只收归已存在的四个专用阅读目标分类知识，不扩展目标；逐Task单独本地commit；验收后no-ff合入Master-2。无push、安装、发布或worktree删除授权。
- **待定事项**：无需要改变范围或安全策略的事项。具体内部符号和验证方式由plan确定。
- **非目标**：不拆parser、不改识别/标题/身份/文本提取/时间/预算/错误/fallback/manifest版本、URL规则、公开导出、依赖或配置；不修调查中的行为线索，不接触真实录制/凭据，不开采集/模型/外部业务，不改DB/PII/OS权限。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 专用阅读面的识别与安全降级保持一致 (Priority: P1)

维护者需要从分类定义找到哪些阅读面专用处理，而不必让通用分类依赖具体解析实现。调用者继续得到相同的解析候选、内容与拒绝结果，草稿或不可信来源不会因整理而落入通用family解析。

**Why this priority**: 基线分类定义在具体解析器中，却被catalog的两处family排除及注册入口共同消费；将归属理顺可以减少双向知识，而无需新增抽象。
**Independent Test**: 在相同合成身份和树上对比改动前后候选、manifest与解析结果；同时核对分类消费者都依赖同一个权威归属，不增加公开Interface。

**Acceptance Scenarios**:

1. **Given** 四个已有专用阅读目标，**When** 构造内置registry并路由各平台合成身份，**Then** 仍各自只命中原专用parser，全部既有目标和候选顺序保持。
2. **Given** 缺少结构标记、草稿或不可信来源，**When** 尝试解析，**Then** 保持原NotHandled/无匹配，不新增family fallback，不将草稿当已发布内容。
3. **Given** 相同合法合成树，**When** 完成整理后解析，**Then** 输出字段、身份、截断和错误/预算规则不变，所有既有公开caller无需迁移。

### Edge Cases

- 四目标集合遗漏、重复或顺序改变必须被发现；不凭registry最终排序推断注册顺序没变。
- URL看似含可信域但实际origin/path不匹配时不放宽；原metadata去query/fragment行为不变。
- 专用parser返回NotHandled时不增加family处理；对其它既有目标不减少候选。
- 静态结构检查与合成测试不能冒充真实OS采集、隐私链或全仓验收。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**：专用阅读目标分类只由catalog拥有，注册与family排除共同消费；catalog不再反向读取具体web内容解析Implementation，不增加wrapper或第二份名单。
- **FR-002**：已有四目标的值与顺序、60目标catalog、27个parser的身份/manifest及注册顺序保持不变；无公开Interface/依赖/配置变化。
- **FR-003**：专用阅读面不进入family候选；其它目标路由、NotHandled/Empty/Handled和失败继续/generic保留规则保持。
- **FR-004**：所有提取、identity、time、URL、预算及草稿/隐私保护Implementation保持；不改capture、worker、DB或PII处理。
- **FR-005**：改动前characterization与改动后目标回归、结构逐块核对均有实际版本/命令/输出；未通过必需项不得勾完成或合入。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 分类归属 | web_content.rs:13持有IDS；catalog.rs:740,753排除，mod.rs:26注册；web_content.rs:26反向读catalog profile | 分类知识归catalog，消费方向单一 | 四值及顺序保持，无重复名单 |
| 路由 | builtin_catalog测试保护60目标/27parser，web_content测试保护专用面无family fallback | 原样保留 | manifest及注册顺序不变 |
| 解析结果 | SemanticParser经validation后交registry；错误继续下一候选 | 原样保留 | 无parser主体变化 |

### Migration & Recovery Boundaries

- **保留与迁移**：无数据、配置、schema或公开导入迁移；只有内部分类知识归属变化。
- **恢复要求**：失败保持切片未完成，不通过放宽断言或修改运行保护换绿；无不可逆数据动作。
- **数据保护**：不修改既有migration或用户文件，不读真实数据。
- **安全边界**：OS权限、用户暂停/过滤、PII释放、单writer及已授权录制不阻塞合同完全保持；本片不运行真实捕获。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**：四目标、60目标及27parser既有路由合同100%保持；合法fixture输出与拒绝fixture结果不变。（FR-002/003/004）
- **SC-002**：分类知识只有一个owner，具体解析Implementation不再被catalog引用；没有新增公开调用条件或转发层。（FR-001）
- **SC-003**：本片所有必需检查有可重放实际证据且通过，逐Task提交、分支与集成状态可核验；不以本片通过关闭其它候选。（FR-005）

## Acceptance Evidence

- **证据记录**：本目录acceptance.md及evidence/。
- **对应关系**：FR-001/SC-002→依赖方向/唯一名单；FR-002/003/SC-001→注册/路由characterization与原回归；FR-004→产品逐块等价及fixture回归；FR-005/SC-003→Task提交/范围/实际输出复核。
- **环境要求**：离线、禁外网沙箱、仓库合成fixture；不运行真实App/OS采集。精确命令、被测HEAD与工作区差异在plan/acceptance记录。
- **完成条件**：全部必需项实际通过；failed/blocked/not-run保留，任务勾选不替代证据。

## Assumptions

- 当前静态四目标集合与既有parser行为是兼容权威，不推导未来新增目标。
- 039整轮授权允许该行为保持小切片，但不扩展到行为修复或外部动作。
- 不涉及持久化实体变更，故无新增data-model；完整隐私安全评估和真实平台验证不是本片变更面。
