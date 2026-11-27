# Tasks: AI 工具自动连接职责归位

**Feature**: `specs/073-skills-auto-connect` | **Branch**: `feature/refactor-073-skills-auto-connect`
**Input**: [spec.md](spec.md), [plan.md](plan.md)

**Goal**: 按 FR-001 至 FR-010 把 `skills.rs` 的 AI 工具自动连接生产块与 5 项测试原文归位到私有 `skills/auto_connect.rs`，父模块只加子模块声明与四个 crate 内 re-export；skills store/registry、命令名/签名、caller 与 TS 绑定不变。

## Phase 1: US1 合同与冻结

- [X] T001 [US1] 创建 `specs/073-skills-auto-connect/scripts/checks.py`：按唯一 marker 切片生产块 27-271 行与 5 项测试 1026-1208 行，生成完整 expected parent/child 与 5 项双全名 + 9 项父文件同名；固定 `src-tauri/src/**` 已跟踪源码与关键 manifest。先 `self-check`，再以项目封装运行 `bun run test:tauri skills::tests` 得到恰 14 项 before，成功后一次 `freeze` 并审计日志。T001 不得改两个产品路径；记录真实命令/状态/hash/限制到 `specs/073-skills-auto-connect/acceptance.md`，全部通过后勾本 Task 并立即独立本地 commit（FR-001..010、SC-001..004）。
- [ ] T002 [US1] 只按冻结 manifest 的 expected 全文写 `apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 与新增 `apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs`：生产块与 5 项测试原文归位，父 import 只去掉 `BTreeSet`/`Lazy`，加 `pub(crate) mod auto_connect;` 与三个 re-export（一个 `pub use`、两个 `pub(crate) use`）；不格式化、不新增抽象/`pub`。以同一 runner 执行 verify、after（9 + 5 两轮）、before/after 审计，并运行 `bun run bindings:check`、`git diff --check`。记录实际结果与未验边界到 `specs/073-skills-auto-connect/acceptance.md`，全部成功后勾本 Task 并立即独立本地 commit；失败保留日志与未完成标记，不改冻结物（FR-001..010、SC-001..004）。

## Dependencies

T001 → T002（串行）。无 setup 空 Task。

## Implementation Strategy

先冻结原实现 14 项合同与全文目标并提交；再一次机械迁移并复跑同组 14 项（9 + 5）。局部通过不关闭 C073 或 039。
