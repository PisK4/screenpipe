# G03 只读调查：DB 单 writer、SQLite coordinator 与录制配置

## 结论摘要

| 候选 | 路径 | 当前 blob | 结论 | 主要理由 |
|---|---|---|---|---|
| R04 | `crates/screenpipe-db/src/write_queue.rs` | `3e60346365b4a0ded7ba6b7b88883343c71df797` | **保持单一模块** | submit→drain→batch→commit→升级/health 是一个事务与故障合同；拆开会把升级阈值与它依赖的 batch outcome 分类分开，且会撞上仓库级架构断言 |
| C215 | `crates/screenpipe-sqlite-coordinator/src/lib.rs` | `53803f7d02cb1d7ff133ea6f7837926a8b3a908a` | **保持** | 进程级五张表（lock/owner/fault/transition/runtime）由以 TRANSITIONS 为外层串行化闸门的同一组步骤维护；拆开只增再导出，不减少调用方知识 |
| C216 | `crates/screenpipe-sqlite-coordinator/src/quarantine.rs` | `e48411aaff3b4e6ae06e07713b992a570f766460` | **保持** | 标记文件的命名、原子写、fsync、身份比对与回滚是一个不可分的持久化合同；已是独立文件 |
| C112 | `crates/screenpipe-config/src/recording.rs` | `cb78267f58922527cd7d47c00cd647b29a3b67fc` | **保持**（结构体不拆） | `RecordingSettings` 同时是 store.bin/TOML/TS 绑定的物理 schema；拆结构体即行为变更。仅 `legacy deserializer` 或默认函数存在可选的低收益内聚整理 |

四份文件在本轮基线 `e7203685b6f933116be7a5f9f825b653c775f163` 与当前 HEAD 上 blob 完全一致。**本报告全部结论是静态结构判断，不是功能正确性认证，也没有执行任何产品验证。** 未发现可确认为 bug 的行为，只登记线索（见 §5）。

## 1. 基线、漂移与证据级别

- 调查日期：2026-11-25。
- 指定的实施基线：`e7203685b6f933116be7a5f9f825b653c775f163`（下文记 I）。
- 报告目标 worktree：`feature/refactor-control`。调查开始时 HEAD 为 `e55dc9576335d44226bd9ab2efc12c751c53f7b4`（C00 总控提交）；写报告前 HEAD 已被并行工作推进至 `72a6daa11c6ce34d4b3940bcd7499e8071c973a6`。两次 HEAD 都是观测值，不是本调查产生的提交。
- `git diff e7203685b HEAD -- crates apps packages` 为空；`git diff --name-only e7203685b HEAD` 只有 `docs/refactoring/README.md`、`docs/refactoring/queue.json` 与两份既有 evidence 文档。也就是说，**当前 HEAD 的产品代码与 I 逐字节相同**，行号可直接对 I 使用。
- 四个目标文件的 `git hash-object` 与 `git rev-parse HEAD:<path>`、I 的 blob 三者一致：

| 文件 | blob | 总行数 | 生产／内嵌测试分界 | 内嵌测试数 |
|---|---|---|---|---|
| `crates/screenpipe-db/src/write_queue.rs` | `3e60346…` | 4026 | 1–2646 / 2647–4026 | 37 |
| `crates/screenpipe-sqlite-coordinator/src/lib.rs` | `53803f7…` | 878 | 1–605 / 606–878 | 14 |
| `crates/screenpipe-sqlite-coordinator/src/quarantine.rs` | `e48411a…` | 882 | 1–662 / 663–882 | 12 |
| `crates/screenpipe-config/src/recording.rs` | `cb78267…` | 1709 | 1–1119 / 1120–1709 | 29 |

- 相关依赖文件的当前 blob 一并核对，行号按此引用：`crates/screenpipe-db/src/db/setup.rs` `9cf8b899…`、`crates/screenpipe-db/src/db/mod.rs` `8464e3cc…`、`crates/screenpipe-db/src/sqlite_error.rs` `5c57d682…`、`crates/screenpipe-sqlite-coordinator/src/verification.rs`（295 行）。
- 039 历史研究通过 `git show 14b02b634:specs/039-large-file-navigation/evidence/review-notes.md` 读取，仅作来源；不把其中的行数/建议当本轮结论。039 对 R04 的建议（拆 `types/health/execute`）在本报告 §2.6 单独评估。
- **未执行**：未跑 `cargo`/`bun`/任何 build 或测试，未运行 failpoint、VM、真实 SQLite 故障注入，未启动 App/引擎/采集，未读真实录制或凭据，未访问外部服务，未修改产品源码，未提交。`src-tauri` 原生侧只做了静态引用阅读，未运行封装脚本。

## 2. R04 `crates/screenpipe-db/src/write_queue.rs`

### 2.1 实际职责与源码位置

| 区段 | 行号 | 职责 |
|---|---|---|
| sleep/wake 暂停 | 38–61 | 进程级 `WRITE_PAUSED` + `Notify`；`request_write_pause/resume` 可跨线程调用 |
| 磁盘 I/O 楔死升级常量 | 63–142 | 计数、墙钟、refire、healthy streak；contention 有独立更长预算 |
| `FatalRunEscalation` | 144–242 | 纯状态机：fatal run 何时清、何时触发 hook |
| 错误合同 | 244–291 | 稳定消息常量与 `is_write_lock_contention` / `is_write_pool_starved` / `is_retryable_write_stall` |
| batch 结果与时延 | 293–319 | `BatchOutcome` 四态；semaphore 30s、pool 5s |
| `WriteQueueHealth` | 321–467 | 原子计数、degraded、hard-fault latch、recovery epoch、路径绑定 |
| 重启 hook | 469–520 | `DatabaseRestartReason`、hook 类型、slot 与一次性 hard-fault 投递 |
| capture 池策略 | 522–534 | `idle_timeout(None)` + `max_lifetime(None)` |
| drain 选项 | 536–576 | admission gate、health、阈值、时延、shutdown token |
| 写入 DTO | 580–895 | `WriteOp`（25 个变体）、`PipeBindValue`、`FrameBatchWindow`、`UiEventWrite`、`SyncTable`、`WriteResult`、`PendingWrite` |
| 句柄与启动 | 897–955 | `WriteQueue::submit`；`spawn_write_drain[_with]` |
| drain 主循环 | 957–1170 | `recv_many`、pause 门、四态分派、hard-fault 关闭、shutdown 尾批 |
| 批事务 | 1172–1542 | semaphore→admission→连接→`ROLLBACK`→`BEGIN IMMEDIATE`→逐条执行→`COMMIT`/`ROLLBACK`→回送结果 |
| 单条 SQL | 1544–2406 | 每个 `WriteOp` 的 SQL 与结果映射 |
| UI 行 / 错误回送 / 分类器 | 2410–2536 | `insert_ui_event_row`、`send_error_to_all`、`is_connection_error` 等（多数转调 `sqlite_error.rs`） |
| 运行时文件恢复 | 2538–2643 | `ensure_db_parent_dir`（mountpoint 安全）、`ensure_db_openable`（重建空文件） |
| 测试 | 2498–2501（test-only helper）、2647–4026 | 状态机、真实 drain、真实 SQLite 锁、错误变体、CantOpen |

### 2.2 Interface

- 进程内公开面只有 `WriteQueue::submit(&self, WriteOp) -> Result<WriteResult, sqlx::Error>`（905–916）；`WriteQueue`、`WriteOp`、`WriteResult`、`PendingWrite` 全部是 `pub(crate)`（583、877、892、899）。外部 crate 不能构造第二个 writer。
- crate 外真正的 interface 是 `crates/screenpipe-db/src/lib.rs:79–84` 的再导出：`request_write_pause/resume`、三个分类谓词、`DatabaseRestartHook/Reason`、`PersistentFailureHook`、`SyncTable`、`WriteQueueHealth`、两条稳定消息常量。`pub mod write_queue`（`lib.rs:42`）另外让 engine 直接引用 `PipeBindValue`（`crates/screenpipe-engine/src/pipe_store.rs:94,115,140,264,296,336`、`meeting_summary/finalizer.rs:273`）。
- caller 全部经 `DatabaseManager` 的语义方法：`db/audio.rs:41,403,510`、`db/frames.rs:80,753,795,974`、`db/accessibility.rs:493,518,537`、`db/write_ops.rs`（sync/compact/pipe 等十余个入口）。外部只消费 health/hook/暂停/分类谓词：`screenpipe-engine/src/sleep_monitor.rs:585,642`、`ui_recorder.rs:1205`、`routes/health.rs:1947`、`bin/screenpipe-engine.rs:865`、App `main.rs:1769–1771`、`recording.rs:1483–1487`、`recording/db_wedge.rs:130–149`、`e2e/seeds.rs:761–827`。
- `submit` 会 `await` mpsc send（906–913）：通道容量 4096 只是缓冲，背压最终会到达调用方；文件头注释“without backpressure reaching capture threads”（34–36）与 `await` 语义存在措辞差异，但 caller 若在 spawn 中提交则确实不阻塞采集线程。登记为线索，不判 bug。

### 2.3 Depth

Depth 高且集中：一个 `submit` 隐藏了批量合并、进程级 semaphore、admission gate、遗留事务清理、`BEGIN IMMEDIATE` 的有界重试、commit 失败时的连接 detach、per-row 与 connection 错误分层、硬故障 latch、四类升级状态机、shutdown 尾批。caller 只需提交 typed op 并处理 `sqlx::Error`。这是典型的深模块，不是转发层。

### 2.4 Locality

- 写入合同的知识（哪类错误可重试、commit 失败必须 detach、hard fault 后不得尾批、谁拥有重启）全部落在本文件，caller 不复制这些判断；`ui_recorder.rs:1205` 只用 `is_retryable_write_stall` 决定日志级别，正是 locality 生效的证据。
- 弱点：同一文件同时承载 DTO/SQL、事务编排、故障策略、health 观测与两个运行时文件恢复 helper，阅读时必须整段理解；但这属于“模块偏大”，不是“知识泄漏到 caller”。

### 2.5 Deletion test

删除本模块会迫使 `db/audio.rs`、`db/frames.rs`、`db/write_ops.rs`、`db/accessibility.rs` 各自重建批量、事务、重试、故障分类，或引入第二个 writer；`sleep_monitor` 的暂停、`health` 路由的观测、App 的重启 hook 也失去唯一来源。复杂度不会消失，只会扩散，且直接违反“SQLite 单 writer”与“录制写入不被后台阻塞”的合同。

### 2.6 结构结论：保持；可选有界片与代价

**结论：保持单一模块。** 理由：

