# Tasks: Rebrand A＋B 有界清退

**Input**: `specs/140-rebrand-ab-cleanup/` 的 spec、plan、research、data-model、contracts/retirement 和 quickstart。
**Prerequisites**: `spec.md`、`plan.md`；开始实施前先完成本轮一致性检查并获得实施授权。
**代码基线**: `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`
**状态**: 实施与验收仍进行中。用户后续明确调整为先合并、构建、重装再验收；已以 `--no-ff` 合入 `Master-2`（`1c9c36d1386aac3170c740d7e84df5bcf7375521`），官方签名构建通过，重装被采集健康预检阻塞。T020／T021 保持未完成；逐 Task 提交，不 push／发布。规划期检查及原验收顺序保留为历史证据，不冒充产品验收。

## Format & Evidence

- `- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`；路径均相对仓库根。
- `[P]` 表示满足列出的前置依赖后，可与指定不同文件切片并行；不是允许跳过依赖。共享 settings／store／pi.rs／overlay／deep link／翻译／覆盖映射只允许一个 writer。
- 每项先补或复用最窄回归，再实现并运行局部检查，同步直接消费者和现行行为文档。实施遵守 AGENTS：每完成一个 Task 立即单独 commit，不攒批。不提交编译断裂的中间状态，若必须同批调整接口，放入同一 Task。
- 各项完成证据由整合者串行写 `specs/140-rebrand-ab-cleanup/acceptance.md` 的 E1–E8，包含被测 SHA、diff、时间、实际命令、退出码、fixture 与产物；并行执行者先交局部日志，不并改验收文件。
- blocked／failed／not-run 不勾选；任务勾选、扫描 exit 0 或 Converged 均不是产品验收。新增测试名称在 T001 固定，实施发生改名必须同步 plan 与本文件。验证前逐个确认指定文件存在、runner 未排除；Cargo 先用同过滤器 `-- --list` 核对用例再执行，记录非零执行数和预期断言，零匹配／缺文件一律不得计通过。
- 准确源码与测试所有权以本文件为单一清单；plan 只列责任面和验证命令。T008 先准备内部显式安装实现而不切换公开路由；T009 同一提交原子切换 API／认证／全部调用方并删除官方代理，不新增兼容 API、flag 或空成功壳。

## Phase 1: 范围与前置条件

- [X] T001 核对最新代码与基线，重定位 A／B 消费者和共享热点 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`apps/screenpipe-app-tauri/src-tauri/src/store.rs`、`apps/screenpipe-app-tauri/e2e/`、`packages/workflows-ui/src/model.ts`；在 `specs/140-rebrand-ab-cleanup/research.md` 附影响清单（保留／删除／拆分／延期、消费者、测试、owner、任务及证据）。在 `specs/140-rebrand-ab-cleanup/contracts/retirement.md` 将 `{ source: string, slug: string, version?: integer }` 映射到 Rust／TS 类型、缺源与其他失败的 HTTP 状态，固定 source 是显式内容 URL、slug 只作 provenance、version 缺省 1、缺／空 source → `explicit_source_required` 且零请求；锁定新增测试名和本地认证策略，不改产品行为。R1：在根 workspace 分别执行 `cargo test -p screenpipe-core agent_fallback -- --list`、`cargo test -p screenpipe-engine cli::tests -- --list`，记录完整测试名、非零匹配数及其覆盖的目标断言；过滤器不符时按实际路径调整并同步 plan，不移动测试模块迎合命令。`-- --list` 仍会编译，受阻记 blocked；这两条根 workspace 命令不替代 Tauri 官方封装入口。完整测试名、收集数与基线已记 research／acceptance。（FR-001–011；SC-005–006；E8）

## Phase 2: Foundational — 隔离夹具与失败基线

- [X] T002 在 `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-account-retirement.test.tsx`、`apps/screenpipe-app-tauri/components/__tests__/account-entry-retirement.test.tsx` 准备合成新装／旧 token／坏 store／第三方凭据引用／已存任务档案，复用 `crates/screenpipe-engine/src/routes/pipe_store.rs` 测试中的受控 HTTP 端点与请求记录；按 `specs/140-rebrand-ab-cleanup/plan.md` 的现有测试入口记录改动前结果，新增断言允许先标待实现但不提交未隔离的全套失败测试。保存合成输入和原始结果于 `specs/140-rebrand-ab-cleanup/acceptance.md` 对应项，不读取真实录制或 keychain。R2：上述两个新增文件须命中 Vitest include（`**/__tests__/**/*.test.{ts,tsx}` 或 `**/*.test.{ts,tsx}`）且未被 exclude，使用 Vitest API、不引入 `bun:test`，避免被项目分流到 Bun runner。创建后按 plan E1 的 Vitest 入口逐文件单独执行，记录文件名、非零实际执行数及结果；待实现断言不计通过，整组或全量命令成功不能替代逐文件证据。依赖 T001。（FR-003、006、010–011；SC-001–006；E1/E3/E8）

## Phase 3: User Story 1 — 无产品登录，保留用户配置与模型 (Priority: P1)

**Goal**: FR-002–005、009–010：产品入口、token 和套餐投影退出，本地认证、用户模型与配置可用。
**Independent Test**: 新装和旧档案连续两次启动无需产品登录；设置往返无损，坏 store 不覆盖；六类 Provider 错误正常；CLI／桌面退休命令不可达。对应 E1/E2，原生证明由 T020 补齐。
**Dependencies**: T001 → T002；本故事不等待 US2 完成。

- [X] T003 [US1] 先用 T002 的无登录挂载测试和 `apps/screenpipe-app-tauri/lib/workflows/assistant.test.ts` 覆盖保留动作，再清退 `apps/screenpipe-app-tauri/lib/auth-guard.tsx`、`apps/screenpipe-app-tauri/components/login-dialog.tsx`、`apps/screenpipe-app-tauri/components/settings/account-section.tsx`、`apps/screenpipe-app-tauri/app/overlay/page.tsx` 的账户专属职责及直接 hook／调用方；同步 `apps/screenpipe-app-tauri/lib/workflows/agent-runner.ts`、`apps/screenpipe-app-tauri/lib/workflows/desktop-platform.ts`、`apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs` 和 `packages/workflows-ui/src/platform.ts` 的登录 affordance／cloudAuthAvailable。保留手动执行与 scope，不留固定 false／空成功账户壳；同步 `docs/features/agent.md`、`docs/features/README.md`，运行对应 Vitest、typecheck 与受影响原生最窄检查。（FR-002、005、009–010；SC-001–002；E1）
- [X] T004 [P] [US1] 扩展 `apps/screenpipe-app-tauri/lib/chat/__tests__/quota-errors.test.ts`、`apps/screenpipe-app-tauri/lib/chat/__tests__/provider-errors.test.ts`，同批处置 `apps/screenpipe-app-tauri/lib/chat/quota-plan-label.test.ts` 与 `apps/screenpipe-app-tauri/lib/chat/quota-errors.ts` 的 QUOTA_PLAN_LABELS／quotaPlanLabel；仅测产品套餐标签的用例随实现退出，真实错误回归不得删除。`apps/screenpipe-app-tauri/lib/chat/__tests__/eval-terminal-quota.test.ts` 基线不存在且依赖缺失隐藏 grader，不作为现有测试；terminal quota 断言直接补入现有 quota-errors 测试。在 `apps/screenpipe-app-tauri/lib/chat/provider-errors.ts` 删除产品购买解释，同步六个消费者：`apps/screenpipe-app-tauri/components/activity-ledger.tsx`、`apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-event-handlers.ts`、`apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-foreground-events.ts`、`apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx`、`apps/screenpipe-app-tauri/components/settings/brain-overview.tsx`、`apps/screenpipe-app-tauri/lib/events/error-text.ts`；同步 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 的 HOSTED_QUOTA_CODES／hosted_quota_projection，并在该文件现有测试模块新增 provider_error_retirement 命名回归（T001 固定完整用例名），覆盖产品解释退出与第三方错误来源保留；同步`apps/screenpipe-app-tauri/app/onboarding/page.tsx` trial activation 与 `apps/screenpipe-app-tauri/lib/web-url.ts`。将 `crates/screenpipe-core/src/pipes/agent_fallback.rs` 的 hosted quota／credits 判定及 test_hosted_quota_output_trips_breaker 纳入本任务，区分第三方真实额度故障与产品专属解释，保留 breaker 的触发／恢复／退避及来源诊断。认证／额度／限流／网络／模型／上下文六类错误与 401／403／429 来源保留，产品码不触发登录或购买。运行 E2；T002 后可与 T003 并行，T010 等待本任务。（FR-004、009；SC-003；E2）
- [X] T005 [US1] 在 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` 撤掉 hydrateCloudToken／setCloudToken／loadUser／logout 产品接线和 user 字段消费者，完善 `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-account-retirement.test.tsx` 并替换／删除只验证旧产品 logout 的测试；同步 `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-settings-defaults.test.ts` 及设置类型。严格执行“缺失／空／旧值不阻塞启动；反序列化失败报错，禁止覆盖为空 store”；旧条目允许惰性存在，不枚举或清空 keychain，不重置第三方字段。本任务先不整理 A 的语言注释；官方自动更新设置由 T012 收尾。依赖 T003，运行 E1 和 typecheck。（FR-002–003、009；SC-001–002；E1）
- [X] T006 [US1] 在最后产品消费者退出后，清退 `apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs` 与 `apps/screenpipe-app-tauri/src-tauri/src/commands.rs`、`apps/screenpipe-app-tauri/src-tauri/src/main.rs`、`apps/screenpipe-app-tauri/src-tauri/src/recording.rs`、`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs`、`apps/screenpipe-app-tauri/src-tauri/src/config.rs`、`apps/screenpipe-app-tauri/src-tauri/src/server.rs`、`apps/screenpipe-app-tauri/src-tauri/src/store.rs` 的产品 token 读写／cache／明文迁移／启动注入；删除 `crates/screenpipe-engine/src/auth_key.rs` 的 cloud 函数组及对应 cloud_token_tests，但保留全部本地函数和 local_api_auth_tests，不能按旧行号截断。按 2026-12-01 用户裁决取代 b90bf4bc2：删除 `crates/screenpipe-engine/src/cli/login.rs` 旧凭据清理模块，以及 `crates/screenpipe-engine/src/cli/mod.rs` 的模块／Logout 变体／dispatch／backfill／帮助；把 retired_product_login_commands_are_unreachable 改为 login／whoami／logout 三者均 InvalidSubcommand，不再 expect logout 可达，旧 token 惰性无效、不补新清理入口。保留 find_api_auth_key／find_api_auth_key_for_data_dir、CLI auth／connection、本地认证正负例和第三方凭据。同步 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts`、`apps/screenpipe-app-tauri/src-tauri/src/e2e/seeds.rs`，用 `bun run bindings:generate` 更新 `apps/screenpipe-app-tauri/lib/utils/tauri.ts`，不手改生成物；新增原生 account_retirement 命名测试（在 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs`／现有测试模块内，T001 固定完整用例名），运行 E1/E5。依赖 T003、T005；若仍有 Pipe／运营 token 消费者，同批仅移除产品 token 接线而不删除保留能力，不留空成功接口。（FR-002–003、009–010；SC-001–002、006；E1/E5）
- [X] T007 [US1] 依赖 T003–006，按 `specs/140-rebrand-ab-cleanup/plan.md` E1/E2 复验无登录 UI／workflow、旧设置加载保存、两次重启配置比较、退休 CLI／Tauri 命令不可达及六类错误；在 `specs/140-rebrand-ab-cleanup/acceptance.md` 记录测试／受控请求日志和保留本地认证结果，原生或真实模型条件不足的部分单列，不用浏览器 mock 顶替。（FR-002–005、009–011；SC-001–003、006；E1/E2/E5）

## Phase 4: User Story 2 — 保留本地自动化，退出官方运营 (Priority: P1)

**Goal**: FR-005–007：显式、安全的本地安装／运行保留；官方 Store、托管默认与运营链退出。
**Independent Test**: 文件／URL／bundled／必要共享安装、编辑／运行／调度／历史保留；旧 slug 和自动更新开关无官方请求；失败不发成功 receipt。对应 E3/E4。
**Dependencies**: T001–002；各 Task 额外依赖见下；US2 可在 US1 部分完成时推进。

- [X] T008 [US2] 在 `crates/screenpipe-engine/src/routes/explicit_install.rs`（从 `pipe_store.rs` 分离的内部模块，经 `routes/mod.rs` 声明）准备显式 source 获取与本地 adoption 的内部实现及 wiremock 合同测试，不在本任务提前切换公开路由或留下新兼容端点；在 `crates/screenpipe-engine/src/server.rs` 准备认证策略测试，路由退出与调用方在 T009 原子切换。缺／空 source → explicit_source_required 且零请求，version 缺省 1；坏 URL／危险目的地／无效内容／同名冲突拒绝，不静默覆盖、不泄露凭据，网络期间不持 PipeManager 锁。复用 `crates/screenpipe-engine/src/pipes_api.rs` 与 `crates/screenpipe-core/src/pipes/mod.rs` 的 create／install／bundled／安全 adoption；扩展 explicit_install_／store_install_ 与输入拒绝测试。定义冷启动认证开启场景：key 延迟时前端等待、有界失败可重试且无未认证写入；就绪后合法请求成功，无凭据请求被拒，保留 /health 等无关豁免。运行 E3 中内部实现与既有公开行为的基线检查；公开退役路由、认证新目标的断言由 T009 切换时启用，不把内部合同准备等同官方链已退出。依赖 T002、T006、T010，串行处理共享 core Pipe 文件，避免共享 cli/mod.rs／server.rs writer 冲突。（FR-006、009–010；SC-004、006；E3）
- [X] T009 [US2] 依赖 T008，同一提交切换显式安装 API、认证与全部直接调用方：在 `crates/screenpipe-engine/src/routes/pipe_store.rs`、`crates/screenpipe-engine/src/server.rs` 删除官方列表／详情／publish／unpublish／review／status／update／check-updates／auto-update、计数、官方 base 与整前缀认证豁免，旧退役路由走未找到语义；同步 `crates/screenpipe-engine/src/cli/pipe.rs`、`crates/screenpipe-engine/src/cli/mod.rs` 的运营子命令、默认源、无源用法错误与测试。先将 `apps/screenpipe-app-tauri/components/pipe-store.tsx` 的 getPipeInstallRisk／InstallRiskSummary 拆到新增 `apps/screenpipe-app-tauri/components/pipe-install-risk.tsx`，并新增 `apps/screenpipe-app-tauri/components/pipe-install-risk.test.tsx` 覆盖风险预览；R2：该文件须命中 Vitest include 且未被 exclude，使用 Vitest API、不引入 `bun:test`，创建后按 plan E3 的 Vitest 入口单文件执行并记录文件名、非零实际执行数及结果，不能用整组退出 0 代替收集证据；同步 `apps/screenpipe-app-tauri/components/pipe-install-dialog.tsx` 的 import 与来源／权限预览，再删除 Store UI 和 `apps/screenpipe-app-tauri/app/(main)/home/page.tsx` 的 PipeStoreView 消费者，不能整删风险组件。同步 `apps/screenpipe-app-tauri/components/deeplink-handler.tsx`、`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx`、`apps/screenpipe-app-tauri/lib/pipe-install-receipt.ts`，退出 `apps/screenpipe-app-tauri/lib/pipe-publisher.ts`、`apps/screenpipe-app-tauri/components/pipe-store-submission.tsx` 的运营专属部分。按用户裁决更新 `apps/screenpipe-app-tauri/components/onboarding/final-setup-step.tsx`、`apps/screenpipe-app-tauri/components/first-run/next-steps.tsx`、`apps/screenpipe-app-tauri/lib/live-views/onboarding-live-view.ts`、`apps/screenpipe-app-tauri/lib/live-views/onboarding-goals.ts`：移出 digital-clone／daily-email-summary 默认安装及所有仅 slug 官方发现／安装，先复用已有任务、否则提示显式导入或手动创建，保留 speaker-reconciliation／skill-learning bundled，不打包新内容或指定新源、不卸载旧任务。复用 `apps/screenpipe-app-tauri/lib/api.ts` 的 ensureApiReady 与 `apps/screenpipe-app-tauri/lib/onboarding-setup-request.ts` 有界认证准备；新增或扩展 `apps/screenpipe-app-tauri/lib/__tests__/api.test.ts`、`apps/screenpipe-app-tauri/lib/__tests__/onboarding-setup-request.test.ts`、`apps/screenpipe-app-tauri/lib/live-views/__tests__/onboarding-live-view.test.ts`、`apps/screenpipe-app-tauri/components/onboarding/final-setup-step.test.tsx`、`apps/screenpipe-app-tauri/components/first-run/next-steps.test.tsx`，覆盖 IPC key 延迟／失败／就绪后成功和零未认证写入。旧 registry:slug 无源零网络；预览与 adoption 内容一致、安全检查和成功／取消 receipt 保留，失败无成功 receipt。运行 E3 全部命令、typecheck，更新或退役旧 Store 专属测试并补风险预览回归，同步 `docs/features/pipes.md`、`docs/PIPE_EXECUTION_SPEC.md`、`docs/features/README.md`。（FR-006、009–010；SC-004；E3）
- [X] T010 [US2] 依赖 T004、T006（共享 pi.rs 与 Agent 消费者），在 `crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md`、`crates/screenpipe-core/assets/pipes/speaker-reconciliation/pipe.md`、`crates/screenpipe-core/src/pipes/mod.rs`、`crates/screenpipe-engine/src/cli/agents.rs`、`crates/screenpipe-audio/src/core/engine.rs`、`apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx` 退出 hosted 默认与消费者；逐项核对 `crates/screenpipe-core/src/agents/pi.rs`、`apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`apps/screenpipe-app-tauri/components/chat/standalone/private-model-verification.tsx`、`packages/workflows-ui/src/confidential-verification.tsx`、`apps/screenpipe-app-tauri/package.json` 的版本／devDependency／验证组件消费者后仅清死链。保留 ensure_tinfoil_extension 的有界防复活清理，不改 attested 身份伪造通过；不修改 `crates/screenpipe-core/src/pipes/builtin_migrations.rs` 的 PRESET_CHAIN_ANCHOR 或已执行 migration。严格执行“旧 hosted 引用→需要用户配置，禁止静默改绑；迁移锚点不改”；补测试并运行 E4，记录消费者分类。（FR-005、009–010；SC-001、004；E4）
- [X] T011 [US2] 依赖 T003、T009（共享 overlay／deep link／home／cli/mod.rs），删除 `apps/screenpipe-app-tauri/components/changelog-dialog.tsx`、`apps/screenpipe-app-tauri/lib/hooks/use-changelog-dialog.tsx`、`apps/screenpipe-app-tauri/components/settings/feedback-section.tsx` 的旧运营专属职责及 `apps/screenpipe-app-tauri/app/providers.tsx`、`apps/screenpipe-app-tauri/app/(main)/home/page.tsx` 和直接消费者；本地诊断／必要 UI 职责拆出保留，更新 providers／feedback／deep link 测试。退出 `crates/screenpipe-engine/src/cli/survey.rs` 与 `crates/screenpipe-engine/src/cli/mod.rs` 的 Survey 模块／变体／dispatch／帮助及官方 URL 打开行为，将 test_survey_command_parses 同步为 survey 不可解析的回归（最终名 T001 固定）；同步现行 CLI 文档。保留用户 PostHog／Sentry 连接器、手动更新及 C01／C08／S09；受控日志证明无反馈上传／推广／运营轮询／survey 打开尝试，运行 E8 的 CLI 解析回归与对应 Vitest、typecheck，不换新域名。（FR-007、009–010；SC-004–006；E3/E8）
- [X] T012 [US2] 依赖 T005、T008–011，在 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`apps/screenpipe-app-tauri/src-tauri/src/store.rs` 及 T001 定位的 mount-once／启动调用／旧开关消费者停止官方自动更新字段的消费和新写，保留旧用户 Pipe、启停／调度／connections／运行历史；补 `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-account-retirement.test.tsx` 与 Pipe 测试的旧 slug／开关组合，覆盖 mount／focus／受控时钟推进，证明无官方请求尝试及相关 timer 注册；实际不存在 Pipe 后台周期，不伪造周期证据。按 E3/E4 检查创建、编辑、手动运行、原调度和必要共享安装，记录 `specs/140-rebrand-ab-cleanup/acceptance.md`；无条件运行的托管引用必须拒绝并给本地配置提示。（FR-003、005–007、009–011；SC-002、004、006；E3/E4）

