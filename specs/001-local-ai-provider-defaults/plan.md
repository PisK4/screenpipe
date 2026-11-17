# Implementation Plan: 本地 AI 默认配置与托管回退解除

**Branch**: `fix/local-edition-pipes-e2e` | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)
**Input**: `specs/001-local-ai-provider-defaults/spec.md`
**代码基线**: 规格创建基线 `3adbad2b958e74407e0b5bd8ec4604877180246d`。规划时当前 HEAD 为 `9a2077b316bc883601b79822ec695e7cbebad354`；该范围间 Git 差异只有 `AGENTS.md`、`README.md`，应用源码未变。工作区含未跟踪的 SDD 流程资产与本规格文件；它们不是该基线的一部分，不覆盖或清理。

## Summary

在现有 preset、设置恢复、Pi、Chat 与每日总结链上实现个人模式默认未配置、无隐式托管派发及用户自选 Provider 的可修复执行。个人/managed 继续复用现有运行时事实源；原生派发做最终校验，前端负责不误播种、清晰修复和同意呈现。通过无损 `Option<String>` provider 字段、内部调用 scope、已有 Pi adapter 和测试 harness 完成，不增加连接 schema、daemon、网络沙箱或公共 HTTP/MCP/CLI 合同。

## Technical Context

- **模块与路径**：桌面 app `apps/screenpipe-app-tauri/`；原生 crate `src-tauri/src/{store,pi,chat_control,activity_history}.rs`；React/TS 设置、Chat、每日总结与 E2E；共享 core Pi 配置目录只使用，不修改。
- **语言与依赖**：Rust、TypeScript/React；packageManager 声明 Bun `1.3.10`，规划校验所用本机 Bun 为 `1.4.4`；依赖声明为 Next `15.5.21`、React `^18.3.1`、TypeScript `^5.9.3`、Vitest `^1.6.1`、Tauri API `~2.11.0` / CLI `2.11.2`、Pi adapter `0.84.1`。验收记录实际工具版本；本轮不升级依赖、不改 `node_modules`。
- **接口与调用方**：`AIPreset.provider` 从 Rust enum 调整为保留原值的 `Option<String>`，缺失时仍缺失；wire 不新增 key 或 schema。需要官方生成 `lib/utils/tauri.ts`。内部 `PiStartScope` 传入 `pi_start_inner` / launch fingerprint，不进入 IPC config。`pi_set_model` 注入 AppHandle 以读取同一模式事实。调用方逐项列于 [派发合同](contracts/desktop-provider-dispatch.md)。
- **数据与部署**：沿用 `store.bin`、last-good/previous snapshot、现有加密与单写设置入口；不迁移密钥。个人/组织按当前 Tauri runtime mode 区分。测试须隔离 data dir、Pi 配置、项目目录、应用二进制及端口。
- **验证工具**：Vitest + browser mocks；Tauri Rust 仅 `bun run test:tauri` 官方 build queue；绑定使用 `bindings:generate`、`bindings:check`、`typecheck`；Pi E2E 复用本地 `PiConversationHarness`；真实录制须单独满足 macOS TCC/设备条件。
- **性能与资源约束**：本切片不改采集/编码、音频回调、SQLite writer，也不引入第二 writer。分析错误不得暂停录制。采集故障矩阵的持久写入与恢复是验收要求；桌面本地启动不以 provider 检查阻塞录制。

## Constitution Check

规划前及设计完成后复核 `.specify/memory/constitution.md` 与 `AGENTS.md`：

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 单一规格、完整基线与 HEAD 漂移如本文件头；只做 Phase 1 设计，不生成 tasks、不实施或发布 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 preset/store、Pi、模式判定、连接错误 Module；不增加 schema。未知 provider 原样 typed round-trip；恢复细节见下节 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不动录制写入链；SC-005 要求隔离实例 durable record/query；不收集真实凭据或默认上传 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | quickstart 给出 Vitest、native queue、binding、Pi E2E 与真实设备证据分层；队列失败记 blocked |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | FR/SC 映射见 Validation Plan；`acceptance.md` 留给实施阶段，当前没有运行通过声明 |

## Project Structure

### Documentation (this feature)

