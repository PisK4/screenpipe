---
description: "137 去掉 LOCAL_EDITION 分流：任务与验收"
---

# Tasks: 去掉 LOCAL_EDITION 构建分流

**Input**: `specs/137-remove-local-edition/` 的 `spec.md`、`plan.md`、`research.md`、`data-model.md`、`quickstart.md`。
**Prerequisites**: `spec.md`、`plan.md`。
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`；规格提交 `3b58d209f`、`b09ad06ac`、`af1d5fe83`。

## Format & Evidence

- 每个任务完成后单独 commit；提交只包含该任务文件，不夹带主 checkout 的 `docs/rebrand/2026-11-29/assessment.md`。
- Rust 验证只用 `bun run test:tauri <filter>`；队列或 sccache 不可用时记 `blocked`，不裸跑 Cargo/Tauri。
- 前端 Browser Mock 只证明 React 行为；原生设置/本地化须由受管 Tauri 测试或隔离安装实例证明。
- 未执行、失败、阻塞项写入 `acceptance.md`，保持未完成，不以勾选或 Converged 代替。

## Phase 1: 范围与前置条件

- [ ] T001 核对 worktree、分支与基线：确认 `feature/remove-local-edition` 起点为 `15687042cac103807721a52546581aa06b491ec3`，产品代码无规格外改动，`docs/rebrand/2026-11-29/assessment.md` 不在本 worktree；将影响面与核对结果补入 `specs/137-remove-local-edition/plan.md`，对应 FR-001、FR-010。

## Phase 2: User Story 1 - 新装用户拿到单一产品形态 (Priority: P1)

**Goal**: 删除 edition 产品分支，新装默认 `uiLocale=system`、`uiLocalizationEnabled=true`，移除退役遥测设置项，E2E 构建默认离线快照。
**Independent Test**: 全新隔离配置、未设置 edition 环境变量启动，检查默认值、离线资源与设置项；再设旧变量重复启动，行为一致。
**Dependencies**: T001。

- [ ] T002 [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 将 `SettingsStore::default()` 的 `ui_locale` 固定为 `system`、`ui_localization_enabled` 固定为 `true`，更新字段注释；同时去掉 `store.rs` 中 `local_personal_pipes_survive_refresh_and_restart_without_a_limit` 的 `#[cfg(screenpipe_local_edition)]` 并改名为 `pipes_survive_refresh_and_restart_without_a_limit`，将 `crates/screenpipe-core/src/workflows/pipeline.rs` 的 `rollout_defaults_to_enabled_in_local_edition` 改名为 `rollout_defaults_to_enabled`（断言不变）；运行 `bun run test:tauri store::tests` 与 `bun run test:tauri pipeline::`，对应 FR-002、FR-011、FR-014。
- [ ] T003 [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/localization.rs` 将 `refresh` 的启用条件改为只读用户偏好，删除 `crate::local_edition::ENABLED`；把默认值与缺字段测试的断言固定为 `ui_locale == "system"`、`ui_localization_enabled == true`；运行 `bun run test:tauri localization::tests`，对应 FR-003、FR-005、FR-014。
- [ ] T004 [US1] 删除 `apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs`，删除 `apps/screenpipe-app-tauri/src-tauri/src/main.rs` 的 `mod local_edition;`，删除 `apps/screenpipe-app-tauri/src-tauri/build.rs` 中 `SCREENPIPE_LOCAL_EDITION` 的 rerun/check-cfg/断言/`cargo:rustc-cfg` 块，保留 `SCREENPIPE_I18N_MODE` 翻译快照逻辑；运行 `bun run test:tauri localization::tests` 与 `bun run test:tauri store::tests` 验证普通构建可编译，对应 FR-001、FR-006、FR-011。
- [ ] T005 [US1] 在 `apps/screenpipe-app-tauri` 运行 `bun run bindings:generate`，更新 `lib/utils/tauri.ts` 中本地化字段注释；确认 `bun run bindings:check` 通过；提交生成物，不手改，对应 FR-014。
- [ ] T006 [US1] 在 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` 删除 `LOCAL_EDITION` import 与 `analyticsId`、`analyticsEnabled` 默认值，固定 `uiLocale:"system"`、`uiLocalizationEnabled:true`；在 `lib/i18n/provider.tsx` 删除 import 并令 `rolloutEnabled` 只读 `settings.uiLocalizationEnabled === true`；在 `lib/utils/validation.ts` 删除 `analyticsEnabled`、`analyticsId` schema；删除 `next.config.mjs` 的 edition `env` 注入；清理 `lib/auth-guard.tsx` 中 `LOCAL_EDITION` 注释；运行 `bun run typecheck`，对应 FR-001、FR-002、FR-005、FR-015。
- [ ] T007 [US1] 收敛前端测试：在 `lib/auth-guard.test.tsx`、`lib/hooks/__tests__/settings-logout-persistence.test.tsx` 删除 `@/lib/local-edition` mock 与 `it.each` edition 参数化，保留单路径断言；在 `components/activity-ledger.test.tsx` 删除未使用的 edition mock 与 `mocks.local` 赋值；在 `lib/hooks/__tests__/settings-collection-normalization.test.ts` 用仍存在字段替换 `analyticsEnabled` 样例；新增 `lib/hooks/__tests__/use-settings-defaults.test.ts` 断言默认 `system`/`true` 且无两个遥测键；运行 `bun run test:vitest lib/auth-guard.test.tsx lib/hooks/__tests__/settings-logout-persistence.test.tsx components/activity-ledger.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts lib/hooks/__tests__/use-settings-defaults.test.ts`，对应 FR-011、FR-014、FR-015。
- [ ] T008 [US1] 在 T006、T007 完成后删除 `apps/screenpipe-app-tauri/lib/local-edition.ts`，确认产品代码与测试不再 import；运行 `bun run typecheck` 与 T007 的 vitest 目标文件，对应 FR-001。
- [ ] T009 [US1] 在 `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` 的 `e2e` 分支设置 `env.SCREENPIPE_I18N_MODE ??= "cached"`，保留显式覆盖；运行 `bun run typecheck` 并检查 E2E 构建命令日志，对应 FR-006、FR-007。
- [ ] T010 [US1] 执行 `bun run build:tauri:e2e`（受管队列），确认未显式设置 `SCREENPIPE_I18N_MODE` 时构建按 `cached` 运行且产物含完整翻译快照；将命令、环境、退出状态与证据写入 `specs/137-remove-local-edition/acceptance.md`；队列/sccache 不可用则记 `blocked`，对应 FR-007、SC-003。
- [ ] T011 [US1] 用受管二进制在全新 `SCREENPIPE_DATA_DIR`（`mktemp -d`）启动，分别在未设置与显式 `SCREENPIPE_LOCAL_EDITION=1`/`0` 下检查产品入口、`uiLocale`、本地化、离线语言资源与设置项清单；结果写入 `acceptance.md`；无可用二进制则记 `not-run`/`blocked`，对应 FR-002、FR-009、FR-015、SC-001。

## Phase 3: User Story 2 - 已有用户的设置不被重置 (Priority: P1)

**Goal**: 旧 store 的显式语言、本地化、Provider、隐私、暂停/过滤保持；缺字段按已声明默认回落；旧遥测键不阻断且留在 `extra`。
**Independent Test**: 用含显式值的旧 store 启动新构建，逐项比对；再启动一次确认无新增空 DB/空 store。
**Dependencies**: T002、T003、T006、T007。

- [ ] T012 [US2] 在 `apps/screenpipe-app-tauri/src-tauri/src/localization.rs` 新增测试：旧 store JSON 显式 `uiLocalizationEnabled:false` 且 `uiLocale:"en"` 时，加载后仍为 `false`/`en`；无法通过公开 API 构造时改用 `SettingsStore` 反序列化入口；运行 `bun run test:tauri localization::tests`，对应 FR-003、SC-002。
- [ ] T013 [US2] 复核并运行 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 的 `retired_telemetry_and_plan_keys_still_load_from_an_old_store` 与 `crates/screenpipe-config/src/recording.rs` 旧键夹具，确认旧 `analyticsEnabled`/`analyticsId` 不报错、留在 `extra`、其他设置保留；运行 `bun run test:tauri store::tests`，对应 FR-016、SC-002。
- [ ] T014 [US2] 用旧 store 夹具（显式语言、本地化 `false`、Provider/隐私/暂停字段、旧遥测键）在隔离 `SCREENPIPE_DATA_DIR` 启动受管二进制，比对升级前后设置与数据目录，确认无空 DB/空 store；结果写入 `acceptance.md`；无二进制则记 `not-run`/`blocked`，对应 FR-003、FR-009、SC-002。
- [ ] T015 [US2] 在 `specs/137-remove-local-edition/acceptance.md` 明确记录「缺 `ui_localization_enabled` 的旧用户回落到启用」属预期变化及回滚语义，避免静默发生；对应 FR-003、SC-002。

## Phase 4: User Story 3 - 构建与验收入口不再按 edition 分叉 (Priority: P2)

**Goal**: 测试、构建、安装、E2E 与现行文档只保留一个形态；翻译模式仍独立影响缓存与产物。
**Independent Test**: 按现行文档执行前端/原生测试、E2E 构建与本机安装检查，命令不含 edition，翻译模式仍可切换。
**Dependencies**: T004、T008、T009。

- [ ] T016 [P] [US3] 在 `apps/screenpipe-app-tauri/scripts/build-frontend.js` 的 `INPUT_ENV` 删除 `SCREENPIPE_LOCAL_EDITION`；在 `scripts/build-frontend.test.js` 删除 edition 改变哈希的正向测试，新增「edition 变量不再改变哈希、`SCREENPIPE_I18N_MODE` 仍改变哈希」断言；运行 `bun test scripts/build-frontend.test.js`，对应 FR-006、FR-013、SC-003。
- [ ] T017 [P] [US3] 在 `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` 的环境清理列表加入 `SCREENPIPE_LOCAL_EDITION`，返回环境删除 edition 覆盖并保留 `SCREENPIPE_I18N_MODE:"cached"` 与签名身份；更新 `scripts/install-local-macos.test.ts` 断言 edition 被清除、cached 保留；运行 `bun test scripts/install-local-macos.test.ts` 与 `bun run app:install:local --check`，对应 FR-007、SC-003。
- [ ] T018 [P] [US3] 在 `apps/screenpipe-app-tauri/scripts/dev-web.test.ts` 的 mock 启动 env 删除 `SCREENPIPE_LOCAL_EDITION`，保留 `SCREENPIPE_I18N_MODE:"cached"`；运行 `bun test scripts/dev-web.test.ts`，对应 FR-001、FR-011。
- [ ] T019 [P] [US3] 在 `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus.ts` 删除 `SCREENPIPE_LOCAL_EDITION:"1"`，保留 `SCREENPIPE_I18N_MODE:"cached"`；更新 `e2e/fixtures/f9-focus.test.ts` 的测试名与断言；运行对应 `bun test`，对应 FR-007、FR-012。
- [ ] T020 [US3] 只改叙述、不改文件名：更新 `apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts` 注释、`e2e/local-edition.e2e.ts` 提示文案、`e2e/COVERAGE.md` 描述与 `e2e/coverage-map.json` 的 `notes`，删除“双版本/本地版专属”表述；用 `rg -n "双版本|本地个人版与通用版|LOCAL_EDITION=1" apps/screenpipe-app-tauri/e2e` 复查，对应 FR-012、SC-004。
- [ ] T021 [US3] 更新现行文档：`AGENTS.md:37`、根 `README.md` 开发命令、`apps/screenpipe-app-tauri/README.md` 的 E2E 命令与本地化章节（“新安装默认简体中文”改为跟随系统）、`docs/macos-dev-builds.md` 的 edition 固定说明、`docs/features/agent.md` 的 E2E 命令；保留 README 产品名称、带日期历史段落、既有规格与 `docs/rebrand` 记录；用 `rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION" AGENTS.md README.md apps/screenpipe-app-tauri/README.md docs/macos-dev-builds.md docs/features/agent.md` 确认现行文档零命中，对应 FR-008、SC-004。

## Phase 5: 收尾与交付

- [ ] T022 运行最终静态检查：`rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION|screenpipe_local_edition|local_edition" apps/screenpipe-app-tauri/src-tauri apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/next.config.mjs apps/screenpipe-app-tauri/scripts crates/screenpipe-core/src`，确认产品代码零命中（历史文档与 E2E 文件名除外）；运行 `bun run bindings:check`；结果写入 `acceptance.md`，对应 FR-001、FR-013、SC-004。
- [ ] T023 运行共同回归：`bun run test`（前端全量），并按改动面选择受管原生测试；采集/搜索/时间线/内置 AI/自选 Provider 的既有检查未执行时记 `not-run`，不写成通过；结果写入 `acceptance.md`，对应 FR-010、SC-005。
- [ ] T024 在 `specs/137-remove-local-edition/acceptance.md` 汇总每个 FR/SC 的命令、环境、退出状态、证据位置与 `passed`/`failed`/`blocked`/`not-run`；复核 `spec.md`、`plan.md`、`tasks.md` 与实际实现一致；如有修订先更新文档再提交，对应全部 FR/SC。
- [ ] T025 最终一致性检查：确认无任务夹带主 checkout 调查记录、无数据迁移/identifier/数据根变更、无新增账号/付费/hosted/遥测入口；提交收尾文档，对应 FR-009、FR-010、SC-005。

## Dependencies & Execution Order

- T001 → T002 → T003 → T004 → T005；T002/T003 保持 `local_edition` 模块存在，T004 最后删除，避免中间提交无法编译。
- T002 → T006 → T007 → T008；T008 删除前端常量前必须先完成 T006/T007。
- T006 → T012；T003 → T012；T006/T007 → T013。
- T004、T008、T009 → T016/T017/T018/T019；T009 → T010 → T011；T010 → T020 的 E2E 语义。
- T021 依赖 T004、T008、T009、T016、T017，确保文档命令与实际入口一致。
- T022-T025 依赖全部实施任务；T023 的未执行项不得阻塞 T024 的如实记录。

**可并行**：T016、T017、T018、T019 文件互不重叠，可在 T008 后并行；T012 与 T013 可并行（不同文件）；T020 的叙述修改与 T021 文档修改可由不同人并行，但 T020 必须在 T010 之后确认 E2E 默认行为。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001、FR-010 | T002-T004、T006、T008 | T022 残留扫描、T025 边界检查 → acceptance.md |
| FR-002、FR-014、SC-001 | T002、T003、T006 | T007 默认值测试、T011 隔离启动、T022 → acceptance.md |
| FR-003、FR-016、SC-002 | T002、T003、T012、T013 | T012/T013 原生测试、T014 旧 store 启动 → acceptance.md |
| FR-004、FR-005 | T003、T006 | T003 localization 测试、T007/T010 → acceptance.md |
| FR-006、FR-007、FR-013、SC-003 | T004、T009、T016、T017 | T010 E2E 构建、T016/T017 脚本测试 → acceptance.md |
| FR-008、FR-012、SC-004 | T020、T021 | T020/T021 的 `rg` 检查 → acceptance.md |
| FR-009 | T004、T011、T014 | T011/T014 隔离启动 → acceptance.md |
| FR-011、SC-004 | T002、T004、T007 | T002/T003/T007 目标测试 → acceptance.md |
| FR-015 | T006、T007 | T007 默认值/校验测试、T011 设置项清单 → acceptance.md |
| SC-005 | T023、T025 | 前端全量回归、未跑项记录 → acceptance.md |

## Blocked & Remaining Work

- 原生构建队列/sccache 不可用时，T010、T011、T014 及 T023 的原生部分记 `blocked`，下一步为恢复受管队列后重跑；不得回退裸 Cargo/Tauri。
- 无可用受管二进制时，T011、T014 记 `not-run`；Browser Mock 结果不能替代。
- 当前无已知 failed 项。实施中新发现的阻塞必须回填本表与 `acceptance.md`，不得删除需求来接受现状。
