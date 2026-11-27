# Tasks: 帧预览与缩略图职责归位

**Input**: [spec.md](spec.md)、[plan.md](plan.md)、[evidence/investigation.md](evidence/investigation.md)
**Baseline**: `d33fe4278123d175f1ae80d818ede6adc3cf2725`

## Phase 1: 冻结合同与 before

- [x] T001 [US1] 在 `specs/075-frames-thumbnail-media/` 完成 runner 与证据冻结：`checks.py self-check` 通过（生产簇/测试簇删除可逆、父 import 收窄与 10 项 re-export 可逆、2 父 + 11 子 = 13 声明、恰 1 项 ignored benchmark、伪造输出拒绝）；`preflight` 在基线上跑 `cargo test --offline --locked -p screenpipe-engine --lib routes::frames -- --test-threads=1` 恰 13 项声明（12 passed / 1 ignored / 0 failed）；`freeze` 只创建一次 `manifest.json`/`names.json`，保存完整父/子目标、前后排序名单、ignored 名单与固定文件哈希；正式 `before` 再跑同合同并 `audit-log before`、`audit-log` preflight 通过。全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Phase 2: 原文归位与 after

- [ ] T002 [US1] 执行 `checks.py write`，只从冻结 manifest 机械写出 `crates/screenpipe-engine/src/routes/frames.rs` 与新增私有 `crates/screenpipe-engine/src/routes/frames/frame_media.rs`；执行 `verify`（父/子全文逐字节、固定文件无漂移、产品 diff 仅两路径）、`after`（同 13 声明、12 passed / 1 ignored benchmark / 0 failed）、`audit-log before/after`、`git diff --check` 与 `git status -uall` 范围；全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Dependencies & Execution Order

`T001: self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: write → verify → after → audit → acceptance/commit`。

无 [P] 任务：共享源、manifest 与测试日志；不并发、不分派。preflight/before/after 是三个独立单轮，各有 13 项声明；两轮运行结果都是 12 passed + 1 ignored，不把三轮相加当覆盖数。日志独占句柄、不覆盖；冻结后改 runner/测试/预期按勘误流程处理，不修饰旧证据。

Task 后依既有整轮授权做本地 `--no-ff` 产品集成，核双父/tree/merge-tree/精确路径与主 checkout WIP；再独立登记总账。移除 worktree、保留分支；不 push、开 PR、安装、发布或删除分支。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/002 原文范围与父行为 | T002 | T001 冻结完整父/子目标；T002 `write`/`verify` 逐字节；after 13 声明 |
| FR-003 行为/公共路径/唯一内联调整 | T001/T002 | self-check 断言 10 项 re-export、两处 `super::super::time`、其余正文可逆；before/after 同名同结果 |
| FR-004 测试整簇迁移与 ignored 例外 | T001/T002 | 冻结 2 父 + 11 子名单；恰 1 ignored 且仅 benchmark；12 passed / 0 failed |
| FR-005 不动 server/caller/依赖/绑定 | T001 | 固定 engine/Cargo/旧证据哈希；产品 diff 仅两路径 |
| FR-006 runner 与隔离 | T001/T002 | self-check/preflight/freeze/verify/audit；Seatbelt + 临时 HOME + 既有 target |
| SC-004 提交/合并/登记 | T001/T002 + 集成 | 逐 Task commit、no-ff 双父/tree 核对、worktree 移除、顶层不提升 |

## Stop Conditions

- 需要改 `server.rs`、`routes/mod.rs`、`get_frame_data` 正文、其他帧 handler、OCR 测试、依赖/feature 或 caller。
- 需要新增公共名、新增测试、改写断言，或名单不是 13/2/11，或 ignored 不是恰 1 项 benchmark。
- sccache/ORT/target/工具链/沙箱不可用；停下报告，不无沙箱回退。
- 冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻。