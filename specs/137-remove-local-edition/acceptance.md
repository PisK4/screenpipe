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

## T013 旧 store 遥测键

- 命令 1：`PATH="$HOME/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" bun run test:tauri store::tests`
- 命令 2：`PATH="$HOME/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -p screenpipe-config deserializes_real_store_bin_shape`
- 退出状态：两条均 `0`（日志 `/tmp/t013-store.log`、`/tmp/t013-config.log`）。
- 执行数：App `96 passed; 0 failed; 1065 filtered out`，含 `store::tests::retired_telemetry_and_plan_keys_still_load_from_an_old_store ... ok`；config crate `1 passed; 0 failed; 49 filtered out`，含 `recording::tests::deserializes_real_store_bin_shape ... ok`。
- 断言补齐：旧 store 的 `analyticsId`/`analyticsEnabled` 均留在 `settings.extra`，序列化回写后两个顶层键仍在，`user.credits` 等已退役商业键不回写；其余设置与凭据保留。
- 状态：`passed`。

## T023 共同回归

- 前端全量：`bun run test`（App 目录），退出 `1`（日志 `/tmp/t023-frontend.log`）。`Test Files 2 failed | 582 passed | 1 skipped (585)`，`Tests 2 failed | 6470 passed | 1 skipped (6473)`。
- 失败项：`components/workflows/workflow-run-progress.test.tsx`（日期文案期望 `Sep 16`，实际 `Sep 17`）与 `lib/chat/agent-refusal.test.ts`（期望 `Screenpipe Cloud`，实际 GitHub Copilot 文案）。两个文件均未被本切片修改。
- 基线复核：在 Master-2 主 checkout 运行同两个文件，`2 failed | 13 passed (15)`，与 worktree 一致（日志 `/tmp/t023-baseline.log`），确认是既有环境/夹具失败，不是 137 回归。
- 原生回归：`localization::tests` `8 passed`、`store::tests` `96 passed`、`screenpipe-config` 旧键夹具 `1 passed`，详见 T012/T013；采集、搜索、时间线、内置 AI、自选 Provider 的既有检查未执行，记 `not-run`（本切片未触及这些路径）。
- 状态：`failed`（仅两处既有基线失败；与本切片相关的目标测试全部通过）。

## T011 隔离启动（未设置/显式 edition）

- 二进制：`PATH="$HOME/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e` 重建的 `apps/screenpipe-app-tauri/src-tauri/target/debug-dev/screenpipe-app`（`--features e2e`，日志 `/tmp/t011-e2e-build.log`，退出 `0`，`released system build slot after 2m 1s`）。
- 启动方式：隔离 `SCREENPIPE_DATA_DIR`、`SCREENPIPE_PORT=11437`、`SCREENPIPE_FOCUS_PORT=11436`、`TAURI_WEBDRIVER_PORT=4446`、`SCREENPIPE_E2E_SEED=onboarding,no-recording`；三组目录分别为 `/tmp/t011-unset`、`/tmp/t011-on`（`SCREENPIPE_LOCAL_EDITION=1`）、`/tmp/t011-off`（`SCREENPIPE_LOCAL_EDITION=0`）。种子只影响 onboarding/agent 初始内容，不决定 `uiLocale`/`uiLocalizationEnabled` 来源。
- 产品入口：三组均返回 `/health` `status:"healthy"`、HTTP 200；`health-startup.json` 的 `database`/`audio_initialization`/`server_start` 均为 `ok`。
- 设置默认值：三组 `store.bin` 均为 `uiLocale:"system"`、`uiLocalizationEnabled:true`；`analyticsId`/`analyticsEnabled` 均不存在；`aiConnections:[]`。显式 `1` 与 `0` 前后可观察行为一致。
- 离线语言资源：App 日志 `[localization]` 为 `configured:"system"`、`resolved:"zh-CN"`、`rolloutEnabled:true`、`frontend 5131/5389`、`native 349/349`，无在线翻译依赖。
- 数据完整性：三组均生成非空 `store.bin`（7295 B）与非空 `storage/<uuid>/index.sqlite`（1,146,880 B），未出现空 DB/空 store。
- 持久化证据：`evidence/t011-store-summary.json`、`evidence/t011-health-startup.json`（三组 settings 摘要与启动预检）。
- 设置项清单：保存后的 store 无遥测键；前端设置类型/校验 schema 已在 T006/T007 移除。原生 UI 未做点击巡检，以 store 键与前端目标测试为准。
- 状态：`passed`。

## T014 旧 store 隔离启动

- 夹具：`/tmp/t014-old/store.before.json`（启动前副本）含 `uiLocale:"en"`、`uiLocalizationEnabled:false`、`port:3031`、`disableAudio:true`、`filterMusic:true`、`ignoredWindows:["Secret App"]`、`ignoreIncognitoWindows:true`、`aiConnections:[conn-fixture]`、`user.id:"user-fixture"`、`analyticsId:"posthog-uuid"`、`analyticsEnabled:true`。
- 启动：隔离 `SCREENPIPE_DATA_DIR=/tmp/t014-old/data`，未设置 edition 变量；`/health` healthy，启动预检 `database/audio_initialization/server_start` 均 `ok`。
- 升级前后目标字段逐项一致：`uiLocale:"en"`、`uiLocalizationEnabled:false`、`port:3031`、`disableAudio:true`、`filterMusic:true`、`ignoredWindows:["Secret App"]`、`ignoreIncognitoWindows:true`、`aiConnections` 的 `id/protocol/endpoint`、`user.id` 均保持；`analyticsId`/`analyticsEnabled` 仍在顶层，未被丢弃。
- 数据目录：`store.bin` 7162 B、`store.bin.last-good` 7162 B、`storage/<uuid>/index.sqlite` 1,146,880 B，未新增空 DB/空 store；首次启动追加的 `onboarding` 与本地 Agent 种子属既有首启行为，不影响目标字段。
- 持久化证据：`evidence/t014-store-before.json`、`evidence/t014-store-after.json`（目标字段与凭据结构，已省略 `apiKey`/`token` 值）。
- 状态：`passed`。

## T015 缺字段回落与保存边界

- 缺字段夹具：`/tmp/t015-missing/store.before.json`（只读 `-r--------`，80 B，仅 `aiAgents`/`port:3032`/`disableAudio`/`filterMusic`）；隔离启动后 `store.bin` 中 `uiLocale:"system"`、`uiLocalizationEnabled:true`，说明缺字段按声明默认回落，并在正常启动保存时物化为显式值。
- 显式值对照：T014 夹具的 `uiLocalizationEnabled:false` 与 `uiLocale:"en"` 在启动保存后仍为 `false`/`en`，未被默认值覆盖。
- 只读基线：`store.before.json` 启动后仍为 80 B、权限 `-r--------`，内容未变。
- 代码回退：未保留旧版本构建，无法实测旧版本读取已物化 `system/true` 的结果，记 `not-run`；未自动恢复真实 store，未清空目录或删除迁移记录。
- 持久化证据：`evidence/t015-store-before.json`、`evidence/t015-store-after.json`（缺字段夹具与启动后物化结果）。
- 状态：`passed`（代码回退子项 `not-run`）。

## T022 静态扫描与绑定检查

- 扫描命令：`rg -n -e "SCREENPIPE_LOCAL_EDITION" -e "NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION" -e "screenpipe_local_edition" -e "local_edition" apps/screenpipe-app-tauri/src-tauri apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/next.config.mjs apps/screenpipe-app-tauri/scripts crates/screenpipe-core/src`，退出 `0`（有命中，日志 `/tmp/t022-rg.log`）。
- 命中逐项核对（均在 `plan.md` 允许清单内，无按取值分叉）：
  - `scripts/build-frontend.js:76`：动态收集 `NEXT_PUBLIC_*` 时排除退役键，仅用于缓存键去噪。
  - `scripts/build-frontend.test.js:39-40`：退役键未设置/0/1/true/false 组合的负向哈希断言夹具。
  - `scripts/install-local-macos.ts:72-73`：安装环境清理列表，删除继承的 edition 变量。
  - `scripts/install-local-macos.test.ts:20,23`：上述清理行为的测试夹具与断言。