## Phase 5: User Story 3 — 单版本说明、构建与默认规则 (Priority: P2)

**Goal**: FR-001、008–009：当前叙述、CI、语言和 ACP 规则一致，保留本地 scope。
**Independent Test**: A／B 清单每条有决定和证据；测试名称与覆盖引用一致；新装 system 和已有 locale 场景、ACP disabled／平台规则均通过；CI 无产品 flavor。
**Dependencies**: T001–002；共享文件依赖 B 完成，独立文档和 CI 可提前。

- [X] T013 [P] [US3] 在 `README.md`、`GLOSSARY.md` 清理当前本地／个人／企业版本对举、受管／套餐与遥测误导，表达唯一社区开源版本；不发明品牌或把 C–I 说成已完成，不重写历史规格／证据／第三方名称。按 T001 影响清单核对链接与术语，记录 E8；可与 T003／T004／T014 并行，不改其他 Task 的功能文档。（FR-001、011；SC-005；E8）
- [X] T014 [P] [US3] 在 `.github/actions/setup-persistent-linux-cache/action.yml`、`.github/actions/setup-persistent-windows-cache/action.yml`、`.github/workflows/release-app.yml`、`.github/scripts/upload-release-artifacts.sh` 及 T001 定位的直接调用方去 consumer／enterprise flavor 输入、校验、环境变量、缓存分区、artifact 名称和收集调用。同步 `.github/scripts/release-workflows.test.ts` 中 consumer signing 等断言为单版本，但保留 Windows 签名前刷新 trust 等实质安全要求；从仓库根运行 `bun test ./.github/scripts/release-workflows.test.ts` 与 `bash -n .github/scripts/upload-release-artifacts.sh`，核对 YAML、生产／下载／上传引用闭环及平台／架构／CPU 矩阵。测试仅本地静态／受控脚本检查；缺 pwsh 等依赖记 blocked，不触发发布／上传／签名或改 feed，结果 E8；T002 后可与独立 UI／文档任务并行。（FR-001、009、011；SC-005–006；E8）
- [X] T015 [US3] 依赖 T003、T010，在 `packages/workflows-ui/src/model.ts`、`packages/workflows-ui/src/fixture-platform.ts`、`packages/workflows-ui/src/app-shell.tsx`、`packages/workflows-ui/src/platform.ts` 与 `apps/screenpipe-workflows-web/README.md`、`apps/screenpipe-workflows-web/app/enterprise-preview/page.tsx` 和宿主入口去账户 affordance 和企业产品说明，预览路由如改名同步全部引用。保留 `personal／team／organization／project`，严格执行“未知 scope 保留原始内容，不静默重写”，保留 ID／步骤／用户值／历史与 fixture 的 `storageKey={null}`；不把预览说成实时托管后端。扩展 scope／选择器回归并运行 workflows-web typecheck／test:editor。（FR-001、009；SC-002、005；E6）
- [X] T016 [US3] 依赖 T012、T015，在 `apps/screenpipe-app-tauri/lib/acp-rollout.ts`、`apps/screenpipe-app-tauri/lib/utils/agent-appearance.ts`、`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`apps/screenpipe-app-tauri/src-tauri/src/store.rs`、`crates/screenpipe-config/src/recording.rs`、`apps/screenpipe-app-tauri/src-tauri/src/recording/recovery_log.rs`、`apps/screenpipe-app-tauri/src-tauri/src/deep_link.rs` 收尾旧灰度／遥测／版本注释与死数据。保持 uiLocale=system、已有语言优先、本地 loader、off|cached|generate 资源模式，不重建 137 设置；ACP 用单一规则但保留 catalog disabled／平台限制／当前有效选择，第三方连接器不当产品遥测删。补默认与选择器测试、运行相关 TS／Rust 最窄检查并记 E6/E8。（FR-001、008–010；SC-005–006；E6/E8）

## Phase 6: 收尾与交付（跨故事）

- [X] T017 依赖 T003–016，在 `apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts`、`apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts`、`apps/screenpipe-app-tauri/e2e/helpers/test-utils.ts`、`apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.ts` 及 T001 其他实际命中改掉旧产品版本测试名／说明，保留测试固定 en 仅用于断言；同步 `apps/screenpipe-app-tauri/e2e/COVERAGE.md`、`apps/screenpipe-app-tauri/e2e/coverage-map.json`、相关 runner 引用与快照。统一 cached 离线翻译准备，只审查 `apps/screenpipe-app-tauri/lib/i18n/generated.json` 的 prepare 输出与源资源完整性；该文件被 gitignore，不手改、不强制暂存或提交，修正应落在受管理源资源。按 E6 分别执行 e2e:coverage:check、coverage:core:check 和 bindings 检查，不能用 Rust core map 代替 E2E map；不联网补翻译掩盖缺口。（FR-001、008–009；SC-005；E6）
- [X] T018 依赖 T017，逐条核对 `specs/140-rebrand-ab-cleanup/spec.md`、`specs/140-rebrand-ab-cleanup/plan.md`、`specs/140-rebrand-ab-cleanup/tasks.md` 与 T001 影响清单／实际 diff；扫描账户／token／套餐／hosted／版本／managed／telemetry，分类每条残留及保留依据并记录 E8。历史、迁移锚点、防复活清理、第三方身份、api_auth、sync_uuid、localhost MCP、C01／C08／S09 不因词命中误删；有命中仍 exit 0 的盘点器不能当门禁，不扩到 G。未解释项为 0 才通过；发现缺口追加任务，不改需求迎合实现。（FR-001–011；SC-005–006；E8）
- [X] T019 依赖 T017，逐例处置 `evals/coding-agent/cases.json` 的 app-terminal-quota-retry、app-entitlement-plan-consistency、app-enterprise-account-handoff-recording，及 `evals/coding-agent/run.mjs`、`evals/coding-agent/calibrate-private-reasoning.test.js`、`apps/screenpipe-app-tauri/scripts/eval-private-ai.ts` 的直接消费者。基线 `evals/coding-agent/graders/` 缺失且旧 entitlement oracle 的 `apps/screenpipe-app-tauri/lib/app-entitlement.ts` 已删除：不直接 bun test 未物化 grader，不全量恢复缺失目录、不重建账户实现迎合历史 case。R3：逐例从 `evals/coding-agent/cases.json` 读取实际 base_ref、oracle_ref 及 fixture 映射，不凭旧报告猜提交或路径；核实对应 Git 对象与所需 fixture 可取得，材料齐备且该例适用后才执行 --validate／--verify。每例记录“保留为历史回归／不再适用当前门禁／以现行清退回归替代”的决定、历史来源与当前验证映射；保留历史时仅从已核实 Git 对象有界恢复所需 fixture，harness 验证 base 失败／oracle 通过与当前候选检查分开。按 plan E7 先 --validate 后 --verify；缺历史对象／fixture／依赖记 blocked，不把错误排除当通过。历史 --verify 不证明当前清退，现行行为由 T004／T007／T020 与本任务固定的候选命令证明；若增加新的现行回归 case，单独 manifest 和 fixture，固定精确命令后同步 plan／acceptance，不覆写历史 oracle。运行 E6 前端／bindings／editor 与适用本地确定性检查；需模型额度或真实凭据者未授权不运行，单列 not-run。逐例决定、命令、执行数、结果和限制记 E7。（FR-004、009、011；SC-003、005–006；E6/E7）
- [ ] T020 依赖 T007、T012、T016–017，使用 `apps/screenpipe-app-tauri/package.json` 官方 `test:tauri`／E2E 构建入口、`apps/screenpipe-app-tauri/src-tauri/src/recording.rs` 和 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs` 的最窄测试与现有隔离 harness，新增／复用 token 退出后的原生启动、授权持续写入、查询和两次重启恢复用例；验证无新增 token 等待、无第二 DB writer，记录实际热路径／资源观测方法与结果。用故障 fixture 覆盖 OS 拒绝／暂停／过滤／PII／低盘／完整性／坏 store 不覆盖；本地 HTTP／CLI／SDK／MCP／Pipe 的受影响认证与调用做最小保留检查。三平台受影响原生编译／入口验证用各自官方入口，环境不足逐平台 blocked，不跑发布，不用裸 Cargo／Tauri 回退。结果写 `specs/140-rebrand-ab-cleanup/acceptance.md` E5；原生生成 schemas 噪声仅按规则还原，不碰用户数据。（FR-002–003、009–011；SC-001–002、004、006；E1/E5）
- [ ] T021 依赖 T018–020、T024，按 `specs/140-rebrand-ab-cleanup/quickstart.md` 在一次性合成档案复核旧字段无效、设置保存／坏配置保护与非退役内容无损；在隔离工作树验证代码撤回差异，不 reset、不改写 migration、不对真实用户数据演练，说明旧代码可能恢复官方依赖。完善 `specs/140-rebrand-ab-cleanup/acceptance.md` E1–E8 的 SHA／diff／命令／退出码／fixture／限制、FR/SC 结论和剩余任务，运行 `git diff --check`；如后续准备 PR，正文附本地 eval 结果。未通过项保持未完成；本任务不授权 push、合并或发布。（FR-003、010–011；SC-002、005–006；E1–E8）

