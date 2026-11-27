# Tasks: 搜索查询参数类型簇职责归位

**Input**: `specs/112-search-query-types/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `6c181c37a`（本地 `Master-2`，111 登记后）
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有 `GET /search` 与 `GET /search/keyword` 查询参数语义兼容

- [x] T001 [US1] 在 `specs/112-search-query-types/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-engine/src/routes/search.rs`，按文本标记切出 A（`SearchContentType` 与 impl，95–136，42 行）、B（`SearchQuery`/`PaginationQuery` 与布尔/数字反序列化，137–308，172 行）、C（逗号分隔辅助/`KeywordSearchRequest`/默认值，341–428，88 行），共 302 行；机械加 `pub(super)` 字段/方法可见性、4 处 `super::time` 路径改写、拼接生成父 1098 行/子 307 行全文并做可逆性断言；父级 `mod query;`、私有 `use query::parse_flexible_bool;` 与多行 `pub(crate) use query::{...}` 接线；解析 engine lib `routes::search::tests` 的 29 项声明（全部常规、0 ignored）。先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 29 passed / 0 failed / 0 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [ ] T002 [US1] 只用 `python3 -I specs/112-search-query-types/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-engine/src/routes/search/query.rs`；再以 `after` 写 `evidence/after.log`（29 passed / 0 failed / 0 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、29 项名单不变、`StarredSearchHit`/`SearchResponse`/`SearchPrivacy`/两个 handler/缓存/权限/历史访问/admission/middleware/render/tests 与 `speakers.rs` 调用点无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；engine lib `routes::search::tests` 29 项同组前后一致，`speakers.rs` 路径由固定哈希与编译期解析证明。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
