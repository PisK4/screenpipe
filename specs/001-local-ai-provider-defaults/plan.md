# Implementation Plan: 本地 AI 默认配置与托管回退解除

**原规划分支**: `fix/local-edition-pipes-e2e` | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)
**本次文档分支**: `fix/local-ai-spec-analysis`；来源与 Provider 前置交付见“与 Provider 工作线程衔接”。
**Input**: `specs/001-local-ai-provider-defaults/spec.md`
**代码基线**: 规格创建基线 `3adbad2b958e74407e0b5bd8ec4604877180246d`。原规划时 HEAD 为 `9a2077b316bc883601b79822ec695e7cbebad354`；该范围间 Git 差异只有 `AGENTS.md`、`README.md`，应用源码未变。当时工作区含未跟踪的 SDD 流程资产与本规格文件；它们不是该基线的一部分，不覆盖或清理。该段为原规划来源，不描述当前集成或 Provider 交付状态。

## Summary

在桌面所有构建的 preset、设置恢复与 Pi 链上实现默认未配置、无托管派发及用户自选 Provider 的可修复执行。交互 Chat、每日总结和共用 Pi 的 Activity、首启总结、Workflow、定时 Pipe 投递采用同一 Provider 准入；组织策略仍由现有运行时事实源负责，不提供 Cloud 豁免。原生做最终校验，前端负责不误播种、清晰修复和同意呈现。采用决定 A 已接受的 `aiConnections` / `connectionId` 与既有迁移，通过无损 `Option<String>` provider 字段、内部调用 scope、已有 Pi adapter 和测试 harness 补差；不另建连接 schema/迁移、daemon、网络沙箱或公共 HTTP/MCP/CLI 合同。独立 core PiExecutor、CLI 与 ACP 的执行合同保持。

## Technical Context

- **模块与路径**：桌面 app `apps/screenpipe-app-tauri/`；原生 crate `src-tauri/src/{store,pi,chat_control,activity_history}.rs` 及后台调用方；React/TS 设置、Chat、每日总结与 E2E。沿用共享 Pi 目录和合并写入，修改桌面 `pi.rs` 的配置 helper，不修改 core PiExecutor 实现；同一桌面 helper 的 raw Pi 与 pi-acp 调用须保留不同 backend 合同。
- **语言与依赖**：Rust、TypeScript/React；packageManager 声明 Bun `1.3.10`，规划校验所用本机 Bun 为 `1.4.4`；依赖声明为 Next `15.5.21`、React `^18.3.1`、TypeScript `^5.9.3`、Vitest `^1.6.1`、Tauri API `~2.11.0` / CLI `2.11.2`、Pi adapter `0.84.1`。验收记录实际工具版本；本轮不升级依赖、不改 `node_modules`。
- **接口与调用方**：保留已合入的 `Settings.aiConnections`、`AIPreset.connectionId` 和 `PiProviderConfig.connectionId/protocol`；`AIPreset.provider` 从 Rust enum 调整为保留原值的 `Option<String>`，缺失时仍缺失，不丢连接图。需要官方生成 `lib/utils/tauri.ts`。内部 `PiStartScope` 传入 `pi_start_inner` / launch fingerprint，不进入 IPC config。`pi_set_model` 注入 AppHandle 以读取设置并执行同一桌面准入检查，不据模式放行 Cloud。调用方逐项列于 [派发合同](contracts/desktop-provider-dispatch.md)。
- **数据与部署**：沿用 `store.bin`、last-good/previous snapshot、现有加密与单写设置入口；复用已有连接迁移，连接/绑定/key 位置同批保存，冲突、失败和重跑不得丢凭据或覆盖已有连接。桌面默认与 raw Pi 准入不按 local-edition/managed 分流；组织策略继续区分其设置来源与企业权限。测试须隔离 data dir、Pi 配置、项目目录、应用二进制及端口，并分别记录构建标记与原生运行时模式。
- **验证工具**：Vitest + browser mocks；Tauri Rust 仅 `bun run test:tauri` 官方 build queue；绑定使用 `bindings:generate`、`bindings:check`、`typecheck`；Pi E2E 复用本地 `PiConversationHarness`；真实录制须单独满足 macOS TCC/设备条件。
- **性能与资源约束**：本切片不改采集/编码、音频回调、SQLite writer，也不引入第二 writer。分析错误不得暂停录制。采集故障矩阵的持久写入与恢复是验收要求；桌面本地启动不以 provider 检查阻塞录制。

## Constitution Check

