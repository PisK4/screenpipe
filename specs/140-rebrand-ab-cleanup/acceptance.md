# Acceptance：Rebrand A＋B

## 状态与版本

- 日期：2026-12-01。
- 工作分支：`feature/rebrand-ab-cleanup`；代码基线／当前产品 HEAD：`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`。
- 范围：实施进行中；规划已由 `a85d8e3fd0b58ee04d15f50836c4b1bc387e3fbe` 固定。逐 Task 产品改动及检查见实施记录；未 push、合并或发布。
- **产品结论：部分局部回归 passed，整体 FR／SC 尚未验收。** 规划结构检查、mock 回归与原生运行证明分开记录。
- extensions：本 worktree `.specify/extensions.yml` 不存在，因此没有配置可供检查／执行的 before/after hooks；未运行扩展 hook。

## 规划检查记录

| 编号 | 检查 | 实际操作与退出状态 | 结论与限制 |
|---|---|---|---|
| P1 | 模板解析与工作树边界 | 在隔离 worktree 执行 `.specify/scripts/bash/setup-tasks.sh --json && git status --short && git rev-parse HEAD && test ! -f .specify/extensions.yml`，退出 0；FEATURE_DIR 指向本目录，返回 overrides 的 TASKS_TEMPLATE_CONTENT；status 仅 `?? specs/140-rebrand-ab-cleanup/` | passed：使用项目覆盖模板；不代表产品测试 |
| P2 | 文档结构、链接、任务格式／覆盖与 diff | 2026-12-01 21:29:10、21:31:00（UTC+08:00），隔离 worktree 根执行 `python3 -I -` 内联只读检查及 `git diff --check`，两项退出均为 0；9 个 Markdown 文件、21 个连续未勾选任务、17/17 需求有任务；相对链接及锚点、未跟踪文档空白／冲突标记检查通过；旧错误路径与命令命中 0、未解释缺失路径 0；静态依赖模型无环 | passed：仅规划静态检查；未执行测试收集、产品测试或构建。首次 21:28:18 检查退出 1，因检查器只接受“取代”而合同写“替代”；核对原文后修正检查器，未为通过检查改写用户决定。`git diff --check` 不覆盖未跟踪文件，因此另对本目录原文检查空白与冲突标记 |
| P3 | spec／plan／tasks 人工一致性检查 | 修订后逐项核对用户裁决、C1／H1–H10／M1–M4／L1、接口／调用方原子切换、直接及传递依赖、FR／SC、路径和原生验证边界；对应依据为 spec 已确认决定与恢复边界、contract 术语及认证合同、research R8–R9、plan Validation Plan、tasks T004／T006／T008–011／T014／T017／T019 与依赖图 | passed（文档审阅，无进程退出码）：logout 旧断言必须改；两个默认项退出且已有任务保留；风险预览先拆后删；T010 → T008 串行；新增测试有 owner；历史 eval 与当前行为证据分开。未运行 Cargo `-- --list`，实际匹配数留待 T001／对应实施任务核实；不表示产品验收通过 |
| P4 | R1–R3 核验要求写入规划 | 2026-12-01 22:34:24（UTC+08:00），隔离 worktree 根执行 `python3 -I -` 内联只读静态检查及 `git diff --check`，`STATIC_EXIT=0`、`DIFF_EXIT=0`；核对 plan 前置核验与 T001／T002／T009／T019 的要求、21 项任务全部未勾选、17/17 需求覆盖、9 个 Markdown 的链接／锚点／空白／冲突标记、旧错误路径／命令零命中、依赖图无环与工作区边界 | passed：仅规划修订及静态检查。R1 固定待执行的 Cargo 收集命令、非零匹配与 blocked 判据；R2 要求新增 Vitest 文件逐文件实际执行；R3 从 manifest 核实 ref／fixture 后逐例处置。检查时产品 E1–E8 均为 not-run；本轮未执行 Cargo、测试收集、产品测试、eval 或构建，T001–T021 未执行；未提交、未推送。此记录于该次静态检查之后补入，不声称该次检查已覆盖本行 |

规划检查的未提交 diff 包括本目录 spec、requirements checklist、plan、research、data-model、contract、quickstart、tasks、acceptance；`.specify/feature.json` 为被忽略的本地 feature 指针，不是产品改动。无运行日志时不得填伪造的运行时间或退出码。

## 产品检查矩阵（全部待实施）

| 证据 ID | FR／SC／故事 | 计划命令／场景入口 | 当前状态 | 实际环境、命令、退出码和产物 |
|---|---|---|---|---|
| E1 | FR-002–003、005、009–010；SC-001–002；US1 | plan E1、T003、T005–007：无账户挂载、配置往返、坏 store 保护、两次重启、退休命令与本地认证 | not-run | 无；计划新增测试尚未实现，CLI 基线测试须先改成 login／whoami／logout 均为未知子命令；禁止读取真实 token |
| E2 | FR-004；SC-003；US1 | plan E2、T004／T007：六类 Provider 错误、产品码、Rust 投影及 TS 消费者 | T004 切片 passed；T007／T019 not-run | 2026-12-02 T004：Vitest quota／provider 115 passed、消费者批 291 passed、core `agent_fallback` 18 passed、原生 `provider_error_retirement` 1 passed；第三方 401／403／429 与六类失败保留，产品码只投影通用用量说明；详见实施记录。T007／T019 与真实 Provider／OS 未跑 |
| E3 | FR-006–007、009–010；SC-004；US2 | plan E3、T008–009／T011–012：显式安装、认证、adoption、安全预览、receipt、旧开关／运营零请求 | not-run | 无；受控源日志须统计尝试，不只成功数 |
| E4 | FR-005；SC-001、004；US2 | plan E4、T010／T012：模板、本地模型提示、旧迁移锚点、防复活清理、无托管 fallback | not-run | 无；历史匹配串保留不是失败 |
| E5 | FR-010–011；SC-001–002、004、006；跨故事 | plan E5、T020–021：原生启动／持续持久写入／查询／重启、故障负例、认证、热路径／单 writer、平台编译／入口 | not-run | 无；未启动 App、未安装替换本机 App；共享队列不可用记 blocked |
| E6 | FR-001、008–009；SC-002、005；US3 | plan E6、T015–017／T019：语言、ACP、scope、typecheck、bindings、cached i18n、前端／editor、覆盖映射 | not-run | 无；语言资源模式不是版本分流 |
| E7 | FR-004、009、011；SC-003、005–006 | plan E7、T019：逐例 eval 处置与本地确定性 grader | not-run | 无；需要真实模型／额度的 eval 未获本轮运行授权 |
| E8 | FR-001、007、011；SC-005–006 | T001／T013–014／T018／T021：影响清单、单版本 CI、残留分类、一致性和 diff | not-run | 无；盘点器 exit 0 不等于零残留；不得触发发布 |

## 实施记录

### T001：影响清单与基线（2026-12-01，macOS arm64）

- 产品基线 `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`；执行时 worktree HEAD 为规划提交 `a85d8e3fd0b58ee04d15f50836c4b1bc387e3fbe`，无产品 diff。本 Task 只改 research、contract、tasks、acceptance。
- 根目录 cwd 为 `screenpipe-worktrees/feature-rebrand-ab-cleanup`。先设置 `export PATH=/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH`；cargo／rustc 均 1.98.0。实际执行 `cargo test -p screenpipe-core agent_fallback -- --list`、`cargo test -p screenpipe-engine cli::tests -- --list`，两条各退出 0，分别收集 **18／56** 个测试（其他二进制显示 0 不冒充目标数）；完整名称见 research T001。原始输出为会话任务 `b3bjv2wy0.output`。这是收集检查，不是 Rust 测试执行通过。
- 23:30:52，在 `apps/screenpipe-app-tauri` 执行 `bun x vitest run --config vitest.config.ts lib/hooks/__tests__/use-settings-defaults.test.ts lib/workflows/assistant.test.ts lib/chat/__tests__/quota-errors.test.ts lib/chat/__tests__/provider-errors.test.ts`，退出 **0**：四文件分别 **4／14／48／78** 项，共 **144 passed**，无 skip，耗时 2.24s。原始输出为会话任务 `bkaz5jnpu.output`。使用既有合成／mock fixture，未读真实录制或 keychain，未运行 Provider 请求；不证明产品 token 已退出。
- 静态消费者盘点及 source 类型／HTTP 合同已固定；认定 Pipe 更新是 mount-once、并无后台周期，T016 两个无关文件为核对 no-op。保留本地 API auth、Provider／OAuth、scope、迁移锚点、扩展防复活和本地安装；详细 owner／测试对应见 research。E8 前置检查 passed；E1–E7 清退后验收仍待执行。
- 未覆盖：真实 OS／Provider、原生 App、Linux／Windows、网络抓包和长跑。

### T002：合成隔离夹具（2026-12-01 23:55，macOS arm64）

- 被测 HEAD `8ab82bbb4`；产品实现未改，只新增 `settings-account-retirement.test.tsx` 和 `account-entry-retirement.test.tsx`。合成设置涵盖新装／空 user／旧字段、第三方凭据引用、已存任务和未知键；模拟 store 错误入口已备。未读真实录制或 keychain。
- cwd `apps/screenpipe-app-tauri`，逐文件执行 `bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-account-retirement.test.tsx`、`bun x vitest run --config vitest.config.ts components/__tests__/account-entry-retirement.test.tsx`，分别退出 **0**：**4 passed + 2 todo**、**4 passed + 1 todo**。两文件被 Vitest 实际收集；todo 不计通过，T003／T005 补成实际断言。新装及普通字段往返 fetch 尝试 0，页面直接可用且不注册账户周期检查。
- cwd 仓库根、PATH 同 T001，执行 `cargo test -p screenpipe-engine routes::pipe_store -- --list` 后 `cargo test -p screenpipe-engine routes::pipe_store -- --nocapture`，均退出 **0**，收集／执行 **4** 项：`install_preserves_safe_registry_failure_without_installing`、`rejected_store_adoption_returns_failure_status_and_safe_cause`、`search_preserves_registry_error_status`、`slow_install_accounting_does_not_delay_local_success_or_hold_manager`。既有 wiremock 源和请求记录可复用，全部 4 passed、0 ignored；原始输出 `bjl00kvta.output`。这是官方代理仍在时的基线，不是显式源清退验收。
- T002 前置准备 passed；E1／E3 目标行为仍待 T003–012。真实网络／原生／其他平台未测。

### T003：账户入口与工作流接线（2026-12-02 00:10–00:18，macOS arm64）

