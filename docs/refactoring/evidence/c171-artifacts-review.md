<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C171：artifact 路由完整静态调查

日期：2026-11-29（本地）。本报告是完整候选调查，不是实施或运行验收记录。

## 1. 基线、范围与结论

- 调查基线：`ee4c766b3b37615989be8ef42a0ecc715906716a`。独立分支：`feature/refactor-c171-artifacts-review`。
- 完整阅读 `crates/screenpipe-engine/src/routes/artifacts.rs` 全部 2179 行，并定向核对 DB owner、server/structured-output/native 调用方、前端消费方及簇外测试。
- 结论：**reviewed + refactor**。HTTP 注册和自动注册重复维护 SAF 三元身份优先、路径回落、更新或插入、路径重指向协议；容错差异是两种调用策略，不是否认共享知识的理由。集中该协议有真实 Locality 收益，不是按行数拆文件。
- 尚未建立本候选 SDD、修改产品或执行测试；`slice` 仍为空，顶层仍为 `not-started / not-run / not-integrated`，`task_commits` 不变。
- 本次只变更本报告与 queue/README/HANDOFF。原九条功能文档 WIP 已在本轮基线入库，不恢复旧快照或覆盖其他会话文档。

### 源码身份

| 路径 | 物理行数 | 字节数 | Git blob | SHA-256 |
| --- | ---: | ---: | --- | --- |
| `crates/screenpipe-engine/src/routes/artifacts.rs` | 2179 | 76662 | `c9cc459bfd0b6e79d2430126adca794a5db2bdc7` | `dd010055b216c841f29af297bd54628f070131026c0677534d2eec5270ba7b3e` |

`git rev-parse ee4c766b3b37615989be8ef42a0ecc715906716a:crates/screenpipe-engine/src/routes/artifacts.rs` 对应上述 Git blob。Git blob 与文件 SHA-256 分属不同身份，不混用。queue 原有 origin 与 current.baseline/blob/drift 保持；新增 reviewed 身份不重写历史基线。

## 2. 完整职责与 Interface

下列行号均指上述基线源码，不是实施后的行号。

| 范围 | 职责与调用者必须知道的约束 | 归属判断 |
| --- | --- | --- |
| 1–114 | 依赖、文件/索引/预览/比较预算、`ARTIFACT_FALLBACK_CAP=50`、注册请求/响应、默认 source_type/kind 与记录投影 | 既有 Interface；公开常量是 native 调用合同，不随本次调查改动 |
| 116–186 | 路径片段清理与集中 outputs 路径、预览读取、按块比较文件内容 | 已具名的内部函数；安全与默认值不得因抽取消失 |
| 188–294 | 可搜索类型、title 与原始字节的 hash、受限正文读取、空索引 processed 标记、记录索引 | 已有共享 owner；不是把全部索引机制纳入新片的理由 |
| 296–320 | 缺索引历史项的后台补齐循环 | server 只负责接线，本文件持有索引补齐策略；重入/停止问题另记行为线索 |
| 322–505 | SAF 字段/检测结果、slug 与 envelope 校验、文件检测和降级 | HTTP/auto 共用具名规则；`pub(crate)` 不证明存在簇外 caller |
| 507–724 | 注册入口校验、复制文件、SAF 检测、身份/路径查重、更新/插入/repoint、读回和索引、响应 | 入口编排保留；其中 DB 注册协议与 auto 重复 |
| 726–757 | 删除注册行及副本的 HTTP Adapter | 不与注册抽取混合，不改变删除/错误顺序 |
| 759–876 | 列表查询/响应、记录投影、查询匹配 | 既有列表 Interface 与内部投影 |
| 878–1108 | ID 查询或聚合注册记录与 Pipe 派生文件、去重/来源/过滤/排序/分页 | 独立列表编排；不纳入注册协议切片 |
| 1112–1394 | 自动注册：run/source 身份、跨 run 内容比较、逐项复制、SAF 注册与索引、尽力继续 | 公开生产 Interface；保留 void 返回、逐项容错及锁外调用方式 |
| 1396–2179 | 37 项测试、SAF fixture、临时 DB/文件 fixture、列表镜像断言 | 静态清单见第 4 节；没有运行结果 |

