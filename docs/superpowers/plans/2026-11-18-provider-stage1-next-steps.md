# Provider 后续收敛 Implementation Plan

<!-- doc-covers: apps/screenpipe-app-tauri/lib/active-ai-preset.ts, apps/screenpipe-app-tauri/components/chat/standalone, apps/screenpipe-app-tauri/components/rewind/ai-presets-selector.tsx, apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx, apps/screenpipe-app-tauri/lib/daily-summary-pi.ts, apps/screenpipe-app-tauri/e2e -->
<!-- doc-verified: d57236221846cb890e6c350de2ba7d3aa6fbf53d -->

> **状态：** 2026-11-18 的下一步规划，尚未实施。用户要求“先把这轮修复提交，另外规划下一步”；修复已提交为 `d57236221846cb890e6c350de2ba7d3aa6fbf53d`。下列代码和命令用于后续实施，不是已完成的修改或测试结果。
>
> **执行边界：** 按有界切片逐项实施、验证和评审。下一轮使用更正后的 SDD 记录 FR/SC、文件范围和验收；Stage 2 的 schema 决议及前端/Rust 读写方评审完成前，不写存储迁移。本次不推送、合并或发布。

**Goal:** 补齐桌面 AI 的选择与修复体验、实际运行证据，并给保留内置 AI 的去运营方云迁移排出顺序。

**Architecture:** 先沿用现有 preset 和 Pi 接口修复选择语义。每日总结单独接入明确选择的用户 Provider；连接与模型目录的持久化设计定稿后，再迁移存储和运行时路由。Workflow、建议、工具和 CLI 等独立执行链逐项改造。

**Tech Stack:** TypeScript/React、Bun/Vitest、Rust/Tauri、WDIO、本地模型与 gateway mock。

**Spec:** 用户于 2026-11-18 重申的路径 B；[阶段一重评](2026-11-17-provider-stage1-reevaluation.md)、[本轮验收](2026-11-18-provider-stage1-review-results.md)。本文件是下一轮规格的输入，不替代正式规格，也不将历史计划整体升格为长期合同。

## 基线与顺序

- 代码基线：`d57236221846cb890e6c350de2ba7d3aa6fbf53d`，分支 `worktree-provider-stage1-master2`。
- 本次读取的集成分支 `Master-2`：`9bd43b6d5d86c74d7fad4e824b6722838153dfda`。没有合并、rebase 或更新此 worktree。
- 该版本 `specs/001-local-ai-provider-defaults/spec.md` 仍写个人模式限定及组织 Cloud 保留，与用户确认的“所有构建的桌面 Pi 移除 Cloud”不一致。用户另一线程正在纠正，本线程不覆盖该规格；后续实施先核对更正内容与实际代码基线。
- 后续 SDD 按集成分支 `docs/sdd.md` 保存到 `specs/`；每次 Spec Kit 脚本显式指定该切片的 `SPECIFY_FEATURE_DIRECTORY` 与 `SPECIFY_FEATURE_NO_PERSIST=1`，不抢占其他会话的 feature pointer。

| 顺序 | 交付内容 | 依赖与完成标准 |
|---|---|---|
| 1 | 失效选择不换连接；旧 Cloud 登录提示改为修复入口 | 使用现有 preset；选择、删除、切换和空态回归通过 |
| 2 | 隔离启动器与 Stage 1 原生验收 | 未知进程、生产设置和全局 Pi 凭据不受影响；真实 IPC、首消息和重启证据齐全 |
| 3 | 每日总结使用用户配置的连接 | 不依赖产品 token，不改写模型名，不顺带启用后台建议；保留取消、缓存及恢复 |
| 可并行规划 | Stage 2 schema 决议 | 明确三个待定事项、读写兼容与恢复；定稿前不实施迁移 |
| 后续批次 | 连接存储与唯一 route，再逐项改造独立云链 | 每批有自己的规格、eval 和验收，不以 Chat 成功代替其他功能验证 |

## Global Constraints

