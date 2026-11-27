# Tasks: Credential proxy 核心职责归位

## Phase 1: 冻结基线（T001）

- [ ] T001 [US1] 运行 `selfcheck`、`rehearse`、`freeze`、`before specs/121-credential-proxy/evidence/preflight-01.log`、`before specs/121-credential-proxy/evidence/before.log`；两次 before 均须 99 passed / 0 failed / 0 ignored；提交 specs 与 runner（`git add -f`）。

## Phase 2: 机械迁移与验收（T002）

- [ ] T002 [US1] 运行 `write`（父 4647→3980 行、子 677 行）、`after`（99 passed）、`verify`；写 acceptance.md 并提交；`--no-ff` 合入 `Master-2`。

## Dependencies

T001 → T002 严格串行；write 只从 manifest 复算。
