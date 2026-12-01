# Implementation Plan: 去掉 LOCAL_EDITION 构建分流

**Branch**: `feature/remove-local-edition` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Input**: `specs/137-remove-local-edition/spec.md`
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`；spec 基线后只有规格提交 `3b58d209f`、`b09ad06ac`，产品代码无差异。

## Summary

删除 edition 环境变量、Next 公开常量、Rust cfg 与 `local_edition` 模块，让产品代码只剩一条执行分支；新装默认统一为 `uiLocale=system`、`uiLocalizationEnabled=true`；移除已退役的 `analyticsEnabled`/`analyticsId` 前端设置项，旧 store 键由 Rust 宽读保留为未知数据。`SCREENPIPE_I18N_MODE` 三态保持不变，本机安装继续强制 `cached`，E2E 构建入口在未显式选择时默认 `cached`。复用现有设置反序列化、本地化解析和构建队列，不新增依赖、不改数据格式。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri`（Next.js 前端、Tauri `src-tauri`、构建与安装脚本、E2E）；`crates/screenpipe-core`（仅测试命名）；仓库根现行文档。
- **语言与依赖**：TypeScript/React/Next.js、Rust、Bun。无新增依赖；zod、serde、现有构建队列与 sccache 均沿用。
- **接口与调用方**：
  - 删除的输入：`SCREENPIPE_LOCAL_EDITION`、`NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION`、`cfg(screenpipe_local_edition)`、`local_edition::ENABLED`。
  - 保留的输入：`SCREENPIPE_I18N_MODE=off|cached|generate`；本机安装脚本与 E2E 构建默认 `cached`。
  - 设置合同：`SettingsStore` 的 `ui_locale`、`ui_localization_enabled` 默认值；`analyticsEnabled`/`analyticsId` 不再出现在前端 `Settings` 默认值与 zod schema，旧键留在 `extra`。
  - 生成绑定：`apps/screenpipe-app-tauri/lib/utils/tauri.ts` 由 `bun run bindings:generate` 从 Rust 类型注释生成；Rust 注释变化后必须重新生成。
- **数据与部署**：无数据库 schema 变更、无数据迁移、无目录变更。设置文件通过 serde 默认值补齐缺失字段；旧遥测键作为未知顶层键保留。macOS 安装仍受系统签名与本地 API 认证约束。
- **验证工具**：`bun run test`、`bun run test:vitest <files>`、`bun test <files>`、`bun run test:tauri <filter>`、`bun run build:tauri:e2e`、`bun run app:install:local --check`、`bun run bindings:check`。
- **性能与资源约束**：无新增运行时开销；原生编译必须走 machine-wide 队列/sccache，不可用时记录 blocked，不裸跑 Cargo/Tauri。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 固定基线 `15687042c`、worktree 分支与本切片范围；全局改名、数据迁移、OAuth/feed 等列非目标；审阅只确认语言、本地化与遥测三项决策。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 serde 默认值、`resolve_locale`、本地化快照与构建队列；无 schema 变更；旧 store 显式值保留，缺字段回落已声明。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触及采集、SQLite writer、PII、权限与本地 API 认证；仅删设置分支与构建开关；`SCREENPIPE_I18N_MODE` 独立保留。 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | Validation Plan 列出前端、Rust、构建脚本与文档检查；原生命令全部经 `bun run test:tauri`/队列，失败记 blocked。 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | 每个 FR/SC 映射到验证行；acceptance.md 记录 SHA、命令、退出状态与未执行项。 |

## Project Structure

### Documentation (this feature)

```text
specs/137-remove-local-edition/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── tasks.md
└── acceptance.md
```

