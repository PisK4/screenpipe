---
description: "接入 Provider 交付后补齐桌面 raw Pi 去 Cloud 的任务与验收"
---

# Tasks: 本地 AI 默认配置与托管回退解除

**Input**: 本目录 `spec.md`、`plan.md`、`research.md`、`data-model.md`、`contracts/`、`quickstart.md` 与历史 `review-stage1.md`。
**代码研究基线**: `3adbad2b958e74407e0b5bd8ec4604877180246d`，原规划 HEAD 为 `9a2077b316bc883601b79822ec695e7cbebad354`；不以修改研究 SHA 代替重新验收。
**文档修订位置**: `fix/local-ai-spec-analysis`，从 `Master-2@ae436cf3635b295ff687e28e0595b09641a5f9da` 建立，接入 `fix/local-edition-pipes-e2e@7fba33e410c485832a846d5c37bd9a4234b1d9c1` 的未提交修订快照。
**执行前提**: 用户已确认所有桌面构建的 raw Pi（含共享后台入口）统一移除 Cloud，并确认 Provider 工作线程的方案会持续推进直至完成、落地。001 以其交付为前置输入，核验并补差，不平行重做相同实现。Provider stages 2–5 已由 `dee87bb405f9e14409c6613a8901bc33d33904e9` 接入当前 `Master-2`；2026-11-18 用户选择 A，接受既有 aiConnections/connectionId 与迁移，本目录同步修订合同和 fixture；schema 范围不再待裁决。2026-11-19 用户明确授权接管并交付 launcher 切片，已提交 `822fbded2e3dd6be67fe6920f4c6fac0b742632b` 并以 `--no-ff` 合入 `85855f3a34b48409532c4575decf88975a91f69e`；合入后 16 个 launcher 测试 / 39 expect、独立 Bun 类型与 6 文件 WDIO 类型检查通过。T001–T005 已在实施树完成，T005 的官方队列原生回归 17 项通过，显式 e2e feature 编译及 1 项回归通过；用途接线尚不代表运行期会话检查完成。源码与共享 fixture 尚未共同交付。T006 启动准入与连接快照已落盘，默认 local-edition、local-edition+e2e feature、非 local-edition 默认 feature 各 61 项回归，且各组 managed/personal 子进程各 1 项通过；尚缺完整 start 零前置副作用与真实 App 构建矩阵证据，保持 `[ ]`。T007–T010 已落实现与局部验证，但按依赖顺序 T006 未闭合，勾选保持 `[ ]`，证据与未覆盖项见 acceptance §9.7–§9.10；T011 已落实现与局部验证（PID OS 身份、测试根符号链接约束、harness 显式项目目录校验），同样因 T006 未闭合保持 `[ ]`，证据见 acceptance §9.11；T012 已将前后端新装/缺项种子收敛为 `local-ai` 并移除订阅重播种，Rust 4 项与前端定向回归通过，因 T006 未闭合保持 `[ ]`，证据见 acceptance §9.12；T013 已落保存/执行分离（未配置 `local-ai` 仅豁免保存与连接测试、已绑定项/hosted alias/ACP 先失败、发现/连接拒绝 unsupported/缺凭据/非法 URL/托管 origin/重定向），定向 91 项、相关 142 项、UI 导入 114 项与 typecheck 0 通过，因 T006 未闭合保持 `[ ]`，证据见 acceptance §9.13；T014 已部分实现：设置页与 rewind 的连接绑定（只选启用模型、endpoint/key 不写回 preset、补齐 connectionId 传递、null/缺失/未知 provider 有效绑定可保存、hosted alias 必须先修复、重绑/取消保真、连接模式零发现请求与零 limits 改写、连接存在时已有 ACP preset 仍走 ACP 分支），定向 60 项、相关 284 项与 typecheck 0 通过；连接存在时编辑器内新建/切换 ACP 入口仍不可见（未闭合项，导入聊天路径不等价），因 T006 未闭合且该缺口保持 `[ ]`，证据见 acceptance §9.14；T015 已完成（唯一明确默认、零/多默认不回落首项、删除重分配改用独立 `pickPresetReplacement`），定向 53 项与相邻 68 项通过，见 acceptance §9.15；T016 已完成核验（稳定空目录、零 Cloud catalog、消费者空数组安全），2 文件 46 项通过，见 acceptance §9.16；T017 已完成 Q1-US1 精确子集（13 files / 209 tests、typecheck 0）与 browser mock 视觉证据（新装、未配置保存、旧 Cloud 修复、失效引用、两个编辑入口、窄屏/键盘），见 acceptance §9.17；T018 已完成交互 broker 的 preset 精确选择与启动前准入补差，原生定向 5 项与模块 6 项通过，见 acceptance §9.18；T019 已完成迁移保真、`conn:<id>` 碰撞保护与含凭据未知协议连接保护，前端 3 文件 48 项、typecheck 0、`local_ai_` 原生 28 项与 store 模块 115 项（1 项既有无关失败）通过；2026-11-20 补测写入失败回滚、磁盘重建与迁移前后快照恢复，并把 typed 读取失败改为固定 `AI_SETTINGS_INVALID`，见 acceptance §9.19；T020 已完成 Provider 失败受控投影与所有失败出口脱敏（前端 10 文件 265 项、typecheck 0、原生 `pi::tests` 116 项与三个 eval grader 通过），见 acceptance §9.20；T021 已完成生命周期 E2E 场景与 harness 账本/设置/拒绝启动合同（helper 25 项通过、e2e 定向类型检查无新增），真实 suite 由 T033/T034 运行，见 acceptance §9.21；T022 已完成本阶段两种构建的 store/Pi/Chat 配置与恢复原生用例（local 1633/普通 1632 个测试条目、`local_ai_` 各 29 项，定向用例全部通过），见 acceptance §9.22；T023 已完成无 key/BYOK 路由与四类失败重试的场景和原生接线（补齐 `screenpipe-local-no-key` 内部占位、新增原生 1 项、`local_ai_` 28 passed + 1 ignored、helper 25 项、e2e tsc 无新增；真实 App suite 由 T033 运行），见 acceptance §9.23；T024 已完成每日总结补差（唯一默认项、多默认修复、失效绑定不回读旧字段、固定工作目录、受控日志；两份单测 30 项、prompt evals 34 项、typecheck 0），见 acceptance §9.24；T025 已完成每日总结场景代码与四格矩阵，真实 App 仍由 T033 运行，见 acceptance §9.25；T026 已完成桌面 Chat 场景代码，真实 App 仍由 T034 运行，见 acceptance §9.26；T027 已完成后台入口准入与本地绑定代码及原生定向回归，真实请求与完整矩阵留给 T031，T028–T038 尚未完成。

## Format & Evidence

当前收尾状态（2026-11-21）：T028–T032、T036–T038 已完成；T033 的两个 macOS edition E2E 二进制构建通过但 spec not-run，T034 not-run，T035 blocked。T036 在 macOS 原生平台验证范围内复用已有证据完成，见 acceptance §9.40；Windows/Linux 按用户决定移出验收范围。T006 的代码与局部回归完成，但完整启动零副作用的 App 运行证据仍未取得；T007–T014 的代码与局部验证已完成，因依赖 T006 未闭合而暂不勾选。顶部执行前提中的历史摘要保留原时点，不作为当前任务状态表的替代。

**本机手工验收补充（2026-11-21，用户决定）**：已按官方命令重新构建、签名并安装本地个人版，通过 Codex Computer Use 验证无密钥 Chat、旧 Cloud 聊天禁发、401/503/504 受控错误及同一聊天恢复；另使用用户 MacPi `3425` 的实际模型收到成功回复，见 acceptance §9.45–§9.47。故障期间写帧计数持续增长，但缺新记录 ID、认证持久查询和重启后回查；每日总结原生控件无法通过本轮 Computer Use 可靠操作。这些是部分真实 App 证据，不等于 T033/T034 自动化 specs 或 T035 完整验收通过。用户不再要求创建虚拟机，现有自动化隔离守卫保持原状，不在宿主伪造客户机标志。

**合并状态（2026-11-21，用户决定）**：本分支已在 `Master-2@3b333587e` 基础上以 `--no-ff` 合入，合并提交 `fc270fd7b`。合并后不重新执行验收；未勾选任务保持原状，未完成事项统一记录在 acceptance §9.48。

**2026-11-20 更新**：T014 的 ACP 编辑入口缺口已完成实现和局部验证，详情见 acceptance §9.33。T014 仍保持 `[ ]`，因为前置 T006 的完整 `pi_start_inner` 零副作用证据尚未完成；任务标记不代表 ACP 代码仍未实现。

- 路径均以仓库根为准；同一任务中省略前缀的文件沿用此前明确的父目录。`lib/`、`components/`、`e2e/` 和 `src-tauri/` 均位于 `apps/screenpipe-app-tauri/`，原生裸文件名位于 `src-tauri/src/`。
- 任务使用 `- [ ] T001 [P] [US1] 描述及准确路径`；`[P]` 只表示完成所列依赖后可与明确指出的任务并行，不允许跳过依赖。
- 本清单整体替代旧个人范围的任务安排；主 checkout 的旧 43 项清单未在本次被改写，也不用于本修订的实施。各清单的 T 编号不能交叉引用。
- 所有涉及 Provider 在途文件的任务均先接入交付、核验合同，再只补缺口。若已有实现和适用证据满足要求，保留实现并记录复用依据，不为了勾选重写代码或重复跑无关测试。仍由 Provider 修改的文件等待交付，不从其未提交源码复制开工。
- **决定 A 的字段优先级**：有效 ACP 先分流、显式旧 Cloud/hosted alias 仍拒绝。完整有效绑定不因旧 provider 缺失/null/未知而失败，执行 provider 由连接协议派生，旧字段原样保留；以下 missing/unknown 拒绝场景指未绑定旧项。已有失效绑定不走 legacy fallback。T004/T010/T013/T018 的类型、解析与原生快照测试须覆盖此区别。
- `acceptance.md` 在实施开始时由 T001 创建，记录实际 SHA、相关未提交 diff、工具版本、精确命令、退出状态、用例数、环境与证据位置。任务勾选不等于 FR/SC 验收通过；failed、blocked、not-run 保持未完成。
- 原生检查只走 App 官方入口与机器级队列，queue/cache 不可用即 blocked，不裸跑 src-tauri Cargo/Tauri。JS/TS 用 Bun；新注释按 AGENTS.md 使用中文。
- 验证用合成设置、本地兼容端点与专用测试根；不读取生产凭据，不发收费 Provider 请求，不停止生产录制，不新增 SQLite writer。记录实际 Provider、模型、请求和持久化结果，不能用静态定位、mock 或 health flag 替代实机证据。

## Phase 1: Setup — 交付边界与合成配置

**Goal**: 先建立 Provider 交付与 001 需求的差异表，再进入重叠文件。T001–T005 已在实施树完成；T006 的代码级准入与定向回归已落盘，其完整启动副作用与真实 App 构建矩阵并入 T031（见 T006 与依赖节的门槛修订），因此 T007–T016 可继续推进。launcher 的 T002 前置交付不等于 T011 或真实 E2E 通过。

- [x] T001 在 `specs/001-local-ai-provider-defaults/acceptance.md` 创建实施证据骨架，记录本轮 checkout/HEAD/未提交差异、Provider 的实际交付范围与最终提交引用，以及默认/选择修复、隔离启动、每日总结三类前置交付的责任和证据位置；摘录 plan 中的在途依赖，逐项标出“已接入、待交付、需补差、待验收”，不把历史评审或转述测试数当作当前结果。（FR-001–FR-010；SC-001–SC-006）
- [x] T002 核验 Provider 已交付代码是否已在实施 checkout 中可用，将最终 SHA、相关 diff 与可复用测试登记于 `specs/001-local-ai-provider-defaults/acceptance.md`。Provider merge 与 launcher 交付均已接入；2026-11-19 用户明确授权在独立 worktree 承接 7 个来源 WIP、修复验证后提交并 `--no-ff` 合入，交付增加 2 份隔离类型配置，共 9 文件。提交 `822fbded2` / 合并 `85855f3a3`，共同基线单测 16 pass / 39 expect、Bun 类型与有限 WDIO 类型检查通过；全量 E2E tsc 仍 exit 2、47 行既有诊断，无新增。该授权不包含其他 WIP、推送、发布或 T004/006 实施；后续只补合同差异，不把交付门槛解除视为产品验收通过。（FR-001–FR-010；SC-001–SC-006）
- [x] T003 [P] 在 `specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 准备前后端共用的合成 fixture：missing/null/unknown/旧 Cloud/旧 token、未配置、缺模型、空白/坏 URL、失效 ID、零/多个默认、多 preset、有效本地与 BYOK-compatible；加入 custom/openai/anthropic/native-ollama 最终 endpoint 命中同一已知网关的输入和正常默认 endpoint 对照。version 2 明确 pre/post migration，当前运行态含 connections/connectionId/启用模型；增加六类连接错误、幂等/碰撞/失败预期，迁移副作用与分析计数分开。固定原值及预期，不存真实 key；自检不证明产品通过，未提交不算共同交付。依赖 T001，可与只读交付核对 T002 并行。（FR-001–FR-008、FR-010；SC-001–SC-004、SC-006）

## Phase 2: Foundational — 无损类型与原生执行边界

**Goal**: 接入 Provider 后，先闭合原生类型和调用接口、最终目标检查及绑定，再进入故事层行为。
**Independent Test**: 原生代码能完成 provider 无损往返；raw Pi 所有构建/用途在复用、目录、文件、扩展和 spawn 前执行同一检查；绑定与最小 TS 消费类型一致。本阶段不提前宣称每日总结、后台产品体验或实机采集已验收。
**Dependencies**: T002、T003；T004–T010 为顺序接口组，不拆成并行写入。

- [x] T004 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 接入后补齐 `AIPreset.provider: Option<String>` 与 sanitize：遵守“known/unknown 原样保留，缺失为 `None` 且省略序列化字段”；missing/null 省略、结构损坏仍失败；保留 orphan ACP 修复和其他迁移。同组迁移 `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs`、`chat_control.rs`、`pi.rs`、`e2e/commands.rs` 及全仓扫描发现的原生类型消费点和测试构造，不留下 `AIProviderType` 字段匹配编译错误。加入 typed round-trip/普通保存回归，保留 aiConnections/connectionId、嵌套模型与凭据位置，不重建 schema 或抵消既有迁移；不将 unknown/missing 回写成 custom/Cloud。（FR-004、FR-006、FR-008、FR-010；SC-002、SC-004、SC-006）
- [x] T005 在 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`activity_history.rs`、`chat_control.rs`、`first_run_summary.rs`、`workflows_runtime.rs`、`e2e/commands.rs` 成组补齐内部 `PiStartScope` 的 start/prompt 调用及测试签名；公开命令固定 UserPreset，可信后台为 LegacyBackground，两个 scope 均拒绝 Cloud，不能成为 managed/测试豁免。`pi_set_model` 的 AppHandle 由 Tauri 注入，scope 不进入 IPC 或存储。（FR-002、FR-007、FR-010；SC-002、SC-006）
- [ ] T006 在 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 复用 Provider 已有拒绝逻辑并补齐 `validate_desktop_pi_provider`：未绑定/legacy 配置的缺失或未知 provider、显式 Cloud alias、空模型和坏 URL 在任何 fast reuse/目录/文件/扩展/spawn 前失败；绑定配置校验由连接协议派生的同一快照，不因旧 provider 缺失/null/未知单独拒绝；model 遵守“必需时非空”，URL 遵守“custom 执行需绝对 HTTP(S) URL 与 host；允许合法 API 路径”。已绑定配置使用 connection 显式 endpoint/protocol/启用模型，失效不得 fallback；真正未迁移兼容入口才用既有默认 endpoint。统一比较最终网关 origin，检查与派发使用同一解析结果，不把兼容默认值误用于补齐空连接。用 T003 fixture 和 `local_ai_` 原生测试覆盖 openai/anthropic/native-ollama URL 覆盖、默认值及 origin 等价形式；复用既有原生模式测试 seam 建立 managed fixture，记录原生模式判定，不以 UI override 代替。各构建/模式均断言零模型/目录请求和零前置副作用。（FR-002–FR-005、FR-010；SC-002、SC-006）
  **执行门槛修订（2026-11-19，用户授权）**：本任务的代码级准入与定向原生回归仍按原范围完成；其「完整 `pi_start_inner` 零前置副作用证据」与「真实 App 构建矩阵」**并入 T031 的收尾门**统一执行，不要求先在 T006 原地闭合。T007–T016 的代码实现与局部验证可继续推进，但 T006 本身在取得 T031 矩阵证据前保持 `[ ]`；任何依赖 T006 勾选才算通过的 FR/SC 结论也不得提前。修订依据：T031 已包含两种 `SCREENPIPE_LOCAL_EDITION` 构建、store 恢复与后台调用矩阵，重复要求一次独立构建矩阵只增加队列占用，不增加证据。
  **补充证据（2026-11-21）**：官方队列重跑 `pi::tests::local_ai_t006` 退出 0，主进程 6 passed / 0 failed / 1 ignored，managed=false/true 隔离 probe 各 1 passed；仅证明准入层/快照层回归通过，不证明完整 `pi_start_inner` 运行期零副作用，故 T006 仍保持 `[ ]`。精确命令、worktree/HEAD、PATH 修正及早先 Cargo 未启动的失败区分见 acceptance §9.6.5。沿用 2026-11-19 门槛修订：完整启动零副作用与真实 App 构建矩阵归 T031 收尾门统一取得证据。
  **验收代码补差（2026-11-21）**：lifecycle spec 新增相同启动参数下禁用已运行模型的拒绝场景；共享 harness 比较合成配置/扩展文件快照及已有进程身份，冷启动拒绝也复用文件检查。合同测试仅证明断言能发现副作用，不证明真实 App；完整运行与短暂进程启动观测仍未执行，T006 保持 `[ ]`。见 acceptance §9.44。
- [ ] T007 在 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`chat_control.rs` 补齐实际 session 的 scope/策略/config 记录与 fingerprint；公开 prompt/queue/steer、热切模型及交互 Chat 必须在附加上下文/enqueue 前核验，不能复用 LegacyBackground 或遗留 Cloud runtime。可信后台向有效 UserPreset 的投递保留，ACP 单列。覆盖切换并发、成功/失败切换身份更新，并保留 `pi_update_config(None,None)` 只停 chat、不 spawn 的清理合同。（FR-002、FR-004、FR-006、FR-010；SC-002、SC-004、SC-006）
- [ ] T008 在 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 核验 Provider 已移除的 raw Pi Cloud registry/catalog/托管 search，补齐共享 models/auth 合并、0600 权限及产品环境隔离：不写删旧 Cloud auth，不继承 `SCREENPIPE_API_KEY`，保留其他 Provider 和本机 API 认证；raw Pi/pi-acp 按 backend 保持不同合同。新增独立的 `local_ai_fresh_pi_acp_config_preserves_auth_route` 原生回归，使用隔离配置证明 fresh ACP 初始化和既有认证路由不被 raw Pi 拒绝逻辑改变。无 key 本地服务需要 adapter 内部占位值时不要求用户填写或持久化假 key，并保留合法模型兼容规则，不按套餐改为 auto。（FR-002、FR-003、FR-005、FR-009、FR-010；SC-002、SC-003、SC-005、SC-006）
- [ ] T009 在 `apps/screenpipe-app-tauri/` 确认 T004–T008 全部原生消费点、测试构造与命令签名迁移闭合后，依序运行 `SCREENPIPE_LOCAL_EDITION=1 bun run bindings:generate`、`SCREENPIPE_LOCAL_EDITION=1 bun run bindings:check`；`lib/utils/tauri.ts` 仅由官方生成器更新。记录实际生成类型与命令结果到 `specs/001-local-ai-provider-defaults/acceptance.md` A-BIND，queue/cache 不可用记 blocked，不推迟编译前置到用户故事。（FR-006、FR-010；SC-004、SC-006）
- [ ] T010 根据 T009 的实际绑定，在 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`lib/daily-summary-pi.ts`、`lib/utils/validation.ts`、`lib/utils/ai-preset-connection.ts` `lib/ai/migrate-ai-connections.ts`、`lib/ai/resolve-connection.ts` 及其测试、扫描发现的 TS 消费点完成最小无损类型适配，支持 provider 缺失/null/任意字符串；保留当前连接图和唯一迁移，已绑定配置不回退旧字段；支持列表与执行校验仍限定已知值，不能用 cast、删字段或补 Cloud 掩盖类型错误。随后运行 `bun run typecheck`，先闭合类型再进入 US1。（FR-004、FR-006、FR-008、FR-010；SC-002、SC-004、SC-006）
- [ ] T011 在 `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts`、`e2e/helpers/pi-conversation-harness.ts` 及相邻 launcher 测试中接入并核验 Provider 的隔离交付，只补 preserve-data/所有权标记、端口占用 fail-closed、PID 身份检查和 `.migrated-from-global` 前置；设置、Pi、项目/会话目录均在专用测试根，不导入全局 auth、不 kill 未知进程。保留旧 launcher 非目标调用合同，不在此执行真实采集。（FR-006、FR-008、FR-009；SC-001、SC-004、SC-005）

## Phase 3: User Story 1 — 无账号开始使用并显式配置模型 (P1)

**Goal**: 新装未配置可显示、编辑、保存；默认与配置提示适用于所有桌面构建，local-edition 的录制/查询权限不被 AI 配置拦截。
**Independent Test**: Q1-US1 验证默认/保存、两个编辑器、Chat 配置提示和零托管目录。正常/异常重启与持续持久录制由后续 Q3/Q4 证明，不以 browser mock 提前判 SC-001/SC-005 完成。
**Dependencies**: Phase 2；Provider 的默认、选择与修复交付已由 T002 接入。

- [ ] T012 [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs`、`lib/hooks/use-settings.tsx` 及 `lib/hooks/__tests__/settings-collection-normalization.test.ts` 核验 Provider 的默认/读取/normalize/login/reset/listen 交付，仅补差为新装 `id=local-ai, provider=custom, connectionId=null, url/model="", apiKey=null, defaultPreset=true, enterpriseManaged=false`、空连接集合；不得因初始化迁移自动选连接/模型或生成可执行图；遵守“设置必须保持至少一个 preset，组织策略 v2 已允许的空列表例外保持原样”。不按订阅重播种已存项，不重命名旧 ID，不覆盖 prompt/limits 或将设置读取失败当新装。（FR-001、FR-006、FR-008、FR-010；SC-001、SC-004、SC-006）
- [ ] T013 [US1] 在 `apps/screenpipe-app-tauri/lib/utils/validation.ts`、`lib/utils/ai-preset-connection.ts`、`lib/ai/resolve-connection.ts` 及其现有测试接入后补齐保存/执行分离：已绑定配置的六类 resolver 错误先失败，只用 connection 显式 endpoint/启用模型/凭据，不回退旧字段；遵守“只有明确的桌面 `local-ai` 未配置形态可以保存空模型/endpoint 并跳过连接检查”；该项不可执行。其他 Provider 保留自己的 endpoint/key 规则；连接与发现都应用最终 endpoint/origin 检查，不向 Cloud/unsupported/失效目标请求，不把发现/连接成功表述为分析通过。（FR-001、FR-003–FR-005、FR-008；SC-001、SC-002、SC-004）
- [ ] T014 [US1] 在 `apps/screenpipe-app-tauri/components/settings/ai-presets.tsx`、`components/settings/ai-connections-panel.tsx`、`components/settings/ai-provider-choices.tsx`、`components/rewind/ai-presets-selector.tsx` 接入已交付的连接/预设分区及修复 UI，仅补两个入口一致的未配置保存、遗留项展示/取消、绑定和启用模型选择、原 ID/prompt/limits 保留；endpoint/key 只在连接面板编辑，不写回旧 preset，不暗改共享连接，显式连接编辑呈现引用关系；ACP 不可用不自动选 Cloud。复用 `components/settings/__tests__/ai-connections-panel.test.tsx`、`ai-presets-connection-binding.test.tsx`、`ai-presets-legacy-cloud.test.tsx`，并以 `components/settings/ai-presets.test.tsx`、`components/rewind/ai-presets-selector.test.tsx` 补渲染/交互回归，覆盖键盘、焦点与窄屏，不以源码字符串断言代替表单行为。（FR-001、FR-003、FR-004、FR-006；SC-001、SC-002、SC-004）
  **实施与局部验证已完成，验收保持 `[ ]`**：连接模式下两个编辑器都提供 ACP agent 与自定义命令入口；选择后进入真实 `AcpAgentPicker`，清除 `connectionId`，不发模型发现/连接测试请求，并保留 preset ID、prompt、limits。细节与设置页 browser mock 截图见 acceptance §9.33。截图不代表真实 App 运行；T006 的完整启动副作用验收仍是前置门槛，因此不提前勾选。
