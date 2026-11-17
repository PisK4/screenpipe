# 本地 AI 连接改造实施计划

> **执行说明：** 开始实施前，使用仓库认可的逐任务执行方式。每个阶段单独评审；前一阶段的决策门槛未通过，不进入下一阶段。

**目标：** 让 Screenpipe 本地个人版通过用户配置的模型连接使用 AI，不依赖 Screenpipe 托管的交互式推理，同时保留现有 preset 引用、密钥安全和组织托管行为。

**架构：** 把连接配置、模型目录和角色提示词分开。保留 `AIPreset.id` 作为稳定引用，由 preset 绑定角色、连接和模型，使聊天、Pipes、摘要和 workflow 继续使用既有引用。多个连接通过稳定且各自唯一的运行时 route ID 映射到少量协议适配器；ACP 仍走独立的外部 Agent 运行路径。

**技术栈：** Tauri 2、Rust 设置与 Pi 运行时、TypeScript/React 设置界面、Vitest/Bun；Pi 运行时当前固定为 `0.84.1`。

**依据：** 没有单独批准的产品规格。本计划基于 Screenpipe `ff559ab876887780724f7c2a149d3773b54d7952` 的只读代码评估，以及本地 Deepseek Harness 仓库 `39163dd30f703a79079e2d2446545cff3c453738` 的静态参考。

## 全局约束

- “移除 Screenpipe Cloud”在本计划中只指本地个人桌面版的托管交互式模型推理。组织托管推理保留；转录、TTS、实时语音、网页搜索、云端 workflow、同步和 ACP 云路由需分别评估。
- 本地版隔离时，不删除共享的 `AIProviderType::ScreenpipeCloud` 或组织托管行为。
- 保留现有 preset ID，以及 Pipes、聊天、摘要、workflow 和当前选择状态对这些 ID 的含义。
- 区分厂商、协议、运行时和托管方式。ACP 是外部 Agent 运行时，不是模型供应商。
- 不把供应商密钥放入可分享的角色/profile 数据，也不把密钥悄悄复制到另一个明文设置字段。只有确认安全写入成功后，才能删除旧位置中的凭证。
- 每个连接必须有唯一运行时 route ID。模型发现结果只是候选信息，不证明推理、视觉或工具调用可用。
- AI 配置故障不得中断或拒绝已授权的屏幕/音频采集。
- JS/TS 使用 `bun`，不使用 npm 或 pnpm。`src-tauri` 测试只能通过 `bun run test:tauri`；禁止在那里直接运行 Cargo。根 workspace crate 可用 `cargo test -p <crate>` 做范围化测试。
- 当前工作区原本已有 `apps/screenpipe-app-tauri/lib/utils/tauri.ts` 的改动；除非后续任务确实需要修改该文件并先检查当前内容，否则不得覆盖或把它纳入本改造。

## 领域术语

- **厂商（Vendor）：** 提供模型或服务的组织/项目，例如 OpenAI、Anthropic、Google、DeepSeek、OpenRouter、Ollama。
- **协议（Protocol）：** 请求/响应格式及其认证约定，例如 OpenAI Chat Completions、OpenAI Responses、Anthropic Messages、Gemini 原生接口、Ollama。
- **连接配置（Connection Profile）：** 一个端点和协议、认证凭证引用及其可用模型目录。连接有稳定 ID，可以被多个 preset 复用。
- **模型条目（Model Entry）：** 连接所暴露的 endpoint-facing 模型 ID、启用状态、上下文/输出限制及声明的能力。可把模型条目嵌套保存在连接配置中，不要求另建顶层集合。
- **角色（Role）：** 角色名称和自定义 prompt。
- **AI Preset：** 产品现有的稳定引用，保留 ID 和角色字段，并将角色绑定到一个连接配置及其中一个已启用模型。
- **ACP Agent：** 通过外部可执行程序或 Agent 会话运行的独立配置，不是连接配置，也不使用 Pi 模型 provider registry。
- **托管推理（Hosted Inference）：** 经 Screenpipe AI gateway 路由的模型请求；范围小于 Screenpipe 的全部云端功能。