- 被测 HEAD `5a39ed508cb31fb7922916d354047a5992a6a902` 加本 Task diff：删除账户分区、登录对话框、AuthGuard 及专属测试；同步 providers／overlay／设置导航、工作流模型／平台／宿主与原生 runtime、直接引用测试和功能文档。设置的持久化产品 token 接线留 T005，原生命令留 T006；不把本 Task 当作全链已退出。
- cwd `apps/screenpipe-app-tauri`：`bun install --frozen-lockfile && bun x vitest run --config vitest.config.ts components/__tests__/account-entry-retirement.test.tsx lib/hooks/__tests__/settings-account-retirement.test.tsx lib/workflows/assistant.test.ts components/workflows/workflow-loading.test.tsx components/settings/__tests__/settings-navigation.test.tsx app/providers.test.tsx lib/hooks/__tests__/use-settings-defaults.test.ts lib/i18n/provider.test.tsx lib/hooks/__tests__/settings-logout-persistence.test.tsx`，退出 **0**，9 文件 **74 passed／2 todo**。todo 属 T005，不计通过。原始输出 `bmecc2jb7.output`。合成挂载、focus、visibilitychange 与推进 20 分钟后账户请求尝试 **0**、账户 interval 注册 **0**；手动 Agent 执行、取消、持久化与 loading 合同保留。
- 同 cwd、PATH 同 T001：`bun run typecheck && bun run test:tauri workflows_runtime::tests -- --list && bun run test:tauri workflows_runtime::tests -- --nocapture`，退出 **0**；经项目原生队列／sccache 收集并执行 **26 passed，0 ignored**。新增 `processing_requires_the_local_api_credential` 确认缺本地 API key 时 processing 不可用；本地 recorder 凭据、scope、暂停后历史查询未削弱。原始输出 `bhxgqenqx.output`，未生成 tracked schemas 噪声。
- cwd `apps/screenpipe-workflows-web`：首次 `bun install --frozen-lockfile && bun run typecheck && bun run test:editor` 在 typecheck 退出 **2**，共享 UI 源目录缺已声明依赖，editor 未执行；随后在 `packages/workflows-ui` 执行 `bun install --no-save`，再在 web 宿主执行 `bun run typecheck`，退出 **0**（`bw4duxcc3.output`），未改依赖 manifest／锁文件。editor 须先运行预览服务，留 T015 执行，不以类型检查代替。
- T003 局部 E1／E6 passed；未覆盖真实 Provider、原生 App 启动／录制、其他平台、浏览器 editor 与发布。`git diff --check` 退出 **0**；本 Task 不读取真实记录或 keychain。

### T005：设置加载与持久化（2026-12-02 00:30，macOS arm64）

- 被测 HEAD `6708cb007` 加 `use-settings.tsx`、`settings-account-retirement.test.tsx` diff；删除只验证产品 logout 的 `settings-logout-persistence.test.tsx`，配置保真与失败保护覆盖已并入新回归。去掉产品凭据镜像／hydrate／loadUser／刷新／跨窗口 signout 接线，保存只做既有连接迁移、数组归一化及 store 写入；保留写队列、回滚、旧字段惰性往返及未知键。其他 chat／Pipe 的 token 形参在 T006 与原生签名一起收口，避免和 T004 并发修改。
- cwd `apps/screenpipe-app-tauri`：`bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-account-retirement.test.tsx` 退出 **0**，单文件 **7 passed，无 todo**；`bun x vitest run --config vitest.config.ts lib/hooks/__tests__/use-settings-defaults.test.ts components/settings/__tests__/settings-navigation.test.tsx` 退出 **0**，两文件 **10 passed**；`bun run typecheck` 退出 **0**。原始输出 `b6g2pnggn.output`。新断言实现前有 **2 failed／5 passed**，实现后旧账户字段不再被凭据补水、context 不含 loadUser；坏 store 显示错误、禁止更新且原值与写次数不变。
- 合成 fixture 的 getCloudToken／setCloudToken／fetch 请求尝试均 **0**，第三方引用、保存任务、unknownNested 与 retentionPeriodDays 往返保真；没有读取真实 keychain／用户数据。`git diff --check` 退出 **0**。E1 设置部分 passed；原生重启、真实 Provider 与其他平台留后续，不以 mock 关闭。

### T013：唯一社区开源版本说明（2026-12-02 00:20，macOS arm64）

- 被测 HEAD `a59b7e868cea8aaef27e4f2de8d5cd7e43c848b8` 加 `README.md`／`GLOSSARY.md` diff；移除当前版本对举与产品套餐词条，保留用户 Provider、第三方授权、本地保护、上游归属与许可引用，不重写历史证据或宣称其余切片完成。
- cwd 仓库根：`python3 -I -` 内联本地链接与术语断言（输入仅上述两个文件，检查本地 Markdown 链接存在、唯一社区开源语义、无旧产品主词条）后 `git diff --check`。首次静态断言失败：检查器只接受“唯一”字面而 README 写“只有一个”，未改产品口径迎合检查；修正等价语义断言后 **STATIC_EXIT=0／DIFF_EXIT=0**，README **34** 个本地链接有效，GLOSSARY 无本地链接。精确检查脚本见本 Task 提交前会话 Bash 记录，未调用网络。
- T013 局部 E8 passed；只核对两份当前说明，其他文档、实现链与 C–I 不因本 Task 完成而关闭。

### T014：单版本发布 CI 清理（2026-12-02 00:10，macOS arm64）

