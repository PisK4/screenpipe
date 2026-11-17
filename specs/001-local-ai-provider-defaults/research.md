# Research: 本地 AI 默认配置与托管回退解除

**Date**: 2026-11-17
**代码基线**: `3adbad2b958e74407e0b5bd8ec4604877180246d`
**输入**: [spec.md](spec.md)。本文件记录源码研究与技术选择，不记录运行验收通过。

下文应用路径相对 `apps/screenpipe-app-tauri/`；行号固定于上述代码基线。研究完成时应用代码没有未提交差异。2026-11-18 的文件级收敛补充见 R3；当前工作分支与集成分支漂移、最终 Interface 和规划检查以 [plan.md](plan.md) 为准。

## R1 — 个人模式使用既有运行时判定

- **Decision**: 新行为仅用于本地版且经原生确认非 managed 的个人模式。原生复用 `local_edition` / `app_mode`，前端复用 `LOCAL_EDITION` 和 `useEnterpriseBuildStatus` / `resolveEnterpriseBuild`。模式未解析时不播种、保存或请求托管 AI；设置读取失败返回设置错误，不能因为失败被保守归入 managed 就获得托管请求许可。
- **Rationale**: `src-tauri/src/local_edition.rs:6`、`:12` 与 `app_mode.rs:60`、`:80` 表明本地编译开关不能覆盖部署文件、环境和账号的组织状态；managed session 具有进程内粘滞语义。前端查询最终由 `commands.rs:429` → `updates.rs:260` → `app_mode::is_managed` 提供运行时真值。
- **Alternatives considered**: 仅检查安装包或 `LOCAL_EDITION` 会误改组织；新增一套模式 IPC 与缓存会复制现有事实源；把未解析视为普通 Cloud 用户会产生启动窗口内的托管请求。

## R2 — 沿用非空 preset 与现有恢复合同

- **Decision**: 个人新装及确实缺失的列表回填一条 `id="local-ai"`、`provider="custom"`、空 `url/model`、无 `apiKey`、`defaultPreset=true` 的未配置项。保留现有 prompt/限制默认规则；前后端用同一合同 fixture 校验身份与字段语义。只在新装或列表缺失时播种，不凭“看起来像默认值”替换已经持久化的 Cloud。`SettingsStore::default()` 不查询运行时模式；在 `init_store` 已取得设置、已解析模式后且保存/暴露设置前选择种子。既有托管默认构造仍供非本轮路径使用。
- **Rationale**: `src-tauri/src/store.rs:345` 以非空列表或组织策略 v2 判定健康；`:487` 保存健康快照。默认种子在 `:2071`，空列表回填在 `:2882`，新装分支在 `:2930`，模式解析目前晚至 `:3078`。前端 `makeDefaultPresets`、`DEFAULT_SETTINGS`、`normalizeSettingsArrays`、登录重播种、跨窗口监听及 reset 都可能重新引入 Cloud。只改其中一个位置不足以满足 FR-001/008。
- **Alternatives considered**: 空列表会改变恢复不变量；迁移 Connection/Model/Role 或密钥位置超出本轮；无条件替换 Cloud 会破坏旧配置与引用。仅在 UI mount 后修正会短暂暴露错误默认值。

## R3 — 保存配置与执行配置是两种检查

- **Decision**: 只有 `local-ai` 的明确未配置形态允许在个人模式保存空 endpoint/model，并跳过连接测试；该项始终不可执行。其他待修复项可保留原状并关闭编辑器，不要求联网才能保留现有数据。有效配置的执行检查仍要求正确 Provider、模型及相应 endpoint。缺失/未知 Provider 不能被既有 `sanitize_legacy_fields` 归一化成可执行 custom；个人读取和保存必须保留其原始字段并得到待修复结果，直到用户显式修复，不能用清空模型、endpoint 或凭据来实现阻断。
- **Rationale**: `lib/utils/validation.ts:283` 目前对缺失 Provider 返回无错误；`src-tauri/src/store.rs:1774` 的 serde default 与 `:1806` 会补 Cloud；`:2287` 把未知 Provider 改成 custom。设置表单 `components/settings/ai-presets.tsx:386` 强制模型和成功的连接测试，直接复用会使有意未配置无法保存。需要分别覆盖原始配置读取、保存与派发，不能只依靠最终枚举映射。
- **文件级决定（2026-11-18）**：`SettingsStore::get` 在 sanitize 后会立即写回，`save()` 又用 typed `json!(self)` 整体保存，因此不采用原始 JSON 旁路。将 `AIPreset.provider` 改为字段级默认的 `Option<String>`，None 序列化省略，未知字符串原样往返；现有已知 Provider 与别名在执行解析处识别。保留其他 sanitize 迁移和窄范围 orphan ACP 修复。该无损表示不按模式分支，避免设置读取与模式判断重入；个人执行检查仍受模式限定。绑定通过官方 generator 同步。
- **兼容限制**：旧的未知值过去会被改成 custom、缺失会变为 Cloud；新表示保留异常输入，在个人路径返回待修复。非目标 managed/background 只对这些异常输入在配置适配处保持旧映射，既有有效 Provider 与 ACP 的行为不变；不能把个人严格校验泄漏为全局禁用，也不能将旧映射持久化回设置。
- **Alternatives considered**: 把“能保存”当“能执行”会发出错误请求；为方便反序列化而丢失未知值会掩盖错误；把整份设置视为坏文件会波及录制与无关设置。不采用 skip sidecar（前端序列化与普通保存需要额外覆盖同步）或自定义 tagged enum/serde/specta 映射（增加不必要复杂度）。不新增持久化连接结构。

## R4 — 按原生调用用途隔离共享链

- **Decision**: 在 Rust 内部使用 `PiStartScope::{UserPreset, LegacyBackground}`，传入 `pi_start_inner`，不加入 `PiProviderConfig`、IPC 参数或持久化设置。公开 Tauri 启动/更新/切换入口固定使用 `UserPreset`；Chat broker 的交互式 dormant chat 同样使用它。Activity、首启总结、Workflow 共用的 `run_background_pi_with_config` 与 Pipe 定时投递到已有 Chat 的路径使用 `LegacyBackground`，保持本轮非目标行为。ACP backend 先按既有 ACP 合同处理，不套 raw Pi 的 Provider 规则。
- **Rationale**: `src-tauri/src/pi.rs:2894` 被 wrappers、`activity_history.rs:1140`、`chat_control.rs:196` / `:307` 和 `e2e/commands.rs:879` 调用；后台 wrapper 还被 `first_run_summary.rs:495`、`workflows_runtime.rs:888` / `:1064` 复用。“有无窗口”“session 名字”都不能准确代表本轮范围。
- **Alternatives considered**: 全局禁止会改变 FR-010 明确排除的后台链；按 session 前缀豁免可被普通 IPC 输入触发；把权限用途加到前端配置会扩大公共合同。这里是本轮改造范围的内部路由，不是新增用户授权机制。

## R5 — 在任何副作用及复用之前完成派发检查

- **Decision**: `UserPreset + personal + raw Pi` 使用一处共享执行检查，拒绝 None、Cloud/旧 pi 别名、缺失或未知 Provider、空模型和无效 custom endpoint。启动、更新、`pi_set_model` 复用该检查。检查先于 fast reuse、模型目录访问、扩展写入和子进程启动；scope 与生效策略参与复用身份，不能复用其他用途留下的 runtime。Chat 原生引用解析对“存在但找不到的 presetId”报错；无历史引用时才按明确默认选择。Activity 的独立选择规则不在本轮顺手修改。
- **Rationale**: `pi_registry_provider` 在 `pi.rs:2812` 将空 custom 和未知值映射到 screenpipe；`:2931` 可以早返回；`:4927` 的 `pi_set_model` 不经过启动逻辑。`chat_control.rs:48` 还会对失效引用选择默认项/首项。
- **Alternatives considered**: 只隐藏 Cloud、只检查启动或只检查 React 都留有派发缺口。为 `pi_set_model` 注入 `AppHandle` 可复用原生模式判定，但绑定是否有差异必须由官方生成/检查确认，不能手改生成文件。

## R6 — 托管目录在调用前跳过，保留共享文件兼容性

- **Decision**: UserPreset 的个人 raw Pi 配置仅生成所选 Provider；在调用 `screenpipe_cloud_models` 之前分支。该路径不写入或删除 Cloud 认证，不注入/继承产品 `SCREENPIPE_API_KEY`，也不安装托管 web-search。沿用 models/auth 的合并与文件权限，不清空其他 Provider、旧 Cloud 条目或其他用途的凭据。前端 `usePiModels` 在个人/未解析模式下不请求托管目录，取消在途请求并清除当前不可用目录状态。
- **Rationale**: `pi.rs:2325` 无条件请求目录；`:2462` 合并共享 models.json/auth.json；`:3628` 注入产品 token。`lib/hooks/use-pi-models.ts:35` 在设置加载后请求 `/models`，由 `components/rewind/ai-presets-selector.tsx:270` 和 `:1517` 使用，隐藏卡片不能阻止请求。
- **Alternatives considered**: 请求后丢弃结果不满足零请求；删共享 Cloud 配置会破坏并发 ACP/Pipe；修改 core 的全局目录函数会改变独立 CLI。旧条目保留不代表获准派发，本轮通过原生选择与派发检查保证标准链不使用它们，不提供通用网络隔离沙箱。

## R7 — Provider 规则保持各自语义

- **Decision**: custom 必须为带 host 的绝对 HTTP(S) URL，保留合法路径和现有兼容修正；OpenAI、Anthropic、ChatGPT OAuth 与 Ollama 保留各自已有默认 endpoint 和认证来源。检查不能把“未填写自定义 endpoint”统一当错误。拒绝把已知 Screenpipe 推理网关或其显式配置别名伪装成个人 custom 目标。选定模型不得为了产品商业分级改成 `auto`，既有供应商兼容别名仍单独测试。
- **Rationale**: `validation.ts:215` 已要求 custom HTTP(S)，不存在已确认的相对 URL 合同；`pi.rs:2347` 定义原生默认 endpoint，`:2861` 有 ChatGPT 模型兼容归一化。目录发现、连接检查的小请求、真实分析是三种不同证据。
- **Alternatives considered**: 只用 `!is_empty` 接受空白/坏 URL；以通用 URL/密钥必填规则拒绝全部 Provider；借本轮重写协议适配器。均不采用。

### 无密钥服务与 Pi 占位值

`pi.rs:2369` 已向 Ollama 适配器提供内部常量 `ollama`。安装的 `@earendil-works/pi-ai@0.84.1/dist/api/openai-completions.js:31` 在既无 apiKey 又无认证 header 时抛错，`:482` 把值传入 SDK。该常量是现有适配器的非秘密占位值，不能要求用户填写、保存成用户凭据、冒称认证已通过或用真实产品 token 代替。无 key custom 本地服务若走相同适配器，复用这种内部兼容机制，并用真实 Pi 请求 fixture 验证；不得把“仅删 apiKey 字段后 JSON 看起来正确”当可用证明。不升级或修改 node_modules。

## R8 — 每日总结从 Pipe 规则中解耦，保留按次同意

- **Decision**: 个人模式每日总结使用唯一明确的默认 preset，并在界面说明该选择；零个或多个默认、无效配置时指向设置，不选首项，不调用 `pickPipePreset`，不重写模型。非个人路径继续用原规则。个人自选 Provider 不要求产品 token。若 Enhanced AI 尚未同意，沿用现有对话框取得本次总结同意后直接生成，不写 `enhancedAI=true`、不调用 `setEnhancedAiSuggestions`，不因此开启独立建议后台链；已有同意与本地缓存继续可用。
- **Rationale**: `daily-summary.tsx:196` / `:303` / `:330` 有 token 门禁；`:339` 会打开共享 Enhanced AI 建议开关。`pick-pipe-preset.ts:44` 把前沿模型改成 auto，且也被 `pipe-store.tsx:743` 使用。`suggestions.rs:145` 明确该开关属于托管建议。
- **Alternatives considered**: 全局修改 Pipe 选择会扩范围；直接删除同意会改变数据释放；新增持久化总结开关不是本轮所需。按次确认在未同意状态下可能再次出现，按钮应准确称为本次生成，不能承诺开启永久设置。

## R9 — 失败呈现只保留可操作、非敏感分类

- **Decision**: 复用现有配置与 Provider 错误 Module，为个人范围补未配置/Cloud待修复/失效引用/endpoint/认证/timeout/unavailable 的安全呈现。未知错误使用固定兜底，不拼接上游 body、endpoint、密钥或上下文。Chat、连接检查、每日总结及该路径的日志/事件使用相同脱敏原则，模型正常回答和真实 safety refusal 保持原语义。
- **Rationale**: `ai-preset-connection.ts:62` 会返回原始响应；`ai-presets.tsx:1025` 拼接异常；`provider-errors.ts:394` 可以对未知错误返回 null；每日总结 UI 虽已有分类，`:267` 与失败事件仍会记录原始异常或 message 前缀。
- **Alternatives considered**: 仅截断仍可能泄密；全仓日志/遥测重构超出本轮；把所有错误都称为断网会误导修复。

## R10 — 复用现有验证层，不把模拟证据升级为实机证据

- **Decision**: 前端用现有 Vitest 与 browser-mock；原生通过官方 native queue，先列举用例校准过滤器。Pi 集成复用 `PiConversationHarness` 的本地服务器，增加个人默认/修复与故障 lane；旧 hosted Worker E2E 保留为兼容 lane。真实模型、真实持续持久化、正常/异常重启单独记录。规划阶段只做文档校验。
- **Rationale**: `scripts/native-build-queue.ts:83` 静态确认将 args 透传 Cargo；尚未运行 filtered native tests。`e2e/helpers/app-launcher.ts:40` 会杀占用端口的进程；必须使用独立目录、独立测试实例、端口预检且冲突立即停止。默认 no-recording lane 不能证明录制持续。
- **Alternatives considered**: 裸 Cargo 回退违反工程约束；旧 `chat-local-ai-gateway` 本来就经过 Cloud，不能证明个人零托管请求；用 health/running flag 代替可持久读取的新记录不能满足 SC-005。

研究中没有剩余的需求澄清项。以上是设计决定；实现、编译、模型请求与实机验收均尚未执行。