规划前及设计完成后复核 `.specify/memory/constitution.md` 与 `AGENTS.md`：

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 原始研究基线与本次文档位置分别记录；当前按用户授权修订设计、生成 tasks 并分析，不实施应用代码或发布 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用已合入 preset/connection/store、迁移、Pi 与连接错误 Module；不另建 schema/迁移。未知 provider 原样 typed round-trip；恢复细节见下节 |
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
├── review-stage1.md
├── contracts/
│   ├── desktop-provider-dispatch.md
│   ├── preset-settings-and-selection.md
│   └── analysis-errors.md
├── fixtures/
│   ├── local-ai-provider-cases.json  # version 2：操作与迁移预期
│   ├── validate-local-ai-provider-cases.mjs
│   └── validate-local-ai-provider-cases.test.mjs
├── checklists/requirements.md
├── tasks.md        # T001–T003 已完成；T011 部分具备，其余待实施/验收
└── acceptance.md   # 实施证据骨架（T001 已创建；结果按任务填写）
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | 修改 | `AIPreset.provider` wire 字段改为 `Option<String>`，现有 `AIProviderType` 留作内部解析/构造辅助；缺失保持 None、unknown 原样序列化；默认/新装/缺项回填统一构造 local-ai，不查询运行时模式；移除 unknown→custom 写回，保留 orphan ACP 和其他 sanitize migration。内联测试覆盖 typed round-trip、无关设置保存、last-good 健康与恢复 |
| `apps/screenpipe-app-tauri/lib/utils/tauri.ts` | 官方生成 | 反映 provider wire 类型变化；只通过 generator 写出 |
| `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` | 修改 | 内部 scope、所有桌面 raw Pi Provider 准入、检查与目录准备顺序、共享 Pi 文件合并、产品 key 环境隔离、已有 session/prompt/queue/steer 校验、`pi_set_model` AppHandle、空参停机；Provider 失败的 stdout/stderr、日志和事件在原生出口脱敏；fingerprint 和 inline tests |
| `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs` | 修改 | `AIPreset.provider` 转为字符串后的 ACP/Provider 解析与构造适配；保留 Activity 选择及独立门禁，禁止 missing/unknown 适配为可执行 Cloud/custom；background Pi 调用显式传 LegacyBackground，安全传递配置错误 |
| `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs`、`workflows_runtime.rs` | 核对调用与补回归；按错误传播需要修改 | 共用后台入口的 Cloud/未配置拒绝、有效自选 Provider 路由和现有错误/重试行为；不重写选择规则或新增后台产品体验 |
| `apps/screenpipe-app-tauri/src-tauri/src/chat_control.rs` | 修改 | Provider 字符串解析、Chat 有/无历史 preset 引用语义、interactive vs scheduled Pipe scope、已有 session route check 与脱敏错误；inline tests |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/commands.rs` | 修改 | `capture_pi_start_error` 明确传 `LegacyBackground`，保持已有 ACP/进程清理负路径诊断用途；不增加 Cloud 测试豁免 |
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | 修改 | 所有构建的默认、首次加载/normalize、登录/legacy migrations、reset、跨窗口与持久化统一；不按订阅重播种；保留已存 ID/prompt/limits 与 unknown/missing provider wire 值 |
| `apps/screenpipe-app-tauri/lib/ai/migrate-ai-connections.ts`、`resolve-connection.ts` | 复用并按合同补差 | 无损 provider 类型适配、唯一既有迁移、碰撞/失败不丢 key、幂等；已绑定配置不回退旧字段，同一连接/启用模型生成执行快照 |
| `apps/screenpipe-app-tauri/lib/ai/resolve-connection.test.ts`、`lib/hooks/__tests__/ai-connections-migration.test.ts` | 补回归 | pre/post migration、二次运行、已绑定/ID 碰撞、同批保存失败/恢复、连接缺失与禁用模型、model/preset limits 优先级；不复制生产实现做 oracle |
| `apps/screenpipe-app-tauri/lib/hooks/use-pi-models.ts` | 修改 | 所有构建不请求 Cloud catalog，返回稳定空目录形态 |
| `apps/screenpipe-app-tauri/lib/utils/validation.ts`、`ai-preset-connection.ts` | 修改 | 区分保存与执行；仅 local-ai 未配置例外；按 Provider 校验；不给无效/托管目标做连接请求 |
| `apps/screenpipe-app-tauri/components/settings/ai-presets.tsx`、`ai-connections-panel.tsx`、`ai-provider-choices.tsx`、`components/rewind/ai-presets-selector.tsx` | 复用后补差 | 沿用已交付分区，preset 只改绑定/角色/模型，连接面板编辑 endpoint/key/目录并呈现共享引用；两个入口未配置/修复一致，所有构建无新增 Cloud/ACP 自动回退；safe diagnostics、accessibility/i18n |
| `apps/screenpipe-app-tauri/components/settings/__tests__/ai-connections-panel.test.tsx`、`ai-presets-connection-binding.test.tsx`、`ai-presets-legacy-cloud.test.tsx` | 复用并补回归 | 配置来源、显式连接编辑及引用影响、旧项保留和不写旧 key；不另建面板或状态源 |
| `apps/screenpipe-app-tauri/lib/active-ai-preset.ts`、`components/chat/standalone/hooks/use-pi-session-lifecycle.ts` | 接入 Provider 后核验、补差 | 复用共享 resolver；区分无历史选择与 stale ID，无历史时只采用唯一明确默认项；保留序列化切换和 ACP 行为，不新增选择状态源 |
| `apps/screenpipe-app-tauri/lib/ai-preset-deletion.test.ts` | 回归运行 | 主动删除后的依赖重分配保持既有合同，不把 stale ID 的禁止回退规则扩大为禁止用户主动删除 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx`、`lib/daily-summary-pi.ts` | 修改 | 桌面唯一明确默认；独立 Pipe picker；按次同意覆盖确认、失败重试、取消再触发；不开启 shared suggestions；工作目录复用 Provider 的 `getActiveDataDir()`，设置基目录保持独立 |
| `apps/screenpipe-app-tauri/lib/chat/provider-errors.ts` | 修改 | 为桌面配置、认证、超时、服务不可用提供安全固定呈现；未知错误不回显 raw |
| `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` / `src-tauri/src/specta_bindings.rs` | 不改 | 沿用当前队列与生成机制；若实际生成检查暴露脚本缺陷，另行评估，不预先扩大范围 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-collection-normalization.test.ts`、`lib/hooks/__tests__/use-pi-models.test.tsx`、`lib/utils/validation.test.ts`、`lib/utils/ai-preset-connection.test.ts` | 修改 | 默认/保存例外/未请求目录和字段校验回归 |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/provider-errors.test.ts`、`components/settings/ai-presets.test.tsx`（新建）、`components/rewind/ai-presets-selector.test.tsx` | 修改/新建 | 错误脱敏、设置页与 AIProviderConfig 编辑和模式状态；不构建新的 UI harness |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx`、`lib/daily-summary-pi.test.ts`、`components/rewind/timeline/daily-summary.test.tsx` | 修改 | stale selection、每日总结 Provider、同意/retry 副作用 |
| `apps/screenpipe-app-tauri/lib/enterprise-ai-preset-policy.test.ts`、`lib/utils/pick-pipe-preset.test.ts` | 修改或作为回归运行 | 证明 managed policy 与 Pipe auto 兼容未变 |
| `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts`、`e2e/helpers/pi-conversation-harness.ts` | 修改 | 增加显式 preserve-data 重启路径与端口占用 fail-closed；默认 launcher 兼容现有测试；屏蔽 Pi global config seed；默认成功会话改用显式 custom/BYOK fixture |
| `apps/screenpipe-app-tauri/e2e/specs/chat-local-ai-gateway.spec.ts`、`chat-new-chat-first-message-ux.spec.ts` 及 harness 的其他调用方 | 修改/回归 | 旧公共 Cloud 成功断言改为拒绝负路径；Chat 成功与首条消息 UX 使用本地自选 Provider，移除依赖 Cloud 成功的测试前提；T026 引入专用启用标志，显式验收不允许静默 skip |
| `apps/screenpipe-app-tauri/package.json` 的 `test:e2e:local-ai-gateway:macos` | 同步测试入口 | 旧命令仅保留独立 Pipe gateway；改写后的桌面 specs 使用 quickstart Q3，保留非目标 suite 的 opt-in 语义 |
| `apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts`、`daily-summary-local-provider.spec.ts` | 新建 | 本地 fixture 的零托管请求、Chat/总结四格、同意重试、重启；只用专用 data dir/端口/mock server |
| `specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json`、`validate-local-ai-provider-cases.mjs` | 合成 fixture 与自检 | version 2 明确 pre/post migration；保留稳定 case ID，新增连接错误及迁移保真预期；迁移与分析计数分离，自检不等于产品 migration/resolver 通过 |
| `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`、`lib/i18n/generated.json` | 修改/生成 | 新文案进入现有本地化链；generated 只用 cached 脚本产生 |

## Implementation & Dependencies

以下是 Provider 已提交交付接入后的补差顺序；已满足的行为复用，不重复实现。同一文件、设置状态源或 native 命令合同不拆成并行写入；完整任务依赖以 [tasks.md](tasks.md) 为准。先完成原生类型/接口组、绑定与最小 TS 类型适配，再分用户故事完善行为。US1 只执行 Q1-US1 子集，完整 Q1 在 US3 之后执行；capture lane 接线与真实设备验收分为不同任务。当前实际交付与 blocked 条件以 `acceptance.md` 的本轮核验为准。

**集成安排（原规划用户补充）**：完成 SDD 文档后再考虑合入 `Master-2`；`AGENTS.md` 以另一个专门修改它的分支为准，本切片不另行改写。原规划收尾时观察到集成 HEAD `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`，其中其他 capture/install/i18n 和 fork-audit 变更当时尚未进入来源 worktree。本次文档 worktree 从较新的 `ae436cf36` 建立，具体来源见下节；不沿用“尚未合入”的历史状态。未来集成前重新核对最新 HEAD 与相关 diff，按现有协作规则更新分支、本地校验并使用 `--no-ff`；不把本设计合并当成功能实施或验收完成。2026-11-18 用户在本轮文档收尾后授权提交并合入 `Master-2`；该授权仅覆盖本次文档切片，不包含 Provider 分支合并、应用任务实施、推送或发布。

**决定 A 的实施约束**：以下步骤始终保留既有连接图与唯一迁移。类型适配同步覆盖 migration/resolver 及其测试；绑定配置使用同一 connection/启用模型快照，失效不回退旧字段。完整有效绑定的旧 provider 缺失/null/未知只保留原值，不单独阻断；执行 provider 由连接协议派生。有效 ACP 先分流，显式旧 Cloud/hosted alias 仍拒绝；后文缺失/未知拒绝指未绑定旧项。T019 证明 key 同批转移、二次 no-op、碰撞和恢复不丢数据；T024 从连接快照生成总结并保留 model→preset→base limits。此约束替代原规划中所有 preset-only 连接来源假设。

1. **无损设置与新装状态**：先在 `store.rs` 将 `AIPreset.provider` wire 字段改为 `Option<String>`，旧 `AIProviderType` 降为内部解析/构造 enum；known/unknown string 同 wire，缺失 None/省略；同组完成 `activity_history.rs`、`chat_control.rs`、`pi.rs`、`e2e/commands.rs` 及扫描发现的全部原生消费点/测试构造的类型适配；这些编译前置不能留给后续用户故事。`sanitize_legacy_fields` 先保留 `repair_orphaned_acp_preset`，随后不再改写未知值；其他 restart-notification / alias / ignored-window migration 继续持久化。`SettingsStore::default()` 与 `init_store` 的新装/缺列表回填复用同一 `local-ai` 构造，不查询运行时模式；不能因读取失败而覆盖设置。已保存项不按登录或订阅状态重播种，保留 ID/prompt/limits。原始数组仍满足健康快照判定，组织策略 v2 的空集合例外保持；unsupported/missing 不使整份配置损坏。运行 typed round-trip、登录、保存其他设置、编辑其他 preset、last-good 和组织空 preset 回归。
2. **Pi 派发检查与调用方**：在 `pi.rs` 引入 Rust 内部 `PiStartScope::{UserPreset, LegacyBackground}`，将 `pi_launch_fingerprint` 纳入 scope/生效策略。两种 scope 共用 `validate_desktop_pi_provider`，都拒绝 Cloud、unknown/missing 与坏配置；组织模式没有豁免。检查先于 fast reuse、目录 fetch、config/auth 写入、extension 和 spawn；同时检查已有 session 的公开 prompt/queue/steer/`pi_set_model`。调用映射与运行期投递规则以派发合同为准。桌面 raw Pi 只准备用户 Provider、不请求 hosted models、不写/删共享 Screenpipe auth、不继承产品 API key、不安装 Cloud search extension；其他 Provider 配置合并保留。ACP、独立 CLI、core PiExecutor 的执行合同保持。`pi_update_config(None,None)` 单独停止 chat 并返回，不进入普通空配置启动。Activity/首启总结/Workflow 保留独立选择与重试规则，配置失败安全返回且不回退 Cloud；不承诺新装未配置时自动生成成功。Rust 与所有 native start/prompt 调用点作为一个接口变更组。
3. **绑定与前端配置/Chat**：Rust `Option<String>` 与 `pi_set_model(AppHandle)` 可能影响生成类型/参数集合。先完成原生签名后严格运行 `bun run bindings:generate` → `bun run bindings:check` → `bun run typecheck`，`lib/utils/tauri.ts` 和 Rust 一起纳入；不得手改生成物。随后按统一桌面规则收敛默认、normalize、login/reset/listen、Cloud picker、usePiModels、两处编辑器、保存/执行校验与 Chat stale ID。使用现有 Vitest 文件与新增 settings 编辑测试，覆盖普通/managed 状态，不用源码字符串断言代替表单行为。
4. **每日总结、错误与同意**：接入 Provider 已交付的每日总结后核对唯一明确 default，不调用 Pipe picker、不自动模型替换、不要求 Screenpipe token。所有 trigger/consent/failed retry/runtime retry/cancel/retry 路径都不写 `enhancedAI`、不调 `setEnhancedAiSuggestions`。工作目录沿用 Provider 方案的 `getActiveDataDir()` 加原有子目录，错误时 fail closed，不回退真实 home；`getScreenpipeBaseDir()` 仍只承担设置基目录等既有用途。这两个命令并非别名，接入时覆盖自定义录制目录和 E2E 隔离目录；不移动设置、既有摘要缓存或历史产物。桌面分析日志/UI/events 使用安全错误分类；共享后台入口的错误同样不暴露 raw body 或凭据。
5. **隔离端到端与验收证据**：为专用 E2E lane 增加端口 busy fail-closed 和保留测试数据的 restart 流程；默认 launcher 旧清理行为不变，避免破坏既有 suite。清理 scope 只覆盖新建隔离 root。Pi config 在隔离目录预置 migration marker，禁止从全局 `~/.pi/agent` seed。复用 Pi harness 验证请求/模型/目录次数，另有正常/异常重启。SC-005 需要能实际 capture 并读回 durable record 的隔离设备证据；`no-recording` seed、browser mock 和 Pi fixture 都不能替代。
6. **回归与范围收敛**：逐项跑 `quickstart.md` 的本地 Vitest、官方 native、bindings、E2E 与受影响真实平台验证；旧 hosted Worker 的公共 Cloud 成功用例改为拒绝负路径，Chat/总结/首条消息的成功矩阵使用 local/BYOK fixture，不增加测试派发豁免。完成后写 `acceptance.md`，区分 passed/failed/blocked/not-run，附浏览器前后视觉证据；单列后台拒绝、首启错误重试、普通/managed 构建结果，以及独立 CLI/core PiExecutor/ACP 的兼容证据和剩余托管依赖。

## 与 Provider 工作线程衔接（2026-11-18）

用户已确认按桌面 raw Pi 范围统一移除 Cloud，并明确 Provider 方案会持续推进直至完成、落地。001 的实施以该交付为前置输入，不再安排一条从旧基线重复删除 Cloud、重做默认值和修复入口的实施线。预期交付与实测通过分别记录；当时未接入的工作不得预勾完成。当前接入与待交付状态见 `acceptance.md`。

历史规划快照（2026-11-18，本段不描述当前交付状态）：当时文档 worktree 为 `fix/local-ai-spec-analysis`，从 `Master-2@ae436cf3635b295ff687e28e0595b09641a5f9da` 建立；接入 `fix/local-edition-pipes-e2e@7fba33e410c485832a846d5c37bd9a4234b1d9c1` 的未提交 001 修订快照。Provider 工作线程当时的观察点为 `worktree-provider-stage1-master2@d57236221846cb890e6c350de2ba7d3aa6fbf53d`，并有进行中的选择/修复 UI 改动。该 SHA 仅是当时观察，不是最终交付 SHA；当前 Provider 接入状态见 `acceptance.md` §3。本段保留历史形成过程，不作为本轮实施基线。文档准备阶段只写当前 worktree 的规格目录，不复制 Provider 未提交源码、不更新其他 worktree、不合并分支；本轮收尾的文档提交与合入授权见上方“集成安排”。

Provider 基础工作及其后续选择修复、隔离启动与每日总结切片在本规划形成时均作为在途依赖。该计划来源为 Provider worktree 中 `docs/superpowers/plans/2026-11-18-provider-stage1-next-steps.md`，当时只读取其内容；本段形成时的未提交 launcher 交付已于 2026-11-19 经用户授权接管修复并合入 `85855f3a3`，证据见 `acceptance.md` §9.3；该计划的 Stage 2 schema 建议和独立云链后续批次不因此获得本轮实施授权。

| 交付面 | Provider 工作线程 | 001 接入后的责任 |
|---|---|---|
| 桌面 Cloud registry/目录/默认项与修复入口 | 持续完成既定方案 | 核验全部构建及共享后台拒绝；保留已交付实现，仅补 FR/SC 差异 |
| Chat 失效选择与共享 resolver | 完成选择/修复切片 | 复用 resolver；核对 001 的唯一明确默认要求与主动删除重分配。若交付仍为 `default/first` 初始化，单列补差，不另建选择器或重做 UI |
| 隔离 launcher、Pi harness、真实 IPC/重启 | 完成隔离与验收切片 | 复用 preserve-data、端口/PID 与 migration-marker 保护；补本轮矩阵和真实持久录制证据 |
| 每日总结选择、同意与项目目录 | 完成既定每日总结切片 | 对照唯一默认、取消/retry、副作用和目录隔离合同补差；不重复实现整条链 |
| 无损 wire、原生运行期路由、错误脱敏与全范围验收 | 按最终交付核对覆盖 | 保留 001 明确要求；已满足的只复用证据并检查适用版本，缺口才进入实现 |

T001 先记录责任和范围，T002 在 Provider 交付已接入实施 checkout 后确认依赖满足。Provider 仍在改的文件不从本轮平行开工；等待项记 `blocked`，并保留具体交付条件。新文档和合成 fixture 可先准备。最终版本到位后更新差异表，避免把旧 `90f16c836` 评审中的“未实现”当成后续事实；[review-stage1.md](review-stage1.md) 继续保留为历史证据。

`tasks.md` 已按新范围生成，包含接收、核验、补差与验收；主 checkout 中旧个人范围的 43 项清单不是这份修订的执行依据，未在本次被改写。原始研究 SHA 不变，实际实施基线由 T001/T002 记录。2026-11-18 用户选择 A，`aiConnections` / `connectionId` 与既有存储迁移正式纳入当前基线；不再另立一套兼容模型。原研究 SHA 保留，新增修订观察点为 `01e9093478ebdda5f04c244419788899e24b9e2e`，本次只更新规格资产，不授权提交/合并、应用实现或 006 实施。

## Migration & Recovery

不新增持久 schema version、第二套连接结构或第二条 migration，不清空 preset、不改写 migration 历史。复用 `migrateAiConnections()`，仅对受支持未绑定旧项建立独立连接；已有绑定/连接不覆盖，不自动合并。连接、绑定、旧 key 清空必须同批保存；ID 冲突先证明连接数据与凭据一致，否则保留原 key/连接并报待修复。二次运行、保存失败和 pre/post migration 快照恢复纳入 T019，不因已合入就推定通过。`Option<String>` 的 JSON wire 保留已有 provider 字符串，缺失仍为缺失；已知枚举值、旧 alias、unknown、Cloud、其他字段与现有健康快照规则均需往返验证。原子保存、加密、last-good 与 previous snapshot 维持原顺序；读/解密/保存失败不以默认设置覆盖主文件。修复某一个 preset 时比较完整数组与非目标设置，保证其余项和 key 未被覆盖；测试只断言 key 相同，不输出凭据。

**旧版本兼容限制**：连接模型已改变凭据位置；只读 preset key 的旧版可能忽略连接图，无法使用已迁移 key，因此 JSON 可读不等于功能/凭据兼容，不自动反向搬 key。旧版读到 unknown 时还可能按旧 `sanitize_legacy_fields` 改成 custom 并持久化；更重要的是旧版派发会把个人空 custom 或缺失配置回退到 Screenpipe Cloud。旧版再次打开新设置后可能改变 unknown 表示或重新激活托管派发，本轮无法仅靠向前兼容 JSON 阻止。升级前需有用户可恢复的设置备份/last-good；代码回退时先停止使用 AI 分析入口，再确认目标版本是否会执行 Cloud，不能把回滚等同于恢复旧派发安全。不得删除 last-good、改写 migration 或通过清空目录回退。任何设置损坏沿用既有恢复；恢复出的旧 Cloud 仍显示待修复，不能通过桌面 raw Pi 执行分析。

E2E 重启使用独立临时 data dir 并显式保留，端口忙就 blocked/停止；不杀未知进程，不触及生产目录或生产录制。`getActiveDataDir` 失败时每日总结不使用 `$HOME/.screenpipe` 或设置基目录兜底，不迁移既有缓存/产物。

## Validation Plan

精确命令、fixture 与证据操作见 [quickstart.md](quickstart.md)；本计划描述预期验证方式，不维护实时通过状态。实际命令、结果和未覆盖范围以 [acceptance.md](acceptance.md) 的当前记录为准。

**平台范围修订（2026-11-21，用户决定）**：本轮只保证 macOS，不再要求 Windows/Linux 原生编译或验证。macOS 的 local-edition、普通构建、managed fixture、隔离真实 App 和持久 capture 仍按原合同验收；移出其他平台不放宽权限、隐私、单 writer 或生产录制隔离要求。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001、FR-008、SC-001；US1 | [quickstart Q1-US1/Q2/Q3](quickstart.md)：normalization、官方 native `local_ai_`/store filters、首启保存与正常/异常重启 | 合成 settings；独立 E2E data/Pi/project dirs 和空闲端口，保留数据重启 | 所有桌面构建新装为 `local-ai`（保留组织空列表例外）；配置跨重启；托管默认/隐式替换为 0；异常恢复保持健康快照 | `acceptance.md` A-001；原生测试日志、配置差异与 E2E 报告 |
| FR-002、FR-003、FR-004、SC-002；US2 | [quickstart Q1-FULL/Q2/Q3](quickstart.md)：精确 Vitest 文件组、native `local_ai_`、两个指定 E2E specs 的请求 ledger | 未配置、旧 Cloud/旧 token、unknown/missing Provider、坏 URL、stale ID；托管 server 仅计数拒绝 | 本轮 hosted catalog/inference 请求均为 0；错误可修复；preset 原值保留 | `acceptance.md` A-002；请求 ledger 与脱敏 UI 截图 |
| FR-005、FR-007、SC-003；US3 | `bun run test:daily-summary-prompt-evals`（触及该链时）+ Pi harness Chat × summary × local/BYOK-compatible matrix | 无 key local server、合成 BYOK endpoint、无真实收费 key | 四格均成功且目标/model 匹配选择，hosted 请求为 0；发现/连接成功不伪装为分析成功 | `acceptance.md` A-003；合成请求摘要/结果截图 |
| FR-006、FR-008、SC-004；US2 | migration/resolver Vitest + store round-trip/recovery native tests + 多 preset/connection 重启 E2E | pre/post migration、重复运行、已有绑定/ID 碰撞、保存失败、unknown/missing/Cloud/ACP、共享连接 | 仅声明的 key 位置/绑定改变；身份/选择/limits/已有连接与凭据保真，失败不丢 key，last-good 有效；unknown/missing round-trip | `acceptance.md` A-004；脱敏前后字段比较 |
| FR-009、SC-005；US3 | [quickstart Q4](quickstart.md)：显式 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` 故障录制 lane 与 durable query | 录制授权的独立实例；不使用 `no-recording`；仅展示合成测试内容，新记录来自真实 capture 与既有 writer | 分析故障期间持续 capture、durable commit 后可查、修复可重试；错误不含敏感 marker | `acceptance.md` A-005；隔离 SQLite 查询结果、错误截图与环境记录 |
| FR-010、SC-006；所有构建 | [quickstart Q2/Q3/Q5](quickstart.md)：local-edition 与普通构建的 native `local_ai_`、组织模式 fixture、公共命令拒绝路径；组织/ACP、Pipe picker、CLI/core 回归 | 记录构建标记与原生 managed 判定；仅隔离合成设置 | 桌面各模式都拒绝 Cloud；组织策略、独立 CLI/core PiExecutor 与 ACP 维持各自合同 | `acceptance.md` A-006；按构建/模式列测试结果与未测项 |
| FR-002、FR-010、SC-006；后台入口 | [quickstart Q2/Q5](quickstart.md)：`local_ai_` 覆盖 Activity、首启总结、Workflow 和 scheduled Pipe 的真实调用链 | LegacyBackground；Cloud/旧 token、missing/unknown、有效本地 Provider | 配置错误先于复用/副作用；托管目录/推理为 0；有效配置按原选择规则到本地 fixture | `acceptance.md` A-BG；调用链与请求/副作用计数 |
| FR-001、FR-009、FR-010；首启未配置 | [quickstart Q2/Q5](quickstart.md)：首启生成失败与延迟重试回归 | `local-ai` 空配置；可控时间与后台执行 fixture | 不承诺自动生成成功；保留当前 writing/延迟重试语义，不回退 Cloud、不阻塞录制；记录用户可见限制 | `acceptance.md` A-FIRST；错误状态与重试证据 |
| FR-002、FR-010；旧 hosted E2E | [quickstart Q3](quickstart.md)：改写后的 `chat-local-ai-gateway`、`chat-new-chat-first-message-ux` | 本地 custom/BYOK 成功 fixture；Cloud 仅作为公共入口负输入 | Cloud 调用在准备前失败且无副作用；Chat 成功/首条消息 UX 仍可验证，无测试豁免 | `acceptance.md` A-E2E；精确命令、请求 ledger |
| FR-004、FR-010；登出空参 | [quickstart Q2](quickstart.md)：`local_ai_` 中 `pi_update_config(None,None)` 与普通 None 启动对照 | 隔离 chat session 与进程状态 | 清理只 stop chat、不 spawn/报准入错误；普通空配置启动返回未配置错误 | `acceptance.md` A-STOP；状态与副作用断言 |
| Tauri binding、命令签名 | `bun run bindings:generate` → `bun run bindings:check` → `bun run typecheck` | machine-wide native queue 可用 | generator 输出与 Rust 同步；生成文件无手工改动；前端类型检查通过 | `acceptance.md` A-BIND；命令输出 |
| 视觉证据与 i18n | `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`；browser mock 打开设置、Chat、每日总结 | fictional provider/settings fixture，不启动 Tauri、不发网络 | 中文/英文文案有翻译资源；紧凑/窄屏无溢出；附改前后截图或 ASCII | `acceptance.md` A-UI；脱敏截图及命令结果 |