- 被测 HEAD `5a39ed508cb31fb7922916d354047a5992a6a902`（任务基线）；分支 `feature/rebrand-ab-ci`，本 Task 只改 CI 与静态测试，产品代码（Rust／前端）未改。worktree diff 共 7 个文件、+167／−41。
- 变更文件：`.github/actions/setup-persistent-linux-cache/action.yml`、`.github/actions/setup-persistent-windows-cache/action.yml`、`.github/workflows/release-app.yml`、`.github/scripts/upload-release-artifacts.sh`、`.github/scripts/release-workflows.test.ts`、`.github/scripts/release-performance.test.ts`、`.github/workflows/test-release-workflows.yml`。移除 cache action 的 `flavor` 输入、`SCREENPIPE_RELEASE_FLAVOR` 环境变量、consumer｜enterprise 校验与缓存分区；dry-run artifact 改为 `screenpipe-{linux,macos,windows}-<target>`；上传脚本参数改为 `<version> <target> <file/glob>...` 并在本地校验版本号，旧四参数调用在发出请求前失败；测试 workflow 补 Windows cache action 的 PR／push 路径过滤。
- 测试先行：实现前运行 `bun test ./.github/scripts/release-workflows.test.ts`，输出 **11 pass／4 fail**，失败项正是新增的缓存分区、workflow 单版本、上传参数和路径过滤断言；实现后同命令退出 **0**：**15 passed／0 failed／117 expect()**。
- 直接调用方：`bun test ./.github/scripts/release-performance.test.ts` 退出 **0**：**16 passed／0 failed／70 expect()**；契约组合 `bun test ./.github/scripts/release-workflows.test.ts ./.github/scripts/release-performance.test.ts ./.github/actions/install-windows-frontend-dependencies/prune-dependencies.test.ts` 退出 **0**：**35 passed／0 failed／202 expect()**。
- 静态检查：`bash -n .github/scripts/upload-release-artifacts.sh` 退出 **0**；`git diff --check` 退出 **0**；grep 范围内仅剩脚本固定 `upload_scope="consumer"` 与测试中的退役断言，无 `SCREENPIPE_RELEASE_FLAVOR`、`flavor:`、`consumer-*` artifact 名或旧调用形状。平台／架构／CPU matrix 五个 target、Windows 签名前刷新 trust 的顺序与 `workflow_sha` 检出断言保留并通过；`release-app.yml` 的 DirectML／证书注释未动。
- 未运行／限制：未触发 workflow／dispatch，未上传、未签名、未发布、未改 feed；未在 Linux／Windows 真机执行 cache action（仅静态断言），pwsh 分支的 action 未实际运行；持久缓存路径改变后首次构建为冷缓存，旧 flavor 目录保留不迁移；`infra/release-artifact-uploader` 仍只接受 `consumer|enterprise` 路径段，故脚本保留固定 `consumer` wire 段，属后续独立切片。

### T004：Provider 错误与产品套餐标签清退（2026-12-02 00:37，macOS arm64）

- 被测代码为本分支 HEAD `5a39ed508`（T002）加本 Task 未提交 diff：17 个产品文件（16 改 1 删），tasks.md／acceptance.md 随本提交更新；完整提交 SHA 见交付报告。macOS arm64，cargo／rustc 1.98.0（`PATH=/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH`）。复用父 worktree 的 node_modules 软链，未在本 worktree 重新安装。
- 前端 cwd `apps/screenpipe-app-tauri`：`bun x vitest run --config vitest.config.ts lib/chat/__tests__/quota-errors.test.ts lib/chat/__tests__/provider-errors.test.ts` 退出 **0**，2 文件 **115 passed**（36+79），无 skip。11 文件消费者批（agent-refusal、activity-ledger、daily-summary、pi-event-handlers、pi-terminal-error、error-text、daily-summary-pi、ai-agent-connection、answer-recovery 及上述两文件）退出 **0**，11 文件 **291 passed**。`bun x vitest run --config vitest.config.ts lib/web-url.guard.test.ts` 退出 **0**，1 passed；`bun x vitest run --config vitest.config.ts app/onboarding/page.test.tsx lib/first-run/use-learning-window.test.ts` 退出 **0**，2 文件 **25 passed**（10+15），确认 trial-activation 旧恢复映射保留，故 onboarding 无功能改动。`bun run typecheck` 退出 **1**，仅既有 `lib/workflows/desktop-platform.ts(186,3) TS2353 openAccount`（base 同样存在），本 Task 文件无类型错误。
- Core cwd 仓库根、PATH 同上：`cargo test -p screenpipe-core agent_fallback` 退出 **0**，**18 passed／0 failed**，含 `test_provider_quota_output_trips_breaker`（第三方 `429 {"error":{"type":"insufficient_quota"}}` 触发并切换；产品专属 `hosted_ai_allowance_exceeded` 不触发）与 `test_daily_limit_output_does_not_trip_breaker`；breaker 触发／恢复／退避原测试全部保留。
- 原生 cwd `apps/screenpipe-app-tauri`：`bun run test:tauri provider_error_retirement -- --nocapture` 首轮退出 **101**，1 failed：`429 {"error":{"type":"insufficient_quota"}}` 被 `acp_billing_marker` 误归 `provider_billing_required`；修正为 `billing_error` 与 `insufficient_quota` 分流（后者归 ACP `agent_billing_usage_limit`、非 ACP `provider_usage_limit`）后复跑退出 **0**：`pi::tests::provider_error_retirement_preserves_provider_failures` **1 passed／0 failed／1161 filtered**，`shutdown_tasks` 集成目标 0 tests。首轮原始输出 task `bncscsarg.output`，复跑日志 `/tmp/sdd140-t004-native.log`。断言覆盖产品码（hosted_ai_allowance_exceeded、daily_cost_limit_exceeded 等）只得到固定通用用量投影，不泄漏产品码／required_plan／upgrade_url／resets_at／tier／billing URL／secret；第三方 401／403→认证、429 rate→限流、429 insufficient_quota→用量、503→不可用、400 model not found→模型缺失、上下文溢出→上下文；`model_not_allowed` 固定中性文案；rate 的 reset_in 与 wait 保留；投影幂等。
- 断言与消费者：quota-errors 移除 `QUOTA_PLAN_LABELS`／`quotaPlanLabel`／`QuotaUpgradeAction`／`parseQuotaUpgradeAction`／`validateQuotaUpgradeAction` 与 `upgrade` 字段，删除仅测套餐标签的 `quota-plan-label.test.ts`（5 用例）；产品码仍分类为 daily 以阻止无意义重试，但展示统一为通用 Provider 用量文案。provider-errors 删除产品自身 free plan／购买／升级文案，`model_not_allowed` 归配置错误；保留 `isHostedScreenpipeProvider` 目的地判断、第三方 ACP agent 自身 plan／billing／refusal 文案与 Codex ChatGPT plan 文案。六消费者：activity-ledger 去 hosted 字面分支；daily-summary 去 upgrade 字段；pi-event-handlers 更新注释并保留 terminal 判定；use-pi-foreground-events 的 `isErrorMessage` 改用 `usage limit`／`Rate limited` 等通用短语；error-text 保留原始状态／Provider 码以支持分类；brain-overview 仅调用 `presentQuotaError`，无需改动。`lib/web-url.ts` 仅注释去 billing gate 示例，guard 1 passed。
- 范围边界：`buildCloudConnectionMessage`／`buildAccountStandingMessage` 与 “Screenpipe Cloud is no longer available…Select an AI connection…” 属目的地／账户状态与迁移修复提示，不是购买解释，且账户链属 T005／T006／T010，本 Task 未改。未读取真实 token／keychain／录制，未发真实 Provider 请求；未跑 T007／T019 eval、真实 OS／Provider、Linux／Windows。E2 仅 T004 切片 passed。

### T006：产品凭据底层与命令清退（2026-12-02 03:30，macOS arm64）

- 被测 HEAD `6e951d1e67eb28f3816ef962a82697103ae25b1c` 加本 Task 未提交工作区（87 个产品文件；本节与 tasks 随提交更新）。删除 `auth_token.rs`、`auth_session/`、CLI `login.rs`，移除桌面命令／HTTP 回调／启动注入／Pi 与 ACP executor 的产品 token 参数链；保留本地 API key、第三方凭据、既有用户字段的惰性往返。生成绑定同批更新，未手改。`AcpAgentConfig.use_screenpipe_cloud` 随已无 token 来源的构造链移除，不提前修改 T010 的 hosted 模板与验证组件。文件清单可由本 Task 提交相对父提交的 `git diff-tree --no-commit-id --name-only -r` 复现。
- 生成／类型：cwd `apps/screenpipe-app-tauri`，`bun run bindings:generate` 首轮退出 **101**，`chat_control.rs` 两处旧 tuple 解构与新单值 `PiProviderConfig` 不符；修正后生成并执行 `bun run bindings:check`，`specta_bindings::tests::tauri_bindings_are_current` **1 passed**；`bun x tsc --noEmit` 退出 **0**。最后一次死再导出清理后的绑定／类型复核见下补记。
- 前端回归首轮 **24 文件、423 passed／4 failed**（task `bbb5vk7ng.output`）：`assistant.test.ts` 仍按旧四参 `piStart` 断言。同步为三参后，在上述 cwd 运行 `bun x vitest run --config vitest.config.ts lib/chat/__tests__/quota-errors.test.ts lib/chat/__tests__/provider-errors.test.ts lib/chat/__tests__/auth-errors.test.ts lib/workflows/assistant.test.ts lib/hooks/__tests__/settings-account-retirement.test.tsx lib/dev/browser-tauri-mock.test.ts lib/first-run/summarize-with-ai.session.test.ts lib/daily-summary-pi.test.ts lib/live-views/__tests__/generate-live-view-proposal.test.ts lib/live-views/__tests__/generate-live-view-with-pi.test.ts lib/live-views/__tests__/onboarding-live-view.test.ts lib/utils/select-worktree-repository.test.ts components/chat/standalone/hooks/__tests__/acp-warmup.test.ts components/chat/standalone/hooks/__tests__/pi-agent-switch.test.tsx components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx components/chat/standalone/hooks/use-coding-workspace.test.tsx components/meeting-notes/use-meeting-chat.test.tsx components/rewind/timeline/daily-summary.test.tsx components/deeplink-handler.test.tsx components/onboarding/final-setup-step.test.tsx lib/i18n/provider.test.tsx lib/hooks/__tests__/use-settings-defaults.test.ts lib/hooks/__tests__/settings-input-capture.test.tsx app/onboarding/page.test.tsx`，退出 **0**，**24 文件／427 passed**，无 skip／todo；日志 task `blyrxz7hl.output`。
- 原生回归（同 cwd，PATH 使用 T001 的 rustc 1.98.0）：对 `account_retirement`、`provider_error_retirement`、`local_ai_` 分别先 `bun run test:tauri <filter> -- --list` 再 `bun run test:tauri <filter> -- --nocapture`。前两项各收集并执行 **1 passed**，退出 **0**；新回归 `server_core::tests::account_retirement_preserves_local_api_auth` 断言旧 user 字段不改变 recording 配置、实际 API key 不来自产品 token、序列化保留第三方／本地认证值。`pi::tests::provider_error_retirement_preserves_provider_failures` 保留第三方故障来源。日志 task `buj2w5amd.output`。
- 额外原生检查 `local_ai_` 收集 **33**，执行 **28 passed／5 failed**，退出 **101**，不计全组通过。独立 detached 基线 worktree（`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`，`/private/tmp/sdd140-baseline.dIR2gT`）经同一 `bun run test:tauri local_ai_ -- --nocapture` 实跑，同样 **28 passed／5 failed**，退出 **101**，日志 task `b30kt5m1f.output:1707–1761`；基线 worktree 已正常移除。五例为 `local_ai_t006_connection_fixture_uses_one_snapshot`、`local_ai_t006_connection_failure_never_uses_legacy_fields`、`local_ai_t007_running_snapshot_readmission_rejects_stale_and_cloud`、`local_ai_provider_admission_is_scope_independent`（均空数组索引），以及 `local_ai_t006_endpoint_defaults_and_origins_match_dispatch`（`unwrap_err()` 收到 `Ok(())`）。前四项测试 helper 读 `input.agents`，历史 fixture 实际是 `input.presets`；最后一项 forbidden origins 与历史网关断言不一致。**五项均为基线既有失败，本 Task 不修改历史 fixture 或放宽校验，T018 分类跟踪，不计 passed。**
- 残留边界：`cached_cloud_token`／`clear_screenpipe_auth_token_files`／`userToken`／`get_cloud_token`／`set_cloud_token`／`open_login_window`／`auth_token::` 在受影响源码范围均为 0 命中；`deep_link::AUTH_CALLBACK_VERSION` 死数据归 T016；Store 与 Agent 设置的旧 `settings.user?.token` 分别归 T009／T010；`cli/pipe.rs` 的 publish／status 目前明确失败、非空成功壳，T009 真正删除。`catalog.rs` 云路由定义与测试留 T010，只删除无外部消费者的 `cloud_provider_base_url` 再导出。
- 最终复核（03:34，日志 task `bymcms0kx.output`）：仓库根分别运行 `cargo test -p screenpipe-engine auth_key::local_api_auth_tests -- --list` 与同过滤器执行命令，**3 collected／3 passed**；`cargo test -p screenpipe-engine retired_product_login_commands_are_unreachable -- --list` 与同过滤器执行命令，**1 collected／1 passed**，断言 `login`／`whoami`／`logout` 均为 `InvalidSubcommand`。随后在 App cwd 执行 `bun run bindings:check && bun run typecheck`，绑定 **1 passed**、类型检查退出 **0**；整个命令退出 **0**。`git diff --check` 退出 **0**，`src-tauri/gen/schemas` 无变更。
- 本节是 E1 局部实现证据及 E5 编译／单测证据，**未启动 App、未演练 OS 授权持续写入或两次重启**（T007／T020）；无真实用户目录／keychain 读取、未调用真实 Provider。前端合成旧字段回归中产品凭据接口／fetch 尝试为 0；没有全进程抓包证据，不外推为所有路径零请求。Linux／Windows 原生未运行。

