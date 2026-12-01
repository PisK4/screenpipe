# 137 验收记录

记录每个任务的命令、环境、退出状态与证据位置。状态只用 `passed`、`failed`、`blocked`、`not-run`。

## T010 E2E 构建

- 命令：`PATH="$HOME/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e`
- 环境：worktree `feature/remove-local-edition`；未显式设置 `SCREENPIPE_I18N_MODE`；受管 native build queue + sccache。
- 退出状态：`0`（日志 `/tmp/t010-e2e-build3.log`，`Finished \`debug-dev\` profile ... in 3m 29s`，`Built [tauri_cli::build] application at: .../target/debug-dev/screenpipe-app`）。
- 翻译快照证据：同一日志 `[i18n] zh-CN: frontend 5131/5389; native 349/349`，说明未设置 `SCREENPIPE_I18N_MODE` 时按 `cached` 读取快照；`[build-frontend] built and cached: .../frontend-out/e043e36...` 为对应前端产物。
- 前置修复：`1707ca188 fix(composio): 本地化提取器接受字面量字符串`，否则 GT 提取器在 `components/settings/composio-card.tsx` 报 `Found non-string literal`，前端构建失败。
- 状态：`passed`。

## T012 显式关闭本地化

- 命令：`PATH="$HOME/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" bun run test:tauri localization::tests`
- 环境：worktree `feature/remove-local-edition`；受管 native build queue + sccache。
- 退出状态：`0`（日志 `/tmp/t012-localization.log`）。
- 执行数：`8 passed; 0 failed; 1153 filtered out`，含新增 `localization::tests::explicit_localization_opt_out_survives_settings_load ... ok`。
- 覆盖：显式 `uiLocalizationEnabled:false` 与 `uiLocale:"en"` 反序列化后原样保留，不被缺省填充改写。
- 状态：`passed`。
