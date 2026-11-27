# Tasks: 搜索响应类型簇职责归位

**Input**: `specs/113-search-response-types/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `109ea29a8`（本地 `Master-2`，112 登记后）
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - `GET /search` 响应合同与对外复导出保持不变

- [x] T001 [US1] 在 `specs/113-search-response-types/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-engine/src/routes/search.rs` 与 `crates/screenpipe-engine/src/routes/search/render.rs`，按文本标记切出 103–134（`StarredSearchHit`/`SearchResponse`/`SearchPrivacy` 与尾空行，32 行），生成父 1067 行（删除块 + 在 `pub use render::is_screenpipe_app;` 后新增一行 `pub use render::{SearchPrivacy, SearchResponse, StarredSearchHit};`）、子 116 行（原 `render.rs` + 空行 + 块）全文并做可逆性断言；冻结父子全文、29 项 `routes::search::tests` 名单、固定与保护文件哈希。先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 29 项并恢复两文件），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 29 passed / 0 failed / 0 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [x] T002 [US1] 只用 `python3 -I specs/113-search-response-types/scripts/checks.py write` 从冻结 manifest 机械写入 `crates/screenpipe-engine/src/routes/search.rs` 与 `crates/screenpipe-engine/src/routes/search/render.rs`；再以 `after` 写 `evidence/after.log`（29 passed / 0 failed / 0 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、`render.rs` 原 84 行前缀不变、29 项名单不变、`SearchCacheEntry`/两个 handler/查询类型/缓存/权限/历史访问/admission/middleware/tests 与 `server.rs`/`endpoint_test.rs`/`activity_summary.rs`/`activity_ledger.rs` 调用点无漂移、父/子路径 `git diff --check BASE` 无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；engine lib `routes::search::tests` 29 项同组前后一致，四个外部调用点路径由固定哈希与编译期解析证明。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
