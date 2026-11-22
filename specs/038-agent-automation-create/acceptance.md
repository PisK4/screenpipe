# Acceptance: 038-agent-automation-create

被测基线：`Master-2@28b4bf0b0`（= 设计落档合并提交；worktree `feature-agent-automation-zh`）。
所有命令在切片 ① worktree 执行；前端命令工作目录 `apps/screenpipe-app-tauri`。

## 基线（T001，2026-11-23）

| 命令 | 结果 | 退出码 |
|---|---|---|
| `bun run typecheck` | `bun x tsc --noEmit` 无输出 | 0 |
| `bun run test:vitest components/settings components/rewind lib` | 360 test files / 3891 tests 全部通过（Duration ≈31s） | 0 |
| `cargo test -p screenpipe-core pipes::` | 352 passed; 0 failed（lib unittests；其余 target 0 匹配） | 0 |
| `cargo test -p screenpipe-engine pipes_api::` | 16 passed; 0 failed（1685 filtered out） | 0 |

环境备注：

- 新 worktree 需先 `bun install`；`cargo` 不在 PATH，使用 `~/.rustup/toolchains/stable-aarch64-apple-darwin/bin`。
- 首次并发跑 core/engine 两个 cargo 命令时，engine 的 `pipes_api::` 过滤返回 0 匹配（并发共享 target 目录的编译竞态）；缓存预热后单独重跑为 16 passed，上表以重跑为准。
- 参考记录：`cargo test -p screenpipe-engine` 全量（无过滤）存在与本 feature 无关的既有失败（`compaction_encoder_test` 3 例中 1 例失败）；T030 回归只按 `pipes::` / `pipes_api::` 过滤对比，不受其影响。

## Agent 预选（T003，待实施）

## 翻译（T008–T010，待实施）

## 令牌守卫（T009，待实施）

## 文案（T011，待实施）

## 切片 ① 手工验收（T012，待实施）