1. `BatchOutcome` 的产生（1193–1542）与消费（1041–1146）是同一状态机；把 escalation/health 移到别处，会把“哪种失败算 contention/fatal/hard fault”与“达到什么阈值请求重启”拆到两个文件，评审时必须来回跳转，locality 反而下降。
2. `WriteOp` 的 25 个变体与 `execute_single_write` 的 SQL（1544–2406）是同一张映射表的两半；拆 `types.rs` 只增加 `use` 与可见性，不减少任何知识。
3. 仓库有源码级架构断言：`crates/screenpipe-db/tests/sqlite_architecture_invariants_test.rs:98–101` 直接读取 `src/write_queue.rs` 源文本，要求包含 `.idle_timeout(None)`、`.max_lifetime(None)` 且不含 `sqlx::Sqlite::create_database(`。移动 `capture_pool_options` 必须同批改这个测试，否则 CI 失败——这是拆分必须先解决的协调成本。

**可选有界片（不推荐现在做，仅记录）**：把纯状态机 `FatalRunEscalation`（144–242）连同其相关单测（约 10 个）移入 `write_queue/health.rs`，drain/execute 留在原文件。收益是“故障升级规则”可单独阅读；代价是：(a) 它需要 `WriteQueueHealth` 与 drain 的 outcome 才能完整理解，单看文件会误以为可独立修改；(b) 测试 `a_stuck_write_coordinator_is_escalated_by_the_real_drain_loop`（2806–2877）跨两处；(c) 总行数不降，只是搬家。若未来做，需保持 `pub(crate)` 可见性与 `#[cfg_attr(not(test), allow(dead_code))]` 的 `execute_batch`（1172–1191）测试入口。

### 2.7 caller / 测试路径

- 生产 caller：见 2.2。直接 writer 的旁路只有 `DatabaseManager::coordinated_writer()`（`db/setup.rs:110–116`），供 checkpoint、storage、redact 等后台任务使用，不经本队列但共享同一 semaphore。
- 测试：`write_queue.rs:2647–4026`；`crates/screenpipe-db/tests/sqlite_architecture_invariants_test.rs`；`tests/support/writer_recovery.rs:1–140`（真实 `DatabaseManager` + 池饥饿 + 重启 hook）；`src/failpoint_vfs.rs:404–560`（真实 IOERR/磁盘满）；`tests/wal_chaos_e2e_test.rs`、`tests/close_severs_connections_test.rs:86–120`、`tests/fts_contention_test.rs`。**全部未运行。**

## 3. C215 `crates/screenpipe-sqlite-coordinator/src/lib.rs`

### 3.1 实际职责与源码位置

| 区段 | 行号 | 职责 |
|---|---|---|
| 模块再导出 | 16–32 | `quarantine`/`verification` 的公开函数与类型 |
| 全局注册表 | 34–41 | 五张 `OnceLock<Mutex<HashMap<...>>>`：write locks、manager owners、hard faults、transitions、runtime check |
| `SqliteWritePool` / `SqliteWritePermit` | 43–112 | 只有持 permit 才能拿到 pool；`lock()` 10s 超时 + 可选 admission gate |
| manager lease | 124–199 | 进程内 owner map + `<db>.owner` 文件的 fs2 排他锁；`Drop` 释放 |
| 硬故障分类 | 201–253 | 扩展码 `code & 0xff ∈ {10,11,13,26}`，消息兜底 |
| 硬故障 latch | 255–320 | 递增 transition、首码留存、关闭共享 semaphore、持久化 pending 标记 |
| 查询 | 322–371 | `sqlite_hard_fault_latched`（仅内存） vs `registered_sqlite_hard_fault`（含 durable 标记提升） |
| 验证 token | 373–437 | 快照 identity/revision/incidents；`verify_token_current` 三重重验 |
| 验证结论 | 439–500 | `quarantine_verified_sqlite_generation`、`admit_verified_sqlite_generation` |
| 已验证隔离 | 502–526 | `persist_verified_sqlite_quarantine` |
| runtime identity | 528–571 | 一次性 `sqlite3_libversion*`，拒绝 < 3.51.3 |
| 写锁注册 | 573–604 | 按 canonical path 返回同一 `Arc<Semaphore>`；已 fault 则 `close()` |
| 测试 | 606–878 | 写能力、路径别名、故障存活、验证失效、跨进程 pending、runtime |

### 3.2 Interface

- 公开面较大但语义单一：每个函数只做协议的一步（分类、latch、读状态、开始验证、给结论、承认新代）。`SqliteWritePool` 是“写入能力”的显式凭证：`pool()` 只在 permit 内可用，迫使后台 worker 加入同一协调器。
- 消费方：`screenpipe-db` 的 `setup.rs:110–116,136,163,167,219,229`、`recovery.rs:109–121`、`storage/in_place.rs:78,129–131,330`、`storage/lifecycle.rs:430,456,981,1289`、`storage/sealing.rs`、`storage/bulk/lifecycle.rs`、`db/source_identity.rs`；`screenpipe-secrets/src/store.rs:113,127,138,156,224,294,504,844`；`screenpipe-redact` 两个 worker 用 `SqliteWritePool`；SDK 测试 `packages/sdk/recorder-core/tests/sqlite_coordinator.rs:9–11` 直接 import `sqlite_write_lock`、`verify_sqlite_runtime`、`FIRST_WAL_RESET_SAFE_SQLITE`。
- `SqliteWritePool::standalone`（84–88）为独立/测试数据库建私有 `Semaphore::new(1)`。生产 `redact` 路径走 `new_with_writer` + `db.coordinated_writer()`（`screenpipe-engine/src/routes/privacy_release.rs:392,493,545`、App `diagnostic_logs.rs:687`）；`Worker::new`/`ImageWorker::new` 的 standalone 只在 redact 集成测试与未使用的默认构造中出现。登记为线索（§5）。