- [X] T022 （T017 的 E6 门禁前置补充）修复 `docs/coverage/core-engine-map.json` 与当前 Rust 测试布局的脱节：移除已退役文件引用，为本轮新增的显式安装与认证测试登记归属，并核对基线已存在的 18 条缺口，将现有测试文件归入符合实际风险的 suite；只同步已有测试事实，不新增产品行为、不降低映射强制校验、不将清单计数当作测试执行。用现有生成器更新 `docs/coverage/CORE.md`，分别运行 `bun run coverage:core` 与 `bun run coverage:core:check`，记录基线／修复前错误与修复后结果；由整合者串行写入 acceptance，立即单独提交。（FR-008–009、011；SC-005–006；E6）

- [X] T023 （T018 发现的保留回归缺口）修复 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 与 `src-tauri/src/store.rs` 测试读取历史 fixture 的结构错配：在测试侧把 `input.presets`／`defaultPreset` 映射为现行 Agent 字段，断言非空及关键字段保真，禁止修改历史 fixture 或以空数组往返计通过。按现行显式 gateway origin 合同修正两个准入测试，覆盖同 origin 的规范化／不同路径、两个 scope 及绑定不能绕过，保留 Provider 默认端点与无网络断言，不放宽生产准入。先记录 14 项 local_ai 的收集与 9 passed／5 failed 失败基线，再分别收集并运行修复后的 Pi 与 store 过滤器；同步 E1/E5/E8 证据，立即独立提交，不与 T018 分类提交混合。（FR-003、005、009–011；SC-002、005–006；E1/E5/E8）