- [x] T015 [US1] 在 `apps/screenpipe-app-tauri/lib/active-ai-preset.ts`、`components/chat/standalone/hooks/use-pi-session-lifecycle.ts` 及其测试复用 Provider 共享 resolver，核对并补差“仅采用唯一明确默认项”：有 active/saved ID 则精确查找、失效 ID 保留并指向修复；无历史引用遇零/多个默认也待修复，不回落 first。未配置项显示但不启动请求，显式编辑/切换与 ACP 保留。运行 `lib/ai-preset-deletion.test.ts`，主动删除后的依赖重分配沿用其既有合同，不另建选择状态。（FR-001、FR-004、FR-006、FR-007、FR-010；SC-001、SC-002、SC-004、SC-006）
- [x] T016 [P] [US1] 在 `apps/screenpipe-app-tauri/lib/hooks/use-pi-models.ts`、`lib/hooks/__tests__/use-pi-models.test.tsx` 核验 Provider 已交付的稳定空目录与所有构建零 Cloud catalog 行为；只修实际缺口，不恢复 managed 或非 local-edition 托管分支。依赖 T012–T014 的设置/编辑合同，可与 T015 的 resolver 文件修改并行。（FR-002、FR-010；SC-002、SC-006）
- [x] T017 [US1] 从 `apps/screenpipe-app-tauri/` 运行 `quickstart.md` 的 Q1-US1 精确子集与 typecheck，按 Q1 browser mock 方法保存新装、未配置保存、旧 Cloud 修复和失效引用的改前/改后截图或 ASCII；在 `specs/001-local-ai-provider-defaults/acceptance.md` 记录 A-001/A-UI 的阶段证据。此任务不运行完整 Q1、每日总结 consent/retry 或全套错误脱敏，不用这些后续工作阻塞 US2。（FR-001–FR-004、FR-006、FR-008；SC-001、SC-002、SC-004）