- 绑定检查：`PATH="$HOME/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" bun run bindings:check`，退出 `0`（日志 `/tmp/t022-bindings.log`）；`tauri_bindings_are_current ... ok`，`1 passed; 0 failed; 1160 filtered out`，`released system build slot after 1m 31s`。
- 结论：扫描无清单外命中，绑定生成物一致；旧变量名仅用于清理、排除与负向回归，不参与产品行为。
- 状态：`passed`。

## T024 FR/SC 汇总

| 条目 | 命令/环境 | 退出/结果 | 证据 | 状态 |
|---|---|---|---|---|
| FR-001 | T004/T008 代码删除；T022 静态扫描 | 无产品分支；仅清理/排除/负向断言命中 | 本文件 T022 | passed |
| FR-002 | T011 三组隔离启动 | store 均 `system/true` | T011 | passed |
| FR-003 | T012/T014/T015 | 显式 `en/false` 保持；缺字段回落 `system/true` | T012、T014、T015 | passed |
| FR-004 | T011 App 日志 | `resolved:"zh-CN"`、`frontend 5131/5389`、`native 349/349` | T011 | passed |
| FR-005 | T003/T012/T014 | 启用条件只读偏好；显式 false 保留 | T012、T014 | passed |
| FR-006 | T009/T010/T016 | `cached` 默认生效；`off/generate` 构建未单独执行 | T010、T016 | passed（三态未全量构建） |
| FR-007 | T010/T017 | E2E 快照完整；安装检查 `0` | T010、T017 | passed |
| FR-008 | T021 文档扫描 | 现行文档零命中 | T021 | passed |
| FR-009 | T011/T014/T015 | 非空 DB/store；只读基线未变；回退未实测 | T011、T014、T015 | passed（回退子项 not-run） |
| FR-010 | 认证/权限/PII/单 writer/磁盘检查 | 未执行 | T023 not-run | not-run |
| FR-011 | T002/T003/T007/T012/T013 | 目标测试全部通过 | T002、T003、T007、T012、T013 | passed |
| FR-012 | T020 叙述扫描 | 无“双版本”表述，文件名未改 | T020 | passed |
| FR-013 | T016 缓存哈希测试 | 旧键不改变哈希；I18N/其他 public 键仍改变 | T016 | passed |
| FR-014 | T006/T007/T012/T013/T014 | 前端/Rust/旧 store 默认一致 | T012、T013、T014 | passed |
| FR-015 | T006/T007/T011 | 前端 schema 无遥测键；新 store 无遥测键 | T006、T007、T011 | passed |
| FR-016 | T013/T014 | 旧遥测键加载、保留、不阻断 | T013、T014 | passed |
| SC-001 | T011 | 三组行为一致，单一形态 | T011 | passed |
| SC-002 | T014/T015 | 目标字段逐项保持；无空 DB/store | T014、T015 | passed（回退 not-run） |
| SC-003 | T010/T016/T017 | 快照完整；缓存键随翻译模式变化 | T010、T016、T017 | passed（off/generate 未构建） |
| SC-004 | T023 前端全量；T012/T013/T016-T021/T022 | 目标测试通过；全量 `6470 passed / 2 failed`，两处为 Master-2 既有基线失败 | T023、T022 | failed（仅基线失败） |
| SC-005 | 采集/搜索/时间线/AI/Provider 检查 | 未执行 | T023 not-run | not-run |

- 一致性复核：`spec.md` 的 FR/SC、`plan.md` 的实施顺序、`tasks.md` 的勾选与 `git diff a0bc01aa0..HEAD` 的实现文件一致；未发现需要回写的规格修订。
- 状态：`passed`（汇总完成，包含 `failed`/`not-run` 的诚实记录）。

## T025 最终一致性检查