### 3.3 Depth

中等偏高：每个函数都很短，但组合起来隐藏了跨进程锁（fs2）、路径 canonical 化、生成号（transition revision）、故障与标记的双向同步（内存表 ↔ 磁盘标记）、以及“旧 semaphore 永不重开”的准入规则。调用方只需要“拿 permit / latch / 验证 / 承认”，不需要理解五张表的关系。

### 3.4 Locality

- 好处：路径别名、`<db>.owner`、扩展码分类都只在此处，`screenpipe-db/src/sqlite_error.rs:6,31,35` 只是薄转发。
- 弱点：五张全局表的**持有组合**没有类型保护，只靠函数调用顺序与注释。实际是两条持锁关系，不能概括成单一全序（已核对 `lib.rs:266–319`、`473–499`）：
  - `latch_sqlite_hard_fault`：全程持有 `SQLITE_TRANSITIONS`；在 `SQLITE_HARD_FAULTS` 上短临界区写入 tombstone 后立即释放，**之后**才去取 `SQLITE_WRITE_LOCKS`，因此不同时持有 faults 与 locks。
  - `admit_verified_sqlite_generation`：先持有 `SQLITE_TRANSITIONS` 与 `SQLITE_WRITE_LOCKS`，**再**取 `SQLITE_HARD_FAULTS`，即同时持有 locks 与 faults。
  两者中间的取锁顺序相反；共同点是 `TRANSITIONS` 作为最外层串行化闸门，跨表状态变更都在其内完成。按当前代码未发现“持有 HARD_FAULTS 再取 WRITE_LOCKS”的路径，因此未见环；但任何改变这两条持有关系、或新增跨表取锁的改动都必须重新做锁序复核。这是需要写进不变合同的隐式规则，登记为线索。
- 三个不同的 writer 等待预算并存：`SqliteWritePool::lock` 10s（67–80）、`DatabaseManager::begin_immediate_with_retry` 10s（`db/setup.rs:1006–1017`）、队列 batch 30s（`write_queue.rs:316–319`）。不是缺陷，但排查超时日志时需要知道它们不是同一常量。

### 3.5 Deletion test

删除本 crate 会迫使 `screenpipe-db`、`screenpipe-secrets`、`screenpipe-redact` 各自实现 canonical path、共享 semaphore、manager lease、扩展码分类与验证/准入协议；这些正是 2026 年多次 corruption 事故后收敛出来的单 writer 规则，复杂度不会消失，且会产生多个互不认识的 gate。

### 3.6 结构结论：保持；可选有界片与代价

**结论：保持。** 已有 `quarantine.rs` 与 `verification.rs` 两个子模块承担文件持久化与健康检查，`lib.rs` 剩余部分都是“进程级协调”，继续拆只会把同一协议切碎。

**可选有界片（低收益，不推荐现在做）**：把 runtime identity（`SqliteRuntimeIdentity` 114–118、`sqlite_runtime_string` 528–537、`verify_sqlite_runtime` 539–571、`FIRST_WAL_RESET_SAFE_SQLITE` 34）移入 `runtime.rs`。它与其他状态无交互，且 SDK 测试只依赖 crate 根再导出。收益约 60 行可独立阅读；代价是再导出与文档 churn，且 `SQLITE_RUNTIME_CHECK` 的 `OnceLock` 语义必须原样保留（一次失败永久缓存）。不值得作为独立切片。

### 3.7 caller / 测试路径

- 生产 caller：见 3.2。测试：`lib.rs:606–878`（14 个）、`crates/screenpipe-db/tests/quarantine_self_heal_test.rs`、`tests/physical_disk_full_vm_test.rs`、`tests/hybrid_recovery.rs`、`packages/sdk/recorder-core/tests/sqlite_coordinator.rs`。**全部未运行。**

## 4. C216 `crates/screenpipe-sqlite-coordinator/src/quarantine.rs`

### 4.1 实际职责与源码位置

| 区段 | 行号 | 职责 |
|---|---|---|
| 常量与 identity 类型 | 15–58 | 三个后缀、schema v1、`SqliteFileIdentity`（Unix dev/inode、Windows volume/file index、Portable） |
| 路径规则 | 60–124 | memory URI 识别、`canonical_database_path`、后缀路径、marker/pending 路径与存在性 |
| pending 读取/持久化 | 126–203 | 校验 schema 与 canonical 路径；reserve→pending 原子 rename；保留首次故障码与 identity |
| 已验证损坏 | 190–216 | `persist_verified_damage`（仅内部）、`sqlite_confirmed_corruption_exists`（要求 identity 匹配当前文件） |
| 文件身份 | 218–266 | 平台相关 metadata |
| 原子写 | 268–329 | 临时文件 `create_new`→write→fsync→rename→fsync parent；失败清理临时文件 |
| reserve | 331–369 | 健康时预分配；身份过期则重建；记录 `new_database` |
| marker 读取 | 371–404 | malformed/schema/path 不匹配一律 Err（fail closed） |
| 事件快照/归档 | 406–441 | 读 marker+pending 原始字节；归档到 `.verified-<ts>-<pid>-<seq>`，fsync 失败回滚 |
| 遗留 writer | 443–504 | `persist_sqlite_quarantine`：先激活 reserve，再写详细 payload；失败时返回 reserve |
| 归档已解决隔离 | 506–564 | 只允许“已验证的替换代”，拒绝同代/禁代；删除 reserve |
| 遗留 self-heal 提示 | 566–594 | 仅诊断提示，非修复依据 |
| 同代 self-heal | 596–661 | 与上者相反：要求 installed identity == marker identity，拒绝 confirmed damage |
| 测试 | 663–882 | memory URI、reserve、跨进程持久化、身份变化、malformed、两个 resolve 的相反合同 |

