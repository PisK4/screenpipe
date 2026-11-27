# Tasks: Chat 提及子系统职责归位

**Input**: `specs/054-chat-mentions/` 的 spec、plan、quickstart。
**Prerequisites**: `spec.md`、`plan.md`、规格质量检查；实施前须只读 analyze。
**代码基线**: `d6fde452d23f91460fd79c8cc72d38beabcc1ec1`

## Format & Evidence

本片只有两个串行 [US1] Task，冻结、文档和提交随各自交付合并，不造 Setup/Polish 空任务。完成一个 Task 立即独立本地 commit，不能等两个完成一起提交。勾选不能替代 `acceptance.md` 的真实运行结果。

## Phase 1: User Story 1 - 输入框里的 @ 提及行为完全不变 (Priority: P1)

**Goal**: 按 FR-001 至 FR-009 把提及子系统原文归位到 `lib/chat/mentions.ts`，父文件逐名显式重导出，不改解析、排序、文案与调用方。
**Independent Test**: [plan.md](plan.md) 列明的 4 个测试文件共 80 项同名 before/after，两次 `tsc --noEmit`，以及导出面/全文/固定材料核验。
**Dependencies**: T001 无前置实施任务；T002 须 T001 已通过并提交。

- [X] T001 [US1] 创建 `specs/054-chat-mentions/scripts/checks.py`：以四个唯一 marker 与按行位置切片实现可逆还原，生成父/子文件完整目标；提取并固定 25 项导出名单（9 type + 16 值）与 4 文件 80 项测试全名；固定 `lib/**` 源码、4 个测试、tsconfig/vitest/package.json/bun.lock/gt.config.json、components caller 与 049–053 材料。先 `self-check`，再 `baseline`（断言 branch/HEAD/blob、typecheck 0 错误、80 项通过），成功后一次 `freeze` 及正式 `before`/`audit-log`。T001 不得改两个产品路径或任何 caller。记录真实命令/状态/hash/限制到 `specs/054-chat-mentions/acceptance.md`，只在全部通过后勾本 Task 并立即独立本地 commit（FR-001..009、SC-001..005）。

- [ ] T002 [US1] 只按冻结 manifest 的完整 expected 写 `apps/screenpipe-app-tauri/lib/chat-utils.ts` 与新 `apps/screenpipe-app-tauri/lib/chat/mentions.ts`：提及段 400–1256 原文归位，父文件删尾段、删 5 项专属 import、加逐名显式重导出（禁 `export *`），保留既有 `export type { ComposerCommandId }` 行与 `listen` 未用 import。以同一 runner 执行 `verify`、同名 80 项 `after`、`audit-log`，并跑一次 `tsc --noEmit` 与 `git diff --check`；固定文件/旧材料不变。记录 T001 真实 SHA 及本 Task 实际运行与未验边界到 `specs/054-chat-mentions/acceptance.md`，核 spec/plan/tasks 一致。全部成功后勾本 Task 并立即独立本地 commit；失败则保留日志和未完成标记，不靠更改冻结物通过（FR-001..009、SC-001..005）。

## Dependencies & Execution Order

`T001: runner → self-check → baseline → freeze → before → audit → acceptance/commit` → `T002: manifest 全文归位 → verify → after → audit → typecheck → diff --check → acceptance/commit`。

无 [P] 任务：共享 manifest 和源文件，不并发、不分派。baseline、before、after 是独立单轮各 80 项，不累加覆盖数。单次 freeze；每份日志独占单句柄，不覆盖。原文移动的编译由 typecheck 与 after 确认。

Task 后依既有整轮授权做本地 no-ff 产品集成，核双父/tree/merge-tree/路径与主 checkout WIP；然后新登记 worktree 维护总账，不在已消费产品分支继续写。C041 另记本片 slice，不提升完整候选，不关闭 C041 或 039。不 push、开 PR、安装、发布或删 worktree。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/003 导出面与显式重导出 | T002 | T001 固定 25 项名单；T002 `verify` 导出集合与 `export *` 缺席 |
| FR-002/005 原文与文案不变 | T002 | `verify` 全文包含比对 + `msg(`/`englishUiMessage` 调用点计数 |
| FR-004 父文件其余职责 | T002 | 头段 1–398 行字节核验；`formatShortcutDisplay` 签名固定 |
| FR-006/007 测试与类型 | T001、T002 | 两次 `tsc --noEmit`；4 文件 80 项同名 before/after |
| FR-008/009 产品范围与无新产物 | T002 | `git diff --name-only` 仅两路径；固定文件 hash；`gt.config.json` 覆盖 `lib/**` |
| SC-005、逐 Task 提交 | T001、T002 | 独占日志审计、`acceptance.md`、两次独立 commit |

## Blocked & Remaining Work

不运行 App/native、E2E、真实聊天会话或模型调用、Windows/Linux、真实用户数据/凭据/PII 链与性能测试。043 必需 native 继续 blocked；局部通过不代表 C041 完整候选或 039 完成。