### 注册协议的具体重复与重要差异

| 知识/步骤 | 请求注册 | 自动注册 | 抽取时的约束 |
| --- | --- | --- | --- |
| SAF 检测与 kind 升级 | 591–606 | 1241–1252 | 共用同一检测规则；检测位置、declared kind 与预览顺序保持 |
| 优先查 SAF 三元身份，再按目的路径回落 | 608–631 | 1254–1285 | 这是同一顺序约束；HTTP 查询错返回 500，auto 的 SAF 查询错 warn 后仍回落路径，路径查询错跳过当前项 |
| 更新或插入并透传 SAF 三列 | 633–693 | 1287–1355 | metadata 在 HTTP 为序列化值，在 auto 为 None；写错的传播/日志策略不同 |
| 身份命中不同路径后 repoint | 656–667 | 1310–1324 | 均为更新成功后执行，repoint 失败只 warn，不把注册成功改成失败 |
| 索引或标记 processed | 695–722 | 1357–1391 | HTTP 先读回记录，auto 不做该读回；输入来源、失败粒度及先后不能统一成新增读回 |

入口差异还包括：HTTP 检查 source/title 非空、入口文件不超过 `100 * 1024 * 1024` 字节且错误返回给调用方；auto 先检查文件存在，构造 `pipe:<name>:<execution_id>` / `pipe-run` 身份，对跨 run 的 title/kind/文件内容相同项提前跳过，单项失败后继续后续项，没有相同的 100 MiB 入口检查。这些差异应保留在入口或被显式表达，不能以“统一实现”为由统一行为。

## 3. 真实 caller、消费路径与相邻 owner

| 调用面/owner | 已核事实与本次范围 |
| --- | --- |
| `crates/screenpipe-engine/src/server.rs:24–25,727,810` 及相邻注册链 | 注册 `/artifacts/register`、`/artifacts`、`/artifacts/:id` 三个 HTTP 入口，并在 router 构造时调用 `spawn_artifact_search_backfill`；不是纯无副作用的读取入口 |
| `crates/screenpipe-engine/src/routes/structured_outputs.rs:18,209` | 直接调用 `register_artifact_handler`，因此注册函数不是只有路由层一个 caller；请求/响应与原有导入须兼容 |
| `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:884–905` 及后续实参 | 收集声明和 fallback 文件后在 PipeManager 锁外调用 `auto_register_pipe_artifacts`，使用公开 `ARTIFACT_FALLBACK_CAP`；本片不改 native 文件、锁和公开函数签名 |
| `apps/screenpipe-app-tauri/lib/hooks/use-unified-artifacts.ts` | 消费统一 artifact 列表；不是只查 DB 注册项的旧 outputs 列表 |
| `apps/screenpipe-app-tauri/components/settings/brain-section.tsx` | 真实列表/展示消费面；前端过滤测试的 mock 不能替代引擎 HTTP 验证 |
| `crates/screenpipe-db/src/db/outputs.rs:13–124,196–325,425–535` | 记录查写、路径重指向、搜索文档/FTS 与缺索引选择的真实 owner；拟议片不迁 SQL、不改 schema/事务或唯一性合同 |
| `docs/features/agent.md`、`docs/features/pipes.md` | Agent/Pipe 可输出 artifact 的功能背景；本次没有功能行为变更，不回写其他会话的功能文档 |

`validate_saf_envelope`、`detect_saf` 的可见性虽为 `pub(crate)`，定向 caller 核查只见本文件使用，不能把可见性当跨模块共享证据。对 `packages/sdk`、`packages/cli`、`packages/screenpipe-mcp` 与 engine bin 的定向检索未发现本簇调用；该结论只覆盖这些实际存在且检索成功的路径，先前不存在的 `packages/js` 不算无 caller 证据。