### 4.2 Interface

全部是“路径进、结果/标记出”的纯函数式 I/O 面，没有全局状态（只有临时文件序号 `TEMP_FILE_SEQUENCE`）。调用方：coordinator `lib.rs`（内部）、`screenpipe-db/src/recovery.rs`、`db/setup.rs:167,219`、CLI `screenpipe-engine/src/cli/db.rs:1075,1553`（生产恢复路径），以及 App `db_recovery_notifications.rs`、`tray.rs` 的测试。

### 4.3 Depth

高：调用方只需“prepare reserve / persist pending / persist verified / read / archive”，内部隐藏了原子性、fsync、身份比对、reserve 回退、两个 resolve 的相反语义。尤其是 `archive_resolved_sqlite_quarantine`（新代才可解决）与 `resolve_verified_sqlite_quarantine`（同代才可解决）的**故意相反**合同，如果拆散或合并会直接改变安全语义。

### 4.4 Locality

很高：所有“标记文件长什么样、写到哪里、怎么原子落盘”的知识都在这一个文件。caller 不解析 JSON，也不拼后缀。

### 4.5 Deletion test

删除后，`lib.rs` 的 latch、`recovery.rs` 的验证、CLI 的 repair 都要各自实现原子 JSON + fsync + 身份匹配；复杂度不会消失，且很容易出现“某条路径没有 fsync”的静默退化。

### 4.6 结构结论：保持

**结论：保持。** 这是全仓少见的“已经是正确粒度”的持久化模块。三个候选内部切片都不划算：

- `identity.rs`：`SqliteFileIdentity` 被 `verification.rs`、`lib.rs`、marker 序列化、CLI 共用；拆出只增加再导出。
- `legacy.rs`：`persist_sqlite_quarantine` 与 `archive_resolved_sqlite_quarantine` 虽名为“legacy”，但后者是 CLI 生产恢复的最终一步（`cli/db.rs:1075,1553`），不能按“遗留”移走。
- `resolve.rs`：两个 resolve 必须并排阅读才能看出相反合同，拆开反而危险。

### 4.7 行为线索（只登记）

- `persist_sqlite_verification_pending` 在 pending 已存在时直接返回（162–164）：第二次故障码不会覆盖第一次。这与 `lib.rs` 测试“first hard fault remains source of truth”一致，是刻意不变合同。
- `archive_verified_incidents` 逐文件 rename+fsync（424–441）；若第二个文件 fsync 失败，第一个已归档，整体只回滚当前文件。属部分归档，未发现消费方因此误判（admission 之后还会清空内存表），登记待故障验收。
- `resolve_verified_sqlite_quarantine` 不删除 reserve（对比 `archive_resolved_sqlite_quarantine:552–562`）。下次 `prepare_sqlite_quarantine_reserve` 会因身份过期重建（347–360），所以不是泄漏；登记为“self-heal 后 reserve 仍在”的观察。
- `sqlite_quarantine_exists` 用 `symlink_metadata`（444–447），符号链接也算存在，fail closed；符合安全方向。

### 4.8 caller / 测试路径

- 生产：`cli/db.rs:1075,1553`、`db/setup.rs:167,219`、`recovery.rs`、coordinator `lib.rs`。测试：`quarantine.rs:663–882`、`lib.rs:606–878`、`crates/screenpipe-db/tests/quarantine_self_heal_test.rs`、`physical_disk_full_vm_test.rs`、App `db_recovery_notifications.rs`/`tray.rs` 的测试段。**全部未运行。**

## 5. C112 `crates/screenpipe-config/src/recording.rs`

### 5.1 实际职责与源码位置

| 区段 | 行号 | 职责 |
|---|---|---|
| 常量与 fps 校验 | 9–30 | 截图采样默认 2、原生 timescale 上界 |
| legacy 反序列化 helper | 32–60 | `userId: null` → 空串；`monitorIds` 字符串/数组双形 |
| `VocabEntry` | 62–108 | 裸字符串/结构体双形，向后兼容 store.bin |
| `ScheduleRule` / 星期 | 110–155 | 数字或英文星期名 → 0=Mon..6=Sun |
| 枚举 | 157–205 | `AecMode`、`SemanticContextMode`（含两个 `includes_*`）、`RecordingDetail` |
| 隐私规则类型 | 207–286 | `DomainRule`、`UrlRule`；非法结构化规则 → 空域名 sentinel（fail closed） |
| `RecordingSettings` | 288–898 | 85 个 `pub` 字段，全部 camelCase；`#[serde(default)]` 整体默认 |
| 派生方法 | 900–934 | `timeline_cache_disabled`、`effective_user_id/user_name`、`effective_aec_flags` |
| `Default` | 936–1027 | 环境相关的引擎默认（`detect_tier` + `best_engine_for_platform`） |
| 默认函数 | 1029–1118 | 输入采集、PII、HD、列白名单等 |
| 测试 | 1120–1709 | 默认、宽读、legacy shape、flatten、隐私 sentinel、TOML/JSON round-trip |

