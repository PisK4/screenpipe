<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03/G05 批次十七：Workflow 手动编辑边界与 DB 共享类型词汇职责复核

基线：当前计划分支 HEAD `5f916baf91aefdf24b0d5531801493de2ff4a2fa`；产品树 `Master-2@e81e5e300`。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C181/C148 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C181 / C148 reviewed + keep**。本次是静态结构复核，未运行 Cargo、SQLite、Axum、serde、Vitest、React、Tauri 或真实工作流编辑；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/routes/workflow_edits.rs` 969 行（16 项文件内测试，其中 3 项 `#[tokio::test]`）、`crates/screenpipe-db/src/types.rs` 1142 行（3 项文件内测试）。
- C181 另核对 `server.rs:867` 路由注册、`routes/mod.rs:42`、`workflow_catalog.rs:185` 对 `preserve_edits` 的复用，以及前端 `lib/workflows/scheduled-discovery.ts:271` 的 `/workflows/edits` 调用；C148 另核对 `lib.rs:40/78` 的 `mod types` + `pub use types::*`、25 个 crate 外导入文件与外部测试的间接使用。
- caller 用根目录 `rg` 核对 Rust crate、App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、SQLite、Axum、真实工作流文件或构建。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C181 `crates/screenpipe-engine/src/routes/workflow_edits.rs` — reviewed + keep

**Interface 与调用方**

- 公共/受控面：`EditRequest`（`:20`）、`StageEdit`（`:41`）、`ImageLayout`（`:62`）、`ProcedureEdit`（`:83`）、`WorkflowVariable`（`:92`）、`VariableExample`（`:101`）、`edit` handler（`:514`，`pub(crate)`）、`preserve_edits`（`:180`，`pub(super)`）。
- 私有实现：`image_layout_ok`（`:67`）、`without_image_layout`（`:74`）、`identifier`（`:106`）、`validate_variables`（`:113`）、`keep_version`（`:136`）、`invalid`（`:161`）、`text_ok`（`:163`）、`without_ids`（`:167`）、`invalidate_step_claims`（`:277`）、`apply_edit`（`:284`）。
- 生产 caller：`server.rs:867` 注册 `POST /workflows/edits`；`workflow_catalog.rs:185` 在 reconcile 时调用 `preserve_edits`；前端 Workflows UI 经 `lib/workflows/scheduled-discovery.ts:271` 的 `saveWorkflowEdits` 调用。Tauri/前端不直接导入本文件。
- 文件内 16 项测试（`:544-969`）：版本/归档/恢复、重复变量拒绝与 identity-only 编辑保留 timing、历史上限与伪造元数据、图片选择编辑、无变更 no-op 与冲突不写入、重排与改写的 timing 语义、重命名/重排/增删步骤的引用保留、非法索引/重复来源/超长文本、AI refresh 保留人工编辑、结构编辑不冻结未编辑研究、歧义/缺失步骤匹配、历史编辑标记不丢弃新验证 timing、HTTP 契约拒绝伪造 evidence、agent 权限拒绝、真实 reconcile 不重复图片、保存往返/冲突/存储失败。

**职责与关键不变量**

- 单一 job：desktop owner 手动编辑 workflow 的提交边界。它把一次编辑请求变成对 catalog 中单个 workflow 的有界修改，维护 revision、人工编辑标记、版本历史与证据/时序失效规则，再复用 catalog 的 `WRITER` 与 atomic `persist` 落盘。
- 权限合同：任何带 `PipePermissions` 的请求（包括 workflow-maintain agent）都返回 403；只有无 pipe 身份的 desktop owner 可编辑（`:519-524`）。这是“拒绝 pipe 身份”，不是验证 GUI 来源。
- 客户端边界合同：`deny_unknown_fields` 让客户端伪造的 `evidence`、`versions`、`userEdits` 等字段直接 422；`source_index` 只能引用当前 revision 的既有 stage/procedure，重复或越界 400。客户端不能伪造证据或历史。
- revision 合同：`expected_revision` 必须等于 workflow 当前 revision，否则 409 且不写入；无变更返回原对象、不递增 revision；有变更时 workflow revision+1、catalog revision+1，随后 `persist`（`:285-287/504-540`）。
- 版本历史合同：`keep_version` 把上一版去掉 `versions`、丢弃 screenshot pixels 后存入历史；最多 10 版且序列化后 ≤2 MiB，超限逐出最旧，仍超限则 400 且保存失败不落盘（`:136-159`）。
- 恢复合同：`restore_revision` 必须是现存版本；恢复生成新 revision（expected+1），把全部字段与步骤标为 `userEdited`，但调用 `invalidate_step_claims` 清空 timing/证据状态——恢复保留历史引用，不冒充重新验证（`:288-315`）。
- 字段验证合同：title 必填且 ≤8000 bytes；description/trigger/outcome ≤8000；stages 1..100；procedure ≤100；block kind 限 action/input/output/decision/check；variables ≤40 且 id/name 唯一、kind 限 input/output、name ≤100 字符、description ≤1000、examples ≤20；reviewStatus 限三个值；imageLayout 每边 ≤100 个唯一 u64-safe id；linkedWorkflowId 必须 `wf-` 前缀且 ≤200（`:316-441`）。
- 编辑语义合同：匹配的 stage 保留 id；procedure 按 kind+text 唯一匹配保留 id/source；内容变化清除 stage timing 并标 `userEdited`；仅图片布局变化是 presentation-only，不清 claims；身份-only 编辑保留 timing；stage 重命名同步 bottleneck 的 stage 名，删除 stage 时移除其 bottleneck（`:393-487`）。
- reconcile 合同：`preserve_edits` 只保留 owner-authored 字段（variables/archived/reviewStatus/reviewNote/versions/userEdits/userEditedAt），未编辑且命名唯一的 stage 可接受新研究；只有保留动作改变 reviewed map 时才 `invalidate_step_claims`；歧义或缺失匹配保持 owner 结构（`:180-276`）。

**Depth / deletion test**

- 删除该 Module 会把 revision/冲突、owner 权限、版本快照上限、恢复语义、字段白名单、stage/procedure 身份保留、timing 失效与 reconcile 合并推回 `workflow_catalog.rs`、前端保存路径或 corrections；这些规则共享同一份 catalog 写锁与 revision 边界，分散后无法一致。
- 16 项测试通过 `apply_edit`、`preserve_edits`、`edit` 的公共/受控 interface 固定了最容易静默回归的身份、证据、版本与冲突语义；文件长来自一个编辑提交边界的完整规则，不是多个不相关 job。没有第二种手动编辑实现需要内部 seam。

**Behavior clues（不在本项修复）**

- C181-B1：403 门控只检查是否存在 `PipePermissions`；持有 API key 的非 pipe 调用不会因“来自外部 Agent”被此门排除。这是已记录的产品边界，不要把它当成 GUI 来源验证。
- C181-B2：`deny_unknown_fields` 是拒绝客户端伪造 evidence/versions 的核心；新增字段时必须显式建模，不能打开 passthrough。
- C181-B3：版本历史上限是 10 版 + 2 MiB；snapshot 去掉 `versions` 并丢弃 screenshot pixels，避免历史指数膨胀。
- C181-B4：无变更保存不递增 revision；冲突检查在写入前，409 后 catalog 与磁盘都不变。
- C181-B5：恢复是新 revision 且所有 stage 标 `userEdited`，同时失效 timing/claims；不要把恢复当作执行历史的回放。
- C181-B6：identity-only 编辑保留 timing；改 procedure 文本或重排会清 stage timing；仅 imageLayout 变化不清 claims。
- C181-B7：stage 重命名会改 bottleneck 的 stage 引用；删除 stage 会删除对应 bottleneck。
- C181-B8：`preserve_edits` 只接受“未编辑且名称唯一”的 stage 的新研究；歧义/缺失匹配必须回到 owner 版本。
- C181-B9：`linkedWorkflowId` 只做形状校验（`wf-` 前缀、长度），不在此处验证目标 workflow 是否存在。
- C181-B10：workflow revision 与 catalog revision 是两层计数；`apply_edit` 用 body 的 `expected_revision` 生成新 workflow revision，route 再递增 catalog revision，二者不能合并。

**风险与下一步**

- 真实 Axum 路由、catalog 文件读写、atomic persist、前端 Workflows 保存与 reconcile 定时任务未运行；16 项测试为静态核对，acceptance 仍 not-run。
- 保持单一手动编辑提交边界；若未来出现第二种编辑来源（协作/远程）、版本历史迁到独立存储，或 corrections 与 edits 合并成统一变更流，再以具体变化重定 seam；B1..B10 不在本项顺手修。

## C148 `crates/screenpipe-db/src/types.rs` — reviewed + keep

**Interface 与调用方**

- 导出方式：`lib.rs:40` 的私有 `mod types` 加 `lib.rs:78` 的 `pub use types::*`，因此本文件的公共类型就是 `screenpipe_db` 的 crate 根 API；外部按 `screenpipe_db::Type` 使用，不直接引用 `types::` 路径。
- 类型面：搜索/内容（`SearchResult:133`、`ContentType:210`、`OCRResult:177`、`OCRResultRaw:153`、`AudioResult:485`、`AudioResultRaw:227`、`UiContent:516`、`MemoryRecord:370`、`Frame:145`、`FrameRow:667`、`FrameRowLight:683`、`SearchMatch:643`、`SearchMatchGroup:658`、`OcrTextBlock:612`、`TextPosition:628`、`TextBounds:635`、`Order:693`）；音频/说话人（`ReassignScope:46`、`SpeakerReassignment:62`、`UntranscribedChunk:86`、`AudioChunkInfo:94`、`Speaker:248`、`SpeakerEmbeddingMatch:260`、`TagAutocompleteItem:271`、`NewDiarizationSegment:280`、`ReplacementAudioTranscription:292`、`ChunkOutcome:311`、`MAX_TRANSCRIPTION_ATTEMPTS:354`、`AudioChunkProcessingSnapshot:360`、`ActiveSpeaker:471`、`DeviceType:479`、`AudioChunk:595`、`AudioChunksResponse:602`、`AudioDevice:711`）；会议/输出/反馈（`MeetingRecord:433`、`MeetingTranscriptSegment:447`、`OutputRecord:408`、`FeedbackRecord:388`）；采集/元素/UI 事件（`FrameWindowData:108`、`ElementSource:962`、`ElementBounds:989`、`Element:998`、`InsertElement:1025`、`ElementRow:1037`、`UiEventType:750`、`UiElementContext:796`、`UiEventRecord:811`、`UiEventRow:845`、`InsertUiEvent:925`）；OCR 配置（`OcrEngine:717`、`CustomOcrConfig:727`）。
- 转换/行为：`parse_flexible_timestamp`（`:15`，RFC3339/chrono Display/naive，失败回 epoch）、`DatabaseError` 的 Display（`:118`）、`UiEventType` 的 Display/FromStr（`:761/776`）、`UiEventRow → UiEventRecord`（`:878`）、`ElementSource` 的 Display/FromStr（`:967/976`）、`ElementRow → Element`（`:1061`）、`ContentSource` 的 Display（`:585`）、`CustomOcrConfig` 默认值（`:733`）。
- 生产 caller：crate 外 25 个文件通过 `screenpipe_db::Type` 使用（engine 路由、search、audio、elements、meetings、memories、feedback、outputs、App 侧查询等）；crate 内 db 模块同样依赖这些 row/DTO。外部测试（如 `meeting_transcript_dedup_test.rs`）间接覆盖部分结构。
- 文件内 3 项测试（`:1094-1142`）：`ContentType` 小写反序列化、`parse_flexible_timestamp` 三种格式一致、垃圾字符串回 epoch。

**职责与关键不变量**