- [X] T024 （T018 分类发现的活消费者补漏，依赖 T018）清退 `apps/screenpipe-app-tauri/lib/chat/provider-errors.ts` 仍生成的产品账户退出／重登、官方云重试及反馈导流文案：复用已有 Provider 账户阻止／连接错误呈现，保留错误类别、不可重试语义与第三方账户诊断，不回显原始响应或凭据；同步直接消费者和断言，先取得命中新旧差异的红测再修复。删除 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 中为已不存在的 `get_screenpipe_ai_gateway_url` 命令返回官方地址的 case，验证 mock 不再伪造该能力且旧 Cloud 场景仍作为不可执行负例保留。`activity-ledger.tsx` 的 hosted 对象本轮分类为仅禁用按钮展示的占位，不在此扩大执行规则。分别运行相关 Vitest 文件并记录非零执行数、App typecheck 与 cached i18n；同步功能文档和 E2/E6/E8，立即独立提交，不与 T018 分类或 T019 历史 eval 混合。保留 Pi／audio 的错误分类词汇、用户 Provider key／OAuth 及本地认证，不恢复账户或官方网关。（FR-002、004–005、007、009、011；SC-003、005–006；E2/E6/E8）

- [X] T025 （独立复核发现的活展示消费者补漏，依赖 T018、T024）修复 `apps/screenpipe-app-tauri/lib/pipe-errors.ts` 的 `credits_exhausted`／`model_not_allowed` 仍投影产品套餐与购买动作的问题，复用已有 Provider 中性额度／模型提示；修复 `components/settings/acp-boundaries.tsx` 的产品 plan 说明，按所选适配器说明登录与计费归属。先在四个直接回归文件取得文案断言红测，再修复并运行相同文件与 App typecheck；保留错误分类、额度字段、可操作性判断、重试及本地认证语义。同步功能文档、索引、plan 与 E2/E6/E8 证据，立即独立提交；无生产消费者的 advisory 升级 action 本切片不改，不声称全仓零残留。该补漏不关闭 T020／T021 或 FR-004／SC-003 整体验收，不授权合并、安装或 push。（FR-001、004、009、011；SC-003、005–006；E2/E6/E8）