原生队列/cache 不可用时记 `blocked`，不裸跑 Cargo。真实录制若设备/TCC 条件不满足亦记 `blocked`；mock 不替代 SC-005。任何费用型远程 BYOK 必须先取得独立授权。

## 原规划检查结果（2026-11-18，范围修订前）

以下保留最初 Phase 1 收尾时的命令与结果，仅描述当时工作树，不是本次修订重跑或产品验收；`acceptance.md` 仍留给实施阶段。本次范围修订检查另记于 [review-stage1.md](review-stage1.md)。

- 直接检查本规格 9 份 Markdown：占位符、相对链接、代码围栏、Bash 语法、完整基线、feature pointer、FR-001–FR-010 / SC-001–SC-006 映射、测试路径与 package scripts 均通过。新测试、fixture 和 E2E 开关均已标为实施阶段创建，不把缺少实现当作已有测试。
- `bun test scripts/spec-kit.test.ts`：exit 0，3 passed、0 failed、32 次断言；只在临时目录跑脚本链，不生成本规格的 tasks。
- `git diff --check`：exit 0；由于设计文件仍未跟踪，另作上述直接文本检查，不能只凭这个命令断言所有新文件正确。
- `bun scripts/check-doc-freshness.ts --check`：exit 1。`docs/STARRED_SESSIONS.md` 与 `docs/pii-release-gate.md` 引用的基线对象不可用，被列为 2 项 undeclared；另有既有 stale/drifting 提示。`docs/sdd.md` 被识别为 process；本轮不修改其他旧规格以绕过检查。
- `.specify/extensions.yml` 不存在，无 after_plan hook 可执行。`AGENTS.md` 无本轮差异；以用户指定的其他分支版本为准。
- 没有运行应用编译、Vitest 产品测试、native tests、绑定生成、模型请求、真实录制或重启；没有生成 `tasks.md` / `acceptance.md`，没有提交、推送或合并。

