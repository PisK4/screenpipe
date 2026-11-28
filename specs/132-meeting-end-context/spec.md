# Feature Specification: 会议结束上下文职责归位

**Feature Branch**: `feature/refactor-132-meeting-end-context`
**Created**: 2026-11-28
**Status**: Implemented — 本地限定验收通过，仅 C137 局部切片
**Input**: 继续落地 SDD 039；以行为保持的有界切片集中会议结束时的文本、文件路径及笔记追加规则。

## Baseline & Scope

- **代码基线**：`ec2adfab3663ceb4d9425590ff19b791bb591167`，本 worktree 创建时干净。主 checkout 的九条 `docs/features` WIP 不在本片内，不更改或暂存。
- **所属阶段**：本地全开放版的内部结构维护。
- **覆盖模块**：C137 的 `crates/screenpipe-db/src/db/meetings.rs` 中三个结束上下文方法，归入私有 `db/meeting_context.rs`；`db/mod.rs` 仅接线。新增一个合成回归文件 `crates/screenpipe-db/tests/meeting_context_append_test.rs`；旧 tests、全部 caller 与 schema 保持。
- **来源与前序规格**：用户要求实际落地 039、逐 Task 提交、本地集成后移除 worktree 并保留 branch；当前总控 `docs/refactoring/{README.md,queue.json,HANDOFF.md}`；055 的转录桥已交付，本片不改写其计划或证据。
- **已确认决定**：只做行为保持的职责归位，不引入新 Interface、可见性扩大、wrapper、trait、依赖或配置；保留现有方法路径。结构收益是 Locality，不宣称 Depth 提升。055 当时拒绝在转录桥切片内一并迁移结束上下文；本轮单独核定其已有公开方法调用与事务顺序，理由见 plan。
- **待定事项**：无影响范围或兼容性的待定事项；环境能否运行仍须实测，不把缓存目录存在当成功构建。
- **非目标**：不迁生命周期、日历身份、merge/split、转录桥；不修现有格式化/错误处理/并发语义，不移动旧 tests 来瘦身；不改采集、单 writer、OS 授权、暂停/过滤、PII 或磁盘保护；不运行 App/native、真实数据或服务，不分派、push、开 PR、发布、安装，不重试 043；不关闭 C137 或 039。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 会议结束后上下文与结束代次保持一致 (Priority: P1)

会议调用方结束会议时，仍能按原有设置得到原笔记、输入文本与同窗文件路径；重复结束不会追加第二份上下文，事件使用首次持久化的结束时间。维护者只需在一处查阅这些收集与追加规则。

**Why this priority**: 这一组规则直接影响笔记和结束事件，不能以文件缩短为由改变用户记录。
**Independent Test**: 在隔离的合成会议上比较迁移前后同一名单的回归结果，同时确认全部旧调用方仍可编译、两个基线文件能从实际迁移产物逐字恢复。

**Acceptance Scenarios**:

1. **Given** 有原笔记且时间窗内有文本和重复/乱序文件路径，**When** 首次结束并允许追加，**Then** 保留原笔记，先文本块后排序去重的文件块，用原双换行连接；窗口外内容不进入笔记。
2. **Given** 会议已经结束，**When** 再次提出不同结束时间，**Then** 返回第一次持久化的代次且不重复追加；显式结束原因仍可按原规则升级。
3. **Given** 禁止追加或没有可用信号，**When** 结束会议，**Then** 原笔记保持；单个收集失败不阻止另一信号，写入失败继续按原方式传播。
4. **Given** 方法归位后，**When** 既有 DB 和 engine 调用方编译并执行限定回归，**Then** 原路径和观察结果保持，旧 tests/caller 无需编辑。

### Edge Cases

