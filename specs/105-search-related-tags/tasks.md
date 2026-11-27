# Tasks: 搜索相关标签分组与命名空间职责归位

**Input**: `specs/105-search-related-tags/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `18fe2ca10`（本地 `Master-2`，104 登记后）
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有 related 块内容与降级行为兼容

- [x] T001 [US1] 在 `specs/105-search-related-tags/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-engine/src/routes/search.rs`，按文本标记切出 332–342（两个相关标签常量与 doc）与 347–379（`related_namespace_key`、`group_related_tags` 与 doc）两块，生成父 2307 行/子 49 行全文并做可逆性断言；含 4 处可见性调整（两个常量与两个函数改 `pub(super)`）、父级 `mod related_tags;` 与四名字分组 `use` 接线；解析 engine lib `routes::search::tests` 的 29 项声明（全部常规、0 ignored）。先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 29 passed / 0 failed / 0 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [x] T002 [US1] 只用 `python3 -I specs/105-search-related-tags/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-engine/src/routes/search/related_tags.rs`；再以 `after` 写 `evidence/after.log`（29 passed / 0 failed / 0 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、29 项名单不变、`SEARCH_RETRY_AFTER_SECS`/handler 调用点/缓存/权限/caller/依赖/历史证据摘要无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；engine lib `routes::search::tests` 29 项同组前后一致，其中 3 项直接覆盖命名空间映射与分桶去重，1 项覆盖 handler 的 `related` 路径。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