## Dependencies & Execution Order

```text
T001 → T002
T002 → T003 → T005 → T006
T002 → T004
T004 + T006 → T010
T002 + T006 + T010 → T008 → T009
T003 + T009 → T011
T005 + T008 + T009 + T010 + T011 → T012
T003 + T005 + T006 + T004 → T007
T002 → T013 / T014
T003 + T010 → T015
T012 + T015 → T016
T003–016 → T022 → T017 → T018 / T019
T007 + T012 + T016 + T017 → T020
T018 → T024
T018 + T019 + T020 + T024 → T021
```

- 图给出完整先后约束；正文重复列出的祖先依赖可由图中路径推出。T003／T004／T013／T014 均须先完成 T002。编号用于引用和故事分组，不替代显式依赖。T008 仅内部准备，T009 才原子切换公开协议／认证及所有调用方，不能单独部署半完成的清退。
- US1 最先形成可检查增量；US2 的后端准备排在 T006 与 T010 后，避免共享文件冲突。US3 的独立文档／CI 可提前，但其完成等待 B 删除后的共享收尾。
- **US1 并行示例**：T002 完成后 T003 与 T004 不同文件执行；整合者串行接入结果及验收日志。T005／T006 不并改 settings／store／server。
- **US2 执行示例**：T006 和 T004 完成后先 T010，再 T008 → T009 → T011 → T012；T008 与 T010 同改 core Pipe 文件，禁止并行。其他独立任务仅在自身依赖满足且文件不重叠时调度。
- **US3 并行示例**：T013 根文档与 T014 CI 可与独立 B 切片并行；T015 与 T016 不抢 shared UI／settings。T017 后 T018 定向清单与 T019 eval 可分开处理，最终整合证据串行写入。