HTTP 外层 auth/Vault/Pipe/privacy 接线与直接 Rust 调用不是同一路径；本调查不声称直接调用自动继承所有 middleware，也不新增或绕过授权、隐私与历史准入规则。

## 4. 测试声明与验证面（全部未运行）

父文件共 **37 项 = 25 sync + 12 async，0 ignored**。以下为精确名称；行号指测试属性所在行。

### 同步测试 25 项

| 行 | 名称 |
| ---: | --- |
| 1400 | `sanitize_strips_slashes` |
| 1407 | `sanitize_blocks_traversal_names` |
| 1413 | `sanitize_blocks_traversal_with_slashes` |
| 1421 | `sanitize_preserves_dotfiles` |
| 1428 | `sanitize_preserves_multi_dot_names` |
| 1438 | `sanitize_preserves_trailing_dots` |
| 1444 | `sanitize_empty_input` |
| 1449 | `sanitize_normal_names` |
| 1456 | `build_output_path_rejects_traversal` |
| 1464 | `build_output_path_normal` |
| 1476 | `artifact_query_matches_path_and_original_path` |
| 1524 | `saf_outputs_validator_accepts_valid_envelope` |
| 1532 | `saf_outputs_validator_lenient_on_unknown_kind` |
| 1538 | `saf_outputs_validator_rejects_bad_slug` |
| 1553 | `saf_outputs_validator_rejects_version_zero_and_non_integer` |
| 1562 | `saf_outputs_validator_rejects_missing_or_non_object_body` |
| 1573 | `saf_outputs_validator_rejects_non_object_json` |
| 1581 | `saf_outputs_validator_rejects_oversized_artifact_id` |
| 1590 | `saf_outputs_validator_rejects_oversized_kind` |
| 1598 | `saf_outputs_validator_rejects_wrong_saf_version` |
| 1609 | `saf_outputs_validator_rejects_empty_title` |
| 1619 | `saf_outputs_detect_malformed_json_is_plain_no_error` |
| 1629 | `saf_outputs_detect_plain_json_without_marker_is_plain` |
| 1636 | `saf_outputs_detect_saf_name_with_invalid_envelope_is_invalid` |
| 1650 | `saf_outputs_detect_marker_key_in_any_filename` |

这些测试直击路径、查询匹配或 SAF 内部生产函数，没有因此证明 HTTP extractor、middleware、文件/DB 故障或索引循环通过。

### 异步测试 12 项

| 行 | 名称 | 验证面 |
| ---: | --- | --- |
| 1700 | `auto_register_outputs_saf_valid_sets_columns` | 真实 auto Interface、临时 DB/文件 |
| 1731 | `auto_register_outputs_saf_reemit_updates_not_duplicates` | 同上 |
| 1772 | `auto_register_outputs_saf_new_filename_repoints_row` | 同上 |
| 1820 | `auto_register_outputs_saf_invalid_falls_back_to_plain` | 同上 |
| 1851 | `auto_register_outputs_plain_files_unchanged` | 同上 |
| 1881 | `auto_register_outputs_with_execution_id_links_pipe_run_source` | 同上 |
| 1914 | `auto_register_outputs_unchanged_across_pipe_runs_is_noop` | 同上 |
| 1953 | `auto_register_outputs_changed_across_pipe_runs_keeps_both_versions` | 同上 |
| 1995 | `auto_register_outputs_changed_declaration_creates_new_run_artifact` | 同上 |
| 2032 | `auto_register_outputs_missing_prior_copy_self_heals` | 同上 |
| 2063 | `auto_register_outputs_saf_artifact_id_scoped_per_pipe` | 同上 |
| 2105 | `chat_artifacts_visible_in_unified_listing` | 手写列表镜像 closure，不调用真实 HTTP handler |

前 11 项是可复用的真实生产 Interface 回归面，但主要面向 auto 成功路径，不能宣称已覆盖 HTTP 的严格错误策略或所有失败阶段。

### 簇外声明

