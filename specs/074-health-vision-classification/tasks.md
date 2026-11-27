# Tasks: vision 健康分类职责归位

**Input**: [spec.md](spec.md)、[plan.md](plan.md)、[evidence/investigation.md](evidence/investigation.md)
**Baseline**: `e697cd4b2c82504ccc96da8140691dae69318646`

## Phase 1: 冻结合同与 before

- [x] T001 [US1] 在 `specs/074-health-vision-classification/` 完成 runner 与证据冻结：`checks.py self-check` 通过（三段删除/四处编辑可逆、22 迁移 + 37 父 + 59 总名单、伪造输出拒绝）；`preflight` 在基线上跑 `cargo test --offline --locked -p screenpipe-engine --lib routes::health -- --test-threads=1` 恰 59 项通过、0 failed/0 ignored；`freeze` 只创建一次 `manifest.json`/`names.json`，保存完整父/子目标、前后排序名单与固定文件哈希；正式 `before` 再跑同 59 项并 `audit-log before`、`audit-log` preflight 通过。全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Phase 2: 原文归位与 after

- [x] T002 [US1] 执行 `checks.py write`，只从冻结 manifest 机械写出 `crates/screenpipe-engine/src/routes/health.rs` 与新增私有 `crates/screenpipe-engine/src/routes/health/vision.rs`；执行 `verify`（父/子全文逐字节、固定文件无漂移、产品 diff 仅两路径）、`after`（同 59 项、0 failed/0 ignored）、`audit-log before/after`、`git diff --check` 与 `git status` 范围；全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Dependencies & Execution Order

`T001: self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: write → verify → after → audit → acceptance/commit`。

无 [P] 任务：共享源、manifest 与测试日志；不并发、不分派。preflight/before/after 是三个独立单轮，各有 59 项，不累加覆盖数。日志独占句柄、不覆盖；冻结后改 runner/测试/预期按勘误流程处理，不修饰旧证据。

Task 后依既有整轮授权做本地 `--no-ff` 产品集成，核双父/tree/merge-tree/精确路径与主 checkout WIP；再独立登记总账。移除 worktree、保留分支；不 push、开 PR、安装、发布或删除分支。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/002 原文范围与父行为 | T002 | T001 冻结完整父/子目标；T002 `write`/`verify` 逐字节；after 59 项 |
| FR-003 接口与可见性 | T001/T002 | self-check 断言 3 个 `pub(super)`、5 个既有 `pub(crate)`、零顶层 `pub` |
| FR-004 测试整簇迁移 | T001/T002 | 冻结 22 迁移 + 37 父名单；before/after 各 59 项同名 |
| FR-005 不动 watchdog/caller/依赖 | T001 | 固定 engine/Cargo/旧证据哈希；产品 diff 仅两路径 |
| FR-006/007 runner 与隔离 | T001/T002 | self-check/preflight/freeze/verify/audit；Seatbelt + 临时 HOME + 既有 target |
| FR-008 提交/合并/登记 | T001/T002 + 集成 | 逐 Task commit、no-ff 双父/tree 核对、worktree 移除、顶层不提升 |

## Stop Conditions

- 需要改 `vision_manager/watchdog.rs`、`get_verbose_instructions`、音频/缓存/响应/handler、依赖/feature 或 caller。
- 需要新增顶层 `pub`、新增测试、改写断言，或名单不是 59/37/22。
- sccache/ORT/target/工具链/沙箱不可用；停下报告，不无沙箱回退。
- 冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻。