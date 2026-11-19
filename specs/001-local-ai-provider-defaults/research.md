# Research: 本地 AI 默认配置与托管回退解除

**Date**: 2026-11-17
**代码基线**: `3adbad2b958e74407e0b5bd8ec4604877180246d`
**输入**: [spec.md](spec.md)。本文件记录源码研究与技术选择，不记录运行验收通过。

下文应用路径相对 `apps/screenpipe-app-tauri/`；行号固定于上述代码基线。研究完成时应用代码没有未提交差异。2026-11-18 的文件级收敛补充见 R3；与 Provider Stage 1 的对照与范围决定见 [review-stage1.md](review-stage1.md)。当前工作分支与集成分支漂移、最终 Interface 和规划检查以 [plan.md](plan.md) 为准。

## R1 — 桌面所有构建采用同一托管移除规则

- **Decision**: 桌面 Pi 链的托管移除适用于所有构建，不按个人/managed 分流（2026-11-18 用户决定）。设置读取失败直接返回设置错误，不能因此放行托管——托管已不在桌面 Pi 的候选集中。组织策略仍由现有 `app_mode` / 前端 hook 承担企业功能与设置展示，但不再为桌面 Pi 提供托管派发许可。
- **Rationale**: `pi.rs:2894` 的 `pi_start_inner` 被交互 Chat 与 `activity_history.rs:1140`、`chat_control.rs:196` / `:307` 共用；按 managed 保留 Cloud 会让同一函数存在两条产品语义，且 Stage 1 的全局删除已经证明共享后台会受影响。`local_edition.rs` / `app_mode.rs` 的粘滞语义仍须尊重，但不作为 Cloud 是否可执行的开关。
- **Alternatives considered**: 仅个人模式拒绝会迫使共享函数按调用方分支并保留托管路径；删除组织模式判定会超出范围并破坏企业功能；新增模式 IPC 与缓存会复制现有事实源。

## R2 — 沿用非空 preset 与现有恢复合同

> 本节“不纳入 Connection/密钥位置迁移”是原规划限制，已由 2026-11-18 决定 A（R11）替代；非空与恢复不变量保留。

- **Decision**: 所有构建的新装及确实缺失的列表回填一条 `id="local-ai"`、`provider="custom"`、空 `url/model`、无 `apiKey`、`defaultPreset=true` 的未配置项。保留现有 prompt/限制默认规则；前后端用同一合同 fixture 校验身份与字段语义。只在新装或列表缺失时播种，不凭“看起来像默认值”替换已经持久化的 Cloud。`SettingsStore::default()` 直接构造该未配置项；`init_store` 的缺项回填复用同一构造。已保存的旧占位项保留原 ID，不在登录或订阅状态变化时按 isPro 重播种。
- **Rationale**: `src-tauri/src/store.rs:345` 以非空列表或组织策略 v2 判定健康；`:487` 保存健康快照。默认种子在 `:2071`，空列表回填在 `:2882`，新装分支在 `:2930`。前端 `makeDefaultPresets`、`DEFAULT_SETTINGS`、`normalizeSettingsArrays`、登录重播种、跨窗口监听及 reset 都可能重新引入 Cloud 或覆盖已编辑字段。范围扩大后不再需要按运行时模式选择种子，但组织策略 v2 的空列表例外与非空健康约束都保留。Stage 1 的 Rust `screenpipe-cloud` 种子与前端 `screenpipe`/`chat`/`pipes` 三套 ID 必须收敛为单一 `local-ai` 合同，否则新装与测试各断言一种。
- **Alternatives considered**: 空列表会改变恢复不变量；迁移 Connection/Model/Role 或密钥位置超出本轮；无条件替换 Cloud 会破坏旧配置与引用；按订阅重播种已复现会覆盖 prompt、ID 与限制。

## R3 — 保存配置与执行配置是两种检查

> 本节“不新增持久化连接结构”已由 R11 替代为复用已合入模型；provider 无损表示和保存/执行分离仍是目标。下文缺失/未知 provider 待修复指未绑定旧项，完整有效绑定以连接协议为准，旧值原样保留。

