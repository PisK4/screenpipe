# Tasks: 元素查询端点职责归位

**Input**: `specs/095-elements-query/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `b928b80432ec2b838dcb92aeffdb9befc8c14e44`
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有元素查询接口兼容

- [x] T001 [US1] 在 `specs/095-elements-query/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-engine/src/routes/elements.rs` 与 `routes/elements/element_views.rs`，解析 26 项测试全名（25 常规 + 1 ignored `dump_token_samples`）；`expected()` 切分 36 行至 EOF 块（220 行）、整块 import 收缩与 `mod query; pub(crate) use query::{get_frame_elements, search_elements};` wiring，生成父 16 行（EOF 单换行）/子 249 行全文并做可逆性断言（撤销后补回块前分隔空行即逐字节等于基线前缀）；先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 26 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 25 passed / 0 failed / 1 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [ ] T002 [US1] 只用 `python3 -I specs/095-elements-query/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-engine/src/routes/elements/query.rs`；再以 `after` 写 `evidence/after.log`（26 项、25 passed / 0 failed / 1 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、26 项名单不变、`element_views.rs`/caller/依赖/历史证据摘要无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；测试与验证同组前后一致。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。