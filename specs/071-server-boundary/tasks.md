# Tasks: 控制服务器 Origin/Host 边界职责归位

**Input**: `specs/071-server-boundary/spec.md`、`specs/071-server-boundary/plan.md`
**基线**: `9d42e0dc2966cb5279a2bebea8ccf02c85a47606`

## Phase 1: 合同冻结

- [X] T001 [US1] 在 `specs/071-server-boundary/` 冻结控制边界合同与 before：`scripts/checks.py` 的 `self-check` 通过；`bun run test:tauri server::tests -- --list` 恰列出 19 个 macOS 运行全名（11 项迁移 + 8 项父测试，Windows-only 1 项不出现）；正式 `before` 19 项通过、0 failed/0 ignored；`freeze` 只创建一次，保存完整父/子目标、20 个测试声明/19 个运行全名与 147 个固定文件。成功后勾选本 Task 并立即独立本地 commit。

## Phase 2: 原文归位

- [X] T002 [US1] 按 `evidence/manifest.json` 的 `expected_parent`/`expected_child` 机械写出 `apps/screenpipe-app-tauri/src-tauri/src/server.rs` 与新增 `apps/screenpipe-app-tauri/src-tauri/src/server/boundary.rs`；仅 `with_control_server_boundary` 为 `pub(super)`，零新增 `pub`。执行 `verify`、`after`（`server::tests` 8 + `server::boundary::tests` 11，0 failed/0 ignored）、`audit-log`、`bun run bindings:check`、`git diff --check` 与 `git status --porcelain`；全部成功后勾选本 Task 并立即独立本地 commit。

## 依赖与停止条件

- T002 依赖 T001；不得改写冻结物或测试。
- 若需要改 `run_server` 路由注册/handler 签名、需要新增 `pub` 面、测试筛选或 macOS 计数对不上，或出现非纯搬运 diff，停止并保留日志，不改冻结物。