- 单一 job：数据库/查询共享词汇与行↔DTO 转换。它定义持久化行的 Rust 形状、serde wire 形状和少量纯转换，不持有 SQL、连接或业务编排；SQL 与事务在 `db/*`、`storage/*`、`write_queue/*`。
- serde 合同：`ContentType` lowercase + `All` alias；`MeetingTranscriptSegment` camelCase；`TagContentType` lowercase；`UiEventType` snake_case；`ReassignScope` snake_case；`Order` ascending/descending；`ElementSource` lowercase。字段名、别名与 rename 都是 API/DB 合同。
- sqlx 合同：`UiContent` 的 `text_output`→`text`、`app_name`/`window_name` rename；`FromRow` 行的字段类型必须与 SQLite 列兼容（`UiEventRow` 用 i32/String 宽读再窄化，`ElementRow` 用 Option<f64> 组合 bounds）。
- 兼容合同：`parse_flexible_timestamp` 接受 RFC3339、chrono Display、naive，无法解析返回 epoch 而不 panic；`UiEventType` 未知字符串回退 Click；`ElementSource` 未知回退 Ocr——这些是历史数据/旧行的容错，不是新写入的默认。
- 语音合同：`ReassignScope::Auto` 区分“给未命名声音命名”和“纠正单个 chunk”；`ChunkOutcome` 分离“是否处理过”和“是否产生文本”，`MAX_TRANSCRIPTION_ATTEMPTS=5`；`SpeakerEmbeddingMatch::Ambiguous` 是 abstention，调用方不得据此建档。
- 元素合同：`on_screen`/`properties` 为 Option，NULL 表示 legacy unknown；`Element` 序列化时 skip None；`ElementRow` 只有 role/name/value 任一存在才构造 `UiElementContext`。
- 反馈/输出合同：`FeedbackRecord.target_kind` 刻意开放，一个可搜索合同服务 notification/chat/memory/block/artifact 等表面；`OutputRecord` 的 SAF 三列可空，NULL 表示普通文件输出。

**Depth / deletion test**

- 删除该 Module 会把行/DTO 定义、serde rename、FromRow 兼容与 `From` 转换推回每个 db 子模块和 25 个外部 caller，或迫使它们各自定义同形状类型；这些类型是跨层共享词汇，分散后会出现多份必须同步的字段/别名。
- 它的 interface 就是类型本身；实现只有少量纯转换，没有第二套存储实现需要 seam。按音频/元素/搜索拆成子模块可以缩短单文件，但 `lib.rs` 仍需统一 re-export，调用方不变，只增加模块跳转与可见性维护；本仓库既有证据 `db-writer-coordinator-review.md` 的 R04 也把“拆分 types.rs”判为收益低。文件长来自共享词汇面，不是多个不相关行为 owner。

**Behavior clues（不在本项修复）**

- C148-B1：`parse_flexible_timestamp` 的 epoch 兜底是容错合同；改成报错会让 legacy UI 事件行整批失败。
- C148-B2：`UiEventRow.timestamp` 以 String 读、再由 flexible parser 转换，是为了同时接受 legacy 与 RFC3339；不要改成 `DateTime<Utc>` 直读。
- C148-B3：未知 `UiEventType` 回退 Click、未知 `ElementSource` 回退 Ocr 是历史数据兼容；新增类型时仍应显式建模。
- C148-B4：`MeetingTranscriptSegment` 的 camelCase 与其它类型的默认 snake_case 是 wire 合同；改 rename 会破坏前端/API。
- C148-B5：`UiContent` 的 sqlx rename 对应实际列名；改字段名必须同时改 rename 与查询。
- C148-B6：`ReassignScope::Auto` 的语义依赖当前 speaker 是否有名字；`SpeakerEmbeddingMatch::Ambiguous` 必须 abstain，不能自动建/并 speaker。
- C148-B7：`ChunkOutcome` 的 Silent/Duplicate 都表示“已处理、不要再捡”，与 Failed 的 attempts 语义不同；`MAX_TRANSCRIPTION_ATTEMPTS=5` 是重试上限。
- C148-B8：`Element.on_screen`/`properties` 的 None 是 legacy unknown，search 不得把它当作 true 或 false；序列化 skip 保持旧客户端兼容。
- C148-B9：`FeedbackRecord.target_kind` 开放是刻意设计，不要为每个表面建独立表/类型。
- C148-B10：本文件不应出现 SQL 或事务；新增行为应落在对应的 db/write_queue owner，而不是把 types.rs 变成公用工具模块。

**风险与下一步**

- 真实 SQLite 读取、serde 往返、sqlx FromRow、legacy 数据与外部 caller 未运行；3 项测试为静态核对，acceptance 仍 not-run。
- 保持单一共享词汇文件；若未来出现第二套持久化模型（例如独立 API DTO 层）、某组类型被拆到独立 crate，或 serde 形状需要版本化，再以具体变化重定 seam；B1..B10 不在本项顺手修。