- `apps/screenpipe-app-tauri/e2e/specs/artifacts-api.spec.ts`：7 项，分别为注册成功、缺文件 400、空 source 400、空 title 400、按 source 列表、同路径同 ID、删除；属于真实 App/IPC 配置加本地 HTTP E2E，不在本轮运行，也不能偷换为纯函数测试。
- `apps/screenpipe-app-tauri/e2e/specs/html-artifact-render.spec.ts:69,126`：整个 suite `describe.skip`，内有一项 sandboxed iframe 渲染测试；现有说明关联 seed 等待及 #4436，不算已执行覆盖。
- `apps/screenpipe-app-tauri/components/settings/__tests__/brain-section.filter.test.tsx`：HTTP/Tauri/events mock 的前端验证面。
- `apps/screenpipe-app-tauri/lib/__tests__/saf.test.ts`：TypeScript SAF 镜像合同，不是真实 Rust 注册链。

## 5. Depth、Locality、deletion test 与实施代价

### 5.1 有净收益的最小片：共享注册协议

现有两个入口各自必须知道“SAF 身份先于路径、何时写 SAF 列、更新和插入参数、何时 repoint”。删除其中一份分支并不会删除业务复杂度，而会迫使另一个入口或 caller 再复制这套协议；这是真实的双入口共享知识，不是按单 caller 或文件长度推断。

拟议做法是在既有 `artifacts.rs` 下建立私有 `registration` Module，只集中记录身份查找与更新/插入/repoint 协议。让两个入口调用同一内部 Seam，保留对外 HTTP/auto Interface。净收益是改一次身份/回落/重指向规则即可影响两个入口，测试也可跨同一生产 Seam。

**不能直接冻结为一个简单 `Result<OutputRecord, sqlx::Error>`：** auto 的 SAF 查询错误仍要继续路径查询，而 HTTP 应立即失败；repoint 失败两边都继续；HTTP 成功后才读回记录，auto 现状不读回。简单统一错误或强制共同读回会改变行为。后续 SDD 必须在最小输入结构、阶段化结果/明确策略之间选定可验证形态，保留这些区别，而不是让 caller 再复制完整分支。

实施代价包括：借用参数和 SAF 字段的表达、metadata Some/None、阶段化失败与既有日志归属、HTTP/auto 对返回值需求不同、旧测试 fixture 与可见性接线、严格入口新增合成回归。应先冻结 before 名单和逐阶段行为对照，再实施；本报告没有把该设计工作或运行验收算作完成。

### 5.2 保留的职责

- **backfill**：删除本文件的具名循环，缺索引批次、暂停和失败处理会回落到 server 装配；它已经隐藏了 DB/文件索引细节，存在 Leverage。重复 spawn、失败重选或取消策略是行为问题，不随注册片修复。
- **列表聚合**：删除 handler 会让消费方重新拼注册记录、派生文件、去重/过滤/排序/分页；它不是无意义透传。迁移列表不减少本片所需 Interface，不夹带。
- **SAF/path/正文 helper**：已由两个入口或索引路径共用，纯迁文件不产生上述注册协议归一化收益。校验、5 MiB/NUL/hash 规则和测试不因文件变短而搬动。
- **HTTP/auto 入口**：各自的校验、文件复制、run 命名、跨 run 跳过、错误响应/日志、读回和索引编排保留。它们不是可以无条件互换的 Adapter；本片不引入通用插件式存储或第二套数据库写者。

### 5.3 后续 SDD 的硬范围

产品候选范围仅为 `crates/screenpipe-engine/src/routes/artifacts.rs` 与拟议私有 `crates/screenpipe-engine/src/routes/artifacts/registration.rs`；不改 DB schema/SQL、server/native/前端公开调用、backfill 生命周期、列表/删除、路径安全、索引正文规则、权限/隐私或文件与 DB 的一致性语义。是否需要额外测试文件及精确失败验证机制，须在有界 SDD 中明确。

研究、规划、实施、验收均留在当前 Agent；不恢复双工作线合同，不启动实施 Agent。本次是独立调查文档检查点，不是某个实施 Task 的完成提交。

## 6. 行为线索（只登记，不修复）

