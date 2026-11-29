<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C186：结构化输出完整静态调查

日期：2026-11-29。代码基线：`242c94a60ef241a55e56854287dc06d0ca3107e6`。调查分支：`feature/refactor-c186-structured-outputs-review`。

## 1. 范围、身份与结论

本项完整阅读 `crates/screenpipe-engine/src/structured_outputs.rs`，并核对 HTTP Adapter、原子文件 owner、Live View/native/统一反馈调用方、权限规则及簇外测试。它不是同名的 `routes/structured_outputs.rs`。本轮只交付静态调查，不改产品，不构造 router，不运行 Cargo、测试、App、真实数据或模型。

**结论：reviewed + keep；无历史 slice，本轮不新增 slice。** 目标存储、绑定/revision/版本校验、反馈与动作历史已在一个 Module 内集中；HTTP 传输、artifact 写入及 native 类型转换由已有 Adapter 承担。再拆 schema/action/store 文件，尚未证明能减少调用方必须知道的事实或集中新的分散知识。此结论不依据文件行数、单 caller 或缺少运行条件。

行数采用 `splitlines()`；Git blob 与文件 SHA-256 是不同身份，分别列示。

| 路径 | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/structured_outputs.rs` | 1759 | 61066 | `b3541ec7b383c35bca9b69e6ddc6eb64b93105cc` | `620229aa15e35d93515c2651b396a6601e844c6d196a5446f6bba2756738b48c` |
| `crates/screenpipe-engine/src/routes/structured_outputs.rs` | 375 | 12870 | `f6bf16087f670043d0069a8884f62fcfef28af69` | `396d62ca4a581a87b4f0de6559dd9fb3e66a105f66cbb82fa621bc9a25a2c734` |
| `crates/screenpipe-engine/src/atomic_file.rs` | 224 | 8039 | `7599b611665431449e14844d40e713a71bc2b4ce` | `52d5b332bbc18cae849433956aa18025cdaec49ebaac7762cb135fc7ed82d211` |

主体 blob 与 queue 的 origin/current 一致，`drift: unchanged` 成立；本次补充 `current.reviewed_against` 与 `current.reviewed_blob`，不改写旧身份。

## 2. 完整职责与 Interface

以下为生产职责分区；行号对应上述基线。

| 分区 | 位置 | 职责、必知合同与 owner |
|---|---|---|
| 类型、限制与错误 | `structured_outputs.rs:1–283` | 公开 target/input/value、feedback/action、prepared submission 与错误类型；类型承载绑定、revision、artifact identity/version 和历史状态，不是仅供 HTTP 序列化的私有 DTO。 |
| 存储与基础校验 | `structured_outputs.rs:284–373` | `structured-outputs/targets.json` 持久化；进程内全局 Mutex 与 `atomic_file::lock` 串行文件访问；closure 标记 changed 才原子替换。校验名称、标识符、schema 与容量。 |
| 目标替换与发现 | `structured_outputs.rs:374–541` | `list_output_targets`、`replace_consumer_targets`、`targets_for_pipe`。替换按 consumer 归属移除失效目标；binding/schema/name/instruction 兼容时保留 revision/latest/feedback/actions，标题只作 metadata；Pipe 只能发现绑定自己的目标。 |
| 反馈与动作摘要 | `structured_outputs.rs:542–611` | `output_feedback_summary` 与 `output_item_action_summary` 将历史压成消费形状；动作按稳定 item id 折叠。 |
| 写反馈 | `structured_outputs.rs:612–719` | `set_output_feedback` 校验当前 artifact id/version；限制 correction 长度并保留有界历史。不是统一反馈 DB 的 owner。 |
| 动作历史与写动作 | `structured_outputs.rs:720–872` | `compact_item_actions`、`set_output_item_action`；要求 `list.v1`、当前输出与当前 item、允许的动作；Correct/Snooze/Reopen 各有额外条件；历史超过阈值才压实。 |
| payload/evidence 校验 | `structured_outputs.rs:873–953` | 交互列表 id 唯一性、动作菜单、大小与 evidence 上限；列表 id 必须为限定 ASCII 形状。 |
| 两阶段提交 | `structured_outputs.rs:954–1067` | `prepare_output_submission` 校验绑定/revision/schema 并形成下一版本；`commit_output_submission` 再核绑定/revision/next-version 后写 latest。prepare 与 commit 之间不是一个持续持有的 store 事务。 |
| schema 子集 | `structured_outputs.rs:1068–1276` | 验证 type、object properties/required/additionalProperties、array items/maxItems、string maxLength 等自定义子集；不是完整 JSON Schema 实现。 |
| 测试与 fixture | `structured_outputs.rs:1277–1759` | 八项同步 tempfile 测试，经生产 Interface 验证兼容替换、发现、提交、反馈、动作与 schema；本轮均未运行。 |

容量合同包括：最多 512 targets、schema 32 KiB、payload 64 KiB、evidence 50 项、feedback 20 项、动作历史压实阈值 200、每 item 动作菜单最多 5 项、标识符最多 128。它们是 Interface 的限制，不是按行数拆分的依据。

文件原子性归 `atomic_file.rs:21–110`：`lock` 打开独立锁文件并用 Guard 释放；`replace` 在同目录 tempfile 写入、flush、sync 后 persist replace；Unix 父目录 sync 错误被忽略。Windows PermissionDenied 最多重试 2 秒，退避从 1ms 翻倍至最多 50ms。**单文件完整替换不等于跨 JSON、SAF 文件、artifact DB 与统一反馈 DB 的共同事务。** 本轮不改变其语义。

## 3. 真实 caller、Adapter 与外围合同

| caller/owner | 证据位置 | 实际关系及限制 |
|---|---|---|
| HTTP 注册 | `crates/screenpipe-engine/src/server.rs:940–962` | 注册 `/outputs/targets`、submit、feedback、item action。真实 URL 不是 `/structured-outputs`，不能据错误关键字的空检索判断无消费者。 |
| HTTP Adapter | `crates/screenpipe-engine/src/routes/structured_outputs.rs:108–367` | discovery/submit/feedback/action 四入口；Invalid→400、NotFound→404、Conflict→409、Io→500。Pipe 身份优先，禁止 Pipe 写 feedback/action；非 Pipe 不自动等于人类或已认证 GUI。 |
| 提交装配 | `routes/structured_outputs.rs:127–234` | per-target 文件锁覆盖 prepare→SAF 文件替换→`register_artifact_handler`→commit；锁不提供跨存储回滚。`:209` 调 artifact handler，公开签名是与 C171/SDD134 的关系点。 |
| Live View 编译/同步 | `crates/screenpipe-engine/src/live_views.rs:993–1045` | 仅有 source 的 block 生成 target；schema 添加 target 时间范围权威，instruction 取 trim 后 intent/title，bound_pipe 来自 source。先清 legacy consumer，再替换 Live View consumer，是两次独立调用。 |
| Live View hydrate | `live_views.rs:1047–1093` | list targets 后按 consumer/target id 关联 block，复制 latest，派生 feedback/action summary。`:1545/:1554` 的 prepare/commit 是测试调用，不是生产调用。 |
| 统一反馈聚合 | `crates/screenpipe-engine/src/routes/ai_feedback.rs:20,304` | 读取 targets 并与统一反馈合并；反馈 JSON 与 DB 的写入顺序由 HTTP Adapter 编排，不归 schema 验证函数。 |
| native 类型 Adapter | `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs:18–21,310–453` | 导入五类公开类型并作 `From` 映射至 Specta Brain 类型，不直接调用目标存储；证明类型是真实跨 crate Interface，但不是第二个存储 Adapter。 |
| Pipe 权限 | `crates/screenpipe-core/src/pipes/permissions.rs:145–154` | 默认 allowlist 含 `GET /outputs/targets`、`POST /outputs/targets/*/submit`；`BOUND_OUTPUT_ENDPOINTS` 在自定义 allowlist 下仍保留，explicit deny 优先。不能写成“没有权限条目”。 |
| MCP/CLI 检索 | `packages/screenpipe-mcp`、`crates/screenpipe-engine/src/bin` | 定向检索实际 `/outputs/targets` 与 `structured_outputs::` 未发现消费者；结论仅限这两棵子树，不外推全仓无 caller。 |

API auth 的 `/health` 豁免不能套用到 `/outputs/targets`；后者不在既有豁免名单。Pipe endpoint allowlist、handler 的绑定校验与服务认证是不同合同，允许 Pipe 发现/提交目标不等于允许写人的反馈或 item action。本轮只静态核对这些接线，不宣称认证/隐私全链已经验收。

功能文档 `docs/features/user-context/generated-context.md` 及 `evidence/2026-11-26-batch-03/derived-context.md` 用于核对概念；不以文档模型替代真实调用关系。

## 4. 测试静态清单与验证面

### 4.1 主体：8 项同步，0 tokio，0 ignored

位置为测试属性行；八项均使用临时目录及生产 Interface，**全部未运行**。

| 属性行 | 名称 | 静态验证面 |
|---:|---|---|
| 1341 | `consumer_replacement_preserves_compatible_values_and_removes_stale_targets` | 兼容替换保状态、移除失效目标 |
| 1382 | `rejects_wrong_pipe_stale_revision_and_schema_mismatch` | 生产提交拒绝错误 Pipe、旧 revision 与 schema 不匹配 |
| 1432 | `only_the_bound_pipe_discovers_a_target` | 绑定发现 |
| 1450 | `feedback_is_persisted_for_the_exact_output_and_returned_to_the_bound_pipe` | 精确输出反馈持久化与返回 |
| 1515 | `item_actions_are_reversible_and_follow_stable_ids_across_outputs` | 稳定 item id 与可逆动作 |
| 1614 | `bounded_item_history_compacts_without_forgetting_current_state` | 历史压实与当前状态 |
| 1689 | `interactive_lists_reject_missing_duplicate_and_invalid_ids` | 交互列表 id 校验 |
| 1726 | `validates_nested_lists_with_a_small_json_schema_subset` | 嵌套 schema 子集 |

### 4.2 Adapter 与文件 owner：分别计数，不冒充 handler 验收

- `routes/structured_outputs.rs:368` 只有一项同步 `artifact_identity_is_stable_and_target_agnostic`，0 tokio/ignored；只测 hash identity，不驱动四个 handler，也不证明提交多存储链的错误恢复。
- `atomic_file.rs:123/139/188/201` 四项同步，0 tokio/ignored：完整替换不泄漏临时文件、并发 JSON 完整、Guard 释放后重获锁、独立句柄串行。这是文件 owner 的测试，不等于 structured-output 整条链的并发验收。
- 上述 **8+1+4 项均未运行**，不把三层测试合成“13 项 handler 覆盖”。

### 4.3 簇外权限、TS 与真实 App E2E

- `permissions.rs:766–788` 的 `reader_preset_allows_reads_blocks_mutations` 包含 discovery/submit 允许、feedback 禁止断言；`:801–815` 的 `bound_output_endpoints_survive_custom_allowlists_but_not_denies` 验证自定义 allowlist 与 deny。两项同步测试未运行。
- `apps/screenpipe-app-tauri/lib/live-views/__tests__/item-actions.test.ts:69` 验证编码后的 `/outputs/targets/live-view%3Acommitments%3Aneeds-attention/items/customer-recap/actions` 等 TS 构造；不能据此声称 Rust handler 执行过。
- `apps/screenpipe-app-tauri/e2e/specs/brain-overview.spec.ts:1477–1613` 的 `shows requested range and per-block freshness honestly` 经 waitForAppReady、waitForLocalApiConfig、IPC 保存 view、真实本地 HTTP GET targets/POST submit，再断言 UI 并清理；不是 mock 路径字符串。
- 同文件 `:1615` 起的 `renders a Pipe-filled Live View template` 写 disabled Pipe fixture、调用 install、保存 views，`:1746/:1810` 真实 GET/POST，`:1832–1850` 直接读写 `structured-outputs/targets.json` 将一项时间改旧，制造 partial stale 后检查 UI。
- 这些 E2E 使用合成数据，包含真实 App/IPC/本地 HTTP 和直接 JSON fixture；**不是本轮运行结果，不证明真实模型/Pipe 执行、进程崩溃恢复或文件锁并发**。本轮未执行上述任何用例。

## 5. Depth、Locality、deletion test 与实施代价

### 5.1 现有 Module 值得保留

`replace_consumer_targets`、发现、prepare/commit、feedback/action 的 Interface 向生产调用方隐藏 JSON 存储、兼容性复核与历史折叠。删除这个 Module，不会让这些规则消失：目标编译/读取需回到 `live_views.rs`，提交与交互写入需回到 `routes/structured_outputs.rs`，统一反馈消费需理解同样的历史形状。它们会重新承担绑定/revision/输出版本与存储约束，损失 Leverage 和 Locality。

native 的 `brain_views.rs` 只承担类型转换；删除 Module 会迫使其重新寻找/定义数据合同，但**不意味着 native 会复制全部存储策略**。公开类型因此不能随便私有化，也不能把这个类型消费者虚算成第二种存储 Adapter。

### 5.2 备选内部 Seam 的收益与代价

- **schema 私有子 Module**：校验已经是具名私有函数；测试通过同一 prepare Interface 验证真实输入。迁文件可改变导航位置，但调用方仍需同样的 schema 子集、容量与错误合同；未发现需要替换的第二种 schema Adapter。此时不引入 trait/validator registry，也不把单一实现当成“必须抽象”的理由。
- **action/history 私有子 Module**：动作校验、状态折叠、压实函数已相邻；写入仍必须取得同一个 target/latest 并在同一个 store 临界区完成。拆分需处理 target/history/错误类型的可见性与测试接线；若不再封装这些状态，只有搬文件，若引入新的 store Interface，则扩大本次改造。当前没有足抵代价的必知约束减少。
- **store 私有子 Module**：锁与原子替换机制已经由 `atomic_file` 隐藏，本 Module 的 `with_store` 集中目标 JSON 的访问语义。再包一层 storage trait 不会产生第二个真实 Adapter；删掉这层新包装，复杂度仍回到已有 `with_store`，不产生新的 Leverage。
- **合并 prepare/commit 或把 artifact/反馈 DB 写入吞进来**：可以改变调用方必须知道的事务顺序，但已不是纯结构搬迁；需要明确跨存储一致性、补偿/回滚与并发合同。现有源码没有这样的共同事务，不能为了拆文件顺手承诺或实现。

一个 caller 不自动否定内部 Seam；多个 caller 也不自动证明需要新 Module。本项基于当前已经集中的知识、真实变化点及可见性/状态/验收成本判 keep，不用行数或 not-run 代替结构判断。

## 6. 行为线索 C186-B1–B14（仅登记，不修复）

| 编号 | 静态观察及证据 |
|---|---|
| C186-B1 | `replace_consumer_targets` 以 binding/schema/name/instruction 判断兼容，标题只作 metadata；改变这些字段可能使 revision/latest/feedback/actions 不能沿用。 |
| C186-B2 | 同一替换中，bound_pipe 兼容比较使用原 input，而持久化使用 trim 后值；空白规范化与兼容判断的次序差异只登记，不预判为已复现缺陷。 |
| C186-B3 | `with_store` 使用全局 Mutex 和独立文件锁，changed 才 replace；这是单次文件访问合同，不覆盖所有外部存储。 |
| C186-B4 | prepare 分配 next artifact_version 后释放 store 临界区，commit 再检查 revision/binding/版本；公开 PreparedOutputSubmission 字段不等于所有外部构造路径都已验证。 |
| C186-B5 | HTTP per-target 提交锁覆盖 prepare→SAF 替换→artifact 注册→commit；任一步错误没有本段统一回滚，已有文件/DB 写入不能因“atomic”名称而当作共同事务。 |
| C186-B6 | feedback handler 先改目标 JSON，再写统一反馈 DB；后一步失败不回滚前一步。 |
| C186-B7 | item action 持久化在目标 JSON，不写统一反馈 DB；它与 feedback 的投影/聚合路径不同。 |
| C186-B8 | action summary 按 item id 折叠，不以当前输出 item membership 或 snooze 时钟自动过滤；调用方应按现有语义消费，不外推为定时调度器。 |
| C186-B9 | 历史长度大于 200 才 compact，仅为当前 items 的 id 保留最新 Correct 与最新非 Correct；不能把历史阈值理解成对所有旧 item 永久保留。 |
| C186-B10 | 交互列表菜单接受 resolve/snooze/correct/dismiss/handoff，而动作枚举含 Reopen；菜单与执行动作集合不是简单同一份字面列表。Correct 要求非空且长度有限，Snooze 要求未来 RFC3339，Reopen 要求非 Active。 |
| C186-B11 | schema 仅实现自定义子集，未知 keyword 不等于被完整执行或拒绝；nested-list 测试不是完整 JSON Schema 合规验收。 |
| C186-B12 | Pipe 身份可发现/提交绑定目标但不能写 feedback/action；非 Pipe 不自动证明是人类。权限 allowlist 与 handler 归属校验均不可省略。 |
| C186-B13 | Live View 同步先清 legacy consumer 再替换新 consumer，两次独立 store 操作；单文件原子替换不使迁移整体原子。 |
| C186-B14 | HTTP Adapter 调 artifact handler，与 C171/SDD134 有调用面耦合；134 若改变公开签名或注册合同须复核该 caller，现有134方向保留签名，不构成本项等待其实施的前置条件。 |

## 7. 入账、未运行与后续

只更新 C186 的 `current.reviewed_*`、investigation、decision、behavior_clues、risks、next。origin、旧 current baseline/blob/drift、slice、invariants、implementation、acceptance、integration、task_commits 保持原样；其他 239 候选不变。

本轮入账后计数目标（提交前由静态脚本实算）：240 项；**87 pending /153 reviewed**；decision **86 undecided /128 keep /26 refactor**；implementation **235 not-started /5 implemented**；acceptance **235 not-run /1 blocked /4 passed**；integration **236 not-integrated /4 integrated**。

真实 HTTP/router/OpenAPI、认证/Pipe/Vault/隐私全链、JSON/DB/SAF 跨存储失败与恢复、文件锁并发、App/native/多平台、性能与真实 Pipe/模型执行均 **not-run**。源码测试清单不等于执行，静态 reviewed 与文档本地合并不提升候选运行维度。

后续仍由当前 Agent 单线调查独立 pending 候选；若未来确需新的 schema Adapter、跨存储提交合同或可替换动作策略，再据真实变化界定有界 slice。本项不借机修 B1–B14。SDD134 保持既有 blocked，不重探固定 4266、不补 runner；043/C125、133 不重试；不 push、PR、安装或发布。**SDD039 未完成。**