- 比对基线：使用 `git diff 15687042c...HEAD`（三点，走 merge-base），覆盖 T004/T006/T008/T009 等合并前提交；`git diff a0bc01aa0..HEAD` 会漏掉这些早期删除，不能作为本切片边界。
- 夹带检查：上述 diff 的 `docs/rebrand` 路径无输出；本切片提交未包含主 checkout 的 `docs/rebrand/2026-11-29/assessment.md` 未提交版本。
- 数据边界：diff 中无 `tauri.conf.json`、identifier、`migrations/` 或数据根路径变更；T011/T014 使用独立 `SCREENPIPE_DATA_DIR`，未触碰真实数据。
- 账号/付费/hosted/遥测：产品代码 diff 中无新增入口；关键词命中仅为删除的 `analyticsId`/`analyticsEnabled` 默认值与校验、`store.rs` 旧键保留测试，以及验收文档记录；`posthog`/`stripe`/`checkout`/`hosted` 无新增产品代码。
- 生成物：T005 的 `apps/screenpipe-app-tauri/lib/utils/tauri.ts` 由 `4d1270cd0 chore(bindings): 137 重新生成 Tauri 绑定注释` 提交，位于本分支。
- 任务边界：`tasks.md` T001–T025 全部勾选；变更文件与 `spec.md`/`plan.md` 范围一致。
- 状态：`passed`。

## 后续变更：移除本地化开关（2026-12-01）

用户在评审中确认：界面语言不该有独立开关，字段也不该保留（m01623）。本节记录在 137 合入前追加的收尾改动，T012/T014 的历史证据与结论保持原样，不回写。

- 决定：`uiLocalizationEnabled` / `ui_localization_enabled` 整体从产品代码删除，而不是只隐藏开关。界面只要有翻译资源就翻译，语言由 `uiLocale` 唯一决定，默认 `system`。
- 前端：`lib/i18n/provider.tsx` 去掉 `rolloutEnabled`，`enabled = locales.length > 0`；`lib/hooks/use-settings.tsx` 默认对象与 `applyLocalizationDefaults` 只保留 `uiLocale`；`components/settings/general-settings.tsx` 删除开关，语言下拉在有翻译资源时常驻；`components/language-selector.tsx` 与 `app/onboarding/page.tsx` 的 `useLocalizationEnabled()` 语义收窄为「有翻译资源」。
- Rust：`src-tauri/src/store.rs` 删除 `ui_localization_enabled` 字段与默认值；`src-tauri/src/localization.rs` 删除 `LocaleState.rollout_enabled`、`update`/`refresh`/`initialize` 的参数与诊断里的 `rolloutEnabled`；`src-tauri/src/main.rs` 调用改为 `localization::initialize(app.handle(), &store.ui_locale)`。
- 旧数据：`SettingsStore.extra`（`#[serde(flatten)]`）会原样保留旧 store 里残留的 `uiLocalizationEnabled`，`legacy_agent_upgrade_drops_keys_and_keeps_other_settings` 的断言改为「经 `extra` 保留，不擦用户数据」；不再有任何代码读取它，因此旧的显式 `false` 不再关闭翻译——这是本节声明的行为变化，取代 T012 的「显式 false 保留」结论。
- 绑定：`bun run bindings:generate` 重新生成 `lib/utils/tauri.ts`（`uiLocalizationEnabled` 从 `Settings` 类型消失），`bun run bindings:check` → `tauri_bindings_are_current ... ok`，`1 passed; 1161 filtered`。
- 测试：`bun run test:tauri localization::tests` → `9 passed; 0 failed; 1153 filtered`；`bun run test:tauri store::tests` → `96 passed; 0 failed; 1066 filtered`；`bun run test:vitest lib/i18n/provider.test.tsx lib/hooks/__tests__/use-settings-defaults.test.ts components/settings/__tests__/general-settings-language.test.tsx components/settings/__tests__/general-settings-update.test.tsx` → `11 passed`；`bun run typecheck` exit 0。
- 文档：`apps/screenpipe-app-tauri/README.md` 的 localization 段落改为「无开关，`uiLocale` 是唯一偏好」。
- E2E 夹具：`e2e/helpers/app-launcher.ts` 的旧 store 夹具删除该键，其余字段不变。
- 状态：`passed`（代码、绑定、测试与文档同步）。
