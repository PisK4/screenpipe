# Implementation Plan: 去掉 LOCAL_EDITION 构建分流

**Branch**: `feature/remove-local-edition` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Input**: `specs/137-remove-local-edition/spec.md`
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`；需求与代码取证以此为准，不因实施推进改写基线。初始规格提交为 `3b58d209f`、`b09ad06ac`、`af1d5fe83`、`24d452685`；本次 analyze 修订时 worktree HEAD 为 `ed742efef7ad31a6fdb3d1ac71a3125206f4dde1`，已有设置默认值与测试命名的产品改动，不再声称当前产品代码无差异。任务状态须由实际验收证据更新，本次修订不代为勾选。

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
- **数据与部署**：无数据库 schema 变更、无数据 migration、无目录变更。Rust 通过 serde 默认值回落，前端从裸 store 加载与处理变更通知时只补缺失的两项本地化字段；旧遥测键作为未知顶层键保留。正常保存可能物化新默认，代码回退不等于恢复升级前 store。macOS 安装仍受系统签名与本地 API 认证约束。
- **验证工具与目录**：App 命令在 `apps/screenpipe-app-tauri` 执行：`bun run test`、`bun run test:vitest <files>`、`bun test <files>`、`bun run test:tauri <filter>`、`bun run build:tauri:e2e`、`bun run app:install:local --check`、`bun run bindings:check`。普通 workspace crate 在仓库根执行 `cargo test -p screenpipe-core <filter>`、`cargo test -p screenpipe-config <filter>`；过滤测试须确认实际执行的目标测试数大于零。
- **性能与资源约束**：无新增运行时开销；App 的 `src-tauri` 原生测试与构建必须走 machine-wide 队列/sccache，不可用时记录 blocked，不裸跑该 App 的 Cargo/Tauri。普通 workspace crate 沿用 `AGENTS.md` 的收窄 Cargo 测试入口，不把 App 队列限制扩展到它们。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 固定基线 `15687042c`、worktree 分支与本切片范围；全局改名、数据迁移、OAuth/feed 等列非目标；审阅只确认语言、本地化与遥测三项决策。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 serde 默认值、`resolve_locale`、本地化快照与构建队列；无 schema 变更；旧 store 显式值保留，缺字段回落已声明。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触及采集、SQLite writer、PII、权限与本地 API 认证；仅删设置分支与构建开关；`SCREENPIPE_I18N_MODE` 独立保留。 |
| 本地 eval 和目标平台验证进入任务，App 原生检查使用官方队列 | Validation Plan 区分 App 的 `test:tauri` 与 workspace core/config 的收窄 Cargo 命令；过滤结果须非零；App 队列不可用记 blocked，不绕过。 |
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
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | 修改 | 删除 import；默认 `uiLocale:"system"`、`uiLocalizationEnabled:true`；裸 store 加载与设置变更通知共用局部缺省填充，仅补这两项缺失值、保留显式 `false` 与其他字段；删除遥测默认与 mock 特例。 |
| `apps/screenpipe-app-tauri/lib/i18n/provider.tsx` | 修改 | 删除 import；`rolloutEnabled` 只读缺省填充后的 `settings.uiLocalizationEnabled === true`。 |
| `apps/screenpipe-app-tauri/lib/utils/validation.ts` | 修改 | 从设置 schema 删除 `analyticsEnabled`、`analyticsId`。 |
| `apps/screenpipe-app-tauri/lib/auth-guard.tsx` | 修改 | 仅清理提到 `LOCAL_EDITION` 的注释，行为不变。 |
| `apps/screenpipe-app-tauri/lib/utils/tauri.ts` | 修改（生成） | 由 `bindings:generate` 更新本地化字段注释，不手改。 |
| `apps/screenpipe-app-tauri/lib/auth-guard.test.tsx` | 修改 | 删除 `@/lib/local-edition` mock 与 `it.each` 参数化，保留单路径断言。 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-logout-persistence.test.tsx` | 修改 | 同上：删除 mock、`state.local` 与 edition 参数化。 |
| `apps/screenpipe-app-tauri/components/activity-ledger.test.tsx` | 修改 | 删除未使用的 edition mock 与 `mocks.local` 赋值。 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-collection-normalization.test.ts` | 修改 | 用仍存在的字段替换 `analyticsEnabled` 样例。 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-settings-defaults.test.ts` | 创建 | 除默认对象断言外，用裸 store mock 覆盖真实加载及变更通知：两字段分别缺失、均缺失、显式语言/false；其他设置与未知键不变。 |
| `apps/screenpipe-app-tauri/lib/i18n/provider.test.tsx` | 创建 | 挂载实际 `LocalizationProvider` 与设置 hook，mock 持久层及本地资源边界；等待加载/变更完成后验证 true、显式 false、缺字段回落的启用与 locale 行为，不以底层 `runtime.test.tsx` 代替。 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.js` | 修改 | `INPUT_ENV` 删除 `SCREENPIPE_LOCAL_EDITION`，动态 public 键收集显式排除 `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION`；保留其他有效 public 输入。 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.test.js` | 修改 | 两个旧变量分别覆盖未设置、0、1、true、false，并覆盖组合残留，哈希应不变；保留翻译模式和其他有效 public 输入改变哈希的断言。 |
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

