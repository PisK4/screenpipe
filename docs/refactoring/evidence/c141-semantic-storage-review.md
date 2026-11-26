# C141 semantic 存储职责复核

- **日期**：2026-11-27
- **代码基线 / 调查分支**：`8db8d529253cdc9fa59271f8185020e75e33afb1` / `feature/refactor-c141-review`
- **路径与原文**：`crates/screenpipe-db/src/db/semantic.rs`，Git blob `91528824db5234ac67a8d18706a4135c123a581c`，约 1,402 行。
- **范围决定**：保留私有 `db::semantic` Module，不建产品 slice。C141 标记 reviewed + keep；这不表示候选运行 passed。

## Module 与 Interface

`db/mod.rs:479` 将 `semantic` 声明为私有 Module；`db/mod.rs:492-496` 只重导出其语义结果/query/context/actor 类型，调用者不依赖该 Module 的路径。当前 `impl DatabaseManager` 有13个 inherent 方法：

- 持久化/关联/读取：`store_semantic_projection`、`attach_semantic_runs_to_frames`、`get_frame_semantic_context`、`search_semantic_context`、`count_semantic_context`、`cleanup_orphaned_semantic_data`。
- 可更正 actor 身份：`search_semantic_actors`、`get_semantic_actor`、`create_semantic_actor`、`update_semantic_actor_name`、`merge_semantic_actors`、`reassign_semantic_item_actor`、`reassign_semantic_actor_alias`。

同一 Module 内部实现 `hydrate_semantic_actors`、`ensure_semantic_actor_assignment_in_tx`、`cleanup_orphaned_semantic_data_in_tx`、`stored_item`、`semantic_context_query_builder`、`semantic_search_term`，以及序列化、枚举存储映射、actor source-key/label 与校验 helper。这里的 Interface 包含事务、错误、排序、页数、读池选择和不可变 parser observation 与可更正 actor assignment 的区分，不只是方法签名。

## Caller 与职责归属

- `crates/screenpipe-engine/src/semantic_worker.rs:185,370` 批量 attach 已有 run，并在 parser 返回 validated projection 后存储；worker 自己拥有队列、parser 生命周期与缓存。该文件的其他 `get_frame_semantic_context` 命中是测试。
- `crates/screenpipe-engine/src/routes/search.rs:1257,1259` 通过 `search_semantic_context`/`count_semantic_context` 提供统一搜索；`:750` 将结果转换成 `ParsedContent`。`crates/screenpipe-engine/src/routes/activity_summary.rs:388,1174` 提供同一语义投影的计数与摘要读取。
- `crates/screenpipe-engine/src/routes/semantic.rs:69-166` 的六个 actor 端点分别封装 search、create、rename、merge、item reassign 与 alias reassign。输入校验和 HTTP 错误映射属于路由层，身份持久化与事务规则由 DB Module 提供。
- `crates/screenpipe-db/src/db/privacy_exports.rs:612` 导出流程通过 `get_frame_semantic_context` 取得解析上下文。
- `crates/screenpipe-db/src/db/maintenance.rs:287,492,1219,1324` 在 frame/语义数据清理事务中调用 `cleanup_orphaned_semantic_data_in_tx`。
- 主要 DB 合成回归在 `crates/screenpipe-db/tests/semantic_storage_test.rs`；Module 内另有 parsed-search index unit。测试覆盖投影去重、回滚、替换清理、actor 更正/持久性、批量关联、查询取消后连接恢复及查询计划。

## 结构判断：Depth、Locality 与 deletion test

这是 DB 持久化与读取 Module，不是 parser Module：parser selection/redaction/worker queue 在上游；此处把 run/item 归一存储、frame attach、语义读取、actor reconciliation 和孤儿清理封装在同一 DB owner 内。多个 engine caller 只需使用 `DatabaseManager` Interface，不复制 SQL、事务或关系规则。删除 `db::semantic` 后，engine worker/routes、privacy export、四个维护路径必须各自承担存储和查询知识，或需要一个新 owner 才能保持现状；deletion test 不支持拆分。

actor identity CRUD 与投影存取是可辨认的两个子职责，但目前由语义 run 的 actor assignment、aliases、不可变 observed label 与明确人工更正共同组成持久化模型。把 actor CRUD 移到另一个 Module 会保留同一 `DatabaseManager` Interface，却没有证据表明现有 callers 学习成本、耦合或变更扩散会下降；也可能把 actor identity 的关系/事务知识散到另一处。因此不因 1,402 行或“看起来像第二个 job”造拆分。收益维持为已有数据库存储/查询/清理 owner 的 Locality；不声称性能提升。

保留代价：一个较大的私有 Module 同时包含 projection 与 actor reconciliation，增加单文件导航成本；将来若 caller 或状态 owner 发生变化，再以实际跨 Module 知识外泄为据复评。

## 仅登记的行为线索

