# Tasks: 搜索关键词端点 handler 职责归位

**Input**: `specs/110-search-keyword-handler/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `26ab77b23`（本地 `Master-2`，109 登记后）
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有 `/search/keyword` 分组与平铺结果兼容

- [x] T001 [US1] 在 `specs/110-search-keyword-handler/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-engine/src/routes/search.rs`，按文本标记切出 1012–1082（`#[oasgen]` + `keyword_search_handler` + 尾空行，71 行），生成父 2066 行/子 76 行全文并做可逆性断言；函数保持 `pub(crate) async fn`，父级 `mod keyword;` 与 `pub(crate) use keyword::keyword_search_handler;` 接线；解析 engine lib `routes::search::tests` 的 29 项声明（全部常规、0 ignored）。先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 29 passed / 0 failed / 0 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [ ] T002 [US1] 只用 `python3 -I specs/110-search-keyword-handler/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-engine/src/routes/search/keyword.rs`；再以 `after` 写 `evidence/after.log`（29 passed / 0 failed / 0 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、29 项名单不变、`KeywordSearchRequest`/请求辅助/`search` handler/缓存/权限/历史访问/admission/middleware/render/tests 与 `server.rs` 调用点无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；engine lib `routes::search::tests` 29 项同组前后一致，`keyword_search_handler` 无专属单测，`server.rs` 导入与注册由固定哈希证明未变。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