- 继续路径 B：所有构建的桌面 Pi 移除 Screenpipe 运营方 Cloud；用户显式配置的本地或远程 Provider 继续可用。
- 保留 Chat、摘要、建议、Pi/ACP/Pipe、Workflow；取消运营方依赖不等于删除内置功能。
- 失效引用、首次初始化、主动删除后的引用重分配分别处理；失败不自动把消息发往另一连接。
- 不修改团队分享、企业策略、`suggestions.rs`、`workflows_runtime.rs`、`crates/screenpipe-core` 或 standalone CLI 的运行行为。这些独立链只在后续明确规格中改造。
- 不迁移旧个人分支品牌、路径或 Pi 定制。不因 AI 配置或后台处理失败牺牲已授权录制；OS 权限、用户暂停/过滤、SQLite 单写者、PII 与真实磁盘/完整性保护保持。
- 保留至少一条未配置 preset、既有 `encryptStore` 和 last-good 恢复规则；不把缺少模型误判成设置损坏。
- 测试只用合成设置和本地 mock，不发真实供应商请求、不读取生产凭据；占位符原样保留。
- JS/TS 使用 Bun。原生测试和构建只用官方 native queue 入口；队列或 sccache 不可用就报告 blocked，不接受本地编译回退。
- 不 rebase/reset/force-push，不删除他人代码，不使用裸 stash。新增注释使用中文；提交、推送和合并沿用用户各自授权，本次修复提交不自动授权后续提交。

以下文件路径和命令均相对 `apps/screenpipe-app-tauri`，另行标注的仓库路径除外。所有命令都是计划，尚未执行。

## 切片 1：选择与修复入口

**文件责任：**

- 修改 `lib/active-ai-preset.ts`：共享选择解析。
- 修改 `components/chat/standalone/hooks/use-pi-session-lifecycle.ts`：主 Chat 的独立选择逻辑、可发送状态。
- 修改 `components/chat/standalone/chat-main-pane.tsx`、`components/standalone-chat.tsx`、`components/rewind/ai-presets-selector.tsx`：旧 Cloud 修复提示及相关 props；不顺手拆除产品账号系统。
- 核对 `components/meeting-notes/note-view.tsx` 和 `components/settings/brain-overview.tsx`：二者消费共享 resolver。Meeting 已将空选择传入 `hasPreset`；Brain 已有生成前的空值拦截，但还需证明页面给出可操作反馈。
- 新增 `lib/active-ai-preset.test.ts`；扩展既有 `pi-preset-switch.test.tsx`、`chat-main-pane.test.tsx`、`ai-presets-selector.test.tsx`，以及 `components/settings/__tests__/brain-overview.test.tsx`、`components/meeting-notes/meeting-chat-panel.test.tsx`、`use-meeting-chat.test.tsx`。
- `lib/ai-preset-deletion.ts` 保持现有重分配流程，运行其测试；不为统一 fallback 而改动该合同。

**接口与状态合同：** 保持 `resolveActiveAiPreset(presets: AIPreset[], preferredPresetId: string | null): AIPreset | null`。

| 输入/事件 | 目标结果 |
|---|---|
| 没有历史选择，`preferredPresetId === null` | 保留 `defaultPreset ?? first ?? null`；未配置默认项可以展示，但不能发送 |
| 非空 ID 命中 | 使用该项，不受排序和其他默认项变化影响 |
| 非空 ID 失效或被策略过滤 | 返回 null；保留失效 ID，显示重新选择入口，不自动覆盖为默认项 |
| 旧 `screenpipe-cloud` / `pi` | 保留条目及内容，要求修复；登录不能使它恢复可执行 |
| 用户主动删除 | 仍由 `saveWithPresetReassignment` 成功更新依赖、设置及选择后完成；任何依赖写失败都保留原 preset |

- [ ] 先添加 resolver 测试，证明现有失效 ID 会错误回落，保留 null 初始化分支。核心实现只改非空 ID 分支：

```ts
if (preferredPresetId) {
  return presets.find((preset) => preset.id === preferredPresetId) ?? null;
}
return presets.find((preset) => preset.defaultPreset) ?? presets[0] ?? null;
```

```ts
const configured = { id: "configured", defaultPreset: true } as AIPreset;
expect(resolveActiveAiPreset([configured], "deleted")).toBeNull();
expect(resolveActiveAiPreset([configured], null)).toBe(configured);
expect(resolveActiveAiPreset([configured], "configured")).toBe(configured);
expect(resolveActiveAiPreset([], null)).toBeNull();
```

