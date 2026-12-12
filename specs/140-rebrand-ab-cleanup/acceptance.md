# Acceptance：Rebrand A＋B

## 当前状态（2026-12-13）

主体实现已交付，T020／T021 整体验收仍未完成。2026-12-12 本机签名构建、原子替换、冷启动及两次真实重启后的自动采集恢复已有记录；两次原 90 秒增长断言均失败，独立写入窗口通过不改写失败。安装器 locale 修复与验收分支已分别以 `--no-ff` 合入 `Master`：`b87113883`、`6a10b7ec9`；第二个合并包含验收分支的完整历史和证据归档。**安装器修复未用于完整安装**，历史收据仍 launching；合并不改判为通过。最新实机原件见下方同日安装与两批重启章节，上一批实机证据提交为 `28d6022b0`。同一合成档案 seed → workflow → verify 已通过；2026-12-13 又完成旧基线撤回读探针，结果显示原样新档案设置被旧代码拒绝，人工布尔变体可读但不构成支持的降级路径。详见下方相应小节；T020／T021 仍未完成。

当前状态与下一步分别见 [spec](spec.md#当前状态与收口边界2026-12-12) 与 [plan](plan.md#当前收口顺序2026-12-12)。本次只同步已有 SDD 的过期状态与收口顺序，不新增需求、放宽验收、修改任务勾选或原始证据，也不操作 App、合并、push 或发布。

## 状态与版本

以下为 2026-12-02 的历史快照；后续补证以上方当前状态及各批原始记录为准。

- 规划日期：2026-12-01；最近证据整合：2026-12-02。
- 工作分支：`feature/rebrand-ab-cleanup`；代码基线：`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`；T021 纯解析／源码撤回复核的被测 HEAD：`8ae2a4a5ed93f4c00f1ce72d9c1306dbb6ec9977`；T020 后续 App 构建／no-capture 运行的被测 HEAD：`e3b6ec5fe6fc3d1afc3659b695311a13d0a910d2`。
- 范围：实施进行中；规划已由 `a85d8e3fd0b58ee04d15f50836c4b1bc387e3fbe` 固定。用户后续明确要求先合并、构建、重装再验收，已以 `--no-ff` 合入 `Master`（`1c9c36d1386aac3170c740d7e84df5bcf7375521`）；官方签名构建通过，重装被采集健康预检阻塞，新版运行验收 not-run。T020／T021 仍未完成，合并不代表产品验收通过；未 push 或发布。后续设置档案测试的被测 HEAD 为 `458287c07c9370164375a494a336d9d18fc7a7fb` 加测试差异，详见 T021 补注。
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

## 产品检查矩阵（局部复验与完整验收分列）

| 证据 ID | FR／SC／故事 | 计划命令／场景入口 | 当前状态 | 实际环境、命令、退出码和产物 |
|---|---|---|---|---|
| E1 | FR-002–003、005、009–010；SC-001–002；US1 | plan E1、T003、T005–007／T021：无账户挂载、配置往返、坏 store 保护、两次重启、退休命令与本地认证 | 既有局部回归 passed；T020 no-capture 车道三次真实启动／两次正常重启、所选设置比较及 HTTP 认证 passed；完整档案验收未完成 | T007 前端 8 文件／157 passed、原生主批次 30 passed及临时 store 补充 2 passed；T023 Pi 14／14、非空 Agent 临时存储 1／1；T021 纯解析各 1／1，历史计数不相加。T020 后续在同一合成档案中验证三个不同 App PID、正常 exit 0、所选七类设置持久化、原合成历史可读及本地认证 403／403／403／200；不是 mock store 重建。首轮稀疏 user 夹具被补齐空字段而比较失败，记录保留；第二轮使用完整结构，不改产品。no-capture 不证明持续采集、完整升级／回退保真或故障矩阵；详见 T020。后续 T021 新增设置档案产品读写测试 1／1：三轮 MockRuntime 保存／重开、整份设置 JSON 与快照比较、未知协议坏配置不覆盖原文件及健康快照；不是 App 进程重启，不覆盖 workflow／Pipe／历史，详见 T021 补注 |
| E2 | FR-004；SC-003；US1 | plan E2、T004／T007／T019／T024：六类 Provider 错误、产品码、Rust 投影及 TS 消费者 | T004／T007 合成回归、T024 补漏、T019 现行复验 passed；历史 eval blocked／不适用 | T007 与 T024 计数见各节，不与 T019 相加。T019 quota 独立 36 passed，provider／terminal 用例纳入全量前端复验；历史 terminal 材料缺失、entitlement／企业策略已退出当前门禁，详见 E7／T019，不计历史行为验证通过。账户状态拒绝保留不可重试，第三方 401／403／429 与六类失败保留；合成格式不是向真实 Provider 请求，真实 Provider／OS 尚未运行 |
| E3 | FR-006–007、009–010；SC-004；US2 | plan E3、T008–009／T011–012：显式安装、认证、adoption、安全预览、receipt、旧开关／运营零请求 | T008–009／T011–012 受控局部回归 passed；真实 App 保留矩阵未完成 | 既有各节已记录下载／adoption、真实 router 认证、IPC key 时序、receipt 与旧更新开关零请求证据；T021 本次仅整理，不重跑、不合并重叠计数。无／错 key 为既有 403，正确 key 到达缺 source 的 400；不宣称规划 401 已满足。真实 App 的本地创建／编辑／运行与文件／URL／共享安装完整矩阵、全进程禁止目的地请求尝试审计仍缺；公网 TLS 与真实服务未验收 |
| E4 | FR-005；SC-001、004；US2 | plan E4、T010／T012：模板、本地模型提示、旧迁移锚点、防复活清理、无托管 fallback | T010／T012 局部回归 passed；真实 App／服务验证 not-run | 复用 T010 的托管配置拒绝、模板／默认项、ACP 与音频回归，以及 T012 的 builtin_migrations、扩展防复活清理和音频补验，不相加、不重跑。历史锚点及第三方语义有保留依据；单测拒绝与迁移保真不等于真实 App 无托管请求或用户 Provider 运行已验收 |
| E5 | FR-010–011；SC-001–002、004、006；跨故事 | plan E5、T020–021：原生启动／持续持久写入／查询／重启、故障负例、认证、热路径／单 writer、平台编译／入口 | T020 隔离原生 37 项及 no-capture 三次启动／两次正常重启 passed；授权持续采集、运行期 writer／资源采样 not-run；Windows／Linux blocked；T021 未完成 | 37 个唯一原生测试名通过，零收集的 authorized_start 不计通过；该退役孤立文件后续已删除，依据见 T020 原生批次后的清理复核说明；与后续 App 场景不相加。官方 E2E 构建 exit 0；自建沙箱编排中三个不同 PID 均就绪、采集意图／会话均 false、正常退出为 0，所选设置、原合成历史及 HTTP 认证通过。keychain 不可用由沙箱强制；Pi 安装因禁网失败，不构成 Pi 验收。早期 no-recording 冒烟实际进入 UI 采集，不能作为无采集证据，详见 T020。无持续采集、完整故障／跨接口认证矩阵或运行期单 writer／资源结论；任务保持未勾，未安装替换本机 App |
| E6 | FR-001、008–009；SC-002、005；US3 | plan E6、T015–017／T019／T024：语言、ACP、scope、typecheck、bindings、cached i18n、前端／editor、覆盖映射 | T019 本地确定性复验 passed；真实原生行为仍归 E5 | T019 两宿主 typecheck、全量前端、绑定、cached prepare、两类覆盖映射均 exit 0；Vitest 6484 passed／1 skipped，Bun 414 pass，绑定 1 passed，隔离 editor 23 场景及请求审计通过，计数不相加。首轮环境失败与复跑见 T019。ja frontend 0/5255、native 0/347，zh-CN 4988/5255、347/347，仍有英文回退；不代表翻译完整、原生 E2E 或三平台通过 |
| E7 | FR-004、009、011；SC-003、005–006 | plan E7、T019：逐例 eval 处置与本地确定性 grader | 逐例裁决完成；历史验证 blocked／不适用，不计 passed | terminal 缺历史对象／夹具；entitlement 与企业策略保留历史但不适用当前门禁；仅企业策略 --validate exit 0，不是行为验证。私有推理校准缺 grader blocked，真实 Pi 请求脚本未授权 not-run。合成 harness 自检 5 pass、现行 quota 独立 36 passed，完整来源／当前映射见 T019；均不冒充三例历史 --verify 通过 |
| E8 | FR-001、007、011；SC-005–006 | T001／T013–014／T018／T021／T024：影响清单、单版本 CI、残留分类、一致性和 diff | T018 分类、T023／T024 缺口处置 passed；T021 局部证据整合完成，整体验收未关闭 | T018 有界清单未解释项 0，两类活消费者缺口由 T024 修复，不延伸为全仓零产品残留。T023 只修测试侧，生产前缀和历史 fixture 未变。T021 在一次性工作树反向应用 247 个非本规格路径后与基线一致；6 个未交给产品读写的合成文件 hash 不变仅为源码操作未触碰证明，不是安全回退或升级保真。整体 FR／SC 待 T020–021；T019 历史验证边界见 E7。盘点器 exit 0 不等于零残留，不得触发发布 |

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
- 额外原生检查 `local_ai_` 收集 **33**，执行 **28 passed／5 failed**，退出 **101**，不计全组通过。独立 detached 基线 worktree（`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`，`/private/tmp/sdd140-baseline.dIR2gT`）经同一 `bun run test:tauri local_ai_ -- --nocapture` 实跑，同样 **28 passed／5 failed**，退出 **101**，日志 task `b30kt5m1f.output:1707–1761`；基线 worktree 已正常移除。五例为 `local_ai_t006_connection_fixture_uses_one_snapshot`、`local_ai_t006_connection_failure_never_uses_legacy_fields`、`local_ai_t007_running_snapshot_readmission_rejects_stale_and_cloud`、`local_ai_provider_admission_is_scope_independent`（均空数组索引），以及 `local_ai_t006_endpoint_defaults_and_origins_match_dispatch`（`unwrap_err()` 收到 `Ok(())`）。前四项测试 helper 读 `input.agents`，历史 fixture 实际是 `input.presets`；最后一项 forbidden origins 与历史网关断言不一致。**五项均为基线既有失败，本 Task 不修改历史 fixture 或放宽校验，T018 分类跟踪，不计 passed。** 后续状态：该测试缺口已由 T023 修复，见 T023 的先红后绿记录；不追溯改写本 Task 的失败结果。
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

### T009：显式来源安装、认证与调用方原子切换（2026-12-02 05:28–06:06，macOS arm64）

- 被测 HEAD `ca13409260781da1664e2c89b783b9dd881e42c1` 加本 Task 未提交 diff；最终文件清单以本 Task 提交相对父提交的 `git diff-tree --no-commit-id --name-only -r` 为准。官方目录／详情／发布／下架／审核／状态／更新检查／自动更新代理、安装计数、官方 base 和 `/pipes/store` 整前缀认证豁免同批删除；保留 `POST /pipes/store/install` 的显式 source 协议并同步 CLI、deep link、安装对话框、设置列表及全部首启直接调用方。T008 的内部下载／adoption 本次正式接线，不增加兼容 flag、目录服务或空成功接口。
- 旧目录／运营路径返回 404；裸 `/pipes/store` 显式占位为未找到，防止被本地 `/:id` 读取路径捕获。CLI `pipe publish/search/info/status` 均为未知子命令；顶层 `install` 缺 manifest URL 返回非零用法错误，manifest 旧 slug 字符串或缺／空 source 的条目在创建任务目录前拒绝，显式对象复用同一安全下载实现。顶层本地 `status`／`search`、普通 URL／文件导入、bundled 和本地新建／启停／编辑／调度／connections／历史未随 Store 删除。
- 风险／权限组件先提取到 `components/pipe-install-risk.tsx`，再删除 Store 页面和发布专属代码／测试；`permissions.allow` 数组不再误报为无限制访问。共享安装仅从用户显式 source 预览原始字节并计算摘要，确认后提交 `{ source, slug, version?, expected_sha256 }`，摘要变化失败且不发成功 receipt。裸 `registry:slug` 零网络并要求补 URL。普通 URL／文件保留原导入路径和预览失败仍可安装的行为。深链只传用户给出的来源／版本，不做官方发现；成功与取消 receipt、connections handoff 保留。
- 首启不再隐式安装 `digital-clone`／`daily-email-summary`，已有任务复用、缺失时 defer／提示显式导入或创建，不卸载用户内容；`speaker-reconciliation`／`skill-learning` bundled 保留。NotificationBell 从退役 Store 迁到本地任务工具栏，补挂载回归；删除唯一监听者退役后残留的 `switch-pipes-tab` 事件及 100ms timer，不移除本地任务导航。旧 Store UI 的自动 Agent 绑定不再执行，adoption 保留原 frontmatter 并补来源记录，不静默选择新 Agent。
- 本地 key 等待有 15 秒总预算，含永不返回的 IPC；超时后迟到结果不再写配置。认证开启且 key 缺失时 `ensureApiReady` 和 `localFetch` 均失败关闭，零 HTTP 写入，之后可重试；认证关闭／浏览器 mock 的既有语义保留。不使用产品 token，不改 `/health` 等无关豁免、CORS 或全局认证拒绝状态。
- 后端（cwd 仓库根，PATH 同 T001）：`cargo check -q -p screenpipe-engine` 退出 **0**。以下每组先 `-- --list` 确认非零完整名，再用同过滤器 `-- --nocapture`，全退出 **0**：`cargo test -q -p screenpipe-engine routes::pipe_store` **3 collected／3 passed**；`api_auth_exemptions_stay_narrow` **1／1**；`explicit_install_` **11／11**（含认证原语）；`cli::install::tests` **5／5**；`cli::tests` **57／57**；`cargo test -q -p screenpipe-core store_install_` **6／6**。日志 `/private/tmp/sdd140-t009-backend.log`，末尾 `T009_BACKEND_EXIT=0`；其他 target 零匹配不计通过。E3 补验 `cargo test -q -p screenpipe-core install_pipe_rejects_unportable_derived_identifiers_before_io` **1／1**、同 crate `explicit_install_` **2／2**，均先收集再执行、退出 **0**，日志 `/private/tmp/sdd140-t009-e3-supplement.log`。这两组覆盖普通安装名称安全和既有显式迁移／tombstone 保留，不把迁移内部替换误删。
- 真实 server router 集成 target `pipe_store_auth_test`（cwd 仓库根，`cargo test -q -p screenpipe-engine --test pipe_store_auth_test` 的收集／执行）：**1 collected／1 passed**，退出 **0**；日志 `/private/tmp/sdd140-t009-router-auth-final.log`，末尾 `T009_ROUTER_AUTH_EXIT 0`。装配实际 `SCServer::try_create_router()`、临时 DB、disabled audio 与临时 PipeManager：POST 无 key／错误 key → **403**，正确本地 key → **400 explicit_source_required**；带正确 key 的旧 GET `/pipes/store` → **404**，无 key 的 `/health` → **200**，任务目录未创建。首轮因测试误写 SCServer 私有字段而编译 E0616、收集 0，不计通过；改用既有 `with_pipe_manager` builder 后才通过，没有扩大产品 API。
- **认证状态码偏差**：冻结规划表写 401，实际既有中间件返回 403。T009 不为局部安装调整全局认证状态；合同已加偏差注记，T021 复核。无凭据拒绝／零下载／零写入满足安全目标，但不宣称原规划的 401 已满足。
- 前端（cwd `apps/screenpipe-app-tauri`）：`TZ=UTC bun x vitest run --config vitest.config.ts components/settings components/onboarding components/first-run lib/live-views lib/__tests__` **146 文件／1552 tests passed**，随后 `bun run typecheck` 退出 **0**；后台任务 `byea35029` 整体退出 **0**，日志 `/private/tmp/sdd140-t009-frontend-wide.log`。此批在下述最终 receipt 修复前执行，不冒充最终代码的宽范围重跑。新建风险／设置测试命中 Vitest include、用 Vitest API，无 `bun:test`，逐文件真实执行见下。
- 单文件命令均为 `bun x vitest run --config vitest.config.ts <文件>`，日志 `/private/tmp/sdd140-t009-frontend-targeted.log`：`components/pipe-install-risk.test.tsx` **10**、`components/pipe-install-dialog.test.tsx` **9**、`components/deeplink-handler.test.tsx` **3**、`lib/pipe-install-receipt.test.ts` **2**、`lib/__tests__/api.test.ts` **23**、`lib/__tests__/onboarding-setup-request.test.ts` **9**、`components/settings/__tests__/pipes-section-notification-bell.test.tsx` **1**、`components/settings/__tests__/pipes-section-retirement.test.ts` **3**，全部退出 **0**，末尾 `T009_TARGETED_EXIT=0`。与宽范围重叠，不相加宣称独立总覆盖；本地新建 `pipe-create-dialog.test.tsx` **13 passed** 已在宽范围实际收集。
- 红→绿证据：认证豁免断言先 **0 passed／1 failed**，删除旧豁免后转绿；旧路由先 **2 passed／1 failed**（裸 Store 被通用 id 读取返回 200），显式未找到路由后 **3 passed**。API 时序先 **21 passed／2 failed**，含 key 永不到／IPC 卡住仍发送请求的缺口，修复后 api＋setup-request **32 passed**。日志分别为 `/private/tmp/sdd140-t009-auth-red.log`、`sdd140-t009-routes.log`、`sdd140-t009-api-red.log`；后续最终绿证据以上列日志为准。风险模块不存在时导入失败是提取先行的红测，不冒充用户侧回归。
- 提交前追加 receipt 边界修复：原调用仅看 JSON 的 error 字段，HTTP 失败但 body 类似成功、或 200 空对象也可误发成功事件。两条导入路径共用 `finishInstall`，现要求 HTTP 成功、`success === true` 与非空名称后才发 receipt。新增四个 case；共享两项在实现前证明会发错误成功事件，普通 URL 两项首轮错误等待共享 UI 的 `Requested access`，改为其实际 `Pipe.md preview` 后最终也覆盖拒绝路径；不把测试自身 UI 假设错误冒充产品证据。实现前整文件 **9 passed／4 failed**（日志 `/private/tmp/sdd140-t009-receipt-red.log`），最终单文件 **13 passed**（`sdd140-t009-receipt-single.log`）；再执行 `bun x vitest run --config vitest.config.ts components/pipe-install-dialog.test.tsx components/pipe-install-risk.test.tsx components/deeplink-handler.test.tsx lib/pipe-install-receipt.test.ts lib/__tests__/onboarding-setup-request.test.ts` **5 文件／37 passed**，随后 `bun run typecheck` 退出 **0**，`T009_RECEIPT_FINAL_EXIT=0`（`sdd140-t009-receipt-final.log`）。仅补三行源码 header 的 setup-request 测试也在本批重新通过。
- 文档同步 `docs/features/pipes.md` 与索引，移除已删 Store 页面及自动 Agent 绑定的过时说明；`docs/PIPE_EXECUTION_SPEC.md` 有界 no-op 复核：`store.bin` 为模型配置，F5 指通用 `install_pipe()` 历史边界，不是新增显式共享安装，因此不把本次下载保护外推到普通导入、不改写无关历史问题。`registry_*` 仅作为 setup-request 的安全错误白名单／输入 fixture 保留，不产生目录请求，不以词命中恢复官方链。
- 边界与状态：E3 的 T008／T009 局部切片 passed，T011／T012 运营和旧字段验收仍待执行。T008 的 `no_proxy()` 取舍不变；webview 预览受 CORS 限制，不等于生产安全下载或公网 TLS 已验收。未启动／安装真实 App，未做 OS 授权持续录制、两次重启、真实 Provider／OAuth／Composio、全进程抓包、Linux／Windows 或发布。未访问真实录制、Provider 密钥或 keychain；5 项 `local_ai_` 基线失败本 Task 未复跑／未关闭，仍归 T018。

### T011：运营入口退出，保留诊断与社区支持（2026-12-02 06:07–06:40，macOS arm64）

- 被测 HEAD `e930d728f2f6e3adc98cb23139edb39893ae20de` 加本 Task 未提交 diff；最终路径以本 Task 提交相对父提交的 `git diff-tree --no-commit-id --name-only -r` 为准。前端由独占文件子代理实施、运行测试，整合者审查最终 diff／日志；后端、现行 CLI 说明、索引与验收由整合者处理。只使用测试 fixture、源码和受控 spy，不访问真实用户录制、Provider 凭据或 keychain，不上传反馈、不运行发布。
- CLI 删除 `survey` 模块、命令变体、dispatch、帮助和打开官方 URL 的实现；原解析测试替换为 `cli::tests::survey_command_is_unknown`，同时断言未知子命令与 long help 无该入口。整个 `cli_reminder` 只承担桌面 App／MCP／问卷推广，连同启动调用、模块注册和周期 timer 删除，不留空转壳；另删除裸 CLI 启动时打印的官方 App 导流。保留 `doctor`、纯本地 `diagnose`、`setup`、本地 `auth` 与普通录制参数。`cli/agent.rs` 的 `SCREENPIPE_NO_REMINDERS` 仍用于一次性本地 AI 工具接入询问，非退役周期提醒，不误删。
- 前端删除更新日志对话框与 hook，移除 Providers、overlay、deep link 接线；`screenpipe://changelog` 不再打开界面或发请求。Help 保留 `section-help`／`help-discord-link` 和文档、GitHub、Discord，改用既有窗口路由进入 `agents`／`audio`／`storage` 诊断设置；删除预约、问卷、教程推广、ideas、changelog 卡片，以及 overlay 预约和启动失败页的两处固定 cal.com Help 按钮。启动错误文本、Logs、重试、跳过录制、权限与文档排障入口保留。home 与 `WorkflowsHelpDialog` 继续真实渲染 Help，不需要改它们的生产接线。
- 隐私说明不作“绝不出网”的承诺：仅打开设置不上传反馈，用户实际运行 Provider／转写测试可能联系配置的服务。`message-content.tsx` 的 `calcom`／`cal.com` 仅为用户第三方连接绘制图标、无打开行为，保留；`feedback`→`help` 旧 section 别名、工作流学习反馈、用户 PostHog／Sentry、手动更新及 C01／C08／S09 均未改。
- 后端红测：`/private/tmp/sdd140-t011-cli-red.log` 中 `survey_command_is_unknown` 与 `retired_operational_reminders_are_not_started` 各 **1 collected／0 passed／1 failed**，Cargo 各退出 **101**；包装脚本确认预期失败后退出 0，不当作产品通过。追加启动导流守卫的 `/private/tmp/sdd140-t011-startup-promotion-red.log` 为 **1 collected／0 passed／1 failed**、`RED_EXIT 101`，失败断言是入口仍含 `https://screenpi.pe/onboarding`。删真实实现后才跑最终绿测，没有通过放宽断言迎合旧入口。
- 后端最终命令（cwd 本 worktree 根，Rust 1.98 PATH 同 T001）：`cargo test -q -p screenpipe-engine --lib cli::tests -- --list` **58 collected**，确认含两条新目标完整名；同命令改为 `-- --nocapture` **58 passed／0 failed**；`cargo check -q -p screenpipe-engine --bins` 退出 **0**。日志 `/private/tmp/sdd140-t011-backend-post-review.log`，末尾 `T011_POST_REVIEW_EXIT=0`，覆盖最终启动导流断言。先前全 target 的两个单过滤器各 **1／1**、`cli::tests` **58／58** 与 bins check 也通过，见 `sdd140-t011-backend-final.log`；与最终批重叠、不相加，其他 target 的零匹配不计通过。
- 前端红→绿由子代理执行：Providers **1 failed／1 passed**→**2 passed**；account-entry **1／2**→**3 passed**；deep link **1／4**→**5 passed**；feedback **2／4**→最终含隐私文案 **7 passed**；Help dialog **1 failed**→**1 passed**；engine-startup 使用 HEAD 原源码进行受控红测 **1 failed／19 passed**（仍能看到 Help 预约按钮），恢复本 Task 源码且核对字节后 **20 passed**。红测均退出 **1**，最终单文件均退出 **0**；非产品错误或空收集不计绿。六条单文件命令均为 `bun x vitest run --config vitest.config.ts <路径>`，路径及计数依次为 `app/providers.test.tsx` **2**、`components/__tests__/account-entry-retirement.test.tsx` **3**、`components/deeplink-handler.test.tsx` **5**、`components/settings/feedback-section.test.tsx` **7**、`components/workflows/workflows-help-dialog.test.tsx` **1**、`components/onboarding/engine-startup.test.tsx` **20**。
- 前端最终组合（cwd `apps/screenpipe-app-tauri`）：`bun x vitest run --config vitest.config.ts app/providers.test.tsx components/__tests__/account-entry-retirement.test.tsx components/deeplink-handler.test.tsx components/settings/feedback-section.test.tsx components/workflows/workflows-help-dialog.test.tsx components/onboarding/engine-startup.test.tsx lib/workflows/navigation.test.ts` **7 文件／64 tests passed**、退出 **0**；`bun run typecheck` 退出 **0**。命令／cwd／单文件计数／限制记 `/private/tmp/sdd140-t011-frontend-final.log`，原始组合与类型日志为 `sdd140-t011-combined.log`、`sdd140-t011-typecheck.log`。整合者读取确认，未冒充自行重复运行；单文件与组合覆盖重叠，不相加。
- 零尝试证据限于受控测试边界：Help 挂载／点击诊断、工作流 Help 打开关闭时 `fetch` 与外部 `open` **0 次**；旧 changelog 深链 `localFetch`／设置窗口／emit／toast **0 次**；保留社区链接仅在用户点击时打开所断言的 URL。源文件负向断言防止重新挂回 provider、overlay 预约、changelog hook；CLI 无可达 survey handler、无周期提醒模块或启动 timer。此处不是全进程网络抓包，未外推成所有后台流量均为零；mount／focus／时钟与旧开关组合留 T012。
- E8 静态门禁（cwd 本 worktree 根）：`bun test ./.github/scripts/release-workflows.test.ts` **15 passed／0 failed／117 expect**、退出 **0**；`bash -n .github/scripts/upload-release-artifacts.sh` 与 `git diff --check` 均退出 **0**，日志 `/private/tmp/sdd140-t011-e8-static.log`、`T011_E8_STATIC_EXIT=0`。没有触发上传、签名或发布。白名单暂存前的源码头检查发现两份测试缺第三行 header，补齐后以 `bun x vitest run --config vitest.config.ts app/providers.test.tsx components/workflows/workflows-help-dialog.test.tsx` 复跑 **2 文件／3 passed**、退出 **0**，日志 `/private/tmp/sdd140-t011-header-final.log`；该批只补注释，与上述测试重叠。
- 文档同步项目与随包两个独立 CLI skill、功能索引及 research 的历史测试名→现行测试映射。随包旧 `diagnose --dry-run` 与当前命令不符：当前实现只写本地 bundle、无上传和该参数，文档已纠正并说明 npm fallback 是上游发行包而非本 checkout。`docs/health-diagnostics.md` 与引擎 README 无本次行为变化，历史审计及 mintlify 迁移资料不改写。
- 结论与边界：FR-007／009–010、SC-004–006 的 T011 局部切片 passed；整体 E3／E8 仍需 T012／T018／T021。真实 Tauri 窗口跳转仅 mock 验证，overlay 仅源码断言；未跑全量 E2E、真实 Provider／OS 录制、两次重启、全进程抓包、Linux／Windows。既有 `help-discord-link.spec.ts` 的 `attach-recent-recording` 陈旧断言未在本 Task 改写，留 T017 分类；5 项 `local_ai_` 基线失败仍归 T018。

### T012：旧自动更新字段退出，保留手动更新与本地任务（2026-12-02 06:40–07:35，macOS arm64）

- 被测 HEAD `81a566acee6588e1db5fa5c487f6c239230f7553` 加本 Task 未提交 diff；最终文件集合以本 Task 提交相对父提交的 `git diff-tree --no-commit-id --name-only -r` 为准。整合者读取最终源码、差异及下列固定日志。只用合成设置、临时目录、受控 HTTP 源和 spy，不访问真实录制、Provider 凭据或 keychain。
- 停止 `autoUpdate`／`autoUpdatePipes` 的消费和新默认值写入：从 Rust 设置类型及其默认值、前端默认值、生成 TS 类型和 General 两张开关卡退出；历史键经 Rust `#[serde(flatten)] extra` 与前端对象保存原样往返，包含 true／false、null 和畸形对象，不重置第三方配置或旧任务。未知字段不再作为自动更新指令执行。
- `start_update_check` 原已不启动周期轮询，本 Task 不声称删除了原本不存在的 Pipe 后台周期。清除悬挂的 interval 字段／参数／导入、自动重启分支，以及启动后延迟推送 changelog 的 `check_whats_new`／`save_pre_update_version`。仅服务自动重启的会议静默窗随死调用退出，不把用户点击手动重启改成新的等待策略。保留手动检查、指定版本回退、下载和用户确认重启，以及设置 FIFO drain、初始化屏障、安全停止服务、单次重启保护、签名／架构／版本校验和失败冷却。`permissions.rs` 只移除已失效常量引用的注释，麦克风启动等待上限仍为 300 秒，没有行为变化。
- 原生红→绿：新增的三条 `retired_auto_update` 设置断言先在 `/private/tmp/sdd140-t012-store.log` 中 **0 passed／3 failed**，退出 **101**，指出默认值仍新写、旧键未作为 extra 往返；删除真实字段消费后才转绿。最终所有原生入口均在 `apps/screenpipe-app-tauri` 执行，Rust 1.98 PATH 同 T001，先 `bun run test:tauri <过滤器> -- --list` 核对非零完整名，再以 `-- --nocapture` 执行；`updates::tests` **43 collected／43 passed**（含 `retired_update_automation_has_no_runtime_consumers_or_timers` 与手动重启安全断言）、`retired_auto_update` **3／3**、`missing_auto_update` **1／1**、`explicit_auto_update` **2／2**、`valid_settings_without_agents` **1／1**、`restart_persistence_flushes_latest_shared_store_value` **1／1**、`local_ai_provider_strings_survive_sanitize_and_typed_save` **1／1**、`local_ai_missing_and_null_provider_stay_absent_after_typed_save` **1／1**、`local_ai_connection_fixture_survives_typed_plugin_save` **1／1**。全部退出 **0**；日志 `/private/tmp/sdd140-t012-native-final.log`，`T012_NATIVE_FINAL_EXIT=0`。这些窄过滤器不包含已知基线失败的五项 `local_ai_`，不表示它们已关闭。
- 绑定使用官方入口生成，未手改：先确认 `export_typescript_bindings` 与 `tauri_bindings_are_current` 各 **1 collected**，再运行 `bun run bindings:generate`／`bun run bindings:check`，各 **1 passed**、退出 **0**；日志同上。`lib/utils/tauri.ts` 删除两个退休字段并同步更新命令 doc，随 Rust 一起提交。
- 前端逐文件均用 `bun x vitest run --config vitest.config.ts <路径>`（cwd App）：`components/settings/__tests__/general-settings-auto-update-retirement.test.tsx` **5 passed**、`components/settings/__tests__/pipes-section-notification-bell.test.tsx` **5 passed**、`components/settings/__tests__/pipes-section-retirement.test.ts` **3 passed**、`lib/hooks/__tests__/default-settings-local-controls.test.ts` **1 passed**，各退出 **0**，见 `/private/tmp/sdd140-t012-frontend-final.log`。同批 `lib/hooks/__tests__/settings-account-retirement.test.tsx` 首轮 **1 failed／10 passed**、退出 **1**：坏 store 用例在 fake-timer 用例后 5 秒超时；单独以 `-t '反序列化失败'` 执行退出 **0**（`sdd140-t012-settings-isolation.log`）。修正测试清理顺序为 restore mocks 后切回真实时钟，避免 timer spy 把假时钟恢复回去；未修改产品保存逻辑、未放宽超时。恢复批逐文件得到 settings-account-retirement **11 passed**、`components/update-banner.test.tsx` **10 passed**、`components/settings/__tests__/general-settings-update.test.tsx` **3 passed**，均退出 **0**，见 `/private/tmp/sdd140-t012-frontend-recovery.log`，`T012_FRONTEND_RECOVERY_EXIT=0`。前后批重叠，不相加掩盖首轮失败。最终 `bun run typecheck` 退出 **0**，日志 `/private/tmp/sdd140-t012-typecheck.log`。
- 零尝试证据限受控边界：旧开关四种组合及 `digital-clone`／`daily-email-summary` 旧任务在挂载、focus、24 小时假时钟推进和设置保存／重载后，`fetch` **0 次**、设置 provider 的 `setInterval`／`setTimeout` spy **0 次**、`vi.getTimerCount() === 0`；非退役字段、任务 enabled／schedule／connections 及旧键值前后相同。General 不显示退休开关，Check now 仍调用手动命令；任务组件不尝试 `/pipes/store/`、check-updates 或 auto-update，且本地启停、Run now、历史、Stop 断言保留。运行时源码守卫同时确认无旧消费、延迟推广和轮询注册，并检查手动入口与重启安全调用仍在。这是“受控测试中零官方请求尝试／零相关 timer 注册”，不是全进程抓包，也不是只等一个虚构周期后推断没有 timer。
- E3／E4 保留边界复验（cwd worktree 根，Rust PATH 同上）：每项先 `cargo test -q -p <crate> <过滤器> -- --list`，非零收集后再改为 `-- --nocapture`，全部退出 **0**。`screenpipe-engine`：`routes::explicit_install` **10／10**、`explicit_install_auth_requires_ready_local_key` **1／1**、`routes::pipe_store` **3／3**、`api_auth_exemptions_stay_narrow` **1／1**；`screenpipe-core`：`install_pipe_rejects_unportable_derived_identifiers_before_io` **1／1**、`explicit_install_` **2／2**、`store_install_` **6／6**、`pipes::builtin_migrations` **30／30**、`retired_enclave_extension_cleanup_preserves_other_extensions` **1／1**；`screenpipe-audio`：`core::engine` **10／10**。日志 `/private/tmp/sdd140-t012-e3-e4.log`，`T012_E3_E4_EXIT=0`；其他 target 零匹配不计通过，与 T008／T009 计数重叠、不相加。覆盖显式来源安全下载／认证、冲突不覆盖、adoption 与 tombstone、内置任务兼容、旧托管值拒绝或提示及音频引擎读回，不等于真实任务或真实模型执行验收。
- 同步 `docs/features/updates.md` 与功能索引；过时自动更新注释按实际手动语义修改。`git diff --check` 此前报告测试文件 EOF 空行，清理后退出 **0**。结论为 FR-003、005–007、009–011／SC-002、004、006 的 T012 局部实现与受控回归 passed，整体产品验收仍待后续任务。
- 未覆盖：真实 Tauri 窗口、官方 feed TLS 下载和签名安装、OS 授权持续录制、两次真实重启、真实 Provider／OAuth／Composio、全进程网络观测、24 小时真实长跑及 Windows／Linux 均未在本 Task 执行。`e2e/specs/updater-banner.spec.ts` 仍驱动退休开关、`e2e/local-ai-restart.e2e.ts` 仍带旧键，留 T017 处置，不冒充 E2E 已通过；五项 `local_ai_` 基线失败仍由 T018 承接。T009 的认证 401 规划值／403 既有行为偏差仍留 T021 复核，未在本 Task 改全局状态码。

### T016：ACP 灰度死数据与版本注释收尾（2026-12-02 07:35–08:22，macOS arm64）

- 被测 HEAD `7c8bab81ff6a7193e8aa24379760e343de7124a4` 加本 Task 未提交 diff；最终路径以本 Task 提交相对父提交的 `git diff-tree --no-commit-id --name-only -r` 为准。删除 ACP catalog 两个 `flag`、custom 灰度值、类型／映射／flag 集合及失效过滤函数；三个 picker 调用点同步无参共享入口。保留 `useAcpRolloutEnabled`、各使用面的过滤规则和调用方明确关闭 ACP 的能力，不把恒开判断内联散落。移除选择器与 composer 中的 `showLoginCta` 死参数链，保留用户第三方 ChatGPT 登录。
- 原实现先排除 `disabled` 再处理 flag，当前 id 从未绕过目录禁用；本次不扩大选择范围。JSON 深比较确认最终 catalog 恰等于原 catalog 各项只去掉 `flag`，opencode／kimi 的 `disabled`、launch／login／installer／installUrl／httpMcp 与其他字段全部不变。完整目录继续解析已有配置名称和图标；第三方账户、安装器和平台限制保留，未运行真实适配器安装或 OAuth。
- `deep_link.rs` 只删除全仓无消费者的 `AUTH_CALLBACK_VERSION`，scheme 与窗口路由不改；旧 scheme 拒绝负例保留。`recording/recovery_log.rs` 刻意 no-op：旧 enterprise 字符串用于本地有界恢复日志的连续失败去重，不是出网遥测，未改日志协议。store／设置／recording 仅改误导的版本和灰度注释，不改真实默认、权限、PII 或写入保护；`uiLocale=system`、已有语言优先、本地 loader、`off|cached|generate` 不变。research 追加实施映射，不改写 T001 的历史侦察结论。
- 红→绿（cwd `apps/screenpipe-app-tauri`）：`bun x vitest run --config vitest.config.ts lib/acp-rollout.test.ts components/__tests__/account-entry-retirement.test.tsx` 首轮 **2 failed／11 passed**、退出 **1**，两条新断言分别抓到 catalog 的 `flag` 与源码的 `showLoginCta`；日志 `/private/tmp/sdd140-t016-red.log`。删除真实死链后同命令 **2 文件／13 passed**、退出 **0**，日志 `sdd140-t016-green.log`。预期红测包装脚本退出 0 仅确认断言能失败，不计产品通过。
- 前端最终组合（cwd App）：`bun x vitest run --config vitest.config.ts lib/acp-rollout.test.ts components/__tests__/account-entry-retirement.test.tsx lib/utils/agent-appearance.test.ts components/settings/agents.test.tsx components/rewind/agents-selector.test.tsx components/settings/acp-cloud-routing.test.tsx components/settings/__tests__/live-view-ai-composer.test.tsx components/meeting-notes/meeting-summary-agents.test.ts lib/hooks/__tests__/use-settings-defaults.test.ts lib/i18n/runtime.test.tsx lib/i18n/provider.test.tsx components/settings/__tests__/agents-configure-models-cta.test.tsx components/settings/__tests__/agents-connection-binding.test.tsx components/settings/__tests__/agents-delete-last.test.tsx components/settings/__tests__/agents-identity.test.tsx components/settings/__tests__/agents-legacy-cloud.test.tsx` **16 文件／140 passed**、退出 **0**；随后 `bun run typecheck` 退出 **0**。固定日志 `/private/tmp/sdd140-t016-frontend.log`，`T016_FRONTEND_TEST_EXIT 0`／`T016_FRONTEND_EXIT 0`；该组合运行中各文件的实际用例数按命令路径顺序为 **9／4／18／19／39／5／6／11／4／2／3／3／4／2／8／3**，合计 140；不是 16 次独立单文件执行。有 React act 警告，没有测试失败。现有 mock 均已无参，不为猜测的签名问题制造改动。最后仅收敛测试注释后单文件 `bun x vitest run --config vitest.config.ts lib/acp-rollout.test.ts` **9 passed**、退出 **0**，见 `sdd140-t016-comment-final.log`；与上述 13／140 重叠，不相加。
- 原生验证（cwd App，Rust 1.98 PATH 同 T001）：每个过滤器先 `bun run test:tauri <过滤器> -- --list` 收集非零完整名，再以 `-- --nocapture` 实跑。`deep_link::tests` **5 collected／5 passed**；`retired_telemetry_and_plan_keys_still_load_from_an_old_store`、`structured_context_is_automatic_before_frontend_startup`、`persisted_agent_ids_are_not_renamed_by_defaults_or_backfill`、`valid_settings_without_agents_restore_one_default_and_preserve_other_fields`、`default_agent_is_unconfigured_local_ai_without_cloud_endpoint` 各 **1／1**，全部退出 **0**。覆盖深链交接、旧键读回、默认上下文及旧 Agent ID／未配置默认项保留，不冒充真实 App 重启。
- Rust 目录／默认验证（cwd worktree 根，PATH 同上）：先收集再执行，命令为 `cargo test -q -p screenpipe-core --features acp <过滤器> -- --list`／`-- --nocapture`，过滤器 `agents_resolve_from_the_catalog`、`http_mcp_fallback_covers_the_stdio_hostile_agents`、`automatic_installer_only_trusts_the_exact_cursor_endpoint` 各 **1／1**；`cargo test -q -p screenpipe-config <过滤器> -- --list`／`-- --nocapture` 的 `pii_defaults_are_local_and_preserve_explicit_choices`、`input_capture_defaults_are_disabled_and_preserve_explicit_choices`、`unknown_fields_ignored` 各 **1／1**。全部退出 **0**；与上段同见 `/private/tmp/sdd140-t016-native.log`，末尾 `T016_NATIVE_EXIT=0`。其他 target 的零匹配不计通过。
- 仓库扫描（`apps`／`crates`）排除明确的负向断言后，`ACP_ADAPTER_FLAGS|activeFlags|acp_agent_(cursor|github_copilot|custom)`、`showLoginCta`、`AUTH_CALLBACK_VERSION` 均无命中（rg 退出 **1** 表示无匹配，非执行失败）；较宽 `acp_agent_` 命中的实际安装命令、设置进度事件与测试名属于保留能力，未误删。`src-tauri/gen/schemas/` 和生成绑定 `lib/utils/tauri.ts` 无 diff；未变命令签名，不额外生成绑定。`git diff --check` 退出 **0**。
- 文档同步 Agent 现行规则与功能索引。FR-001、008–010／SC-005–006 的 T016 局部实现和受控回归 passed；E6 资源准备与覆盖映射仍由 T017 负责，E8 全残留分类由 T018 承接。未运行真实 App／第三方安装登录／真实 Provider／OS 授权录制／两次真实重启／跨平台或发布，不访问真实录制、Provider 密钥或 keychain；五项 `local_ai_` 基线失败、137／N3 历史边界及 T009 401／403 偏差均未因此关闭。

### T007：无账户入口、配置持久化与错误处理复验（2026-12-02 08:30–08:40，macOS arm64）

- 被测 HEAD `a8712b2096e954ce678c67de67eb8dbb324658ce`；本 Task 仅记录复验证据，**没有产品或测试代码 diff**。实施 worktree 为 `feature/rebrand-ab-cleanup`；App 命令 cwd 为 `apps/screenpipe-app-tauri`，Cargo 命令 cwd 为 worktree 根，原生 PATH 使用 Rust 1.98。以下执行均退出 **0**，每个 Cargo／Tauri 过滤器都先用 `-- --list` 核对非零完整名，再以 `-- --nocapture` 执行；其他 target 的零匹配不计通过。
- 前端完整命令：`bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-account-retirement.test.tsx components/__tests__/account-entry-retirement.test.tsx lib/workflows/assistant.test.ts lib/chat/__tests__/quota-errors.test.ts lib/chat/__tests__/provider-errors.test.ts components/deeplink-handler.test.tsx app/providers.test.tsx components/settings/__tests__/settings-navigation.test.tsx`，**8 文件／157 passed**；按命令路径顺序分别 **11／4／14／36／79／5／2／6**，是同一次组合中的计数，不是八次单文件执行。随后 `bun run typecheck` 退出 **0**；固定日志 `/private/tmp/sdd140-t007-frontend.log`，末尾 `T007_FRONTEND_EXIT=0`。覆盖无需产品账户挂载、旧 user／token 惰性往返、第三方引用和任务／未知字段保留、坏 store 禁止覆盖、workflow 手动动作与 scope、退休 deep link 无 fetch／Pi 重启、六类错误。测试中的产品凭据接口和相关请求尝试为 0，不外推为全进程网络抓包。
- 根 workspace 命令为 `cargo test -q -p screenpipe-engine <过滤器> -- --list`／`-- --nocapture`，`retired_product_login_commands_are_unreachable` **1 collected／1 passed**（login／whoami／logout 均 InvalidSubcommand）、`survey_command_is_unknown` **1／1**、`auth_key::local_api_auth_tests` **3／3**；`cargo test -q -p screenpipe-core agent_fallback -- --list`／`-- --nocapture` **18／18**。App 命令为 `bun run test:tauri <过滤器> -- --list`／`-- --nocapture`，以下各 **1／1**：`restart_persistence_flushes_latest_shared_store_value`、`local_ai_provider_strings_survive_sanitize_and_typed_save`、`local_ai_missing_and_null_provider_stay_absent_after_typed_save`、`local_ai_connection_fixture_survives_typed_plugin_save`、`account_retirement_preserves_local_api_auth`、`provider_error_retirement_preserves_provider_failures`、`processing_requires_the_local_api_credential`。主批次合计 **30 passed**，日志 `/private/tmp/sdd140-t007-native.log`，末尾 `T007_NATIVE_EXIT=0`。
- 补充 App 同一官方命令入口：`credential_connection_and_binding_survive_store_reopen_from_disk` 与 `failed_settings_save_rolls_back_memory_and_preserves_credential_on_disk` 各 **1 collected／1 passed**，日志 `/private/tmp/sdd140-t007-store-supplement.log`，末尾 `T007_STORE_SUPPLEMENT_EXIT=0`。前者使用非空合成 Agent／Connection／凭据，在临时明文 store 上连续两轮销毁和重建 mock app／store registry、读盘并核对绑定和凭据，第二轮不再迁移；后者用真实临时只读文件触发 `persist_settings_with_rollback` 的保存失败，核对内存回滚及磁盘原字节不变，恢复可写后再成功保存。两者没有访问真实 keychain；明文 store 在加密标识检查后直接返回，不调用密钥读取。
- 证据限制：`restart_persistence_flushes_latest_shared_store_value` 实际调用 `save_store_to_disk`，不是 `persist_store_before_restart`。上述两轮 store 重开**不是两个真实 OS 进程重启**，真实两次重启配置比较仍 **not-run，由 T020 补齐**。`local_ai_connection_fixture_survives_typed_plugin_save` 虽通过，但 helper 读取 `input.agents`，历史 fixture 实为 `input.presets`，因此不将其视为非空 Agent 保真证据；补充测试提供独立的非空合成接缝，未关闭 T018 的结构错配及 T006 所记五项 `local_ai_` 基线失败，也未改历史 fixture 凑绿。后续状态：该结构错配和五项测试失败已由 T023 修复；本 Task 当时的证据限制不变，真实重启仍归 T020。
- 静态核查被测 HEAD 的生成绑定、`commands.rs`、`main.rs`、`build.rs`、`server.rs`、browser mock，完整标识 `get_cloud_token|set_cloud_token|open_login_window|getCloudToken|setCloudToken|openLoginWindow` 无命中；退休模块 `auth_token.rs`、`auth_session/mod.rs`、CLI `login.rs` 均不存在。日志 `/private/tmp/sdd140-t007-static.log`，末尾 `T007_STATIC_EXIT=0`。这是注册／源码缺席证据，不冒充向运行中的 Tauri IPC 发请求。原生执行后工作区干净，`src-tauri/gen/schemas/` 和 `lib/utils/tauri.ts` 无漂移。
- 本地认证正负例、产品身份不影响 recording 配置、workflow 缺本地 key 失败关闭，以及 Provider 认证／额度／限流／网络／模型／上下文六类合成错误通过。未向真实 Provider 发请求，未运行 encrypted／locked-store 测试、真实 App／OS 授权持续写入或进程重启；这些分别保持 not-run，而非凭缺少日志推断通过。Linux／Windows 原生未运行，无安装、发布、真实录制／Provider 密钥／用户数据修改。T007 的受控复验范围完成；E1／E5 的真实运行与整体 FR／SC 仍未验收，T019／T020／T021 继续负责未覆盖证据。

### T022：恢复 core 覆盖清单门禁（2026-12-02 09:24，macOS arm64）

- T017 的独立 E6 检查发现清单与现有测试布局脱节，按 tasks 的缺口追加规则新增本 Task，先于 T017 单独提交。被测 HEAD `a49eb8a2b12339c36b1d7ef010b08a4145ef1efd`，相关未提交 diff 仅为 `docs/coverage/core-engine-map.json`、生成报告 `docs/coverage/CORE.md` 与本 Task 的任务／验收记录；工作区另有未提交的 T017 E2E／绑定改动，不纳入本提交。
- 失败基线：主 checkout 的完整 HEAD `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6` 执行 `bun run coverage:core:check` 为 **exit 1／19 条错误**，日志 `/private/tmp/sdd140-t017-core-baseline.log`。本分支初次为 **exit 1／21 条错误**（`/private/tmp/sdd140-t017-checks.log`）：T006 删除的 `cli/login.rs` 仍被引用，T008 的 `routes/explicit_install.rs` 与 T009 的 `tests/pipe_store_auth_test.rs` 未登记。修正这三项后为 **exit 1／18 条错误**，与基线相比新增 0 条、少了已退役 `cli_reminder.rs` 一项，日志 `/private/tmp/sdd140-t017-core-current.log`；这些失败结果保留，不倒写为通过。
- 按实际测试位置修复剩余 18 项：无测试块的 `routes/elements.rs`／`routes/frames.rs` 改为现有 `elements/element_views.rs`、`frames/frame_media.rs`、`frames/ocr.rs`，并将 `health/vision.rs` 归入 `engine-api-routes`；`vision_manager/watchdog.rs` 归入 `engine-capture-timeline`；五个 `ui_recorder/` 子模块归入已有 UI recorder safety suite。DB 的 `keyword_search.rs` 归搜索，`retention.rs`／帧媒体与时间线合同归存储和时间线，`meeting_context_append_test.rs` 归会议，`element_write_contract.rs` 归无障碍写入。没有删除实际测试、增加产品行为或修改测试源码。
- 自检断言全部 **exit 0**：两项映射强制校验仍为 true；除各 suite 的 `files` 外，所有配置、suite 数量、平台、flows、confidence、criticality、kind 与 notes 均未修改；412 个文件路径存在且归属唯一。随后在本 worktree 的 `apps/screenpipe-app-tauri` 分别执行 `bun run coverage:core`、`bun run coverage:core:check`，均 **exit 0**，后者确认生成报告最新；日志 `/private/tmp/sdd140-t022-core-final.log` 记录完整 HEAD／cwd／命令／退出码。`git diff --check` **exit 0**。
- 生成报告现为 **38 suites／412 files／3966 active／201 ignored／4167 declared test blocks**；数字来自现有源码静态盘点和映射更新，**不是本 Task 新增或执行了这些测试，更不是三平台运行通过或行覆盖率**。未降低校验规则，未修改生成器。T022 的清单修复与生成物一致性检查 passed；T017 尚未完成，E6 的前端／E2E／editor 与整体 FR／SC 不因本门禁恢复而关闭。未运行真实 App、录制、Provider、keychain、跨平台构建或发布。

### T017：同步无账户 E2E、离线资源与生成接口（2026-12-02 09:07–09:41，macOS arm64）

- 被测 HEAD `752c00502666cf61149820c8a53bd25f7c24b07b`，叠加本 Task 的 E2E spec／helper／覆盖映射、CI 与 npm runner、两份生成接口及任务／验收记录；T022 已单独提交，其 core map 修复不含在本 Task 差异中。以下 App 命令均在本 worktree 的 `apps/screenpipe-app-tauri` 执行，不启动真实 App，不接触真实录制、Provider 凭据或 keychain。
- 原 `e2e/local-edition.e2e.ts` 改为 `e2e/account-free.e2e.ts`，专属结果目录前缀同步为 `results/account-free-`；原 `e2e/specs/first-run-local-edition.spec.ts` 改为 `first-run-account-free.spec.ts`。移除已删 `set_cloud_token` 调用、失效账户 seed／事件／等待和 runner 的 `cloud-authenticated`，保留本地 API 认证、Provider、引导学习窗口、暂停与持久写入断言。旧 `login`／`plan` 引导存档按现行恢复映射验证 permissions／engine，不恢复产品账户。固定 `en` 仅用于隔离测试文案，真实默认仍为 `uiLocale=system`。
- 帮助 spec 删除随反馈上传退出而失效的附件用例，保留 Discord 卡。更新 banner 的设置持久化用例不删除：改用现存 `keep-search-after-quit`，先确保默认开启，再关闭并断言重载后仍为关闭，避免默认值掩盖丢写；保留延迟真实保存先于手动更新交接的时间戳断言，E2E 钩子只抑制破坏性重启。
- 只读复核后修正与现行流程相反的旧测试前提：移除无人写入的 `SCREENPIPE_STARTUP_AUTHENTICATION_STATUS` 断言与死分支；更新按钮精确匹配现存的 `Restart to update`；权限页允许按真实授权状态自动前进，不要求 engine 不存在；recommended setup 的进度应为 `total - 1`，后面仍有 first-task，并同步覆盖说明；redirect 文案改为现存 acquisition 首屏。未修改产品流程来迁就测试，其中 recommended setup 的末步断言是既有缺陷。复核后在相同 HEAD 上重跑 `bun run e2e:coverage`、`bun run e2e:coverage:check`、`bun run coverage:core:check`、`bun run typecheck`，分别 **exit 0**；固定 `TZ=UTC`，分别独立运行 `bun x vitest run --config vitest.config.ts app/onboarding/page.test.tsx` 与 `bun x vitest run --config vitest.config.ts components/update-banner.test.tsx`，各 **1 文件／10 passed／exit 0**，日志 `/private/tmp/sdd140-t017-review-fixes.log`。失效前提静态自检先红后绿，仅证明源码一致性，不是 E2E 执行。额外 E2E tsc 仍 **exit 2／36 条**，映射重命名后新增 0／消失 0，日志 `/private/tmp/sdd140-t017-e2e-typecheck-review-final.log` 与 `-review-compare.log`；初次未映射重命名的比较断言失败，不计产品或类型回归。真实 E2E 仍 not-run，由 T020 补齐。
- 同步 E2E map 的新路径与现行说明，并由 `bun run e2e:coverage` 生成 `e2e/COVERAGE.md`。声明计数为 **141 specs／416 test blocks**；help 从 2 变 1，其余直接检查的 brain／pipe inventory／pinch zoom／summary／handoff／learning／starred／pause 分别 **5／2／4／3／4／9／1／1**，onboarding-first-run 为 **9**、updater-banner 为 **2**。这些是源码声明数，不是 E2E 执行数。
- `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare` **exit 0**，ja 为 frontend **0/5255**、native **0/347**，zh-CN 为 **4988/5255**、**347/347**，保留英文回退告警，不联网补翻译。`lib/i18n/generated.json` 仍被 gitignore，不手改、不强制暂存。随后分别执行 `bun run e2e:coverage:check`、`bun run coverage:core:check`、`bun run typecheck`，各 **exit 0**；两类 map 是独立检查，不互相替代。日志 `/private/tmp/sdd140-t017-final-static.log`。
- `bun run bindings:check` 首次 **exit 101／0 passed、1 failed**，解码断言确认只有 T016 中性化 Rust doc comment 后遗漏重生成的 JSDoc，无签名差异。通过官方队列依次 `bun run bindings:generate`、`bun run bindings:check`，各 **1 passed／exit 0**，日志 `/private/tmp/sdd140-t017-bindings-final.log`；本 Task 补交 `lib/utils/tauri.ts`，未手改生成文件或改写 T016 提交。
- 首次 `bun run test` **exit 1**：Vitest **2 failed／6477 passed／1 skipped**，Bun runner 因串联失败未启动，日志 `/private/tmp/sdd140-t017-test-suite.log`。失败分别为 T011 改过 canonical CLI skill 后未刷新的已跟踪生成副本，以及未改动的 `workflow-run-progress.test.tsx` 宿主时区依赖（最后提交 `cf93159c4ab87ef549a69fd2e8b98527a25ff742`）。按既有入口 `bun run skills:generate` 补齐 `lib/generated/screenpipe-skills.ts`；解码核对仅 CLI skill 内容变化，其他生成内容相同。`TZ=UTC bun x vitest run --config vitest.config.ts scripts/gen-skill-content.test.ts components/workflows/workflow-run-progress.test.tsx` **2 文件／15 passed／exit 0**，日志 `/private/tmp/sdd140-t017-generated-skills-recovery.log`。没有改测试断言、产品时区逻辑或手写生成物。
- 终验精确命令 `TZ=UTC bun run test` **exit 0**：Vitest **580 文件 passed／1 skipped，6479 tests passed／1 skipped**；Bun **34 文件／414 pass／0 fail**，日志 `/private/tmp/sdd140-t017-test-suite-final.log`，末尾 `T017_TEST_SUITE_FINAL_EXIT=0`。两种 runner 的计数分列；不与定向重跑或历史任务计数相加。skills 生成副本作为 T011 遗漏的消费者随本 Task 补交。
- 额外执行 `bun x tsc --project e2e/tsconfig.json --noEmit` 仍 **exit 2／36 条既有诊断**，不是通过。基线／终验日志 `/private/tmp/sdd140-t017-e2e-typecheck-baseline.log`、`/private/tmp/sdd140-t017-e2e-typecheck-final.log`；先映射两组旧新文件名、再忽略诊断行列号后逐条多重集比较，**新增 0／消失 0**（`/private/tmp/sdd140-t017-e2e-typecheck-compare.log`）。App 的 typecheck 排除 e2e，不冒充覆盖这些 spec；这批 E2E **没有实跑，独立类型检查也未通过**。本任务只完成调用方／资源／清单同步，真实原生行为留 T020，E6 整体与 FR／SC 未因此关闭。
- 对 `e2e`、`package.json`、`.github` 扫描 `local.edition|Local edition|cloud-authenticated|set_cloud_token|seedEntitledAccount|screenpipe-e2e-seed-account-user|attach-recent-recording|auto-update-toggle` 为零匹配（rg **exit 1**）；历史 docs／specs 里的旧路径保留。改动源码头部检查通过；生成的指令副本遵循既有 generated-file 标记豁免；原生 schemas 无 diff。T015 的 editor 证据保留于其任务记录，本次未重跑 editor；未运行真实 Provider、OS 授权录制、两次进程重启、其他平台构建或发布。

### T018：残留分类与保留依据（2026-12-02，macOS arm64）

- 被测 HEAD `86a1cc5417439a4c9c0f1c41d3f07d76f7160e9c`，叠加 `components/settings/agents.tsx`、`agents.test.tsx` 与 `packages/workflows-ui/src/workflow-collection.{tsx,module.css}` 的本 Task 改动及记录。以下桌面短路径相对 `apps/screenpipe-app-tauri/`；其余路径相对仓库根。核对 spec FR-001–011、plan 的 E1–E8、tasks 与 research T001 的 13 个面；分类不修改需求，也不重写历史验收。
- 有界清单取自 `git diff --name-only --diff-filter=ACMR 8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`：仅 apps／crates／packages／.github／README／GLOSSARY，排除 e2e、独立 tests／__tests__、`.test.`、gen／generated、生成绑定与本规格，共 **129 个文件**。文件内 Rust 测试块仍纳入，故许多命中是负例。四组逐行清单为 identity **28**、edition **95**、operations **181**、hosted **114**，原文 `/private/tmp/sdd140-t018-residual-inventory.log`；同范围补扫 `managed|telemetry|feature[_ -]?flag|PRESET_CHAIN_ANCHOR|sync_uuid|localhost.*mcp` 为 **78** 条，原文 `/private/tmp/sdd140-t018-supplement-inventory.log`。组间可重复，不能相加为独立问题数；这不是全仓 G 门禁，也不覆盖未改动依赖的完整词典。
- 判据是“现行消费者是否仍会触发退役行为”，不是词命中。上述清单的命中按下表及保留分类全部给出处置：**有界清单未解释项 0；已解释但未修复的活消费者缺口 2 类，转 T024，绝不计为零产品残留或 FR／SC 通过。** 下表命令为从仓库根复核的定位入口，不表示重新运行了相应 Task 的历史测试；通过数只引用已实跑记录。

| T001 面 | 分类与依据 | 可复现定位入口／对应证据 |
|---|---|---|
| 账户 UI／T003 | 已退出：账户壳、设置登录分区及其引用删除；配置与本地诊断入口保留。无空成功壳 | `git diff --name-status 8e988da80 -- apps/screenpipe-app-tauri/lib/auth-guard.tsx apps/screenpipe-app-tauri/components/login-dialog.tsx apps/screenpipe-app-tauri/components/settings/account-section.tsx`；T003／T007 E1 |
| workflow／T003、015 | 拆分完成：账户 affordance 退出，本地运行、personal／team／organization／project、未知 scope 原值与合成预览保留；scope 不是套餐 | `git grep -n -E 'cloudAuthAvailable|openAccount|storageKey' -- packages/workflows-ui/src apps/screenpipe-app-tauri/lib/workflows`；T003／T015，账户入口无现行消费者 |
| 错误／T004 | 套餐投影退出，Provider 错误类别保留；另发现产品账户重登、官方云重试／反馈文案仍由呈现函数生成，**追加 T024**，不以“仅文案”豁免 | `git grep -n -E 'buildAccountStandingMessage|buildCloudConnectionMessage|PROVIDER_ACCOUNT_BLOCKED_MESSAGE' -- apps/screenpipe-app-tauri/lib/chat`；T004／T007 E2；T024 待修 |
| 设置／T005 | hydrate／mirror／loadUser／logout 退出；本 Task 再删 `fetchModels` 对 `settings.user?.id` 的死依赖。旧数据惰性往返、未知键、Connection 与坏 store 保护保留 | `git diff -- apps/screenpipe-app-tauri/components/settings/agents.tsx apps/screenpipe-app-tauri/components/settings/agents.test.tsx`；下述先红后绿；T005／T007／T023 |
| 原生 token／T006 | 产品命令与启动接线退出；本地 API key、Provider key／第三方 OAuth 保留。已删 `get_screenpipe_ai_gateway_url` 的 mock 仍返回官方地址，**追加 T024** | 已执行 `git grep -n 'get_screenpipe_ai_gateway_url' -- apps crates packages .github` 仅 mock 一处；T006 退休命令与本地 auth 正负例见 E1 |
| 显式安装／T008–009 | 官方目录／发布运营退出；显式来源、风险预览、adoption、receipt、本地认证和锁边界保留；旧 source 缺失明确失败，不回退官方源 | `git grep -n -E 'ExplicitInstallRequest|explicit_source_required|explicit_install_|store_install_' -- crates/screenpipe-engine/src/routes crates/screenpipe-core/src/pipes`；T008／T009，非本 Task 重跑 |
| 默认任务／T009 | digital-clone／daily-email-summary 退出默认安装和 slug-only 引导；已有任务不卸载，bundled speaker-reconciliation／skill-learning 保留 | `git diff 8e988da80 -- apps/screenpipe-app-tauri/components/first-run/next-steps.tsx apps/screenpipe-app-tauri/components/onboarding/final-setup.tsx`；T009 |
| hosted／T010 | 默认通道退出；旧标识、拒绝与显式修复路径保留，不静默改绑。活动账本对象仅供无 Agent 时禁用按钮展示，见下方独立裁决；gateway mock 不作为负例豁免，转 T024 | `git grep -n -E 'useScreenpipeCloud|ensure_tinfoil_extension|RETIRED_HOSTED_AGENTS|PRESET_CHAIN_ANCHOR' -- apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/src-tauri/src crates/screenpipe-core/src`；T010／T016／T023 |
| 运营／T011 | 官方反馈上传、changelog、survey、周期推广退出；Help、本地评分／修正、用户业务反馈与手动诊断保留。残留错误文案导流转 T024 | `git grep -n -E 'FeedbackSection|/feedback|survey_command_is_unknown' -- apps/screenpipe-app-tauri/components/settings/feedback-section.tsx crates/screenpipe-engine/src`；T011；本地反馈不是官方上传 |
| 自动更新／T012 | 旧 autoUpdate／autoUpdatePipes 只在兼容与禁止新写断言中保留；App 管理器仅供手动操作，不注册旧轮询；Pipe 调度不删 | `git grep -n -E 'autoUpdateRan|autoUpdatePipes|retired_update_automation_has_no_runtime_consumers_or_timers|start_update_check' -- apps/screenpipe-app-tauri/components/settings apps/screenpipe-app-tauri/src-tauri/src`；T012 |
| 单版本 CI／T014 | flavor 参数／缓存／artifact 调用方已退出；平台、架构、CPU 与信任链保留。上传协议的 consumer 段是固定服务合同，归 H，不能当产品版本开关删除 | `git diff 8e988da80 -- .github/actions .github/workflows/release-app.yml .github/scripts/upload-release-artifacts.sh`；T014 静态闭环证据；未触发发布 |
| 文案／T013、015–017 | 现行单版本说明与 E2E 命名已同步；本 Task 仅将共享目录两处版本注释中性化。业务 enterprise 示例、已有语言与资源模式保留 | `git diff -- packages/workflows-ui/src/workflow-collection.tsx packages/workflows-ui/src/workflow-collection.module.css`；T013／T015–017，宿主类型检查见下 |
| 历史／T018–021 | 固定 specs／证据／迁移不重写；T023 修复已独立提交；历史 eval、真实原生与恢复仍分别由 T019–021 处理；C–I 不因此关闭 | `git diff --name-only 8e988da80 -- specs/140-rebrand-ab-cleanup evals/coding-agent`；本节和 T024 记录；不存在“扫描 exit 0 即验收” |

**逐类保留／转交裁决（覆盖四组及补充清单）**

- **identity 28**：`use-settings.tsx` 的空旧账户默认与 `store.rs` 的 `User`／None／往返断言是惰性兼容，不做鉴权；`activity_history.rs`、`config.rs`、`server_core.rs` 中账户写入位于合成负例测试，证明旧字段不影响行为，非真实凭据。`tauri-fetch.ts`、`permissions.rs`、`updates.rs` 的 entitlement／signed-out 命中为历史原因注释，不执行账户检查；ACP runtime 的 entitlement-preflight 指第三方 CLI，不恢复产品套餐。`settings.userGoalCategory` 是本地目标字段，不是 `settings.user`。
- **edition 95**：通用 consumer(s) 表示调用方；Composio consumer 为第三方 MCP；ChatGPT Enterprise／Business、Copilot workspace 与 ACP subscription 文案描述第三方授权，保留。`CONSUMER_SCHEME`、旧 scheme 拒绝测试、OAuth callback、Windows 旧路径负例属于既有身份／兼容合同，F／H 不在本轮迁移。`consumer_update_channel/endpoint` 仍服务手动更新；`restore_headed_mode_for_consumer`、timeline migration、旧 policy 名与对应往返测试是已执行迁移／宽读锚点，保留其匹配值及历史说明。`pi.rs` 的旧版本事故、core Pi 的迁移清理说明、CI 签名证书／CPU／历史 handoff 注释不引入现行 flavor 分支，保留为上下文，不据此恢复多版本。GLOSSARY 的 Avoid 列表是禁用旧称谓，不是产品描述。
- **业务示例与包结构**：`profile-view.tsx` 的 enterprise pilots／onboarding／measure，以及 `fixture-platform.ts` 的同类样例与 workflows_runtime 合成 profile，描述用户业务，不指 Screenpipe 企业版；保留，不产生新翻译 key。根与 `packages/workflows-ui` 同名 private 包分别将 exports 指向 `packages/workflows-ui/src/*` 与 `src/*`，是仓库入口与共享源码布局，不是两个产品版本，不改包名／发布身份。两处 workflow-collection 注释已改中文中性描述并补齐源码 header；未改 CSS 值或组件行为。
- **operations 181**：brain／live-view composer 的反馈是本地状态、评分与 `/outputs/targets/:target_id/feedback`；engine `/feedback`、AI feedback 模块、Pipe 的认证读取与合成预览反馈是用户功能，保留。Help 的旧 feedback route 仅映射 help，打开不上传。workflow-feedback 扩展属于用户本地工作流，不是官方意见箱。store 旧 autoUpdate／analyticsId 命中均为兼容／不新写断言；`start_update_check` 留手动能力。其余 PostHog／Sentry／changelog／feedback-bot 命中是事故与诊断注释、既有 C01／C08／S09 边界或用户第三方连接，并不授权扩大遥测清理。`provider-errors.ts` 的官方云反馈指引属于例外活缺口，已明确转 T024，而非保留。
- **hosted 114**：selector／picker／session-lifecycle、core ACP executor、CLI agents 的旧 hosted 判断用于拒绝与要求显式配置；`useScreenpipeCloud` 只供旧数据宽读、拒绝与用户确认修复。`model-allowance-cost` 判旧目的地，不拉账户／套餐；appearance 仅显示旧记录名称图标。settings 的 pi／pi-agent 旧迁移、旧 audio engine 宽读、core `RETIRED_HOSTED_AGENTS`、Pi 不注册 hosted 的分支、原生合成负例均保留。`ensure_tinfoil_extension` 仅删除 App 自己的旧扩展，`PRESET_CHAIN_ANCHOR` 等迁移匹配串不改。`screenpipe_ai_gateway_url` 是 Rust 内部 E2E 显式 loopback 校验入口，生产返回官方通道已移除，不是已删的 Tauri 命令；不得与 mock 混同。browser 的 `createLegacyCloudAgent` 是显式退休负例场景，不是新装默认；但已删命令的成功 mock 转 T024。
- **活动账本占位**：`activity-ledger.tsx` 的 `DEFAULT_ACTIVITY_REVIEW_AGENT` 只在没有 Agent 时供 `reviewAgent.model` 渲染禁用按钮；有 Agent 才将真实列表条目的 id 传给选择器，全文引用没有把该默认对象派发执行。保留为已解释的展示占位，不作为托管能力或可运行默认；旧 hosted 执行拒绝由现有 preflight／原生准入守住，不凭本次静态核对声称真实运行通过。
- **补充 78**：managed 表示本地 Tauri state／受管子进程／Pi 安装、依赖、技能副本与第三方自管登录，不是产品 managed flavor；相关路径／marker／进程保护不得改。telemetry 命中为本地资源计数、事件 schema、流式终端信息、恢复日志说明或既有 C01／C08／S09 非本轮清退范围；没有据词命中删掉单 writer／捕获诊断。`sync_uuid`、localhost MCP、本地 API auth 与用户第三方凭据均保留，未执行真实凭据读取。没有命中的词也只说明这 129 个文件的限定清单，不证明全仓零命中。
- **其他观察**：`agents-legacy-cloud.test.tsx` 未编辑，因此不为补 header 扩大改动。`AIAgents.visibleAgents` 与内部 filter 的结构差异不据静态形式直接判运行缺陷；本 Task 不改变 ACP 显示／disabled 规则，相关真实运行边界仍按 T016／T020。历史 N3／137 和 C–I 保持原状态。

**本 Task 代码与实际检查**

- 删除 `fetchModels` 对旧 `settings.user?.id` 的依赖，函数体不读该字段。新增回归先修正合成 OpenAI key 的格式前提；初次卡在“模型请求未发生”的失败不计有效红测。随后在旧生产代码上独立执行 `TZ=UTC bun x vitest run --config vitest.config.ts components/settings/agents.test.tsx -t '更换旧产品账户字段'`，**exit 1／1 failed、19 skipped**，准确失败于账户字段变化后 `/models` 从 1 次变 2 次（`expected 2 to be 1`），日志 `/private/tmp/sdd140-t018-agent-dependency-red-valid.log`。移除依赖后分别独立执行同一 runner 的完整 `components/settings/agents.test.tsx`、`components/settings/__tests__/agents-legacy-cloud.test.tsx`、`lib/hooks/__tests__/settings-account-retirement.test.tsx`，均 **exit 0**，分别 **20／3／11 passed**，日志 `/private/tmp/sdd140-t018-agents.test.log`、`-agents-legacy-cloud.test.log`、`-settings-account-retirement.test.log`；逐文件计数不与其他批次相加。全部请求由 mock 承接，未调用真实 Provider。
- 两宿主分别执行 `bun install --frozen-lockfile --ignore-scripts`，均 **exit 0**（`/private/tmp/sdd140-t018-app-install.log`、`-web-install.log`）；Bun 实际为 1.4.5，未改锁文件。随后逐字节核对两宿主 `node_modules/@screenpipe/workflows-ui/src/workflow-collection.{tsx,module.css}` 与源码一致；它们仍是 file: 目录副本，不假定后续自动同步。在 `apps/screenpipe-app-tauri` 与 `apps/screenpipe-workflows-web` 分别执行 `bun run typecheck`，工具返回 **T018_APP_TYPECHECK_EXIT=0／T018_WEB_TYPECHECK_EXIT=0**，日志 `/private/tmp/sdd140-t018-app-typecheck.log`、`-web-typecheck.log`。`packages/workflows-ui` 无 scripts，不虚构包内测试通过；本 Task 未重跑 editor 或全量前端。
- T018 的分类与局部修复 passed；**T024 两类活缺口未修，E8 整合与整体 FR／SC 未通过**。没有运行真实 App／WebDriver E2E、授权持续录制、两次真实进程重启、真实 Provider 或 Windows／Linux 原生；未安装替换本机 App、触发发布或 push。运行证明仍归 T020，历史 eval 归 T019。后续状态：上述两类活缺口已由 T024 修复，见 T024 的先红后绿记录；不追溯改写本 Task 当时的判断，整体 FR／SC 仍待验收。

### T023：修复历史 fixture 读取与显式网关准入回归（2026-12-02，macOS arm64）

- 被测 HEAD `1c2f48f6d8e2b22da9125a8bc54b3794d748e145`，叠加本 Task 的 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`src-tauri/src/store.rs` 测试改动及任务／验收记录。T018 发现保留回归缺口后单列本 Task；不与残留分类混合提交。以下原生命令均在本 worktree 的 `apps/screenpipe-app-tauri` 执行，PATH 前置 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin`，只走官方 `bun run test:tauri` 队列。
- Pi 修复前先执行 `bun run test:tauri pi::tests::local_ai_ -- --list`，**exit 0／收集 14 项**；随后 `bun run test:tauri pi::tests::local_ai_ -- --nocapture`，**exit 101／9 passed、5 failed**，日志 `/private/tmp/sdd140-t023-before-list.log`、`/private/tmp/sdd140-t023-before-run.log`。四项为空 Agent 列表索引 panic，另一项 forbidden-origin 测试对未列入显式禁止集合的历史官方地址调用 `unwrap_err()` 却得到 `Ok(())`。这与 T006 记录的宽过滤器 **33 项／28 passed、5 failed** 分开计数；不是本 Task 新引入的生产回归。
- 存储测试原先读取不存在的 `input.agents`，空数据比较不能证明 Agent 保真。先只增加非空断言，再执行 `bun run test:tauri local_ai_connection_fixture_survives_typed_plugin_save -- --list`，**exit 0／收集 1 项**；同过滤器加 `-- --nocapture` 实跑，**exit 101／0 passed、1 failed**，明确失败于 `fixture 必须包含非空 Agent：bound-missing-provider`，日志 `/private/tmp/sdd140-t023-store-before-list.log`、`/private/tmp/sdd140-t023-store-before-run.log`。
- 两个测试读取边界改用历史 `input.presets`，只在测试内把 `defaultPreset` 映射为 `defaultAgent`；断言非空、Agent 数量、provider 缺失／null 语义及 prompt／URL／model／凭据／绑定／默认标识／限额／ACP 字段保真。存储回归继续经临时 plugin-store 写盘、typed reload 比较 Connection、模型、无关字段与设置变化，不再以空 Agent 往返通过。历史 fixture 未改，SHA-256 为 `bc22a93e8c9ff78e47e44b1b862cf96db3720135466d1b594919e52f1d2d49aa`。
- 两个准入测试改用调用方显式提供的合成禁止 origin，不再假定已退役官方网关仍是运行时默认。覆盖大小写、默认 443 端口、尾斜线与不同 API 路径的同源拒绝，两个 scope、绑定不能绕过，以及独立有效快照的通过；保留用户 Provider 默认端点、显式绑定缺 endpoint 失败与 wiremock 收到请求为 **0** 的断言。未把这些受控纯准入检查写成真实 Provider 或全局出网验证。
- 修复后分别执行 `bun run test:tauri pi::tests::local_ai_ -- --list` 与同过滤器 `-- --nocapture`，均 **exit 0／收集 14 项、14 passed、0 failed**；分别执行 `bun run test:tauri local_ai_connection_fixture_survives_typed_plugin_save -- --list` 与同过滤器 `-- --nocapture`，均 **exit 0／收集 1 项、1 passed、0 failed**。四份日志为 `/private/tmp/sdd140-t023-pi-after-list.log`、`/private/tmp/sdd140-t023-pi-after-run.log`、`/private/tmp/sdd140-t023-store-after-list.log`、`/private/tmp/sdd140-t023-store-after-run.log`。额外集成测试目标的 `running 0 tests` 不计入通过数，不与历史批次相加。
- 对两份 Rust 文件比较 HEAD 至 `#[cfg(test)] mod tests` 的全部字节，确认生产部分未变；历史 fixture、生成绑定及 schemas 无 diff，`git diff --check` 通过。E1/E5 的这一保留回归缺口已修复，E8 增加可追溯处置，但 T018 分类、整体 FR／SC 与 E1/E5/E8 不因此关闭。未运行真实 App／WebDriver E2E、录制、两次真实进程重启、真实 Provider 或 Windows／Linux 原生；未接触真实凭据／keychain，未安装替换本机 App、发布或 push。

### T024：错误指引与失效网关 mock 补漏（2026-12-02，macOS arm64）

- 被测 HEAD `87bcc279efb0f3fbc417e59167dffb389843e7ae`，叠加本 Task 九文件 diff：`apps/screenpipe-app-tauri/lib/chat/provider-errors.ts`、`lib/chat/__tests__/provider-errors.test.ts`、`components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx`、`lib/dev/browser-tauri-mock.ts`、`lib/dev/browser-tauri-mock.test.ts`，以及根目录 `docs/features/agent.md`、`docs/features/README.md`、本验收记录和 `tasks.md`。桌面短路径相对 `apps/screenpipe-app-tauri/`；下列 runner 均从该目录执行，使用合成输入与 mock，不读取真实 Provider 凭据或 keychain。
- 先只改三个回归文件，确认两个生产实现没有 diff（`T024_PRODUCTION_UNCHANGED_FOR_RED`），再逐文件独立执行 `TZ=UTC bun x vitest run --config vitest.config.ts <file>`。`lib/chat/__tests__/provider-errors.test.ts`：**exit 1，9 failed／73 passed（82）**；`components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx`：**exit 1，1 failed／28 passed（29）**；`lib/dev/browser-tauri-mock.test.ts`：**exit 1，1 failed／54 passed（55）**。失败分别命中旧账户重登／官方云连接指引、保存与日志的同类指引，以及已删命令仍返回官方地址；日志为 `/private/tmp/sdd140-t024-provider-errors-red.log`、`-pi-terminal-error-red.log`、`-browser-tauri-mock-red.log`，不是环境或零收集造成的失败。
- 修复保留 `account_not_in_good_standing`／`not in good standing` 检测与原有 **retryable=false**，只复用 `PROVIDER_ACCOUNT_BLOCKED_MESSAGE`，不让它退回凭据错误或变为可重试。连接失败统一经 `buildRemoteConnectionMessage`，不为 `screenpipe`／`screenpipe-cloud`／`pi` 拼接内部标识；删除 `buildCloudConnectionMessage` 及其测试导入，聊天日志／保存／显示仍核对明确的非空中性文案，并拒绝原始 transport 标识。没有更改 `isHostedScreenpipeProvider` 的判定及其三个消费者、Pi／audio 的错误分类词汇、第三方 OAuth／账单／组织策略诊断或本地 API 认证。
- 删除 `get_screenpipe_ai_gateway_url` 的成功 mock case，回到既有未知命令的 `null` 与一次性 unhandled warning；回归同时验证重复调用不重复警告。该测试只证明 dev mock 不再伪造能力，不把 `null` 等同于原生调用成功。`legacy-cloud`、`stale-agent` 场景与生产执行准入未改；活动账本展示占位沿用 T018 的保留决定。功能文档与索引同步，未恢复账户或官方网关。
- 修复后对上述三个完整文件分别执行相同命令，均 **exit 0，分别 82／29／55 passed，0 failed**，日志 `/private/tmp/sdd140-t024-provider-errors-green.log`、`-pi-terminal-error-green.log`、`-browser-tauri-mock-green.log`，工具汇总 `T024_TARGETED_GREEN_EXIT 0`。另分别独立执行同 runner 的 `lib/chat/__tests__/auth-errors.test.ts`、`lib/__tests__/agent-role.test.ts`、`components/settings/__tests__/live-view-ai-composer.test.tsx`，均 **exit 0，分别 14／11／6 passed**，日志 `/private/tmp/sdd140-t024-auth-errors-preservation.log`、`-agent-role-preservation.log`、`-live-view-ai-composer-preservation.log`。逐文件独立计数，不相加、不与 T004／T007 的历史 E2 或其他批次相加。
- `bun run typecheck` **exit 0**（`T024_TYPECHECK_EXIT=0`，`/private/tmp/sdd140-t024-typecheck.log`）；`SCREENPIPE_I18N_MODE=cached bun run i18n:prepare` **exit 0**（`T024_I18N_EXIT=0`，`/private/tmp/sdd140-t024-i18n.log`）。prepare 输出 **ja frontend 0/5255、native 0/347；zh-CN frontend 4988/5255、native 347/347**，仍有英文回退告警；只完成 cached 准备，不声称翻译完整，不联网补翻译，不提交忽略的生成资源。未修改绑定或原生 schemas。
- T018 发现的两类活缺口已完成先红后绿的局部补漏，E2/E6/E8 增加上述证据，**不等于 E2/E6/E8 或整体 FR／SC 完整通过**。本 Task 未重跑全量前端、editor、覆盖映射、bindings、真实 App／WebDriver E2E、授权录制、两次真实进程重启、真实 Provider 或 Windows／Linux 原生；T019–021 仍未完成。未安装替换本机 App、发布或 push。

### T019：历史 eval 逐例裁决与现行确定性复验（2026-12-02，macOS arm64）

- 被测 HEAD `bc971af4909d27d92a1dc5e83f958e1dc4ad1e17`；运行时工作区干净，随后只修改本验收记录与 `tasks.md`。worktree 为 `feature-rebrand-ab-cleanup`，Bun 1.4.5、Node v24.19.0。下文命令除另注外从 worktree 根执行；App／Web 命令分别从 `apps/screenpipe-app-tauri`／`apps/screenpipe-workflows-web` 执行。历史材料预检日志为 `/private/tmp/sdd140-t019-preflight.log`，以 `GIT_NO_LAZY_FETCH=1 git rev-parse --verify '<ref>^{commit}'`、`git show '<ref>:<fixture>'`、文件存在性、删除历史和当前引用检查逐例取证，不 fetch 缺失对象、不恢复整个 graders 目录。

| 历史 case | 实际 base／oracle 与材料 | 处置、现行映射及验证边界 |
|---|---|---|
| `app-terminal-quota-retry` | base `58c6e837f^`、oracle `58c6e837f` 均 exit 128；本地 `graders/app-terminal-quota.test.ts` 缺失；base 下两个 quota／provider Git fixture 同为 exit 128 | 历史回归保留，但本机验证 **blocked（对象和夹具缺失）**；未执行 `--validate`／`--verify`。现行清退回归映射到 plan E2 的 `lib/chat/__tests__/quota-errors.test.ts`、`provider-errors.test.ts` 及 `components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx`：本次 quota 独立 36 passed，后两文件见 T024 的 82／29 passed，且纳入本次全量前端。现行回归不补造历史 oracle，也不冒充 agent eval 通过。 |
| `app-entitlement-plan-consistency` | base `f0e9248ed600ee83e84e216e026ff98b6eead0e7`、oracle `6ce45931c33a89cf27675e947bea3abec3d80159` 均可解析；`graders/app-entitlement-plan-consistency.test.ts` 缺失；`lib/app-entitlement.ts` 已由 `70530d35ed95aec8421633d21af66ef5c76a8e44` 删除，当前 apps／crates／packages／.github 引用零匹配（git grep exit 1） | **保留历史定义，不再适用当前门禁**：目标是已退役的产品账户／套餐归一化；历史验证另有缺 grader 的 blocked 状态。未运行 `--validate`／`--verify`，不恢复 entitlement 实现。现行映射为 T004／T007 的产品套餐投影退出与第三方错误保留、T024 中性错误诊断、本次 quota／前端复验；真实启动／持久化仍归 T020。 |
| `app-enterprise-account-handoff-recording` | base `c6721aae2caefb59ce7d8a839c732107332bb773`、oracle `666dd855cd1e6539f700426990e90114d06e97d8` 均可解析；oracle 下 `lib/hooks/__tests__/use-enterprise-policy.test.tsx` 可取，51681 字节、SHA-256 `2ed3e28a4ec86943b7df86fb79a51575a85d1d11b60bd8509411ef391d8f584d`，44 个声明 `it`（不是执行数） | **保留历史定义，不再适用当前门禁**：`use-enterprise-policy.ts` 已由 `7ab7d417976b865868717782ce3139111f8d862c` 删除，当前相同范围零引用。材料齐备后仅执行 `GIT_NO_LAZY_FETCH=1 node evals/coding-agent/run.mjs --case app-enterprise-account-handoff-recording --validate`，exit 0，`validated 1 eval cases`，dataset `sha256:46adb06c1a78`（日志 `/private/tmp/sdd140-t019-enterprise-validate.log`）；只证明定义与历史对象完整。未跑 `--verify`，原因是历史企业策略比较不构成当前清退证明，不是“当前文件已删所以历史 patch 无法应用”。现行映射为 T007／T023 的无账户配置与非空 Agent 保真、本次前端与多 scope editor，真实录制／重启仍归 T020。 |
| `app-private-reasoning-budget`（直接消费者补充） | base `5e6d3712c4034c67e600a184dcde5b6e19e16ec2`、oracle `6666ed74c051bb536d255fb4520702ae520f9c3d` 可解析；`graders/private-reasoning-budget.test.ts` 缺失，当前 graders 目录不存在 | 历史材料 **blocked**，未运行校准或该 case 的 `--validate`／`--verify`。`calibrate-private-reasoning.test.js` 依赖该 fixture，不能把 setup failure 当回归失败或通过；没有重建隐藏 grader、没有变更私有推理／验证规则。 |

- `run.mjs` 的 `--verify` 在临时仓库 checkout 历史 base 后应用 oracle diff，不能从当前树删除路径推断其 patch 必然失败；三例历史 base→oracle 行为验证本轮均未执行。manifest、harness、历史 fixture、oracle 和 knip 配置均未修改；没有新增现行 eval case／manifest，也没有把直接产品测试称作 agent eval。`scripts/eval-private-ai.ts` 需要真实 Pi 安装／认证与模型请求，明确 **not-run（未授权）**；未读取 `~/.screenpipe` 的配置或凭据。`knip.json` 的脚本引用保留，本次未顺手清理。
- 适用的本地 harness 自检：`TZ=UTC bun test evals/coding-agent/run.test.ts` **exit 0，5 pass／0 fail、457 expect 调用**，日志 `/private/tmp/sdd140-t019-harness.log`。它使用合成临时 Git 仓库验证 setup／进程错误不计 scored failure，以及无效 control 不能证明 regression；其内部合成 `--verify` 不等于运行上述历史三例。App 独立 `TZ=UTC bun x vitest run --config vitest.config.ts lib/chat/__tests__/quota-errors.test.ts` **exit 0，1 文件／36 passed**（`/private/tmp/sdd140-t019-quota-current.log`）。
- App 与 Web 各执行 `bun run typecheck`，均 **exit 0**（`/private/tmp/sdd140-t019-app-typecheck.log`、`-web-typecheck.log`）。首轮 `TZ=UTC SCREENPIPE_I18N_MODE=cached bun run test`：Vitest **580 文件 passed／1 skipped，6484 passed／1 skipped**，Bun **413 pass／1 fail**，整体 **exit 1**（`/private/tmp/sdd140-t019-frontend.log`）；唯一失败是 `scripts/i18n/prepare.test.ts` 的默认 off 断言被批量检查脚本注入的 cached 环境污染。未改代码或断言；取消该变量后执行 `env -u SCREENPIPE_I18N_MODE TZ=UTC bun run test`，**exit 0**：Vitest 同为 **580 文件 passed／1 skipped，6484 passed／1 skipped**，Bun **34 文件／414 pass／0 fail**（`/private/tmp/sdd140-t019-frontend-recovery.log`）。两次计数不相加，skipped 不计通过。
- 绑定首轮 `bun run bindings:check` **exit 1**，官方队列已获得 slot，但 PATH 找不到 cargo，未执行测试（`/private/tmp/sdd140-t019-bindings.log`）。补 PATH `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin` 后同官方入口复跑 **exit 0／1 passed**（`-bindings-recovery.log`）；随后补齐同过滤器 `bun run test:tauri tauri_bindings_are_current -- --list`，**exit 0／收集完整名 `specta_bindings::tests::tauri_bindings_are_current` 1 项**，再执行 `bun run bindings:check` **exit 0／1 passed**（`-bindings-list.log`、`-bindings-final.log`）。额外目标的 0 tests 不计通过；没有裸 Cargo／Tauri 回退，绑定与 schemas 无 diff。
- App 执行 `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`、`bun run e2e:coverage:check`、`bun run coverage:core:check`，分别 **exit 0**（`/private/tmp/sdd140-t019-i18n.log`、`-e2e-coverage.log`、`-core-coverage.log`）。i18n 仍为 ja frontend **0/5255**、native **0/347**；zh-CN **4988/5255**、**347/347**，含英文回退告警，不联网补译、不称翻译完整。两类 map 仅校验报告与当前定义一致，不代表执行 E2E 或全部 Rust 用例。
- Web editor 使用现有合成 preview 与隔离 harness：先核对两份共享 `workflow-collection` 源码与 Web 的 file: 副本逐字相同（T018 已冻结安装刷新，本次无共享源码变化），以 `NEXT_TELEMETRY_DISABLED=1 bun run dev --hostname 127.0.0.1 --port 18431` 启动自有服务并轮询 `/preview` 到 HTTP 200；再用 `WORKFLOWS_PREVIEW_URL=http://127.0.0.1:18431/preview WORKFLOW_EDITOR_ARTIFACTS=/private/tmp/sdd140-t019-editor-artifacts-mluxa8hh bun run test:editor`，**exit 0，23 个 RUN／23 个场景 PASS，另 1 条浏览器异常／请求审计 PASS**。日志 `/private/tmp/sdd140-t019-editor.log`、server 日志 `-editor-server.log`；已查看 `inline-workflow.png`，确认实际页面非空。隔离层禁止非同源 HTTP／WS、阻止 service worker，fixture 使用虚构数据；最终审计无异常或意外请求。结束后只终止本次启动的进程组，`PREVIEW_PORT_RELEASED=True`，未干预其他服务。此为 E6 编辑交互／scope 保留旁证，不是原生录制或账户清退证明。
- **T019 的逐例裁决、现行候选命令映射与 E6 本地复验已完成；E7 历史行为验证不是 passed。** terminal 历史材料及私有推理校准仍 blocked，entitlement／企业策略不适用当前门禁，真实私有 AI 脚本未授权 not-run。实际使用的是合成测试与隔离浏览器，未调用真实 Provider、未读取真实 keychain、未运行原生录制或两次进程重启，未替换本机 App、发布或 push；T020–T021 与整体 FR／SC 仍待完成。

### T020：隔离原生安全回归与未完成的运行验收（2026-12-02，macOS arm64）

#### 初始原生批次与入口检查（后续 App 运行另列）

- 被测 HEAD `56edd2b3edfcec18bfae4d028ae222d18cdf9628`，所有测试执行时工作区干净；随后只更新本记录与 `tasks.md`，不改产品代码、测试或生成物。命令 cwd 为本 worktree 的 `apps/screenpipe-app-tauri`，PATH 前置 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin`，设置 `TZ=UTC`，移除 `SCREENPIPE_I18N_MODE`。全部使用官方机器级队列 `bun run test:tauri`，没有裸 Cargo／Tauri 或本地编译回退。
- 下表每组均先执行 `bun run test:tauri <过滤器> -- --list`，核对非零完整测试名，再执行 `bun run test:tauri <过滤器> -- --nocapture`；收集与运行均 exit 0。日志前缀为 `/private/tmp/sdd140-t020-`，每行的 `<标签>-list.log`／`<标签>-run.log` 分别保留完整命令、输出与退出码。

| 过滤器 | 日志标签 | 收集／通过 | 实际覆盖及限制 |
|---|---|---|---|
| `server_core::tests::` | `server-core` | 10／10 | 本地认证、启动存储失败、隐私初始化失败后释放 owner 并保留记录、跨进程恢复锁、端口重试与错误通知；不是 App 启动或真实录制。 |
| `recording::capture_intent_tests::` | `capture-intent` | 2／2 | 暂停意图在 debounce／恢复重建期间保持，安装暂停须显式恢复。 |
| `recording::spawn_lifecycle_lock_tests::` | `lifecycle-lock` | 1／1 | spawn 不等待已占用的 lifecycle lock；不提供真实启动延迟或资源基准。 |
| `recording::shutdown_storage_tests::` | `storage-shutdown` | 3／3 | legacy／hybrid reader drain、storage pin 释放、取消 shutdown 后旧 owner 退出及迁移后重开。 |
| `recording::local_api_auth_tests::` | `local-auth` | 1／1 | managed LAN 场景即使持久化 api_auth 为 false 仍要求 key；不是 HTTP／CLI／SDK／MCP／Pipe 端到端认证矩阵。 |
| `recording::db_wedge::tests::` | `db-wedge` | 6／6 | 恢复预算与通知、过期 generation 拒绝、shutdown 卡住时进入 relaunch 验证决策。 |
| `recording::teardown_tests::` | `teardown` | 3／3 | teardown 成功、错误与超时传播。 |
| `recording::retry::tests::` | `active-retry` | 11／11 | 当前已接入的恢复准入、并发 lifecycle、暂停／退出／cooldown、capture slot 二次检查、临时 DB 持久记录与诊断脱敏。 |

- 汇总为 **37 个唯一测试名 passed、0 failed**，依据实际 `test <完整名> ... ok` 去重并核对各组收集清单；不与 T007／T019／T023 等历史批次相加。`server_core` 的两个嵌套子进程 `1 passed` 输出属于该组测试内部调用，不另计两项；其他测试目标的 `0 tests` 不计通过。结构化结果分别位于 `/private/tmp/sdd140-t020-native-results.json`、`-native-remaining-results.json`、`-active-retry-results.json`。
- 首批在 `bun run test:tauri recording::authorized_start::tests:: -- --list` 得到 exit 0、**收集 0** 后，编排脚本按防假通过规则 exit 2，未执行该组；日志 `/private/tmp/sdd140-t020-authorized-start-list.log`。静态核实 `recording.rs` 未声明 `authorized_start`，该文件的 8 个测试未编入当前目标，不能计 passed，也不能将其简单归为环境 blocked。当前生产恢复路径使用已声明的 `retry`，本次已运行上述 11 项；这不证明两个模块逐项等价或全部旧场景均已迁移。当时将未接入文件作为观察项保留，未为使测试可运行而添加 mod 声明。后续清理复核（2026-12-03）：`7ab7d417976b865868717782ce3139111f8d862c` 已随企业启动链删除其模块声明、`authorization_recovery` 字段和 `resume_enterprise_recording` 调用入口；两个 Cargo manifest 也已无 `enterprise-support`。本轮删除 `apps/screenpipe-app-tauri/src-tauri/src/recording/authorized_start.rs` 这一孤立文件（414 行、8 个当前未编译的测试声明），不重新接线。现行 `retry::admit_logged`／`retry::run`／`lock_intended_capture` 及其测试保持原字节；不声称两套实现等价或全部场景已迁移。已退役的企业登录／策略刷新触发入口不再验收，但通用暂停、退出、并发恢复及 T020 持续采集要求不因此豁免。备份及静态核查记录根为 `/private/tmp/rb-orphan-xddi2lgc/`；删除前文件 SHA-256 为 `f0953377b70e969a501a642c6ebfae477f063b81dd91b32dfc82b89d8b4e871e`。本轮不新增通过计数、不重跑编译或测试；core 覆盖生成器仅扫描所登记的 workspace crates，不含此 `src-tauri` 文件，故不运行或改写其报告。固定历史规格／清单保留原状，T020／T021 仍未完成。
- **跨进程证据限于测试二进制，不是 App 两次重启。** `server_core::tests::recovery_lock_decision_survives_restart_and_support_redaction` 使用 `current_exe` 启动真实测试子进程，对同一临时 DB／锁验证未知远端 owner 不被抢占、锁与 DB 字节不变、可证明死亡的本机 owner 可恢复及脱敏日志；不等于录制 App 的退出、重启、持续采集和恢复。也不与 T007 的 mock app／store 重建混写。
- **单 writer 与热路径仅有局部结构证据。** storage-shutdown 三例覆盖旧 owner drain 与重开，retry 覆盖共享 lifecycle 和 capture slot；没有运行真实 App 的进程／线程／writer 采样，未取得持续录制吞吐、CPU／内存或 token 等待时延数据，不能据此声明运行期无第二 writer、无 token 等待或资源零回归。本地认证仅有 server-core 的 `account_retirement_preserves_local_api_auth` 与 local-auth 一例；本轮未运行 HTTP／CLI／SDK／MCP／Pipe 端到端调用。
- 真实 App harness 可行性只读检查：`git grep -n SCREENPIPE_ACCEPTANCE_ROOT -- apps/screenpipe-app-tauri` 仅命中 `e2e/account-free.e2e.ts` 自身，未发现以该变量衔接的仓内 runner。脚本需要 `results/account-free-*` 专属根、3171／11771／4471 端口、`.api-key`、PID 及外部编排，且 initial 阶段调用 `start_capture`；三个 phase 不会自行完成两次 App 重启。临时数据根不隔离系统 keychain、授权或真实采集，故未自行构造编排器、未启动 App、未执行该脚本或官方 E2E 构建。此处不是构建失败或队列不可用。

#### 后续隔离恢复与 MCP／隐私夹具补充（局部完成，2026-12-02）

- 被测 HEAD `5020ef4ccc708aa96b2441534cca6f6bd7981913`，macOS arm64，开始与结束时 feature 工作区干净、未提交源码 diff 为空。执行时间为 2026-12-02 09:04:00–09:06:49 UTC。本批只运行既有测试，没有新增或修改产品代码、测试、绑定、schemas 或覆盖映射；以下结果不与上述 37 项原生批次相加，也不关闭 T020／T021。
- 证据根为 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/sdd140-t020-isolated-b1sqg9yj`。每条实际命令均由 `/usr/bin/sandbox-exec -f <证据根>/tests.sb` 包裹，使用 Rust 1.98.0 工具链目录 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin` 中的 `cargo` 与 `/Users/pis/.bun/bin/bun`。下表 Rust 命令 cwd 为本 feature worktree 根，MCP 依赖命令 cwd 为 `<证据根>/mcp`；日志路径相对证据根，逐命令退出码与完整参数保存在 `results.json`。
- 隔离：独立 HOME／TMPDIR／XDG 目录，`SCREENPIPE_DATA_DIR=<证据根>/home/synthetic-screenpipe`，`SCREENPIPE_API_URL=http://127.0.0.1:1`，两个上游 API key 环境变量为空；仅允许 loopback 网络并额外拒绝既有服务端口 3030／11435／3031，禁止外网。沙箱拒绝真实用户目录读写（源码、工具链、依赖缓存及必需祖先路径例外）、系统及用户 keychain、凭据服务查询与执行 `/usr/bin/security`。本次自建合成哨兵读取被 `Operation not permitted` 拒绝，`sandbox_probe.blocked=true`；这只验证该自检与隔离措施，keychain 拒绝由沙箱强制，不能证明产品不尝试读取 keychain。

| 实际命令 | 日志 | 退出码／结果 | 日志 SHA-256 |
|---|---|---|---|
| `bun install --offline --frozen-lockfile --ignore-scripts --no-env-file --cache-dir /Users/pis/.bun/install/cache` | `mcp-dependencies.log` | 1；离线缓存缺包，MCP 测试未启动 | `b7fde5be382f71395b99afb83dda51b59ed66f8da5d4192055a6fe1e6e7f6871` |
| `cargo test --offline --locked -p screenpipe-sqlite-recovery --lib -- --list` | `recovery-list.log` | 0；收集 7 个完整测试名，选择以下 3 项执行 | `0b611b7cf9652ac68433c259063c114768087237c5a336f6c8892e725a8e267a` |
| `cargo test --offline --locked -p screenpipe-sqlite-recovery --lib tests::salvages_rows_when_an_index_page_is_corrupt -- --exact --nocapture` | `recovery-run-1.log` | 0；1 passed，6 filtered out | `911bfaeb5f438651e83f75f19947086f1e32a91b412a551176b2f515a9286e3e` |
| `cargo test --offline --locked -p screenpipe-sqlite-recovery --lib tests::refuses_to_overwrite_a_prior_candidate -- --exact --nocapture` | `recovery-run-2.log` | 0；1 passed，6 filtered out | `6df05b56ea00fd81373f48c8c4bdbc316c66f3a49a8c6e7e2a6373f52c5f1a28` |
| `cargo test --offline --locked -p screenpipe-sqlite-recovery --lib tests::linked_readonly_source_recovers_committed_wal_without_changing_original_triplet -- --exact --nocapture` | `recovery-run-3.log` | 0；1 passed，6 filtered out | `4ec3eac38f5d17ec2c187ce9c05952c2ea24f77f63fb3cae0537af9bd7b44f15` |
| `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests:: -- --list` | `privacy-list.log` | 101；链接失败，未取得测试收集清单，未执行用例 | `c45740f6a8a19ad12254e87d07e9755156a44fea50f829ab5b3692e6eae906e8` |

- **恢复工具层 3 个唯一测试名 passed、0 failed**：损坏合成索引页后恢复 200 行且 `integrity_check=ok`；从只读源恢复仅在 WAL 中的已提交行，四种 shm／输出失败组合均保持原 db／wal／shm 字节不变；拒绝覆盖已有候选文件。只使用临时合成数据库，不是 App 在坏库上的启动恢复路径，也不证明真实录制数据库升级／回退保真。
- **MCP blocked／业务测试 not-run**：仅把该 HEAD 的 63 个已跟踪 MCP 文件复制到隔离目录；离线安装因 `@modelcontextprotocol/sdk`、`vitest` 等缺少缓存而 exit 1，没有改锁、联网补依赖或向仓库安装依赖，worktree 的 MCP `node_modules` 仍不存在。副本 `bun.lock` 与源码清单哈希一致。拟执行的 `authenticates upstream independently of the MCP bearer: $name` 是一个参数化用例的四个分支（local API key／API key fallback／missing upstream key／invalid upstream key），本批未执行任何分支；不能记为 MCP 认证通过，也不补齐 CLI／SDK 认证矩阵。
- **后续 MCP 显式 registry 离线尝试（2026-12-02，认证用例仍未执行）**：以下两次使用干净 HEAD `e3c75f1a3a61901225169d4c55d38039a3b8b96f` 的 63 个已跟踪 MCP 文件副本，不改写上述 `5020ef4cc` 批次结果、不增加任何通过计数。源码清单 SHA-256 均为 `32e803cbf463b3867ba34c98b251d9a4bbcf27791463833145aa89a2a38f47f6`，副本和源码 `bun.lock` SHA-256 均为 `7ee3d2a8413c2d03972c81c097e26b104faba964654761a57074b2408bb9a084`。
  - 第一次证据根 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/sdd140-t020-mcp-offline-registry-enzvwv_l`，10:13:03 UTC。执行 `python3 -I <证据根>/run-mcp.py`，编排 exit 1；我新增的 `(remote ip "127.0.0.1:*")` 不符合本机沙箱语法，probe exit 65，报 `sandbox-exec: host must be * or localhost in network address`，`sandbox_probe.blocked=false`、`steps=[]`。这是编排脚本错误，依赖安装与认证测试均未执行，不是产品断言失败或依赖解析失败。`results.json` SHA-256 为 `32bb4a11526c86bc22318597f3fde603964cc30c58ff36dff1abdc14400827ed`，`run-mcp.py` 为 `3707b212dd7f88c155de124bff38f28fcc1c877a2197ba10276f2edeb10e61f0`，`tests.sb` 为 `ff846f36a486e9b8a21847375b936a52c64d53604a52d1397bec5cc4598f0f45`；旧脚本与收据保留，不覆盖。
  - 第二次新证据根 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/sdd140-t020-mcp-offline-registry-v2-mryf29pq`，10:18:06–10:18:07 UTC。只移除不受支持的数字主机规则，保留 `localhost:*` 回环、3030／11435／3031 拒绝及外网／真实数据／keychain 隔离；合成哨兵读取得到 `Operation not permitted`，`sandbox_probe.blocked=true`。该自检不证明全部规则逐项有效，也不证明产品不尝试读取 keychain。
  - 第二次从 feature worktree 根执行 `python3 -I <第二次证据根>/run-mcp.py`，编排 exit 1。唯一依赖步骤由 `/usr/bin/sandbox-exec -f <第二次证据根>/tests.sb` 包裹，以 `<第二次证据根>/mcp` 为 cwd，实际命令 `/Users/pis/.bun/bin/bun install --offline --frozen-lockfile --ignore-scripts --no-env-file --registry=https://registry.npmmirror.com --cache-dir /Users/pis/.bun/install/cache`；exit 1、未超时，`mcp-dependencies.log` 仅报告 Bun 版本及 `error: --offline: "zod" is not in the cache`，日志 SHA-256 为 `dffe4445e289d861c3704d9e8654dd889a221c421ccf4986f81aafd4e6f9bd57`。显式指定 registry 未解决离线依赖缺口；不能再把「registry 不匹配」写成已确认根因。
  - 第二次 `results.json` SHA-256 为 `bde61dfde549ffe42ecd43be55375eea348f5c177216e64e5a6abf6999ddde48`，`run-mcp.py` 为 `69c93386b1defee7f58c08670104343ced695048fe0c91ecd7f1518d3f09e597`，`tests.sb` 为 `99d1512ce90442a7dbbbb991338c2915a463341ad831a7c55909c7458fc74ed6`。两次收据及脚本／profile／源码清单／锁文件／日志哈希均已核对，开始与结束 HEAD 相同、工作区干净，`source_unchanged`、`copied_source_unchanged`、`source_node_modules_absent` 均为 true；证据根位于 TMPDIR，可能被系统清理。
  - 两次 `verified_branches=[]`、`passed=false`；一个参数化认证用例的四个分支全部 not-run，MCP 仍在依赖准备阶段 blocked。未联网补包、修改锁文件或向仓库安装依赖，不再追加重试；未启动或操作旧 App、未重跑安装预检，也未处理待决 rebrand worktree。CLI／SDK 与完整跨接口认证矩阵仍未验收，T020／T021 保持 `[ ]`。
- **PII 释放 HTTP 夹具 blocked／not-run**：收集阶段 relink 失败，日志明确 `ort-sys` 未配置本地 ONNX Runtime、offline 不下载预编译库、未设置 `ORT_LIB_PATH`，并报 `_OrtGetApiBase` 未定义；这是本次构建环境缺少链接配置，不是已执行用例的断言失败，也不是已证实的沙箱权限问题。没有移除 offline、下载二进制、修改特性或改用旧测试二进制。`routes::privacy_release::tests::sqlite_http_privacy_release_e2e` 与 `routes::privacy_release::tests::hybrid_http_privacy_release_e2e` 均未执行；即使将来通过，也只提供合成 HTTP 释放门控／缓存撤回等证据，不替代脱敏质量或 App 级 ONNX／CoreML 协同验收。
- 收据／编排校验：`results.json` SHA-256 `4125c23048c5e7dd1304b932473ab755bbf52b6b827f2d393bf20283383292ff`；`run-isolated.py` 为 `e9629149e16fe451b3a2ae34a748c412fb13e67d408cc6cb197e4b9905e0fb30`；`tests.sb` 为 `f5598fbb8794cc44d721a95798f4d2b2300581ff885e487609b796eecf0c28ec`；`mcp-source-manifest.json` 为 `32e803cbf463b3867ba34c98b251d9a4bbcf27791463833145aa89a2a38f47f6`。六份命令日志均核对哈希，编排进程 exit 0 只表示已完整留存结果，不代表所有检查通过；临时目录可能被系统清理。
- 本批净增量仅为三个恢复工具测试通过与两组有原因的 blocked。未启动桌面 App、未重跑安装预检或改变旧 App 采集状态；授权持续采集、运行期 writer／资源观测、完整故障及跨接口认证矩阵、完整档案与撤回后运行仍未完成，Windows／Linux blocked，T020／T021 保持 `[ ]`。

#### 后续 PII 释放 HTTP 本地静态链接重试（局部完成，2026-12-02）

- 被测 HEAD `a26b4d080f65a42d7ccf49f41d9ed9e06c9fa6f0`，macOS arm64；2026-12-02 09:38:17–09:41:28 UTC，开始与结束时 feature 工作区干净，源码 diff 为空。本批只重试既有的两个测试，不修改产品代码、测试、Cargo 特性、锁文件、绑定、schemas 或覆盖映射；不与上述 37 项原生批次或恢复工具批次相加。前批收集 exit 101／用例 not-run 的历史记录保留，本次成功不改写前批结果。
- 新证据根为 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/sdd140-t020-privacy-local-8uambcjk`。将本机已缓存的 `libonnxruntime.a` 复制到 `<证据根>/ort-lib/`，复制前后 SHA-256 均为 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`，73,696,536 字节；设置 `ORT_LIB_PATH=<证据根>/ort-lib`、`ORT_SKIP_DOWNLOAD=1`、`CARGO_NET_OFFLINE=true`。`ort-sys` 通过其既有本地静态链接分支重建测试目标，不新增或修改特性，不联网下载库，不使用旧测试二进制代替当前 HEAD 的 Cargo 构建。
- 从 feature worktree 根执行 `python3 -I <证据根>/run-privacy.py`，编排 exit 0。下表每条命令均由 `/usr/bin/sandbox-exec -f <证据根>/tests.sb` 包裹，使用 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin/cargo`，cwd 为该 feature worktree 根；日志路径相对证据根。先 list 核对恰好两个完整名，再逐项 exact 执行；不以过滤后的 `0 tests` 计通过。

| 实际命令 | 日志 | 退出码／结果 | 日志 SHA-256 |
|---|---|---|---|
| `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests:: -- --list` | `privacy-list.log` | 0；恰好收集以下两个完整测试名 | `997748c8f95b9653de9967c426f244b26d8b3492ee282b1c63ce6f646c384f8f` |
| `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests::sqlite_http_privacy_release_e2e -- --exact --nocapture` | `privacy-run-1.log` | 0；1 passed、0 failed、1714 filtered out，测试耗时 0.26s | `c01f4cf5b80aa6e21cdd53517031925ba69e666859415353952bb649749e19c3` |
| `cargo test --offline --locked -p screenpipe-engine --lib routes::privacy_release::tests::hybrid_http_privacy_release_e2e -- --exact --nocapture` | `privacy-run-2.log` | 0；1 passed、0 failed、1714 filtered out，测试耗时 0.41s | `934acb39ed16e429644aa923ff3c51a757f6d1b91360912390db0a14c1398bd8` |

- **两个唯一测试名 passed、0 failed，仅为合成 HTTP 释放门控局部证据。** 两例使用真实临时 SQLite／hybrid 数据库、`SCServer` router、`127.0.0.1:0` HTTP 服务、合成文本／像素及禁用的音频采集；文本 `Detector` 只把 `SYNTHETIC_SECRET` 替换成 `[PRIVATE]`，`ImageDetector` 返回固定 bbox，不调用真实检测模型。断言覆盖未释放图像／raw SQL 等接口返回 503、搜索／活动记录不泄漏未释放文本、音频豁免、读请求不调用检测器、源图替换与 policy 变更使旧缓存失效、撤销后 warm cache 不绕过释放检查，以及门控开启时仍可写入合成 frame。不是脱敏质量验收，不是真实模型验收，也不是 App 级 ONNX／CoreML 协同验收；测试能链接 ONNX 不等于运行了 ONNX 推理。
- 隔离保持独立 HOME／TMPDIR／XDG、合成 `SCREENPIPE_DATA_DIR`、`SCREENPIPE_API_URL=http://127.0.0.1:1` 及空上游 API key；仅允许 loopback 且额外拒绝 3030／11435／3031，拒绝外网、真实用户目录读写（源码／工具链／依赖缓存及必需祖先例外）、keychain／凭据服务与 `/usr/bin/security`。库已复制到证据根，未增加读取真实用户 ONNX 缓存的沙箱例外，并拒绝写入复制库目录。合成哨兵读取被 `Operation not permitted` 拒绝，`sandbox_probe.blocked=true`；该自检不是对所有隔离规则的逐项测试，keychain 拒绝仍由沙箱强制，不能证明产品不尝试读取 keychain。
- 产物核验：`results.json` SHA-256 `18eb06b29df120e24bf50fc55ae4f8ff3adc7f1697616ec83bbdc17a89be79c7`；`run-privacy.py` 为 `aec910bf9a2cd5c9c3fb38da73da33c26138de719fa2647e15657842c591dac5`；`tests.sb` 为 `b04b3153687b3e7e407c528fb6a67436b0fe512ced351139f75e5435e904b782`；被测 `Cargo.lock` 为 `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece`。三份日志哈希及实际 `test <完整名> ... ok` 均已核对，收据 `passed=true`、`source_unchanged=true`，复制库最终哈希不变；证据根位于 TMPDIR，可能被系统清理。
- 本批净增量仅为两个既有合成 HTTP 释放门控用例通过；MCP 四个参数化分支未在本批执行，原 blocked 记录不变，CLI／SDK 与完整跨接口认证矩阵仍未关闭。未启动桌面 App、重跑安装预检、改变旧 App 采集状态、合并或清理待决 rebrand worktree；授权持续采集、运行期单 writer／资源、完整故障矩阵、完整档案及撤回后运行仍缺，Windows／Linux blocked，T020／T021 继续 `[ ]`。

#### 后续 CLI 本地 HTTP 认证（局部完成，2026-12-02）

- 被测基线 HEAD `c3d04a9eeee1e976ac3cb3004ace0d58b20f3b6e`，macOS arm64；2026-12-02 13:01:13–13:04:27 UTC。本批不是干净 HEAD 的重跑：工作区另有新增的 `crates/screenpipe-engine/tests/cli_local_auth.rs`（SHA-256 `b035eaa47e19e4249d9924f29d6349ae27bbada3e45976db17f732f1e56a9359`）与手工登记该文件的 `docs/coverage/core-engine-map.json`（`77500d91a3bee7d879fc66ff488973977ca85ae9f44e02c4c0c46c9c08a43a3b`）。测试运行前后两文件、锁文件、HEAD 及工作区状态一致；未修改产品代码。
- 证据根 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/sdd140-t020-cli-auth-ife21t6q`；运行 `python3 -I <证据根>/run-cli-auth.py`，编排 exit 0。以下命令的 cwd 为 feature worktree 根，使用 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin/cargo`，均由 `/usr/bin/sandbox-exec -f <证据根>/tests.sb` 包裹；日志路径相对证据根。

| 实际命令 | 日志 | 退出码／结果 | 日志 SHA-256 |
|---|---|---|---|
| `cargo test --offline --locked -p screenpipe-engine --test cli_local_auth -- --list` | `cli-auth-list.log` | 0；恰好收集 `cli_star_list_preserves_local_api_auth_over_real_http`，1 test、0 benchmarks | `37f44a86b1b0d9c54838d84026e43eeb1a162ccedc2020acc0485f350b4b321f` |
| `cargo test --offline --locked -p screenpipe-engine --test cli_local_auth cli_star_list_preserves_local_api_auth_over_real_http -- --exact --nocapture` | `cli-auth-run.log` | 0；1 passed、0 failed、0 filtered out，测试耗时 2.29s | `506adc654732ece1de08a827e9c1b464d4f9ad62d7d21e6eca8e61b0423fdf7e` |

- **只补 CLI→本地 HTTP bearer 与 key 门控这一条路径。** 用真实 `screenpipe star list --limit 1 --offset 0` 子进程请求真实 `SCServer` router 的 `127.0.0.1:0` 临时监听地址，数据库与 starred session 均为合成；音频、timeline 与 mDNS 禁用。子进程 `env_clear()` 后只注入隔离 HOME／TMP／XDG／数据目录及该临时 URL，不改测试进程全局环境。正确、错误、缺失 `SCREENPIPE_LOCAL_API_KEY` 时，旁观中间件分别确认真实 HTTP 200／403／403、精确 URL 和 bearer，成功只返回合成 session、失败不返回该 session 或回显 key，且未创建 CLI 默认数据目录。未调用 `auth token` 或 OS vault；不覆盖其他 CLI 命令或 resolver 来源优先级。403 与既有服务端行为一致，不等于 `contracts/retirement.md` 规划的 401 已满足。
- 隔离沿用独立 HOME／TMPDIR／CARGO_HOME、离线依赖与复制的本地 ONNX 静态库（SHA-256 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`）、`ORT_LIB_PATH`／`ORT_SKIP_DOWNLOAD=1`；拒绝真实用户数据／keychain／凭据服务与外网，仅允许 loopback 且额外拒绝 3030／11435／3031。合成哨兵被 `Operation not permitted` 拒绝，`sandbox_probe.blocked=true`；这不是所有沙箱规则的逐项验收，也不证明产品不尝试访问 keychain。
- 产物核验：`results.json` SHA-256 `4ca850872bb9696617406d287f84e75ec23138310e4f1b5edb4e959f06fb8c03`，`run-cli-auth.py` 为 `9697e87f69d7ac413282d5f1f6d32a5064defd0e9d0faf139b6b223dd9146cb6`，`tests.sb` 为 `0e980567a01ded4f7115bd8425a1c9d02eaa5c867c03bfca3768a4e9952ef0b0`，`source-manifest.json` 为 `8fed9961e020dd3495d127fde60d229096d1c5fcc398817a7d940e7352ffb530`，`source.patch` 为 `cf2b81773583ded2faf69cadb62b9750d2baf317caacee3abc7cc03ad7cb8191`。该 patch 只含当时已跟踪文件差异，新增测试另由同目录 `cli_local_auth.rs` 副本与上述文件哈希固定。日志实际通过行及哈希均已核对，`passed=true`、`source_unchanged=true`；TMPDIR 证据可能被系统清理。
- 后续覆盖检查在 `apps/screenpipe-app-tauri` 执行 `bun --no-env-file run coverage:core` 与 `bun --no-env-file run coverage:core:check`，均 exit 0；日志 `coverage-core.log`／`coverage-core-check.log` 的 SHA-256 分别为 `520b05c7a6b0fc9ef98b0ba14bb5439034f69716c9331c3af5ce8688690c60b2`／`2ab1a2ab3ae326206894b6c7afac758aa68c9013677c0d066d92f4e81ab9ef3c`，独立收据 `coverage-checks.json` 为 `69631e804d0709af7b3274a42e4f60077522798efd7957b79c184d4fb8304563`。使用既有生成器更新 `docs/coverage/CORE.md`，映射文件 412→413、active blocks 3967→3968、declared blocks 4168→4169；这是静态声明计数，不是执行数或三平台通过，本批没有先执行一次 stale check。
- SDK 范围复核：`packages/sdk/package.json` 的入口为 `index.js`，`Cargo.toml` 为 NAPI `cdylib`，绑定本地 `screenpipe-recorder` 录制原语；源码检索未发现 HTTP bearer／API key 消费面。因此该包的 **HTTP 认证项不适用**，不虚构 HTTP 客户端责任，也不据此宣称 SDK 原生录制或其他验收已完成。MCP 四个参数化分支仍 not-run／blocked，不追加离线重试；Pipe 与其他接口／CLI 路径的完整认证矩阵仍未关闭。
- 本批 1 个用例不与 37 项原生批次、恢复工具 3 项或 PII 2 项相加作为完整验收。未启动／替换桌面 App、重跑安装预检、改变旧 App 采集状态或处理其他 worktree；授权持续采集、运行期单 writer／资源、完整故障矩阵、完整合成档案及撤回后运行仍缺，Windows／Linux blocked，T020／T021 保持 `[ ]`。

#### 后续 Pipe／workflow 认证路由复跑（局部完成，2026-12-02）

- 被测 HEAD `cc0d6af43c2bf7511448785ba78743a859b7b214`，macOS arm64，2026-12-02 14:10:05–14:14:33 UTC；运行前后工作区干净、HEAD 与锁文件未变。本批复用两个既有测试文件，不新增或修改测试、产品代码及覆盖映射；安装路由用例已在 T009 通过，本次属于隔离复跑，不计新增目标通过。
- 证据根 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/sdd140-t020-pipe-auth-4sqllu0r`；运行 `python3 -I <证据根>/run-pipe-auth.py`，编排 exit 0。以下命令 cwd 为 feature worktree 根，使用 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin/cargo`，由 `/usr/bin/sandbox-exec -f <证据根>/tests.sb` 包裹，日志路径相对证据根。

| 实际命令 | 日志 | 退出码／结果 | 日志 SHA-256 |
|---|---|---|---|
| `cargo test --offline --locked -p screenpipe-engine --test pipe_store_auth_test -- --list` | `pipe_store_auth_test-list.log` | 0；恰好收集 `explicit_install_requires_local_auth_on_the_real_server_router`，1 项 | `3bdc36bcb93bbbc3402789b3474d45ef639a7703be5bcacbc2718afab03d1dc7` |
| `cargo test --offline --locked -p screenpipe-engine --test pipe_store_auth_test explicit_install_requires_local_auth_on_the_real_server_router -- --exact --nocapture` | `pipe_store_auth_test-run.log` | 0；1 passed、0 failed、0 filtered out，0.11s | `2c074c881315a677c2b058602e6a1805af07a3fa2909736ece2bd24407511734` |
| `cargo test --offline --locked -p screenpipe-engine --test workflow_catalog_contract_test -- --list` | `workflow_catalog_contract_test-list.log` | 0；恰好收集 `workflow_catalog_api_reads_desktop_store_and_enforces_access` 与 `workflow_catalog_retains_automation_evidence_after_parquet_migration`，2 项 | `d452e87903547a182e21b43d7ad3623e085ec0eb71a9b8d0e2e86c059f0d62a9` |
| `cargo test --offline --locked -p screenpipe-engine --test workflow_catalog_contract_test workflow_catalog_api_reads_desktop_store_and_enforces_access -- --exact --nocapture` | `workflow_catalog_contract_test-run.log` | 0；仅所选 SQLite 用例 1 passed、0 failed、1 filtered out，0.14s；Parquet 变体本批 not-run | `54b0d51cbbe94a7552aa3e35abaeea4761e8e244ef3c71ec9debdedddfdc1e03` |

- **路由级范围。** 两项均装配真实 `SCServer::try_create_router()`、disabled audio 与临时合成数据库，以进程内 `router.oneshot` 发请求，不监听真实 App 端口。安装用例带临时 PipeManager，但不运行任务：POST `/pipes/store/install` 无 key／错误 key → 403，正确本地 key → 400 `explicit_source_required`；旧 `/pipes/store` → 404，`/health` → 200，任务目录未创建。workflow 用例验证本地 key 查询 200、无 token 的 `/workflows` 403；手工注册的 `sp_pipe_workflow_test` 取得 `capture_access_denied` 降级结果，scoped pipe token 请求 `/workflows` 为 403。前者只断言响应体，未单独断言该详情请求的 HTTP 状态，不能据此宣称 pipe token 的 200 契约。另覆盖合成帧身份不匹配、历史策略、坏 catalog 503 及发布失败后草稿可重试；Parquet 迁移变体只收集、未执行。
- **未覆盖的执行链。** 不是真实 App 验收，没有启动 Pipe 执行器或模型、没有让真实任务子进程携带认证执行，也未验证 token 注册／撤销的完整生命周期、环境注入、voice 触发器或陈旧 token 分支。本批不能把其他原语／提示词测试的源码存在当作已复跑通过，更不能替代授权持续采集、两次采集恢复重启或运行期单 writer／资源观测。
- 隔离使用独立 HOME／TMPDIR／CARGO_HOME、离线依赖及复制的本地 ONNX 静态库（SHA-256 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`），设置 `ORT_LIB_PATH`／`ORT_SKIP_DOWNLOAD=1`；沙箱拒绝真实用户数据、keychain／凭据服务及外网，仅允许 loopback 并额外拒绝 3030／11435／3031。合成哨兵被 `Operation not permitted` 拒绝，`sandbox_probe.blocked=true`；不将单个哨兵自检当作所有规则的逐项验证或产品从不尝试访问 keychain 的证明。
- 日志与产物哈希已核验，`passed=true`、`source_unchanged=true`；两文件另行核验与 manifest 一致：`crates/screenpipe-engine/tests/pipe_store_auth_test.rs` 为 `4be3cf4c3eec769b31507b25b3721cfaff8d9258e0caaf45214a74dab204a87d`，`crates/screenpipe-engine/tests/workflow_catalog_contract_test.rs` 为 `809fa6c61adf9b2a123009088539f786843023bda69c16e080a5882324c12fd7`。`results.json` SHA-256 `6fb7e4936e64f12072dbba3bc5164381cf96374e060cd59d71ea2e0d3f457eae`，`source-manifest.json` 为 `b12f9db906e0252e361f0817dc1ef82fb5bc20511e846672fe398fe00cf0b9d5`，`run-pipe-auth.py` 为 `072c33d48b921d8e9cd2c06852649c49d2eec5d22dae80d4a9552efb94a58f2e`，`tests.sb` 为 `6b2c8b820937c6689721947e8222f0eac409c5a35441e6dc68cd9704407c2bbd`；TMPDIR 证据可能被系统清理。
- 覆盖仅执行 `(cd apps/screenpipe-app-tauri && bun --no-env-file run coverage:core:check)`，exit 0；未重生成报告。`coverage-core-check.log` SHA-256 `2ab1a2ab3ae326206894b6c7afac758aa68c9013677c0d066d92f4e81ab9ef3c`，`coverage-checks.json` 为 `ff256573643395abf43cf504b57abbecdd8e56ac75a7416957c3313f11fb4acf`。`CORE.md`／`core-engine-map.json` 哈希前后分别保持 `c25dbb9192cb367fe3fe8539454be49f7242a8fa023274163bd8cde446cb5a0c`／`77500d91a3bee7d879fc66ff488973977ca85ae9f44e02c4c0c46c9c08a43a3b`，静态声明计数未变，不代表三平台执行。
- 认证矩阵现状：HTTP 已有 no-capture 车道的 403／403／403／200，CLI 有 `star list` 的真实 HTTP 局部证据，Pipe 有上述安装／workflow 权限路由的既有测试复跑；SDK 的 HTTP 认证项不适用，MCP 四分支仍 not-run／blocked，完整矩阵未完成。403 与既有行为一致，不等于规划 401 已满足。本批两项不与 37 项原生、恢复工具 3 项、PII 2 项或 CLI 1 项相加作为整体验收；未操作已安装 App、重跑安装预检或改变采集意图，T020／T021 保持 `[ ]`。

#### 后续 Pipe token 生命周期验证尝试（2026-12-03，编译／前检 blocked）

- 源码基线为 `aa7ca89809d7e8082d7cb6f358344affd518027c`；独立分支 `fix/rebrand-pipe-token-lifecycle` 另有未跟踪测试草稿 `crates/screenpipe-engine/tests/pipe_token_lifecycle.rs`，SHA-256 `5a566eed676ab9b335384129881183ff23868a9279bbc81f54f6db0f3ef9c596`。草稿拟以真实 PipeManager 手动运行、token 注册／异步撤销及 SCServer 进程内路由验证生命周期，仅模型执行由闸门 mock 替代；这些是待验证断言，不是已执行结果。未提交草稿，未登记覆盖映射。
- 本批三个选定目标为：engine 集成测试 `real_pipe_run_registers_scoped_tokens_and_revokes_them_after_completion`；core 既有测试 `agents::pi::tests::workflow_normal_tools_use_scoped_auth_and_the_configured_recorder_port` 与 `agents::acp::executor::tests::scheduled_task_runtime_uses_the_scoped_token_and_remembers_provider_sessions`。后两项仅拟验证执行器配置，不拼接成真实任务子进程认证验收。
- 首轮证据根 `/private/tmp/rb-pipe-life-7gef3j9m/`；实际运行 `python3 -I <证据根>/run-lifecycle.py`，编排 exit 1。2026-12-03 04:15:15–04:17:00 UTC，首条命令在上述独立 worktree 根、由 `sandbox-exec -f <证据根>/tests.sb` 包裹执行：`cargo test --offline --locked -p screenpipe-engine --test pipe_token_lifecycle real_pipe_run_registers_scoped_tokens_and_revokes_them_after_completion -- --exact --list`，**exit 101**。`whisper-rs-sys v0.15.0` 的 CMake／ggml 依赖构建调用 sccache 后报 `Operation not permitted (os error 1)`；目标测试未完成编译，**0 收集、0 执行、0 passed**，不是已确认的产品红测或测试代码编译错误。后两项命令未运行。具体被拒绝的系统调用未确认。
- 首轮使用独立 HOME／TMPDIR／CARGO_HOME、离线依赖、worktree 自有 target 与复制的本地 ONNX 静态库，沙箱拒绝网络、真实用户数据及 keychain／凭据服务；合成哨兵拒读自检通过，但不代表所有隔离规则均已逐项验证。`results.json` SHA-256 为 `141b77dde635dcc54ac194ea96b4f1b859d87678545a5fc0e1c7898e13b4870b`，`1-list.log` 为 `4a672946fcb7e04d46c713b0517a1f56602f1b52b5bdde4b7c3aa566535ae0ec`，`source-manifest.json` 为 `004abd3a89c9b4e7fcd9c621871c6a3a68b0d2aebaf52d65d72a254f8b2a391f`，`blocked-disposition.json` 为 `b7ace0bebcc8c21d0007b9f6e32ac6652ae97f7bed9068139cccbf3374ee5f83`；首轮收据未覆盖、脚本未重跑。
- 用户随后仅批准编译阶段连接现有本机 sccache，测试执行保持原隔离，不禁用缓存、不启动第二个服务，若仍失败则停止。**本次获准的前提不成立**：2026-12-03 06:21:54 UTC，配置端口 `4226` 无监听，未发现 sccache 进程；TCP 连接返回 `[Errno 61] Connection refused`，`nc -z -w 2 127.0.0.1 4226` exit 1。因此停在编译前检查，未调整沙箱或再次运行 Cargo；本轮 **0 编译、0 收集、0 执行、0 passed**。这是当时的前检采样，不能追溯证明首轮 EPERM 根因，也不代表服务此后状态。
- 新收据 `/private/tmp/rb-pipe-life-v2-preflight-iq9navoy/preflight-results.json`，SHA-256 `0897243fb6a9d007f160dd8e47fca6bd329fd6a9582eaee79d2fca34fe2c1c41`；保存时核对六个源码文件、Cargo.lock、ORT、主线状态、受保护研究文档与首轮证据均未变。临时目录证据可能被系统清理。本切片仅固化上述阻塞事实，不提交未编译验证的草稿、不启动／重启缓存、不禁用缓存、不操作已安装 App、不读取真实录制或凭据、不重跑安装预检；不增加通过计数，T020／T021 仍 `[ ]`，A/B 整体验收未完成。

#### 后续 Pipe token 生命周期分阶段验证（2026-12-03，局部通过）

- 本节更新上文的草稿／覆盖登记状态，保留此前两次阻塞及其收据：测试已提交为 `eacc059fba7ab34795b0f5294ba31c8334288844`，经 `--no-ff` 合入 `Master@98727994b1d93562fb2eaaf86eecb89e98d2e7e1`。切片仅含 `crates/screenpipe-engine/tests/pipe_token_lifecycle.rs`、覆盖映射和生成报告，未改生产代码；T020／T021 仍 `[ ]`。
- 被测基线 `aa7ca89809d7e8082d7cb6f358344affd518027c` 加当时未跟踪的测试文件，文件 SHA-256 `5a566eed676ab9b335384129881183ff23868a9279bbc81f54f6db0f3ef9c596`，提交时字节未变。2026-12-03 06:58:29–07:03:26 UTC，在 `fix-rebrand-pipe-token-lifecycle` worktree 根执行 `python3 -I /private/tmp/rb-pl3-pc7458bw/run-staged.py`，外层持有共享 `build.lock`；编排最终 exit 1，**三目标中两项各通过 1 项，第三项零收集，整批 `passed=false`**。
- 用户另行批准后，仅启动配置中的唯一 `4226` sccache 服务，启动和工作树范围校验通过，未启动第二个服务或禁用缓存。编译与执行使用不同 `sandbox-exec` 调用：`compile.sb` 仅放行缓存端口，`execution.sb` 禁止全部网络；保持独立 HOME／TMPDIR／CARGO_HOME、离线依赖、自有 target、复制的本地 ORT 和真实数据／keychain 拒绝规则。探针实测编译阶段 4226 可连，3030／11435／4227 均被拒（errno 1）；执行阶段上述四端口全部被拒（errno 1），两阶段合成哨兵拒读自检通过，不代表全部规则逐项验证。
- 下表的 Cargo 为 Rust 1.98 工具链绝对路径；`<E>` 为 `target/debug/deps/pipe_token_lifecycle-66f57d10fd69d129`，`<C>` 为 `target/debug/deps/screenpipe_core-fcb7c4d0338ee664`。编译使用 `compile.sb`，直接调用二进制收集／执行使用 `execution.sb`；`--no-run` 不计为测试通过。

| 步骤 | 实际命令（省略 worktree 绝对前缀） | 结果 |
|---|---|---|
| engine 编译 | `cargo test --offline --locked -p screenpipe-engine --test pipe_token_lifecycle --no-run --message-format=json` | exit 0 |
| 生命周期收集 | `<E> real_pipe_run_registers_scoped_tokens_and_revokes_them_after_completion --exact --list` | exit 0，恰 1 项 |
| 生命周期执行 | `<E> real_pipe_run_registers_scoped_tokens_and_revokes_them_after_completion --exact --nocapture` | exit 0，1 passed／0 failed，0.13s |
| core 编译 | `cargo test --offline --locked -p screenpipe-core --lib --no-run --message-format=json` | exit 0 |
| Pi 配置收集 | `<C> agents::pi::tests::workflow_normal_tools_use_scoped_auth_and_the_configured_recorder_port --exact --list` | exit 0，恰 1 项 |
| Pi 配置执行 | `<C> agents::pi::tests::workflow_normal_tools_use_scoped_auth_and_the_configured_recorder_port --exact --nocapture` | exit 0，1 passed／0 failed／718 filtered out |
| ACP 配置收集 | `<C> agents::acp::executor::tests::scheduled_task_runtime_uses_the_scoped_token_and_remembers_provider_sessions --exact --list` | exit 0，`0 tests, 0 benchmarks`，未执行 |

- 生命周期用例以 `agent: acp`、`deny Api(GET /search)` 和临时合成 SQLite 驱动真实 PipeManager 与进程内 SCServer，仅模型执行由闸门 mock 替代。两轮断言执行前 token 已注册、权限拒绝命中、正常结束撤销后认证开启返回 403、认证关闭按既有语义回落普通请求，以及下一轮不复活旧 token；不证明 TTL、严格撤销时限、异常／超时／取消／崩溃清理、竞态或负载。Pi 用例仅验证配置，不证明真实任务子进程发出带 token 的 HTTP 请求。
- 第三项零收集是编排目标选择错误：`agents::acp` 受 `acp` feature 门控，core 默认仅 `security`，本轮 `--lib` 未传 `--features acp`；不是产品断言失败。按本轮停止边界未追加 feature 重编译，未将两项通过改写为整批通过。首轮 EPERM 的具体系统调用仍未确认，本轮编译成功不追溯证明其根因。
- 证据根 `/private/tmp/rb-pl3-pc7458bw/`，可能被系统清理。`results.json` SHA-256 `5ed952f221f10363f2bd58a1d2434e7ae330ab6a40b05bfe5cd351f2cc8fd3e9`，`partial-disposition.json` 为 `3354ea7e61b311fe323f0635553dc0a39a682c1fe731f892588d45bdb0358a45`，`1-run.log` 为 `0f13c760bb4cc094810e7b9e83b28c43b9f55de4dd2c1291955d297f2fff76bd`，`2-run.log` 为 `d46b20296ff5f1761853052363c55de4b78eeecca807ed00cb3a5cd26db4b94d`，`3-list.log` 为 `414c144fa67f1df75f7b14a69af5641637772e81c4c3fa0a171e3228adbb922e`；逐步命令、时间、二进制及其余日志哈希均在收据内核验。
- 提交前 `rustfmt --check` exit 0。静态覆盖生成首轮因编排 PATH 漏 Bun 目录 exit 127，原失败收据保留；仅补 PATH 后，`bun --no-env-file run coverage:core`、`coverage:core:check`、`git diff --check` 均 exit 0，未重编译或重跑测试。`landing-checks-v2.json` SHA-256 `7e0d7f14a159a356b2dfad1c28b0dcdcaf654a952c55ad923c6c1faa67296871`；映射文件 413→414、active 声明 3970→3971、declared 4171→4172 仅为静态计数，不代表执行数或三平台通过。合并核验收据 `slice-merge-results.json` SHA-256 `31172f79a1326169f28823edffda45847e7acba5c4d6782c1fc8e58d98f736a2`，源分支指针、受保护文档及既有任务勾选状态保持不变。
- 本次构建锁已释放，已通知并行会话；共享缓存未被本会话停止或重启，此后存活状态未重复探测。未操作已安装 App、未重跑安装预检、未访问真实录制或凭据、未 push／发布；本批不与历史测试数相加作为完整矩阵，T020／T021 与 A/B 整体验收仍未完成。

#### 场景／平台状态（后续 App 证据见下）

| 场景／平台 | 当前状态与缺口（后续 App 证据见下） |
|---|---|
| macOS arm64 真实 App 无产品 token 启动、两次正常重启 | **no-capture 车道 passed**；三个真实 PID、同一合成根、正常 exit 0，不等于授权持续采集恢复。 |
| macOS arm64 授权持续采集写入／查询、运行期 writer／资源／token 等待观测 | **not-run**；合成历史查询和 no-capture 重启不能替代。尚无持续采集吞吐或运行期单 writer 结论。 |
| macOS 真实 OS 拒绝、录制过滤、低盘负例 | **not-run／所需隔离条件 blocked**；原生批次仅覆盖暂停、临时存储初始化／隐私设置失败及恢复锁，不冒充完整安全矩阵。不得在真实磁盘制造故障。 |
| macOS CLI→本地 HTTP 认证 | **合成 router 隔离 passed，App 级 not-run**；新增用例先 list 收集 1 项，再 exact 执行 1 passed，正确／错误／缺失 key 为 200／403／403；仅覆盖 `star list` 的 bearer 与 key 门控，不关闭完整认证矩阵。 |
| macOS Pipe／workflow 认证路由 | **既有测试隔离复跑 passed，App 级 not-run**；安装与 workflow 的所选 SQLite 用例各 1 passed，Parquet 变体本批 not-run，不计新增目标通过。仅合成 router／进程内请求，不覆盖真实 Pipe 执行器、子进程认证注入或 token 完整生命周期。 |
| macOS PII 释放 HTTP 门控 | **合成检测器局部隔离 passed，App 级／真实模型 not-run**；前批收集 exit 101 的记录保留；后批配置本地静态库后，SQLite／hybrid 两项各 1 passed。只证明释放门控／缓存撤回，不证明脱敏质量或 App 级 ONNX／CoreML 协同。 |
| macOS 完整性／损坏库恢复 | **恢复工具层局部隔离 passed，App 级 not-run**；三个既有临时数据库测试通过，验证损坏页恢复、原 db／wal／shm 字节不变与拒绝覆盖候选，不替代 App 启动恢复或完整安全矩阵。 |
| Windows 原生编译／运行 | **blocked**；当前为 macOS arm64，未准备或使用隔离 Windows 环境，不以 macOS 下的 parser 单测替代。 |
| Linux 原生编译／运行 | **blocked**；未准备或使用隔离 Linux 环境。 |

#### 后续官方构建与 no-capture 真实进程重启（部分完成）

- **本节不证明授权持续采集写入／查询。** 被测 HEAD 为 `e3b6ec5fe6fc3d1afc3659b695311a13d0a910d2`，构建及运行前工作区干净。用户已授权构建 App 并安装到本地测试；但 `bun run app:install:local --check` exit 1，报“采集意图为录制，但没有健康持久帧；请先在 App 中确认录制状态”，未绕过预检、未替换 `/Applications/screenpipe.app`。
- **官方 E2E 构建**：2026-12-02 06:16:36–06:20:58 UTC，在本 worktree 的 `apps/screenpipe-app-tauri` 执行 `bun run build:tauri:e2e`，经机器级队列 exit 0，耗时 262.44 秒。收据 `/private/tmp/sdd140-t020-e2e-build-authorized.json`；二进制 `src-tauri/target/debug-dev/screenpipe-app`，293693776 字节，SHA-256 `aa82a6f23249783c17d41e4a1244ce4f81c2fa80947f8f5171c5d7b79938745f`。构建本身未启动 App；仅还原四份 `src-tauri/gen/schemas/` 生成噪声，记录 `/private/tmp/sdd140-t020-e2e-schema-restoration.json`，未改绑定或产品代码。构建成功不计运行验收通过。
- **早期冒烟的安全偏差**：`startup-smoke-result.json` 对应 PID 39034，seed 为 `onboarding,no-recording,search-fixture`，最终退出 -15。`startup-smoke-app.log` 各出现一次 `Starting capture session`、`Starting UI event capture`、`UI event recording started successfully`。源码核对表明 `no-recording` 只关闭屏幕和音频，不能阻止 UI 事件采集；该次不能算无采集或正常退出通过，也不能算授权持续采集验收。本记录未取得该次 UI 实际采集／落盘范围的审计证据，不能宣称全程没有接触真实桌面内容。其后改用阻止整个采集会话的 `no-capture`，没有为通过验收修改产品或绕过权限。
- **运行方式与边界**：自建编排根 `/private/tmp/sdd140-t020-sandbox-zyhtc81c`（以下简称 `<运行根>`），不是仓内官方 E2E spec。仅复用 `e2e/helpers/app-launcher.ts` 的目录／Pi 准备函数；先准备 run-owned 根，再创建工具子目录，预置 `.migrated-from-global` 和空 Pi 配置，避免复制全局 Provider 配置。显式使用合成 HOME、独立数据根与端口 18471／18472／18473；同一 App profile 的五项探针先通过。沙箱拒绝执行 `/usr/bin/security`，所以 `keychain: unavailable` 是强制结果，不是产品不读 keychain 的证明；合成根和沙箱不是整机隔离，也不提供 TCC 或真实桌面隔离。
- **首轮失败保留**：从 worktree 根执行 `python3 -I <运行根>/no-capture-restarts.py`，使用 `run-data-2`，exit 2；PID 58513 正常退出，第二次 PID 58653 在“设置未保持：user”处失败并以 SIGTERM 清理，第三次未执行。诊断确认合成 `user.id`／`user.token` 值未丢失，typed 读取将稀疏对象补齐为 14 个键，其余 12 个为 null；这是夹具结构不完整造成的比较失败，值保真不等于字节保真。原脚本及失败收据均保留，不计两次正常重启通过。
- **第二轮成功**：只把夹具补为完整 `User` 结构，并换全新 `run-data-3`、独立结果与日志文件，不改产品。仍从 worktree 根执行 `python3 -I <运行根>/no-capture-restarts.py`，外层前置断言核对脚本 SHA、数据根／结果不存在；exit 0，运行时间 2026-12-02 06:56:05.893511–06:56:15.664243 UTC。seed 为 `onboarding,no-recording,no-capture,search-fixture`；二进制哈希与上述构建一致。

| 轮次 | App PID | 就绪／采集状态 | HTTP 认证：无 key／错 key／旧产品 token／本地 key | 正常退出 |
|---|---|---|---|---|
| 初次启动 | 63445 | healthy、ready；屏幕／音频 disabled；capture_intended／capture_running 均 false | 403／403／403／200 | exit 0，三端口释放 |
| 第一次重开 | 63607 | 同上，三个监听端口均属于该新 PID | 403／403／403／200 | exit 0，三端口释放 |
| 第二次重开 | 63779 | 同上，三个监听端口均属于该新 PID | 403／403／403／200 | exit 0，三端口释放 |

- 三轮均通过真实 WebDriver／IPC 验证数据根、所选七类设置 `aiAgents`、`aiConnections`、`autoUpdate`、`autoUpdatePipes`、`keepSearchAvailableAfterQuit`、`uiLocale`、`user`，本地 API key 稳定且不等于旧产品 token；新装最初没有产品 token，后续合成旧 token 仅惰性保存。合成历史锚点 frame_id 12、timestamp `2026-12-02T06:44:07.100131+00:00` 保持可读；不是新采集内容。先通过 store IPC 保存 `keepSearchAvailableAfterQuit=false`，再经 `/e2e/search-only/quit` 正常退出，未用 SIGTERM／SIGKILL 代替成功。三个 PID 不同不证明运行期只有一个 DB writer。
- Home 已渲染，第三轮截图已查看。保存了 `uiLocale=en`；正文只检查固定短语 `sign in`、`log in`、`upgrade`、`trial`、`credits`、`subscription`、`billing` 不出现，不能据此宣称语言矩阵或全部商业入口审计完成。三轮日志中上述采集启动信号均为 0；每轮都有沙箱强制的 keychain 不可用，以及 Pi 安装因禁网失败的日志（`Pi background install failed`、`FailedToOpenSocket`、`ConnectionRefused`），不构成 Pi／Provider 运行验收。没有完整的全进程禁止目的地请求尝试计数，不能填 0。

| 产物（相对 `<运行根>`） | SHA-256 |
|---|---|
| `no-capture-restarts.py`（第二轮脚本） | `76e606964bf1cc2db9bf48d212c6022d02a075935b368cdafc59512d5720c1c3` |
| `no-capture-restarts-failed-v1.py`（首轮脚本） | `e7b8ad5c07fe94790ac74dde0dd5c952857370670f2b26473ee35aa5047b43fe` |
| `no-capture-restarts-result.json`（首轮 failed） | `beda83a04018df65e8dc3b1e7faa8da7498a5a3a3d4aef9bab68b6e765206670` |
| `no-capture-restarts-v2-result.json`（第二轮 passed） | `f5e51255479b740978b04e27cffb5a2209d762981e0319dd93723a56a1e20b8f` |
| `no-capture-v2-app.sb` | `00ceb6a37bf6111633c8048d8fc0abecac9fe19e198ca3111d1fd45546768c0d` |
| `no-capture-v2-probe-result.json` | `92697a2fcbce0981b218323dc45a0b34c6741838ad47fc941e89a65fbf44f2ff` |

- 逐轮日志／截图为 `<运行根>/no-capture-v2-run-{0,1,2}.{log,png}`；原始冒烟产物和首轮失败未覆盖。临时目录可能被系统清理，上述哈希用于核对留存副本，不保证将来仍能从原路径复现。第二轮收据 `passed=true`、`normal_restarts=2`、`final_normal_exit=true`、`real_capture_tested=false`、`installed_app_modified=false`，最终工作区无产品差异，三测试端口无监听残留；与 37 项原生单测不相加。
- **T020 仅隔离原生回归及 no-capture 运行部分完成，任务保持 `[ ]`；E1／E5、整体 FR／SC 与 T021 均未关闭，最终合并条件尚未成立。** 授权持续采集、运行期 writer／资源／token 等待观测、完整故障／跨接口认证矩阵仍未完成；Windows／Linux blocked。未安装替换本机 App、未调用真实模型、未发布或 push。早期冒烟进入 UI 采集的偏差不能由后续 no-capture 成功消除。

#### 已安装旧 App 的退出／重开与只读诊断（2026-12-03，未恢复持久写入）

- **被测对象与授权。** 本次观察的是已安装旧 App，不是新候选或当前源码的运行验收；主程序 SHA-256 为 `8500b5f2c639325d75caacab169ebd2c36d789581a2906835c76dd60f6700945`，测量前已核对身份。用户批准一次正常退出／重新打开，正常退出失败即停止，不强杀、不改设置、不读录制正文或凭据；随后人工确认已点击退出，并另行批准只读筛选、脱敏 App 诊断日志。源码参考基线为 `Master@82eb723b270b110f71fdea7b91ebfd514ce6c73a`，不能把当前源码中未在旧二进制核对的分支当作旧版运行证据。
- **一次退出与人工确认后的状态。** 首次前检误向 3030 请求 `/install-state` 得到 403，断言在发送退出请求前停止；保留原收据，修正为控制端口 11435 后才发送一次 `/usr/bin/osascript -e 'with timeout of 10 seconds' -e 'tell application id "screenpi.pe" to quit' -e 'end timeout'`。命令 exit 1、AppleEvent 超时 `-1712`，随后等待 45 秒未见进程退出，即停止操作。人工随后确认点击退出，实测 `keep_search_after_quit=true`、`capture_intended=false`、`capture_running=false`、`search_only=true`；PID 仍为 `42269`，3030／11435 仍由该 PID 监听。这是 Quit-to-search，不是进程退出；超时与等待确认框相符，但未直接观察窗口，具体原因未核实。
- **一次重开、180 秒观察。** `/usr/bin/open -a /Applications/screenpipe.app` 仅执行一次，exit 0。2026-12-03 08:14:18–08:17:18 UTC（16:14:18–16:17:18 UTC+8）的 36 次健康采样中，整体均为 `degraded`，`frame_status` 为 2 次 `stale`、随后 34 次 `ok`；`pipeline.frames_db_written` 始终为 `8988`，末帧始终为 `2026-12-02T02:35:15+08:00`。结束时采集意图／运行状态恢复为 true、`search_only=false`，但未验证新增持久帧；PID 与两端口 owner 未变，`process_restart_performed=false`、`capture_metadata_recovered=false`。此前脚本误查 `vision.frames_db_written`，本次改读官方安装脚本使用的 `pipeline.frames_db_written`，不能把此前未输出解释为响应缺少计数。
- **只读日志分类，不是根因结论。** 对 2026-12-03 08:14:00–08:20:00 UTC 窗口，只在已安装二进制验证过固定文案后提取时间、固定事件、错误码及计数，不输出或保存原始消息／动态错误文本。窗口内一次启动采集超时、六次后续采集超时，预算均为 20 秒；截图来源准备失败 64 次且缓存帧均不可用，其中 60 次 `stream_restart_deferred`、3 次工作线程超时、1 次工作线程忙；该窗口未匹配到 consent 退避告警，不等于证明系统授权无异常。另有 7 次 SCK 显示器枚举失败／CoreGraphics 回退配对、一次原生流停止失败（错误码 `-3808`，未解释其语义），08:15:05 UTC 有一次流启动记录，但不证明产出帧。已证实存在上游截图来源准备失败，尚未确认底层根因、各类超时是否同因或数据库故障；通用超时日志里的推测不能当作 DB 故障证据。较早 `screenshot-failure-reasons.json` 的 60 条未分类已由后续 `screenshot-backoff-diagnostics.json` 完成分类，旧收据保留、不覆盖。
- **证据留存。** 根目录 `/private/tmp/rb-normal-restart-1m2g6zwj/`；下表均为本机已核验的脱敏收据，临时目录可能被系统清理。`before.json`、`preflight-correction.json`、`before-v2.json`、`quit-intent.json`、`quit-result.json`、`after-quit.json` 及重开意图／事件收据一并保留，未重跑一次性操作或覆盖历史结果。

| 脱敏收据 | SHA-256 |
|---|---|
| `quit-event.json` | `2560ac86d4dd49432e1de730e9959951cec7d88f622861938beac9f0774a6989` |
| `quit-timeout-disposition.json` | `1d692edf456f004812b48eeea17c7f8608a8e4ae920ee7a0dd2c65e57261dd86` |
| `after-reopen.json` | `e7a5d30989989a127fc3cb3e2b789d985feedf0888aa1ef94a0b3a890253108f` |
| `capture-log-diagnostics.json` | `e188b4f5078761d465c3c3b2f7264602aaa82e287256cdfd57c73dcc3c667648` |
| `screenshot-log-event-summary.json` | `32711afc7252cc38be271ee1b7b4a146853a870f2c4ebb2ec93c2cf375b55210` |
| `screenshot-backoff-diagnostics.json` | `ae8b9f3298f89fae589827953d82367ba9e7ba5d39007708cb6f18e364b59459` |
| `native-capture-diagnostics.json` | `d39c0a60756c102085c3bbb053035f5a531eaeb57a37fa0da6d90950402f2bd6` |

- 本次仅完成上述旧 App 状态转换观察和后续只读诊断；未强杀、修改设置、读取录制正文／数据库／keychain／凭据、追加编译、重跑官方安装预检或替换 App。日志诊断阶段未再操作 App；未恢复持久写入，未证明完整进程重启、持续采集恢复、运行期单 writer／资源或新候选有效。不得将退出／重开次数计入 T020 的两次采集恢复进程重启，也不增加测试通过数。ACP 目标仍零收集、未执行，未追加 feature 重编译；T020／T021 保持 `[ ]`，SDD140 整体验收未完成。

#### 用户暂停后的官方预检与安装前缓存阻塞（2026-12-03）

- 用户手动暂停录制后，已核实旧 App 的 `capture_intended=false`、`capture_running=false`、`startup.phase=ready`。经另行允许官方预检必需的代码签名证书身份查询，在 `Master@8a198a3a979449ce0eadf6f32b520a0a84ab683c` 的 `apps/screenpipe-app-tauri` 执行 `bun --no-env-file run app:install:local --check`，2026-12-03 09:26:49 UTC 返回 exit 0，匹配「已核验运行中已暂停」及「检查通过；将按 paused 路径替换（未构建、未替换、未重启）。」。前后 PID 均为 `42269`、两端口 owner 不变、暂停状态保持，主程序 SHA-256 均为 `8500b5f2c639325d75caacab169ebd2c36d789581a2906835c76dd60f6700945`；源码与受保护文档未变。未输出或保存签名身份／原始预检输出，不读取私钥内容或 Provider 凭据。
- 用户随后批准官方构建、签名、替换并重新启动，明确缓存／保护校验失败即停止、不启停缓存。09:37:13 UTC 的安装前连接检查发现 `127.0.0.1:4226` 拒绝连接（`ConnectionRefusedError`、errno `61`），因此未调用无 `--check` 的安装入口、未开始构建或替换，未启停或重配共享缓存；09:38:05 UTC 的收据复核 App 仍保持用户暂停态。该故障是安装前环境阻塞，不是编译或产品测试失败；本次未重复预检或缓存探测。
- 暂停态预检通过更新了此前录制态预检被陈旧持久帧阻塞的交付状态，但不证明旧版采集恢复、共享缓存可连接或新候选有效；历史失败保留。尚未安装或验收新候选，未恢复录制、未增加测试通过数，也不满足两次真实进程重启后的采集恢复；T020／T021 保持 `[ ]`。暂停由用户设置，暂停期间不采集，不由本会话擅自恢复。
- 收据目录 `/private/tmp/rb-paused-precheck-0of8kjsh/`：`official-precheck-results.json` SHA-256 `3a56a53fb463d9abca99b8ee076f64ca507c174a02ba9e1fed38f642e0dbcee8`；`installation-cache-preflight-blocked.json` SHA-256 `c7daec8d4d70c0eeadc2ef1995b5c07c77ca60fd82d03b1372c1f3013d1cbb6f`。两份既有收据已核哈希，排他创建、未覆盖；临时目录可能被系统清理。

#### 官方 paused 路径构建与安装完成（2026-12-03，采集仍暂停）

- **授权与先前判断更正**：前述 4226 拒绝连接是当次安装前连接检查结果，并非官方构建已失败。后续只读核查 `scripts/native-build-queue.ts` 确认，官方队列本身会在共享 sccache 缺失时启动、worktree bases 不符时重启，并停用遗留 4227 实例；此前将其表述为必须由外部维护方恢复并不准确。用户已另行明确允许上述官方缓存管理，再继续已授权的暂停态安装；未由本会话另起缓存、绕过队列或接受本地编译 fallback。既有失败与收据保留，不追溯改写为通过。
- 被测源码为 `Master@5d85e32daaa1729730c5334cc2d66a66e8e919f9`。2026-12-03 10:12:33–10:14:25 UTC，在主 checkout 的 `apps/screenpipe-app-tauri`，由 `python3 -I /private/tmp/rb-install-8il3m_2h/run-install.py` 仅一次调用 `/Users/pis/.bun/bin/bun --no-env-file run app:install:local`（无 `--check`），**安装命令 exit 0，`outcome=official_paused_install_verified`**。使用 Rust 1.98 PATH、独立短 TMPDIR、cached i18n、`CARGO_NET_OFFLINE=true`、既有 ORT 静态库及 `ORT_SKIP_DOWNLOAD=1`；未继承 Provider 凭据环境。固定文案识别的 `queue_acquired`、`queue_released`、`build_completed`、`install_intent_verified`、`backup_removed` 均为 true；不把这些标记当作独立测试通过数。
- **替换与暂停意图已验证**：旧 PID `42269` → 新 PID `33104`；主程序 SHA-256 从 `8500b5f2c639325d75caacab169ebd2c36d789581a2906835c76dd60f6700945` 变为 `16ce6cc938fb8c62214e40bdd436a3f0b2c50ae6baeeff6b39dc23f25f498d53`，不是此前未安装候选的历史哈希。新实例独占 3030／11435，`startup.phase=ready`、`capture_intended=false`、`capture_running=false`、`search_only=false`，`keep_search_after_quit=true`。官方收据 `/Applications/.screenpipe-local-install.xlo1NL/install.json` 为 `mode=paused`、`stage=intent_verified`、`backupRemoved=true`；旧／新 CDHash 分别为 `013d43808267da00d1fa9378824db82605666738`／`3745dba7946de456566093ab6e4e7c56a81ca574`，新 PID 与独立元数据回读一致。官方流程已删除旧 App 备份，保留安装收据；未强杀或自动回滚活动实例。
- 安装前后主 checkout 的 branch／HEAD 未变，status 均仅有原未跟踪研究文档；无受跟踪 diff、无需还原 schemas。受保护文档只核哈希，仍为 `c3e2ba13fd073377beb22b7e3a3f809b540271fce294548217b3c50cce0c1e16`，未读正文、修改或暂存。安装入口哈希前后相同；编排只在内存识别固定输出，未保存或输出原始构建／签名输出、签名身份或私钥内容，未查询真实录制正文或 Provider 凭据。
- **本批只证明暂停态构建、替换、真实新进程启动及暂停保持。** 未恢复录制，未验证新增持久帧、查询、采集恢复或资源／writer／token 等待，不计入 T020 的两次持续采集恢复进程重启。完整合成档案升级／撤回、跨接口认证与三平台等缺口仍保留；T020／T021 继续 `[ ]`，SDD140 整体验收未完成。新候选“未安装”的旧记录仅描述其对应历史批次，当前安装状态以上述新哈希及收据为准；不据安装成功增加业务测试通过数，未 push 或发布。

| 证据根 `/private/tmp/rb-install-8il3m_2h/` 内产物或官方收据 | SHA-256 |
|---|---|
| `before.json` | `b9e3ac1a611e237c87a88d420b8a91da1872391ba4a9cdab6163dab8426db3b1` |
| `intent.json` | `e6b38c1d2ddd0fb7ffd0da190a85ad4411f30873da3af2613c590752717c24d5` |
| `run-install.py` | `ca36709f56fa9498b986e383419b79c6904e8e44742d2eb8f4af79846f3eee54` |
| `results.json` | `c7526d9d87eafcbe22475e89292d981d5be39447f437434779f9515d17173248` |
| `/Applications/.screenpipe-local-install.xlo1NL/install.json` | `892c22b2449ee2502b042b04de0a9252faa12a86b090088014655bbc84cc5571` |

- 上述文件均已确认是普通文件、非 symlink，SHA-256 已核对；未覆盖历史收据。关键命令、结果和边界已留存于本文，临时证据根不保证长期保留。

#### 已安装新版的有界持续写入观察（2026-12-03，结束后已确认暂停）

- **本批范围与身份**：用户已允许按现有录制设置进行有界采集观察、结束或异常后恢复暂停，不读录制正文、不调用 Provider。本批运行已安装主程序，SHA-256 为 `16ce6cc938fb8c62214e40bdd436a3f0b2c50ae6baeeff6b39dc23f25f498d53`（构建源码见前节 `5d85e32da`）；验收时主 checkout 为 `Master@74c266fdb664200e767af750ba36776fc73df9a1`，PID 始终为 `33104`。未重建、重装、改录制设置或执行进程重启；现有设置下音频也可能被采集，未读取任何录制正文、音频内容、活动数据库或 Provider 凭据，未使用 `/search`、frames 或截图接口。
- **首次失败与补救保留**：`python3 -I /private/tmp/rb-capture-window-lso9fiv1/run-capture.py` 在 11:35:47–11:35:51 UTC 的恢复确认阶段因 `HTTPError` 中止，自动暂停又因 `native_control_action_failed` 未确认。11:36:43 UTC 元数据显示仍在录制、写入计数为 `6`，后续单独的原生托盘补救在 11:37:13 UTC 回读确认 `capture_intended=false`、`capture_running=false`。该次 `0 → 6` 仅为中止窗口的部分观察，不证明持续写入；失败收据未保存具体 HTTP 状态或托盘失败原因，不能将其唯一归因于 503 或标签延迟。源码 `server.rs` 明确允许 `/install-state` 在锁忙、退出搜索转换或状态不一致时返回 503；补救和修正版确实观测到瞬时 503，因此修正的是验收编排的瞬时错误处理，不据首次异常判定产品采集失败。
- **修正版先验证安全收尾**：`python3 -I /private/tmp/rb-capture-corrected-6cak3oui/test_capture_window.py` 返回 exit 0，9 项合成测试通过，仅使用 mock 元数据／菜单，不计入产品通过数。覆盖瞬时 503 重试、403 不重试、有界超时、标签滞后、状态未知时不点开关、仅点击一次暂停及状态／标签双确认。真实运行前 `capture_window.py --preflight` 只读核验暂停、端口 owner、程序和仓库身份；修正版重新取基线 `15`，没有沿用首次的 `0` 或补救时的 `6`。
- **真实窗口通过**：`python3 -I /private/tmp/rb-capture-corrected-6cak3oui/capture_window.py --run` 于 11:53:24–11:56:36 UTC 执行，exit 0，`outcome=bounded_capture_growth_verified`。固定观察时段为 `180.0` 秒（含启动确认），每约 10 秒采样，共 17 条有序观察；基线加采样的计数依次为 `15, 15, 16, 16, 16, 19, 19, 19, 20, 21, 24, 25, 25, 25, 25, 25, 26, 26`，单调不减，出现 7 次严格增长，`pipeline.frames_db_written` 净增 `11`。`last_frame_timestamp` 从 `2026-12-03T11:37:11+00:00` 前进至最后一次观察的 `2026-12-03T11:55:56+00:00`；17 条观察均为同一 PID、采集意图／运行双 true、启动 ready。未凭 `frame_status=ok` 代替持久写入增量，也不据本批数量推断帧率或无丢帧。
- **收尾已确认**：启动确认中 5 次 `/install-state` 503 被有界重试；窗口后只点击一次原生托盘暂停开关，收尾中另有 1 次 503。最终状态为 `capture_intended=false`、`capture_running=false`、`search_only=false`，托盘为 `paused`，`keep_search_after_quit=true`；结束后未再开启采集。`result-verification.json` 复核样本顺序、计数增量、时间戳推进、最终暂停及证据哈希，不操作 App。
- **两次真实重启仍未执行**：`keep_search_after_quit=true` 时普通用户退出走 Quit-to-search，不能把 UI 重开或 PID 不变计作重启。权限 UI 的 `restartAfterScreenRecordingPermission` 最终走真实 relaunch，但其入口受 `screenRecording === "restartRequired"` 场景限制，本批未调用、未伪造权限状态或另造 IPC 入口；暂停态安装的 PID 替换也不计入采集恢复重启。
- **T021 普通构建隔离不成立，未启动第二实例**：只读核对 `tauri-plugin-single-instance` 2.3.7 的 macOS 实现，socket 由 bundle identifier `screenpi.pe` 生成固定 `/tmp/screenpi_pe_si.sock`，不受 HOME、数据目录或端口覆盖影响；第二实例连接成功会转交参数并退出。产品仅在非 Linux、非 `e2e` 构建注册该插件，不能以更换 HOME／端口证明已安装普通构建的隔离安全。独立合成档案演练仍需先建立经验证的隔离运行条件，本批没有启动实例或触碰真实档案。
- **结论仅限本窗口的持久写入增长与恢复暂停**：查询、两次真实进程重启后采集恢复、writer／资源／token 等待、完整故障和跨接口认证矩阵、三平台及同一完整合成档案升级／撤回均未由本批验证。T020／T021 保持 `[ ]`，不将 9 项 harness 测试、安装或一次窗口叠加为整体验收；未 push 或发布。

| 证据根 `/private/tmp/rb-capture-corrected-6cak3oui/` 内产物或首次失败收据 | SHA-256 |
|---|---|
| `results.json`（含基线、17 条采样及暂停回读） | `b14363340939a4e25d24b7200096cfa7a157fa7a21e7d95a14d329d2c7d64d03` |
| `before.json` | `1e9b9fe84492efabe328f4b46e5408fb1e24e3bcd2036c36e0052b94d791de12` |
| `intent.json` | `c612c2e7e57e4bd6e4c6c75c5aab93ba86f32998ba53a4f7ff91ebe0222119b2` |
| `prior-attempt.json` | `485226e9541c29033dd2013060bee7975cba5b7706b6acd17de745c76d69a0fc` |
| `capture_window.py` | `902f4254216969fe7c2e329aba14ecf1df8f8fc7fb813ea23fb379db9e5d1d07` |
| `test_capture_window.py` | `578cc37054fe259e5bc97d046a0196c4aa4ac4532e490bbbe0887ab7e3c4b027` |
| `synthetic-safety-test-results.json` | `b283ec85c85260ad31ca404fe3c57459a174f8e8e5c14f445402b0f1b18cc1ee` |
| `/private/tmp/rb-capture-window-lso9fiv1/results.json` | `914fdb26516026afb6a22ac90e49e81712de2c549e9fa423361798c575b455b5` |
| `/private/tmp/rb-capture-window-lso9fiv1/cleanup-state-01.json` | `e17f8564313427ebab1f4ef1ca34330cb000fd280db478a5d8d8137b7da74e86` |
| `/private/tmp/rb-capture-window-lso9fiv1/cleanup-pause-02.json` | `c3e6c501a8d19e040590f2f82903797ae9803038cf05ff9e25c8242052646621` |

- 上述文件均为普通文件、非 symlink，SHA-256 已核对；历史失败未覆盖。完整采样保存在收据，关键序列及边界已写入本文，临时目录不保证长期保留。

### T021：纯解析、代码撤回差异与证据整合（部分完成，2026-12-02，macOS arm64）

- 被测 HEAD：`8ae2a4a5ed93f4c00f1ce72d9c1306dbb6ec9977`；基线及本次核对的 `Master`：`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`。三项测试及撤回差异演练开始时 feature 工作区干净；本次只更新 `acceptance.md`、`tasks.md`、`plan.md` 和 `contracts/retirement.md`，不改产品、测试、绑定或 schemas。以下证据不关闭 T020 依赖，也不将 T021 标记完成。
- **纯解析补验**：2026-12-02 05:23:25–05:23:47 UTC，在本 worktree 的 `apps/screenpipe-app-tauri` 执行；PATH 前置 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin`，`TZ=UTC`，移除 `SCREENPIPE_I18N_MODE`。每个完整名先执行 `bun run test:tauri <完整名> -- --exact --list`，确认恰好收集该项，再执行 `bun run test:tauri <完整名> -- --exact --nocapture`。六条命令均 exit 0，**3 个唯一测试名 passed、0 failed**；其他目标的 0 tests 不计通过，不与 T007／T020／T023 相加。使用现有官方队列，无裸 Cargo／Tauri 回退。

| 完整测试名 | 日志标签 | 收集／通过 | 断言与边界 |
|---|---|---|---|
| `store::tests::local_ai_structurally_invalid_provider_stays_invalid` | `invalid-provider` | 1／1 | 畸形 Provider 值不会被 sanitize 伪装成有效设置；仅内存解析。 |
| `store::tests::unknown_protocol_connection_with_credential_is_preserved_and_fails_typed_read` | `unknown-protocol` | 1／1 | 含合成凭据的未知／缺失协议连接保留并使 typed 读取失败；无凭据的无效连接按既有规则丢弃。 |
| `store::tests::typed_settings_read_failure_uses_fixed_identifier_without_raw_serde_text` | `safe-read-error` | 1／1 | 错误为固定修复提示，不回显合成凭据、协议串或 URL query。 |

- 日志为 `/private/tmp/sdd140-t021-<日志标签>-list.log`／`-run.log`；结构化结果 `/private/tmp/sdd140-t021-pure-parse-results.json`，SHA-256 `54237514ba17e1a26ec35fbe1dbe2e056d702e3ea803a073fdc6103dd5bedeb3`。三项只调用既有 sanitize／serde 解析，不调用 store 解密或 OS keychain；**不证明磁盘保存、坏 JSON 文件不覆盖、真实进程重启或完整档案保真**。保存失败回滚及两次 mock store reopen 仅沿用 T007 既有证据；非空 Agent 保真沿用 T023，未重复执行。
- **代码撤回差异演练**：2026-12-02 05:28:57–05:29:00 UTC，创建一次性 detached worktree `/private/tmp/sdd140-t021-rollback-sgrdyaq9/checkout`，起点为上述被测 HEAD。实际命令为 `git -c core.hooksPath=/dev/null worktree add --detach <一次性工作树> <被测HEAD>`；在 feature 根用 `git diff --binary --full-index <基线> <被测HEAD> -- . ':(exclude)specs/140-rebrand-ab-cleanup/**'` 生成 `source-withdrawal.patch`，随后仅在一次性工作树执行 `git apply --reverse --index --check <patch>`、`git apply --reverse --index <patch>`、`git diff --exit-code <基线> -- . ':(exclude)specs/140-rebrand-ab-cleanup/**'` 和 `git diff --cached --check`，均 exit 0。反向差异涉及 **247 个非本规格路径**，排除本规格后与基线树一致；`git diff --cached --name-only -- '*migration*'` 无输出（仅路径检查，不等于所有内嵌迁移逻辑无变化）。未 reset、未创建 revert 提交、未修改 feature 或 Master。
- 演练根保留 `results.json`、`01.log`–`08.log` 与 patch（SHA-256 `136c87f7d8c1a5de9a613bc5e679bb7e0028de7106d465c1b874a0d0f1838d10`）。相邻 `synthetic-profiles/` 放置新装、含惰性旧字段和虚构 Provider 引用的旧档案、workflow／Pipe／历史及坏 JSON，共 6 个合成文件，演练前后逐文件 hash 相同。**这些文件未交给产品读取或保存；字节不变仅证明本次源码操作未碰它们，不是升级／回退兼容性验收。** 一次性工作树保留未提交的反向差异供复核，未运行旧代码或 App。恢复出的 `auth_token.rs`、`auth_session/apple.rs` 和 CLI `login.rs` 与基线字节相同，说明撤回会恢复已退役代码；不称为安全产品回退，未来真实撤回仍需独立授权与验证。
- **401／403 偏差复核**：2026-12-02 05:34:41 UTC，以 `python3 -I -` 只读比较 `git show <基线>:crates/screenpipe-engine/src/server.rs` 与 `git show <被测HEAD>:crates/screenpipe-engine/src/server.rs`；两者各有一处 `.status(403)`，其响应构造片段逐字相同（分别在基线 1447 行、被测 HEAD 1387 行）。`lib/api.ts:332` 同时处理 401／403；T009 的真实 router 测试已验证无／错 key 为 403、正确 key 且缺 source 为 400、旧目录 404 和 health 200。本次仅审阅既有测试断言，**没有复跑 HTTP 或该测试**。复核命令 exit 0，记录 `/private/tmp/sdd140-t021-auth-review.json`。保留既有 403、不改共享认证；合同明确现行值和原规划偏差，不宣称规划 401 已满足。
- **E1–E8 整合**：E1 保留配置／认证局部证据并补本次纯解析；E2 沿用 T024／T019；E3／E4 将遗漏的“无／not-run”更正为既有局部回归 passed，完整运行矩阵仍未完成；E5 仍只有 T020 的 37 项局部原生证据；E6／E7 沿用 T019，历史 blocked／不适用不改 passed；E8 补源码反向差异及本节限制。不重跑历史任务、不叠加重叠测试数、不将无网络解析推定为全进程禁止目的地请求尝试为 0。

| 需求／标准 | 本次整合结论 | 未关闭部分 |
|---|---|---|
| FR-001、008 | 单版本、ACP、语言及覆盖映射的局部证据见 T013–019／E6／E8；本次未改行为 | 不外推为所有平台和真实 App 验收；翻译回退限制保留。 |
| FR-002–003、005 | 账户退出、配置保护及托管拒绝已有局部证据，补三项解析保护 | 真实无 token 启动、完整合成档案经产品读写及两次 App 重启未完成。 |
| FR-004、SC-003 | 当前合成错误矩阵和消费者回归 passed，见 E2／T024／T019 | 历史 eval blocked／不适用与真实 Provider not-run 不计通过。 |
| FR-006–007、SC-004 | 安装、认证、receipt、运营／旧开关的受控局部回归 passed | 真实 App 创建／编辑／运行与完整导入矩阵、全进程请求尝试审计未完成。 |
| FR-009、011、SC-005 | 接口／调用方同步和有界残留分类有证据；补齐 E3／E4 的记录遗漏 | 只覆盖本轮有界清单，不是全仓零残留；完整证据链与产品验收未关闭。 |
| FR-010、SC-006 | T020 的局部恢复／暂停／owner drain 与本次解析结果保留 | 持续采集、运行期单 writer／资源、完整故障与端到端认证矩阵、三平台证据仍缺。 |
| SC-001–002 | 两类设置及非空内容的局部合成／临时磁盘回归有记录 | 连续两次真实 App 启动、完整升级保真与产品读写／回退演练不计通过。 |

- **T021 仅完成可独立执行的部分，任务保持 `[ ]`。** T020 真实运行条件、完整合成档案产品读写比较及撤回后的运行兼容性仍 not-run／blocked；整体 FR／SC 未验收，最终合并条件未成立。未启动、安装或替换 App，未访问真实录制／Provider 凭据／keychain，未调用真实模型，未 push 或发布。
- **后续状态补注（被测 HEAD `e3b6ec5fe6fc3d1afc3659b695311a13d0a910d2`）**：上文“E5 仍只有 37 项”“两次 App 重启未完成”及“未启动 App”描述本节首次纯解析／源码撤回批次，不是当前全局状态。T020 后续已补官方 E2E 构建、no-capture 三次真实启动／两次正常重启、所选设置及 HTTP 认证证据，见 T020／E1／E5；未补完整合成档案、授权持续采集或撤回后的运行兼容性，不关闭 T021，也不把早期 UI 采集偏差改记为安全通过。

#### 后续集成与安装预检（2026-12-02，仍 blocked）

- 用户后续明确要求先合并、构建、重装再做 App 验收；`Master` 已以 `--no-ff` 集成为 `1c9c36d1386aac3170c740d7e84df5bcf7375521`，父提交依次为 `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6` 与 `458287c07c9370164375a494a336d9d18fc7a7fb`。变更为 256 个文件、+7336／−13405；合并前后主 checkout 的未跟踪 `docs/research/user-context-capture-comparison.md` 未改动。前文“未合并／最终合并条件未成立”是当次证据与原验收顺序的历史状态；本次按用户调整顺序集成，不把未完成任务改为通过。
- 在主 checkout 的 `apps/screenpipe-app-tauri` 执行 `bun run build:tauri:status`（exit 0）、`bun run app:install:local --check`（exit 1）；两宿主分别 `bun install --frozen-lockfile --ignore-scripts` 均 exit 0，刷新后的 `@screenpipe/workflows-ui` 各 103 个文件与共享源码 hash 一致。`bun test scripts/install-local-macos.test.ts` 为 19 passed／0 failed，两宿主 `bun run typecheck` 均 exit 0，均是集成检查，不与 T019 历史执行数相加。
- 2026-12-02 07:27:15–07:30:00 UTC，在上述 App 目录执行官方 `bun run tauri:build`，exit 0。候选 `src-tauri/target/debug-dev/bundle/macos/screenpipe.app` 验签通过并满足已装 App 的 designated requirement；版本同为 2.7.151，不称升级。候选主程序 SHA-256 为 `0acf4ac523e2c69680ef1f63fef8bff794bcc3f8851a8f9ddc52cf2020b260f2`，CDHash 为 `9d202f15653b40a59c6c16e713cb64b9bb2ffde7`；已安装主程序 SHA-256 仍为 `8500b5f2c639325d75caacab169ebd2c36d789581a2906835c76dd60f6700945`。只还原四份 schemas 生成噪声，主 checkout 保持仅原未跟踪文档。
- 构建后 `bun run app:install:local --check` 仍 exit 1：`采集意图为录制，但没有健康持久帧；请先在 App 中确认录制状态`。只读采样显示旧 PID 42269 同时持有 3030／11435，`capture_intended=true`、`capture_running=true`、`startup.phase=ready`，但 `status=degraded`、唯一 reason 为 `vision_write_stalled`，两次采样 `frames_db_written` 均为 8988。未绕过预检、未暂停／强杀旧 App、未替换 `/Applications/screenpipe.app`；**重装 blocked，新版运行验收 not-run**。恢复条件是旧 App 写入健康恢复，或用户主动暂停后再经官方预检；该记录本身不授权改变采集意图。
- 汇总收据 `/private/tmp/sdd140-master2-delivery-result-1c9c36d13.json`，SHA-256 `5ffa0840ef2b7c2b953511d4d9a3316b2ac014aa53de1979e13d832d81cc3388`。其 preparation、signed-build、installed-status、installed-health-reasons、install-checks、typechecks、postbuild-verification 七份子收据的 hash 均已核对。临时收据可能被系统清理，关键命令、计数和阻塞已在本节持久记录；未读历史录制内容或真实 Provider 凭据，未发模型请求、push 或发布。

- 第二个证据切片 `6a79e99f67902a5d257123305c07006797d2629c` 已以 `--no-ff` 合入 `Master`（`4bb1f374172366714d74de60008b149aa7fc31c2`），只新增测试和验收记录，不改生产代码。2026-12-02 08:02:58–08:02:59 UTC 再执行一次 `bun run app:install:local --check`，仍 exit 1，错误原文与上次相同；未执行实际安装或再次构建。
- 08:03:22 UTC 的只读健康采样：旧 PID 42269 仍持有 3030／11435，`status=degraded`、唯一 reason 为 `vision_write_stalled`，`frames_db_written=8988`，`last_frame_timestamp=2026-12-02T02:35:15+08:00`。数据卷当时可用 `275262705664` 字节；只能排除采样时磁盘已满，不能据此确定停滞根因。未读历史内容／凭据，未改变采集意图、暂停或停止旧 App；重装仍 blocked，新版运行验收仍 not-run，T020／T021 未勾选。
- 本次合并、复检和健康样本收据位于 `/private/tmp/sdd140-t021-integration-o9n58usr/`，汇总 `result.json` SHA-256 为 `1662b87fea915da7f035b32ac42af7dd0557028ad2d691c9f84e7b49901b0a85`；其三份子收据及预检日志 hash 已核对。上述关键事实已入本文，不依赖临时目录长期存在。后续等待用户恢复写入健康或主动暂停，或另行授权排查写入停滞；不反复运行同一预检、不绕过安装保护。

#### 五项待集成改动交付复核（2026-12-03，构建通过／安装仍 blocked）

- 按用户恢复交付流程的选择，在 `Master` 从 `f928bab7f4f9d297081f80024f34e9909774b18d` 依次执行五次 `--no-ff` 集成，最终被测 HEAD 为 `a16d5af2e6e95a465dcb7e22aff4223dc5286f51`。每次均核对两个父提交、精确路径、源分支指针及源工作树干净状态；没有删除源分支或工作树。下表每行合并提交的第一父提交为上一行合并提交，首行为原主线，第二父提交为该行源 HEAD。

| 切片 | 源 HEAD | 合并提交 |
|---|---|---|
| 评估补记与固定基线证据 | `28265229e411e98818f15d473d7a7562c5a165d7` | `a472a47220cbdf2774f9e4665bb44a16f0bb0737` |
| T025 任务错误与 ACP 展示补漏 | `fe3edfc5bf292c84a059a0d8c6325269efdd133a` | `30028f8591dd3d03d8c04be89e788729f44c3b10` |
| 退役企业启动链孤立模块清理 | `bcf7ec846edd73cd21219d72f5e19c30c2b1fffc` | `e7ddd64e6e7a22dd021482172a9960544b22faea` |
| Pipe 重载既有测试局部证据 | `e63ea09e817345a390bb738bc1467de9102f753c` | `f1653ad2ecb0332477ccea41b74e6570f9f8d094` |
| 截图首个安全帧有界等待 | `dbbaf7cd47dc966c8fde652c1285112a27690a57` | `a16d5af2e6e95a465dcb7e22aff4223dc5286f51` |

- 累积预演发现的唯一内容冲突位于本文件的 Pipe 重载与 T025 追加位置。解决时保留双方全文，将重载段放在 T025 标题前；解决后文件 SHA-256 为 `816b23347e9d7771215cfeacdeb8a9be13fe7105024419cc2c2f35f34776a40f`，第四次合并树为 `05214c155735a0cff639d568a8e2b0209b2bfd56`，第五次最终树为 `f37013af9b592e52846586e4b96093cbd41bc7c1`，均与预演一致。这些是当次集成结果，不是后续文档增补后的文件或树哈希。
- 集成后门禁于本机 `2026-12-03 11:33:35–11:33:51 +08:00` 执行，cwd 为主 checkout 的 `apps/screenpipe-app-tauri`。`python3 -I /private/tmp/rb-delivery-5ewmd0v9/run-gates.py` 使用合成 HOME／TMPDIR／XDG，并拒绝外网、真实 keychain／凭据服务和受保护研究文档；哨兵拒读自检成功，但不将一个哨兵视为全部沙箱规则逐项验证。

| 集成后实际命令 | 结果 |
|---|---|
| `bun --no-env-file run coverage:core:check` | exit 0；只证明静态覆盖映射与报告一致 |
| `bun --no-env-file run typecheck --incremental false` | exit 0 |
| `node ./node_modules/vitest/vitest.mjs run --config vitest.config.ts --no-cache --maxWorkers=1 --minWorkers=1 --reporter=default --reporter=json --outputFile=/private/tmp/rb-delivery-5ewmd0v9/integration-vitest.json lib/__tests__/pipe-errors.test.ts lib/__tests__/pipe-advisories.test.ts components/__tests__/clean-pipe-stdout.test.ts components/settings/acp-boundaries.test.tsx` | exit 0，四个文件，57 passed／0 failed；为 T025 集成后复跑，不新增或累加历史通过数 |

- 签名构建首轮于 `11:35:43–11:35:44 +08:00` 进入官方单槽队列后 exit 2：临时编排设置 `CI=1`，Tauri 报 `invalid value '1' for '--ci'`，仅接受 `true`／`false`。这是进入实际编译前的编排环境错误，不是产品断言失败或官方队列不可用；队列正常释放。官方脚本已移除旧 bundle，因此不得再把上次候选包当成本轮产物。
- 保留首轮收据，新建 `/private/tmp/rb-build-v2-55yx8m25/`，只移除临时环境中的 `CI=1` 后，于 `11:39:48–11:42:27 +08:00` 在同一 App 目录执行 `/Users/pis/.bun/bin/bun --no-env-file run tauri:build`，**exit 0**。仍由 `scripts/native-build-queue.ts signed` 获取／释放机器级队列，使用既有 sccache、短 TMPDIR、Rust 1.98、cached i18n、`CARGO_NET_OFFLINE=true`、`ORT_LIB_PATH=/private/tmp/sp-qc2-ytetmrr6/ort-lib` 与 `ORT_SKIP_DOWNLOAD=1`；没有裸 Cargo／Tauri 或禁用缓存的回退。ORT 静态库 SHA-256 仍为 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`。
- 本轮新候选包为 `apps/screenpipe-app-tauri/src-tauri/target/debug-dev/bundle/macos/screenpipe.app`；主程序 284,534,096 字节，SHA-256 `59b760065a7e504c4a0c57f8abf7631005a1f4f015ae35fc0f77e5f4a9f06e6b`，CDHash `56707bdad6684611ebbbeb65a6aafb9190244660`。`codesign --verify --deep --strict` 及按已装包 designated requirement 的验证均 exit 0；双方版本仍为 **2.7.151**，不称版本升级。构建／预检后已安装主程序 SHA-256 仍为 `8500b5f2c639325d75caacab169ebd2c36d789581a2906835c76dd60f6700945`。
- `11:42:48–11:42:49 +08:00` 执行 `/Users/pis/.bun/bin/bun --no-env-file run app:install:local --check`，**exit 1**，原文仍为 `采集意图为录制，但没有健康持久帧；请先在 App 中确认录制状态`。随后只读取同属已安装 App PID 42269 的两个标准端口与健康元数据：3030／11435 owner 相同，`capture_intended=true`、`capture_running=true`、`startup.phase=ready`、`status=degraded`、`frame_status=ok`，但 `frames_db_written=8988`，末帧仍为 `2026-12-02T02:35:15+08:00`。本次没有采集完整 reasons 列表，不把旧样本的 reason 当成本次新采样字段。
- **结论：五项集成及本轮官方签名构建完成；重装 blocked，新候选 App 运行验收 not-run。** 未执行实际安装、暂停／停止／重启旧 App 或改变采集意图；未绕过 owner／签名／健康门禁，未访问录制正文或 Provider 凭据、未发送模型请求、未 push／发布。文本写入或安装预检即使未来通过，也不能单独证明截图恢复；本轮没有真实截图恢复证据。T020／T021 保持 `[ ]`，完整合成档案、撤回后运行兼容性、跨接口与三平台等既有缺口不因本次集成而关闭。
- 集成、门禁与两轮构建后主 checkout 始终只保留原未跟踪研究文档；其 SHA-256 为 `c3e2ba13fd073377beb22b7e3a3f809b540271fce294548217b3c50cce0c1e16`，未读正文／修改／暂存。构建未留下受跟踪差异，本批无需还原 schemas。下表收据均已核对，关键事实已入本文，临时目录不保证长期保留。

| 收据或日志 | SHA-256 |
|---|---|
| `/private/tmp/rb-delivery-5ewmd0v9/gates-results.json` | `da4d312b077c1a841bb8fc09c28ae3866f3f8bea0ee0c51aac4862458a03c308` |
| `/private/tmp/rb-delivery-5ewmd0v9/signed-build-results.json`（首轮编排失败） | `f4b46aa6419527981e02b73f0855d23525c618d015a4dce22a548b30f644fe49` |
| `/private/tmp/rb-delivery-5ewmd0v9/signed-build.log`（首轮） | `79240b0590a0ce610fbd7280bd4886099aa213a04aaf0b4aeea75a8955bca0e2` |
| `/private/tmp/rb-build-v2-55yx8m25/retry-manifest.json` | `d756feab292cf42a943cff4f3b385dce2da79906c2f2c47fcf28575299a56a7b` |
| `/private/tmp/rb-build-v2-55yx8m25/signed-build-results.json` | `0ef046bfdfa885b8f88273c11ce694e3ae446547457f55e861d5b6fec7f2664d` |
| `/private/tmp/rb-build-v2-55yx8m25/signed-build.log` | `f20453112b39ddd7d2341ebc5b989246ea2ee46edea42c47c8f082058657d37f` |
| `/private/tmp/rb-build-v2-55yx8m25/install-check-results.json` | `a105aa30b1e6de73f71f4147e4cdf37c97196bd1c8cf9cf55a2ffc22f1a18b1b` |
| `/private/tmp/rb-build-v2-55yx8m25/install-check.log` | `e488371cdab91f03f18d5b4c988b59fb8e1a03bf5f7391f9553c7fac05c6671b` |

#### 后续设置档案产品读写回归（部分完成，2026-12-02）

- 在功能 worktree 的被测 HEAD `458287c07c9370164375a494a336d9d18fc7a7fb` 上，仅新增 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 内 `store::tests::synthetic_settings_profile_survives_product_save_and_reopen`；运行时未提交 diff（`git diff --binary`）SHA-256 为 `8b70f30d0994fc2e84843c91e62140a3ff3a790f432ac667b92acef4734465e9`。`#[cfg(test)] mod tests` 之前的生产字节与 HEAD 相同，历史 fixture 未改；后续文档变更不计入这个被测 diff。
- 2026-12-02 07:45:06–07:47:59 UTC，cwd 为本 worktree 的 `apps/screenpipe-app-tauri`；PATH 前置 Rust 1.98，`TZ=UTC`，移除 `SCREENPIPE_ENCRYPT_STORE` 与 `SCREENPIPE_I18N_MODE`。先 `bun run build:tauri:status`（exit 0，idle），再 `bun run test:tauri store::tests::synthetic_settings_profile_survives_product_save_and_reopen -- --exact --list`（exit 0，恰好 1 项），最后 `bun run test:tauri store::tests::synthetic_settings_profile_survives_product_save_and_reopen -- --exact --nocapture`（exit 0，**1 passed／0 failed**，1124 filtered out）。其他测试目标的 0 tests 不计通过；没有裸 Cargo／Tauri 回退。
- 夹具仅在 `tempfile::tempdir` 内：默认设置完整序列化后同时放入 Agent／模型／连接与虚构凭据、旧 user／产品 token／autoUpdate／畸形 autoUpdatePipes、本地 api_auth、过滤规则、既有语言、未知嵌套键及根级 onboarding／extra。新建三次 MockRuntime，均经 `read_startup_store` → `build_store_at` → typed parse → `persist_settings_with_rollback`／`save_store_at_with_permission_repair` → `snapshot_last_good`，首轮改一次非录制设置，之后两轮重新从磁盘打开；整份存档 JSON 与 last-good 均须等于预期，且没有额外迁移。移除旧 user／更新字段前后 `to_recording_settings()` 完全相等，本地认证仍指向合成 local key。
- 坏配置阶段只把该合成连接改为未知协议并保留虚构凭据；产品 typed parse 必须报错，退出 MockRuntime 后磁盘文件与 last-good 字节都不得改变。这不是坏 JSON／OS 权限故障测试，也不证明完整 App 启动失败关闭；保存失败注入未在本次重跑。测试先断言无加密 opt-in／无 `SPSTORE1`，全程走明文提前返回路径，不访问真实 keychain；未启动实际 App、未碰真实录制目录、未执行 OAuth／Provider／模型请求。
- 证据根 `/private/tmp/sdd140-t021-profile-9v9ah7ja/`：`results.json` SHA-256 `b3c1d3c462853dfdcb7cff6ac23a1b671af1c583cce678cac9f64495cb2cc4b4`；`list.log` 为 `05ec4c45d46f3905a9b9424abfbe2e2d24b1da3c2cf661f4e40cb033b4bc5493`；`run.log` 为 `2acdb934c8e106f80d533cbbe1433d4aff23aabbd250bd495d62d8e8ed726b1b`。运行后仅 store.rs 为修改状态，没有 schemas 噪声；计数不与既有 T007／T023／T021 批次相加。
- **结论仅为设置档案局部产品读写 passed**：三次 MockRuntime 不是三个 App PID，未知顶层 OAuth 引用不证明真实凭据流程；workflow scopes、Pipe／运行历史、录制数据库不在本测试中，完整档案与撤回后运行兼容性仍未验收。T020 依赖未关闭，T021 保持 `[ ]`；原 FR／SC 要求不降低。

#### 后续 workflow 目录与 Pipe 历史持久化回归（局部完成，2026-12-02）

- 被测 HEAD `ede9c574b85413e59d07b22369feb55a9b22b9ac`，平台 macOS arm64。仅两个测试文件 `apps/screenpipe-app-tauri/lib/workflows/guide-storage.test.ts` 与 `crates/screenpipe-engine/src/pipe_store.rs` 的 `git diff --binary -- <两文件>` SHA-256 为 `595646f3dfc5b8b6d8d088168009483bf4c6131908b8067eee9609c4a0056101`；不含随后生成的覆盖报告与本节文档。Rust 文件在 `#[cfg(test)] mod tests` 前的生产字节未变；workflow 生产存储／序列化实现、历史 fixture、绑定与 schemas 未改。
- **workflow 为 mock 文件系统往返**：新增 `round-trips a stored catalog without rewriting its scope or screenshot identity`，复用内存 Map 的 plugin-fs mock，经 `saveWorkflowAnalysisToDisk`／`loadWorkflowAnalysisFromDisk` 保存、重置模块缓存并读回。比较未知 scope 原值、workflow／stage 标识与内容；截图仅清空持久化 `dataUrl`，身份字段保留，输入对象不被修改；再次编辑后检查旧主文件成为备份，再将主文件写成合成坏 JSON，验证读取备份且不覆盖坏主文件或备份。不是实际磁盘、Tauri IPC 或 App 重启，不验证真实截图读取。
- **Pipe 为真实临时 SQLite 适配器关闭重开**：新增 `pipe_store::tests::test_execution_history_survives_database_reopen`，经 `SqlitePipeStore` 写入两条合成成功／失败执行记录及 scheduler state，比较完整历史与清空 stdout／stderr 的 metadata；正常关闭 `DatabaseManager` 后重新打开同一临时数据库，历史、metadata、scheduler state 的完整 JSON 与关闭前一致。未构造 PipeManager、调度器或执行器，`synthetic-session.jsonl` 只是虚构路径，没有创建／读取会话文件；不等于 Pipe 配置 reload、真实任务运行或 App 进程重启。
- **首轮失败为夹具预期错误，不是产品红→绿**：2026-12-02 08:19:29–08:19:30 UTC，workflow 单文件 **exit 1／1 failed、11 passed**；使用整个 fixture 时，其他步骤也含合成截图，产品按既有规则正确清空它们的 dataUrl，而测试预期未同步。仅将夹具收窄为一个 workflow／stage 并移除其旧截图，再显式放入一个合成截图；未修改生产 serializer 或历史 fixture。首轮后续 Rust 命令未执行，不计通过。
- 最终回归时间为 2026-12-02 08:23:24–08:25:24 UTC；类型／首轮覆盖检查为 08:24:25–08:24:53 UTC，覆盖报告生成及复检为 08:26:41 UTC。App 命令 cwd 为本 worktree 的 `apps/screenpipe-app-tauri`，Cargo 命令 cwd 为 worktree 根，Rust 使用既有 1.98 工具链 PATH；普通 workspace crate 测试不使用 Tauri 入口，也没有裸编译 `src-tauri`。

| 实际命令 | 退出码与实际结果 |
|---|---|
| `bun x vitest run --config vitest.config.ts lib/workflows/guide-storage.test.ts` | exit 0，1 文件／12 passed；其中仅新增 1 项，其余 11 项为既有回归 |
| `cargo test -p screenpipe-engine pipe_store::tests::test_execution_history_survives_database_reopen -- --exact --list` | exit 0，恰好收集上述完整名 1 项 |
| `cargo test -p screenpipe-engine pipe_store::tests::test_execution_history_survives_database_reopen -- --exact --nocapture` | exit 0，1 passed／0 failed，1714 filtered out；其他 target 的 0 tests 不计通过 |
| `bun run typecheck` | exit 0 |
| `bun run coverage:core:check`（首次） | exit 1，报告 stale；不计通过 |
| `bun run coverage:core` | exit 0，使用既有生成器更新 `docs/coverage/CORE.md` |
| `bun run coverage:core:check`（生成后） | exit 0 |

- 覆盖清单 `docs/coverage/core-engine-map.json` 与生成器未改、未降低门禁。报告仍为 38 suites／412 files／201 ignored，active 声明块 3966→3967、declared 4167→4168，`src/pipe_store.rs` 为 34→35；这些是静态声明计数，不是执行数、行覆盖率或 Windows／macOS／Linux 三平台运行通过。不与历史批次相加。

| 收据（绝对路径） | SHA-256 |
|---|---|
| `/private/tmp/sdd140-t021-content-btzvuvru/results.json`（首轮夹具失败） | `7d01ffd24dc11d020ff2c2f229126f8bd815736275c1975364f00347a0a5498e` |
| `/private/tmp/sdd140-t021-content-v2-56z1cbaz/results.json`（最终回归） | `092eeed4194017f2d65396eab109f841c4f4cbd8683b8a60e09d4a6977e1ce31` |
| `/private/tmp/sdd140-t021-content-checks-h5gcy845/results.json`（类型／stale） | `6938c9b6db046b0239cab20de6ac1d5a2bfeefe718e64c06961c307776ac4700` |
| `/private/tmp/sdd140-t021-content-coverage-heuy6ibe/results.json`（覆盖生成／复检） | `2c86733febe85faf12e43a6e85c6cdd0ac17c55197eaa4700c7ea7be7d713cdd` |

- 日志 SHA-256 已逐份核对：首轮 `workflow-storage.log` 为 `4da19da0f8de8e45c3dffcde976d95ab5eeda18485d673ba957ed477787bff2c`；最终回归目录下 `workflow-storage.log` 为 `cb904b816741c5c4bf3b28888cf86e1a86bfe5172adca024bee4dc94cbc828fe`、`history-list.log` 为 `78f918f0d63df7515a43b96a96dfbc5d2bc7e2a4d2f3af3ad80e49203d7770a0`、`history-run.log` 为 `f3357f22d4f59d319ebac257ad299fb0958dbf0e99abaabb1b3d840bf1dab701`。类型／覆盖各日志路径和 hash 保留于对应收据；上述关键命令、失败、结果与限制已写入本文，临时目录可能被系统清理，不保证长期存在。
- **结论只增加 E1／E6 的局部保真与覆盖一致性证据**：workflow mock-fs 与 Pipe 临时 SQLite 各自往返通过，不是完整合成档案经同一产品运行的升级／回退验收；录制数据库、Pipe 配置 reload、撤回后运行和 T020 依赖仍未补齐。T020／T021 继续 `[ ]`，整体 FR／SC 未验收。该批未启动／安装／操作旧 App，未重复安装预检、改变采集意图或访问真实录制／Provider 凭据／keychain，未运行 Agent／模型、push 或发布；既有安装 blocked 和新版运行 not-run 状态未由本批改变。

#### 后续 Pipe 配置重载与新 manager 读取（既有测试隔离复跑，2026-12-03）

- 被测干净 HEAD 为 `25bcaa1987f88e378d33bca9f8d7a18391d233d6`，与 `Master@f928bab7f4f9d297081f80024f34e9909774b18d` 的 tree 均为 `fc0a0f4942cff46f2135d052c13e0eabb6bf9af5`。复用 `crates/screenpipe-core/src/pipes/mod.rs` 的两个既有用例，未新增测试、修改产品代码或依赖；运行前后源码、锁文件、两个工作区状态及主 checkout 受保护文档哈希均未变。
- 平台为 macOS arm64，Rust 1.98；执行时间 2026-12-02 20:06:06–20:06:43 UTC（本机 UTC+8 为 2026-12-03）。cwd 为 `feature-rebrand-ab-cleanup` worktree 根，Cargo 使用 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin/cargo`。`python3 -I /private/tmp/rb-reload-d_iayotw/run-reload.py` 编排 exit 0，每条 Cargo 命令均由 `/usr/bin/sandbox-exec -f /private/tmp/rb-reload-d_iayotw/tests.sb` 包裹；HOME／TMPDIR／XDG 目录均为合成目录，离线复用现有 Cargo 缓存及该 worktree 自有 target，不共享 CARGO_TARGET_DIR。

| 实际命令 | 退出码与实际结果 | 日志及 SHA-256（证据根内） |
|---|---|---|
| `cargo test --offline --locked -p screenpipe-core --lib pipes::tests::bundled_admission_ -- --list` | exit 0，收集 3 项，两个选定完整名均恰好出现一次；此步骤不是测试执行 | `list.log`：`9cd8934d0133940d0938efbde7b9d3d3d284ceff3db881b6d2ef7a3aad999369` |
| `cargo test --offline --locked -p screenpipe-core --lib pipes::tests::bundled_admission_preserves_completed_tasks_across_reload_and_restart -- --exact --nocapture` | exit 0，1 passed／0 failed／718 filtered out，0.11 秒 | `run-1.log`：`2fd702c1d02474605c6b72b74287a109fd094d9251f657e68592c84632760d0f` |
| `cargo test --offline --locked -p screenpipe-core --lib pipes::tests::bundled_admission_keeps_pause_durable_without_consuming_a_slot -- --exact --nocapture` | exit 0，1 passed／0 failed／718 filtered out，0.20 秒；同一用例内分别验证 enable_pipe 与 update_config 暂停路径 | `run-2.log`：`ba1dcfe9777a20698a2b818d77d2609c96680d779b4c571287c498045b8072b6` |

- 第一项在临时 pipes 目录中配置任务，验证被拒写入不改变六个所选路径的字节／不存在状态；经 `reload_pipes()` 及新建 `PipeManager` 后 `load_pipes()`，所选任务仍启用、`ai_agent` 仍为 `chosen-model`，内置任务识别与快照不变；另验证已有任务可编辑、旧 `preset` 键被拒且不写回。第二项注入本机覆盖临时文件写入失败，验证不得报告成功暂停或改变内存启用状态／pipe.md；成功暂停写入本机覆盖后，reload 与新 manager 读取均不复活任务，另外两条任务保留启用状态且 pipe.md 字节未变。两个用例各使用首次 reload，不靠连续调用落入 2 秒防抖窗口取得通过。
- 用例手工设置 `Some(2)` 准入上限，只验证该既有代码分支的保真，不表示产品重新按套餐分档，也不证明生产消费者会设置此上限。第三个收集名 `pipes::tests::bundled_admission_keeps_exact_assets_exempt_and_paid_tasks_unlimited` 本批未执行；其历史命名不作为当前产品付费语义。718 filtered out 不计通过，两个既有用例不计新增测试目标，不与其他批次相加。
- 沙箱拒绝网络、白名单外用户文件、真实 keychain 路径及相关凭据服务／security 工具；合成哨兵读取返回包含准确路径的 `PermissionError: Operation not permitted` 且 stdout 不含哨兵内容，`sandbox_probe.blocked=true`。这只是隔离自检，不是全进程网络尝试计数或 OS／TCC 行为验收；未启动 App、调度器、任务执行器或模型，未读取真实录制／Provider 凭据，未操作已安装 App 或重跑安装预检。

| 证据根 `/private/tmp/rb-reload-d_iayotw/` 内产物 | SHA-256 |
|---|---|
| `results.json` | `cfb189ebe04c6d815761687c09ba8f8e6bfa1de0eb2324b08a304057972ecde5` |
| `manifest.json` | `fb8ee2db0eaa265d77cddc527b3eeff5ca6c14f1708c6c52a12f781f7215849f` |
| `run-reload.py` | `2368812bdae750919bf42d347a900c53e7fdf1634a7bfeb894760d8c5695694c` |
| `tests.sb` | `70ae2343eb979f9adf4b013392a85abf3920410efaebd4e64b5726ecd95320d9` |

- 收据、脚本、沙箱与三个日志哈希已逐份核对；`passed=true`、`source_unchanged=true`、`main_and_protected_document_unchanged=true`。关键命令、结果与限制已持久记录于本文，临时证据根仍可能被系统清理。本批未修改覆盖映射／报告或执行覆盖门禁，仅编译并执行 core 测试目标，未构建 App、合并、安装、push 或发布。
- **结论仅补 E1／E6 中所选 Pipe 配置重载与新 manager 读取的局部证据**：不覆盖全部 schedule／connections／run_in 字段、真实任务运行、App 进程重启或录制数据库；不能与独立 settings、workflow、Pipe SQLite 历史测试相加当作同一完整合成档案的升级／回退验收。撤回后运行兼容性、T020 依赖及其余 FR／SC 缺口不变，T020／T021 保持 `[ ]`，新版 App 运行验收状态未由本批改变。

## T025 活展示消费者补漏（2026-12-03，局部完成）

- 独立复核确认两处活入口遗漏：任务详情与错误日志通过 `parsePipeError` 仍展示产品套餐／升级提示；ACP 选择器的边界说明仍暗示存在 Screenpipe plan。本次在 `fix/rebrand-plan-copy` 修复这两处展示，不把它们仅归为验收缺口。
- 被测 HEAD 为 `f928bab7f4f9d297081f80024f34e9909774b18d`；运行时未提交的六个代码／测试路径为 `apps/screenpipe-app-tauri/lib/pipe-errors.ts`、`lib/__tests__/pipe-errors.test.ts`、`lib/__tests__/pipe-advisories.test.ts`、`components/__tests__/clean-pipe-stdout.test.ts`、`components/settings/acp-boundaries.tsx`、`components/settings/acp-boundaries.test.tsx`（后五项同属该 App 目录）。这六路径的修复后 `git diff --binary -- <六路径>` SHA-256 为 `729cdf5e0bfe26c5bb181ba489fc7a996f0a4a776b1e074b45fc2bb62bc6214e`；后补功能文档、索引与规格说明不计入被测差异，也不声称整个最终提交均经过产品测试。
- `credits_exhausted` 的结构化／文本分支统一复用已有 `QUOTA_USAGE_LIMIT_MESSAGE`，不回显可能带购买引导的 Provider 原文；`model_not_allowed` 复用 `buildModelNotAllowedMessage`，从未小写的原始消息提取模型名。错误分类、额度字段、`isActionablePipeError`、重试及本地认证语义不变。ACP 仍点名所选适配器，并说明登录与计费由其负责。
- 回归断言收紧而非删除：额度／模型文案禁止产品套餐词，检查结构化额度值与模型名大小写；三个 stdout 回退断言改为中性恢复文案；ACP 遍历全部说明行禁止 plan／upgrade／business／subscription 语义，保留既有归属与凭据不转发断言。`buildPipeAdvisories` 仅有自身与测试引用，其无生产消费者的升级 action 本切片未修改，不宣称全仓零残留。

### 实际执行与结果

- 平台 macOS arm64；Node `v24.19.0`、Vitest `1.6.1`。cwd 为 `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/fix-rebrand-plan-copy/apps/screenpipe-app-tauri`。红测时间为 2026-12-02 19:29:45–19:29:49 UTC，绿测为 19:32:26–19:32:29 UTC，类型检查为 19:33:32–19:33:43 UTC（本机 UTC+8 均为 2026-12-03）。
- 以下命令均由 `/usr/bin/sandbox-exec -f /private/tmp/rb-copy2-6lsmknpy/tests.sb` 包裹，使用编排收据中的最小环境；直接调用已有本地工具，不经 `bun x` 安装或联网。

```text
/Users/pis/.nvm/versions/node/v24.19.0/bin/node ./node_modules/vitest/vitest.mjs run --config vitest.config.ts --no-cache --maxWorkers=1 --minWorkers=1 --reporter=default --reporter=json --outputFile=/private/tmp/rb-copy2-6lsmknpy/red-vitest.json lib/__tests__/pipe-errors.test.ts lib/__tests__/pipe-advisories.test.ts components/__tests__/clean-pipe-stdout.test.ts components/settings/acp-boundaries.test.tsx
/Users/pis/.nvm/versions/node/v24.19.0/bin/node ./node_modules/vitest/vitest.mjs run --config vitest.config.ts --no-cache --maxWorkers=1 --minWorkers=1 --reporter=default --reporter=json --outputFile=/private/tmp/rb-copy2-6lsmknpy/green-vitest.json lib/__tests__/pipe-errors.test.ts lib/__tests__/pipe-advisories.test.ts components/__tests__/clean-pipe-stdout.test.ts components/settings/acp-boundaries.test.tsx
/Users/pis/.nvm/versions/node/v24.19.0/bin/node ./node_modules/typescript/bin/tsc --noEmit --incremental false
```

| 指定测试文件 | 修复前（exit 1） | 修复后（exit 0） |
|---|---|---|
| `lib/__tests__/pipe-errors.test.ts` | 15 passed／6 failed | 21 passed／0 failed |
| `lib/__tests__/pipe-advisories.test.ts` | 3 passed／1 failed | 4 passed／0 failed |
| `components/__tests__/clean-pipe-stdout.test.ts` | 23 passed／3 failed | 26 passed／0 failed |
| `components/settings/acp-boundaries.test.tsx` | 5 passed／1 failed | 6 passed／0 failed |
| 合计（恰四个文件均有实际断言执行） | 46 passed／11 failed，共 57 项 | 57 passed／0 failed |

- 红测失败均为旧展示文案的断言差异，不是导入或收集失败；修复前后测试文件字节一致。Vitest JSON 的 suite 汇总与失败断言计数不一致，本文只使用逐文件 assertion 结果，不将其 suite 数当作文件数。类型检查 exit 0、日志为空，收据记录 `source_unchanged: true`；该类型收据没有 `verified` 字段，不补造该结论。
- 依赖通过符号链接只读复用主 checkout 的既有 `node_modules`，未安装或更新依赖。使用独立 HOME／TMPDIR／XDG／合成数据目录；沙箱拒绝网络、真实 keychain 与白名单外用户文件内容，只对依赖路径的祖先目录增加 literal `file-read-metadata`，没有放开祖先目录内容读取。哨兵拒读检查同时要求错误包含哨兵完整路径与 EPERM；四文件均实际收集并执行。运行期间六路径未变，主 checkout 与受保护研究文档哈希未变。

| 收据／日志（证据根 `/private/tmp/rb-copy2-6lsmknpy`） | SHA-256 |
|---|---|
| `red-results.json`（exit 1，预期红测已核实） | `e164ab244aec9e9c3bb359c14e829c5070d4ed4a3d6b079932fcf9d069edaa61` |
| `green-results.json`（exit 0，57 passed） | `c14f4add6060586a81bdf161238582784de4bcdd6314396e47f45a5c87f4c0c5` |
| `typecheck-results.json`（exit 0，源码未变） | `fd3a6a3b5b009fd5c0d1a00ad3e58cbec1d0ac9e2151ee137ccff1e7cd645641` |
| `red-vitest.log` | `986b6106acb23ceda2b1c6b792d388b4528c0e51a6c35f0c423647bd00cbf872` |
| `green-vitest.log` | `ebb368c225fc6efbfdc174e942287b2d3c9c7814b742a816c2c5351fc7fab647` |
| `run-tests.py` | `7d4fe9e791f65b1912b843b979d70451c6b775567b0acd767b605ec641f98a5b` |
| `tests.sb` | `34a788fb71540560b2ffdae831922faf9a4dce8fc9230a7485bb2d3af3511191` |

- 首次编排失败单独保留在 `/private/tmp/rb-copy-fi978ew7/red-results.json`，SHA-256 `f9577f55bb93cbd5060d6598856ca4656beed99389fa44d6baef8c3b701e12f6`，`verified: false`：Node 在读取依赖祖先 `/Users/pis` 的元数据时被拒，未进入测试，不记作产品红测。新根修正元数据权限与哨兵判据，没有覆盖原收据。临时目录可能被系统清理，关键命令、计数、差异哈希与限制已抄录于本文。
- **结论仅为两处展示语义补漏及其前端回归通过**：未运行真实 Provider、App、截图、采集或安装预检；未重跑原生、bindings、i18n、覆盖生成或其他历史测试；未合并、安装、push 或发布。T020／T021 仍为 `[ ]`，完整认证矩阵、持续采集、完整档案升级／回退与真实 App 验收未由本批关闭；A／B 和整体 FR／SC 仍不能宣布完成。

## T020／T021：专用构建受阻与重启编排准备（2026-12-03，未关闭任务）

- **被测版本／环境**：macOS arm64，官方 E2E 构建及队列 helper 测试的完整源码 SHA 见归档构建收据 `before_repository.head`（分支 `Master`）；相关产品源码无未提交 diff。主 checkout 仅有既存未跟踪研究文档，其 SHA-256 前后均为 `c3e2ba13fd073377beb22b7e3a3f809b540271fce294548217b3c50cce0c1e16`，未读正文、修改或暂存。后续重启脚本与测试仅在临时证据目录创建，未执行真实重启模式。
- **唯一一次官方 E2E 构建**：2026-12-03 12:32:32–12:32:33 UTC，在 `apps/screenpipe-app-tauri` 执行 `/Users/pis/.bun/bin/bun --no-env-file run build:tauri:e2e`，exit 1。官方队列取得并释放构建槽，但报 `machine-wide sccache did not start`；未进入 Tauri 编译阶段，未见 `--features e2e`／`--no-bundle` 执行标记，无 Rust 编译错误码。原有 target SHA-256 前后均为 `74b14a056205593b01b6c993d2f4d3fa87db416eece8a0463df158b32812edb0`（286177920 字节），没有新的 E2E 产物。本次是环境前置校验失败，不是产品编译失败、采集失败或业务断言失败；严格停止，未重试、手动启停／重配缓存或本地编译回退。
- **构建期间的真实 App 边界**：前后 PID 均为 `33104`，3030／11435 owner 一致；主程序 SHA-256 均为 `16ce6cc938fb8c62214e40bdd436a3f0b2c50ae6baeeff6b39dc23f25f498d53`，`capture_intended=false`、`capture_running=false`、`keep_search_after_quit=true`。未安装替换、启动第二实例、操作录制／设置、读取真实录制正文／活动数据库／Provider 凭据或调用模型。这是构建收据中的时点结果，不代表之后又进行了运行核验。
- **队列 helper 合成测试**：12:36:10 UTC，在同一 cwd 执行 `/Users/pis/.bun/bin/bun --no-env-file test scripts/native-build-queue.test.ts`，exit 0，6 passed／0 failed、30 次 expect、182 ms。仅验证既有 ORT 链接、worktree 解析、时长显示、合成 stats 匹配及测试命令路由；不请求构建槽或访问缓存服务，不能证明本机缓存可用。
- **最后一次只读文件核对**（12:38:18 UTC）：18 个登记 worktree 均存在且具有 App manifest，存储的 18 个 base 与当前有效 worktree 一致；`owner.json` 不存在、锁文件存在，但未核验实际持锁者。仅核对的候选 `/Users/pis/.local/bin/screenpipe-rustc-wrapper` 不存在，不能扩展成整个 PATH 都没有 wrapper。未连接缓存服务；未发现失效 worktree，底层校验失败原因仍为 `not_confirmed`，不据此 prune、修改配置或宣称修复。
- **两次真实重启仍未执行**：已获准临时关闭并恢复“退出后仍保持搜索可用”，但当前设置 WebView 的 AX 层只暴露无子控件的 group，未找到唯一可操作的开关，也无正式 HTTP 设置入口。未按坐标盲点、直接改真实 store、借用权限重启命令或强杀；已请求用户在“设置 → 常规”手动关闭该开关，结束后须恢复为开启。尚无手动关闭的确认，不能用同 PID 的 UI 重开或先前暂停态安装替换充当采集恢复重启。
- **重启编排仅准备／合成验证**：新增临时 `restart_acceptance.py` 与 `test_restart_acceptance.py`，通过哈希校验后可导入旧 `capture_window.py` 的元数据／托盘／安全停录原语，不调用其历史 main。仅初始获准录制窗口允许 resume；每次重启都要求旧 PID 消失、新 PID 不同、端口归属及程序哈希正确、启动 ready、采集双标志自动恢复，并在新进程内重新建立计数基线。90 秒窗口要求至少两次持久计数增长和末帧推进。正常退出最多等待 60 秒；确认框只按精确标签匹配，超时尝试取消，不强杀或补点恢复。最终必须确认暂停与退出设置恢复；脚本不能操作该设置，恢复前不得报告整体验收通过。
- **最终合成测试命令**：12:59:32 UTC，在主 checkout 使用 `python3 -I /private/tmp/rb-two-restarts-lzt5l2qu/test_restart_acceptance.py`，exit 0，11 tests／OK。覆盖同 PID 拒绝、暂停／部分恢复拒绝且无 resume、旧 PID 超时不 launch／强杀、确认框不可操作时有界停止、计数下降／不增长／时间不前进拒绝、开启后台搜索时退出前阻止及无显式模式时不加载 live helper。准备过程中相同 11 项自测通过三次，不相加为 33 项；最后收据与源码哈希见下表。测试使用 FakeOps，不验证真实 AX、退出、启动或异常收尾，不能当两次 App 重启证据。

本切片将关键脱敏结果及未执行的编排源码排他复制到 `evidence/2026-12-03-runtime-blockers/`，不只保存易被系统清理的临时路径。归档脚本是本机一次性验收准备，不是产品入口；live helper 仍依赖临时路径，不能从归档直接视为可运行或已经完成。原构建 runner／before／intent 的哈希已由归档的只读核对收据保留，未保存原始构建输出、签名身份或录制内容。

| 归档文件（相对本规格目录） | SHA-256 |
|---|---|
| `evidence/2026-12-03-runtime-blockers/official-e2e-build-results.json` | `c043eccbad45c047341391e540debbc4926b1e1f315647450cb6234e2f361482` |
| `evidence/2026-12-03-runtime-blockers/queue-helper-test-results.json` | `92478458f363ae6872201e49f3b8916e301775fb474e9e085eeadc9ca3f2f13a` |
| `evidence/2026-12-03-runtime-blockers/queue-readonly-disposition.json` | `473d25d3a9f10450825611aff814882c9d24f32616b375cba393102df00c3bde` |
| `evidence/2026-12-03-runtime-blockers/restart-synthetic-results.json` | `603a1e60565516a8092451cc6e4abeb3e7946325d5ddf9d923265849aff479d9` |
| `evidence/2026-12-03-runtime-blockers/restart_acceptance.py` | `30d182489eaa9a04c23afcec91d0e802d26537e2ad426d811c3567ec65db93d5` |
| `evidence/2026-12-03-runtime-blockers/test_restart_acceptance.py` | `22206e85007f40ce15b5e24f364ca4fc583d24e8887a84cf98c5a70d8171927a` |

- **结论与未覆盖**：E2E 新构建 failed-before-compilation；完整合成档案产品读写／升级／撤回 not-run；两次真实采集恢复重启 blocked；队列 6 项与重启编排 11 项仅为各自合成测试。E1–E8、FR／SC 的既有开放边界不变，不新增完整矩阵通过，不勾 T020／T021，不代表 SDD140 最终交付。未重跑原生、ACP、MCP、跨平台、真实 Provider 或故障矩阵；未 push／发布。

## T020：Parquet 迁移后的 workflow catalog 契约补证（2026-12-12，局部通过）

- **范围与版本**：本次只补前述 `workflow_catalog_retains_automation_evidence_after_parquet_migration` 已收集、未执行的缺口，不恢复 141 的 deferred 项。被测主 checkout 为 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`，前后已跟踪源码无 diff，仅有既存未跟踪研究文件；未读取其正文或修改、暂存它。证据写入同一 HEAD 创建的独立 `fix/rebrand-ab-acceptance` worktree。macOS arm64，`cargo 1.98.0 (797e8a9bc 2026-08-05)`、`rustc 1.98.0 (88d9e12ae 2026-08-18)`。
- **源码与 runner**：测试文件 SHA-256 `809fa6c61adf9b2a123009088539f786843023bda69c16e080a5882324c12fd7`，与 2026-12-02 Pipe／workflow 路由批次记录一致。新 worktree 没有 target，因此在主 checkout 走 Cargo 离线增量收集，不把来源不明的旧二进制直接当作当前版本证据。Cargo 选择 `target/debug/deps/workflow_catalog_contract_test-4c900098c85692c4`，SHA-256 `9d660265088cc8c6774750eca224a8a8f75445c3142eb460cbc77cd774867ea1`，沙箱执行前后未变。未安装依赖、改锁、启动或修复共享缓存；收集未触发本轮新编译。Cargo 输出含既有 `rust-objcopy` 找不到 `libLLVM.dylib` 及未使用代码等 warning，收集 exit 0；不将 warning 隐去，也未修无关问题。
- **编译／收集与执行分离**：Cargo 收集在主 checkout、原有开发环境执行；测试体仅在新临时根 `/private/tmp/rb-t020-parquet-7578uj12/` 执行。执行环境通过显式环境字典清空继承变量，独立 HOME／TMPDIR／XDG 目录，只保留系统 PATH 和 `RUST_BACKTRACE=1`。沙箱拒绝全部网络、`/Users/pis` 文件读写（仅允许读取已固定哈希的测试二进制）、`/Library/Keychains` 与三项凭据服务 mach lookup。探针确认合成哨兵读取和回环 bind 均被拒绝，exit 0；这只验证该两项探针，不冒充逐条沙箱规则或请求尝试计数验收。未启动真实 App、采集、监听本地 API 端口、读取真实录制／凭据或调用模型。

**实际命令与结果**（Cargo cwd 为主 checkout；沙箱 cwd 为上述临时根；执行时间为 2026-12-12 08:09:14 UTC）：

```bash
# 主 checkout；RUSTC_WRAPPER 等三项执行前均未设置，未改编译配置。
env -u RUSTC_WRAPPER -u RUSTC_WORKSPACE_WRAPPER -u CARGO_TARGET_DIR \
  PATH=/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH \
  cargo test --offline --locked -p screenpipe-engine \
  --test workflow_catalog_contract_test \
  workflow_catalog_retains_automation_evidence_after_parquet_migration -- --exact --list

# 以下两条由显式隔离环境启动；完整 argv／环境见归档 results.json。
/usr/bin/sandbox-exec -f /private/tmp/rb-t020-parquet-7578uj12/tests.sb \
  /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/target/debug/deps/workflow_catalog_contract_test-4c900098c85692c4 \
  workflow_catalog_retains_automation_evidence_after_parquet_migration --exact --list
/usr/bin/sandbox-exec -f /private/tmp/rb-t020-parquet-7578uj12/tests.sb \
  /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/target/debug/deps/workflow_catalog_contract_test-4c900098c85692c4 \
  workflow_catalog_retains_automation_evidence_after_parquet_migration --exact --nocapture
```

| 阶段 | 退出码 | 实际结果 |
|---|---|---|
| Cargo 精确收集 | 0 | 1 test，0 benchmarks，增量检查 0.76s |
| 同一二进制沙箱精确收集 | 0 | 恰好 1 项，完整名称符合预期 |
| 同一二进制沙箱精确执行 | 0 | 1 passed／0 failed／1 filtered out，0.38s |

- **编排偏差保留**：首轮命令在 Cargo 命令之后用 zsh 只读变量 `status` 接收退出码，shell exit 1；未取得该轮 Cargo 退出码，不计通过。仅将变量改为 `rc` 后复跑收集并取得 exit 0；同路径收集日志被覆盖，归档只含第二轮日志，不声称保留了首轮原始输出。此错误未进入测试体执行，不是产品红测。
- **关键断言**：合成 SQLite 数据迁移后为 `HybridParquetV1`，resident `accessibility_tree_json` 已清空，`verify_storage()` 通过；真实进程内 SCServer router 仍从 Parquet 提供预期 automation 节点、坐标和 capture identity。用例还覆盖已有本地认证、历史访问策略、帧身份不匹配、坏 catalog 503，以及发布失败后草稿可重试／拒绝写入不覆写。这是既有用例的首次补跑，不新增测试或产品代码；详情 pipe 请求仍仅断言响应体，不能由本次补跑宣称其 HTTP 200 契约已验收。

**持久证据**：已将脱敏收据、原始测试日志和沙箱规则归档到 `evidence/2026-12-12-parquet-contract/`，不只依赖会被清理的临时根。`manifest.json` 记录 Cargo 命令、工具链、源码／锁文件哈希及其余归档校验值。首次暂存检查因原始日志行尾空格／末尾空行 exit 2，未创建提交；保留日志字节与哈希，仅在本批目录的 `.gitattributes` 为 `*.log` 关闭这两类空白检查，不影响其他目录或源码。

| 归档文件 | SHA-256 |
|---|---|
| `manifest.json` | `992caa48b4974f7c1914e3467298b67e02a1e39ec7b763b9a81104adcd759905` |
| `results.json` | `2d4a9ffb4f0145a92cf3fed223bc27d4380a49455ef454e5e204e4d7b1f88fd0` |
| `cargo-list.log` | `3f39208b23dae79e34ace8b5221950e7779bd2ceb4e5c3e1cda8d4bd42ab6984` |
| `sandbox-list.log` | `c82987fcfb2e004b2a7744a417f733604a49de9089e5d32fd36ce360755b06fe` |
| `sandbox-run.log` | `b0ac7c0b92b1b32654a7140b6be55ec7948d0055d38d518560cd93f037835d22` |
| `probe.json` | `31b08dad9c92f4741ace856f2af7dd996466fd4600403beb88286fa64ea65dd2` |
| `tests.sb` | `e9a6d588ff291c9ef7d4876970179a99aa88ac4f45a07f28358392b9eeded2c7` |

- **结论与下一步**：本批只补 FR-010／SC-006 的合成存储与路由局部证据，不与其他批次相加为整体验收；T020／T021 均保持 `[ ]`。未改生产源码、测试、覆盖映射或生成报告，未跑官方 Tauri 构建／绑定／安装或操纵已安装 App。MCP 仍缺独立包所需 SDK／runner，未安装或重试，历史 blocked 事实保留。持续采集写入／查询、两次真实采集恢复重启、writer／资源／token 观测、完整故障／跨接口认证矩阵、完整合成档案升级／撤回及 Windows／Linux 原生仍未关闭；真实 App／录制／安装须另获具体授权并协调原生队列。未合并、push 或发布。

## T020：本机签名安装、持续写入窗口与 MCP 认证补证（2026-12-12，局部通过）

### 授权、来源与隐私边界

- 用户明确授权本机编译安装 App 并进行验收；遇到 MCP 缺包后，另行选择补齐锁定依赖：先离线缓存，缺时下载锁文件指定包，保持 `--frozen-lockfile --ignore-scripts`。本批不是发布，不恢复 141 的 deferred 项，不授权合并或 push。
- 构建及 MCP 被测源码均为主 checkout 的 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`。`fix/rebrand-ab-acceptance` 在产品代码上与该 HEAD 无差异，只承载验收记录。构建使用原版安装器，SHA-256 为 `a699ed4fc0158e0cae77c2a1a65e20f0d932a7a506e23c50dc172934942a150e`；后述 `34678238ec4bdf99fb656813ef13e3f1922697dd` 只修改外部 Bun 安装脚本、测试和安装文档，不在此次 App 构建中，也未用于重跑完整安装。
- 平台为 macOS arm64，Bun 1.4.5；MCP 使用已有包级 Node v24.19.0／Vitest 4.0.18。原生构建只走 `app:install:local` → 官方 `tauri:build` → machine-wide native build queue，未裸跑 Tauri／Cargo 或另起编译链；事前与并行会话核实无 App／原生构建时段冲突。
- App 在真实用户桌面执行已授权采集，不是 no-capture 或合成档案测试。验收只读取允许列出的 `/health`、`/install-state`、进程／签名身份、帧计数与 CPU／RSS 元数据；不读取或归档录制正文、数据库行、真实 API key、OAuth token 或 Keychain 内容，不调用模型。签名身份检查通过官方脚本完成，不提取签名私钥。MCP 使用临时 HOME／TMPDIR／XDG、显式清空的继承环境、合成 key 和 `127.0.0.1` 随机端口；未使用系统沙箱或网络抓包，不能据用例结构宣称系统级零外发。

### 官方安装与安装器缺陷

App 目录为 `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/apps/screenpipe-app-tauri`，原始收据根为 `/private/tmp/rb140-app-install-20261212-o0d817kj/`。安装／预检的 PATH 含既有 Rust 1.98 工具链，不升级工具链。

| 阶段／实际命令 | 退出码与结果 | 归档收据／日志 |
|---|---|---|
| `bun --no-env-file run app:install:local --check` | 0；原 App 未运行，两标准端口无 listener，选择 `not_running` 冷启动路径 | `install-precheck.json`／`.log`、`before-metadata.json` |
| 第一次 `bun --no-env-file run app:install:local` | 1；前置 MCP 打包找不到 `@modelcontextprotocol/sdk`，未进入 Rust 编译或替换已安装 App，队列释放 | `install-result.json`、`install.log` |
| MCP 包目录：`bun --no-env-file install --frozen-lockfile --ignore-scripts --cache-dir /Users/pis/.bun/install/cache --offline` | 1；`zod` 不在离线缓存 | `mcp-deps-results.json`、`mcp-deps-offline.log` |
| 同目录、同命令去掉 `--offline` | 0；安装 1 个包，未运行依赖安装脚本，`bun.lock`／`package.json` 前后 SHA-256 完全相同；包级 `node_modules` 被忽略 | `mcp-deps-results.json`、`mcp-deps-locked-online.log` |
| 第二次 `bun --no-env-file run app:install:local` | 1；签名构建、原子交换与冷启动已完成，但安装器最后的进程启动时间交叉核验失败，不能把命令整体改记 exit 0 | `install-2-result.json`、`install-2.log`、`after-install-2-metadata.json` |
| 安装后原版 `bun --no-env-file run app:install:local --check` | 1；复现“进程启动时间与交接记录不一致” | `post-install-precheck-red.json`／`.log` |

- 第二次构建复用已校验 MCP 产物 `2581a8c7ffeb`，Rust `debug-dev` 编译完成，使用 Fenri Local 签名；官方队列持有约 2 分 4 秒后释放。日志中的既有 warnings、`rust-objcopy` 去调试信息失败及“无公证凭据，跳过 notarization”均保留，不冒充公开发布／公证或第三方分发权利验收通过。
- 新实例 PID `39966` 同时持有 3030／11435，`/install-state` 与 `/health` 均 HTTP 200：采集意图与运行均为 true，`search_only=false`，`startup.phase=ready`、`status=healthy`、`frame_status=ok`。已安装主程序 SHA-256 为 `4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b`，运行观测前后未变。
- 失败定位：原版 `ps -o lstart=` 为 `六 12月/12 16:29:30 2026`；Rust 交接身份 `started=1797064170113031` 微秒，即同一进程的 `08:29:30.113031Z`。固定 `LC_ALL=C`、`TZ=UTC` 时同一 PID 返回 `Sat Dec 12 08:29:30 2026`。不是 App 启动失败，而是安装器把不可解析的本地化日期误报为身份时间不一致。
- 安装收据仍为 `mode=not_running`、`stage=launching`、`backupRemoved=false`；备份 `/Applications/.screenpipe-local-install.5xg7N2/screenpipe.app` 保留，未手改收据、删备份、强杀、自动回滚或再整包重装。后续健康与写入观测不追溯把官方安装状态机改记为 `startup_verified`／`capture_verified`。
- 原生构建只产生 `src-tauri/gen/schemas/capabilities.json` 的生成差异（多一项 LM Studio deep link），已保存精确 `generated-capabilities.diff` 后仅还原此生成噪声；主 checkout 已跟踪源码回到无 diff，既存未跟踪研究文件未动。

### 安装器 locale 修复：先红后绿

独立分支 `fix/install-local-locale`、提交 `34678238ec4bdf99fb656813ef13e3f1922697dd`，仅三个文件：`scripts/install-local-macos.ts`、对应测试、`docs/macos-dev-builds.md`。只对获取启动时间的 `ps` 子进程固定 `LC_ALL=C`／`TZ=UTC`，严格按字段解析为 UTC；分别报告无法解析和真实时间不匹配，保留 PID／CDHash／UID／可执行路径／原数据根与小于 1000ms 的启动时间校验。

| 实际命令／环境 | 退出码与非零执行数 | 证据 |
|---|---|---|
| 修复 worktree 的 App 目录，`TZ=Asia/Shanghai bun --no-env-file test scripts/install-local-macos.test.ts`；先只提取旧 `Date.parse` 实现 | 1；19 passed／2 failed，分别复现宿主时区解释错误和真实中文 `ps` 输出不可解析 | `locale-tests-red.json`／`.log` |
| 相同命令，应用严格解析与子进程环境修复后 | 0；21 passed／0 failed，含真实中文／非 UTC 宿主环境下的 `ps` 回归；未改变父进程环境 | `locale-tests-green.json`／`.log` |
| 只读复用主 checkout 已有 TypeScript 和 `@types`，`tsc --noEmit --strict --skipLibCheck --moduleResolution bundler --module esnext --target esnext --types bun --typeRoots <主 checkout App>/node_modules/@types scripts/install-local-macos.ts scripts/install-local-macos.test.ts` | 0；完整可执行路径与 argv 见收据，无新增依赖 | `locale-typecheck.json`／`.log` |
| 修复 worktree：`TZ=Asia/Shanghai bun --no-env-file scripts/install-local-macos.ts --check` | 首次 1，PATH 缺 `cargo`，不是 locale 回归；按此前安装环境加入既有 Rust 1.98 `bin` 后 0，确认 PID 39966、原数据目录、交接能力及签名，选择 `recording` 路径 | `locale-precheck-green.json`／`.log`、`locale-precheck-green-2.json`／`.log` |

此修复只读预检通过，未用修复版再次执行完整构建／替换；不改变已安装 App 二进制来源。修复差异与三个源码 SHA-256 均在 `locale-fix.diff`、`locale-fix-sources.json` 留存。

### MCP：原缺依赖阻塞项补跑，六个参数化分支通过

cwd 为主 checkout 的 `packages/screenpipe-mcp`。显式 Node 路径为 `/Users/pis/.nvm/versions/node/v24.19.0/bin/node`，runner 为包级 `node_modules/vitest/vitest.mjs`，没有使用会隐式安装依赖的 `bun x`。精确命令如下，完整环境与绝对路径见 `mcp-auth-results.json`：

```bash
node node_modules/vitest/vitest.mjs list src/http-server.test.ts \
  -t "authenticates upstream independently of the MCP bearer" --json
node node_modules/vitest/vitest.mjs run src/http-server.test.ts \
  -t "authenticates upstream independently of the MCP bearer" \
  --reporter=verbose --reporter=json --outputFile=<证据根>/mcp-auth-report.json
```

两条测试命令均 exit 0，先精确收集 6 项，随后 **6 passed／0 failed／27 skipped**；未运行该文件其他用例或整包测试，没有重建 MCP `dist/`。

| 参数化分支 | 断言及结果 |
|---|---|
| `local-only ignores generic` | generic key 不代替 local key，合成上游拒绝 403；passed |
| `local-only accepts explicit key` | 显式 local key 成功，合成检索结果符合预期；passed |
| `local API key` | local key 优先于 generic key，成功；passed |
| `API key fallback` | 非 local-only 且没有 local key 时使用 generic key，成功；passed |
| `missing upstream key` | 缺上游 key，调用拒绝为 `HTTP error: 403`；passed |
| `invalid upstream key` | 错误上游 key，调用拒绝为 `HTTP error: 403`；passed |

每项均只产生一个 `/search?q=fixture&limit=1&starred_only=true` 上游业务请求，不把 MCP 客户端 bearer 转发给上游；成功分支使用合成上游 key。测试走 `http-server.ts` 的 `makeFetchAPI`，**没有**调用 `client.ts` 的 CLI／Keychain 发现链，也没有验证该链的 stderr 次数、stdio 入口、桌面客户端握手或真实 Provider。

首轮外层编排误把 Vitest 4 的 `skipped` 当作执行项（仅排除了 `pending`），因此编排本身 exit 1、原 `mcp-auth-results.json` 的 `passed=false`；不是六项产品断言失败。原日志／JSON 报告未改写，另用 `mcp-auth-reconciled.json` 按原报告精确核对六项 passed 与 27 项 skipped，未重新执行测试。锁文件／包声明哈希仍未变。历史缺包 blocked 记录保留；仅本次选定六分支已从 not-run 补为局部通过，不能代替完整认证矩阵。

### 有界真实持续写入与资源观测

复用固定 SHA-256 的 `observe_runtime.py`，只变更 label，不覆盖前轮结果：

```bash
python3 -I <证据根>/observe_runtime.py \
  --expected-hash 4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b \
  --seconds 120 --interval 10 --label runtime-cold-start
python3 -I <证据根>/observe_runtime.py \
  --expected-hash 4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b \
  --seconds 120 --interval 10 --label runtime-growth-window
```

- **第一窗未通过**：08:32:00–08:34:00 UTC，13 次采样，`frames_db_written=3` 恒定、零正向增长，exit 1／`insufficient_persistent_growth`。全程 health 为 healthy，心跳 519→986、去重计数 65→69、attempts 68→72；这些符合静止内容去重／focus-aware idle 的行为，不能由此判 writer 故障，也不能把该窗口写成持续写入通过。后续单点 74 不用于补点修复此失败窗口。
- **第二窗通过既定增长判据**：08:54:06–08:56:06 UTC，120 秒、13 次有序采样，始终 PID 39966。持久帧依次为 `88, 90, 90, 90, 95, 99, 102, 102, 103, 112, 115, 119, 120`，单调不减，9 次正向增长、净增 32，exit 0。采集意图与运行均为 true，`search_only=false`；每次 `healthy`／`frame_status=ok`／`startup.phase=ready`，writer 未降级、vision write 未停滞，fatal／contention／pool reopen 计数均为 0。`frames_dropped` 与 `pipeline_stall_count` 各样本均为 0。
- **瞬时残差不得遗漏**：08:54:37 UTC（第 4 点）`silent_loss=1`，下一点回到 0，其余点为 0。此字段来自生命周期累计计数的残差，见 `crates/screenpipe-screen/src/metrics.rs:620-648`；独立 relaxed 读取并非原子窗口统计，不直接证明真实丢帧或其原因，也不能宣称全程零损失。未单独采集 `frames_dropped_timeout`／`frames_dropped_error`。归档首轮额外要求“所有残差恒零”而 exit 1，在写入新摘要前停止；随后拆分掉帧／停滞检查和残差记录，保留未满足项于 `archive-validation-note.json`，未修改原 runner 判据、样本或 passed 值，未重跑到通过。
- 原脚本末帧时间戳比较使用字符串，不适用于任意跨时区偏移；本批所有偏移均为 `+08:00`，另在 `runtime-growth-summary.json` 按 ISO 时区解析复核首尾从 `16:54:02+08:00` 推进至 `16:56:01+08:00`。核心证据是持久计数与同 PID 连续采样，不宣称跨偏移时间戳工具已验收。
- CPU 采样范围 7.5%–63.9%，RSS 2,079,856–2,494,944 KiB；是单进程样本范围，不是平均值、资源预算通过、性能对照或无回归证明。音频状态 disabled，不能推广为音频持续写入通过。此窗口未发真实内容查询，不证明单 writer、无新增 token 等待、故障恢复或重启后自动恢复。

### 持久归档、结论与下一步

全部原始日志、收据、观测脚本、源码差异、原 MCP 报告及更正记录归档于 `evidence/2026-12-12-macos-install/`（43 文件）。`manifest.json` 固定全部其余文件 SHA-256、被测 HEAD、修复提交、执行环境与限制；本批 `.gitattributes` 仅为原始日志与差异补丁关闭行尾空白／末尾空行检查，保持原始字节不变，不影响其他目录或源码。首次暂存检查因 `locale-fix.diff` 的补丁上下文空行 exit 2，未提交；仅将本批两项空白属性扩展到 `*.diff`，补丁及日志原字节和 SHA-256 未改。

| 关键归档文件 | SHA-256 |
|---|---|
| `manifest.json` | `ab4cdf24aa2f9c98b625b9eb9852be42c794c7d1cefc911429339868513f9878` |
| `install-2.log` | `50bb5e94926497066516a0bfe0f13c8475d74be470fc3e4f2fe32dfe3bbad31a` |
| `runtime-growth-window.json` | `9574dcbfeec5d0ba44e636d5da2d537094bbbda4e5896248765a352ded264a51` |
| `runtime-growth-summary.json` | `5b2795ce8c2a7d236196d04ed10cd95b83d89af4c65c59ceab28f3cbbfae117a` |
| 原 `mcp-auth-results.json` | `174a5f19b56810fc7449888240dcbde31f10a40d7fca146fb71495ffb3c21ced` |
| `mcp-auth-report.json` | `b2abeba6094c915e9d893f74a3f6d2dd9cbc0c55b797def4be7670727d1ae08e` |

本批补上 macOS 当前版本签名构建／交换／冷启动的观测、一个有界真实持续写入窗口、安装器 locale 缺陷红绿闭环及 MCP 六分支合成认证。**T020／T021 仍保持 `[ ]`，不相加为整体验收。** 安装器官方收据未闭环；`keep_search_after_quit=true`，普通 Quit 会保留进程，两次真实采集恢复重启尚未执行，不能拿当前 PID 或历史 no-capture 重启替代。需用户先在设置中关闭“退出后仍保持搜索可用”，再做正常退出／重开并核验恢复；未直接改 store、强杀或绕过设置。真实查询、单 writer／token 等待证据、完整故障／认证矩阵、完整合成档案升级／撤回及 Windows／Linux 原生仍未关闭；未读真实录制正文、未合并、push 或发布。

## T020：关闭后台搜索后的真实重启尝试（2026-12-12，未完成）

- **授权与前提**：用户确认已关闭“退出后仍保持搜索可用”。只读核验 PID 39966 的 `keep_search_after_quit=false`，采集意图／运行均为 true，health healthy、startup ready。已安装主程序 SHA-256 仍为 `4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b`，对应 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8`。已告知两次正常退出会短暂停录；并行会话确认不依赖 App、不占标准端口。没有授权合并或 push。
- **工具适配**：旧 `capture_window.py` 临时路径已不存在，旧完整编排绑定旧构建且要求初始暂停／结束恢复设置，故未直接运行旧 `main()`。本批固定复制既有 `restart_acceptance.py`、其 11 项合成安全测试及上批 `observe_runtime.py`，新增 `run_current_restarts.py` 适配当前二进制／元数据接口；复用旧 `restart_once`、正常托盘 Quit／确认框选择及 90 秒增长算法。ISO 时间戳按带时区解析，不使用字符串比较。新适配层 5 项合成测试通过；合计 16 项工具测试不是 App 业务通过数。源码与适配层哈希见 `intent.json`、`reused-tool-sources.json`、`live-command-intent.json`。
- **精确命令与结果**：原始证据根 `/private/tmp/rb140-two-restarts-20261212-40fj1c65/`，cwd `/private/tmp`；`python3 -I <证据根>/test_restart_acceptance.py` 与 `python3 -I <证据根>/test_current_restarts.py` 均 exit 0。随后 `python3 -I <证据根>/run_current_restarts.py --run-two-restarts` 于 09:29:46–09:31:27 UTC 执行，exit 1，`failed_invariant=persistent_growth_not_verified`。完整 argv、解释器路径、日志及哈希均保留。

| 实际阶段 | 事实与边界 |
|---|---|
| 第一轮正常退出／重开 | 已通过托盘 Quit 及确认框正常退出；旧 PID 39966 消失，确认无第二实例及两端口释放后，通过 LaunchServices 打开原安装包，新 PID 94841 不同于旧 PID。没有强杀或点击恢复录制。 |
| 新进程自动采集恢复 | 最终 `/install-state` 采集意图／运行均为 true、`search_only=false`、后台搜索开关仍 false；双标准端口同属 94841，startup ready、health healthy、frame_status ok、writer 未降级且 vision 写入未停滞。新进程 uptime 91.6 秒时持久帧为 67，attempts 68、dedup 1、dropped／silent_loss／stall 各为 0；只是该时点元数据，不补造完整窗口。 |
| 第一轮增长复合断言 | 未通过。判据同时要求至少两次计数增长、首尾带时区的末帧时间戳可解析且推进；旧算法仅在断言全部成功后返回 samples，异常路径未将窗口样本写入结果。故本批不能判定具体失败分项，不能归因静止去重、writer 故障或 timestamp 缺失。适配层安全测试未覆盖此异常留样缺口，保留为工具限制。 |
| 第二轮 | 第一轮失败即停，未执行；不能写成两次重启通过。 |
| 失败收尾 | 仅尝试取消本工具触发的退出确认框，返回 `not_ready`；没有强杀、重新启动、修改设置／录制意图或覆盖原结果。随后独立只读检查确认 94841 持有两端口、健康／采集正常、程序哈希不变，原安装备份仍保留。 |

初始 612 帧属于旧进程，最终 67 帧属于新进程，两者不得相减或据此宣称计数回退。后续独立窗口不能追溯补齐本次丢失的样本、改写 exit 1 或将第二轮记为执行。未改变 90 秒判据，未重跑两轮以求通过；完整原件与处置说明保存在 `evidence/2026-12-12-macos-restart/`。

### 重启后的独立写入窗口（不改写前述失败）

在同一新 PID 94841 上另行执行只读命令，未再退出／启动 App：

```bash
python3 -I <证据根>/observe_runtime.py \
  --expected-hash 4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b \
  --seconds 120 --interval 10 --label runtime-restart-94841
```

09:33:40–09:35:40 UTC，exit 0，120 秒／13 个有序样本；持久帧依次 `136, 139, 141, 144, 149, 152, 152, 152, 152, 152, 152, 152, 152`，5 次正向增长、净增 16。始终同一 PID，采集意图／运行双真、后台搜索开关 false、startup ready、healthy／frame_status ok；writer 未降级、vision 未停滞，fatal／contention／pool reopen、dropped／stall 各样本均为 0。末段计数不增而 attempts 与 dedup 各增 2，符合去重行为，但不能反推前述未留样窗口的失败原因。

第 5 个样本（09:34:21 UTC）`silent_loss=1`，下一点归零；保留残差事实，不宣称全程零损失。原工具字符串时间戳比较的限制同前批，本次偏移全为 `+08:00`，摘要另按 ISO 时区解析复核末帧从 `17:33:38+08:00` 推进至 `17:35:24+08:00`。CPU 11.6%–49.8%、RSS 2,019,152–2,253,776 KiB 仅为样本范围；音频 disabled，不推及音频写入或性能预算通过。

此独立窗口证明一次真实重启后的持续写入，**不把原编排 exit 1 改为通过，不补造原 90 秒窗口，不是第二次重启**。本批 24 个归档文件均由独立 `manifest.json` 固定哈希；原始工具、16 项合成安全测试输出、失败收据与后续窗口并列保留，未覆盖历史文件。

| 本批关键归档文件 | SHA-256 |
|---|---|
| `manifest.json` | `0953a01ca4fa1097608944528bc8032cde7977a58a09373e3588e7b855ebf6ee` |
| `runtime-restart-94841.json` | `1c025a76716dd8d275b61485693f614915998dba8d5ae83f569b0c99ad90f2f3` |
| `post-restart-window-summary.json` | `c994ef49ca0be908a6603c2040836889f078a43e6ada0414f68fe3ba7f07ca66` |

本批只读取允许列出的健康、进程／端口和资源元数据，不读取录制正文、数据库行、真实配置／凭据或 Keychain，不调用模型，不新增构建／安装。它证明一次真正的正常进程重启及其后自动采集恢复和独立写入窗口，但不完成两次持续采集恢复重启验收，也不验证完整档案升级／撤回、单 writer、token 等待、完整认证／故障矩阵或 Windows／Linux。**T020／T021 保持 `[ ]`**；安装器历史收据仍为 launching，备份未删，用户所选后台搜索开关未自动恢复。后续中断性重试前应先补异常留样并明确所需轮次，不改写本批历史。

## T020：剩余一次真实重启与异常留样（2026-12-12，增长验收未通过）

本批延续用户已授权的两次正常退出／重开，仅执行前批尚未执行的第二次；不是重新运行两轮。前批 `fd64b17dd` 中“第二轮未执行”保留为该批事实，不追溯改写。被测仍为 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8` 构建的 macOS arm64 App，主程序 SHA-256 为 `4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b`。执行前核对 PID 94841、两个端口归属、采集意图／运行双真、后台搜索开关 false；未重新构建／安装或写设置。

新证据根 `/private/tmp/rb140-restart2-20261212-5yksc7tz/` 中新增 `run_single_restart.py`，仅增加显式单轮入口和 `ready` 成功返回样本的逐次原子落盘；固定的 `restart_acceptance.py` 与原适配层字节不变。`recording`、`wait_for_exit`、`observe_growth`、`restart_once` 的源码片段哈希见 `algorithm-integrity.json`；**90 秒判据未改**。旧工具 11 项、原适配层 5 项及新增单轮／异常留样 3 项合成安全测试均 exit 0，共 19 项，不计产品测试通过数。新增测试覆盖错误模式不创建真实操作对象、第二次读取异常仍保留第一次样本、原增长断言失败后样本仍在磁盘。

实际命令为 `python3 -I <新证据根>/run_single_restart.py --run-one-restart`，cwd `/private/tmp`，09:43:10–09:44:50 UTC，**exit 1**，`persistent_growth_not_verified`。完整 argv、解释器路径、工具及日志哈希均在收据中。

| 分项 | 本批结果与边界 |
|---|---|
| 第二次真实进程重启 | PID **94841 → 8390**；旧 PID 正常退出并释放端口后，经 LaunchServices 启动新实例。新实例自动恢复采集，两个标准端口同属它，startup ready、healthy／frame_status ok、writer 未降级且 vision 未停滞。未使用恢复采集控件或强杀。 |
| 成功返回样本留存 | 共 12 次：旧进程 2 次、新进程原增长窗口 9 次、失败收尾独立读取 1 次。最后一次收尾读数不补入原窗口；`automatic_growth` 仍未返回，但异常前样本已保存在顶层 `samples`。 |
| 持久帧增长部分 | 原窗口 9 点 `frames_db_written` 全为 **0**，正向转移 0 次，未满足至少 2 次增长。不能把旧进程的 152 帧与新进程计数相减。 |
| 时间戳部分 | 新进程基线 `last_frame_timestamp=null`，不满足首尾均可解析条件；后续读数为 `17:43:22+08:00`、`17:43:52+08:00`、`17:44:22+08:00`，后续推进不能替代缺失的原基线。故复合断言的两部分均未满足，并非仅计数失败。 |
| 去重与残差 | 新进程窗口 attempts 为 `1,2,2,2,3,3,4,4,4`，dedup 为 `0,2,2,2,3,3,4,4,4`；首点 `silent_loss=1` 后归零，dropped／stall 各点为 0。与捕获内容未变化而被去重一致，但不证明屏幕实际静止或去重正确性。 |
| 失败收尾与只读复核 | 取消可能存在的本工具退出确认框返回 `not_ready`，没有再次退出／重开。09:46:18 UTC 只读核对 8390 仍持双端口、采集双真、healthy／ready，计数为 written 0／attempts 7／dedup 7；主程序哈希不变，原安装备份仍在。未追加增长窗口以改判本轮。 |

源码语义已在被测 HEAD 下按文件哈希复核：`metrics.rs:497–516` 的 `record_dedup_skip` 更新的是**进程内** `last_db_write_ts` 与去重计数，不增加 `frames_db_written`，不等于更新数据库行；`metrics.rs:539–556` 才增加实际写入计数。`health.rs:520–528` 用该进程内时间生成 `last_frame_timestamp`，故健康时间戳推进不能证明新增持久写入；`event_driven_capture.rs:1002–1014` 记录对应跳过分支。完整路径、SHA-256 与解释见 `attempt-disposition.json`。这是对本轮元数据的解释，**不套用于第一轮丢失样本的失败原因**。

本批 21 个文件持久归档于 `evidence/2026-12-12-macos-restart2/`，独立 manifest 固定其余 20 个文件哈希；原日志不整理空白，使用本目录 `.gitattributes`。仅保存允许列出的健康／采集意图、进程／端口及资源元数据，不读取录制正文、数据库行、真实配置、Keychain 或凭据，不调用模型。

| 本批关键归档文件 | SHA-256 |
|---|---|
| `manifest.json` | `43ba151c18169a5fbde5215a1145bc2c02d41e0fef3b6d1e5a4b4bb3a58d550f` |
| `single-restart-results.json` | `f2556899234a28b73a890365e9a73d6ad102a3954c36c4916591cbb7ee1837f4` |
| `attempt-disposition.json` | `05828cbcdd0afd0439b29a992ce6b5f3ce0cbc54b081ddf48f2db6f72b33e67e` |

最新序列为 **39966 → 94841 → 8390**：两次真实正常退出重开及自动采集恢复均已观测，但两次原 90 秒增长断言都未通过；第一轮失败分项未知，第二轮已完整留样并确定两部分不满足。第一轮后的独立 120 秒写入窗口通过，不追溯改写任何失败，也不代表第二轮写入通过。**不得宣称两次完整重启验收通过，T020／T021 保持 `[ ]`**。未执行第三次重启、合并、push 或发布；官方安装收据仍 launching，备份保留，用户后台搜索开关仍关闭且未代为恢复。完整查询／writer／token／故障认证矩阵、完整档案升级／撤回及 Windows／Linux 边界不变。

## T021：Pipe 配置经产品保存与新管理器读取（2026-12-12，局部通过）

- 被测 worktree 为 `fix/rebrand-ab-acceptance`，HEAD `a88705bdf85b129cb0bfee8a88acbcf68a2a3820`；仅在 `crates/screenpipe-core/src/pipes/mod.rs` 的 `#[cfg(test)]` 模块增加两个测试，生产代码及既有测试字节不变。最终被测源文件 SHA-256 为 `3be3feae8ec6bec2a42043fbf9d365649230481bbaf8b91f78c563dd17c9248f`，该文件的 `git diff --binary HEAD -- <路径>` 为 `a1be67e7de82334a71dd1a60089884def3147ae1201ce511cc0d2f4dce249a57`；源码完整性结果见归档 `source-integrity-final.json`。
- 新增 `pipes::tests::synthetic_pipe_config_survives_product_save_and_manager_reopen`：仅在 `tempfile` 中构造非空合成 `pipe.md`，经 `load_pipes` → `enable_pipe(false)` → `update_config` → 实际序列化／磁盘保存 → 新建 `PipeManager::load_pipes`。比较完整配置 JSON、正文与三个持久化文件快照，覆盖结构化 schedule、connections、permissions、artifacts、trigger、用户 extras、Provider／Agent 引用及启停状态等夹具字段。两次编辑分别设置本机聊天目的地和显式 `null`：源文件保留原作者 `run_in`，本机目的地只进 `.local-run-destinations.json`，新管理器读取后使用本机值；`null` 分支同时断言注册表确实含该任务键，避免将缺失键误判为显式清空。
- 新增 `pipes::tests::synthetic_pipe_invalid_config_is_not_overwritten_by_product_save`：合成坏 YAML 和未知 `run_in.mode` 均不成为有效任务；`update_config` 报错，原文件字节不变，不生成本机启停或目的地覆盖文件。这不是权限／低盘写失败注入，也不证明所有坏配置分支。

### 命令、隔离与实际结果

平台 macOS arm64，Cargo／Rust 1.98。收集 cwd 为上述 worktree 根，自有 `target`，未共享主 checkout 产物；移除 `RUSTC_WRAPPER`、`RUSTC_WORKSPACE_WRAPPER`、`CARGO_TARGET_DIR`，PATH 前置既有 1.98 工具链。编译和收集命令为：

```text
cargo test --offline --locked -p screenpipe-core --lib pipes::tests::synthetic_pipe_ -- --list
```

Cargo 收集 exit 0，恰好两项。实际执行使用该次 Cargo 选中的 `target/debug/deps/screenpipe_core-91a4571935643861`，固定二进制哈希后，在拒绝网络、真实用户目录、Keychain 路径／服务的 `sandbox-exec` 中，对上述两个完整名分别先 `--exact --list --test-threads=1`，再 `--exact --nocapture --test-threads=1`。执行 cwd／HOME／TMPDIR／XDG／SCREENPIPE／PI 目录均为独立合成目录，所有 argv 和环境见每轮 `isolated-results.json`；哨兵拒读及网络 bind 拒绝探针通过，不将其称作全部隔离规则验证或零外发请求尝试审计。

| 轮次 | 源文件 SHA-256 | 实际结果与原因 |
|---|---|---|
| 首轮 | `41f1e00dbd4f2fc72b4da57e7f7e31df4da253eabc3b33ba057c45ea2331a66e` | 两项各收集 1、执行 1 passed／0 failed；二进制 `26569411a468db7dba36bc8846c5c6ff6f8dbe43c1f25b50c0ce2821f07ae8b5` |
| 收紧断言后 | `d4b3b6a3aed5612b9cfc6cf78682c81879f8070679211699dc13023e0722c24c` | 增加注册表键存在性断言，两项仍各 1 passed；二进制 `225fc294e650bd0f88e76b8dcfa5743841801f3aa9248b2c0f3495c09f4d43aa` |
| 最终源码 | `3be3feae8ec6bec2a42043fbf9d365649230481bbaf8b91f78c563dd17c9248f` | 仅整理新增测试的元组换行后复验，两项各 1 passed／0 failed／730 filtered out；二进制 `df4d5675b8c312ec4273604058136f5cc36e04cf9599fe627cb39b2ce177c9fd` |

三轮都是同两个测试的复验，不相加为六项，也不存在产品缺陷红→绿。后两轮编排复用 `run-isolated.py`，加载模块后将 `ROOT` 指向各自的新子目录再调用 `main()`，未覆盖首轮结果。收集和四条沙箱命令每轮均 exit 0。

- **独立失败保留**：`bun --no-env-file run coverage:core:check` 在 worktree 和未改源码的 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8` 均 exit 1，九项缺映射列表完全相同，均位于 engine／audio。现有 manifest 不跟踪 `screenpipe-core`；本检查既不证明本次两项的覆盖归属，也不是本切片引入的失败。未修改映射或重生成报告。
- 整模块 `rustfmt --check` 因既有格式差异 exit 1，HEAD 模块副本也 exit 1；只整理新增测试，新增片段独立检查最终 exit 0。一次完整性编排因中文 bytes literal 产生 SyntaxError，未执行；一次片段检查包装器因多一个空行 exit 1。仅修正编排／包装器后完成校验，不计产品失败，也不改既有源码格式。
- **持久证据**：[`evidence/2026-12-12-pipe-config-fidelity/`](evidence/2026-12-12-pipe-config-fidelity/) 共 42 文件，manifest 记录其余 41 文件 SHA-256，manifest 自身为 `06693f77fcca756fa3f00db3d9ee4f082148b799a3ec9933cff6908b4a8255d9`。日志与补丁原字节保留，仅本目录 `.gitattributes` 声明空白检查例外；未包含真实录制正文或凭据。
- **结论仅为 E1／E6、FR-003／010、SC-002 的 Pipe 配置局部保真**：没有启动 App、调度器、执行器、模型或连接服务；不等于完整合成档案、真实任务执行、App 重启、录制数据库保真或撤回后运行验收。既有两次重启增长失败及 T020 依赖不变，T020／T021 保持 `[ ]`；未合并、push、发布或操作现有 App／安装备份，141 deferred 项不变。

## T020：隔离路由本地认证写入与搜索读回（2026-12-12，局部通过）

- **被测来源**：`fix/rebrand-ab-acceptance@eae5b244611cbeb3e9cd2803a3f9391a6bca9990` 加 `crates/screenpipe-engine/tests/endpoint_test.rs` 中一项测试；最终文件 SHA-256 为 `144fc5beea1d14d12b44139d14a269bb4fb46f0b2b4ff2131deedefeab271a61`，补丁为 `e8bfe6fc0d14346b35eea8ff0309ac81c928ef96c75fe4d030997143a78d995c`。去掉新增测试后，文件与 HEAD 逐字一致，生产代码及既有测试未改。
- **夹具与实际产品路径**：临时 SQLite、合成转写、禁用视觉与音频的 `SCServer`，调用真实 `try_create_router()`，通过同一 router 的 `/add` 写入并经 `/search` 读回；没有直接调用数据库插入方法。构造函数未接 `secret_store` 或 `oauth_refresher`，只提供合成本地 API key；这说明夹具来源，不等于完整 App 无产品账户依赖已验收。
- **执行环境**：macOS arm64，Rust／Cargo 1.98；编译 cwd 为本验收 worktree，使用自有 target，不共享 Master 的产物。编译离线且锁定依赖，`ORT_LIB_PATH` 指向既有静态库、`ORT_SKIP_DOWNLOAD=1`，未下载模型、安装依赖或改 Cargo 特性／锁文件。实际执行使用独立 HOME／TMPDIR／XDG／SCREENPIPE／PI 目录，拒绝网络、真实用户目录与 Keychain 路径／服务，仅额外放行读取该 worktree 的 target。合成哨兵拒读和网络 bind 拒绝探针均通过；不把这两项探针写作全部隔离规则验证或零网络请求尝试审计。

最终收集命令（worktree 根）：

```bash
cargo test --offline --locked -p screenpipe-engine --test endpoint_test tests::isolated_add_search_requires_local_key_without_product_session -- --exact --list
```

Cargo exit 0、精确收集 1 项。固定选中二进制 `target/debug/deps/endpoint_test-d9bf03925162dbf6` 的 SHA-256 `3ea2e1568b1b81b0769d54a5b1a8257f781f3b97b14809902d59e7d2ccd940e6` 后，归档 `final-endpoint-target/run-isolated.py` 对同名测试先 sandbox exact list，再 exact run；两条命令均 exit 0，实际 **1 passed／0 failed／0 ignored／19 filtered out**，二进制执行前后未变。完整 argv、环境、时间与日志哈希见 `isolated-results.json`。

| 实际断言 | 结果 |
|---|---|
| `/add` 缺失 key、合成旧产品 session、错误本地 key | 各 403，不能授权写入 |
| `/add` 正确本地 Bearer | 200，`success=true` |
| `/search` 缺失 key、合成旧产品 session、错误本地 key | 各 403，不能授权读取 |
| `/search` 正确本地 Bearer | 200，`total=1`、恰好一条音频记录，Unicode 转写、`device_name` 与写入夹具一致，`chunk_id>0` |

拒绝写入和成功写入使用同一个随机 marker，因此最终 `total=1` 同时检查拒绝请求未留下可被该查询检索的记录。搜索可见性总上限两秒；若首次空结果，改变不影响本夹具命中的 `limit` 避开结果缓存，不改变认证或结果断言。虚构旧产品 token 被拒只证明本地认证不接受该合成值，不代表真实第三方凭据已被测试。

- **编排处置保留**：首次格式检查因新增数组需要换行 exit 1，未进入 Cargo；仅整理新增格式后通过。最初独立目标 `isolated_add_search_auth_test` 仅编译与精确收集 1 项、未执行；随后将同一测试迁入已登记的 `endpoint_test.rs`，避免新增未映射测试文件。临时增加的覆盖映射行已撤回，最终映射与报告均与 HEAD 逐字一致；原独立源码、收集日志和目标迁移说明保留，不算产品红测或第二项测试通过。
- **覆盖门禁仍失败**：`bun --no-env-file run coverage:core:check` 在本 worktree 与未改源码的 `Master@cb1f43f8a95f1af7f70b611cb9f89d76e273ccc8` 均 exit 1，九项既有缺映射逐条相同，没有新增第十项。校验在 `validateManifest` 阶段退出，未到报告新鲜度检查；新增测试会增加文件内声明计数，但本批未重生成报告，不宣称覆盖门禁通过，也未修范围外的九项缺口。最终 `endpoint_test.rs` 的 `rustfmt --check --edition 2021` exit 0，`git diff --check` 通过。
- **持久证据**：[`evidence/2026-12-12-add-search-auth/`](evidence/2026-12-12-add-search-auth/) 共 25 文件，manifest 记录其余 24 文件 SHA-256，自身为 `dfc0f593a6954d4a8bf358709ef5336cc082280b97bb2e1a22ea00e6513acd03`。只归档工具、合成源码、日志、收据与补丁，不归档临时数据库或隔离 HOME；密钥格式扫描无命中。日志／补丁保持原字节，由本目录 `.gitattributes` 声明空白检查例外。
- **结论仅为 E5、FR-010／SC-006 的路由认证写入→查询局部补证**：真实临时数据库与产品 router 的进程内请求，不是 TCP HTTP、CLI／MCP 或完整 App 端到端测试；不覆盖真实设备持续采集、两次重启原增长判据、运行期单 writer／无新增 token 等待、完整故障／认证矩阵、完整档案或撤回后运行。没有操作正在使用的 App、设置或安装备份；未合并、push、发布或恢复 141 deferred 项，T020／T021 继续 `[ ]`。

### T021 同一合成档案跨组件保存／重开（2026-12-12，本切片通过）

- **执行人与环境**：本会话编码代理；macOS arm64、Rust 1.98、Bun 1.4.5、Node v26.7.0、Vitest 1.6.1。原生收集为 2026-12-12 14:02:35–14:06:33 UTC；seed 为 14:12:57–14:13:56，workflow shared 为 14:15:01–14:15:02，verify 为 14:15:15–14:16:13，三阶段严格串行。被测 worktree `fix/rebrand-ab-acceptance`，HEAD `7a9b0e4e86a1ad73db1f2e17b88c68d892267e14` 加本切片测试差异；不是改过产品逻辑后反复执行到通过。
- **源码与二进制身份**：仅在 `store.rs` 增加 cfg(test) 子模块声明、新增两项原生测试与一项 Vitest；移除声明后 `store.rs` 与 HEAD 逐字一致。既有测试、生产代码、锁文件、依赖声明、覆盖映射及历史证据未改。补丁与 `source-integrity.json` 见本批归档。

| 被测来源 | SHA-256 |
|---|---|
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | `eac25216dc411ac3fbfd7397d5537b146de4e7a019935bdc3facfd1f80e7e0f3` |
| `apps/screenpipe-app-tauri/src-tauri/src/store/synthetic_profile_tests.rs` | `9e345e2438e90b479bdc5cfdb5cc901163fc2dcc4eb6429b8f6951e7cadfbe20` |
| `apps/screenpipe-app-tauri/lib/workflows/synthetic-profile-storage.test.ts` | `646cc82c5aa4067024581164e435c53874aa203f30755e559d33b406e678d7a6` |
| Cargo 选定原生二进制 `src-tauri/target/debug-dev/deps/screenpipe_app-9d88f5b800fe84b3` | `8548d16d12002c4612bba1600aa7375c3f51af2718490d443d7590c9fd26ca9f` |

- **夹具与边界**：共享根为 `/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/rb140-profile-20261212-4u14galz/runtime/tmp/rb140-shared-synthetic-profile`，由空目录开始，带精确合成标记，拒绝覆盖已有收据。只使用原生 MockRuntime＋合成 SQLite＋JS plugin-fs IPC 磁盘适配器；settings 与 workflow 生产路径并不同根，此处仅测试映射同根。Provider key、旧产品 token、本地 key 均为虚构夹具常量，不来自真实用户配置／凭据；未访问真实录制、Keychain、剪贴板或模型。
- **官方入口及隔离**：原生构建和三次 Cargo 调用均经 `test:tauri` 的机器级队列／sccache，没有裸跑 Tauri crate。原生执行由 `CARGO_TARGET_AARCH64_APPLE_DARWIN_RUNNER` 接入 `native-test-runner.py`，固定最小 HOME／TMPDIR／XDG／数据根并进入 sandbox；workflow 只读复用源码／依赖，在相同隔离 HOME 下由 Node 运行，沿用官方 Vitest config／setup／alias，仅关闭 dotenv／缓存并把临时配置写入证据根。**prebuild 与编译不在执行沙箱内**。探针确认合成哨兵拒读、网络 bind 被拒；workflow 另确认 dotenv 拒读与根外写入被拒。未逐项探测 Keychain 服务规则，也没有全进程禁止目的地请求尝试计数，不把“禁网”写成“请求尝试为 0”。

实际 cwd 均为 worktree 的 `apps/screenpipe-app-tauri`。原生命令如下；完整父进程环境、runner argv、绝对路径及工具原件分别见 `native-collect-result.json`、`native-seed-result.json`、`native-verify-result.json` 和 `native-runner-*.json`：

```bash
/Users/pis/.bun/bin/bun --no-env-file run test:tauri --offline --locked --bin screenpipe-app store::synthetic_profile_tests:: -- --list --ignored
/Users/pis/.bun/bin/bun --no-env-file run test:tauri --offline --locked --bin screenpipe-app store::synthetic_profile_tests::seed_shared_synthetic_profile -- --exact --ignored --nocapture --test-threads=1
# 在两条原生执行之间运行下方 workflow shared 阶段。
/Users/pis/.bun/bin/bun --no-env-file run test:tauri --offline --locked --bin screenpipe-app store::synthetic_profile_tests::verify_shared_synthetic_profile -- --exact --ignored --nocapture --test-threads=1
```

workflow shared 的实际子进程 argv（HOME／TMPDIR／XDG 及 `SCREENPIPE_SYNTHETIC_PROFILE_ROOT` 的精确值见 `workflow-shared-node-isolated-result.json`）：

```bash
/usr/bin/sandbox-exec -f /private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/rb140-profile-20261212-4u14galz/workflow-tests-v2.sb /opt/homebrew/bin/node /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/fix+rebrand-ab-acceptance/apps/screenpipe-app-tauri/node_modules/vitest/vitest.mjs run --config /private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/rb140-profile-20261212-4u14galz/workflow-vitest.config.ts --no-cache --maxWorkers=1 --minWorkers=1 --reporter=default --reporter=json --outputFile=/private/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/rb140-profile-20261212-4u14galz/runtime/workflow-shared.json lib/workflows/synthetic-profile-storage.test.ts
```

| 阶段／检查 | 实际结果 | 断言与限制 |
|---|---|---|
| 原生收集 | exit 0，恰两项 `store::synthetic_profile_tests::{seed,verify}_shared_synthetic_profile`，`2 tests, 0 benchmarks` | 只计收集；三例 runner 拒绝路径自检通过，不计产品测试 |
| seed | exit 0，1 passed／0 failed／0 ignored／1150 filtered out | `build_store_at`／typed parse／回滚保存／last-good、PipeManager create／enable／update、SqlitePipeStore 历史、DatabaseManager 合成帧／OCR／音频均走产品入口；正常关闭 DB，留 native snapshot |
| workflow shared | exit 0，1 passed／0 failed，源码未变 | `disk-storage.ts` 产品保存／读取 personal、team、organization、project、未知 portfolio；catalog ID／正文／unknown extra／截图 frameId 保留，dataUrl 按产品规则清空且输入不被改；work profile 两版与备份保真；七个已有原生文件前后 SHA 全等 |
| verify | exit 0，1 passed／0 failed／0 ignored／1150 filtered out；源码与原生二进制均未变 | 原生 `read_catalog` 完整读回 workflow，frameId 对应同 DB 的帧；settings 再保存／重开、Pipe 配置／设备侧目的地／两条 completed／failed 历史／scheduler、帧／转写完整结果和媒体哈希均保真，四个 workflow 文件不被原生阶段误改；生成 `native-verification.json` |
| 同档案坏配置保护 | 包含在上述三项测试内，不重复计数 | catalog／profile 坏 primary 回退健康 backup；两者坏时 save 拒绝且原件不覆盖。未知 Provider 协议 typed read 失败，坏 store 与健康 last-good 字节不变。负例结束仅由夹具还原，不计产品自动恢复 |
| 桌面类型／格式 | `bun --no-env-file run typecheck` exit 0；Rust 1.98 `rustfmt --edition 2021 --check <新原生测试文件>` exit 0 | typecheck 在同一最终测试源码版本执行；只检查新 Rust 文件，不格式化大 store.rs |

- **计数**：本批为两个唯一原生测试名＋一个唯一 Vitest。standalone 沙箱冒烟、前序源码版本的 workflow 通过及收集均不重复累加，也不与既有 37 项或真实 App 场景相加。
- **编排偏差完整保留**：两次 Bun 沙箱入口都在测试收集前因 `picocolors` 解析失败 exit 1；补父目录只读 metadata 仍无效，同沙箱 `require.resolve` 在 Bun／Node 下均成功。随后仅改为现有 Node 直接运行同一 Vitest，在保留沙箱限制下 standalone／shared 均通过；未定位或宣称 Bun 根因，未改产品断言。首次清理 schema 时 JSON 全等断言失败，在写入和 unlink 前停止；复核唯一差异是生成器同步 `capabilities/main.json` 里既有的 LM Studio URL，并非纯排版等价，留存生成版后按规则还原。MCP 依赖复用软链未命中目录忽略规则的断言失败也保留；预构建结束只 unlink 本会话软链，目标依赖目录保留，未安装依赖或修改锁文件。
- **持久证据**：[`evidence/2026-12-12-shared-synthetic-profile/`](evidence/2026-12-12-shared-synthetic-profile/) 共 **81 文件**，manifest 记录其余 80 文件 SHA-256，自身为 `18f75cc4577bdeed22ea894ffd705387fe2af94cbe7e7a57054e1d12a9b1f8ab`；归档日志、工具、补丁、合成 store 与 workflow／native 收据，逐文件核验通过。合成数据库、媒体占位文件只记最终哈希，不归档数据库、二进制、依赖或隔离 HOME／缓存；已知秘密格式扫描无命中，不宣称任意秘密识别。`store.bin`／last-good 仅为合成夹具。
- **结论与未关闭项**：本切片补齐 E1/E5/E6、FR-003／009–011、SC-002 的同档案跨组件读写局部证据，不改为完整 FR／SC 通过。原生 profile 没有产品 reader，只保护原字节；录制由 DatabaseManager 写入，非 HTTP 或真实设备采集，媒体只是占位字节，不计播放／解码通过。完整 App 启动／真实 IPC、授权持续采集与查询、运行期单 writer／无新增 token 等待、完整故障／认证矩阵、代码撤回后运行、Windows／Linux 仍未闭环；两次实机原增长失败及覆盖门禁九项既有缺映射保持原结论。本批未操作现用 App、用户设置或安装备份，未合并、push、发布或恢复 141 deferred；**T020／T021 仍 `[ ]`**。

### T021 代码撤回后的运行探针（2026-12-13，局部证据）

- **基线与环境**：旧代码基线 `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`，macOS arm64、Rust 1.98，临时 detached worktree `/private/tmp/sdd140-t021-rollback-run`。仅在复制的合成档案上运行旧产品存储读入口；原生测试采用旧版本 `MockRuntime`，录制库为合成 SQLite，workflow／Pipe／历史来自此前归档的合成档案。未启动完整 App、采集、调度器或执行器，未访问真实档案、凭据或 Keychain。
- **源码与二进制身份**：探针源码 `apps/screenpipe-app-tauri/src-tauri/src/store/synthetic_profile_rollback_tests.rs` SHA-256 `2f3158ac40ab2d20230d6ea77031bcf4339fac0e781108192566a10b12bec011`；隔离旧树 `store.rs` 接线由 `#[cfg(test)]` 模块声明组成，接线和探针补丁一并归档。执行收据原先把同名 `.d` 依赖信息文件的 SHA 当作二进制哈希，现以 [`binary-identity-correction.json`](evidence/2026-12-13-rollback-run/binary-identity-correction.json) 更正：事后观察到的可执行文件为 `src-tauri/target/debug-dev/deps/screenpipe_app-98592e9496aaef57`，SHA-256 `29a6f3c5c60678d3f8e4b9eefbb9bca95fa57bf654853e609b6c9569fc819f41`，mtime 为 `2026-12-12T16:06:13.373262Z`，晚于同名 `.d`；测试运行时未固定可执行文件字节身份，故当前哈希不证明当时执行的字节。收集、A、B 日志的测试目标名称一致，只能推断名称相同，不能称二进制哈希已固定。
- **精确命令与结果**：cwd 均为 `/private/tmp/sdd140-t021-rollback-run/apps/screenpipe-app-tauri`；官方入口 `bun --no-env-file run test:tauri --offline --locked --bin screenpipe-app`。收集参数 `store::synthetic_profile_rollback_tests:: -- --list --ignored`，exit 0，精确收集 2 项。探针 A 参数 `store::synthetic_profile_rollback_tests::probe_a_original_new_written_profile -- --exact --ignored --nocapture --test-threads=1`，exit 0，1 passed／0 failed／1163 filtered out。探针 B 参数 `store::synthetic_profile_rollback_tests::probe_b_boolean_compat_variant -- --exact --ignored --nocapture --test-threads=1`，exit 0，1 passed／0 failed／1163 filtered out。两项均由旧树自己的官方 `test:tauri` 队列执行；测试子进程使用 sandbox，拒绝网络、Keychain 路径及 securityd 服务。token cache 未播种并返回 `None`；未探测或联系账户服务。构建与 prebuild 不在测试进程沙箱内。
- **探针 A——原样档案**：直接读取复制自 2026-12-12 合成归档的原始 `store.bin`／last-good。旧 typed settings reader 拒绝新形状，固定错误为 `AI_SETTINGS_INVALID: Repair Settings before starting AI.`；store 与 last-good 哈希不变。相同根里的 workflow catalog／profile、Pipe 配置、本机目的地、两条执行历史／scheduler、合成帧与音频仍由旧产品读入口成功读取，且受保护文件哈希不变。该结果是“原样新档案的设置不能被这版旧代码读取”，不是兼容通过。
- **探针 B——人工布尔变体**：从同一归档另行复制新根，只把副本 `store.bin` 的 `autoUpdate` 对象改为布尔 `false`，`autoUpdatePipes` 保持 `true`；未写回归档原件。旧 typed reader 接受，完整 typed round-trip 相等，`pending_migration=false`。Agent／Provider endpoint／locale／本地认证／ignoredWindows／未知嵌套字段、catalog 与截图 frameId、Pipe 与目的地、执行状态／scheduler、帧及转写均与快照一致；查询／关闭／重开后副本保护文件哈希不变。**这只是经人工调整退役字段的兼容变体，不等于产品支持的降级路径或旧代码能原样读取新档案。**
- **预期分叉**：旧版 `to_recording_settings()` 会从合成旧 `user.token` 推导 `user_id`，并在 `user_name` 为空时回退到合成 `user.name`；进程 token cache 未播种，未调用任何官方账户服务。这是代码撤回后退役身份映射重新生效的实测差异，不作为探针失败，也不代表网络请求发生。
- **编排偏差与证据**：第一次官方队列收集在 prebuild 完成后因环境 `PATH` 未含 `cargo` 而以 `ENOENT` 退出，未进入编译／测试；修正 PATH 后离线锁定收集与两项运行均通过，锁文件未改。结果、两次收集日志、A／B 日志、退出码、沙箱策略、测试源码和 diff 均在 [`evidence/2026-12-13-rollback-run/`](evidence/2026-12-13-rollback-run/)，manifest SHA-256 `5979ddf8826be714e661126c989b8fa721cf773bda207350e3655e690a5583d5`（20 文件）；其中二进制身份字段误取同名 `.d` 的错误已另存更正记录；未将 store.bin、last-good 或 SQLite 数据库再次复制进证据归档。
- **结论边界**：本批补上旧代码产品读入口对合成副本的实际运行证据，并同时记录原样设置拒绝与人工兼容变体；不证明完整旧 App 启动、受支持的升级／降级路径、真实设备采集、调度器／执行器运行或跨平台兼容。T020 的真实采集写入／查询、运行期单 writer／token 等待、完整故障／认证矩阵与 Windows／Linux，以及 T020 对 T021 的依赖仍未闭环；**T020／T021 继续 `[ ]`**。没有重跑真实 App、第三次重启、安装或发布。

## 实施时每次记录的必填项

1. 时间与执行人／环境；被测完整 SHA、相关未提交 diff／文件列表。
2. 实际执行命令、cwd、退出码；与计划不同须说明原因并同步 plan。
3. fixture 类型与范围：合成／隔离原生／真实服务，不混写；凭据只记引用，不写值。
4. 关键断言、日志或产物位置；禁止目的地的请求**尝试**数、非退役字段前后比较结果。
5. passed／failed／blocked／not-run 和受影响 FR／SC；失败原因、下一步及任务 ID。
6. 当前平台与未覆盖平台；mock 不证明真实 provider 注册／OS 行为／发布物可用。

## 未关闭边界

- T001–T019、T022–T025 已完成局部实现／逐例处置与受控回归；T020–T021 尚未完成。T020 已完成八组隔离原生回归，37 个唯一测试名通过；另经官方 E2E 构建及自建 no-capture 编排，三个真实 App PID、两次正常退出重开、所选七类设置、原合成历史及 HTTP 认证通过，与单测计数不相加。授权持续采集写入／查询、运行期 writer／资源／token 等待观测、完整故障／跨接口认证矩阵仍 not-run，Windows／Linux 原生环境 blocked，任务保持未勾。首轮夹具失败及早期 no-recording 冒烟进入 UI 采集的偏差均保留，详见 T020；不能宣称全程未接触真实桌面内容。跨进程锁测试不是 App 重启，no-capture 重启不是采集恢复；完整产品验收条件尚未成立。用户后续要求先集成，合并与官方签名构建已完成，但本机重装被旧 App 的 vision_write_stalled 预检阻塞，新版运行验收 not-run，详见 T021 后续集成补注。T019 历史 eval 的 blocked／不适用与真实模型 not-run 边界保留，不计历史行为验证通过。T018 分类发现的两类活消费者缺口已由 T024 先红后绿修复，不延伸为全仓零产品残留或整体验收通过。T007 所需的持续采集及完整保真仍待 T020–021。无完整产品验收、官方 E2E spec 套件通过、安装替换、网络抓包、真实 OAuth／Composio、24h 长跑或三平台发布证据。
- T021 已补三项纯解析回归、一次性工作树源码反向差异与 401／403 偏差复核；后续设置档案产品读写测试 1／1 passed，覆盖三轮 MockRuntime 保存／重开、完整设置 JSON／快照及未知协议坏配置字节保护，见 T021 补注。workflow catalog 的 mock-fs 往返及 Pipe 历史的临时 SQLite 关闭重开各新增 1 项并通过，见后续持久化补注。同日再补同一合成根 seed → workflow shared → verify，两个唯一原生测试名及一个 Vitest 均 passed，连接设置、workflow scopes／截图 frameId、Pipe 配置／运行历史与录制记录的产品读写，跨阶段文件保护和坏配置不覆盖均通过，详见同档案小节；同根为测试映射，MockRuntime／plugin-fs IPC 适配器不代表完整 App。撤回后运行兼容性、最终 E1–E8／FR／SC 和 T020 依赖仍未闭环，任务保持 `[ ]`。已发生的用户授权集成不代表本任务完成；未交给产品读写的其他合成文件 hash 不变仍不计兼容性验收。
- 现有 N3 57 项失败、137 的 FR-010／SC-005／代码回退未验收，保持原状态；本轮没有复跑或关闭。
- C01 过渡、C08、S09 与下载来源等依赖仍受既有定案约束；A／B 规划完成不是整体 Rebrand 完成，更不表示所有旧官方依赖已消失。
- 无身份／数据根／keychain／scheme／包名迁移；无用户数据修改。最终名称与发布归属不在本轮决定。
