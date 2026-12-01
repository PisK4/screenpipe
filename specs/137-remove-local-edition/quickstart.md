# Quickstart: 验证去掉 LOCAL_EDITION 分流

**前置**：在 worktree `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature/remove-local-edition` 执行；分支 `feature/remove-local-edition`。所有命令在 `apps/screenpipe-app-tauri` 下运行（另有标注除外）。

## 0. 静态残留检查

```bash
cd apps/screenpipe-app-tauri
rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION|screenpipe_local_edition|local_edition" \
  src-tauri lib next.config.mjs scripts \
  ../../crates/screenpipe-core/src
```

**预期**：除 `plan.md`「静态扫描允许清单（T022）」限定用途外零命中，不忽略整个文件。允许项仅为 `scripts/build-frontend.js` 对退役 public 输入的排除、`scripts/install-local-macos.ts` 的环境清理，以及 `scripts/build-frontend.test.js` / `scripts/install-local-macos.test.ts` 的负向夹具与断言；同文件的取值分叉仍失败。保留原始输出、退出码、每条命中的用途理由，不能只看 rg 退出码判定通过。历史文档与 E2E 文件名不计入，E2E 内部叙述另查。

## 1. 新装默认值

```bash
bun run test:tauri localization::tests
bun run test:tauri store::tests
bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts
```

**预期**：
- Rust `SettingsStore::default()` 为 `ui_locale == "system"`、`ui_localization_enabled == true`。
- 前端默认对象同值，且不存在 `analyticsEnabled`/`analyticsId` 自有键；T007 新增测试还须覆盖裸 store 加载与变更通知的两字段缺省填充，显式 false、其他设置与未知键不变。
- 本地化 `refresh` 不再依赖构建常量。

App 测试经受管队列执行；core/config 是独立 workspace crate，不能用 `test:tauri` 的 App 过滤命令代替。所有过滤测试须在输出中确认目标测试名与非零执行数。

仓库根执行普通 core crate 目标测试：

```bash
cargo test -p screenpipe-core rollout_defaults_to_enabled
```

## 2. 旧 store 兼容

App 目录执行：

```bash
bun run test:tauri localization::tests
bun run test:tauri store::tests
bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts
```

仓库根另执行 config crate 的旧键夹具，确认实际执行数非零：

```bash
cargo test -p screenpipe-config deserializes_real_store_bin_shape
```

**预期**：
- 显式 `uiLocalizationEnabled:false` + `uiLocale:"en"` 的旧 store：加载后仍为 `false`/`en`。
- 缺本地化字段的旧 store：加载后为 `true`；`uiLocale` 保持原值或 `system`。
- 含 `analyticsEnabled`/`analyticsId` 的旧 store：其余设置保留，两键留在 `extra`，回写不丢。

## 3. 前端运行时与测试

App 目录执行。T007 必须先创建 `lib/hooks/__tests__/use-settings-defaults.test.ts` 与 `lib/i18n/provider.test.tsx`；缺文件或缺断言属于未完成，不回退到全量测试冒充覆盖。

```bash
bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts lib/i18n/provider.test.tsx
bun run test:vitest \
  lib/auth-guard.test.tsx \
  lib/hooks/__tests__/settings-logout-persistence.test.tsx \
  components/activity-ledger.test.tsx \
  lib/hooks/__tests__/settings-collection-normalization.test.ts
bun run typecheck
```

**预期**：实际 LocalizationProvider 与设置 hook 完成加载/变更通知后，true 启用、显式 false 关闭、缺字段补为启用；locale 显式值保留、缺失时为 system。底层 OfflineGTProvider 的 runtime 测试不能代替该集成断言。原 edition 参数化测试收敛为单路径且全部通过，类型检查无残留 import。

## 4. 构建与安装入口

```bash
bun test scripts/build-frontend.test.js scripts/install-local-macos.test.ts
bun run app:install:local --check
```

**预期**：
- 前端构建哈希不随 `SCREENPIPE_LOCAL_EDITION` 或 `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION` 各自未设置/0/1/true/false 及组合残留而变化；`SCREENPIPE_I18N_MODE` 与其他有效 public 输入变化仍改变哈希。
- 安装脚本 env 清除 edition，保留 `SCREENPIPE_I18N_MODE=cached` 与签名身份。
- `--check` 只做预检，不启动大构建。

T010 要求的完整 E2E 构建（受管队列；未执行仍是未完成验收）：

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

## 6. 隔离配置启动与恢复边界（T011/T014/T015，需受管二进制）

```bash
SCREENPIPE_DATA_DIR=$(mktemp -d) <受管 E2E/开发二进制>
```

**预期**：只生成一个产品形态的配置；语言跟随系统、本地化启用；不生成空 DB/空 store；不出现账号/付费/托管入口。无受管二进制时记录 not-run/blocked，不能记通过。

T014 使用旧 store 副本验证显式语言/false、Provider、隐私、暂停/过滤与旧遥测键保留。T015 另保留升级前只读副本与独立可写副本，记录仅读取且未物化、正常保存后两种状态及代码回退结果（含新旧版本、构建输入、操作和 diff）。正常保存可能将缺失的本地化字段写成 system/true；回退代码不会让已保存字段重新缺失。不得自动恢复真实用户 store；精确恢复须另获授权并提示升级后设置修改会被覆盖。无旧版本或无法完成检查时保留 not-run/blocked。

## 7. 共同回归

```bash
bun run test
```

**预期**：前端全量测试通过；采集/搜索/时间线/AI 相关既有测试不因本切片退化。原生全量回归未跑时在 acceptance.md 记 `not-run`，不写成通过。