- **Decision**: 只有 `local-ai` 的明确未配置形态允许在桌面保存空 endpoint/model，并跳过连接测试；该项始终不可执行。其他待修复项可保留原状并关闭编辑器，不要求联网才能保留现有数据。有效配置的执行检查仍要求正确 Provider、模型及相应 endpoint。缺失/未知 Provider 不能被既有 `sanitize_legacy_fields` 归一化成可执行 custom；读取和保存必须保留其原始字段并得到待修复结果，直到用户显式修复，不能用清空模型、endpoint 或凭据来实现阻断。
- **Rationale**: `lib/utils/validation.ts:283` 目前对缺失 Provider 返回无错误；`src-tauri/src/store.rs:1774` 的 serde default 与 `:1806` 会补 Cloud；`:2287` 把未知 Provider 改成 custom。设置表单 `components/settings/ai-presets.tsx:386` 强制模型和成功的连接测试，直接复用会使有意未配置无法保存。需要分别覆盖原始配置读取、保存与派发，不能只依靠最终枚举映射。
- **文件级决定（2026-11-18）**：`SettingsStore::get` 在 sanitize 后会立即写回，`save()` 又用 typed `json!(self)` 整体保存，因此不采用原始 JSON 旁路。将 `AIPreset.provider` 改为字段级默认的 `Option<String>`，None 序列化省略，未知字符串原样往返；现有已知 Provider 与别名在执行解析处识别。保留其他 sanitize 迁移和窄范围 orphan ACP 修复。该无损表示不按模式分支，避免设置读取与模式判断重入；桌面所有 raw Pi scope 使用同一执行检查。绑定通过官方 generator 同步。
- **兼容限制**：旧的未知值过去会被改成 custom、缺失会变为 Cloud；新表示保留异常输入，在所有桌面 raw Pi 路径返回待修复。managed/background 适配也不能沿用这些回退；只保留已知值/alias 识别，Cloud alias 仍拒绝。有效 ACP 与独立 CLI/core PiExecutor 按原合同适配，不将执行映射持久化回设置。
- **Alternatives considered**: 把“能保存”当“能执行”会发出错误请求；为方便反序列化而丢失未知值会掩盖错误；把整份设置视为坏文件会波及录制与无关设置。不采用 skip sidecar（前端序列化与普通保存需要额外覆盖同步）或自定义 tagged enum/serde/specta 映射（增加不必要复杂度）。不新增持久化连接结构。

## R4 — 按原生调用用途隔离共享链

- **Decision**: 在 Rust 内部使用 `PiStartScope::{UserPreset, LegacyBackground}`，传入 `pi_start_inner`，不加入 `PiProviderConfig`、IPC 参数或持久化设置。scope 不再决定是否允许 Cloud：所有桌面 scope 都拒绝 Cloud、未知与坏配置；它决定错误分类、选择规则与运行期路由。公开 Tauri 启动/更新/切换入口固定使用 `UserPreset`；Chat broker 的交互式 dormant chat 同样使用它。Activity、首启总结、Workflow 共用的 `run_background_pi_with_config` 与 Pipe 定时投递到已有 Chat 的路径使用 `LegacyBackground`，保留其既有 default/first 选择规则，但不再注册或派发 Cloud。ACP backend 先按既有 ACP 合同处理，不套 raw Pi 的 Provider 规则。
- **Rationale**: `src-tauri/src/pi.rs:2894` 被 wrappers、`activity_history.rs:1140`、`chat_control.rs:196` / `:307` 和 `e2e/commands.rs:879` 调用；后台 wrapper 还被 `first_run_summary.rs:495`、`workflows_runtime.rs:888` / `:1064` 复用。“有无窗口”“session 名字”都不能准确代表本轮范围。全局删除后，scope 仍需要：同一 runtime 被公开交互与后台共享，复用身份、队列校验和错误分类必须区分调用用途。
- **Alternatives considered**: 全局单一 scope 会让后台的 default/first 选择规则与交互的 stale 报错互相污染；按 session 前缀豁免可被普通 IPC 输入触发；把权限用途加到前端配置会扩大公共合同。

## R5 — 在任何副作用及复用之前完成派发检查

- **Decision**: `UserPreset + raw Pi` 使用一处共享执行检查，拒绝 None、Cloud/旧 pi 别名、缺失或未知 Provider、空模型和无效 custom endpoint；`LegacyBackground` 复用同一 Provider 准入规则，但保留其选择与错误文案差异。启动、更新、`pi_set_model` 复用该检查。检查先于 fast reuse、模型目录访问、扩展写入、auth 写入和子进程启动；scope 与生效策略参与复用身份，不能复用其他用途留下的 runtime。Chat 原生引用解析对“存在但找不到的 presetId”报错；无历史引用时才按明确默认选择。Activity 的独立选择规则不在本轮顺手修改。
- **Rationale**: `pi_registry_provider` 在 `pi.rs:2812` 将空 custom 和未知值映射到 screenpipe；`:2931` 可以早返回；`:4927` 的 `pi_set_model` 不经过启动逻辑。`chat_control.rs:48` 还会对失效引用选择默认项/首项。
- **Alternatives considered**: 只隐藏 Cloud、只检查启动或只检查 React 都留有派发缺口。为 `pi_set_model` 注入 `AppHandle` 可读取设置并复用原生准入，但绑定是否有差异必须由官方生成/检查确认，不能手改生成文件。