```text
specs/001-local-ai-provider-defaults/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── desktop-provider-dispatch.md
│   ├── preset-settings-and-selection.md
│   └── analysis-errors.md
├── fixtures/
│   └── local-ai-provider-cases.json  # 实施测试 fixture，按需由 tasks 创建
├── checklists/requirements.md
├── tasks.md        # /speckit-tasks 后生成
└── acceptance.md   # 实施验收前不创建
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | 修改 | `AIPreset.provider` wire 字段改为 `Option<String>`，现有 `AIProviderType` 留作内部解析/构造辅助；缺失保持 None、unknown 原样序列化；默认/新装/缺项回填按已解析模式选 local-ai 或既有 managed seed；移除 unknown→custom 写回，保留 orphan ACP 和其他 sanitize migration。内联测试覆盖 typed round-trip、无关设置保存、last-good 健康与恢复 |
| `apps/screenpipe-app-tauri/lib/utils/tauri.ts` | 官方生成 | 反映 provider wire 类型变化；只通过 generator 写出 |
| `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` | 修改 | 内部 scope、个人 Provider 验证、模式与目录准备顺序、共享 Pi 文件合并、产品 key 环境隔离、已有 session/prompt/queue/steer 校验、`pi_set_model` AppHandle；fingerprint 和 inline tests |
| `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs` | 修改 | `AIPreset.provider` 转为字符串后的 ACP/Provider 解析与构造适配；保留 Activity 选择/token 行为；background Pi 调用显式传 LegacyBackground |
| `apps/screenpipe-app-tauri/src-tauri/src/chat_control.rs` | 修改 | Provider 字符串解析、Chat 有/无历史 preset 引用语义、interactive vs scheduled Pipe scope、已有 session route check 与脱敏错误；inline tests |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/commands.rs` | 修改 | `capture_pi_start_error` 明确传 `LegacyBackground`，保持已有负路径诊断语义 |
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | 修改 | 个人默认、首次加载/normalize、登录/legacy migrations、reset、跨窗口与持久化均按已解析模式；保留 unknown/missing provider wire 值 |
| `apps/screenpipe-app-tauri/lib/hooks/use-pi-models.ts` | 修改 | 个人/未解析不请求 Cloud catalog；abort 过时请求、清掉当前不可用 catalog |
| `apps/screenpipe-app-tauri/lib/utils/validation.ts`、`ai-preset-connection.ts` | 修改 | 区分保存与执行；仅 local-ai 未配置例外；按 Provider 校验；不给无效/托管目标做连接请求 |
| `apps/screenpipe-app-tauri/components/settings/ai-presets.tsx`、`components/rewind/ai-presets-selector.tsx`、`components/settings/ai-provider-choices.tsx` | 修改 | 两个编辑入口一致；个人隐藏新增 Cloud 但保留遗留项可修复；ACP 不可用不自动切 Cloud；safe diagnostics 和 accessibility/i18n |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-session-lifecycle.ts` | 修改 | 区分无历史选择与 stale ID，不自动落到默认/首项；保留序列化切换和 ACP 行为 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx`、`lib/daily-summary-pi.ts` | 修改 | 个人唯一明确默认；独立 Pipe picker；按次同意覆盖确认、失败重试、取消再触发；不开启 shared suggestions；项目目录来自现有 `getScreenpipeBaseDir` |
| `apps/screenpipe-app-tauri/lib/chat/provider-errors.ts` | 修改 | 为个人配置、认证、超时、服务不可用提供安全固定呈现；未知错误不回显 raw |
| `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` / `src-tauri/src/specta_bindings.rs` | 不改 | 沿用当前队列与生成机制；若实际生成检查暴露脚本缺陷，另行评估，不预先扩大范围 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-collection-normalization.test.ts`、`lib/hooks/__tests__/use-pi-models.test.tsx`、`lib/utils/validation.test.ts`、`lib/utils/ai-preset-connection.test.ts` | 修改 | 默认/保存例外/未请求目录和字段校验回归 |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/provider-errors.test.ts`、`components/settings/ai-presets.test.tsx`（新建）、`components/rewind/ai-presets-selector.test.tsx` | 修改/新建 | 错误脱敏、设置页与 AIProviderConfig 编辑和模式状态；不构建新的 UI harness |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx`、`lib/daily-summary-pi.test.ts`、`components/rewind/timeline/daily-summary.test.tsx` | 修改 | stale selection、每日总结 Provider、同意/retry 副作用 |
| `apps/screenpipe-app-tauri/lib/enterprise-ai-preset-policy.test.ts`、`lib/utils/pick-pipe-preset.test.ts` | 修改或作为回归运行 | 证明 managed policy 与 Pipe auto 兼容未变 |
| `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts`、`e2e/helpers/pi-conversation-harness.ts` | 修改 | 增加显式 preserve-data 重启路径与端口占用 fail-closed；默认 launcher 兼容现有测试；屏蔽 Pi global config seed |
| `apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts`、`daily-summary-local-provider.spec.ts` | 新建 | 本地 fixture 的零托管请求、Chat/总结四格、同意重试、重启；只用专用 data dir/端口/mock server |
| `specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` | 新建测试 fixture | 前后端共同覆盖 missing/unknown/Cloud/未配置/有效配置；仅合成数据，不是产品数据 schema |
| `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`、`lib/i18n/generated.json` | 修改/生成 | 新文案进入现有本地化链；generated 只用 cached 脚本产生 |

## Implementation & Dependencies

按下列交付单元依序实现；同一文件、设置状态源或 native 命令合同不拆成并行写入。独立测试准备可以并行，但写入代码的任务以 `/speckit-tasks` 中具体依赖为准。

**集成安排（用户补充）**：完成本轮 SDD 文档后再考虑合入 `Master-2`；`AGENTS.md` 以另一个专门修改它的分支为准，本切片不另行改写。规划收尾时观察到集成 HEAD `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`，相对本工作分支已有其他 capture/install/i18n 和 fork-audit 变更；它们未被合入本 worktree。未来集成前重新核对最新 HEAD 与相关 diff，按现有协作规则更新分支、本地校验并使用 `--no-ff`；不把本设计合并当成功能实施或验收完成。

1. **无损设置与新装状态**：先在 `store.rs` 将 `AIPreset.provider` wire 字段改为 `Option<String>`，旧 `AIProviderType` 降为内部解析/构造 enum；known/unknown string 同 wire，缺失 None/省略；根据编译错误迁移原生 ACP/provider 匹配和测试构造。`sanitize_legacy_fields` 先保留 `repair_orphaned_acp_preset`，随后不再改写未知值；其他 restart-notification / alias / ignored-window migration 继续持久化。`init_store` 仅在已读设置且模式解析成功后、保存/暴露前选择个人新装/缺列表种子；保留 `SettingsStore::default()` 既有无模式构造供非目标调用。原始 `settings.aiPresets` 数组仍满足健康快照判定；unsupported/missing 不使整份配置损坏。运行 store typed round-trip、保存其他设置、编辑其他 preset、last-good 和组织空 preset 回归。
2. **Pi 派发检查与调用方**：在 `pi.rs` 引入 Rust 内部 `PiStartScope::{UserPreset, LegacyBackground}`，将 `pi_launch_fingerprint` 纳入 scope/模式策略。检查必须发生在 fast reuse、目录 fetch、config/auth 写入、extension 和 spawn 之前；同时检查运行 session 的公开 prompt/queue/steer/`pi_set_model`，不能只校验启动。固定映射：`pi_start`、`pi_start_and_prompt`、`pi_update_config`、`pi_set_model`、interactive `chat_control` 为 UserPreset；`activity_history::run_background_pi_with_config`、scheduled Pipe 和 `e2e/commands.rs:879` 为 LegacyBackground。ACP、managed 和 standalone caller 遵守原契约。个人只准备用户 Provider、不请求 hosted models、不写/删共享 Screenpipe auth、不继承产品 API key，不安装 Cloud search extension；其他 Provider 配置合并保留。Rust 和所有调用点作为一个接口变更组，不并行拆开。
3. **绑定与前端配置/Chat**：Rust `Option<String>` 与 `pi_set_model(AppHandle)` 可能影响生成类型/参数集合。先完成原生签名后严格运行 `bun run bindings:generate` → `bun run bindings:check` → `bun run typecheck`，`lib/utils/tauri.ts` 和 Rust 一起纳入；不得手改生成物。随后按同一模式真值收敛默认、normalize、login/reset/listen、Cloud picker、usePiModels、两处编辑器、保存/执行校验与 Chat stale ID。使用现有 Vitest 文件与新增 settings 编辑测试。
4. **每日总结、错误与同意**：个人路径使用唯一明确 default，不调用 Pipe picker、不自动模型替换、不要求 Screenpipe token；管理模式保持原行为。所有每日总结 trigger/consent/failed retry/runtime retry/cancel/retry 路径都不写 `enhancedAI`、不调 `setEnhancedAiSuggestions`。`daily-summary-pi.ts` 使用现有 `getScreenpipeBaseDir`，错误时 fail closed，不回退真实 home。个人路径日志/UI/events 都用安全错误分类。
5. **隔离端到端与验收证据**：为专用 E2E lane 增加端口 busy fail-closed 和保留测试数据的 restart 流程；默认 launcher 旧清理行为不变，避免破坏既有 suite。清理 scope 只覆盖新建隔离 root。Pi config 在隔离目录预置 migration marker，禁止从全局 `~/.pi/agent` seed。复用 Pi harness 验证请求/模型/目录次数，另有正常/异常重启。SC-005 需要能实际 capture 并读回 durable record 的隔离设备证据；`no-recording` seed、browser mock 和 Pi fixture 都不能替代。
6. **回归与范围收敛**：逐项跑 `quickstart.md` 的本地 Vitest、官方 native、bindings、E2E 与受影响真实平台验证；保留 hosted Worker 兼容 lane 的原用途。完成后写 `acceptance.md`，区分 passed/failed/blocked/not-run，附浏览器前后视觉证据；独立 Activity/Workflow/Pipe/CLI/企业链未改变或未测部分逐条列明，不宣称完整脱离 Cloud。

## Migration & Recovery

不新增持久 schema version、不迁移用户凭据、不清空 preset、不改写已执行 migration。`Option<String>` 的 JSON wire 保留已有 provider 字符串，缺失仍为缺失；已知枚举值、旧 alias、unknown、Cloud、其他字段与现有健康快照规则均需往返验证。原子保存、加密、last-good 与 previous snapshot 维持原顺序；读/解密/保存失败不以默认设置覆盖主文件。修复某一个 preset 时比较完整数组与非目标设置，保证其余项和 key 未被覆盖；测试只断言 key 相同，不输出凭据。

**旧版本兼容限制**：较新的写入仍是现有 JSON 结构，但旧版读到 unknown 时可能按旧 `sanitize_legacy_fields` 改成 custom 并持久化；更重要的是旧版派发会把个人空 custom 或缺失配置回退到 Screenpipe Cloud。旧版再次打开新设置后可能改变 unknown 表示或重新激活托管派发，本轮无法仅靠向前兼容 JSON 阻止。升级前需有用户可恢复的设置备份/last-good；代码回退时先停止使用 AI 分析入口，再确认目标版本是否会执行 Cloud，不能把回滚等同于恢复旧派发安全。不得删除 last-good、改写 migration 或通过清空目录回退。任何设置损坏沿用既有恢复；恢复出的旧 Cloud 仍显示待修复，不能执行个人分析。

E2E 重启使用独立临时 data dir 并显式保留，端口忙就 blocked/停止；不杀未知进程，不触及生产目录或生产录制。`getScreenpipeBaseDir` 失败时每日总结不使用 `$HOME/.screenpipe` 兜底。

## Validation Plan

精确命令、fixture 与证据操作见 [quickstart.md](quickstart.md)。所有命令均是实施后待运行项；此计划不记录测试通过。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001、FR-008、SC-001；US1 | [quickstart Q1/Q2/Q3](quickstart.md)：normalization、官方 native `local_ai_`/store filters、首启保存与正常/异常重启 | 合成 settings；独立 E2E data/Pi/project dirs 和空闲端口，保留数据重启 | 个人新装为 `local-ai`；配置跨重启；托管默认/隐式替换为 0；异常恢复保持健康快照 | `acceptance.md` A-001；原生测试日志、配置差异与 E2E 报告 |
| FR-002、FR-003、FR-004、SC-002；US2 | [quickstart Q1/Q2/Q3](quickstart.md)：精确 Vitest 文件组、native `local_ai_`、两个指定 E2E specs 的请求 ledger | 未配置、旧 Cloud/旧 token、unknown/missing Provider、坏 URL、stale ID；托管 server 仅计数拒绝 | 本轮 hosted catalog/inference 请求均为 0；错误可修复；preset 原值保留 | `acceptance.md` A-002；请求 ledger 与脱敏 UI 截图 |
| FR-005、FR-007、SC-003；US3 | `bun run test:daily-summary-prompt-evals`（触及该链时）+ Pi harness Chat × summary × local/BYOK-compatible matrix | 无 key local server、合成 BYOK endpoint、无真实收费 key | 四格均成功且目标/model 匹配选择，hosted 请求为 0；发现/连接成功不伪装为分析成功 | `acceptance.md` A-003；合成请求摘要/结果截图 |
| FR-006、FR-008、SC-004；US2 | store round-trip/recovery native tests + 多 preset 修复/重启 E2E | unknown/missing/Cloud/有效 ACP，两个以上 presets 与无关设置 | 编辑一项不改变其他 ID/prompt/key/limits；last-good 仍有效；unknown/missing 可 round-trip | `acceptance.md` A-004；脱敏前后字段比较 |
| FR-009、SC-005；US3 | [quickstart Q4](quickstart.md)：显式 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` 故障录制 lane 与 durable query | 录制授权的独立实例；不使用 `no-recording`；旧历史和新记录均合成 | 分析故障期间持续 capture、durable commit 后可查、修复可重试；错误不含敏感 marker | `acceptance.md` A-005；隔离 SQLite 查询结果、错误截图与环境记录 |
| FR-010、SC-006 | [quickstart Q2/Q5](quickstart.md)：组织/ACP native filters、前端 policy/Pipe picker 与 CLI `provider_combos` | 已有 ACP fixture、组织模式 fixture；CLI 只在独立环境运行 | 既有合同继续；独立后台 Cloud 缺口逐项陈列而不扩大结论 | `acceptance.md` A-006；测试结果及 not-run/blocked 清单 |
| Tauri binding、命令签名 | `bun run bindings:generate` → `bun run bindings:check` → `bun run typecheck` | machine-wide native queue 可用 | generator 输出与 Rust 同步；生成文件无手工改动；前端类型检查通过 | `acceptance.md` A-BIND；命令输出 |
| 视觉证据与 i18n | `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`；browser mock 打开设置、Chat、每日总结 | fictional provider/settings fixture，不启动 Tauri、不发网络 | 中文/英文文案有翻译资源；紧凑/窄屏无溢出；附改前后截图或 ASCII | `acceptance.md` A-UI；脱敏截图及命令结果 |