`contracts/` 不生成：本切片没有对外 API 或跨进程协议变更，设置持久化合同记录在 `data-model.md`。

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/src-tauri/build.rs` | 修改 | 删除 `SCREENPIPE_LOCAL_EDITION` 的 rerun、check-cfg、断言与 `rustc-cfg`；保留翻译快照嵌入逻辑。 |
| `apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs` | 删除 | 删除 `ENABLED` 常量模块。 |
| `apps/screenpipe-app-tauri/src-tauri/src/main.rs` | 修改 | 删除 `mod local_edition;`。 |
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | 修改 | 默认值固定为 `system`/`true`；更新字段注释；Pipe 数量测试去掉 `cfg(screenpipe_local_edition)` 并改名；旧遥测兼容测试保留。 |
| `apps/screenpipe-app-tauri/src-tauri/src/localization.rs` | 修改 | `refresh` 只使用用户偏好；默认值与缺字段测试断言固定值；新增显式 `false` 保留测试。 |
| `crates/screenpipe-core/src/workflows/pipeline.rs` | 修改 | 测试名去掉 `_in_local_edition`，断言不变。 |
| `apps/screenpipe-app-tauri/next.config.mjs` | 修改 | 删除仅用于注入 `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION` 的 `env` 块。 |
| `apps/screenpipe-app-tauri/lib/local-edition.ts` | 删除 | 删除前端 edition 常量；确认无残留 import。 |
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | 修改 | 删除 import；默认 `uiLocale:"system"`、`uiLocalizationEnabled:true`；删除 `analyticsId`、`analyticsEnabled` 默认与 mock 特例；清理注释。 |
| `apps/screenpipe-app-tauri/lib/i18n/provider.tsx` | 修改 | 删除 import；`rolloutEnabled` 只读 `settings.uiLocalizationEnabled === true`。 |
| `apps/screenpipe-app-tauri/lib/utils/validation.ts` | 修改 | 从设置 schema 删除 `analyticsEnabled`、`analyticsId`。 |
| `apps/screenpipe-app-tauri/lib/auth-guard.tsx` | 修改 | 仅清理提到 `LOCAL_EDITION` 的注释，行为不变。 |
| `apps/screenpipe-app-tauri/lib/utils/tauri.ts` | 修改（生成） | 由 `bindings:generate` 更新本地化字段注释，不手改。 |
| `apps/screenpipe-app-tauri/lib/auth-guard.test.tsx` | 修改 | 删除 `@/lib/local-edition` mock 与 `it.each` 参数化，保留单路径断言。 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-logout-persistence.test.tsx` | 修改 | 同上：删除 mock、`state.local` 与 edition 参数化。 |
| `apps/screenpipe-app-tauri/components/activity-ledger.test.tsx` | 修改 | 删除未使用的 edition mock 与 `mocks.local` 赋值。 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-collection-normalization.test.ts` | 修改 | 用仍存在的字段替换 `analyticsEnabled` 样例。 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-settings-defaults.test.ts` | 创建 | 断言前端默认 `system`/启用、且默认对象不含两个遥测键。 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.js` | 修改 | `INPUT_ENV` 删除 `SCREENPIPE_LOCAL_EDITION`。 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.test.js` | 修改 | 删除 edition 改变哈希的正向测试；新增 edition 不再改变哈希的回归断言；保留翻译模式测试。 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` | 修改 | 环境清理列表增加 `SCREENPIPE_LOCAL_EDITION`；返回环境删除 edition 覆盖，保留 `SCREENPIPE_I18N_MODE:"cached"`。 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts` | 修改 | 断言 edition 被清除、cached 与签名身份保留；更新测试名。 |
| `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` | 修改 | `e2e` 分支设置 `env.SCREENPIPE_I18N_MODE ??= "cached"`。 |
| `apps/screenpipe-app-tauri/scripts/dev-web.test.ts` | 修改 | 启动 mock 的 env 删除 `SCREENPIPE_LOCAL_EDITION`。 |
| `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus.ts` | 修改 | 删除 `SCREENPIPE_LOCAL_EDITION:"1"`，保留 cached。 |
| `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus.test.ts` | 修改 | 删除 edition 断言，更新测试名。 |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts` | 修改 | 只改注释/标题中的双版本叙述，文件名不变。 |
| `apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts` | 修改 | 只改内部提示文案，不声称双版本，文件名不变。 |
| `apps/screenpipe-app-tauri/e2e/COVERAGE.md` | 修改 | 更新该 spec 的描述，不改文件名键。 |
| `apps/screenpipe-app-tauri/e2e/coverage-map.json` | 修改 | 同上，只改 `notes`。 |
| `AGENTS.md` | 修改 | E2E 构建命令去掉 edition 变量。 |
| `README.md` | 修改 | 本地运行命令去掉 edition 变量。 |
| `apps/screenpipe-app-tauri/README.md` | 修改 | E2E 命令与本地化章节去掉 edition 构建说明；“新装默认简体中文”改为跟随系统；日期段落保留为历史。 |
| `docs/macos-dev-builds.md` | 修改 | 删除“脚本固定 SCREENPIPE_LOCAL_EDITION=1”的叙述。 |
| `docs/features/agent.md` | 修改 | 删除 E2E 构建命令中的 edition 变量。 |

## Implementation & Dependencies

1. **U1 Rust 产品分支与默认值**（无前置）：删 `local_edition.rs`、`main.rs` 模块声明、`build.rs` edition 块；`store.rs` 默认值与注释；`localization.rs` 启用条件与三处测试断言；`store.rs` Pipe 测试去 cfg/改名；`pipeline.rs` 测试改名。完成后跑 `bun run test:tauri localization::tests`、`bun run test:tauri store::tests`、`bun run test:tauri pipeline::`，并 `bun run bindings:generate`。
2. **U2 前端运行时收敛**（无前置）：删 `lib/local-edition.ts` 与 `next.config.mjs` 注入；`use-settings.tsx` 默认值与遥测字段；`provider.tsx` 启用条件；`validation.ts` schema；清理 `auth-guard.tsx` 注释。完成后 `bun run typecheck` 与前端目标测试。
3. **U3 前端测试收敛**（依赖 U2）：三个 edition mock/参数化测试收敛；新增默认值测试；替换遥测校验样例。
4. **U4 构建与安装入口**（无前置，可与 U1/U2 并行）：`build-frontend.js` 缓存输入、`install-local-macos.ts` 环境清理、`native-build-queue.ts` E2E 默认 cached、`dev-web.test.ts` 夹具。
5. **U5 E2E 资产叙述**（依赖 U4）：F9 夹具去 edition；两个 `local-edition` 文件只改内部叙述；覆盖描述同步。
6. **U6 现行文档**（依赖 U1/U4）：`AGENTS.md`、根/应用 README、macOS 构建文档、Agent 文档；历史段落与既有规格不改。

共享文件不并行：U1 与 U6 的绑定生成有顺序依赖；U2 与 U3 共享前端类型与 mock 语义。

## Migration & Recovery

- 不执行数据 migration，不改变数据库 schema、设置文件名、数据根或 keychain 身份。
- 旧 store 通过 serde 默认值补齐缺失字段；显式语言、本地化、Provider、隐私、暂停/过滤值原样保留。缺 `ui_localization_enabled` 的老用户回落到 `true` 是本规格已声明的预期变化。
- `analyticsEnabled`/`analyticsId` 不再是设置类型的一部分，但旧键由宽读保留在 `extra`，回写不丢；不新增替代字段、不上传。
- 回滚只需回退代码；用户数据未被改写。不得通过清空用户目录或删除 migration 记录来模拟恢复。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/FR-010 | `rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION|screenpipe_local_edition|local_edition" apps/screenpipe-app-tauri/src-tauri apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/next.config.mjs apps/screenpipe-app-tauri/scripts crates/screenpipe-core` | 工作树，排除生成物与历史文档 | 产品代码零命中（历史 specs/docs/evals 除外） | acceptance.md「代码残留扫描」 |
| FR-002/FR-014/SC-001 | `bun run test:tauri localization::tests`；`bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts` | 原生构建队列 + vitest | Rust 默认 `system`/`true`；前端默认对象相同且无遥测键 | acceptance.md「默认值」 |
| FR-003/FR-016/SC-002 | `bun run test:tauri localization::tests`；`bun run test:tauri store::tests` | 旧 store fixture：显式 `false`、缺字段、含 analytics 键 | 显式值保留；缺字段回落到 `true`；旧键不阻断且留在 `extra` | acceptance.md「旧 store 兼容」 |
| FR-005/SC-001 | `bun run test:vitest lib/i18n/provider.test.tsx`（若无则 `bun run test` 覆盖） | 浏览器 mock | 不得出现 `LOCAL_EDITION ||` 行为 | acceptance.md「前端 provider」 |
| FR-006/FR-007/FR-013/SC-003 | `bun test scripts/build-frontend.test.js scripts/install-local-macos.test.ts`；`bun run build:tauri:e2e` | 无 edition 变量的干净 env；构建队列 | 缓存随翻译模式变化、不随 edition 变化；安装 env 固定 cached；E2E 默认 cached | acceptance.md「构建与安装」 |
| FR-011/SC-004 | `bun run test:vitest lib/auth-guard.test.tsx lib/hooks/__tests__/settings-logout-persistence.test.tsx components/activity-ledger.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts` | vitest | 原 edition 条件测试收敛后通过，覆盖不减少 | acceptance.md「前端测试」 |
| FR-004/SC-001 | `bun run test:tauri localization::tests`；`bun run dev:web` 人工检查语言选择器 | 隔离配置/mock | 默认跟随系统，离线资源可用，显式选择保持 | acceptance.md「本地化」 |
| FR-008/SC-004 | `rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION" AGENTS.md README.md apps/screenpipe-app-tauri/README.md docs/macos-dev-builds.md docs/features/agent.md` | 工作树 | 现行文档零命中；日期段落历史记录除外 | acceptance.md「现行文档」 |
| FR-012/SC-004 | `rg -n "LOCAL_EDITION=1|双版本|本地个人版与通用版" apps/screenpipe-app-tauri/e2e` | 工作树 | E2E 内部叙述不再声称双版本；文件名保留 | acceptance.md「E2E 叙述」 |
| FR-009/SC-002 | 隔离 `SCREENPIPE_DATA_DIR` 启动受管二进制并比对设置文件 | 全新目录 + 旧 store 副本 | 不生成空 DB/空 store；显式设置保持 | acceptance.md「隔离启动」 |
| FR-010/SC-005 | `bun run test`；已有采集/搜索/时间线/AI 回归按改动面选择 | 本地前端测试 + 受管原生 | 不退化；未跑项记录 not-run/blocked | acceptance.md「回归」 |

队列或 sccache 不可用时，所有原生与 E2E 构建行记录 blocked，不回退裸 Cargo/Tauri；浏览器 mock 只证明 React 行为。

## Complexity Tracking

无原则偏离。删除分支减少条件复杂度；唯一新增测试是默认值回归与缓存负向断言，用于防止分叉重新长回。

## 实施前核对（T001）

- worktree 分支 `feature/remove-local-edition`，规格提交前起点为 `15687042cac103807721a52546581aa06b491ec3`；`git diff 15687042c..HEAD -- apps crates AGENTS.md README.md docs/macos-dev-builds.md docs/features/agent.md` 为空，规格提交未夹带产品代码。
- `docs/rebrand/2026-11-29/assessment.md` 在 worktree 中是基线已跟踪文件，工作树干净；主 checkout 的未提交版本不属于本切片，本切片不修改该文件。
- 影响面限于 plan.md「Project Structure」列出的设置默认值、本地化启用条件、构建/安装/E2E 入口、测试夹具与现行文档；采集、SQLite、认证、权限、PII 与数据目录无调用点变更。