## Deepseek Harness 参考

这里只做静态源码与文档阅读，没有运行参考仓库或验证真实请求。引用固定在本机仓库 revision `39163dd30f703a79079e2d2446545cff3c453738`。

可借鉴的设计点：

- Provider adapter 可以在没有 route 时以合法的休眠状态启动，之后由用户设置启用 route（`packages/llm/llm-pi-ai/README.md:12,174`；`src/config.ts:250-258`）。
- Provider route key 是稳定连接身份；profile 声明协议、端点、模型目录和凭证引用（`src/config.ts:104-123`；`src/auth.ts:29-38`）。这能避免 Screenpipe 多个自定义连接争用固定的 `custom` route，也能让密钥不进入配置对象。
- 模型发现按协议实现；不支持发现时可手动录入；发现返回候选元数据，不自动落盘，也不声称推理成功（`src/discovery.ts:1-24,191-240`；`README.md:117-129`）。
- 每次请求使用解析后的配置快照，后续设置变化作用于后续请求，不篡改正在运行的请求（`README.md:143`）。

不直接照搬 Deepseek Harness 的 Cordis 插件组合、credential service、OAuth 流程或凭证存储。Screenpipe 的 Tauri/SecretStore 约束不同，而且当前 at-rest 加密是显式选择启用。

## 决策门槛：阶段一之前

阶段一开始前只需确认本地推理的范围，避免把 standalone CLI 或其他云功能误包含进来。其他会影响新连接数据模型的选择留到阶段二决策，不阻塞阶段一。

- **范围：** 阶段一只改本地桌面 Pi 交互式推理配置；standalone CLI 行为保持不变。本地版策略从当前 Tauri app mode 传到 Pi 配置生成，不依赖把 Tauri 专用 `screenpipe_local_edition` cfg 传入 `screenpipe-core`。
- **其他 gateway 调用：** 阶段一盘点 Pi provider 配置以外直接请求 Screenpipe gateway 的位置，并记录各自属于交互推理、组织托管功能还是独立云功能。阶段一不声称本地版完全离线；更大范围的 Cloud 移除需单独批准。

**门槛通过条件：** 已确认上述 Pi 路径范围与策略读取点；standalone CLI 和其他 gateway 功能未被默认为本阶段改动对象。

## 阶段一：隔离本地版托管交互推理

**交付目标：** 本地个人版桌面应用的 Pi 模型配置路径不再注册 Screenpipe 托管 provider，也不再拉取该 provider 的模型目录；遗留 Cloud preset 会得到清晰错误；无效的自定义 endpoint 不会回落到 Cloud。组织托管行为不变。本阶段不声称移除了无关 gateway 功能，不改变 preset 持久化 schema，也不改变 standalone CLI 默认行为。

### 任务 1.1：先补策略和回归测试

**文件：**
- 修改：`apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 中 `build_models_json_with_api_url`、`pi_registry_provider`、`known_providers_still_map_as_before` 附近测试。
- 修改：`apps/screenpipe-app-tauri/lib/utils/ai-preset-connection.test.ts`，或在现有设置测试附近增加聚焦的本地版策略测试。

- [ ] 测试本地个人版 Pi 配置不包含 `screenpipe` provider，并且不会调用托管模型目录函数。
- [ ] 测试组织托管/非本地 edition 仍保留已允许的 hosted provider 配置。
- [ ] 测试本地个人版遇到遗留 `screenpipe-cloud` preset 时，会返回引导配置其他连接的可操作错误，而不是 fallback。
- [ ] 把“custom URL 为空回落到 Cloud”的现有回归测试改为断言错误；它不得解析为 `screenpipe`。
- [ ] 分别覆盖组织托管模式中的 `screenpipe-cloud` 映射。

在 app 目录运行前端测试：

```sh
cd apps/screenpipe-app-tauri && bun x vitest run lib/utils/ai-preset-connection.test.ts
```

通过 native build queue 运行现有 Pi 测试：

```sh
cd apps/screenpipe-app-tauri && bun run test:tauri test_build_models_json_default_has_screenpipe_provider
cd apps/screenpipe-app-tauri && bun run test:tauri test_build_models_json_custom_with_empty_url_skipped
cd apps/screenpipe-app-tauri && bun run test:tauri known_providers_still_map_as_before
```

预期：新增的本地策略断言在当前无条件注册 Cloud 和 custom fallback 实现上失败。

### 任务 1.2：把托管推理策略显式传给运行时

**文件：**
- 修改：`apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 中 `pi_start_inner`、`ensure_pi_config`、`build_models_json`、`build_models_json_with_api_url`、`pi_registry_provider`。
- 只有在策略归属确认后，才修改 `apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs`，暴露现有的本地/托管模式判断。
- 阶段一不需要把策略传入 standalone engine/Pipe 子进程；CLI 初始化保持原样，不在本阶段范围内。

- [ ] 从当前 app mode 解析“是否允许托管推理”，不能只看 `LOCAL_EDITION`；组织托管仍按策略获得许可。
- [ ] 把解析后的策略显式传给 Pi 配置生成；不要为未使用的 Cloud 目录偷偷发网络请求。
- [ ] 本地个人版禁用 hosted inference 时，不加入 Screenpipe provider，也不调用 `screenpipe_cloud_models`。
- [ ] 在 Pi dispatch 前拒绝本地版的遗留 Cloud preset，并返回稳定、可操作的错误。
- [ ] `custom` 的 Base URL 为空或无效时直接校验失败；从 `pi_registry_provider` 移除历史上的 `screenpipe` fallback（`pi.rs:2812-2822`）。
- [ ] 只有显式策略允许时，才保留 `screenpipe-cloud` runtime route；不得仅根据 token 是否存在推断授权。

通过 native queue 运行聚焦测试：

```sh
cd apps/screenpipe-app-tauri && bun run test:tauri test_build_models_json_default_has_screenpipe_provider
cd apps/screenpipe-app-tauri && bun run test:tauri test_build_models_json_custom_with_empty_url_skipped
cd apps/screenpipe-app-tauri && bun run test:tauri known_providers_still_map_as_before
```

阶段一的 native 测试过滤参数需在执行时先确认 `bun run test:tauri` 的脚本确实把参数透传给底层测试；上述单测名称已在源码中核实，但命令参数透传未验证。若未透传，按仓库脚本支持的方式调整命令，不得改用裸 Cargo。

### 任务 1.3：本地版默认提供可编辑但未配置的 preset

**文件：**
- 修改：`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` 的 `makeDefaultPresets`、默认 settings 和本地版归一化。
- 修改：`apps/screenpipe-app-tauri/components/settings/ai-provider-choices.tsx`，本地个人版隐藏 hosted interactive inference，组织托管仍保留合规选项。
- 修改：`apps/screenpipe-app-tauri/src-tauri/src/store.rs` 的默认/回填 preset 构造；此阶段保持非空有效 preset 以兼容现有 store 健康语义。
- 测试：`apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-collection-normalization.test.ts` 和相关 Rust store 测试。

- [ ] 本地个人版默认创建一个可编辑但未配置的 local/custom preset，保留稳定 `id`，endpoint/model 为空且不带 key；设置界面引导用户配置，运行时在配置完成前清楚报错。
- [ ] 组织托管和非本地 edition 的现有默认 seeding 保持不变。
- [ ] 已有本地 store 中仍选 Cloud 的默认 preset 可以打开设置并切换/配置本地连接，且不请求 gateway；不静默改写用户自建或组织托管 preset。
- [ ] 此阶段保留至少一个 preset，使 `store_json_has_presets` 与 last-good 恢复继续遵守原有健康约束。只有后续明确设计 store 健康规则后，才能允许空 preset。
- [ ] 保持 standalone CLI bootstrap 不变（`crates/screenpipe-core/src/pipes/mod.rs:2014-2052`）。Tauri 专用 `screenpipe_local_edition` cfg 不存在于 `screenpipe-core`；CLI 行为变更需另作策略传递决定。
- [ ] 同时盘点 Pi provider 配置之外的 Screenpipe gateway 调用，包括 `src-tauri/src/suggestions.rs` 和 `src-tauri/src/workflows_runtime.rs`，记录每项所属功能及是否属于本阶段；除非它们被证实是桌面 Pi 模型配置链路的一部分，否则不在阶段一改动。

运行前端测试：

```sh
cd apps/screenpipe-app-tauri && bun x vitest run lib/hooks/__tests__/settings-collection-normalization.test.ts lib/utils/ai-preset-connection.test.ts
```

通过 native queue 运行聚焦 store 测试：

```sh
cd apps/screenpipe-app-tauri && bun run test:tauri valid_settings_without_presets_restore_one_default_and_preserve_other_fields
```

预期：本地版创建可编辑的本地 preset；组织/非本地默认值不变；现有 store 恢复行为仍通过。

### 任务 1.4：证明 Pi 路径没有意外 hosted model request

**文件：**
- 修改：`apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 测试；必要时通过注入 mock model-list fetch 验证调用次数。
- 仅在当前 wiring 缺少覆盖时，修改 `apps/screenpipe-app-tauri/lib/local-edition.ts` 或其聚焦测试。

- [ ] 即使存在 Cloud token 和遗留 Cloud preset，也证明本地 Pi 路径不调用托管模型目录。
- [ ] 证明组织托管部署仍能调用策略许可的 hosted 路径。
- [ ] 证明配置的 OpenAI-compatible 本地/custom endpoint 被正确使用，且没有选中 Screenpipe gateway fallback。
- [ ] 单元验证不得发起真实供应商请求。

通过 `bun run test:tauri` 执行聚焦 native 测试，通过 Vitest 执行聚焦前端测试。PR 描述记录准确命令和结果，并按 `AGENTS.md` 提供本地 UI 前后截图或 ASCII。

**阶段一验收：** 本地个人版默认与 Pi runtime 不选择 hosted interactive inference；遗留 Cloud 和未配置 custom 连接会本地清楚报错；组织托管和 standalone CLI 行为不变；测试证明 Pi 配置路径不发起 Cloud model-catalog 请求；其他 gateway caller 已盘点并标记后续决策，不能宣称本地版完全离线。

## 阶段二：确定连接、模型与凭证的持久化

**状态：** 决策门槛阶段。在决策门槛通过、schema 同时经前端与 Rust 读写方审查前，不实现存储迁移。

**预计涉及文件：** `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`apps/screenpipe-app-tauri/src-tauri/src/store.rs`、类型变化涉及的 Tauri bindings、现有设置迁移附近的迁移 helper 与测试、`components/settings/ai-presets.tsx` 的团队分享序列化、`store.rs` 的健康检查测试。

**编码前需决定：**

- 选择唯一持久化结构和 owner。建议在 settings 下使用稳定连接 ID 索引的连接集合，每条连接保存 vendor、protocol、endpoint、credential reference 和 model catalog；角色名/prompt 留在 preset。决定模型目录嵌套在连接中（本计划推荐）还是单独规范化，不能在两处重复存同一份目录。
- 定义 `AIPreset` 兼容字段和迁移策略。每个旧 preset 迁移出连接 ID，不合并 endpoint/key 不同的配置；保留 preset ID 和角色 prompt。迁移需幂等，也不能覆盖迁移之后用户新输入的凭证。
- 选择 SecretStore 合约和失败语义。安全写入确认成功之前不得清除旧 key；安全存储不可用时显示错误；不能让已启用加密的安装静默降级。
- 定义可分享数据。测试证明 API key 字节不会进入 `team.pushConfig` payload；导入角色不得导入其他用户凭证。
- 决定将来空 setup 与恢复健康规则。若无 preset 要成为合法状态，增加明确的持久化初始化证据；不能让所有 `aiPresets: []` 都被视为健康，否则削弱损坏恢复。另一种选择是保留一个非空“未配置”角色 preset。
- 决定企业策略如何表达托管连接和角色 preset 的允许/拒绝/托管状态，同时不将用户本地凭证暴露给组织策略。

**阶段二交付与验收：** 有评审通过的 schema/ADR、幂等迁移、可回滚的凭证处理、稳定 preset 引用、不含密钥的团队分享序列化；恢复测试证明有意的空/未配置状态与损坏/被清空的设置可区分。运行聚焦测试：