### T010：托管默认与失效验证界面退出（2026-12-02 04:21，macOS arm64）

- 被测 HEAD `dd253615c74e7b4f221b84c5c2c8ef070d15c213` 加本 Task 未提交工作区：**36 个实现／测试／功能文档文件，373 insertions／688 deletions**，另加本节与 tasks 记录。core 与 selector／验证组件由独占文件子代理实施，父侧完成桌面准入、设置 UI 与集成验证；下列最终回归由父侧在合并后的未提交工作区执行，不以子代理自报代替。
- 消费者分类：本 Task 清单中唯一仍生效的 hosted 默认为两个 bundled pipe 的 `ai_agent` frontmatter，现只保留 `"*"`，不新增官方来源或自动改绑。ACP `cloud_routing_env` 已无生产调用，`use_screenpipe_cloud` 原仅透传而不执行，但 UI 仍展示 Cloud 计费开关，因此同批删除 catalog／Rust 云路由定义与 UI 入口。旧 `useScreenpipeCloud=true` 保留读回，显示显式修复提示；用户确认自己的适配器账户前禁止保存、探测和启动／继续投递。core executor 在解析配置或定位进程前也拒绝该旧值，满足 FR-005 的“不静默改绑”。新 ACP 选择写显式 false，重选同一旧项保留 true 等待确认。
- 删除无活消费者的固定 hosted 模型私有验证组件、hook／导出／类型与仅验证该死链的测试；用 selector 和 composer 的退役 UI 回归替代，不把“文件已删除”当测试通过。保留旧模型值的拒绝与修复提示，不伪造 attestation。`tinfoil@1.2.1`、扩展资产及 eval 仍有实际消费者，未删除。
- 原生桌面（cwd `apps/screenpipe-app-tauri`，PATH 同 T006）：`bun run bindings:generate && bun run bindings:check` 退出 **0**，`tauri_bindings_are_current` **1 passed**。`bun run test:tauri retired_acp_cloud_choice -- --list` 收集 **2**，再同过滤器 `-- --nocapture` 执行 **2 passed**、退出 **0**；先行红测曾为 **1 passed／1 failed**，守卫实现后转绿。日志 `/private/tmp/sdd140-t010-native.log`。`bun run test:tauri acp_cloud_billing_route_survives_agent_persistence -- --list` 收集 **1**，再 `-- --nocapture` **1 passed**、退出 **0**，证明旧字段无损往返；日志 `/private/tmp/sdd140-t010-persistence.log`。
- E4（cwd 仓库根）：下列过滤器均先 `-- --list` 核对非零完整名，再 `-- --nocapture` 执行，全部退出 **0**：`cargo test -q -p screenpipe-core pipes::builtin_migrations` **30 passed**；`retired_enclave_extension_cleanup_preserves_other_extensions` **1**；`bundled_pipes_do_not_default_to_a_retired_hosted_agent` **1**；`cargo test -q -p screenpipe-core --features acp agents::acp::executor::tests` **3**；同 features 的 `agents::acp::runtime::catalog::tests` **9**、`model_plan_denials_get_agent_specific_recovery_without_rewriting_discussion` **1**；`cargo test -q -p screenpipe-audio core::engine` **10**。日志 `/private/tmp/sdd140-t010-e4.log`。其中 executor 新回归实现前 **1 failed**，实现后通过。
- 前端（cwd App）：`bun run typecheck` 退出 **0**；`bun x vitest run --config vitest.config.ts components/settings/ai-provider-choices.test.tsx components/settings/acp-cloud-routing.test.tsx components/settings/agents.test.tsx components/settings/__tests__/agents-legacy-cloud.test.tsx components/rewind/agents-selector.test.tsx lib/chat/__tests__/model-allowance-cost.test.ts lib/chat/__tests__/provider-errors.test.ts lib/chat/__tests__/acp-spawn-signature.test.ts lib/chat/imported-chat-agent.test.ts components/chat/standalone/composer-controls-row.test.tsx components/chat/standalone/composer-controls-row.effort.test.tsx components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx lib/workflows/model-choice.test.tsx lib/workflows/model-preference.test.ts` 最终 **15 文件／240 passed**、退出 **0**。前轮为 **239 passed／1 failed**：Cursor 的旧 true 被误当 own-account fixture；现 false 覆盖 own-account，同时将 true 加进“不提供第三方计费指引”的回归。日志 `/private/tmp/sdd140-t010-frontend{,-final}.log`。
- 目录补扫 `bun x vitest run --config vitest.config.ts components/settings lib/chat` **112 文件／1052 passed**、退出 **0**，日志 `/private/tmp/sdd140-t010-settings-chat.log`。同步两处前序任务遗留断言，不算本 Task 新功能：T004 的 `brain-overview.test.tsx` 旧 `AI usage limit` 文案（补跑时 **60 passed／1 failed**，改为已定案的 Provider 通用文案）；T006 的 `pi-provider-selection.test.tsx` 四参 spy 索引从 3 改为 2。
- 保护项核对：`git diff --check` 退出 **0**；`builtin_migrations.rs`／`assets/pipes-legacy`／`package.json`／`bun.lock`／`src-tauri/gen/schemas` 均无 diff。`PRESET_CHAIN_ANCHOR`、`ensure_tinfoil_extension`、CLI hosted 拒绝、audio 旧值宽读、第三方凭据与子进程 secret-env 清理保留。旧用户副本与迁移历史不改写；可能仍含 hosted 引用，由运行期拒绝并提示配置。
- 构建边界：`node_modules/@screenpipe/workflows-ui` 是安装时副本，仍需在后续构建前用 `bun install` 刷新；本 Task 未改锁文件，未声称构建通过。T006 记录的 **5 项 local_ai_ 基线失败本 Task 未复跑／未关闭**。本节覆盖 E4 与 FR-005／009–010 局部实现；未启动真实 App、未做 OS 授权持续写入或两次重启（T007／T020），Linux／Windows 未运行，未访问真实用户数据或 Provider。