1. **U1 Rust 产品分支与默认值**（无前置）：删 `local_edition.rs`、`main.rs` 模块声明、`build.rs` edition 块；`store.rs` 默认值与注释；`localization.rs` 启用条件与测试；`store.rs` Pipe 测试去 cfg/改名；`pipeline.rs` 测试改名。App 目录执行 `bun run test:tauri localization::tests`、`bun run test:tauri store::tests` 与 `bun run bindings:generate`；仓库根执行 `cargo test -p screenpipe-core rollout_defaults_to_enabled` 与 `cargo test -p screenpipe-config deserializes_real_store_bin_shape`，确认输出实际运行目标测试，不能把零测试计作通过。
2. **U2 前端运行时收敛**（无前置）：删 `lib/local-edition.ts` 与 `next.config.mjs` 注入；`use-settings.tsx` 默认值、旧 store 加载与变更通知的两字段缺省填充、遥测字段；`provider.tsx` 启用条件；`validation.ts` schema；清理 `auth-guard.tsx` 注释。完成后 `bun run typecheck` 与前端目标测试。
3. **U3 前端测试收敛**（依赖 U2）：三个 edition mock/参数化测试收敛；新增 `use-settings-defaults.test.ts` 覆盖默认对象、真实 store 加载与变更通知；新增 `lib/i18n/provider.test.tsx` 覆盖实际 provider 在加载/通知后的 true、显式 false、缺字段回落行为；替换遥测校验样例。
4. **U4 构建与安装入口**（无前置，可与 U1/U2 并行）：`build-frontend.js` 从固定及动态输入中排除两个旧变量，测试各自未设置/0/1/true/false 及组合残留不改变哈希，保留翻译模式与有效 public 输入的正向断言；`install-local-macos.ts` 环境清理、`native-build-queue.ts` E2E 默认 cached、`dev-web.test.ts` 夹具。
5. **U5 E2E 资产叙述**（依赖 U4）：F9 夹具去 edition；两个 `local-edition` 文件只改内部叙述；覆盖描述同步。
6. **U6 现行文档**（依赖 U1/U4）：`AGENTS.md`、根/应用 README、macOS 构建文档、Agent 文档；历史段落与既有规格不改。

共享文件不并行：U1 与 U6 的绑定生成有顺序依赖；U2 与 U3 共享前端类型与 mock 语义。

## Migration & Recovery