- **C141-B1 — 语义 kind 字符串映射重复**：`crates/screenpipe-engine/src/routes/search.rs:731-740` 的 `semantic_kind_name` 与 `crates/screenpipe-db/src/db/semantic.rs:1282-1291` 的 `semantic_kind_name` 均映射 Conversation/Message/Document/Task/CalendarEvent/Page 为相同字符串。`crates/screenpipe-semantic/src/context.rs:158-167` 的 `kind_label` 也有同一组标签。三者分别服务 HTTP 投影、DB 存储编码和紧凑文本渲染；现有映射一致，不代表出现了错误输出。先保留各自合同；未来若统一，须验证存量数据、HTTP 和渲染兼容，不能据重复片段直接共用 DB 编码。此为跨 crate 知识重复线索，本次不统一、不修改。
- **C141-B2 — actor 查询读连接保护不一致**：语义 context 的 `get_frame_semantic_context`、`search_semantic_context`、`count_semantic_context` 使用 `acquire_search_read`；`search_semantic_actors:607-640`、`get_semantic_actor:643-661` 及其 `hydrate_semantic_actors:863-907` 直接使用 `self.pool`。`acquire_search_read` 经 `storage::snapshot::search(&self.pool)` 复用 request snapshot，或取得带取消 token 和查询截止时间的读连接；不是独立物理连接池。actor 读取未经过这一层保护，不表示普通池完全没有 timeout，也未证明会卡死。`semantic_storage_test` 的四个 timeout case 只针对 selection/count/frame/items，不测 actor search/get/hydration。记录为既有机制差异与覆盖缺口，不在 keep 复核中改变行为或断言。

## 本次窄合成运行

原始输出：[`c141-storage-checks-02.log`](c141-storage-checks-02.log)。固定环境事实记录于日志开头：worktree 根、HEAD、分支、semantic.rs blob、与 Master-2 无漂移、Rust/Cargo 版本、显式环境和隔离策略。既有 `block v0.1.6` future-incompatibility warning 原样保留。

| 命令 | 结果 |
|---|---|
| `cargo test --offline --locked -p screenpipe-db --test semantic_storage_test -- --test-threads=1` | exit 0；13 passed、0 failed、0 ignored |
| `cargo test --offline --locked -p screenpipe-db --lib db::semantic::parsed_sync_index_tests::parsed_sync_does_not_scan_unparsed_capture_history -- --exact --test-threads=1` | exit 0；1 passed、0 failed、0 ignored |

两条命令通过单个独占文件句柄顺序运行；`sandbox-exec` 禁止网络，使用稳定 1.98、已有 target/cache、临时 HOME/TMPDIR/data 与显式环境白名单。fixtures 为内存 SQLite或临时 SQLite 文件，不访问真实录制、媒体文件、loopback 或 login shell。该窄运行只支撑结构复核，不是 C141 候选 acceptance passed，也不是冻结 exact 合同。

## 失败尝试、复验入口与证据保留

- 首次 `sh docs/refactoring/evidence/c141-storage-checks.sh` 因手写 Seatbelt profile 括号不闭合，`sandbox-exec` 退出65；Cargo未启动，两组测试均未运行。原始 [`c141-storage-checks.log`](c141-storage-checks.log) 保留1033字节，SHA256=`efd39e25157589103192b47ece75f729c50207c7e1aa53251b1df05e824870f3`。失败不是 Rust/SQLite 测试失败，也不计为成功运行轮次；旧版脚本未单独冻结，不能声称最终脚本复现该语法错误。
- 修正后入口为 `sh docs/refactoring/evidence/c141-storage-checks.sh docs/refactoring/evidence/c141-storage-checks-02.log`（exit0）。脚本只读加载050原字节的 `sandbox_profile`，重用已验证规则生成函数；不执行050测试/freeze，不修改任何050材料。最终脚本用单个 `open('x')` 句柄，拒绝覆盖日志。再次执行应指定新日志文件；入口绑定本轮完整基线，后续源码/主线已漂移时应停止重新评估，不能悄悄回写旧证据。
- 成功日志 SHA256=`1fb60e1bd8092f40812659142699c9bc09add472b96d7cf77e4c3d17f058d6a2`；日志明确两条exit0、13+1成功项和单次RESULT。含计时的四项取消回归此次单轮通过，不宣称长期稳定或性能基准。
- 全量 `git diff --cached --check` 返回2，仅失败日志第5/17行原始行尾空格和末尾空行；刻意保留原始输出，没有清理或覆盖。其余五个交付路径的限定同命令返回0。初次文件暂存检查因此中止，修正文档后重新暂存；不把限定通过写成全量通过。

## 未运行与剩余范围

真实数据库与 Hybrid、App/native、Windows/Linux、多平台、性能/负载、完整隐私/PII/权限链及真实录制均未验收。C141 候选顶层 acceptance 保持 not-run，implementation 保持 not-started，integration 保持 not-integrated；C141 reviewed + keep 只结束此项职责结构复核。C134/C140局部切片不关闭 C141。039 全轮仍未完成。
