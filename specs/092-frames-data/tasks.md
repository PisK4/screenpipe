# Tasks: 帧数据读取职责归位

**Input**: `specs/092-frames-data/spec.md`、`plan.md`、`evidence/investigation.md`
**Baseline**: `29328ef0fa4aad19166f7cf3177e7445f9e124f7`
**规则**: 两 Task 串行；每个 Task 完成即单独 commit，不攒批。

## Phase 1: User Story 1 - 既有帧图片接口兼容

- [x] T001 [US1] 在 `specs/092-frames-data/scripts/checks.py` 完成 runner：从基线读取 `crates/screenpipe-engine/src/routes/frames.rs`、`routes/frames/ocr.rs`、`routes/frames/frame_media.rs`，解析 13 项测试全名（`routes::frames::ocr::ocr_tests::*` 2 项 + `routes::frames::frame_media::thumbnail_tests::*` 11 项，含 1 ignored benchmark）；`expected()` 切分 111–445 行块（335 行）、固定头/import 与 `mod data; pub use data::get_frame_data;` wiring，生成父 292 行/子 357 行全文并做可逆性断言；先 `selfcheck`，再不留证据 `rehearse`（同 after 合同跑 13 项并恢复基线），通过后 `freeze` 一次；随后 `before` 写 `evidence/preflight-01.log` 与 `evidence/before.log`（各 12 passed / 0 failed / 1 ignored），全部通过后立即单独 commit。生产源码在 T001 保持零改动。
- [x] T002 [US1] 只用 `python3 -I specs/092-frames-data/scripts/checks.py write` 从冻结 manifest 机械写入父文件与新建 `crates/screenpipe-engine/src/routes/frames/data.rs`；再以 `after` 写 `evidence/after.log`（13 项、12 passed / 0 failed / 1 ignored）并运行 `verify`，断言父子全文逐字节等于 manifest、13 项名单不变、`ocr.rs`/`frame_media.rs`/`context.rs`/caller/依赖/历史证据摘要无漂移、`git diff --check` exit 0；通过后立即单独 commit。

## 依赖与并行

- T001 → T002 严格串行；T002 只读 manifest，不重新计算迁移目标。
- 无并行 Task；不使用子 agent、不启动 App/engine、不访问真实数据。

## 实现策略

MVP 即本片全部：先冻结可逆合同，再机械归位；测试与验证同组前后一致。局部集成与总控登记在 T002 之后另行提交，不改写本规格证据。

## 格式校验

两 Task 均含 checkbox、TaskID、[US1] 与精确文件路径。