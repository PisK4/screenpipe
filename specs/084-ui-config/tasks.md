# Tasks: UI 录制配置职责归位

**Input**: [spec.md](spec.md)、[plan.md](plan.md)、[evidence/investigation.md](evidence/investigation.md)
**Baseline**: `f8f9d8e3f6e720cf69f01c163a27c9193f52e099`

## Phase 1: 冻结合同与 before

- [x] T001 [US1] 在 `specs/084-ui-config/` 完成 runner 与证据冻结：`checks.py self-check` 通过（配置区 46-198 与测试 1508-1561 两段可逆，父 `mod config;` + `pub use` 接线与 a11y import 收缩，零可见性改动，迁移前后 65 项名单含 4 条路径映射，0 ignored，伪造输出拒绝，worktree 根守卫）；`preflight` 在基线上跑 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1` 恰 65 项声明（父 52：15 event_batch + 20 trigger + 17 other；scroll_burst 13，65 passed / 0 ignored / 0 failed）；`freeze` 只创建一次 `manifest.json`/`names.json`，保存完整父/子目标、迁移前后 65 项全名与固定文件哈希；正式 `before` 再跑同合同并 `audit-log before`。全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Phase 2: 原文归位与 after

- [ ] T002 [US1] 执行 `checks.py write`，只从冻结 manifest 机械写出 `crates/screenpipe-engine/src/ui_recorder.rs` 与新增私有 `crates/screenpipe-engine/src/ui_recorder/config.rs`；执行 `verify`（父/子全文逐字节、固定文件无漂移、产品 diff 仅两路径）、`after`（同 65 声明、65 passed / 0 ignored / 0 failed，4 项全名多 `config::` 前缀）、`audit-log after`、`git diff --check` 与 `git status -uall` 范围；全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Dependencies & Execution Order

`T001: self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: write → verify → after → audit → acceptance/commit`。

无 [P] 任务：共享源、manifest 与测试日志；不并发、不分派。preflight/before/after 是三个独立单轮，各有 65 项声明；三轮结果均为 65 passed、0 ignored、0 failed，不把三轮相加当覆盖数。日志独占句柄、不覆盖；冻结后改 runner/测试/预期按勘误流程处理，不修饰旧证据。

Task 后依既有整轮授权做本地 `--no-ff` 产品集成，核双父/tree/精确路径与主 checkout WIP；再独立登记总账。移除 worktree、保留分支；不 push、开 PR、安装、发布或删除分支。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001 配置区原文范围 | T002 | T001 冻结完整父/子目标；T002 `write`/`verify` 逐字节 |
| FR-002 4 项测试随模块迁移 | T001/T002 | 冻结 before/after 65 项映射；after 4 项新前缀、0 ignored |
| FR-003 父 `pub use` 保持公共路径、import 收缩、零可见性改动 | T001/T002 | self-check 断言 import 收缩、接线可逆、4 个 pub、0 pub(super)/pub(crate)；外部 caller 固定哈希 |
| FR-004 默认值与映射不变 | T001/T002 | 配置原文逐字节；4 项测试断言原文；65 passed 三轮 |
| FR-005 不动外部 caller/依赖/绑定 | T001 | 固定 engine/Cargo/旧证据哈希；产品 diff 仅两路径 |
| FR-006 runner 与隔离 | T001/T002 | self-check/preflight/freeze/verify/audit；Seatbelt + 临时 HOME + 既有 target；worktree 根守卫 |
| SC-004 提交/合并/登记 | T001/T002 + 集成 | 逐 Task commit、no-ff 双父/tree 核对、worktree 移除、顶层不提升 |

## Stop Conditions

- 需要改字段默认值、`to_ui_config` 映射、热循环/状态/worker/滚动 burst/tree walker、公共 API 或外部 caller。
- 需要新增公共名/pub(super)/getter/wrapper、新增/删除/改写测试断言，或名单不是 65 项、ignored 不是 0、moved 映射不是恰好 4 条。
- sccache/ORT/target/工具链/沙箱不可用；停下报告，不无沙箱回退。
- 冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻。