# Feature Specification: 时间线读查询职责归位

**Feature Branch**: `feature/refactor-051-db-timeline-read`
**Created**: 2026-11-27
**Status**: Implemented (局部；C135完整候选仍未关闭)
**Input**: 继续039实际产品重构；C135只交付时间线读查询局部，行为保持，逐Task提交、实际窄验收后本地no-ff集成。

## Baseline & Scope

- **代码基线**：`15d5a6bad291681cfc777c59712d2aea6267bf52`；独立worktree `.claude/worktrees/feature+db-timeline-read` 建立时干净，没有产品未提交改动。主checkout另有九份其他会话文档WIP，不属于本片。
- **所属阶段**：本地全开放版的内部结构整理，不裁剪功能。
- **覆盖模块**：`crates/screenpipe-db/src/db/frames.rs` 的时间线读侧职责，目标为私有 `db/timeline.rs`；`db/mod.rs`只增加私有声明。
- **来源与前序规格**：039固定研究 `14b02b63481333ee5e86ba80f3468052b4eec810:specs/039-large-file-navigation/` 的C135候选；本轮独立阅读当前查询、caller和测试，不采用peer计划。049帧关键词搜索、050帧媒体定位已交付，不重复迁移。
- **已确认决定**：原文归位两条时间线查询入口及其专用常量、限量与时间计算helper。它们把屏幕、背景音频、实时转写合成时间线，与帧写入是不同职责；集中读侧规则改善Locality，不宣称缩小公共Interface或提升性能。
- **待定事项**：无；精确测试名与机械迁移核验方式在plan固定。
- **非目标**：不迁帧写入、OCR/AX元素插入、批量插入、导入或rename；不修改SQL、排序、限量、媒体选择、隐私释放、writer、读连接保护、caller、依赖、配置、存储格式或migration。不处理C141-B1/B2、043原生阻塞或其他行为缺陷。不关闭C135完整调查或039整轮；不push、安装、发布、删除worktree或运行真实采集/服务。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 回看同一时段仍得到相同时间线 (Priority: P1)

用户回看某段工作或会议时，时间线调用方继续用既有入口取得相同的帧、文字预览和转写；维护者可以在一个读侧Module找到这些合成规则，而不必在帧写入逻辑中寻找。

**Why this priority**: 这次整理不能让历史片段消失、重复、错序或丢掉无屏幕时的语音。
**Independent Test**: 迁移前后对同一组固定合成数据逐名运行同组检查，比较范围、排序、限量、预览、媒体与音频关联结果，并验证查询和调用方原文未改变。

**Acceptance Scenarios**:

1. **Given** 范围内外、多屏或同时间不同offset的帧，**When** 按两个方向回看并指定限量，**Then** 保留闭区间、原有时间/offset顺序及限量约束，默认入口行为不变。
2. **Given** 有本地或cloud媒体、空/缺失文字的帧，**When** 请求时间线，**Then** 保留既有媒体优先级、cloud排除及最多200字符预览；空文字不被擅自改成另一来源。
3. **Given** 屏幕静止或没有屏幕帧但有语音，**When** 回看，**Then** 邻近语音仍附到原有时间窗内的帧，否则保留audio-only条目；异常offset不让整段历史查询中止。
4. **Given** 同时有背景与实时转写或会后镜像，**When** 回看，**Then** 保留现有±15秒去重，镜像不重复显示；时间范围两端的实时转写仍可出现。
5. **Given** 合成历史已封存并重新打开，**When** 回看，**Then** 预览与封存前一致，不把完整正文拉入预览；此检查不代表真实用户库迁移验收。

### Edge Cases