- 不执行数据 migration，不改变数据库 schema、设置文件名、数据根或 keychain 身份。
- Rust 通过 serde 默认值回落；前端裸 store 加载与变更通知只为缺失的 `uiLocale` / `uiLocalizationEnabled` 补 `system` / `true`。显式语言、本地化、Provider、隐私、暂停/过滤及未知键原样保留，不做全对象默认合并。缺本地化开关的老用户回落到 `true` 是已声明的预期变化。
- `analyticsEnabled`/`analyticsId` 不再是设置类型的一部分，但旧键由宽读保留在 `extra`，回写不丢；不新增替代字段、不上传。
- 正常保存可能将缺失的本地化字段写为新默认；代码回退不自动撤销这次保存，也不保证字段重新缺失。T015 用隔离副本分别验证未物化与已保存两种情况，保留旧版本/构建输入和设置差异证据。若需要恢复升级前精确状态，须另获授权后使用升级前 store 副本，并提示副本之后的设置修改会被覆盖；不自动恢复、不清空目录、不删除 migration 记录。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/FR-010 | `rg -n -e "SCREENPIPE_LOCAL_EDITION" -e "NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION" -e "screenpipe_local_edition" -e "local_edition" apps/screenpipe-app-tauri/src-tauri apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/next.config.mjs apps/screenpipe-app-tauri/scripts crates/screenpipe-core/src` | 仓库根；逐条核对下方允许清单，不整文件排除 | 除限定的清理/排除输入及负向断言外零命中；不得有产品取值分叉 | acceptance.md「代码残留扫描」记录原始输出、退出码与逐项理由 |
| FR-002/FR-014/SC-001 | `bun run test:tauri localization::tests`；`bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts` | App 目录；原生队列 + 裸 store/变更通知 mock | 默认与真实加载/通知后均为 system/true；显式 false、其他设置和未知键不变；默认对象无遥测键 | acceptance.md「默认值与前端缺省填充」 |
| FR-003/FR-016/SC-002 | App：`bun run test:tauri localization::tests`、`bun run test:tauri store::tests`；仓库根：`cargo test -p screenpipe-config deserializes_real_store_bin_shape` | 旧 store fixture：显式 false、缺字段、analytics 键；记录实际测试名/数量，不能为零 | 显式值保留；缺字段回落到 true；旧键不阻断且留在 extra，回写不丢 | acceptance.md「旧 store 兼容」 |
| FR-003/FR-005/FR-014/SC-001 | `bun run test:vitest lib/hooks/__tests__/use-settings-defaults.test.ts lib/i18n/provider.test.tsx` | App 目录；T007 创建两个测试文件，挂载实际 provider/设置 hook，mock 持久层与本地资源 | 等待加载/通知后：true 启用，显式 false 关闭，缺字段补 true；显式 locale 保留、缺失 locale 为 system；不依赖 edition | acceptance.md「前端 provider」 |
| FR-006/FR-007/FR-013/SC-003 | `bun test scripts/build-frontend.test.js scripts/install-local-macos.test.ts`；`bun run build:tauri:e2e` | App 目录；两个旧变量分别未设置/0/1/true/false 及组合残留；App 构建队列 | 两旧变量不改变缓存；翻译模式和其他有效 public 输入仍改变缓存；安装固定 cached、E2E 默认 cached | acceptance.md「构建与安装」 |
| FR-011/SC-004 | App：`bun run test:vitest lib/auth-guard.test.tsx lib/hooks/__tests__/settings-logout-persistence.test.tsx components/activity-ledger.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts`、`bun run test:tauri store::tests`；仓库根：`cargo test -p screenpipe-core rollout_defaults_to_enabled` | vitest + App 队列 + core crate；目标测试执行数非零 | 原 edition 条件测试在单路径下实际执行、覆盖不减少 | acceptance.md「前端与 workspace crate 测试」 |
| FR-004/SC-001 | `bun run test:tauri localization::tests`；`bun run dev:web` 人工检查语言选择器 | 隔离配置/mock | 默认跟随系统，离线资源可用，显式选择保持 | acceptance.md「本地化」 |
| FR-008/SC-004 | `rg -n "SCREENPIPE_LOCAL_EDITION|NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION" AGENTS.md README.md apps/screenpipe-app-tauri/README.md docs/macos-dev-builds.md docs/features/agent.md` | 工作树 | 现行文档零命中；日期段落历史记录除外 | acceptance.md「现行文档」 |
| FR-012/SC-004 | `rg -n "LOCAL_EDITION=1|双版本|本地个人版与通用版" apps/screenpipe-app-tauri/e2e` | 工作树 | E2E 内部叙述不再声称双版本；文件名保留 | acceptance.md「E2E 叙述」 |
| FR-003/FR-009/SC-002 | 隔离 `SCREENPIPE_DATA_DIR` 启动受管二进制并比对设置文件；另用 store 副本记录正常保存前后及代码回退后的两项字段 | 全新目录 + 升级前只读副本 + 独立可写测试副本；记录新旧版本与构建输入 | 不生成空 DB/空 store；显式设置保持；已保存的新默认不会因代码回退自动消失 | acceptance.md「隔离启动与恢复边界」 |
| FR-010/SC-005 | `bun run test`；已有采集/搜索/时间线/AI 回归按改动面选择 | 本地前端测试 + 受管原生 | 不退化；未跑项记录 not-run/blocked | acceptance.md「回归」 |

