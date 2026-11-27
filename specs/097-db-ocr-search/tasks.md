# Tasks: 数据库 OCR 搜索职责归位

**Input**: `specs/097-db-ocr-search/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `ddc984fe0ff8913288bccc50de112824a9279621`
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有 OCR 搜索接口兼容

- [x] T001 [US1] 在 `specs/097-db-ocr-search/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-db/src/db/search.rs`，切出连续的 OCR 搜索块（331 行，`search_ocr_browse_page`、`into_ocr_results`、`search_ocr`），生成父 1324 行/子 338 行全文并做可逆性断言；唯一正文调整为 `search_ocr` 改 `pub(super)`。解析 5 个集成测试二进制的 46 项声明（`search_ocr_snapshot_test` 4、`fts_dots_test` 13、`keyword_search_order_test` 3、`keyword_search_accessibility_test` 7、`query_plan_test` 19）；先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 46 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 46 passed / 0 failed / 0 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [x] T002 [US1] 只用 `python3 -I specs/097-db-ocr-search/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-db/src/db/search/ocr.rs`；再以 `after` 写 `evidence/after.log`（46 passed / 0 failed / 0 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、46 项名单不变、`db/mod.rs`/engine caller/依赖/历史证据摘要无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；集成测试同组前后一致。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