- **C171-B1**：HTTP 的 100 MiB/source/title 严格入口与 auto 的文件检查/逐项尽力策略不对称；共用注册协议不能消除它们。
- **C171-B2**：HTTP 与 auto 重复 SAF 三元身份优先、路径回落、update/insert/repoint。auto 的 SAF 查询错 warn 后仍回落，HTTP 同阶段错误立即 500；重构必须保留该差异。
- **C171-B3**：两条注册路径均先复制文件后写 DB，没有跨文件系统/DB 回滚；中途失败不等于副本已撤销。
- **C171-B4**：repoint 错误只 warn；旧路径记录与新复制文件可能暂不一致。HTTP 还会读回记录，auto 不读回，不能新增共同读回作为重构副作用。
- **C171-B5**：索引/processed 写失败只 warn；注册成功不保证搜索文档已生成，错误不能被抽取提升为整体失败。
- **C171-B6**：backfill 每次 router 构造都会 spawn，无 once guard、无返回取消/等待句柄；与 C183 的构造副作用线索对应，本片不修。
- **C171-B7**：backfill 选缺索引 100 条、逐项 warn、暂停 250ms，查询错或空结束；DB 以 LEFT JOIN 缺索引、updated_at DESC LIMIT 选择，失败记录仍可能占据后续前 100，未验证饥饿/重入行为。
- **C171-B8**：正文只对可搜索类型读取，限 5 MiB、前 8192 字节检查 NUL、UTF-8 lossy；hash 为 title + NUL + 原始正文 bytes，不能用 lossy 字符串替换原字节 hash。
- **C171-B9**：无法产生可索引正文时也可写空文档作为 processed；不等于内容已经可搜索。DB 搜索文档 upsert 以 hash 是否改变决定重写，source/type/kind 参数不直接参与该实现。
- **C171-B10**：auto 的跨 run 跳过依赖 latest-by-original-path、不同 source、title/kind 与文件内容比较；同 run refresh 保留，不应把它误移成全局去重。
- **C171-B11**：列表聚合注册项与派生文件，派生项不经过同一 SAF 注册检测；路径去重、sources 收集时机、DB 与派生过滤各有归属，ID 分支不套用其余列表过滤。
- **C171-B12**：25 个同步测试、11 个真实 auto 临时 DB/文件测试和一个列表镜像测试的验证面不同；App E2E、整 suite skip、前端 mock 与 TS 镜像不能合并宣称全链覆盖。
- **C171-B13**：structured_outputs 的直接 Rust 调用与路由 HTTP、native 的 auto 调用并非相同 middleware 路径；本片不改变入口授权和隐私责任。

## 7. 状态、未运行与下一步

C171 从 pending/undecided 推进 reviewed/refactor。预期并需由提交前脚本实算：

| 维度 | 本次之后 |
| --- | --- |
| investigation | 89 pending / 151 reviewed |
| decision | 88 undecided / 126 keep / 26 refactor |
| implementation | 235 not-started / 5 implemented（不变） |
| acceptance | 235 not-run / 1 blocked / 4 passed（不变） |
| integration | 236 not-integrated / 4 integrated（不变） |

其他 239 候选、C171 origin/旧 current 身份/slice/invariants/运行维度/task_commits 均不变。文档本地合并不能提升候选产品集成状态。

本轮没有编译、运行 Rust/前端/App 测试、构造 router、启动服务、访问真实 artifact/录制目录、真实 DB/凭据/设备/Provider/模型。HTTP 注册/列举/删除、SAF 文件链、索引/FTS/backfill、错误/并发/取消、权限/隐私、native/多平台/性能全部 **not-run**。

下一步是为共享注册协议建立最小有界 SDD：冻结两个入口的逐阶段行为、原 37 项声明和 11 项真实 auto 回归的基线，增加严格入口与关键错误阶段的合成验证，先确认既有隔离/离线验证条件，再实施。环境不可用即 blocked，不放宽隔离、不宿主回退、不下载或启动真实 App/数据/模型。133 保持 blocked、043/C125 不重试；不 push/PR/安装/发布；**039 未完成**。