- [ ] 同批修 lifecycle。设置未加载、观看 Pipe 时不解析；显式失效选择不能在下一次 render 因 active 为空又回落默认项。保留已更新字段、显式切换、ACP 和发送中切换的合同，不另起一套选择存储。
- [ ] 主 Chat 和 selector 的 Cloud 登录文案改为修复连接；使用已有 `isHostedScreenpipeProvider` 识别 Cloud 与 `pi`。测试有/无产品 token 均不可发送，点击修复进入现有设置入口，不打开登录窗。
- [ ] 覆盖 Meeting 和 Brain 的失效 ID：可重新选择、生成请求为零；显式选择有效项后恢复。Chat、Meeting、Brain 三处必须在同一切片显示可操作的修复入口，不能只禁用生成而让用户无法恢复；已有空态足够时不增加新界面。
- [ ] 执行删除回归，尤其是已有三个默认项重分配用例、Pipe/Chat 依赖写失败用例。`resolveActiveAiPreset(next.aiPresets, null)` 的 null 分支保持原样。现有测试只断言 `chatStore.actions.patch` 被调用；下一轮另补真实 hook/组件衔接，验证删除后的会话选择能接收重分配结果，不能将 mock 调用断言当作运行时证据。
- [ ] 运行聚焦回归、类型检查，再用 browser mock 留两处入口的 before/after 证据：

