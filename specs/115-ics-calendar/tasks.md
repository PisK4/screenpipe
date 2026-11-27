# Tasks: ICS 日历路由职责归位

**Input**: `specs/115-ics-calendar/{spec.md,plan.md,evidence/investigation.md}`
**Prerequisites**: runner 已写并通过 selfcheck。

## Phase 1: 冻结基线（T001）

- [ ] T001 [US1] 运行 `selfcheck`、`freeze`、`before specs/115-ics-calendar/evidence/preflight-01.log`、`before specs/115-ics-calendar/evidence/before.log`；两次 before 均须 99 passed / 0 failed / 0 ignored、fixed files unchanged；提交 spec/plan/tasks/quickstart/checklist/investigation/runner 与两份 before 日志（`git add -f specs/115-ics-calendar/scripts/checks.py`）。

## Phase 2: 机械迁移与验收（T002）

- [ ] T002 [US1] 运行 `write` 生成父（5759→5679 行）与子 `connections_api/ics_calendar.rs`（90 行）；运行 `after`（99 passed / 0 ignored）与 `verify`；写 `evidence/acceptance.md` 并提交，然后 `--no-ff` 合入 `Master-2`。

## Dependencies

T001 → T002 严格串行；T002 的 `write` 只从 freeze 的 manifest 复算。