### T008：内部显式来源安装与安全 adoption（2026-12-02 04:50，macOS arm64）

- 被测 HEAD `0d3df7cfa170ed27ccdfb62236c1fd22b0868255` 加四个实现／测试文件的未提交差异：`crates/screenpipe-engine/src/routes/{explicit_install.rs,mod.rs}`、`crates/screenpipe-engine/src/server.rs`、`crates/screenpipe-core/src/pipes/mod.rs`。为避免 T009 删除代理时混杂下载逻辑，将内部实现从计划的 `pipe_store.rs` 分离到相邻 `explicit_install.rs`，plan／tasks 同步该落点；**公开 handler、原请求类型及 `/pipes/store` 整前缀认证豁免未切换，官方 Store 尚未退出**。
- 输入在 DNS／下载前校验：缺／空白 source → 400 `explicit_source_required`；拒绝非 HTTPS、userinfo、危险字面地址／本地域名、非法 slug、非正安全整数 version、错误摘要；version 缺省 1。生产下载逐一检查全部 DNS 地址（任一危险即拒），固定解析结果，禁止重定向；DNS／连接／读取共用 15 秒预算、流式上限 1 MiB。只接受原始 UTF-8 frontmatter 内容，预览 SHA-256 对下载原始字节校验，变化 → 409 `source_changed`，无成功 receipt 或写入。错误不回显上游 body／URL，不接受转发 Authorization／Cookie 的接口。
- **下载策略取舍**：仅此显式下载使用 `no_proxy()`，避免代理重新解析绕过已校验地址；其他客户端不变。强制代理且不能直连的网络暂不支持此安装，失败返回可重试错误；升级路径是受控出口或带目的地验证的代理支持，不用恢复隐式代理绕过安全校验。生产 HTTPS／目的地策略与传输映射分开测试：本地 HTTP 只由测试注入 client／fetcher 使用，无产品 flag／loopback 豁免，未声称真实公网 TLS 下载已验收。
- core 新 `adopt_pipe_from_store` 复用 `create_pipe` 的准入、排他建目录、原子写、tombstone 与 reload；保留来源 slug／version、正文 hash、权限和 connections，不改旧 `install_pipe_from_store` 的签名或迁移。下载期间不拿 PipeManager 锁；落盘前检查任何同名目录／文件／符号链接，最终排他创建防覆盖。显式重新采用已删除名称按既有 create 规则清 tombstone，不自动恢复旧任务。
- 红测：`cargo test -q -p screenpipe-engine explicit_install_ -- --list` 后执行 `-- --nocapture`，**1 passed／1 failed，退出 101**（缺源被占位实现返回 `invalid_source`），日志 `/private/tmp/sdd140-t008-red.log`。实现后最终验证见 `/private/tmp/sdd140-t008-final.log`：以下命令均在仓库根、PATH 使用 T001 的 Rust 1.98 工具链，每项先加 `-- --list` 核对非零全名再以 `-- --nocapture` 执行，全部退出 **0**：`cargo test -q -p screenpipe-engine routes::explicit_install` **10 collected／10 passed**；`api_auth_exemptions_stay_narrow` **1／1**；`explicit_install_auth_requires_ready_local_key` **1／1**；`routes::pipe_store` **4／4**；`cargo test -q -p screenpipe-core store_install_` **6／6**；`explicit_install_` **2／2**。core 子代理另测 `store_install_explicit_adoption_` **5 passed**，`create_pipe_` **6 passed**，`portable_pipe_identifier_is_exactly_one_safe_component` **1 passed**（未提交工作区，非父侧重跑）。
- 十条 engine 合同覆盖缺源零请求／零写入，危险 URL 与混合 DNS 结果，name／version／digest 零 I/O，非 2xx／不跟重定向／无凭据 header，超时与断连区别，有／无 Content-Length 的超大响应，摘要变化／坏内容，无网络持锁与成功 provenance，冲突原文件不变／本地写失败不报成功。超时测试为 20ms client 对 200ms 延迟，本轮通过；机器负载抖动时应放大两个预算，不删断言。
- `server.rs` 新用例只证明**认证原语合同**：无 key／错 key 拒绝，key 就绪才通过。公开路由认证及 IPC key 延迟／失败／就绪时序留 T009，不以原语通过冒充完成。内部入口在生产构建暂未接线，模块上临时 dead-code 容忍在 T009 接线时删除；测试已调用真实内部入口验证缺源提前拒绝。`git diff --check` 通过，未改原生 schemas；未启动 App／接触真实用户目录／访问真实 Provider。E3 仅本 Task 内部准备部分通过。