### 静态扫描允许清单（T022）

扫描命令在仓库根执行并保留全部原始命中，不整文件忽略。仅允许下列**用途限定**的命中；同文件中的产品取值分叉仍失败：

| 文件 | 允许用途 |
|---|---|
| `apps/screenpipe-app-tauri/scripts/build-frontend.js` | 在动态 public 输入键收集中排除 `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION`，不得读取其值决定哈希或产品行为。 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` | 从继承环境移除旧 edition 输入的清理项；不得重新注入。 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.test.js` | 两旧变量不影响哈希的负向回归夹具、测试标题与断言。 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts` | 旧变量被清除的负向回归夹具、测试标题与断言。 |

对每条允许命中在 `acceptance.md` 记录文件、行与理由；清单外命中必须修复或先经显式审阅修订清单。`rg` 有命中通常退出 0、无命中退出 1；这只是扫描结果，不直接等于验收通过/失败，退出 2 等扫描错误不能当通过。

App 队列或 sccache 不可用时，App 原生与 E2E 构建行记录 blocked，不回退该 App 的裸 Cargo/Tauri；普通 workspace crate 的 Cargo 检查单独记录状态。浏览器 mock 只证明 React 行为。

## Complexity Tracking

无原则偏离。只增加两字段局部缺省填充以及默认值/加载/通知、provider、缓存负向回归测试；不做全设置默认合并、不新增抽象或依赖。

## 实施前核对（T001）

- 实施前核对提交 `46d5cd58dcd2c5158ca98028ab59d6fdf94620ba` 记录的 `git diff 15687042c..46d5cd58d -- apps crates AGENTS.md README.md docs/macos-dev-builds.md docs/features/agent.md` 为空，证明规格提交未夹带产品代码；历史空 diff 不作为当前状态。
- 2026-12-01 复核当前 HEAD `0da9c4336`：`git diff --stat 15687042c..HEAD -- apps crates AGENTS.md README.md docs/macos-dev-builds.md docs/features/agent.md` 只有 `apps/screenpipe-app-tauri/src-tauri/src/store.rs`（9 行）与 `crates/screenpipe-core/src/workflows/pipeline.rs`（4 行），全部来自实施提交 `ed742efef`，内容为 T002 的两字段默认值、字段注释与两个测试改名，未出现采集、SQLite、认证、权限、PII、数据目录或其他规格外改动。T002 代码已存在但任务证据（两条测试命令）尚待执行，不提前勾选。
- worktree 分支 `feature/remove-local-edition` 起点为 `15687042cac103807721a52546581aa06b491ec3`；实施前核对时工作树干净。`docs/rebrand/2026-11-29/assessment.md` 是 worktree 中的基线已跟踪文件，主 checkout 的未提交版本不属于本切片，本切片不修改该文件。
- 影响面限于 plan.md「Project Structure」列出的设置默认值、本地化启用条件、构建/安装/E2E 入口、测试夹具与现行文档；采集、SQLite、认证、权限、PII 与数据目录无调用点变更。
