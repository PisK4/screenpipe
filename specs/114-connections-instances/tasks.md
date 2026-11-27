# Tasks: 连接命名实例路由职责归位

**Input**: `specs/114-connections-instances/{spec.md,plan.md,evidence/investigation.md}`
**Prerequisites**: runner 已写并通过 selfcheck 与无证据 rehearse。

## Phase 1: 冻结基线（T001）

- [ ] T001 [US1] 在 `specs/114-connections-instances/scripts/checks.py` 冻结合同后，依次运行 `selfcheck`、`freeze`、`before specs/114-connections-instances/evidence/preflight-01.log`、`before specs/114-connections-instances/evidence/before.log`；两次 before 均须 99 passed / 0 failed / 0 ignored、fixed files unchanged；随后提交 spec/plan/tasks/quickstart/checklist/investigation/runner 与两份 before 日志（`git add -f specs/114-connections-instances/scripts/checks.py`）。

## Phase 2: 机械迁移与验收（T002）

- [ ] T002 [US1] 运行 `write` 生成父 `crates/screenpipe-engine/src/connections_api.rs`（5880→5759 行，删 623–746、加 3 行接线）与子 `crates/screenpipe-engine/src/connections_api/instances.rs`（129 行）；运行 `after specs/114-connections-instances/evidence/after.log`（99 passed / 0 ignored）与 `verify`（父/子逐字节、固定/保护哈希、仅两产品路径、可逆性、空白）；写 `evidence/acceptance.md` 并提交，然后 `--no-ff` 合入 `Master-2`。

## Dependencies

T001 → T002 严格串行；T002 的 `write` 只从 freeze 的 manifest 复算，不接受手写中间态。