### 5.2 Interface

`RecordingSettings` 是全仓录制配置的**物理 schema**，不是普通 Rust 结构：

- App：`SettingsStore` 用 `#[serde(flatten)]` 嵌入（`apps/screenpipe-app-tauri/src-tauri/src/store.rs:1433–1434`），因此 store.bin 的顶层键就是这 85 个字段；App 默认覆盖在 `store.rs:2011–2020`。
- CLI：`persistence.rs` 的 `load_toml/save_toml` 直接序列化该类型（`load_toml` 被 `cli/mod.rs:1310` 使用）。
- 引擎：`RecordingConfig::from_settings`（`crates/screenpipe-engine/src/recording_config.rs:281–420`）是唯一的“扁平字符串 → 类型化引擎配置”转换点。
- 前端：`specta::Type` 使 `SettingsStore` 导出为 TS（`apps/screenpipe-app-tauri/lib/utils/tauri.ts:3352`），85 个字段进入生成绑定；前端默认值另在 `lib/hooks/use-settings.tsx:738,742,793`。

因此任何字段重命名、拆分或 `serde` 形状变化都是跨语言、跨持久化格式的行为变更，不是结构整理。

### 5.3 Depth

中等。字段本身是数据，但自定义 deserializer 隐藏了真实规则：legacy 双形、宽读（未知字段忽略）、隐私规则 fail-closed sentinel、fps 原生边界。这些规则如果外移，每个入口（store.bin、TOML、TS）都得重复。

### 5.4 Locality

- 优点：录制配置的字段与解析规则集中一处，`flatten` 让 App/CLI/引擎共享同一类型。
- 弱点：同一文件混了五类知识：schema、legacy 迁移、隐私 fail-closed、默认策略、派生 getter。默认策略还在三处重复：本文件 `Default`、App `store.rs:2011–2020`、前端 `use-settings.tsx`。这是真实的跨文件重复，但 039 R07 已指出“新装/已有 store 优先级不同”，不能直接判 bug。
- 注释漂移：670、680、716、741 行仍写“enterprise builds / consumer builds”默认，但代码默认是无条件值（`default_disable_input_capture()=true`、`default_ai_pii_redaction()=false`），与 `defaults.rs` 及本地版记忆不一致。登记为文档线索。

### 5.5 Deletion test

删除本模块会迫使 App store、CLI TOML、引擎、TS 绑定各自声明 85 个字段并复制所有 deserializer；复杂度不会消失，且漂移风险极高。即使只拆结构体，也会改变 store.bin/TOML/TS 的物理形状，属于行为变更而非重构。

### 5.6 结构结论：保持；可选有界片与代价

**结论：保持 `RecordingSettings` 为单一扁平结构体，不拆字段。** 这不是“文件太大所以不拆”，而是 interface 本身就是持久化与跨语言契约。

**可选有界片（低收益；本次只读调查未执行，若后续选择须走独立有界 SDD 与本地验证）**：

1. 把 legacy 反序列化与 sentinel 类型移入 `recording/legacy.rs`：`deserialize_null_user_id_as_default`、`deserialize_monitor_ids`、`VocabEntry` 的 `Deserialize`、`deserialize_day_of_week`、`deserialize_domain_rules_fail_closed`、`deserialize_url_rules_fail_closed`、`invalid_domain_rule`，约 200 行。`RecordingSettings` 字段继续引用这些函数；`pub use recording::*` 保持导出不变。收益是可把“向后兼容输入形状”与“当前 schema”分开读；代价是测试迁移与模块跳转，且这些函数必须与字段同文件才能看出为何存在。
2. 把 `default_*` 函数移入 `defaults.rs`：该文件已有平台/tier 默认，语义更近；`pub use defaults::*` 使 `default_experimental_meeting_piggyback` 等导出路径不变（App `store.rs:2317` 依赖它）。代价是 `default_pii_redaction_columns` 与 `screenpipe-redact` 的“KEEP IN SYNC”注释（1087–1094）会离字段更远，需要保留交叉引用。

两个切片都不改变 interface，但都不解决任何已确认问题；**在没有具体阅读/维护痛点前，保持原样更符合“不按行数拆”的规则。**

### 5.7 行为线索（只登记，未确认 bug）

- `deserialize_screenshot_frame_rate`（18–30）对已存在的 `0` 或超界值返回反序列化错误，`#[serde(default)]` 只在字段缺失时生效；若某历史 store 曾写入 `screenshotFrameRate: 0`，整个 `RecordingSettings`（进而整个 `SettingsStore`）会解析失败。字段较新、未找到写入 0 的生产路径，故仅登记。
- `timeline_cache_disabled()`（903–905）把 `disable_timeline || disable_screenshots || disable_vision` 合成一个值；引擎 `from_settings` 用它赋给 `disable_timeline`（`recording_config.rs:305`）。即“只关截图”在引擎侧也会关闭 timeline 缓存，而 App 端 `store.rs:2466–2488` 又单独读写 `disable_timeline`。这是跨文件的语义合流，是否符合预期需产品确认。
- `Default` 调用 `detect_tier()` 与 `best_engine_for_platform`（941–942），默认值与运行硬件相关；`default_round_trips_through_json`（1191–1197）只证明同机往返，不证明跨机器稳定。任何断言具体引擎字符串的测试都可能平台相关。
- `audio_capture_mode` 的注释（318–328）说 "disabled" 映射到 `disableAudio = true`，实际转换在 `RecordingConfig::from_settings`（`recording_config.rs:299–300`）完成；本文件只存字符串。登记为“注释描述的规则不在本文件实现”。

## 6. 跨项合同与背景写入边界

以下事实在四项之间共享，写入任何切片前必须原样保留：

1. **单 writer**：capture 的 `DatabaseManager` 通过 `sqlite_write_lock(path)` 拿到进程级 semaphore（`db/setup.rs:229`）；checkpoint（`db/maintenance.rs:1572–1607`）、compact（`maintenance.rs:1773`）、storage bulk/sealing/in-place、redact worker 都经 `coordinated_writer()`（`db/setup.rs:110–116`）或 `SqliteWritePool` 加入同一 lane。队列自身也持有同一 semaphore（`write_queue.rs:1203–1229`）。
2. **录制不被后台阻塞**：队列有 4096 容量缓冲，`submit` 只在通道满时等待；后台维护（VACUUM/checkpoint/backup）会合法长时间持有 semaphore，队列把它识别为 `Contention` 而非故障，只有超过 60 批或 30 分钟才请求重启（`write_queue.rs:99–142`）。
3. **故障是代际终止**：IOERR/CORRUPT/FULL/NOTADB 后不重试同代，关闭所有旧 semaphore、写 pending 标记、由 owner 重建（`lib.rs:255–320`、`quarantine.rs:151–203`、`write_queue.rs:1120–1145`）。
4. **权限/隐私**：`quarantine.rs` 的 marker 读取一律 fail closed；`recording.rs` 的非法隐私规则变成空域名 sentinel，由运行时编译器拒绝采集，而不是丢弃规则后放宽。
5. **不新增 writer**：任何把 `WriteOp` 执行拆成多个独立 worker、或给后台任务 `standalone` pool 的改动，都违反 `crates/screenpipe-db/src/lib.rs:18–27` 的 crate 级 non-negotiable。

## 7. 可选有界片与离线验证建议（均未执行）

| 候选 | 可选切片 | 预期收益 | 代价 / 阻塞 | 建议的离线验证（未执行） |
|---|---|---|---|---|
| R04 | `write_queue/health.rs` 收 `FatalRunEscalation`（144–242）+ 其单测 | 升级规则可单独阅读 | 与 drain outcome 分离；需同批处理架构断言 `sqlite_architecture_invariants_test.rs:98–101`；总行数不降 | `cargo test -p screenpipe-db write_queue`；`cargo test -p screenpipe-db --test sqlite_architecture_invariants_test`；`cargo test -p screenpipe-engine ui_recorder` |
| R04 | `write_queue/types.rs` 收 DTO | 文件变短 | 只增 `use`/可见性；SQL 仍在 execute；收益低 | 同上 + `cargo check -p screenpipe-engine` |
| C215 | `runtime.rs` 收 runtime identity | 约 60 行独立 | 再导出 churn；`OnceLock` 语义需保持 | `cargo test -p screenpipe-sqlite-coordinator`；`cargo test -p screenpipe-recorder --test sqlite_coordinator` |
| C216 | 无推荐切片 | — | 拆 identity/legacy/resolve 均降低可读性或移走生产恢复步骤 | `cargo test -p screenpipe-sqlite-coordinator`；`cargo test -p screenpipe-db --test quarantine_self_heal_test` |
| C112 | `recording/legacy.rs` 收 legacy deserializer | 输入兼容规则集中 | 测试迁移；与字段同文件才看得出存在理由 | `cargo test -p screenpipe-config`；`cargo test -p screenpipe-engine recording_config` |
| C112 | `default_*` 移入 `defaults.rs` | 默认策略集中 | 需保留与 `screenpipe-redact` 的列同步注释 | 同上；App 侧 `bun run bindings:check` 属原生封装队列，**本只读轮 blocked** |

原生/App 验证（`bun run test:tauri`、`bun run bindings:check`、`build:tauri:*`）必须走 `apps/screenpipe-app-tauri` 的封装脚本，本轮未执行也未安装依赖。任何涉及 `RecordingSettings` 字段的改动还必须核对 `lib/utils/tauri.ts:3352` 的生成绑定与 `store.bin`/`config.toml` 兼容，这属于验收阻塞项。

## 8. 行为线索汇总（全部未确认，不作为 bug）

| 编号 | 位置 | 线索 | 为什么不是已确认 bug |
|---|---|---|---|
| B-G03-1 | `write_queue.rs:34–36` vs `906–913` | 注释说“不让背压到达采集线程”，但 `submit` 会 await 满通道 | caller 多在 spawn 中提交；实际是否阻塞采集需真实负载验收 |
| B-G03-2 | `write_queue.rs:378–382` | `write_pool_reopens()` 恒为 0 | 有测试显式断言 0，是保留的兼容字段 |
| B-G03-3 | `db/setup.rs:1168–1170` | `set_persistent_failure_hook` 包装丢弃 `DatabaseRestartReason`；engine bin 仍用旧接口（`bin/screenpipe-engine.rs:865`） | 兼容包装，旧 caller 只关心“失败”信号 |
| B-G03-4 | `db/setup.rs:1006–1017` + `write_queue.rs:280–283` | 直接事务的 semaphore 超时返回 `PoolTimedOut`，会被 `is_write_pool_starved` 归为 pool 饥饿 | 两类都是可重试 stall，caller 只用 `is_retryable_write_stall` |
| B-G03-5 | `lib.rs:266–319` vs `473–499` | latch 持 TRANSITIONS，短持 HARD_FAULTS 后释放，再取 WRITE_LOCKS；admit 持 TRANSITIONS+WRITE_LOCKS 后再取 HARD_FAULTS；两条路径中间取锁顺序相反，TRANSITIONS 是外层串行化 | 不构成单一锁序；当前未见环，是需保持并在跨表取锁变更时复核的隐式合同 |
| B-G03-6 | `lib.rs:67–80`、`db/setup.rs:1006`、`write_queue.rs:316–319` | 三个 writer 等待预算（10s/10s/30s）并存 | 不同层次的有意设计，非缺陷 |
| B-G03-7 | `quarantine.rs:424–441` | 多文件归档在第二个 fsync 失败时可能部分归档 | admission 随后清空内存表；需故障注入确认无用户可见影响 |
| B-G03-8 | `quarantine.rs:608–661` vs `506–564` | self-heal 不删 reserve，替换式归档会删 | reserve 会在下次 prepare 时按身份重建 |
| B-G03-9 | `recording.rs:18–30` | 已持久化的 `screenshotFrameRate: 0` 会使整个 settings 解析失败 | 未找到写入 0 的生产路径 |
| B-G03-10 | `recording.rs:903–905` + `recording_config.rs:305` | `disable_screenshots` 会经 `timeline_cache_disabled` 关闭引擎 timeline 缓存 | 可能是有意的资源节省；需产品确认 |
| B-G03-11 | `recording.rs:670,680,716,741` | 注释仍写 enterprise/consumer 默认，代码是无条件默认 | 注释漂移，非运行行为 |
| B-G03-12 | `recording.rs:941–942` | `Default` 依赖硬件检测，默认引擎字符串随机器变化 | 设计如此；仅影响断言具体字符串的测试 |
| B-G03-13 | `redact/src/worker/mod.rs:147–150`、`image/worker.rs:108–111` | `Worker::new`/`ImageWorker::new` 用 `SqliteWritePool::standalone` 建私有协调器 | 生产调用点均用 `new_with_writer` + `coordinated_writer`；`new` 只见于集成测试 |

## 9. 未读范围与未执行验证

**未读（除引用点外）**：

- `crates/screenpipe-sqlite-coordinator/src/verification.rs` 只读了前 60 行（identity 重验与 `integrity_check` 主体未逐行审阅）。
- `crates/screenpipe-db/src/storage/**`（bulk、sealing、in_place、lifecycle、reader、backup、maintenance）只读了 `SqliteWritePool`/lease 的调用行，未审阅其事务与故障路径。
- `crates/screenpipe-db/src/db/maintenance.rs` 只读了 WAL 维护与 checkpoint/compact 的持锁段；`planner_stats.rs`、`privacy_release.rs`、`privacy_exports.rs` 未审阅。
- `crates/screenpipe-secrets/src/store.rs` 只读了 open/write-lock 相关行。
- `crates/screenpipe-redact` 的 worker 执行循环未读。
- App `store.rs` 的迁移/恢复逻辑、`use-settings.tsx` 的前端默认合并、`specta_bindings.rs` 的完整导出列表未审阅。
- `docs/SQLITE_RECOVERY.md` 只读了运行时边界一节；未逐条对照实现。
- 未读 040/MCP 范围（按任务要求不重复调查）。

**未执行**：所有 cargo/bun/构建/测试/基准；`sqlite_architecture_invariants_test`、`quarantine_self_heal_test`、`wal_chaos_e2e_test`、`physical_disk_full_vm_test`、failpoint VFS、SDK coordinator 测试；真实 App/引擎启动、真实录制、真实磁盘满/IOERR/断电、Windows 身份路径；`bindings:check` 与任何原生封装脚本。**因此本报告没有任何 passed/failed 验收结论，只有 `not-run`。**

## 10. 下一步建议

1. 本轮不实施 R04/C215/C216/C112 的任何拆分；四项按“保持”记入逐项账，并附本报告路径作为调查证据。
2. 若后续需要验证“保持”是否仍成立，优先补两类离线证据（本次只读调查未执行；若后续选择，须走独立有界 SDD 与本地验证）：(a) `cargo test -p screenpipe-db` 下的写入/故障测试与 `sqlite_architecture_invariants_test`；(b) `cargo test -p screenpipe-sqlite-coordinator` + SDK coordinator 测试。两者都不需要真实录制；真实数据、安装与集成验收仍需另行授权。
3. B-G03-5（跨表锁持有关系）与 B-G03-7（部分归档）值得在未来故障注入中单独覆盖；在得到证据前不得写成缺陷。
4. 任何触碰 `RecordingSettings` 字段形状的改动都必须同时更新 `lib/utils/tauri.ts` 生成绑定、`store.bin`/TOML 兼容测试与 App 默认覆盖，属于验收阻塞而非纯结构整理。