```sh
bun run test:vitest --run lib/active-ai-preset.test.ts lib/ai-preset-deletion.test.ts components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx components/chat/standalone/chat-main-pane.test.tsx components/rewind/ai-presets-selector.test.tsx components/settings/__tests__/brain-overview.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/use-meeting-chat.test.tsx
bun run typecheck
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

新增文案写入 `scripts/i18n/catalogs/zh-CN.json`，使用 `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`；不为 React 验证编译 Tauri。

## 切片 2：隔离后补实际验收

**文件：** `e2e/helpers/app-launcher.ts`、`e2e/wdio.conf.ts`、`e2e/helpers/pi-conversation-harness.ts`、`e2e/specs/chat-local-ai-gateway.spec.ts`、`e2e/specs/chat-new-chat-first-message-ux.spec.ts`、`e2e/coverage-map.json`。新增 launcher 的 Bun 测试；真实登出/重启用例在该切片规格中固定文件和实际触发入口。

现状：`startApp` 会清理三个端口并递归删除 `E2E_DATA_DIR`。Pi 配置目录虽能使用 `SCREENPIPE_PI_AGENT_DIR`，首次访问仍可能从全局 `~/.pi/agent` 导入凭据。仅设置 `SCREENPIPE_DATA_DIR` 不足以证明隔离。

- [ ] 每次运行生成自己拥有的测试根；启动前检查 WebDriver、focus 和 local API 三个端口，已占用就失败，不 kill 未知 PID。关闭时只处理本次保存的进程句柄及其子进程。
- [ ] 区分新建数据与保留数据重启：只清理本次创建的根；重启不得先删除待验证的 store、数据库或会话。测试端口被占用时原进程仍存活、重启后哨兵数据仍存在。
- [ ] 启动前在专用 Pi 目录写入空的合成配置和 `.migrated-from-global`，显式传 `SCREENPIPE_PI_AGENT_DIR`；复用 core 已有隔离接口，不修改 core 生产行为。Chat、摘要、auth/models 和会话目录均需落在测试根，不能从全局导入。
- [ ] gateway 账本需证明本次 recorder 正常工作且快照新鲜：以确认/序号或原子快照区分“请求为零”和“镜像没更新”。持续缺失、解析失败或 recorder 故障必须使测试失败；仅等待固定时长不构成证据。
- [ ] 运行旧 Cloud 的真实 IPC 拒绝及本地 custom 首消息测试，断言无残留 Pi 进程、被拒绝请求对应的 gateway 增量为零。已有 `test:e2e:local-ai-gateway:macos` 还包含 Pipe，不用它冒充只验证 Chat。
- [ ] 从真实 UI 分别覆盖退出账号、切换账号及 token 失效入口，跟踪 `standalone-chat.tsx`、`components/settings/account-section.tsx`、`components/app-entitlement-gate.tsx` 的实际调用。现有 helper 只证明清理 `chat`，不可据此宣称所有实际会话均已停机；先核对 session ID，再记录应停与应保留的会话行为。
- [ ] 保留数据重启后核对：未配置项、有效 BYOK、失效选择和旧 Cloud 仍保持预期。实际录制另外验证持续落盘、查询和恢复；`no-recording` fixture 不能证明录制不中断，不以测试名或构建通过替代持久化证据。

隔离回归通过后，使用官方入口构建；以下 Chat 命令只在 launcher 隔离合同完成后执行：

```sh
bun run build:tauri:e2e
SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording bun run test:e2e --spec e2e/specs/chat-local-ai-gateway.spec.ts --spec e2e/specs/chat-new-chat-first-message-ux.spec.ts
```

涉及窗口、录制或音频的真实检查先读 `docs/TESTING.md`；按当轮明确的合成测试源和系统授权执行。未具备环境时记录 blocked/not-run，不终止用户正在运行的实例。

## 切片 3：每日总结脱离产品账号

**文件：** `components/rewind/timeline/daily-summary.tsx` / `.test.tsx`、`lib/daily-summary-pi.ts` / `.test.ts`、`lib/daily-summary-prompt-evals.test.ts`；真实验收使用 `e2e/specs/timeline-daily-summary.spec.ts`。共享 `lib/utils/pick-pipe-preset.ts` 仅作为现状依据，不在此切片改变其他 Pipe 的行为。

现状：生成、重试和启用弹窗依赖产品 token/`enhancedAI`；启用摘要会调用 `setEnhancedAiSuggestions(true, userToken)`。缓存仍可在登出后阅读。`pickPipePreset` 会把部分模型改为 `auto`；`runDailySummaryWithPi` 直接拼接 `homeDir()/.screenpipe`。

**目标合同：** 显式点击生成只授权这次摘要；使用界面明确展示的 preset 和原始 model。建议复用切片 1 的共享选择解析，允许用户在现有选择器切换；失效/旧 Cloud/未配置项给修复入口，不换连接。不改动用户已有的后台建议开关。

- [ ] 先补组件回归：无产品 token、`enhancedAI=false`、有效用户 Provider 时能生成；生成和重试均不写 `enhancedAI`、不调用 `setEnhancedAiSuggestions`，已有 true/false 偏好保持。
- [ ] 摘要不再调用会改模型名的 `pickPipePreset`；保持用户模型原值，不引入另一种 `auto` 映射。使用本地 mock 断言 endpoint/model 与选择一致；共享 Pipe helper 及其原测试保持原行为。
- [ ] 摘要当前 runtime 需要 model；无模型的 ACP 配置不能因取消登录门禁而被当作可执行模型。此切片提示选择可支持的连接，ACP 摘要支持另立合同，不改为任意 fallback。
- [ ] 将摘要工作目录改为现有 `commands.getActiveDataDir()` 返回路径下的摘要子目录，保留原子目录名；命令失败就报错，不回落真实 home。测试数据目录下不得复制生产摘要/会话；此修正完成前摘要真实 E2E 记 not-run。
- [ ] 保留显式触发、缓存可读、取消、日期切换、单次 transient retry、错误后输入/状态恢复；取消和重试也不能改变连接或开启后台建议。
- [ ] 更新提示与本地中文目录，运行既有摘要 eval、目录隔离及共享 helper 回归：

```sh
bun run test:daily-summary-prompt-evals
bun run test:vitest --run lib/utils/pick-pipe-preset.test.ts
bun run typecheck
SCREENPIPE_I18N_MODE=cached bun run i18n:prepare
```

摘要 E2E 依赖切片 2 的隔离及本切片的工作目录修正；用本地模型、合成时间线与真实界面生成验证，不使用真实供应商或用户录制数据。

## Stage 2：先定 schema，再迁移

[旧 schema 评审稿](2026-11-17-local-ai-connections-schema-review.md) 仍含“Cloud 保留托管语义”“组织托管保留”及本地不可达的旧假设，与当前方向冲突。这些不是可继续实施的结论；旧稿只保留为历史，下一轮决议明确替代条款。

以下是建议，尚未获用户逐项确认：

| 待定事项 | 建议 | 定稿前需证明 |
|---|---|---|
| connectionId 派生或 UUID | 首轮倾向迁移时使用稳定 `conn:<preset.id>`，创建后独立保存、不随显示名称变化 | preset ID 的稳定性、旧重复 ID、重入及新建/复制流程；若无法保证唯一性，再选 UUID 并持久保存映射 |
| apiKey 存储 | 内联连接 JSON，继续由同一 store 的 `encryptStore` 保护 | 前端/Rust 序列化、旧字段兼容、原子保存、关闭加密时的既有语义；不新增 SecretStore 层 |
| Gemini / ChatGPT OAuth 的 v1 范围 | Gemini 保留 endpoint 字面值；ChatGPT OAuth 先保持已有认证路径 | 两端读取兼容、引用与认证不混用；ACP 继续独立，Ollama 允许无 key |

共同建议：模型目录嵌套在连接中只存一份；preset 保留 ID、prompt、default 和限制，引用连接与模型；首轮不自动合并连接。旧 Cloud 保留为不可执行、可修复记录，不转换成可用连接，不删凭据。

- [ ] 对 `use-settings.tsx`、`src-tauri/src/store.rs`、`lib/utils/tauri.ts`、两处编辑器和所有 `AIPreset` 读写方建立当轮清单，固定字段、默认值、兼容优先级及写入失败恢复合同。
- [ ] 定义 migration 的旧数据、部分迁移、重入、用户已编辑新数据、损坏 store 与 last-good 恢复矩阵；不以独立 marker 掩盖部分成功，不放宽非空 preset 健康保护。
- [ ] route 必须按 connection identity 唯一，两个同模型 custom 连接互不覆盖。不能仅靠可能碰撞的 sanitize；规定编码及碰撞测试，断言并发运行时 endpoint/key 不串线。
- [ ] schema 决议与读写评审完成后，分两批实施：存储/引用兼容及恢复；运行时唯一 route 和多连接使用。每批分别验收，不能仅以生成 JSON 无 Cloud 宣称磁盘历史 models/auth 已清理。

## 后续独立云链的批次建议

这些是后续规格范围，不是本次编码或删码授权。

| 建议顺序 | 当前入口 | 改造目标与验收重点 |
|---|---|---|
| A | `lib/workflows/model-provider.ts`、`lib/workflows/assistant.ts`、`src-tauri/src/workflows_runtime.rs` | 去除 intelligent/default 的硬编码 Cloud，保留 Workflow；用户选定连接失败可修复，既有工作流可恢复 |
| B | `src-tauri/src/suggestions.rs` | 建议使用明确授权的用户连接；尊重开关和后台预算，不因生成失败停止录制 |
| C | Pi/ACP web-search、本地代理、`src-tauri/src/workflow_video_cli.rs`、`SCREENPIPE_API_KEY` 注入 | 分清模型与检索/视频服务，分别提供可配置后端或清晰不可用状态，不偷偷借用产品凭据 |
| D | 仓库 `crates/screenpipe-core/src/agents/pi.rs`、CLI/Pipes | 独立默认值、配置与执行链接入连接合同；覆盖无桌面启动、调度、重启及并发 |
| 单独清单 | STT/TTS、同步、账号和其他服务 | 按协议、功能和数据流单列，不假定 LLM 连接 schema 能替代所有云服务；保留已确认功能 |

共享 models/auth 的历史 Cloud 条目清理另设明确范围，先核对桌面、CLI、Pipe 的所有权与并发使用；不在 UI 修复中顺手删除。最终去云验收按“功能入口 → 实际执行器 → 网络目的地 → 本地/用户后端 → 故障与恢复”逐项完成。

## 交付与证据

- 本轮修复提交及实际验证见[验收记录](2026-11-18-provider-stage1-review-results.md)：70 项前端、35 项原生、21 项本地化及两组类型检查通过。这些数字只属于已提交修复。
- 此计划未执行上述后续测试；真实 E2E、真实账户事件、录制持久化/重启、完整浏览器截图和 Windows 原生仍未完成。
- 每个后续切片的 `acceptance.md` 记录实际 SHA、命令、环境、退出结果与 passed/failed/blocked/not-run；仅保存 `/tmp` 日志不足以交接。按变化范围运行本地 eval，文档规划本身无需重复原生构建。
- `docs/superpowers/` 不在现有顶层文档新鲜度脚本的递归扫描范围内；手动核对本文件的基线、路径和状态，不宣称由该脚本证明一致。