- 会议不存在或未结束时，两个收集方法返回无上下文；组合入口的查行/无结束代次错误仍传播。
- 时间按原函数归一并使用闭区间；文本按时间顺序直接串接，忽略空文本及非 text 事件；查询至多 5000 行。去空白后为空则无文本块。
- 原阈值判断是 5000 UTF-8 字节，截取却按 5000 个字符；保留这个差别及截断文案，不借迁移修正。
- 路径去空、去重、字典排序、上限 200；原“files edited”标题只表明同窗帧记录过路径，不证明文件确实被编辑。
- 两信号独立可选/失败；文本在前、路径在后。结束事务先提交，笔记后缀另一个写事务；不改造成整体原子事务，不承诺解决并发笔记覆盖。
- 原文本 doc 声称去重并按 app/window 分组，但实现直接串接；原文保留，验收以实际实现为准。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 三个结束上下文方法必须集中到一个私有 Module；调用方方法路径、参数、返回值与可见性保持，其他生命周期实现原位保留。
- **FR-002**: 文本与文件路径的时间窗、过滤、排序、上限、格式、截断及无结果语义必须保持，连同现有注释完整归位。
- **FR-003**: 结束代次、重复结束、追加开关、信号独立容错、已有笔记拼接、事务顺序及错误传播必须保持，不新增写入路径或 writer。
- **FR-004**: 在产品迁移前补一个独立合成 characterization 用例，直接覆盖首次追加、两个标题/顺序/原笔记、重复结束、关闭追加以及空信号；迁前后用同一份用例和完整限定名单，旧 tests/caller 不修改。
- **FR-005**: 验证仅使用隔离临时数据与既有离线缓存，真实 HOME/Keychains 受保护；缓存或隔离失败记录 blocked，不缩测试名单、不自动切宿主构建或其他入口。
- **FR-006**: 每个实测完成的 Task 立即单独提交；保留旧证据与主 WIP，通过实际字节逆转验证完整基线。后续本地 no-ff 集成需核双父/tree/路径/产品/WIP，再非 force 移除干净已合并 worktree、保留 branch；总账只记局部完成。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公开方法路径 | `DatabaseManager::{get_meeting_typed_text,get_meeting_edited_files,end_meeting_with_typed_text}`；两收集器被组合入口调用，engine 有七个组合入口调用点 | 私有 Module 内同一类型的实现 | 零 caller 和可见性变更 |
| 收集结果 | 当前 `meetings.rs` 的窗口查询与 Markdown 输出；旧 offset 时间测试 | 原样保留 | 不新增真正编辑检测、文本去重或按 app 分组 |
| 结束及笔记 | 当前先结束、读取持久代次、按开关组合/追加、后缀另开事务 | 原样保留 | 重复结束不重加，错误原样处理 |
| 验证面 | 既有 DB 13 项及 engine audio-process 115 项；旧 DB 用例缺直接 append=true | 新增一个直接 characterization，总计同 129 全名 | 不是全会议、真实检测或 OS 验收 |

### Migration & Recovery Boundaries

- **保留与迁移**：仅源码归位，无用户数据、配置或 schema 迁移；原存储、格式和恢复机制不变。
- **恢复要求**：机械原文迁移须可从实际父/子/接线字节恢复两个完整 Git 基线；临时演练无论成功失败都还原自己改动的产品，不删除别人代码。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不移动或清空用户数据。
- **安全边界**：不查询真实活动、录制、会议、凭据或 Keychain，不调用真实 Provider/模型；不绕过 OS、暂停、过滤、PII、单 writer 或完整性保护。

### Key Entities *(include if feature involves data)*

- **会议记录**：起止时间、持久结束代次/原因、可选原笔记。
- **结束上下文**：闭时间窗内的输入文本和帧路径；均可缺失，按原顺序组合成笔记后缀。不是新的存储实体。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 迁移前后同一 129 项限定回归逐名、顺序及结果一致，全部成功、零失败/忽略；包含一个直接验证笔记追加的合成用例。
- **SC-002**: 旧调用方与测试修改数为零；三个方法路径不变，编译覆盖七个组合入口调用点所在 crate。
- **SC-003**: 两个原源码文件均可从实际迁移产物完整逐字恢复；非本片源码、历史证据和主九条 WIP 无变化。
- **SC-004**: 真实用户数据/凭据访问和外网请求数为零；逐 Task 提交与本地集成身份可追溯，局部结论不提升完整候选状态。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001..003 / SC-002..003 对应机械可逆及编译检查；FR-004 / SC-001 对应同名单前后回归；FR-005..006 / SC-003..004 对应隔离、固定内容、范围/WIP/提交及集成核验。精确命令见 plan/quickstart。
- **环境要求**：macOS arm64，合成临时 SQLite，临时 HOME/TMPDIR/data、显式环境、禁外网仅 localhost 合成数据/sccache；原有 offline/locked 构建缓存。所有测试和构建先在同一沙箱入口，失败停止，不自动回退。
- **完成条件**：相关检查通过并记录真实版本、未提交产品 diff、命令、退出状态和日志；failed/blocked/not-run 如实保留。原生、真实数据/采集、其他平台、性能/物理低盘/断电均不冒称已验收；043 保持 blocked。

## Assumptions

三方法本已公开；其依赖均来自既有 `db/mod.rs` 或同一类型的既有方法，顶端只有 `use super::*;`，无需扩大可见性。当前独立切片可只改善 Locality；剩余会议生命周期仍有合理聚合，不按行数继续拆分。目录/工具已存在不是运行成功证据；engine 115 项名单来自既有 055，必须再由当前实际二进制核准，不能在失败时删减。
