# Tasks: UI 事件即时触发判定职责归位

**Input**: [spec.md](spec.md)、[plan.md](plan.md)、[evidence/investigation.md](evidence/investigation.md)
**Baseline**: `b159f590631d72ba1ba8820f490dd35e833139b9`

## Phase 1: 冻结合同与 before

- [x] T001 [US1] 在 `specs/079-ui-recorder-trigger/` 完成 runner 与证据冻结：`checks.py self-check` 通过（生产块/接线可逆，2 个 `pub(super)`、1 处文档链接路径调整，65 项声明、0 ignored、伪造输出拒绝）；`preflight` 在基线上跑 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1` 恰 65 项声明（父 52：15 event_batch + 20 trigger + 17 other；scroll_burst 13，65 passed / 0 ignored / 0 failed）；`freeze` 只创建一次 `manifest.json`/`names.json`，保存完整父/子目标、65 项全名与固定文件哈希；正式 `before` 再跑同合同并 `audit-log preflight/before`。全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Phase 2: 原文归位与 after

- [ ] T002 [US1] 执行 `checks.py write`，只从冻结 manifest 机械写出 `crates/screenpipe-engine/src/ui_recorder.rs` 与新增私有 `crates/screenpipe-engine/src/ui_recorder/trigger.rs`；执行 `verify`（父/子全文逐字节、固定文件无漂移、产品 diff 仅两路径）、`after`（同 65 声明、65 passed / 0 ignored / 0 failed）、`audit-log before/after`、`git diff --check` 与 `git status -uall` 范围；全部成功后记录 acceptance、勾选本 Task 并立即独立本地 commit。

## Dependencies & Execution Order

`T001: self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: write → verify → after → audit → acceptance/commit`。

无 [P] 任务：共享源、manifest 与测试日志；不并发、不分派。preflight/before/after 是三个独立单轮，各有 65 项声明；三轮结果均为 65 passed、0 ignored、0 failed，不把三轮相加当覆盖数。日志独占句柄、不覆盖；冻结后改 runner/测试/预期按勘误流程处理，不修饰旧证据。

Task 后依既有整轮授权做本地 `--no-ff` 产品集成，核双父/tree/merge-tree/精确路径与主 checkout WIP；再独立登记总账。移除 worktree、保留分支；不 push、开 PR、安装、发布或删除分支。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/003 原文范围与父行为 | T002 | T001 冻结完整父/子目标；T002 `write`/`verify` 逐字节；after 65 声明 |
| FR-002 测试留在原位 | T001/T002 | 冻结 65 项全名；before/after 同名同结果 |
| FR-004 行为/公共路径/文档链接调整 | T001/T002 | self-check 断言 2 个 `pub(super)`、接线与链接路径可逆；判定正文逐字节 |
| FR-005 不动外部调用方/依赖/绑定 | T001 | 固定 engine/Cargo/旧证据哈希；产品 diff 仅两路径 |
| FR-006 runner 与隔离 | T001/T002 | self-check/preflight/freeze/verify/audit；Seatbelt + 临时 HOME + 既有 target |
| SC-004 提交/合并/登记 | T001/T002 + 集成 | 逐 Task commit、no-ff 双父/tree 核对、worktree 移除、顶层不提升 |

## Stop Conditions

- 需要改 `event_driven_capture.rs`、`frame_linker*.rs`、热循环结构、公共 API 或 `screenpipe-db`/`screenpipe-a11y`。
- 需要新增公共名、新增/删除/改写测试断言、改变触发语义，或名单不是 65 项、ignored 不是 0。
- sccache/ORT/target/工具链/沙箱不可用；停下报告，不无沙箱回退。
- 冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻。