<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G07/G02/G03 批次三：chat-utils 提及子系统、正则 PII 适配器与 elements vtab 职责复核

基线：当前计划分支 HEAD `f17ff46fb8d52560a237da901e0fe648f969b39d`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C041 reviewed + refactor（仅有界切片计划，本批不建 spec/branch/worktree、不改产品代码）**，**C197 / C144 reviewed + keep**。本次是静态结构复核，未运行 TypeScript、Vitest、Cargo、App、SQLite、PII 链或平台流程；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/lib/chat-utils.ts` 1256 行（全文件）、`crates/screenpipe-db/src/storage/bulk/elements/vtab.rs` 876 行（全文件）。
- `crates/screenpipe-redact/src/adapters/regex.rs` 2609 行：完整阅读 module/Interface、`PATTERNS` 表结构、`Engine`、`detect`/render 与测试段；约 150 条模式按段扫描核对，未逐条复核每个正则的匹配语义。
- caller 用根目录 `rg` 覆盖 `apps/`、`crates/` 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置、迁移、i18n 配置或受跟踪的 localization 产物；没有启动真实 App、采集、SQLite、网络、PII 处理或平台流程。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；为避免与主线 checkout 的登记改动冲突，本分支未改 README。本批以 HANDOFF 顶部与 queue 为准，README 计数与批次证据入口由集成 Agent 合并时统一刷新。

## C041 `apps/screenpipe-app-tauri/lib/chat-utils.ts` — reviewed + refactor（切片计划）

**Interface 与调用方**

- 文件混有四个不相关 job：
  1. 注入内容/标题过滤（`:39-:115`）：`isInjectedTitleSourcePrompt`、`isConversationHistorySyncPrompt`、`extractConversationHistorySyncUserText`、`isConnectionsContextPrompt`、`extractConnectionsContextUserText`、`extractInjectedUserText`、`isInjectedTitle`。
  2. Chat prefill 与跨窗口投递（`:127-:337`）：`ChatPrefillData`、`ChatTargetWindow`、`ChatLoadConversationPayload`、`RecentChatSearchHandoffPayload`、窗口判定、`navigateHomeWithChatPrefill`、搜索来源标记、`waitForChatReady`、`openChatConversationInCurrentChatSurface`、`showChatWithPrefill`。
  3. Shortcut 展示（`:348-:398`）：`formatShortcutDisplay`。
  4. 提及/时间范围子系统（`:400-:1256`）：`ParsedMentions`、`ParseMentionsOptions`、`ComposerTimeRangeContext`、`ComposerSkillReference`、`ComposerMentionContext`、`NormalizeComposerMentionsOptions`、`normalizeComposerMentionsForModel`、`parseMentions`、`MentionSuggestion`、`mentionSuggestionIdentity`、`resolvePinnedMentionIndex`、`buildChatMentionSuggestions`、`skillMentionKey`、`buildComposerSkillReferences`、`buildSkillMentionSuggestions`、`TIME_RANGE_MENTION_SUGGESTIONS`、`normalizeAppTag`、`buildAppMentionSuggestions`、`buildTagMentionSuggestions`、`COMPOSER_COMMAND_SUGGESTIONS`、`MentionTrigger`、`findComposerMention`、`replaceComposerMentionAtCursor`、`FilterMentionSuggestionsOptions`、`filterMentionSuggestions`。私有 helper（月份/日期、`parseExplicitTimeRanges`、`APP_MAPPINGS`、item 类型、`formatTagAutocompleteDescription`）也都在此段。
- 提及符号的直接外部引用只有 5 个文件：`components/chat/standalone/hooks/use-chat-mentions.ts`、`components/chat/standalone/hooks/use-pi-send-transport.ts`、`components/standalone-chat.tsx`、`components/__tests__/global-chat-mentions.test.ts`、`lib/chat-utils.test.ts`。全 App 有 62 个文件引用 `chat-utils`（非测试 44 个），其余主要使用标题过滤、prefill 与 shortcut；旧路径保留可让它们零改动。
- 测试：4 个直接相关文件共 55 项 `it`/`test` 声明（静态计数，未运行）：`lib/chat-utils.test.ts` 17、`lib/__tests__/chat-utils-title-filter.test.ts` 13、`lib/__tests__/chat-utils.test.ts` 6、`components/__tests__/global-chat-mentions.test.ts` 19。`global-chat-mentions.test.ts` 与 `chat-utils.test.ts` 都从旧路径导入，正好可作为“旧导出仍可用”的回归面。

**依赖方向**

- 提及段是自包含的：反向扫描 `:1-:399` 只看到 `:17` 的 `BUILTIN_COMPOSER_COMMANDS` import，没有 prefill、标题过滤或 shortcut 代码调用提及符号。
- `msg`、`englishUiMessage`、`UiMessage`、`BUILTIN_COMPOSER_COMMANDS`、`ComposerCommandId` 只被提及段使用；`emit`、`listen`、`getCurrentWindow`、`commands`、`useChatStore` 只被 prefill 段使用。因此搬移时 import 可干净切分，`chat-utils.ts` 通过显式 re-export 回指新文件不会形成环。

**Depth / deletion test**

- 提及子系统本身是深 Module：删除它会把 token 解析、时间范围语法、app 映射、skill 引用、建议排序/过滤和 i18n 描述推回 `use-chat-mentions.ts`、`standalone-chat.tsx` 与多个测试，复杂度不会消失。它已经有明确的外部 Interface 和 55 项测试声明。
- 但这次决定的收益不是“造更深的 Module”，而是 **Locality**：一个文件包含四个不相关 job，可以按 job 拆分。拆出后提及规则、i18n 字符串与建议构建集中在一个文件，prefill 与注入过滤各自独立；Interface 不缩小，也不新增抽象。
- 反方意见成立：不拆也能读，keep 同样合理。选择 refactor 的依据是边界已证实为纯搬运、caller 面清楚、旧导出可固定；若实施时出现反向依赖或 i18n 扫描硬编码，应退回 keep 或扩大同一片的最小改动。

**有界切片计划（planned，未实施）**

- 目标文件：`apps/screenpipe-app-tauri/lib/chat/mentions.ts`（`lib/chat/` 目录已存在，`conversation-title.ts` 在其中）。
- 边界：只移动 `chat-utils.ts:400-1256` 的提及子系统及其专属 import；`chat-utils.ts` 保留 prefill、注入过滤、shortcut 与其余 import，并在原位置以显式 `export { ... }` / `export type { ... }` 固定全部旧提及导出，不使用 `export *`，不加转发 wrapper。
- 公开面：`ParsedMentions`、`ParseMentionsOptions`、`ComposerTimeRangeContext`、`ComposerSkillReference`、`ComposerMentionContext`、`NormalizeComposerMentionsOptions`、`normalizeComposerMentionsForModel`、`parseMentions`、`MentionSuggestion`、`mentionSuggestionIdentity`、`resolvePinnedMentionIndex`、`buildChatMentionSuggestions`、`skillMentionKey`、`buildComposerSkillReferences`、`buildSkillMentionSuggestions`、`TIME_RANGE_MENTION_SUGGESTIONS`、`normalizeAppTag`、`buildAppMentionSuggestions`、`buildTagMentionSuggestions`、`COMPOSER_COMMAND_SUGGESTIONS`、`MentionTrigger`、`findComposerMention`、`replaceComposerMentionAtCursor`、`FilterMentionSuggestionsOptions`、`filterMentionSuggestions`。`ComposerCommandId` 的既有 re-export 继续留在 `chat-utils.ts`。
- 非目标：不改任何行为、token、格式、排序、i18n 文案或调用时序；不改 5 个直接 caller 与其他 `chat-utils` 导入方；不移动 prefill/注入过滤/shortcut；不新增抽象、注册表或配置；不搬测试（测试留在旧路径作为兼容守卫）；不动 Rust、Tauri、依赖或构建配置。
- 验收前置（由接手 Agent 在独立 worktree 执行，本批 not-run）：
  1. `cd apps/screenpipe-app-tauri && bun run typecheck`。
  2. `bun x vitest run --config vitest.config.ts lib/chat-utils.test.ts lib/__tests__/chat-utils.test.ts lib/__tests__/chat-utils-title-filter.test.ts components/__tests__/global-chat-mentions.test.ts`（55 项静态清单）。
  3. `rg` 审计：旧路径仍导出全部公开名；无 caller 改动；`chat-utils.ts` 剩余代码不引用提及符号。
  4. `git diff --check`；`git status --porcelain` 只应有 `lib/chat-utils.ts` 与新增 `lib/chat/mentions.ts`，无依赖/配置/caller diff。
  5. i18n 静态核对：`gt.config.json` 的 `src` 已包含 `lib/**/*.{ts,tsx}`，新文件自动进入提取；仓库没有受跟踪的 `.localization` 或 `lib/i18n/generated.json` 生成物。不要改 `gt.config.json`；`bun run i18n:prepare` 可能接触翻译服务，除非确认离线路径，否则本轮不运行并记录 not-run。
- 停止/重开条件：若发现剩余 chat-utils 代码引用提及符号、typecheck 出现环、i18n 提取依赖硬编码旧路径，或搬移不是纯文本移动，停止并退回 keep 或重新评审边界。
- 当前状态：`slice.spec` / `branch` / `worktree` 均为 null；`implementation` 仍 not-started，candidate acceptance 仍 not-run、integration 仍 not-integrated。

**Behavior clues（不在本项修复）**

- C041-B1：同一文件包含四个不相关 job，提及段约 857 行；按 job 拆分成立，但不能据此把所有大文件都按行数拆。
- C041-B2：`TIME_RANGE_MENTION_SUGGESTIONS` 与 tag 描述在模块初始化时调用 `msg()`；搬移会改变下一次提取的源文件元数据，但 `gt.config.json` 按 `lib/**` 通配，运行期字符串不变，仓库内也没有受跟踪的提取产物。
- C041-B3：提及段与 prefill/注入过滤/shortcut 无反向依赖；`chat-utils.ts` 只做旧导出兼容层，不形成循环。
- C041-B4：55 项测试声明与 5 个直接 caller 是本切片的回归面；测试仍从旧路径导入，因此“旧导出固定”可被 typecheck 与测试同时验证。

**风险与下一步**

- 纯搬运仍可能漏掉私有 helper、类型导出或 import；长 re-export 列表需要逐名核对。
- 本批不运行 TypeScript/Vitest，不证明切分后可用；真实 App、i18n 提取与 UI 行为均 not-run。
- 下一步：接手 Agent 从最新 `Master-2` 建独立 worktree，按上述边界实施并写 spec/验收；若不愿承担 i18n 元数据变化，可直接把本候选改为 keep。

## C197 `crates/screenpipe-redact/src/adapters/regex.rs` — reviewed + keep

**Interface 与调用方**

- 公共面很小：`REGEX_REDACTOR_VERSION`（`:35`）、`RegexRedactor`（`:1619`，实现 `Redactor` 的 `name`/`version`/`redact_batch`，`:1627-1644`）、`redact_one`（`:1707`）、`redact_one_with_policy`（`:1714`）。`PATTERNS`、`Pattern`、`DetectorSpec`、`Engine` 与识别/渲染 helper 均为私有。
- 生产 caller：`src/pipeline.rs:32` 导入 `regex_adapter` 与 `RegexRedactor`；`:220`、`:363`、`:433`、`:492` 调用 `redact_one`/`redact_one_with_policy`；`:214`、`:336`、`:411`、`:427`、`:466`、`:486` 使用适配器版本作为缓存键/组合版本。examples `pii_eval.rs:25/677/750/826`、`pii_load.rs:23/70/79` 与 `tests/worker_integration.rs:18` 也通过同一 Interface 使用。`lib.rs:34` 只是文档链接。
- 文件内 30 项测试（`:1903-2609`，静态计数，未运行），包括策略过滤、重叠优先级、校验和、上下文窗口、Unicode、吞吐与确定性 fuzz。

**职责与关键不变量**

- `PATTERNS`（`:67`）是约 150 条模式的有序数据表，每条携带粗标签、subtype、上下文关键词与可选校验函数；顺序承载“更长/更具体优先”的重叠抑制优先级。
- `national_id` 校验器在独立模块；本文件只通过函数指针调用，不重复实现校验算法。
- `Engine`（`:1656`）把无上下文模式编译为一个 `RegexSet`，把上下文模式留给关键词门控；Aho-Corasick 一次扫描找出本行出现的关键词，避免逐模式扫描。
- `detect`（`:1718`）的顺序是：候选收集 → 按 secrets-first/表索引排序 → policy 过滤 → `find_iter` → 美元金额边界 → 校验和 → 上下文 → 重叠抑制 → 排序 → `render_redacted`。顺序本身是合同：policy 过滤必须在重叠抑制前，否则未选类别会吞掉已选类别；secrets-first 防止凭据在 secrets-only 策略下被非 secret 覆盖而泄漏。
- `REGEX_REDACTOR_VERSION` 与 `PATTERNS`、`Engine` 是同一合同：新增/修改模式必须同时改表、重建 set、升版本，使 pipeline 的内存缓存失效。

**Depth / deletion test**

- 删除该 Module 会把模式表、顺序优先级、关键词门控、校验和、policy 语义、重叠抑制与渲染推回 `pipeline.rs` 或每个 caller；这些正是 PII 处理不能外移的安全知识。
- 把模式表拆到 `patterns.rs`、把 `Engine` 留在 `regex.rs` 会把“必须一起改”的数据与解释器分开，增加一个浅文件边界；没有第二种模式来源、第二种 gating 策略或第二个文本 regex adapter 在本文件内需要独立演化。30 项测试通过同一 Interface 覆盖，保持单 owner。

**Behavior clues（不在本项修复）**

- C197-B1：`REGEX_REDACTOR_VERSION` 的“改模式必须升版本”只是文档合同；`version_is_stable`（`:2262`）只断言 `r.version() == REGEX_REDACTOR_VERSION`，不会发现忘记升版本。
- C197-B2：module doc 声称热路径除输出外无分配，但 `detect` 在 `:1719` 对整段文本 `to_lowercase()`，并分配候选/关键词向量；这是文档漂移，不是本项要改的行为。
- C197-B3：policy 过滤先于重叠抑制、secrets-first 排序是安全相关顺序；测试 `secret_wins_overlap_over_email` 与 `selected_dollar_amount_does_not_steal_other_selected_pii` 固定了其中一部分。
- C197-B4：上下文门控使用匹配前后约 48 字节窗口与 ASCII 整词边界；`has_context` 只 lowercases 两个小窗口。Unicode 大小写有测试，但真实多语言语料未运行。

**风险与下一步**

- PII 正确性属安全敏感面；30 项测试、throughput 与 fuzz 本轮均未运行，真实语料、性能与平台差异未验证，keep 不是功能验收。
- 保持；若未来出现可配置/可插拔规则包、第二种 gating 策略，或 `Engine` 需要独立演化，再以具体变化重定表与 engine 的 seam；B1..B4 不在本项顺手修。

## C144 `crates/screenpipe-db/src/storage/bulk/elements/vtab.rs` — reviewed + keep

**Interface 与调用方**

- 唯一入口 `pub(crate) async fn register(conn, storage)`（`:20`），经 `storage/bulk/elements.rs:16` 的 `pub(crate) use vtab::register` 暴露；注册的 SQLite 模块名是 `screenpipe_elements`（`:31`），SQL 层以 `CREATE VIRTUAL TABLE elements USING screenpipe_elements` 使用（`elements.rs:208`）。
- caller：`storage/lifecycle.rs:1419`（仅 `storage.has_bulk()` 时）与 `storage/bulk/connection.rs:70`（`:64` 的 wrapper 先注册 hash extension）。没有其他 caller。
- 文件内 0 项测试；协议层通过 SQL 被间接覆盖：`db/elements.rs` 的 `element_queries_select_and_roundtrip_properties`（`:785`）与 `element_queries_run_against_real_schema_when_empty`（`:831`），以及 `storage/bulk/tests.rs` 的 `element_publication_ignores_new_captures_but_rejects_changed_range_members`（`:442`）、`element_scans_decode_each_file_once_and_point_reads_stay_selective`（`:518`）、`parity_scan_completes_across_many_cold_element_files`（`:644`）、`snapshots_and_streams_match_sqlite_while_writing_and_reclaiming`（`:810`）。这些是静态定位，未运行。

**职责与关键不变量**

- `register` 在 SQLite worker 上借用 SQLx 的 handle，`Connection::from_handle` 不关闭数据库，然后 `create_module` 注册带事务的 `Elements`；这是单 writer/SQLite 生命周期的关键边界。
- `Elements`（`:158`）实现 `CreateVTab`（`:273`）、`UpdateVTab`（`:457`，insert/update/delete）与 `TransactionVTab`（`:496`，sync/commit/rollback）；`write`（`:278`）在同一路径处理 affinity、约束、FTS、计数与 generation tombstone。
- `Cursor`（`:526`）合并 staged pending 与 archive 扫描，按预算分页，并实现 `filter`/`advance`/`next`/`column`/`rowid`。`ROW_SQL`（`:104`）、`declaration`、`names` 与 `HybridStorage` 由读写两侧共享。
- 迁移/生命周期 caller 依赖该 vtab 作为 SQL 与 HybridStorage 之间的 seam；`has_bulk()` 为假时根本不注册，逻辑视图与查询路径随之不同。

**Depth / deletion test**

- 删除该 Module 会把 vtab 协议、ROW_SQL、事务回调、staged/archive 合并扫描与过滤下推复制回 `lifecycle.rs`/`connection.rs` 或每个 SQL caller；这是 SQLite 单 writer 与迁移安全不能外移的知识。
- `Elements` 与 `Cursor` 围绕同一份 SQL/声明/存储状态工作；拆成两个文件只会增加浅层，并要求跨文件传递共享状态。没有第二种存储后端或非 SQLite 消费者需要独立 seam。0 个文件内测试不是“零覆盖”，协议通过 SQL 级测试被间接验证；但精确的错误/回滚路径仍缺单元证据。

**Behavior clues（不在本项修复）**

- C144-B1：`register` 的 `unsafe` 借用必须留在 SQLite worker，且 `from_handle` 永不关闭数据库；任何拆分都不能把连接生命周期移出该边界。
- C144-B2：`Elements::write` 同时处理 affinity、约束、FTS、计数与 generation tombstone，是迁移敏感路径；不宜按 helper 拆散。
- C144-B3：`Cursor` 的 staged+archive 合并、预算分页与 filter 下推共同决定行序与 rowid 语义；拆分需保持同一状态机。
- C144-B4：文件内无测试；SQL 级测试覆盖扫描/发布/对拍路径，但 vtab 错误/回滚的精确分支没有直接单元测试，acceptance 仍 not-run。

**风险与下一步**

- SQLite/FFI、迁移、事务回滚、单 writer 与真实数据库均未运行；Windows/Linux 与磁盘故障未验证，keep 不是功能验收。
- 保持；若出现第二种存储后端、非 SQLite 消费者，或 vtab 协议需要独立演化，再以具体变化重定 seam；不因 876 行或“无文件内测试”拆分。

## 批次结论

- 三项均 **reviewed**：C041 为 **refactor + 有界切片计划（planned，未实施）**，C197 与 C144 为 **keep**。
- 本批不新增 spec/branch/worktree，不改变产品代码、依赖、配置、迁移或 i18n 配置；C041 的 `slice.spec`/`branch`/`worktree` 仍为 null，candidate implementation 仍 not-started。
- C041 的收益是 Locality 与 job 分离，不是新增抽象或缩小 Interface；keep 仍是可接受的反方案，停止条件已写入切片计划。
- 真实 TS/Vitest、Cargo、SQLite、PII、App、平台与 i18n 提取均 not-run；三个候选的 acceptance 仍 not-run，integration 仍 not-integrated。