### T015：中性的多 scope 合成预览（2026-12-02 04:56，macOS arm64）

- 被测 HEAD `9f5442b09` 加七个源文件／文档路径的未提交差异；选择器／fixture 由独占文件子代理实施，父侧审查差异并复跑集成测试。`/enterprise-preview` 改为 `/scopes-preview`，同步 README、fixture 导出与 editor eval；移除两处 `confidential-cloud` 类型值，合成预览不代表实时托管后端。保留 personal／team／organization／project、fixture `storageKey={null}`；账户 affordance 已在 T003 清理，本任务复核 `app-shell.tsx`／`platform.ts` 无需再改，不为清单字面制造改动。
- 新增未知 scope 回归保留原始 id／kind／label／detail、workflow／stage ID 与用户值；读取不调用 `saveWorkProfile`，`sanitizeWorkflowAnalysis` 不改写这些值。未知 kind 用 `as unknown as WorkflowScope` 构造合成输入，不放宽生产类型，保持既有只读行为。子代理先红 **1 failed／33 passed**（随后纠正测试自身 stage 字段与只读控件假设），最终 **34 passed**；不把测试自身错误当产品回归。父侧将 catalog 导入改为已有包公开导出，`TZ=UTC bun x vitest run --config vitest.config.ts components/workflows/workflow-loading.test.tsx` **1 文件／34 passed**，退出 **0**（React act 警告如实保留）。
- 父侧（cwd `apps/screenpipe-app-tauri`）`TZ=UTC bun x vitest run --config vitest.config.ts components/workflows lib/workflows` → **56 文件 passed／1 skipped，478 tests passed／1 skipped**；随后 `bun run typecheck` 与 `(cd ../screenpipe-workflows-web && bun run typecheck)` 均退出 **0**，整个后台任务 `b100hamnw` 退出 **0**，日志 `/private/tmp/sdd140-t015-parent.log`。跳过项不计通过。
- 子代理在 workflows-web 自起 1431 dev server 后执行 `bun run test:editor` → **24 个 PASS**（23 项检查及末尾浏览器无异常／意外请求检查），退出 **0**；`/preview`、`/scopes-preview` 为 200，旧 `/enterprise-preview` 为 404，结束后关闭服务。两侧 `bun install --no-save` 刷新本地 workflows-ui 副本，锁文件无 diff；先前 stale 副本导致的 5 条类型错误刷新后消失。此 editor／路由证据由子代理执行，不称为父侧重复验收。
- 残留扫描同时覆盖 App 宿主、workflows-ui/src、workflows-web（排除安装／构建产物）：`confidential-cloud|createFixtureEnterprise|fixtureEnterprise|enterprise-preview` **0 命中**；`git diff --check` 通过。未改用户档案、scope 历史或第三方身份。
- 限制：web 静态 `bun run build` 未执行；既有 `workflow-run-progress.test.tsx:67` 在本地时区下期望 Sep 16、实际 Sep 17，UTC 重跑通过，未改该测试。E6 仅本切片的类型／editor／scope 回归通过，cached i18n、覆盖映射、原生编译和完整产品验收由 T017／T019／T020 负责。

## 实施时每次记录的必填项

1. 时间与执行人／环境；被测完整 SHA、相关未提交 diff／文件列表。
2. 实际执行命令、cwd、退出码；与计划不同须说明原因并同步 plan。
3. fixture 类型与范围：合成／隔离原生／真实服务，不混写；凭据只记引用，不写值。
4. 关键断言、日志或产物位置；禁止目的地的请求**尝试**数、非退役字段前后比较结果。
5. passed／failed／blocked／not-run 和受影响 FR／SC；失败原因、下一步及任务 ID。
6. 当前平台与未覆盖平台；mock 不证明真实 provider 注册／OS 行为／发布物可用。

## 未关闭边界

- T001–T006、T008、T010、T013–T015 已完成局部实现与回归（T015 随本次提交记录）；T007、T009、T011–T012、T016–T021 尚未完成。无完整产品验收、E2E、安装、网络抓包、真实 OAuth／Composio、24h 长跑或三平台发布证据。
- 现有 N3 57 项失败、137 的 FR-010／SC-005／代码回退未验收，保持原状态；本轮没有复跑或关闭。
- C01 过渡、C08、S09 与下载来源等依赖仍受既有定案约束；A／B 规划完成不是整体 Rebrand 完成，更不表示所有旧官方依赖已消失。
- 无身份／数据根／keychain／scheme／包名迁移；无用户数据修改。最终名称与发布归属不在本轮决定。