## Implementation Strategy

1. 先 T001–002 固定接口、基线与隔离证据，不重建已有基础设施。
2. 建议 MVP 是 US1（T003–007），但不能把 US1 通过称为 A／B 或整体 Rebrand 完成；SC-001 的 hosted 部分仍需 US2 与原生验证。
3. 增量完成 US2，再完成 US3 共享收尾；独立文档与 CI 可提前。最后统一 bindings／i18n／覆盖、eval 和原生证据，避免消费者断裂或反复生成。
4. 每 Task 先局部回归再实施并同步文档，满足后才提交；若环境阻塞，保留未完成与下一步，不用静态检查冒充真实验证。

## Requirement Coverage

| 需求／验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| US1／FR-002 | T003、T005–006 | T007、T020 → E1/E5 |
| FR-003 | T005–006、T012 | T007、T020–021 → E1/E5 |
| FR-004 | T004、T019 | T007、T019 → E2/E7 |
| FR-005 | T003、T010 | T007、T010、T012、T020 → E1/E4/E5 |
| US2／FR-006 | T008–009、T012 | T008–009、T012、T020 → E3/E5 |
| FR-007 | T011 | T011–012、T018 → E3/E8 |
| US3／FR-001 | T013–017 | T014–019 → E6/E8 |
| FR-008 | T016–017 | T016–017、T019 → E6 |
| FR-009 | T003–017、T019 | 各局部检查＋T018–021 → E1–E8 |
| FR-010 | T003、T005–006、T008–012、T016 | T020–021 → E5，其他局部安全测试 → E1/E3/E4 |
| FR-011 | T001–002、T018–021 | T018–021 → E1–E8 |
| SC-001 | T003–006、T010 | T007、T010、T020 → E1/E2/E4/E5 |
| SC-002 | T005–006、T012、T015 | T007、T015、T020–021 → E1/E5/E6 |
| SC-003 | T004 | T007、T019 → E2/E7 |
| SC-004 | T008–012 | T008–012、T020 → E3/E4/E5 |
| SC-005 | T001、T013–019 | T018–019、T021 → E6/E8 |
| SC-006 | 所有任务的证据与保留边界 | T020–021 → E1–E8 |

## Blocked & Remaining Work