## R6 — 托管目录在调用前跳过，保留共享文件兼容性

- **Decision**: 桌面 raw Pi 配置仅生成所选 Provider；在调用 `screenpipe_cloud_models` 之前分支。该路径不写入或删除 Cloud 认证，不注入/继承产品 `SCREENPIPE_API_KEY`，也不安装托管 web-search。沿用 models/auth 的合并与文件权限，不清空其他 Provider、旧 Cloud 条目或其他用途的凭据。前端 `usePiModels` 不再请求托管目录，返回稳定的空目录形态。
- **Rationale**: `pi.rs:2325` 无条件请求目录；`:2462` 合并共享 models.json/auth.json；`:3628` 注入产品 token。`lib/hooks/use-pi-models.ts:35` 在设置加载后请求 `/models`，由 `components/rewind/ai-presets-selector.tsx:270` 和 `:1517` 使用，隐藏卡片不能阻止请求。Stage 1 已删除请求但保留共享 auth 写入与 token 注入，评审确认仍需补齐。
- **Alternatives considered**: 请求后丢弃结果不满足零请求；删共享 Cloud 配置会破坏并发 ACP/Pipe；修改 core 的全局目录函数会改变独立 CLI。旧条目保留不代表获准派发，本轮通过原生选择与派发检查保证标准链不使用它们，不提供通用网络隔离沙箱。

## R7 — Provider 规则保持各自语义

- **Decision**: custom 必须为带 host 的绝对 HTTP(S) URL，保留合法路径和现有兼容修正；OpenAI、Anthropic、ChatGPT OAuth 与 Ollama 保留各自已有默认 endpoint 和认证来源。检查不能把“未填写自定义 endpoint”统一当错误。先按各 Provider 的既有默认值、固定地址或 URL 覆盖规则解析实际 endpoint，再统一拒绝已知 Screenpipe 推理网关及其显式配置别名；custom、OpenAI、Anthropic 和 Ollama 不能因标签不同绕过同一 origin 检查。选定模型不得为了产品商业分级改成 `auto`，既有供应商兼容别名仍单独测试。
- **Rationale**: `validation.ts:215` 已要求 custom HTTP(S)，不存在已确认的相对 URL 合同；`pi.rs:2347` 定义原生默认 endpoint，`:2861` 有 ChatGPT 模型兼容归一化。目录发现、连接检查的小请求、真实分析是三种不同证据。
- **Alternatives considered**: 只用 `!is_empty` 接受空白/坏 URL；以通用 URL/密钥必填规则拒绝全部 Provider；借本轮重写协议适配器。均不采用。

### 无密钥服务与 Pi 占位值

`pi.rs:2369` 已向 Ollama 适配器提供内部常量 `ollama`。安装的 `@earendil-works/pi-ai@0.84.1/dist/api/openai-completions.js:31` 在既无 apiKey 又无认证 header 时抛错，`:482` 把值传入 SDK。该常量是现有适配器的非秘密占位值，不能要求用户填写、保存成用户凭据、冒称认证已通过或用真实产品 token 代替。无 key custom 本地服务若走相同适配器，复用这种内部兼容机制，并用真实 Pi 请求 fixture 验证；不得把“仅删 apiKey 字段后 JSON 看起来正确”当可用证明。不升级或修改 node_modules。

## R8 — 每日总结从 Pipe 规则中解耦，保留按次同意

- **Decision**: 桌面每日总结使用唯一明确的默认 preset，并在界面说明该选择；零个或多个默认、无效配置时指向设置，不选首项，不调用 `pickPipePreset`，不重写模型。自选 Provider 不要求产品 token。若 Enhanced AI 尚未同意，沿用现有对话框取得本次总结同意后直接生成，不写 `enhancedAI=true`、不调用 `setEnhancedAiSuggestions`，不因此开启独立建议后台链；已有同意与本地缓存继续可用。
- **Rationale**: `daily-summary.tsx:196` / `:303` / `:330` 有 token 门禁；`:339` 会打开共享 Enhanced AI 建议开关。`pick-pipe-preset.ts:44` 把前沿模型改成 auto，且也被 `pipe-store.tsx:743` 使用。`suggestions.rs:145` 明确该开关属于托管建议。范围扩大后该入口不再按产品订阅或 token 分流。
- **Alternatives considered**: 全局修改 Pipe 选择会扩范围；直接删除同意会改变数据释放；新增持久化总结开关不是本轮所需。按次确认在未同意状态下可能再次出现，按钮应准确称为本次生成，不能承诺开启永久设置。

## R9 — 失败呈现只保留可操作、非敏感分类