## Complexity Tracking

- `PiStartScope` 和 running-session route identity 区分交互与可信后台投递，不决定是否放行 Cloud。即使两类 scope 采用同一 Provider 准入，公开命令也不能凭 sessionId 接管后台 runtime；已有会话的队列入口仍需校验。沿用现有锁/lease/队列，不新增按模式分流的 Cloud 策略框架。
- `AIPreset.provider: Option<String>` 取代原持久化 enum 字段，是为完整保留未知/缺失 JSON 且避免 sanitize 后损失；该类型变更不增 wire 字段、保留已有连接 schema，但生成 TypeScript provider 类型会变宽，Provider enum 留作内部解析。相比 raw JSON sidecar，不需要维护第二份覆盖状态；已知 Provider 的选择与执行仍须检查。
- E2E preserve/端口预检已由 T002 交付 `822fbded2` / merge `85855f3a3` 接入：不再 kill 占用端口，先认领独立测试根，网关写账本后 App 显式 preserve 复验。fresh/preserve 语义保持区分；T011 的完整 PID/路径合同及真实重启/capture 仍待后续验证。
- 2026-11-19 用户明确授权接管 launcher 7 文件并修复、验证、提交及 `--no-ff` 合入；为隔离 Bun/WDIO 类型增加两份配置变更，共 9 文件。该授权不包含既有 001 规格/fixture WIP、推送、发布或 T004/006 实施；实际证据见 acceptance §9.3。
