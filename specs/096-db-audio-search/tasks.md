# Tasks: 数据库音频搜索职责归位

**Input**: `specs/096-db-audio-search/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `4d84f0635918b2e44e0c25a5b26827a46ea87d63`
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有音频搜索接口兼容

- [x] T001 [US1] 在 `specs/096-db-audio-search/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-db/src/db/search.rs`，切出 `BackgroundAudioSearchRow` 与音频方法块（约 568 行），生成父 1654 行/子 583 行全文并做可逆性断言；唯一正文调整为 `count_live_meeting_transcript_results` 改 `pub(super)`。解析 5 个集成测试二进制的 47 项声明（44 常规 + 3 ignored：`measure_continuous_transcript_insert_latency`、`cross_device_interval_eval_sweep`、`concurrent_echo_retention_probe`）；先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 47 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 44 passed / 0 failed / 3 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [ ] T002 [US1] 只用 `python3 -I specs/096-db-audio-search/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-db/src/db/search/audio.rs`；再以 `after` 写 `evidence/after.log`（44 passed / 0 failed / 3 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、47 项名单不变、`db/mod.rs`/engine caller/依赖/历史证据摘要无漂移、父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白错误；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；集成测试同组前后一致。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。