- **Decision**: 复用现有配置与 Provider 错误 Module，为桌面范围补未配置/Cloud待修复/失效引用/endpoint/认证/timeout/unavailable 的安全呈现。未知错误使用固定兜底，不拼接上游 body、endpoint、密钥或上下文。Chat、连接检查、每日总结及该路径的日志/事件使用相同脱敏原则，模型正常回答和真实 safety refusal 保持原语义。
- **Rationale**: `ai-preset-connection.ts:62` 会返回原始响应；`ai-presets.tsx:1025` 拼接异常；`provider-errors.ts:394` 可以对未知错误返回 null；每日总结 UI 虽已有分类，`:267` 与失败事件仍会记录原始异常或 message 前缀。
- **Alternatives considered**: 仅截断仍可能泄密；全仓日志/遥测重构超出本轮；把所有错误都称为断网会误导修复。

## R10 — 复用现有验证层，不把模拟证据升级为实机证据

- **Decision**: 前端用现有 Vitest 与 browser-mock；原生通过官方 native queue，先列举用例校准过滤器。Pi 集成复用 `PiConversationHarness` 的本地服务器，增加桌面默认/修复与故障 lane。旧 hosted Worker E2E 的 Cloud 成功用例改为拒绝负路径；成功矩阵由本地 custom/BYOK fixture 承担。托管 gateway 自身的成功验证留在其独立测试或既有 core/CLI 合同中，不在任何桌面构建加入派发豁免。真实模型、真实持续持久化、正常/异常重启单独记录。规划阶段只做文档校验。
- **Rationale**: `scripts/native-build-queue.ts:83` 静态确认将 args 透传 Cargo；尚未运行 filtered native tests。`e2e/helpers/app-launcher.ts:40` 会杀占用端口的进程；必须使用独立目录、独立测试实例、端口预检且冲突立即停止。默认 no-recording lane 不能证明录制持续。Stage 1 之后 `pi-conversation-harness.ts:204` 的 Cloud 启动会被拒绝，现有 lane 必须按新合同改写。
- **Alternatives considered**: 裸 Cargo 回退违反工程约束；旧 `chat-local-ai-gateway` 本来就经过 Cloud，不能证明桌面零托管请求；用 health/running flag 代替可持久读取的新记录不能满足 SC-005。

## R11 — 决定 A：以已合入连接模型为当前基线（2026-11-18）

- **Decision**: 用户明确选择 A。接受 Provider merge `dee87bb405f9e14409c6613a8901bc33d33904e9` 中的 `Settings.aiConnections`、`AIPreset.connectionId` 与 `migrateAiConnections()`；修订观察点为 `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e`。R2/R3 中“不纳入 Connection/密钥位置迁移”的旧限制被此决定替代；原研究行号与历史判断保留。
- **Rationale**: 当前产品已将连接协议、endpoint、凭据、模型目录与 preset 角色/选择分开；退回旧 preset-only 合同会使 fixture、普通保存和真实派发互相矛盾。复用当前 schema/迁移，禁止第二套 schema 或第二条 migration，保留 001 的托管拒绝、身份和数据保护目标。
- **连接解析**: `lib/ai/resolve-connection.ts` 从绑定连接及启用模型构造同一快照，model limits 优先于 preset/base。六类 resolver 错误与 URL/origin 检查独立；完整有效绑定不因旧 provider 缺失/null/未知而失败，旧值保留、执行 provider 由协议派生；未绑定旧项的缺失/未知仍待修复，显式旧 Cloud/hosted alias 仍拒绝。失效绑定不回退旧字段。R7 的默认 endpoint 规则仅用于真正未迁移的兼容路径，不能让空 connection endpoint 自动补默认地址。ACP 先分流，OAuth 保留独立凭据来源。
- **迁移边界**: 旧 key 在连接、绑定、旧位置清空同批安全保存后转移；保留 ID/default/prompt/model/limits/无关设置，不按 endpoint/key 合并连接、不复制 preset limits 为 model 显式 options。已绑定项不重迁移；重复运行、ID 碰撞、保存失败、快照恢复必须证明凭据不丢失和既有连接不覆盖。
- **已见差额，非验收**: 当前 migration 在 `conn:<id>` 已存在且 preset 未绑定时直接复用该连接、绑定并清空旧 key，没有证明目标数据/凭据一致；T019 须覆盖冲突和同批写入失败，不把现实现当成安全合同。Rust provider 无损表示仍是 T004 目标。
- **恢复与验证**: fixture version 2 区分 pre/post migration，迁移副作用独立于分析计数。旧版只读 preset key 可能无法使用已迁移配置，JSON 兼容不等于凭据/派发兼容；不自动反向搬 key。006 只在 fixture 正式进入共同提交后固定 commit/blob/sourceCaseId，当前未授权实施 006。

研究中没有剩余的需求澄清项。以上是设计决定；当前采纳与静态观察不证明实现、模型请求或实机验收通过，实际结果见 acceptance。