- 企业启动链遗留模块清理（2026-12-03）：删除 `apps/screenpipe-app-tauri/src-tauri/src/recording/authorized_start.rs`（414 行、8 个当前未编译的测试声明）。`7ab7d4179` 已删除模块声明与企业恢复入口，两个 Cargo manifest 已无 `enterprise-support`，本轮不重新接线；现行 `recording.rs`、`retry.rs` 及其测试字节不变。固定历史规格／清单不改写，零收集事实与删除依据见 acceptance T020 清理复核。仅静态核查，不重跑编译／测试，不增加通过计数，不关闭 T020／T021；不合并、安装、操作已安装 App 或 push。
- T020 后续 CLI 本地 HTTP 认证局部证据：基线 HEAD `c3d04a9eeee1e976ac3cb3004ace0d58b20f3b6e` 加新增 `cli_star_list_preserves_local_api_auth_over_real_http` 与覆盖映射，隔离环境先 list 恰好 1 项，再 exact 执行 1 passed／0 failed；真实 CLI 子进程调用合成 DB 的真实 HTTP router，正确／错误／缺失 key 分别为 200／403／403，不调用 `auth token` 或 OS vault，不覆盖其他 CLI 路径及 resolver 来源优先级。403 与既有行为一致，不等于规划 401 已满足。SDK 为本地 NAPI 录制绑定，其 HTTP 认证项不适用，不代表 SDK 其他验收完成；MCP 四分支仍 not-run／blocked，Pipe 与其余认证矩阵未关闭。覆盖映射手工登记新测试，既有生成器更新报告后 `coverage:core:check` exit 0，声明计数不代表三平台执行；精确命令、日志与收据哈希见 acceptance 后续 CLI 本地 HTTP 认证补注。本批 1 项不与既有批次相加作为完整验收，不操作旧 App 或重跑安装预检，T020／T021 保持 `[ ]`。
- T020 后续 Pipe／workflow 认证路由局部证据：干净 HEAD `cc0d6af43c2bf7511448785ba78743a859b7b214`，两个既有测试文件未改，隔离环境先分别 list 收集 1 项／2 项，再 exact 执行 `explicit_install_requires_local_auth_on_the_real_server_router` 与 `workflow_catalog_api_reads_desktop_store_and_enforces_access`，各 1 passed／0 failed，四条命令均 exit 0；Parquet 变体本批仅收集、未执行。只证明真实 SCServer router 上的安装认证接线与 workflow pipe 权限，使用进程内请求及合成数据库；详情 pipe 请求只断言 `capture_access_denied` 响应体，未单独断言 HTTP 状态。既有安装用例已在 T009 通过，本次复跑不计新增目标通过；不代表真实 App／Pipe 执行器、任务子进程环境注入或 token 注册／撤销完整生命周期已验收。覆盖仅 `coverage:core:check` exit 0，报告与映射未改、未重生成。HTTP no-capture、CLI 局部证据及 SDK HTTP 认证项不适用的边界保留，MCP 四分支仍 not-run／blocked，完整认证矩阵未关闭；不与其他批次相加，不操作旧 App 或重跑安装预检，T020／T021 保持 `[ ]`。精确命令、日志／收据哈希及边界见 acceptance 后续 Pipe／workflow 认证路由复跑补注。
- T001–T019、T022–T025 已完成局部实现／逐例处置与受控回归；T020–T021 待完成。T020 已完成八组隔离原生回归，37 个唯一测试名通过；另经官方 E2E 构建和自建 no-capture 编排，三个真实 App PID、两次正常退出重开、所选七类设置、原合成历史及 HTTP 认证 403／403／403／200 通过，不与单测计数相加。授权持续采集写入／查询、运行期 writer／资源／token 等待观测、完整故障／跨接口认证矩阵仍未完成，Windows／Linux 原生环境 blocked，任务保持未勾。后续在被测 HEAD `5020ef4ccc708aa96b2441534cca6f6bd7981913` 的干净工作区，用独立 HOME／TMPDIR、合成数据与拒绝真实数据／keychain／外网的沙箱运行既有恢复测试：`screenpipe-sqlite-recovery` 先 list 收集 7 项，再 exact 执行选定 3 项，均 passed；只覆盖恢复工具的损坏页／WAL 恢复及拒绝覆盖，不是 App 坏库启动恢复。MCP 隔离副本的离线依赖安装 exit 1（缓存缺包），认证用例四个参数化分支均未运行；后续在干净 HEAD `e3c75f1a3a61901225169d4c55d38039a3b8b96f` 的新副本尝试显式 registry：第一次因编排脚本新增数字回环主机规则不符合沙箱语法，probe exit 65、依赖步骤未执行；第二次只修正该语法，自检通过后离线安装仍 exit 1（`zod` 不在缓存），四个分支仍全部 not-run，两次编排均 exit 1。源码、副本及锁文件未变，仓库未安装依赖；不联网、不改锁、不追加重试，不增加通过计数，详见 acceptance 的 MCP 后续尝试记录；PII HTTP 测试在该批收集阶段因缺少本地 ONNX Runtime 链接配置 exit 101，两项用例均 not-run。后续在干净 HEAD `a26b4d080f65a42d7ccf49f41d9ed9e06c9fa6f0`，用新证据根、复制的已缓存静态库及 `ORT_LIB_PATH`／`ORT_SKIP_DOWNLOAD=1` 离线重试：先 list 恰好收集 `routes::privacy_release::tests::sqlite_http_privacy_release_e2e` 与 `routes::privacy_release::tests::hybrid_http_privacy_release_e2e`，再逐项 exact 执行，各 1 passed／0 failed／1714 filtered out，三条命令均 exit 0，源码未改。只补两个合成检测器 HTTP 释放门控用例，不是真实模型、脱敏质量或 App 级 ONNX／CoreML 协同验收；前批 exit 101、MCP blocked 和其余矩阵缺口保留，T020／T021 仍未完成。逐命令日志、收据哈希及边界见 acceptance T020 后续隔离与本地静态链接重试补注；本批不关闭任何完整矩阵，也未重跑安装预检或改变旧 App 状态。首轮稀疏 user 夹具比较失败和早期 no-recording 冒烟实际进入 UI 采集的偏差均保留，详见 acceptance T020；后续 no-capture 成功不消除该偏差。跨进程锁测试不是 App 重启，no-capture 重启不是采集恢复；完整产品验收条件尚未成立。用户后续要求先集成，已完成合并与官方签名构建；本机重装被旧 App 的 vision_write_stalled 预检阻塞，新版运行验收 not-run，详见 acceptance T021 后续集成补注。T019 历史 eval 的 blocked／不适用与真实模型 not-run 边界保留，不计历史行为验证通过。T018 发现的两类活消费者缺口已由 T024 先红后绿修复，不延伸为全仓零产品残留或整体验收通过。T007 所需的持续采集及完整保真仍待 T020–021，所选设置比较不替代完整档案验收。现行产品回归基线不代表清退后的产品验收。直接消费者补全与无行为文件的 no-op 裁决见 research T001；不得漏改或为任务字面改无关行为。
- T021 已补三项纯解析回归（各 1／1）、一次性工作树的源码反向差异比较及 401／403 偏差复核，详见 acceptance T021。未运行旧代码；6 个未交给产品读写的合成文件 hash 不变仅证明源码操作未触碰它们，不是升级／回退兼容性验收。E3／E4 已补录既有局部证据，不重跑或叠加历史计数。后续新增 `store::tests::synthetic_settings_profile_survives_product_save_and_reopen`，在官方队列先 exact list 后 exact run，1 collected／1 passed；三轮 MockRuntime 的设置文件与快照全量 JSON 比较、旧字段不影响录制配置、含虚构凭据的未知协议坏配置不覆盖原文件／快照通过。此设置测试本身不含 workflow scopes、Pipe／运行历史、录制数据库或 App 重启。后续分别新增 `round-trips a stored catalog without rewriting its scope or screenshot identity`（workflow 内存 Map mock-fs 保存／读回／备份保护；所在文件 12 passed，仅新增 1 项）和 `pipe_store::tests::test_execution_history_survives_database_reopen`（真实临时 SQLite 适配器正常关闭重开；先 exact list 1 项再 exact run 1 passed），生产代码未改；App typecheck 通过，覆盖报告 stale 经既有生成器更新后 check 通过，manifest 未改。首轮 workflow 为夹具预期错误，仅收窄合成 fixture，不记为产品红→绿；精确命令、diff／收据 hash 与限制见 acceptance T021 后续持久化补注。两项局部往返不是完整档案产品运行或升级／回退，未重跑 Pipe 配置 reload、录制数据库或 App 验收，也不重复安装预检。T020 依赖、完整合成档案及撤回后运行兼容性未完成；T021 保持 `[ ]`，不以局部证据宣称完成或授权发布。
- 2026-12-01 用户已裁决删除 logout、移出两个非 bundled 默认项，见 research R8；无阻塞规划的 NEEDS CLARIFICATION。真实 Provider／OS 授权／三平台环境／共享队列及 eval fixture／历史对象在实施时核验，未核验不预称可用。
- 固定历史 N3 57 失败；137 FR-010、SC-005 与代码回退未验收；C–I 包、真实 OAuth／Composio、全仓词典门禁与最终发布／许可未关闭，不转嫁为本轮已通过。
- `converge` 只能在本文件追加实际缺口任务，不改写 spec 迁就代码。不可逆迁移或保留边界变化必须停下重新授权。