- 空范围、起点晚于终点、边界相等、同时间不同offset；限量0、1、超过10,000及最大整数。
- 缺失和空文字、Unicode多字节字符；视频路径与snapshot同时存在、cloud视频配本地snapshot、cloud snapshot、本地无文字帧。
- 音频在±15秒附着边界及紧邻边界外、没有屏幕帧、负合成ID；实时/背景±15秒去重边界与边界外。
- 反向、无穷大、溢出offset；已知start但无end；实时capture时间不重复叠加offset。
- 临时库封存后正文超过响应预算，但200字符预览仍可读，重开后保持；生产持久化、真实负载和完整权限链另属未验收范围。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 两条既有时间线入口的参数、返回数据、错误传播、默认方向和默认上限保持不变，所有caller原文不变；不新增公开Interface或包装层。
- **FR-002**: 保留闭区间帧查询、时间戳/offset排序；frame limit夹到1–10,000，辅助音频/实时查询仍使用原有独立预算，最终结果不擅自改成总条数limit。
- **FR-003**: 保留200字符预览、缺失与空文字差异、媒体路径优先级、cloud排除及Hybrid预览读取规则。
- **FR-004**: 保留屏幕与音频关联、±15秒padding、audio-only合成、异常offset降级、实时capture时间与背景/实时±15秒去重，不新增丢弃或更正源数据。
- **FR-005**: 保留一致读取、重查询/错误、重读并发permit、连接与资源释放原文；SQLite单writer及全部写侧代码不改，不新增后台工作或阻塞采集的步骤。
- **FR-006**: T001先补足合成合同并在基线运行，冻结原文/目标全文、caller、既有测试、依赖与运行入口；T002只按冻结期望移动，再以同名同数检查验收，各Task成功立即本地commit。旧失败和历史证据不改写。
- **FR-007**: 所有运行用离线既有工具/缓存、临时数据根、显式环境和禁网隔离；不访问真实录制、媒体、凭据、模型、OS授权或App原生。通过只表示本片合成验收，不提升C135候选顶层状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| `find_video_chunks` / `find_video_chunks_limited` | `frames.rs`，engine streaming两处、video_cache与hot_frame_cache消费；前者10,000/降序 | 原文归位到私有时间线读Module | 签名、导入、错误与调用方不变 |
| 帧与辅助转写查询 | 帧按timestamp/offset排序；辅助预算独立；本地媒体筛选 | 完全保留 | 不统一各媒体入口合同，不更改最终条数含义 |
| 时间线合成 | ±15秒挂载/去重、audio-only条目、异常offset降级 | 完全保留 | 不修正源行，不将负合成ID变成真实帧 |
| 预览与存储 | 200字符，Hybrid按既有预览Interface读取；已有临时封存回归 | 完全保留 | 不改存储读侧、格式、迁移或预算 |
| writer与保护 | 写侧留父；一致读取与heavy-read permit留在原查询内部 | 完全保留 | 不新增任务、连接、锁或可见性放宽 |

### Migration & Recovery Boundaries

- **保留与迁移**：仅代码归属变化，无用户数据、配置、schema或历史记录迁移。
- **恢复要求**：不修改运行中的用户库；失败时停止本片并保留日志，未通过同组after不得宣称完成；no-ff提交提供局部评审/恢复单元，不自动执行回滚。
- **数据保护**：不删除或改写已执行migration，不移动、清空或覆盖用户数据。
- **安全边界**：OS权限、暂停/过滤、PII释放、认证、低盘与完整性保护不变；不以合成测试外推完整安全保证。

### Key Entities

只消费既有 `TimeSeriesChunk` / `FrameData` / `OCREntry` / `AudioEntry`，关联既有frame、video chunk、audio transcription和live meeting segment；不新增实体、关系或生命周期。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 同一组逐名固定的合成回看场景在迁移前后全部成功、无忽略项；输出数量、排序、文字与转写归属符合FR-001–004。
- **SC-002**: 零个调用方需要更改使用方式；全部写侧与共享保护代码保持原字节；迁移代码与预先确定的全文逐字一致（FR-001/005/006）。
- **SC-003**: 每次运行有不可覆盖的版本、命令与结果证据；无真实用户数据或外部服务访问；未运行的平台、负载、完整隐私/权限链单独列明（FR-006/007）。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与独占原始日志；规格清单只是需求质量检查。
- **对应关系**：FR-001–004由合成合同和既有回归验证；FR-005由原文/固定源码核验及窄回归支撑，不冒称实际负载测试；FR-006/007由冻结入口自检、before/after日志和环境记录验证。精确命令/名字在plan固定。
- **环境要求**：stable Rust 1.98、offline/locked、既有target/cache、临时HOME/TMPDIR/data、显式env、Seatbelt禁全部网络并保护真实HOME/Keychains；内存SQLite与临时SQLite/Parquet，不读媒体文件。
- **完成条件**：两个Task独立提交、同组before/after和文本核验通过后本地no-ff集成；独立更新总账，不伪填自身提交SHA。必需项failed/blocked则不宣称局部passed；其他not-run不隐去。

## Assumptions

- 当前该时间计算helper、两个常量与限量helper只由本段查询使用；新Module同级私有访问无需扩大可见性，计划中验证。
- 既有frameless/live/index/临时封存fixtures不调用媒体工具、真实服务或凭据；已读正文，运行前固定原文。
- 本轮不运行挂钟性能和RSS压力测试、不编译App；C135剩余写侧/OCR/AX职责的完整调查仍pending。
- 无新增依赖、配置或外部系统合同，不生成空数据模型或contracts目录；不持久化共享feature指针。
