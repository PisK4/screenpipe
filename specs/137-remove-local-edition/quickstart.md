# Quickstart: 验证去掉 LOCAL_EDITION 分流

**前置**：在 worktree `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature/remove-local-edition` 执行；分支 `feature/remove-local-edition`。所有命令在 `apps/screenpipe-app-tauri` 下运行（另有标注除外）。

## 0. 静态残留检查

```bash
cd apps/screenpipe-app-tauri
rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION|screenpipe_local_edition|local_edition" \
  src-tauri lib next.config.mjs scripts \
  ../../crates/screenpipe-core/src
```

**预期**：产品代码零命中。`specs/`、`docs/rebrand/`、历史评估与 E2E 文件名中的 `local-edition` 字符串不计入，但 E2E 内部叙述需单独检查。

## 1. 新装默认值

```bash
bun run test:tauri localization::tests
bun run test:tauri store::tests
bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts
```

**预期**：
- Rust `SettingsStore::default()` 为 `ui_locale == "system"`、`ui_localization_enabled == true`。
- 前端默认对象同值，且不存在 `analyticsEnabled`/`analyticsId` 自有键。
- 本地化 `refresh` 不再依赖构建常量。

## 2. 旧 store 兼容

```bash
bun run test:tauri localization::tests
bun run test:tauri store::tests
```

**预期**：
- 显式 `uiLocalizationEnabled:false` + `uiLocale:"en"` 的旧 store：加载后仍为 `false`/`en`。
- 缺本地化字段的旧 store：加载后为 `true`；`uiLocale` 保持原值或 `system`。
- 含 `analyticsEnabled`/`analyticsId` 的旧 store：其余设置保留，两键留在 `extra`，回写不丢。

## 3. 前端运行时与测试

```bash
bun run test:vitest lib/i18n/provider.test.tsx
bun run test:vitest \
  lib/auth-guard.test.tsx \
  lib/hooks/__tests__/settings-logout-persistence.test.tsx \
  components/activity-ledger.test.tsx \
  lib/hooks/__tests__/settings-collection-normalization.test.ts
bun run typecheck
```

**预期**：本地化启用只由设置决定；原 edition 参数化测试收敛为单路径且全部通过；类型检查无 `LOCAL_EDITION` 残留 import。

## 4. 构建与安装入口

```bash
bun test scripts/build-frontend.test.js scripts/install-local-macos.test.ts
bun run app:install:local --check
```

**预期**：
- 前端构建哈希随 `SCREENPIPE_I18N_MODE` 变化，不随 `SCREENPIPE_LOCAL_EDITION` 变化。
- 安装脚本 env 清除 edition，保留 `SCREENPIPE_I18N_MODE=cached` 与签名身份。
- `--check` 只做预检，不启动大构建。

可选完整 E2E 构建（受管队列）：

```bash
bun run build:tauri:e2e
```

**预期**：未显式设置 `SCREENPIPE_I18N_MODE` 时按 `cached` 构建；日志或产物含完整翻译快照。队列/sccache 不可用时停止并在 acceptance.md 记 `blocked`，不要裸跑 Cargo/Tauri。

## 5. 现行文档

```bash
cd <repo-root>
rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION" \
  AGENTS.md README.md apps/screenpipe-app-tauri/README.md \
  docs/macos-dev-builds.md docs/features/agent.md
```

**预期**：现行命令与说明零命中。带日期的历史验证段落、`specs/` 与 `docs/rebrand/` 不下沉改写。

## 6. 隔离配置启动（可选，需受管二进制）

```bash
SCREENPIPE_DATA_DIR=$(mktemp -d) <受管 E2E/开发二进制>
```

**预期**：只生成一个产品形态的配置；语言跟随系统、本地化启用；不生成空 DB/空 store；不出现账号/付费/托管入口。若未构建二进制，记录 `not-run`。

## 7. 共同回归

```bash
bun run test
```

**预期**：前端全量测试通过；采集/搜索/时间线/AI 相关既有测试不因本切片退化。原生全量回归未跑时在 acceptance.md 记 `not-run`，不写成通过。