```sh
cd apps/screenpipe-app-tauri && bun x vitest run lib/ai-preset-deletion.test.ts
cd apps/screenpipe-app-tauri && bun run test:tauri store_json_has_presets_rejects_empty_or_missing
```

若新增或修改顶层 `docs/*.md` 规格，再运行：

```sh
bun scripts/check-doc-freshness.ts --check
```

## 阶段三：通过唯一运行时 route 解析 preset

**状态：** 阶段二 schema 和凭证合约获批后实施。

**预计涉及文件：** `apps/screenpipe-app-tauri/src-tauri/src/pi.rs`（`PiProviderConfig`、`build_models_json*`、`ensure_pi_config`、子进程凭证注入）；`lib/workflows/model-provider.ts`；`lib/utils/pick-pipe-preset.ts`；`lib/daily-summary-pi.ts`；`components/chat/standalone/hooks/use-pi-session-lifecycle.ts`；标题生成路径及现有测试。只有确实能避免多个调用方各自实现连接/model 查找时，才加一个最小共享 resolver module。

**实施项：**

- 在 settings/runtime 所有 seam 中解析 `preset ID -> role + connection ID + enabled model`。连接缺失、模型缺失/禁用、协议不支持或凭证缺失时返回类型化配置错误，不回退到 Cloud 或其他 preset。
- 根据稳定 connection ID 确定性生成符合 Pi 命名约束的 route key。同一个 `models.json` 中两个 custom profile 必须成为两条独立 route；route 冲突必须在写文件或启动 Pi 前失败。
- 持久化层只保存 credential reference；为特定子进程/请求解析密钥。保留现有进程隔离，不能在多个连接可能并发选择时用共享全局环境变量交换密钥。
- 每次 runtime start/request 捕获一份不可变连接、模型和凭证快照。编辑配置只影响后续调用，不改变进行中的调用。
- ACP 保持独立 backend，不注册成 Pi model provider route。
- 下游仍使用 preset ID。Pipes/workflows 继续按 `preset:<id>` 选择，然后再解析 connection/model ID。
- 能力保守处理：未声明时不得声称支持 image；只有模型元数据或用户明确声明才能启用相关能力。workflow 发图必须读取当前选择模型的解析后能力。

**阶段三验收：** 测试证明两个 custom profile 生成彼此独立的 route、endpoint 和 model 配置；只解析被选连接的凭证；缺失/禁用引用 fail closed；配置改动只影响下一次操作；ACP 和组织托管路径继续分离。运行以下现有边界测试和 Pi 测试：

```sh
cd apps/screenpipe-app-tauri && bun x vitest run lib/workflows/model-provider.test.ts lib/ai-preset-deletion.test.ts lib/daily-summary-pi.test.ts
cd apps/screenpipe-app-tauri && bun run test:tauri test_build_models_json_custom_with_url
```

聊天 preset resolver 改动前，先在现有测试布局中增加其具体测试文件，再把该测试加入 Vitest 命令。

## 阶段四：拆分设置界面并增加按协议发现模型

**状态：** 阶段二 schema 与阶段三 resolver interface 稳定后实施。

**预计涉及文件：** `components/settings/ai-presets.tsx`、`components/settings/ai-provider-choices.tsx`、设置导航/分区、聚焦的 connection settings module、model picker、`lib/utils/ai-preset-connection.ts`、model metadata helper、翻译资源和组件/单元测试。

**实施项：**