## Phase 4: User Story 2 — 旧配置得到明确修复 (P1)

**Goal**: 遗留 Cloud、unsupported、坏字段与失效引用可修复，原值及其他设置保留，native 最终检查不能绕过。
**Independent Test**: 合成旧配置经设置保存/恢复与原生派发检查得到对应错误；网关计数和副作用为 0，多 preset 字段对照不变。
**Dependencies**: US1；本阶段不等待每日总结、实机 capture 或完整 Q1。

- [x] T018 [US2] 在 `apps/screenpipe-app-tauri/src-tauri/src/chat_control.rs` 及内联测试核验交互 broker 的真实 presetId/default 解析：失效 ID、零/多个明确默认、未绑定旧项的 unsupported provider 或不支持的连接协议在启动或运行中投递前报修复错误；完整有效图不因旧 provider 缺失/null/未知而失败，不能选择 first/default 替代；同 T015 前端语义对齐。scheduled Pipe 仍用原选择/投递规则，但最终 raw Pi 准入同样拒绝 Cloud，ACP 保持其 backend 合同。（FR-002–FR-004、FR-007、FR-010；SC-002、SC-006）
- [x] T019 [US2] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs`、`lib/ai/migrate-ai-connections.ts`、`lib/hooks/use-settings.tsx` 及 `lib/hooks/__tests__/ai-connections-migration.test.ts` 补齐既有迁移和普通保存/last-good/previous 恢复：pre→post 保留 ID/default/prompt/model/limits/组织/ACP/无关设置，仅连接/绑定/key 位置按合同变化；不复制 preset limits 为 model options。证明二次迁移 no-op、已有绑定不覆盖、每 preset 独立连接、不自动合并；`conn:<id>` 碰撞只在数据/凭据一致时复用，否则保留旧 key/连接/未绑定状态并安全报错。验证连接+绑定+旧 key 清空同批持久化、写失败及重启不丢 key，迁移前/后快照可恢复且不另建迁移。普通 preset 编辑不暗改共享连接；unknown/missing/Cloud 不使整份设置损坏，截断/解密失败沿用旧保护。覆盖当前 sanitize 丢弃 missing/unknown protocol 连接的风险：不得删除含 key 的记录再保存；不能 typed 读取时保留原文件/完整快照并安全失败或恢复，不借此新增协议。只比较凭据保真，不输出值。（FR-003、FR-006、FR-008；SC-001、SC-004）
- [x] T020 [P] [US2] 在 `apps/screenpipe-app-tauri/lib/chat/provider-errors.ts`、`lib/chat/__tests__/provider-errors.test.ts`、`lib/utils/ai-preset-connection.ts` 及两个 preset 编辑器补齐固定配置/认证/timeout/unavailable/unknown 分类；同时在 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`chat_control.rs` 及 `local_ai_` 回归中处理 Provider 失败的 stdout/stderr、`agent_event`、`pi_output`、`pi_log` 与 broker 错误出口，先安全分类再记录/发事件，不能仅由 React 隐藏原异常。UI、日志和事件不回显 raw error、完整 endpoint、响应 body 或上下文，以合成 key/URL/query/body/context marker 验证。保留正常回答、真实 safety refusal 与独立 ACP/billing 语义。依赖 T018，可与写 store/migration/use-settings 及迁移测试的 T019 按文件并行。（FR-003、FR-004、FR-009、FR-010；SC-002、SC-005、SC-006）
- [x] T021 [US2] 在 `apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts` 和 `e2e/helpers/pi-conversation-harness.ts` 复用 T011 隔离能力编写旧 Cloud/旧 token、未绑定旧项 unknown/missing、坏 URL/缺模型/失效引用/网关 URL 覆盖场景，并对照绑定有效图的 missing/null/unknown provider 成功与旧值保留；请求账本须有本次运行身份与新鲜快照，观测失效必须失败，不能把账本缺失算零请求。断言原字段保留、取消不写、修复后可重试；本任务只完成场景，实际 suite 由 T033/T034 运行。（FR-002–FR-006、FR-008；SC-002、SC-004）
- [x] T022 [US2] 从 `apps/screenpipe-app-tauri/` 经官方入口列举原生测试，运行 quickstart Q2 中本阶段已具备的 store/Pi/Chat 配置与恢复用例，分别用 `SCREENPIPE_LOCAL_EDITION=1` 和 `=0` 核验实际匹配数；将 A-002/A-004/A-STOP 阶段结果写入 `specs/001-local-ai-provider-defaults/acceptance.md`。完整后台调用矩阵待 T027 后由 T031 运行，未完成的后续检查不冒充 passed。（FR-001–FR-004、FR-006、FR-008、FR-010；SC-001、SC-002、SC-004、SC-006）

## Phase 5: User Story 3 — 自选模型执行与故障隔离 (P1)

**Goal**: 在 Provider 交付上补齐 Chat/每日总结执行合同与共享后台影响；失败不切模型、不影响已授权录制。
**Independent Test**: Chat/每日总结 × 本地无 key/BYOK-compatible 共四组真 Pi 到本地 fixture 请求成功、目标/model 一致；后台 Cloud 拒绝、重试与共享状态安全可观察。真实持久 capture 由 T035 单独验收。
**Dependencies**: US2、T011；复用 Provider 的选择、每日总结与隔离交付，不重做整条执行链。

- [x] T023 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`chat_control.rs`、`e2e/helpers/pi-conversation-harness.ts` 与 `e2e/specs/local-ai-preset-lifecycle.spec.ts` 核验并补齐有效 Chat 的本地无 key/BYOK-compatible 路由和四类失败后重试；不改变选中 preset/model、不重试 Cloud。使用真实 Pi adapter 与本地响应 fixture，覆盖内部非秘密占位机制，Provider 安装受阻记 blocked。本任务接续 T021 的 harness 修改，不并行写入。（FR-002、FR-005、FR-007、FR-009；SC-002、SC-003、SC-005）
- [x] T024 [US3] 在 `apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx`、`lib/daily-summary-pi.ts` 及各自 `.test.tsx`/`.test.ts` 中接入 Provider 每日总结交付后补差：遵守“桌面每日总结要求恰好一个默认项；多个默认属于待修复选择”，不调 pickPipePreset、不改模型为 auto、不要求产品 token；从该 preset 解析同一 connection/启用模型快照，采用 connection 的 protocol/endpoint/key 和 model→preset→base 的有效 limits，失效绑定不读旧字段；逐一覆盖 trigger/consent/cancel/认证失败/运行时失败/retry，保持目标，不写 enhancedAI 或启用建议。工作目录使用 `getActiveDataDir()` 下原有摘要工作子目录，失败不回退 home/设置目录；覆盖自定义录制目录，保留既有缓存/产物，不迁移。该任务统一拥有两份总结单元测试，错误 marker 不进入 UI/log/event。（FR-004、FR-005、FR-007–FR-010；SC-002–SC-006）
- [x] T025 [US3] 在 `apps/screenpipe-app-tauri/e2e/specs/daily-summary-local-provider.spec.ts` 和 `e2e/helpers/pi-conversation-harness.ts` 补齐每日总结本地无 key/BYOK-compatible 的真实生成、同意/取消/重试与目标/model 请求断言；与 T023 的两组 Chat 场景合为明确四格矩阵。审计 T024 时发现按次确认、唯一默认与原生 limits 校验尚不一致，先在原总结实现与单测中补齐；实际 App 运行仍归 T033。所有模型请求只到合成本地端点，不调用收费服务。（FR-002、FR-005、FR-007、FR-009；SC-002、SC-003、SC-005）
- [x] T026 [US3] 两份桌面 Chat spec 使用 `SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true` 与合成本地模型，覆盖 Cloud 公共入口拒绝、无进程/项目目录/设置副作用、本地无 key/BYOK 成功及原首消息 UX 断言。显式 `--spec` 缺开关或启用后缺本地 fixture 失败；全量运行仍可跳过。独立托管请求记录器不启动 Worker；旧 `test:e2e:local-ai-gateway:macos` 仅运行独立 Pipe gateway。证据见 §9.26；实际 App 运行归 T034。（FR-002、FR-004、FR-007、FR-010；SC-002、SC-003、SC-006）
- [x] T027 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs`、`first_run_summary.rs`、`workflows_runtime.rs`、`chat_control.rs` 的 `local_ai_` 用例中穿过真实后台调用入口核验并补差：Cloud/旧 token、未绑定旧项 unknown/missing、未配置拒绝且安全报错；完整有效绑定（含旧 provider missing/null/unknown）到本地 fixture；保留后台 default/first 与重试/独立门禁，首启失败的 writing/延迟重试不算生成成功。两种 scope 均无托管请求或前置共享状态副作用，不改独立 core/CLI/ACP。（FR-001、FR-002、FR-009、FR-010；SC-001、SC-002、SC-005、SC-006）
- [x] T028 [US3] 在 `apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts` 接通 Q4 的 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` 与故障前/中/恢复后记录读取；复用 T011 launcher，添加设备/TCC/实例/端口 fail-closed 前置，默认测试仍 no-recording。本任务只完成 lane 与持久读接线，不启动实机故障录制；四类真实故障验收由 T035 执行，不合成插入数据来替代 capture。（FR-009；SC-005）

## Phase 6: Polish & Cross-Cutting Acceptance

**Goal**: 按已实施行为完整运行相关 eval，保留 Provider 交付、001 补差、模拟请求与实机证据的对应关系。此阶段不得把缺证据的项自动判定通过。
**Dependencies**: T023–T028 完成；原生队列、共享 E2E 端口和测试根顺序使用。

**平台范围（2026-11-21，用户决定）**：本规格只要求保证 macOS 平台；Windows/Linux 原生验证不属于本轮验收范围，不应因未执行而阻塞任务或标记为产品缺陷。既有 Windows/Linux 未验证记录作为历史事实保留。

- [x] T029 在 `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json` 补齐接入后新增的配置、修复、错误与按次同意文案，使用 `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare` 生成 `lib/i18n/generated.json`，不外发翻译。通过 Q1 browser mock 留最终中文/英文、窄屏和键盘视觉证据到 `specs/001-local-ai-provider-defaults/acceptance.md` A-UI，复用 T017 已有证据并补每日总结状态。（FR-001、FR-003、FR-004、FR-007、FR-009；SC-001、SC-002、SC-003、SC-005）
- [x] T030 从 `apps/screenpipe-app-tauri/` 在 US3 与 T029 完成后运行 quickstart Q1-FULL 的完整 Vitest 文件组、`bun run test:daily-summary-prompt-evals`、`bun run typecheck`；记录实际测试数、目标版本和退出状态至 `specs/001-local-ai-provider-defaults/acceptance.md` A-001–A-004/A-UI。完整 Q1 不再反向成为 US2/US3 的前置。（FR-001–FR-009；SC-001–SC-005）
- [x] T031 从 `apps/screenpipe-app-tauri/` 运行完整 quickstart Q2 官方原生矩阵：两种 SCREENPIPE_LOCAL_EDITION 构建、由原生确认的 managed fixture、store 恢复、start/update/set-model/running dispatch 与 T027 后台调用；核对 list/实际匹配数。复用适用的 T009/T022 证据，补新增或受修改影响的用例，记录 A-002/A-004/A-006/A-BG/A-FIRST/A-STOP/A-BIND 至 `specs/001-local-ai-provider-defaults/acceptance.md`；0 匹配或队列失败不能算通过。T031 的既有证据不含完整 `pi_start_inner` App 运行零副作用证明，因此 T006 仍保持 `[ ]`。（FR-001–FR-010；SC-001、SC-002、SC-004–SC-006）
- [x] T032 从 `apps/screenpipe-app-tauri/` 运行 quickstart Q5 的独立合同测试。组织设置策略/Pipe picker 复用 T030 的 Q1-FULL 结果，不重复执行；fresh pi-acp 初始化/认证路由核对并复用 T031 已运行的 `local_ai_fresh_pi_acp_config_preserves_auth_route` 结果（T008 新增，依 quickstart Q2 校准过滤器、确认匹配数 >0），只在相关改动或失败时重跑；另运行限定 CLI `provider_combos` 与 core `test_ensure_pi_config_adds_ollama_provider`/`custom_provider_compat_` 命令；补隔离合成 store 的 CLI 读取核对。记录精确命令及 A-006 证据于 `specs/001-local-ai-provider-defaults/acceptance.md`，只比较合成共享 auth/models 的字段/哈希，不修改独立执行合同或使用真实凭据。（FR-005、FR-006、FR-010；SC-003、SC-004、SC-006）
- [ ] T033 按 quickstart Q3 从 `apps/screenpipe-app-tauri/` 运行官方 `build:tauri:e2e` 和两份新增 specs：`local-ai-preset-lifecycle.spec.ts`、`daily-summary-local-provider.spec.ts`；一次覆盖旧配置修复、四格请求结果、同意/失败/retry、未配置/有效/多 preset 的正常及异常重启。记录目录/PID/端口所有权、实际目标/model、托管计数、账本新鲜度和字段对照于 `specs/001-local-ai-provider-defaults/acceptance.md` A-001–A-004；此 no-recording lane 不证明 SC-005。**注**：进程级正常/异常重启 companion 已编写于 `apps/screenpipe-app-tauri/e2e/local-ai-restart.e2e.ts`，仅通过 E2E TypeScript 检查；在独立客户机条件满足前未执行，不能替代 T033 实机验收。每日总结 trigger 的 React/native 路径待真实 guest 核实，见 acceptance §9.39。（FR-001–FR-008；SC-001–SC-004）
- [ ] T034 按 quickstart Q3 运行改写后的 `apps/screenpipe-app-tauri/e2e/specs/chat-local-ai-gateway.spec.ts` 与 `chat-new-chat-first-message-ux.spec.ts`；普通构建使用新的隔离根重跑两个改写 spec 的拒绝/UX 合同；managed fixture 的原生证据复用 T031，不将普通构建 E2E 描述为 managed 运行。复用 T033 的 launcher 合同，不重复其重启矩阵；明确设置 `SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true`、确认本地 fixture 已启动，并记录实际执行用例数；缺开关/fixture 必须失败，0 个执行用例记 not-run。不得走 `test:e2e:local-ai-gateway:macos` 的 hosted Worker setup；将构建版本、零请求/副作用、原 UX 结果和受限项写入 `specs/001-local-ai-provider-defaults/acceptance.md` A-E2E/A-006。（FR-002、FR-004、FR-007、FR-010；SC-002、SC-003、SC-006）
- [ ] T035 按 quickstart Q4 在已授权的独立测试 App/设备上运行 `apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts` 的 capture lane，实际注入未配置、认证失败、超时、服务不可用四类故障；故障前/中/恢复后均核对新记录 ID、writer 持久提交、认证查询与重启后可读、旧历史仍在及 Provider 修复后同入口重试。写 A-005 至 `specs/001-local-ai-provider-defaults/acceptance.md`；不停止生产 recorder，不用 no-recording/mock/health flag/合成插入替代，缺 TCC/设备/队列/隔离条件即 blocked。（FR-009；SC-005）
- [x] T036 对 `apps/screenpipe-app-tauri/src-tauri/src/store.rs`、`pi.rs` 及受影响调用方记录 macOS 平台验证：复用 acceptance §9.31–§9.32 的 local-edition/普通 edition 官方原生队列矩阵、managed/personal probe 与 Q5 独立合同，以及 §9.34.1 两种 edition E2E 二进制构建结果；本任务范围不包含 T006 完整启动副作用、T033/T034 真实桌面 E2E 或 T035 持久 capture。写明环境、版本、退出结果和范围于 `specs/001-local-ai-provider-defaults/acceptance.md` A-006。Windows/Linux 原生验证按 2026-11-21 用户决定不在本轮要求，未验证且不宣称通过。（FR-006、FR-008、FR-010；SC-004、SC-006）
  **范围修订（2026-11-21，用户决定）**：本规格仅保证 macOS；Windows/Linux 原生验证移出验收范围。历史未验证状态保留为范围说明，不再要求补跑。同日另完成三处 E2E 隔离守卫的官方队列定向回归（`pi.rs` 运行级、`enterprise_autostart.rs` 运行级、`main.rs` 编译级），见 acceptance §9.41；该回归不改变 T006、T033–T035 的状态。
- [x] T037 在 `specs/001-local-ai-provider-defaults/acceptance.md` 完整填写 A-001–A-006、A-BIND、A-UI、A-BG、A-FIRST、A-E2E、A-STOP，逐项列出 Provider 复用交付与 001 补差的代码 SHA/相关 diff、命令、工具、fixture、退出状态和可复验证据。真实/合成端点与 capture 证据分开，失败、阻塞和未运行保持原状，独立 core/CLI/ACP/Pipe/建议等剩余托管依赖逐项列明。（FR-001–FR-010；SC-001–SC-006）
- [x] T038 核对 `specs/001-local-ai-provider-defaults/spec.md`、`plan.md`、`tasks.md`、合同与实施后的 `acceptance.md` 的范围、依赖、FR/SC 和实际结果一致，运行 `git diff --check` 并检查未跟踪文档的格式/链接。复用已记录的相关 Q1–Q5 结果，只为新增修改/失败重跑受影响 eval；不勾选 blocked 项，不据此提交、推送、合并或发布。（FR-001–FR-010；SC-001–SC-006）

## Dependencies & Execution Order

- `T001 → T002`；`T001 → T003`。T002 是 Provider 交付接入门槛，T003 的合成数据可在等待期间准备。
- `T002 + T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010 → T011`。原生类型/签名消费点先闭合，再官方生成绑定，随后最小 TS 适配与 typecheck；不能把任何原生编译前置拖到故事阶段。
  **T006 的门槛按 2026-11-19 修订分流**：T006 的代码级准入与定向回归完成即可推进 T007–T016；T006 的完整零副作用与真实 App 构建矩阵并入 T031。T006 在 T031 给出证据前保持 `[ ]`，但**不再阻塞** T007–T016 的实现与局部验证。若后续发现 T006 的准入语义缺陷（而非证据缺失），仍须回到 T006 修复后才能继续。
- `T011 → T012 → T013 → T014`；随后 `T014 → T015` 和 `T014 → T016` 可分文件并行；`T015 + T016 → T017`，两项完成后运行 Q1-US1 子集。
- `T017 → T018`；`T018 → T019` 与 `T018 → T020` 可分文件并行；`T019 + T020 → T021 → T022`。
- `T022 → T023 → T024 → T025 → T026 → T027 → T028`；harness/lifecycle specs 多次补充按此顺序，不并行写入。T025 在同一工作树先补齐 T024 遗留的确认和准入合同，再增加 E2E 场景。
- `T028 → T029 → T030 → T031 → T032 → T033 → T034 → T035 → T036 → T037 → T038`。完整 Q1 在 US3 后运行，后台完整 Q2 在 T027 后；T028 仅接线，T035 才执行真实 capture。收尾验证串行复用官方队列与隔离资源。

### 并行示例与文件所有权

- Setup：T002 只读交付核对与 T003 合成 fixture 可并行；不让等待交付阻塞文档/fixture 准备。
- US1：T015 修改 resolver/lifecycle，T016 修改 usePiModels；T012–T014 稳定后才并行，二者都不改设置真值源。
- US2：T019 写 store/migration/use-settings 的保真与恢复及对应测试，T020 修改前端安全错误/编辑器与 pi.rs/chat_control.rs 的错误出口；不并行跑会写共享生成物的原生构建。
- US3：harness、daily-summary 和后台调用方都有接口/文件依赖，本清单不额外分发平行实现。capture 设备、端口及目录不得与生产或其他测试实例共用。

### MVP 与增量交付

T001–T017 是接入 Provider 后的首个可评审增量：无损设置/原生边界就绪，未配置可保存，两个编辑器与 Chat 配置提示可验证。它只是 US1 阶段结果，不宣称四格分析、重启或持续采集已通过。US2 补遗留修复与保存恢复；US3 补可执行请求及后台影响；T030–T036 给出完整 FR/SC 证据。不能因 MVP 建议切掉剩余规格要求。

## Requirement Coverage

| 需求/验收项 | 核验与补差任务 | 运行证据任务 |
|---|---|---|
| FR-001：默认未配置/本地可用 | T012–T017 | T017、T031、T033、T035 → A-001/A-UI/A-005 |
| FR-002：范围内无托管请求 | T005–T008、T013、T016、T018、T021、T026–T027 | T022、T030–T034 → A-002/A-BG/A-E2E |
| FR-003：旧 Cloud 可修复且不执行 | T004、T006、T013–T014、T019–T021 | T017、T022、T030–T034 → A-002/A-004 |
| FR-004：无效配置/引用先失败 | T004、T006–T007、T013、T015、T018、T020–T021、T024 | T022、T030–T034 → A-002/A-STOP |
| FR-005：Provider endpoint/key 兼容 | T006、T008、T013、T023–T025 | T030、T032–T034 → A-003/A-006 |
| FR-006：身份及非目标字段保留 | T004、T010、T012、T014–T015、T019 | T009、T017、T022、T031–T033 → A-004/A-BIND |
| FR-007：Chat/总结按选择执行 | T005、T015、T018、T023–T026 | T030、T033–T034 → A-003/A-E2E |
| FR-008：重启/损坏恢复 | T004、T011–T013、T019、T021 | T022、T031、T033 → A-001/A-004 |
| FR-009：安全错误/持续录制 | T007–T008、T011、T020、T023–T025、T027–T028 | T030–T031、T033、T035 → A-005/A-FIRST |
| FR-010：全桌面 raw Pi 与独立合同 | T004–T010、T015–T016、T018、T026–T027 | T031–T032、T034、T036 → A-006/A-BG/A-STOP |
| SC-001：新装/回填/正常与异常重启 | T004、T011–T017、T019 | T031、T033 → A-001 |
| SC-002：配置错误/零请求 | T006–T008、T013–T016、T018、T020–T021、T026–T027 | T022、T030–T031、T033–T034 → A-002 |
| SC-003：入口 × Provider 四格 | T008、T023–T025 | T030、T033 → A-003 |
| SC-004：升级/修复/恢复保真 | T004、T010–T015、T019、T021 | T009、T022、T031–T033 → A-004/A-BIND |
| SC-005：故障录制/脱敏/恢复 | T020、T023–T025、T027–T028 | T030、T035 → A-005；T028 接线不算实机通过 |
| SC-006：构建/后台/独立合同 | T005–T008、T015–T016、T018、T026–T027 | T031–T032、T034、T036 → A-006/A-BG/A-FIRST/A-E2E/A-STOP |

T001–T003 服务全部检查的前置与 fixture；T029 提供本地化/视觉证据；T037–T038 统一核对需求、版本与实际结果，均有验收依据。

## Blocked & Remaining Work

- 2026-11-19 T002 已由 launcher 交付 `822fbded2` / 合并 `85855f3a3` 解除，T001–T005 在实施树完成，T004 的 16 项原生回归及 T005 的默认 17 项 / e2e feature 1 项结果见 acceptance §9.4–§9.5，源码/fixture 尚未共同交付。T006 启动准入与同连接快照补差已落盘，默认 local-edition、local-edition+e2e feature、非 local-edition 默认 feature 各 61 项回归及各组 managed/personal 子进程各 1 项通过；尚缺完整 start 零前置副作用与真实 App 构建矩阵证据，保持 `[ ]`，见 acceptance §9.6。T007–T008 运行期身份与 auth/env 合同、T009 官方绑定生成/检查、T010 TS 无损适配已落实现并通过局部回归，但前置 T006 未闭合，四项保持 `[ ]`，证据与未覆盖项见 §9.7–§9.10；T011 已具备 preserve/ownership/端口/marker 与 run 隔离基础，仍需完整 PID 身份、路径和后续 harness 合同核验，保持 `[ ]`；T033–T035 真实 App/重启/capture 矩阵 not-run。
- 来源 provider-stage1-master2 的 7 文件原样保留，未删除或改写；交付在新 worktree 修复后进入共同基线，不再等待来源 WIP 提交。后续切片从最新 Master-2 开始，不能将这次接管授权扩到其他 WIP。
- 原生 queue/cache、Pi 安装、managed fixture、隔离二进制/目录、macOS TCC/设备或平台环境缺失时，对应任务记 blocked/not-run 并保留下一步；不以裸构建、空匹配、skip、mock、旧 Cloud 成功 lane 或静态代码位置代替。
- **007 交集（2026-11-19 `speckit-analyze`）**：007（遥测/门禁/企业/同步退役）计划触及本规格的共享实现文件，已按其 T009 要求记入 007 `tasks.md`：`src-tauri/src/store.rs`（本规格的 `local-ai` 种子、`aiConnections`/`connectionId`、`enterpriseManaged`）、`pi.rs`、`activity_history.rs`、`workflows_runtime.rs`、`lib/hooks/use-settings.tsx`（`LOCAL_EDITION`/`zh-CN` 与 `local-ai` 种子）、`ai-presets.tsx`、`ai-presets-selector.tsx`、`note-view.tsx`、生成绑定 `lib/utils/tauri.ts`、`lib/acp-rollout.ts`、`e2e/helpers/*`。本规格不在本轮修改这些文件的既有行为，只按其任务范围补差；两线程不得同时修改同一批文件，执行顺序由 007 的 T009 结论确定。
- 复用已有 aiConnections/凭据迁移，不新建第二套 schema/迁移；不改变独立 CLI、core PiExecutor、ACP、建议、STT/TTS、同步等合同，企业移除与其他云链按各自规格推进。2026-11-19 明确接管授权仅用于 launcher 九文件提交/合入，已执行；本目录既有规格/fixture 和其他会话 WIP 未提交，不推送、不发布。006 底座已在本实施基线 `08286a58e`，不重复合并；后续 guard 评审修复记录在 `screenpipe-worktrees/browser-mock-scenario-guards/specs/006-development-feedback-loop/`，未由本轮提交/合并，历史只读评估见 acceptance §9.1。