原生队列/cache 不可用时记 `blocked`，不裸跑 Cargo。真实录制若设备/TCC 条件不满足亦记 `blocked`；mock 不替代 SC-005。任何费用型远程 BYOK 必须先取得独立授权。

## 规划检查结果（2026-11-18）

以下只验证流程与设计文档，不是产品验收；`acceptance.md` 仍留给实施阶段。

- 直接检查本规格 9 份 Markdown：占位符、相对链接、代码围栏、Bash 语法、完整基线、feature pointer、FR-001–FR-010 / SC-001–SC-006 映射、测试路径与 package scripts 均通过。新测试、fixture 和 E2E 开关均已标为实施阶段创建，不把缺少实现当作已有测试。
- `bun test scripts/spec-kit.test.ts`：exit 0，3 passed、0 failed、32 次断言；只在临时目录跑脚本链，不生成本规格的 tasks。
- `git diff --check`：exit 0；由于设计文件仍未跟踪，另作上述直接文本检查，不能只凭这个命令断言所有新文件正确。
- `bun scripts/check-doc-freshness.ts --check`：exit 1。`docs/STARRED_SESSIONS.md` 与 `docs/pii-release-gate.md` 引用的基线对象不可用，被列为 2 项 undeclared；另有既有 stale/drifting 提示。`docs/sdd.md` 被识别为 process；本轮不修改其他旧规格以绕过检查。
- `.specify/extensions.yml` 不存在，无 after_plan hook 可执行。`AGENTS.md` 无本轮差异；以用户指定的其他分支版本为准。
- 没有运行应用编译、Vitest 产品测试、native tests、绑定生成、模型请求、真实录制或重启；没有生成 `tasks.md` / `acceptance.md`，没有提交、推送或合并。

## Complexity Tracking

- `PiStartScope` 和 running-session route identity 是必要的内部区分：同一 Pi runtime 被公开交互 Chat 与 Activity/Workflow/Pipe 后台共享；若不记录且在队列入口校验，scope 只能挡住新 spawn，挡不住复用已有后台会话。
- `AIPreset.provider: Option<String>` 取代原持久化 enum 字段，是为完整保留未知/缺失 JSON 且避免 sanitize 后损失；wire 不增 schema，但生成 TypeScript provider 类型会变宽，Provider enum 留作内部解析。相比 raw JSON sidecar，不需要维护第二份覆盖状态；已知 Provider 的选择与执行仍须检查。
- E2E 专用 preserve-data/端口预检路径是验收所需：当前 `startApp()` 会 kill 固定端口进程并清理 data dir，无法证明重启持久性且有影响并行/生产实例的风险。默认既有 launcher 行为不变，新路径必须 fail closed。
