# Tasks: 数据库帧读侧与时间戳职责归位

**Input**: `specs/101-db-frame-reads/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `2cdba0a0f12ae3af3db167c1e642fd52dfba61f9`
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有帧与搜索接口兼容

- [x] T001 [US1] 在 `specs/101-db-frame-reads/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-db/src/db/search.rs`，从 `get_frame_ocr_text_json` doc 注释起切出到 `get_latest_timestamps` 结束的 97 行块（四个公开读方法），生成父 230 行/子 105 行全文并做可逆性断言；零正文调整。解析 `db.rs` 集成测试二进制的 42 项声明（全部常规、0 ignored）；先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 42 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 42 passed / 0 failed / 0 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [x] T002 [US1] 只用 `python3 -I specs/101-db-frame-reads/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-db/src/db/search/frame_reads.rs`；再以 `after` 写 `evidence/after.log`（42 passed / 0 failed / 0 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、42 项名单不变、`db/mod.rs`/engine caller/依赖/历史证据摘要无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；`db.rs` 42 项集成测试同组前后一致。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
