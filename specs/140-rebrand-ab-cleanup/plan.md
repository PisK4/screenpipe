# Implementation Plan: Rebrand A＋B 有界清退

**Branch**: `feature/rebrand-ab-cleanup` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Input**: `specs/140-rebrand-ab-cleanup/spec.md`
**原规划代码基线**: `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`；主体实现已交付，当前处于 T020／T021 验收收口，不再是仅有规划文档。各批被测 HEAD、差异及执行结果以 [acceptance.md](acceptance.md) 为准。

## 当前收口顺序（2026-12-12）

这是既有任务的执行顺序，不新增需求或任务，不修改 FR／SC、历史失败或任务勾选。当前事实见 [spec 当前状态](spec.md#当前状态与收口边界2026-12-12)；逐项已有证据、可隔离补证与原生前置见 [验收收口矩阵](validation-matrix.md)。

1. **处理集成决策（已完成）**：用户已授权将 `fix/install-local-locale` 与 `fix/rebrand-ab-acceptance` 分别以 `--no-ff` 合入 `Master`，合并提交为 `b87113883` 与 `6a10b7ec9`。验收分支整体纳入其历史提交与证据，不只包含最新同档案提交；集成不等于验收通过，不 push／发布。先核对集成树、受影响路径与源码哈希，再只验证未完成验收项；安装器修复仍未用于完整安装，历史收据继续为 `launching`，不改判为成功。
2. **收口 T020，不重复实机重启求绿**：把已有隔离和实机证据映射回 FR-010／SC-006，区分“进程重启及自动恢复”“独立写入窗口”和“原重启编排增长失败”。优先补仍缺的合成、隔离证据：无产品 token 的启动／写入／查询整链、单 writer／无新增 token 等待、受影响接口认证与故障保护。发现产品缺陷先红测再最小修复；工具问题与产品问题分开，不新增业务范围。需要再操作真实 App、录制或安装时先说明具体目的与中断，遵守已有授权边界和机器级排期；不将队列空闲视为授权。
3. **收口 T021**：用一次性合成档案比较设置、Provider／OAuth 引用、Agent、workflow scopes／内容、Pipe 配置／历史及录制记录的非退役内容；验证坏配置不覆盖原件及代码撤回后的运行兼容性。跨组件保存／重开与旧基线读探针已有局部证据；原样新档案的设置拒绝、人工布尔变体可读及旧身份映射分叉均须按 acceptance 如实保留，不将人工变体称作支持的降级路径。沿用既有 fixture 和 runner，不复制真实数据或凭据；只补尚缺格。T020 依赖、受支持的升级／降级行为与最终 E1–E8／FR／SC 结论仍未完成。
4. **broker 另行按需立项**：141 继续停止扩展，不将 T003–T006 恢复为整批队列。仅在明确实际 provider 后，基于 [141 自带 app 合同](../141-rebrand-cd/contracts/oauth-user-app.md) 等既有合同确定其最小脱离 broker 切片；真实第三方授权、token 操作另满足具体授权与外部前提。全量依赖换源、自建供给、发布渠道和最终改名不混入 140 收口。

## Summary

以下保留原实施设计；执行状态以上节及 acceptance 为准。

用一个迭代协调 A（版本／企业 flavor／遥测空壳）和 B（产品账户／套餐／托管 AI／官方运营残留）。复用现有设置、本地认证、Pipe 安全安装与错误诊断边界，不新建服务或身份兼容层。共享文件 B 先删除行为，A 再收尾说明，最后统一绑定、离线翻译、快照和覆盖映射。以下保留原设计与依赖顺序，已实施项见 tasks，实际验收状态见 acceptance。

2026-12-01 用户裁决：删除 CLI `logout`，替代 `b90bf4bc2` 的本地旧凭据清理决定；两个非 bundled 默认项移出引导，不添加新内容源，已有任务与显式导入保留。决定与代价见 [research R8](research.md#r8用户裁决替代旧清理合同与默认引导)；接口以 [contracts/retirement.md](contracts/retirement.md) 为准。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri`（React、Tauri）、`apps/screenpipe-workflows-web`、`packages/workflows-ui`；`crates/screenpipe-engine`、`screenpipe-core`、`screenpipe-audio`、`screenpipe-config`；`.github`、根说明、现行功能文档与 `evals/coding-agent`。准确文件与测试所有权以 tasks 为单一清单。
- **语言与依赖**：TypeScript `^5.9.3`、React `^18.3.1`、Next `15.5.21`、Vitest `^1.6.1`，Rust edition 沿 workspace。沿用 Bun、Cargo、reqwest、tauri-specta 与现有工具；不新增运行依赖、不升级工具链。Tauri crate 不属于根 workspace。
- **接口与调用方**：产品 token 命令／字段、workflow cloudAuthAvailable 退出；本地 API auth 保留。术语区分官方目录／Store 代理、显式共享安装、adoption 与 bundled。T008 只准备内部实现，T009 原子切换公开协议、认证和所有调用方，避免后端先删导致引导或风险预览断裂。生成绑定禁止手改，同步 mock、E2E seeds、CLI 帮助及路由。
- **数据与部署**：不新增 schema、迁移、数据目录、daemon 或部署；产品 token 不读写，旧字段惰性无效；用户第三方凭据与内容不动。三平台公共代码需编译证据，但不替换本机 App、不触发发布。
- **验证工具**：前端 Bun／Vitest／typecheck、workflows-web editor；普通 Rust 收窄 crate／模块；Tauri 只走 `bun run test:tauri`、bindings 和官方 E2E 构建入口。eval 经现有 harness，缺 fixture／历史对象如实 blocked；纯规划不强造运行测试。
- **性能与资源约束**：退出 token 解析不进入采集等待链；不增加 SQLite writer；网络不得持 PipeManager 锁。冷启动安装复用既有本地 API 认证准备流程，有界等待失败可重试，不重新放开路由豁免。用合成档案、受控请求日志及原生写入／重启证据验证，不编造延迟数字。

## Constitution Check

规划前已读 constitution；设计后复核如下。这里是设计门，不是产品验收门。

| 检查 | 规划前 → 设计后证据 |
|---|---|
| 范围、基线与阶段明确；建议未被当作授权 | spec 基线与 A／B 范围 → C–I、最终改名与真实迁移排除；破坏性边界经用户裁决；本轮止于 tasks |
| 复用现有模块；兼容、迁移和恢复路径明确 | 盘点接口 → 保留本地认证、scope、adoption 与锚点；旧 token 惰性无效；无不可逆迁移 |
| 录制持久化、单 writer、隐私与资源约束已覆盖 | FR-010 → 持续写入／重启／故障与认证时序进入 T009／T020 |
| 本地 eval 和目标平台验证进任务，原生使用官方队列 | Validation Plan → T019–021；队列不可用记 blocked，不裸 Cargo／Tauri；零匹配不得通过 |
| 需求、任务与验收对应；未执行不算通过 | FR／SC 覆盖表、acceptance 初始 not-run；历史 oracle 与当前行为证据分开；规划质量不冒充运行通过 |

## Project Structure

### Documentation (this feature)

```text
specs/140-rebrand-ab-cleanup/
├── spec.md
├── plan.md
├── tasks.md
├── acceptance.md
├── research.md
├── data-model.md
├── contracts/retirement.md
├── quickstart.md
└── checklists/requirements.md
```

research 记决策与证据局限；data-model 记不迁移的数据；contracts 固定接口；quickstart 提供复现顺序。确切文件清单只维护在 tasks；下表不再平行列出大段文件名。

### Source Code (repository root)

| 责任面 | 创建／修改／删除与影响 | 所有权 |
|---|---|---|
| 桌面账户、workflow、设置与 token | 删除账户壳和凭据消费者，修改保留职责；生成绑定、同步 mock；新增退休回归 | T003／T005–007；settings／store／server 串行 |
| TS／Tauri／core 错误诊断 | 删除产品套餐映射，修改 Provider 诊断与 breaker；处置旧标签测试 | T004；T010 等待 |
| Pipe 后端、CLI、安装 UI 与引导 | 准备内部 source/adoption，实现原子公开切换；新增独立风险预览模块，删除官方 Store UI；移出 slug-only 引导，保留认证／bundled／receipt | T008 → T009；单 writer |
| 托管默认、模板及运营 | 修改当前默认；删死消费者、运营 UI 与 CLI survey；保留迁移锚点／防复活清理／用户任务 | T010–012；共享处串行 |
| 单版本文档、预览、语言与 ACP | 修改术语和现行说明，保留 scope 与已存值 | T013／T015–016 |
| CI 参数与产物引用 | 修改 Linux／Windows cache action、发布 workflow、上传脚本及本地静态测试；不发布 | T014 |
| 测试名、绑定、资源、覆盖与 eval | 修改受管理源文件；核对而不提交被忽略生成物；逐例处理历史与当前 eval | T017–019；生成与验收由整合者串行 |
| 原生保留回归与交付记录 | 新增／复用隔离原生场景；更新证据，不操作真实用户数据 | T020–021 |

## Implementation & Dependencies

1. **T001–002 前置**：核对最新代码与本轮基线；固定显式 source 类型、状态码、认证时序、影响清单和测试名；建立合成新／旧／损坏配置与受控端点，先记基线。
2. **US1（T003–007）**：账户／workflow 消费者 T003 和错误切片 T004 可并行；之后 T005 settings → T006 Tauri／engine／CLI token 底层与绑定 → T007 复验。T006 明确修改既有 logout 可达断言，不用原测试证明相反目标。
3. **US2（T008–012）**：T004＋T006 后先做 T010 hosted 默认，再做 T008 内部实现与测试，串行处理共享 core Pipe 文件；T009 同一提交切换公开 API／认证／CLI／UI／引导，先拆风险预览再删 Store。T011 运营／survey 需 T003＋T009；T012 最后收 settings 自动更新字段与调度。
4. **US3（T013–016）**：T013 根说明和 T014 CI 在 T002 后可独立推进；scope／ACP／语言共享处等 B 删除后整理。Linux／Windows cache、artifact 调用链及 trust 安全断言一起核对。
5. **整合（T017–021）**：统一 i18n／测试名／覆盖／bindings；T018 定向分类、T019 eval 逐例处置可独立，T020 原生持续写入／重启／故障，T021 收证据。A／B 合计估算仍为 12–19 人日，并行不据此打折。

具体直接依赖以 tasks 的完整图和正文为准；任何任务都不提交编译断裂的中间状态。

## Migration & Recovery

1. 使用隔离合成档案前后比较，不从真实 `~/.screenpipe`／keychain 取数据；反序列化失败不得写新空 store。
2. 先退消费者后撤 token 接线；删除 logout 取代旧清理决定，取消主动清理入口是已确认代价。旧字段惰性无效，不补替代清理命令、不枚举 keychain。
3. scope、用户 Agent／Pipe／历史不迁移；旧 hosted 引用只提示配置，不批量替换 preset 或改锚点。移出两个默认项不卸载已有任务；两个既有 bundled 项保留。旧 registry:slug 缺 source 零网络。
4. 故障与重启在合成档案演练；授权、暂停／过滤、磁盘／完整性错误不放宽。认证开启时 key 未就绪不得发送未认证安装写入；健康检查等无关豁免不动。
5. 代码撤回只在一次性 worktree＋合成档案比较，不 reset 或改写提交。将来获准撤回用新增 revert，旧代码可能恢复官方依赖，不称安全产品回退。不可逆迁移不在本计划，发现须停下重新授权。

## Validation Plan

以下命令表保留原验证设计并附各批补证，不表示当前全部未跑或全部通过。每组独立从实际执行 worktree 根开始；App 使用 `(cd apps/screenpipe-app-tauri && …)`，避免 shell cwd 漂移。Cargo 仅用于根 workspace，Tauri 只用封装入口。准确执行目录、源码身份、退出码及限制见 acceptance。

**防假通过**：每个指定文件须存在且被正确 runner 收集；每个 Cargo 过滤器执行前以相同参数加 `-- --list` 核对完整测试名，运行后记录非零执行数。新增测试未实现、文件被删却仍引用、零匹配均不计通过。被退役的旧测试以 tasks 指定的替代断言证明目标，不要求保留空测试壳。`agent_fallback` 与 `cli::tests` 的初始模块／测试定义核对及 T001 实际收集分别见 acceptance；后续按当前测试名再次执行时仍须先列举确认，不得只凭旧匹配数填通过。

**R1–R3 前置核验（原要求；实际处置见 acceptance 的 T001／T002／T019）**：

- **R1／T001**：在根 workspace 分别用 `cargo test -p screenpipe-core agent_fallback -- --list`、`cargo test -p screenpipe-engine cli::tests -- --list` 核对非零用例数、完整名称与目标断言；不符时按实际名称调整过滤器，不移动测试模块迎合命令。`-- --list` 仍会编译，受阻记 blocked；这两条根 workspace 命令不替代 Tauri 的官方封装入口。
- **R2／T002、T009**：新增 Vitest 文件须命中项目 include 且未被 exclude；使用 Vitest API，不引入会被项目分流到 Bun runner 的 `bun:test`。创建后按本表入口逐文件单独执行，记录文件名、非零实际执行数及结果；整组或全量命令成功不能代替逐文件证据。
- **R3／T019**：从 `cases.json` 逐例读取实际 `base_ref`、`oracle_ref` 及 fixture 映射，核实 Git 对象与必要 fixture 可取得后，再按处置决定执行 `--validate`／`--verify`。缺项记 blocked；决定退出当前门禁须另记理由及现行验证映射，不算通过，也不恢复退役实现迎合 oracle。

| 需求／场景 | 精确命令或操作 | 环境与 fixture | 预期 | 证据位置 |
|---|---|---|---|---|
| FR-002–003、SC-001–002 | `(cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-account-retirement.test.tsx components/__tests__/account-entry-retirement.test.tsx lib/workflows/assistant.test.ts)` | 前两文件**新增 T002**，T003／T005–006 完善；旧测试只作基线 | 设置无损、坏 store 不覆盖、无账户挂载 | E1 |
| FR-004、SC-003 | `(cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts lib/chat/__tests__/quota-errors.test.ts lib/chat/__tests__/provider-errors.test.ts)`；`cargo test -p screenpipe-core agent_fallback`；`(cd apps/screenpipe-app-tauri && bun run test:tauri provider_error_retirement -- --nocapture)` | 六类错误；末项**T004 新增原生回归过滤器**。旧 quota-plan-label 与 hosted_quota 测试先记录基线后按 T004 处置 | 产品码无登录／购买；真实 Provider 错误、breaker 触发／恢复／退避保持 | E2 |
| FR-001、004、009、011；SC-003、005–006；T025 活展示补漏 | App 目录直接调用已有依赖：`node ./node_modules/vitest/vitest.mjs run --config vitest.config.ts --no-cache --maxWorkers=1 --minWorkers=1 --reporter=default --reporter=json --outputFile=<证据根>/<red或green>-vitest.json lib/__tests__/pipe-errors.test.ts lib/__tests__/pipe-advisories.test.ts components/__tests__/clean-pipe-stdout.test.ts components/settings/acp-boundaries.test.tsx`；随后 `node ./node_modules/typescript/bin/tsc --noEmit --incremental false` | 固定 HEAD `f928bab7f4f9d297081f80024f34e9909774b18d` 加六个代码／测试路径差异；合成错误字符串与 ACP rows；符号链接只读复用主 checkout 已有依赖、隔离 HOME／TMPDIR／XDG、沙箱拒绝网络与真实用户数据。不走可能安装依赖的 `bun x`；实际 Node 路径与命令见 acceptance | 修复前四文件 57 项中 46 passed／11 failed，exit 1；修复后 57 passed／0 failed，exit 0；typecheck exit 0。只补展示语义，不关闭 T020／T021 或完整 FR／SC 验收 | E2/E6/E8；acceptance T025 补注 |
| FR-006、SC-004 | `cargo test -p screenpipe-engine routes::explicit_install`（T008 分离的内部来源模块）；`cargo test -p screenpipe-engine explicit_install_auth_requires_ready_local_key`；`cargo test -p screenpipe-engine routes::pipe_store`；`cargo test -p screenpipe-engine api_auth_exemptions_stay_narrow`；`cargo test -p screenpipe-core install_pipe_rejects_unportable_derived_identifiers_before_io`；`cargo test -p screenpipe-core explicit_install_`；`cargo test -p screenpipe-core store_install_` | T008／T009 扩展的受控 source、缺／坏源、认证开启、冲突／危险源 | 官方请求尝试 0；adoption、bundled 与安全边界保留 | E3 |
| FR-006、009–010 | `(cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts components/pipe-install-dialog.test.tsx components/pipe-install-risk.test.tsx lib/pipe-install-receipt.test.ts components/deeplink-handler.test.tsx components/settings/__tests__/pipe-create-dialog.test.tsx)` | 风险文件**T009 新增**；预览与确认内容一致、取消／失败 receipt | 风险预览无 Store UI 依赖；不伪成功，文件／URL／bundled 可用 | E3 |
| FR-006、010、SC-004 | `(cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts lib/__tests__/api.test.ts lib/__tests__/onboarding-setup-request.test.ts lib/live-views/__tests__/onboarding-live-view.test.ts components/onboarding/final-setup-step.test.tsx components/first-run/next-steps.test.tsx)` | T009 扩展：key 延迟／失败／就绪；已存任务与两个 bundled 项 | 零未认证写入；就绪后成功；两个非 bundled 默认项和其他 slug-only 官方发现／安装退出 | E3 |
| FR-005、SC-004 | `cargo test -p screenpipe-core pipes::builtin_migrations`；`cargo test -p screenpipe-core retired_enclave_extension_cleanup_preserves_other_extensions`；`cargo test -p screenpipe-audio core::engine` | 旧锚点、旧扩展、退休转写值 | 锚点不变、防复活清理、无云回退 | E4 |
| FR-002、010 | `cargo test -p screenpipe-engine auth_key::local_api_auth_tests`；`cargo test -p screenpipe-engine retired_product_login_commands_are_unreachable`；`(cd apps/screenpipe-app-tauri && bun run test:tauri account_retirement -- --nocapture)` | CLI 测试须先由 **T006 改成 login／whoami／logout 均 InvalidSubcommand**；末项为 **T006 新增原生回归** | 本地认证正／负例保留；三命令不可达、无 token 初始化；原测试未修改的通过不能计新目标 | E1/E5 |
| FR-001、008–009、SC-005 | `(cd apps/screenpipe-app-tauri && bun run typecheck && bun run test && bun run bindings:check)`；独立执行 `(cd apps/screenpipe-workflows-web && bun run typecheck && bun run test:editor)` | 合成 profile、系统语言、固定 en 仅测试 | scope 保留；消费者、绑定与选择器一致 | E6 |
| FR-009、SC-005 | `(cd apps/screenpipe-app-tauri && SCREENPIPE_I18N_MODE=cached bun run i18n:prepare && bun run e2e:coverage:check && bun run coverage:core:check)` | 不联网生成；旧／新测试映射 | hash 校验和两类 map 均通过；generated.json 被忽略，只审查 prepare 输出，不手改／强制提交 | E6 |
| FR-004、009、011 | T019 对三例逐项裁决后，适用历史 case 使用下述 harness 命令；当前行为另用 E1／E2／E5 和 T019 固定的候选命令 | 基线 graders 目录缺失，旧 entitlement oracle 路径已删除；历史对象／fixture／依赖需先核实 | 缺项记 blocked；不直接 bun test 隐藏 grader，不恢复产品实现迎合旧 case，不把历史 verify 当当前通过 | E7 |
| FR-010、SC-006 | `(cd apps/screenpipe-app-tauri && SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e)` 后按 T020 隔离原生场景执行 | 合成档案、独立端口；OS 授权由用户批准 | 无 token 启动、持续写入与两次重启；暂停／权限／PII／低盘／完整性负例仍生效 | E5 |
| FR-010、SC-006；T020 后续隔离恢复 | `cargo test --offline --locked -p screenpipe-sqlite-recovery --lib -- --list`，再对 `tests::salvages_rows_when_an_index_page_is_corrupt`、`tests::refuses_to_overwrite_a_prior_candidate`、`tests::linked_readonly_source_recovers_committed_wal_without_changing_original_triplet` 逐项执行 `cargo test --offline --locked -p screenpipe-sqlite-recovery --lib <完整名> -- --exact --nocapture` | 被测 HEAD `5020ef4ccc708aa96b2441534cca6f6bd7981913`；独立 HOME／TMPDIR 与沙箱；临时合成数据库 | 实际 list exit 0／收集 7 项，选定 3 项各 1 passed；只证明恢复工具的损坏页／WAL 恢复和不覆盖，不是 App 坏库启动恢复 | E5；acceptance T020 后续隔离补注 |
| FR-010、SC-006；MCP 上游认证候选 | 在已跟踪源码的隔离副本执行 `bun install --offline --frozen-lockfile --ignore-scripts --no-env-file --cache-dir /Users/pis/.bun/install/cache`；成功后才可运行 `bun --no-env-file run test src/http-server.test.ts -t "authenticates upstream independently" --reporter=verbose`；后续新副本的安装命令另加 `--registry=https://registry.npmmirror.com` | 锁文件未改、未向仓库安装依赖；禁止外网及真实数据／keychain。后续被测 HEAD `e3c75f1a3a61901225169d4c55d38039a3b8b96f`，两次独立收据保留 | 原批安装 exit 1；后续第一次因编排脚本沙箱语法错误在 probe 阶段 exit 65，依赖步骤未执行；第二次修正后自检通过，安装仍 exit 1（`zod` 不在离线缓存），显式 registry 未解决缺口。两次编排均 exit 1；1 个参数化用例／4 个分支仍全部 not-run，不增加通过计数，MCP blocked；不联网、不改锁、不追加重试，不关闭 T020／T021 | E5；acceptance T020 后续隔离补注中的 MCP 尝试记录 |
| FR-010、SC-006；PII 释放 HTTP 候选 | `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests:: -- --list` | 同一被测 HEAD 与沙箱，拟使用 SQLite／hybrid 合成 HTTP 夹具 | 实际收集命令 exit 101，本地 ONNX Runtime 链接配置缺失；两项测试均 not-run，不改为通过，不代表脱敏质量或 App 级 ONNX／CoreML 协同验收 | E5；acceptance T020 后续隔离补注 |
| FR-010、SC-006；PII 释放 HTTP 本地静态链接重试 | `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests:: -- --list`；随后分别执行 `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests::sqlite_http_privacy_release_e2e -- --exact --nocapture` 和 `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests::hybrid_http_privacy_release_e2e -- --exact --nocapture` | 被测 HEAD `a26b4d080f65a42d7ccf49f41d9ed9e06c9fa6f0`；新证据根、独立 HOME／TMPDIR 与沙箱；`ORT_LIB_PATH` 指向复制的已缓存静态库，`ORT_SKIP_DOWNLOAD=1`，不联网、不改 Cargo 特性或源码 | 三条命令均 exit 0；list 恰好收集 2 项，逐项 exact 各 1 passed／0 failed／1714 filtered out。真实临时 DB／HTTP 配合合成文本与固定 bbox 检测器，只证明释放门控、缓存撤回／策略失效与音频豁免；不是真实模型、脱敏质量或 App 级 ONNX／CoreML 协同，前批 exit 101 保留，T020／T021 仍未完成 | E5；acceptance T020 本地静态链接重试补注 |
| FR-010、SC-006；CLI 本地 HTTP 认证 | `cargo test --offline --locked -p screenpipe-engine --test cli_local_auth -- --list`；随后执行 `cargo test --offline --locked -p screenpipe-engine --test cli_local_auth cli_star_list_preserves_local_api_auth_over_real_http -- --exact --nocapture` | 基线 HEAD `c3d04a9eeee1e976ac3cb3004ace0d58b20f3b6e` 加新增测试及覆盖映射；独立 HOME／TMPDIR、离线依赖与沙箱；真实 CLI 子进程、临时 DB／HTTP router，不调用 auth token 或 OS vault | 两条命令均 exit 0，list 恰好 1 项、exact 1 passed／0 failed；正确／错误／缺失 key 为 200／403／403，不等于规划 401 已满足。SDK 为本地 NAPI 录制绑定，其 HTTP 认证项不适用；MCP 四分支仍 not-run／blocked，完整矩阵未完成。覆盖生成与 check 均 exit 0，声明计数不代表三平台执行；T020／T021 仍未完成 | E5/E6；acceptance T020 后续 CLI 本地 HTTP 认证补注 |
| FR-010、SC-006；Pipe／workflow 认证路由既有测试复跑 | `cargo test --offline --locked -p screenpipe-engine --test pipe_store_auth_test -- --list`；`cargo test --offline --locked -p screenpipe-engine --test pipe_store_auth_test explicit_install_requires_local_auth_on_the_real_server_router -- --exact --nocapture`；`cargo test --offline --locked -p screenpipe-engine --test workflow_catalog_contract_test -- --list`；`cargo test --offline --locked -p screenpipe-engine --test workflow_catalog_contract_test workflow_catalog_api_reads_desktop_store_and_enforces_access -- --exact --nocapture` | 干净 HEAD `cc0d6af43c2bf7511448785ba78743a859b7b214`；既有源码未改，新证据根、独立 HOME／TMPDIR、离线依赖与沙箱；真实 SCServer router、进程内请求、合成 DB | 四条命令均 exit 0；安装 target 收集 1 项、exact 1 passed；workflow target 收集 2 项，仅所选 SQLite 用例 exact 1 passed／1 filtered out，Parquet 变体本批 not-run。安装认证 403／403／400、workflow 本地 key 200／无 token 403、pipe 权限降级与 scoped 403；详情 pipe 请求未单独断言 HTTP 状态。既有测试复跑，不计新增目标通过，不替代真实 App／Pipe 执行器或 token 完整生命周期验收。覆盖仅 check exit 0，未改映射或重生成报告，T020／T021 仍未完成 | E5/E6；acceptance T020 后续 Pipe／workflow 认证路由复跑补注 |
| FR-002、010、SC-002；T021 Pipe 配置重载局部复跑 | `cargo test --offline --locked -p screenpipe-core --lib pipes::tests::bundled_admission_ -- --list`；随后对 `pipes::tests::bundled_admission_preserves_completed_tasks_across_reload_and_restart` 和 `pipes::tests::bundled_admission_keeps_pause_durable_without_consuming_a_slot` 分别执行 `cargo test --offline --locked -p screenpipe-core --lib <完整名> -- --exact --nocapture` | 干净 HEAD `25bcaa1987f88e378d33bca9f8d7a18391d233d6`，与 `Master@f928bab7f` 同树；macOS arm64、Rust 1.98，独立 HOME／TMPDIR 与拒绝网络／真实数据／keychain 的沙箱；两个既有用例，仅临时任务目录 | 三条命令均 exit 0；list 收集 3 项，选定两项各 1 passed／0 failed／718 filtered out，第三项仅收集未执行。所选启用状态、Agent 绑定、本机暂停覆盖与文件快照经 reload／新 manager 读取保留；人工准入上限不代表恢复产品套餐。无新测试或产品改动，不等于 App 重启、全部配置字段或同一完整档案升级／回退验收；T020／T021 保持未完成 | E1/E6；acceptance 后续 Pipe 配置重载补注，证据根 `/private/tmp/rb-reload-d_iayotw/` |
| FR-003、010、SC-002；T021 Pipe 配置产品保存／新管理器读取 | worktree 根 `cargo test --offline --locked -p screenpipe-core --lib pipes::tests::synthetic_pipe_ -- --list`；固定二进制哈希后，以归档 `run-isolated.py` 对两个完整名逐项 sandbox exact list／run；完整 argv／环境见结果 | `fix/rebrand-ab-acceptance@a88705bdf` 加仅两个 cfg(test) 用例；macOS arm64／Rust 1.98，自有 target、合成 HOME／TMPDIR／XDG／PI 配置、拒绝网络／真实用户目录／Keychain | 两项各 1 passed；收紧 null 存在性断言及仅整理新增格式后的复验同过，不累加。真实 update_config 保存、源 run_in／本机目的地分离、schedule／connections／权限／extras 等保真，坏配置不覆盖。生产未改；覆盖 check 在主线与本分支均因同九项既有缺映射 exit 1，未修。非完整档案、App 重启或撤回运行，T020／T021 未完成 | E1/E6；acceptance 同名小节，独立归档 `evidence/2026-12-12-pipe-config-fidelity/` |
| FR-010、SC-006；T020 隔离路由本地认证写入与查询 | worktree 根 `cargo test --offline --locked -p screenpipe-engine --test endpoint_test tests::isolated_add_search_requires_local_key_without_product_session -- --exact --list`；固定二进制哈希后，归档 `final-endpoint-target/run-isolated.py` exact sandbox list／run | `fix/rebrand-ab-acceptance@eae5b2446` 加仅一项集成测试；macOS arm64／Rust 1.98、自有target、ORT缓存静态链接、独立HOME／TMPDIR／XDG与网络／真实目录／Keychain拒绝；临时SQLite和进程内真实SCServer router | 精确收集1项、执行1 passed／0 failed／19 filtered out；/add→/search 正确本地key读回同一合成记录，两接口缺key／虚构产品session／错key各403，total=1检查拒绝写入未留下可检索记录。初始独立目标仅收集后迁入既有映射文件；覆盖check与Master同九项缺映射exit 1、未改映射或生成报告。非完整App、采集、运行期单writer／token证明；T020／T021未完成 | E5；acceptance同名小节，独立归档 `evidence/2026-12-12-add-search-auth/` |
| FR-010、SC-006；T020 Parquet workflow catalog 补证 | 主 checkout 执行 `cargo test --offline --locked -p screenpipe-engine --test workflow_catalog_contract_test workflow_catalog_retains_automation_evidence_after_parquet_migration -- --exact --list`；随后对 Cargo 选中的固定哈希二进制，在 `sandbox-exec` 与独立环境下执行同名 `--exact --list` 和 `--exact --nocapture`；完整路径／环境见 acceptance 和归档 results.json | 被测 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`，macOS arm64、Rust 1.98；主 checkout 复用已有 target，执行阶段独立 HOME／TMPDIR／XDG 并拒绝网络／真实用户目录／keychain；既有测试与产品源码未改 | 三条有效命令均 exit 0；Cargo 与沙箱各精确收集 1 项，沙箱 exact run 1 passed／0 failed／1 filtered out。只补前批 Parquet 变体的合成迁移与路由证据，不替代真实 App、完整档案或认证矩阵；首轮 zsh 编排 exit 1 保留，不是产品红测。未安装依赖或启动共享缓存，T020／T021 保持未完成 | E5；acceptance 同名补注，持久归档 `evidence/2026-12-12-parquet-contract/` |
| FR-010、SC-006；T020 本机安装／写入与 MCP 补证（2026-12-12） | 主 checkout App 目录 `bun --no-env-file run app:install:local --check` 后 `bun --no-env-file run app:install:local`；按用户授权以 `--frozen-lockfile --ignore-scripts` 补齐 MCP 包依赖后重跑官方安装；固定可执行哈希的 `observe_runtime.py --seconds 120 --interval 10`；包级 Node／Vitest 对 `src/http-server.test.ts` 的 `authenticates upstream independently of the MCP bearer` 先 list 后 run；完整 argv 见 acceptance／收据 | 被测 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`，macOS arm64；App 为授权真实桌面采集，仅读健康元数据；MCP 为隔离 HOME 与合成 key／回环随机端口，不声称系统级网络隔离。安装器独立修复 `34678238e` 只用于后续只读预检 | 两次完整安装均 exit 1，首次缺 SDK，第二次签名构建／交换／冷启动成功但原安装器 locale 误判，收据仍 launching；修复回归 21 passed、typecheck／真实预检 exit 0。写入首窗失败保留，第二窗 13 点、88→120、9 次增长通过；瞬时残差 1 后归零。MCP 6 passed／0 failed／27 skipped，编排 skipped 误计与原报告更正保留。T020／T021 未完成 | E5；acceptance 同名补注，持久归档 `evidence/2026-12-12-macos-install/` |
| FR-010、SC-006；T020 关闭后台搜索后的真实重启尝试（2026-12-12） | `python3 -I <新证据根>/test_restart_acceptance.py`、`python3 -I <新证据根>/test_current_restarts.py`；`python3 -I <新证据根>/run_current_restarts.py --run-two-restarts`；随后只读 `observe_runtime.py --expected-hash 4c0839f7… --seconds 120 --interval 10 --label runtime-restart-94841`，完整路径／哈希见收据 | 当前安装主程序来自 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`，macOS arm64，用户关闭 keep-search 开关；固定复制旧安全算法，适配新元数据接口，不修改历史工具；仅正常托盘 Quit／确认与 LaunchServices，无强杀、设置写入或恢复采集控件 | 工具合成 11＋5 passed，不计业务通过数。真实编排 exit 1：39966→94841，自动采集恢复；增长复合断言未过且异常样本未保存，第二轮未执行。独立只读窗口 exit 0，13 点、136→152、5 次增长，一次残差 1 后归零；不改写原失败或补作第二次重启。T020／T021 未完成 | E5；acceptance 同名补注，持久归档 `evidence/2026-12-12-macos-restart/` |
| FR-010、SC-006；T020 剩余一次真实重启与异常留样（2026-12-12） | `python3 -I <新证据根>/test_restart_acceptance.py`、`test_current_restarts.py`、`test_single_restart.py`；`python3 -I <新证据根>/run_single_restart.py --run-one-restart`；完整 argv／工具哈希见收据 | 被测主程序仍来自 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`，macOS arm64；只补原序列第二次正常退出／重开，固定旧算法与90秒判据，包装 ready 成功返回并原子保存；不改设置或强杀 | 工具合成11＋5＋3通过，不计产品数；真实命令exit 1，94841→8390自动恢复采集且健康。原窗口9点持久帧恒0，增长0次、基线timestamp为空，两部分均未满足；去重计数与时间戳推进不能替代持久写入。第一轮原失败不改写，无第三次重启或追加窗口求通过，T020／T021未完成 | E5；acceptance同名补注，独立归档 `evidence/2026-12-12-macos-restart2/` |
| FR-003、009–011、SC-002；T021 同一合成档案跨组件保存／重开 | App 目录 `bun --no-env-file run test:tauri --offline --locked --bin screenpipe-app store::synthetic_profile_tests:: -- --list --ignored`；归档 `run-native-stage.py seed` → `run-workflow-isolated.py shared` → `run-native-stage.py verify`，实际 Python／Cargo／Node argv 与环境见 acceptance 和收据 | 被测 `7a9b0e4e86a1ad73db1f2e17b88c68d892267e14` 加两项原生 cfg(test)／一项 Vitest；官方队列与自有 target，执行阶段独立 HOME／TMPDIR／XDG 及沙箱；同一临时合成根、MockRuntime、真实 SQLite、plugin-fs IPC 磁盘适配器 | 精确收集两项原生测试并显式 `--ignored` 各 1 passed，shared workflow 1 passed；设置／workflow／Pipe 配置与历史／录制记录保存重开保真，七原生与四 workflow 文件跨阶段不被误改。两次 Bun 收集前解析失败 exit 1 保留，Node 在同沙箱通过，不宣称 Bun 根因。typecheck／新 Rust 文件格式检查通过；非完整 App／真实采集／播放或撤回后运行，T020／T021 仍未完成 | E1/E5/E6；acceptance 同名小节，81 文件归档 `evidence/2026-12-12-shared-synthetic-profile/` |
| FR-003、010–011、SC-002；T021 代码撤回后运行探针 | 旧树 App 目录通过官方 `bun --no-env-file run test:tauri --offline --locked --bin screenpipe-app`，先 `store::synthetic_profile_rollback_tests:: -- --list --ignored`，再分别 exact 执行 A／B；命令与退出码见 acceptance | Detached 基线 `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`，macOS arm64／Rust 1.98；旧版 MockRuntime、分别复制的合成档案根、网络及 Keychain 拒绝的测试进程沙箱；人工布尔变体仅改副本 `autoUpdate`；日志中的三次 test target 名称一致，但可执行文件哈希未在运行时固定，限制见更正记录 | 收集 2 项；A、B 各 1 passed。A 原样新档案 settings 被旧 typed reader 拒绝且 store／last-good 不变，同根非退役内容仍能读；B 布尔适配副本读取成功、无 pending migration，并实测旧身份字段回退。B 不是支持的降级路径；不证明完整旧 App、采集或执行器运行，T020／T021 仍未完成 | E1/E6；acceptance 撤回探针小节，更正后 20 文件归档 `evidence/2026-12-13-rollback-run/` |
| FR-001、007、011 | `bun test ./.github/scripts/release-workflows.test.ts`；`bash -n .github/scripts/upload-release-artifacts.sh`；`cargo test -p screenpipe-engine cli::tests`；T001 定向残留逐项处置与 `git diff --check` | T014 同步双平台 cache／artifact 引用；T011 将 survey 解析测试改为不可达；不运行发布 | trust 等安全要求不因单版本删除；survey 无官方打开行为；每残留有依据，缺 pwsh 等依赖记 blocked | E8 |

E7 的精确历史验证入口（**仅在 T019 决定适用并准备好该例 fixture 后**，每例独立执行；不是当前行为验收）：

```bash
CASE=app-terminal-quota-retry
node evals/coding-agent/run.mjs --case "$CASE" --validate && node evals/coding-agent/run.mjs --case "$CASE" --verify
```

对 `app-entitlement-plan-consistency`、`app-enterprise-account-handoff-recording` 各独立替换 CASE，再记录该例结果；`--verify` 只要求其历史 base 失败、历史 oracle 通过。逐例处置可令其退出当前门禁，但历史记录保留；新增当前 case 的 manifest、fixture 与候选命令须在 T019 先固定，未固定／未运行不得填通过。

定向词组含 token／account／plan／hosted／edition／managed／telemetry；复用评估盘点器或等价定向检查，**exit 0 不是清退通过**。不把 G 的词典门禁或 N3 修复并入本轮。全部 E 条目记 SHA、diff、命令、时间、退出码、实际执行数、fixture、产物与缺口。共享队列／sccache 不可用记 blocked；三平台原生入口环境不足逐平台 blocked，不裸 Cargo／Tauri；不调用未授权真实模型或服务，不替换本机 App。

### T021 实际补充与未执行边界（2026-12-02）

- 在被测 HEAD `8ae2a4a5ed93f4c00f1ce72d9c1306dbb6ec9977`，仅补充三项纯解析回归：`store::tests::local_ai_structurally_invalid_provider_stays_invalid`、`store::tests::unknown_protocol_connection_with_credential_is_preserved_and_fails_typed_read`、`store::tests::typed_settings_read_failure_uses_fixed_identifier_without_raw_serde_text`。在 App 目录逐项执行 `bun run test:tauri <完整名> -- --exact --list` 后执行 `bun run test:tauri <完整名> -- --exact --nocapture`；均通过，精确环境、计数与日志见 acceptance T021。只验证内存解析与错误脱敏，不替代磁盘保存、完整合成档案产品读写或 App 重启。
- 代码撤回差异仅在一次性 detached worktree 内反向应用 `git diff --binary --full-index <基线> <被测HEAD> -- . ':(exclude)specs/140-rebrand-ab-cleanup/**'`，先 `git apply --reverse --index --check <patch>` 再实际应用并与基线比较；不 reset、不创建撤回提交、不运行旧代码。合成文件未交给产品读取，其 hash 不变仅证明源码操作未触碰文件，不能证明升级／回退兼容性。2026-12-13 已在基线 `8e988da80` 的隔离旧树实际运行两个读探针：原样档案 settings 被拒，人工布尔变体可读；详见 acceptance。该补证仍不证明受支持降级或完整旧 App。
- T021 复核现行认证拒绝为既有 403，前端同时处理 401／403；不改变共享中间件，原规划 401 未实现的偏差保留于 contract 与 acceptance。本次未重跑 router 测试。
- 后续在 `458287c07c9370164375a494a336d9d18fc7a7fb` 加测试差异上新增 `store::tests::synthetic_settings_profile_survives_product_save_and_reopen`，同样先 exact list 再 exact run（1／1 passed）；覆盖三轮 MockRuntime 设置保存／重开、整份设置 JSON／快照保真及未知协议坏配置不覆盖，生产字节未改。只走临时明文档案，不含 workflow／Pipe／历史、真实 App 重启或撤回运行，精确命令、diff hash 与限制见 acceptance T021 后续补注。
- 在后续被测 HEAD `ede9c574b85413e59d07b22369feb55a9b22b9ac` 加两个测试文件差异上，新增 workflow 的 `round-trips a stored catalog without rewriting its scope or screenshot identity` 与 Pipe 的 `pipe_store::tests::test_execution_history_survives_database_reopen`。前者通过内存 Map mock 文件系统验证 catalog 保存／读回、未知 scope、截图身份与备份保护；后者通过真实临时 SQLite 的 `SqlitePipeStore` 正常关闭／重开，比较完整历史、metadata 与 scheduler state，不运行调度器／执行器。两项均不是 App 重启或完整档案升级／回退；生产代码未改，精确 diff hash 与限制见 acceptance T021 后续持久化补注。
- 实际命令为 App 目录的 `bun x vitest run --config vitest.config.ts lib/workflows/guide-storage.test.ts`（1 文件／12 passed，仅新增 1 项），以及 worktree 根的 `cargo test -p screenpipe-engine pipe_store::tests::test_execution_history_survives_database_reopen -- --exact --list` 后以 `-- --exact --nocapture` 实跑（1 collected／1 passed）；均 exit 0。App 的 `bun run typecheck` exit 0。首轮 workflow 的夹具预期错误仅通过收窄合成 fixture 修正，不是产品红→绿；覆盖 check 首次 stale exit 1，经既有 `bun run coverage:core` 生成后 `bun run coverage:core:check` exit 0，manifest 未改，声明计数不代表测试执行或三平台通过。收据、首次失败与最终结果详见 acceptance，本批不重跑安装预检或改变旧 App 状态。
- 用户后续明确要求先合并、构建、重装再验收：已集成为 `Master` 的 `1c9c36d1386aac3170c740d7e84df5bcf7375521`，官方签名构建通过，重装被采集健康预检阻塞；新版运行验收 not-run。T020 真实运行依赖及受支持升级／降级行为仍未完成；2026-12-13 的隔离旧基线读探针补充了局部运行证据，但不证明完整旧 App 或支持的降级路径。T020／T021 保持未勾；原有验收要求不降低，合并不代表产品验收通过。