- 增加 Connections 设置面板，用于新增、编辑、测试、删除连接；显示 endpoint、protocol、认证状态和被哪些 preset 引用。连接仍被引用时防止意外删除。
- 增加按连接管理模型目录：协议支持时发现候选，不支持时可手动录入；支持启用/停用、上下文/输出限制和能力声明编辑。
- 角色只负责名称和 prompt；preset 只允许绑定已配置连接中的已启用模型。引用失效时展示修复状态，不静默换模型。
- 诊断区分 endpoint 可达、认证、模型发现和真实测试消息。发现/能力数据在未经真实推理或能力测试前标成未验证；不能根据 `/models` 声称工具/视觉能力。
- 只实现已支持协议的模型发现。增加超时、响应大小限制、安全 URL 校验、redirect 策略和脱敏错误；凭证及响应正文不得进入日志或 telemetry。
- 团队分享不带密钥；明确 endpoint 与模型 ID 是否可共享。
- 普通设置 UI 用 `apps/screenpipe-app-tauri/README.md` 记录的 browser-mock 循环验证，不为了 React/layout 单独构建 Tauri；PR 资料提供前后截图或 ASCII。

**阶段四验收：** 用户可不先建角色就配置连接、发现或手动录入模型、启用模型，再创建角色并绑定已启用模型；错误密钥/缺失引用/过期模型可修复；键盘、屏幕阅读器标签和窄屏布局可用。运行聚焦 Vitest 和 README 规定的 browser-mock UI 验证。

## 阶段五：扩展供应商模板目录

**状态：** 只有通用连接和协议路径通过验证后才扩目录。目录宽度不能替代协议支持。

**首批候选：** OpenAI、Anthropic、Google Gemini、DeepSeek、OpenRouter、Groq、xAI、Mistral、Ollama、LM Studio。每个模板提供厂商名、协议、适用时的官方 Base URL、认证提示和是否支持 discovery；不在目录中的 endpoint 仍可用 custom 和手工模型 ID。

**实施项：**

- 逐个核对候选厂商能否映射到 Pi 已有 `api`/wire protocol 和认证方式。已有协议可用时不加重复 adapter。
- 只有经过测试确认 wire 不兼容时才加厂商专用 adapter；通用 custom route 始终可连接目录外网关。
- 每种模型列表响应格式加 fixture 测试；请求/认证/stream 行为用 fake server 验证。普通 CI 不需要产生真实账单请求。
- 只有在用户明确授权并具备凭证时才运行 live provider eval；没运行时如实注明；不得把用户密钥写入 fixture 或日志。
- 记录每个模板支持的 runtime 版本和已知限制。模型列表不能证明 image、tools 或 reasoning 能力。

**阶段五验收：** 使用已有协议新增目录项不需要重复 provider 调用链；不支持 discovery 的诊断准确；每个启用模板通过无需付费的 fixture 测试，并在明确授权时执行文档说明的 live smoke test。

## 跨阶段回归矩阵

- 本地个人版打开旧 Cloud preset：不发 hosted inference/model-catalog 请求，并显示修复指引。
- 组织托管版打开 Cloud preset：既有组织策略和 hosted route 仍工作。
- 旧 OpenAI、Anthropic、Ollama、Gemini/custom、ACP preset：迁移保留选择、prompt、限制和行为；无法继续使用时给出准确缺失配置。
- 两个 Base URL/key 不同的 custom 连接：各自解析到独立运行时 route，不覆盖对方模型配置或凭证。
- 团队分享：序列化 payload 不含 API key 或凭证值。
- Discovery：候选 ID/容量由用户决定是否采纳；单次发现不把 image/tools/reasoning 标为已验证，也不等同 inference 测试。
- Store 恢复：有意未配置状态可跨重启保存；损坏设置仍能从健康快照恢复；迁移失败不丢最后一份凭证。
- Recording：provider 故障、密钥错误、模型发现失败或 hosted inference 被拒，不暂停、拒绝或丢弃已授权采集。
- 非推理 Cloud 功能：除非各自有单独批准的范围，否则验证它们未被误改。

## 评审与发布边界

- 阶段一单独交付、评审；完成前不开始连接 schema 迁移。
- 阶段二涉及凭证、迁移、团队分享和 store 健康语义，需单独进行架构/安全评审。
- 开启或更新 PR 前，按 `CLAUDE.md` 和 `AGENTS.md` 在本地运行所有相关 eval，并把准确命令及结果写入 PR 描述。
- 不发布版本，不更新发布 manifest，不创建 release tag，不触发仅限人工的应用发布。
- 本计划来自静态源码检查，不表示已运行测试或请求任何供应商 endpoint。
