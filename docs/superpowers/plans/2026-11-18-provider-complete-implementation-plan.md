# Provider 改造完整实现计划（阶段二~五）

> **这份文档是后续 Agent 的唯一执行蓝本。** 它取代 `2026-11-17-local-ai-connections.md` 中“阶段二~五”的粗略描述，补全为可直接落地的任务、接口、迁移算法、测试与验收。阶段一（断开托管推理）已完成并提交为 `feec5e020`；本计划不重做阶段一，只处理剩余工作。
>
> **基线：** 分支 `worktree-provider-stage1-master2`，worktree `.claude/worktrees/provider-stage1-master2`，HEAD `feec5e020`。工作树有 7 个未提交的切片 2 文件（隔离启动器与 gateway ledger），**未经用户明确授权不得提交**。
>
> **参考：** `2026-11-17-local-ai-connections.md`（五阶段目标与全局约束）、`2026-11-18-provider-stage1-next-steps.md`（切片 2/3 细节）、`2026-11-17-local-ai-connections-schema-review.md`（历史 schema 讨论，含已过时假设）、`.archify/workflow-local-ai-connections-20261117-174424/local-ai-connections.html`（五步图）。
>
> **规格冲突提示：** `specs/001-local-ai-provider-defaults/` 正在另一线程被纠正。旧稿中的“个人模式限定、组织 Cloud 保留”不得当作当前合同。本计划按用户确认的路径 B 执行：**桌面端所有构建的 Pi 交互式推理不再使用 Screenpipe 运营方 Cloud**；共享 Cloud 能力、组织托管代码路径、CLI/Pipe 是否保留由后续独立批次决定，本计划不改它们的运行行为。写验收时注明“以本计划与 2026-11-17 五阶段计划为准，待规格更正后复核”。

---

## 0. 目标、范围与非目标

### 0.1 目标

1. 连接（端点 + 协议 + 凭据 + 模型目录）与角色（名称 + prompt）分开持久化。
2. `AIPreset.id` 继续作为稳定引用；preset 通过 `connectionId` 绑定连接中的一个已启用模型。
3. 每个连接有唯一、确定性的 Pi 运行时 route，两个 custom 连接不再互相覆盖。
4. 设置界面提供独立的 AI Connections 面板：新增、编辑、测试、删除连接，发现或手动录入模型。
5. 提供厂商模板目录，但模板只映射到已有 wire protocol，不为目录宽度新增 adapter。
6. 全程不破坏：已授权录制、用户暂停/过滤、SQLite 单写者、PII 规则、密钥安全、团队分享不含密钥。

### 0.2 非目标（本计划显式不做）

- Workflow 的 `intelligent` 硬编码 Cloud（`lib/workflows/model-provider.ts`、`assistant.ts`）、`suggestions.rs`、`workflows_runtime.rs`、Pi/ACP web-search、视频 CLI、`crates/screenpipe-core` 与 standalone CLI/Pipe 的运行行为：这些是后续独立批次 A-D，需各自规格与验收。
- 不删除共享的 `AIProviderType::ScreenpipeCloud` 或组织托管代码路径；桌面 Pi 不启用它，但不在本计划做全仓库删除。
- 不做连接自动合并、不做云端同步、不做凭据迁移到新的 SecretStore（沿用 `encryptStore`）。
- 不发布、不打 tag、不更新发布 manifest。

---

## 1. 阶段 0：稳定当前工作树（切片 2 剩余验收）

阶段一的隔离启动器代码已在工作树完成但未提交。后续 Agent 在改动 Provider 前先完成这一节，避免在未验收的隔离层上叠加 schema 变更。

### 1.1 环境前置（已确认可修复）

- cargo 不是缺失，而是 rustup shim 未进 PATH：
  ```sh
  export PATH="$(dirname "$(rustup which cargo)"):$PATH"
  ```
  不要硬编码 `/opt/homebrew/Cellar/rustup/<版本>/bin`。
- `packages/ai-gateway` 的依赖按 CI 方式安装：
  ```sh
  cd packages/ai-gateway && bun install --frozen-lockfile
  ```
  `miniflare@3.20250718.3` 已装；`bun run test:local-gateway` 实测 7 pass / 87 expect。
- 原生构建队列由 `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` 管理；队列忙时排队，绝不中断其他 worktree 的构建，也不删除共享锁。

### 1.2 已完成的切片 2 代码（7 个文件，未提交）

- 修改：`e2e/helpers/app-launcher.ts`、`e2e/wdio.conf.ts`、`e2e/specs/chat-local-ai-gateway.spec.ts`、`e2e/specs/first-run-ai-summary.spec.ts`、`e2e/specs/pipe-local-ai-gateway.spec.ts`
- 新增：`e2e/helpers/gateway-request-ledger.ts`、`e2e/helpers/app-launcher.test.ts`

已复核：`bun test e2e/helpers/app-launcher.test.ts` → 9 pass / 19 expect；`bun run typecheck` → exit 0；`git diff --check` → 干净。

### 1.3 切片 2 验收清单

在 `apps/screenpipe-app-tauri` 下：

```sh
bun run build:tauri:e2e
SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording \
  bun run test:e2e --spec e2e/specs/chat-local-ai-gateway.spec.ts
SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording \
  bun run test:e2e --spec e2e/specs/chat-new-chat-first-message-ux.spec.ts
```

必须核对：

- 旧 Cloud `pi_start` 被拒绝，`pi_info` 无残留进程，gateway ledger 增量为零（`seq` 新鲜度语义）。
- 本地 custom 首消息通过真实 UI 发出。
- 两次运行的重启验证：固定 `SCREENPIPE_E2E_RUN_ID` 与 `SCREENPIPE_E2E_DATA_DIR`，第二次加 `SCREENPIPE_E2E_PRESERVE_DATA=true`，确认根未被删除、ownership marker 仍在、app 正常启动。
- 未配置项、有效 BYOK、失效选择、旧 Cloud 的**界面状态**若没有对应 spec，明确记 `not-run`，不要用 `zz-logout-resurrect.spec.ts` 冒充账号切换或 token 失效覆盖。
- 退出账号、切换账号、token 失效的真实 UI 入口：`components/standalone-chat.tsx` 的 `handleInvalidatedAuthToken`、`components/settings/account-section.tsx` 的登出按钮、`lib/hooks/use-settings.tsx` 的 `authGenerationRef`。没有真实覆盖就记 `not-run`。
- 录制持久化、查询、恢复、重启按 `docs/TESTING.md` 单独验证；`no-recording` 不能证明录制不中断。
- Windows 原生：本环境未做，记 `not-run`。

验收结果写入 `docs/superpowers/2026-11-18-provider-stage1-slice2-acceptance.md`，逐项记录命令、环境、passed/failed/blocked/not-run。**提交需用户明确授权。**

---

## 2. 阶段二：连接、模型与凭据的持久化

### 2.1 决策（本计划定稿，不再逐项询问）

| 事项 | 决议 |
|---|---|
| connectionId | 迁移时使用稳定值 `conn:<preset.id>`；新建连接使用 `conn:<uuid>`；创建后独立持久化，不随名称变化 |
| 连接集合位置 | `settings.aiConnections`，稳定 ID 索引；模型目录嵌套在连接内，不另建顶层集合 |
| apiKey 存放 | 只存在 `AIConnection.apiKey`，由同一 store 的 `encryptStore` 保护；`AIPreset` 不再持有明文密钥 |
| 旧 preset 字段 | `provider`/`url`/`model` 保留为迁移期兼容字段；读取优先 `connectionId`，写入不主动清理旧字段，避免部分迁移丢数据 |
| 旧 Cloud/pi | 保留为可显示、不可执行的 preset 记录；**不创建可执行连接**，不删凭据 |
| 自动合并 | 首轮不合并任何旧配置；每个旧 preset 生成一条连接，即使 endpoint 相同 |
| 空/未配置 | 保留至少一个 preset；不削弱 `store_json_has_presets` 与 last-good 恢复规则 |
| 团队分享 | 只分享 `id/prompt/defaultPreset/connectionId/model` 与连接的非机密元数据；任何 API key 字节不得进入 payload |

### 2.2 Schema

Rust `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 新增（名称与 TypeScript 生成绑定保持一致）：

```rust
#[derive(Serialize, Deserialize, Type, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AIConnection {
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub vendor: String,
    pub protocol: AIConnectionProtocol,
    #[serde(default)]
    pub endpoint: String,
    #[serde(default)]
    pub api_key: Option<String>,
    #[serde(default)]
    pub models: Vec<AIModelEntry>,
    #[serde(default)]
    pub created_at: Option<String>,
}

#[derive(Serialize, Deserialize, Type, Clone)]
pub enum AIConnectionProtocol {
    #[serde(rename = "openai-completions")]
    OpenAiCompletions,
    #[serde(rename = "openai-codex-responses")]
    OpenAiCodexResponses,
    #[serde(rename = "anthropic-messages")]
    AnthropicMessages,
    #[serde(rename = "gemini")]
    Gemini,
    #[serde(rename = "ollama")]
    Ollama,
}

#[derive(Serialize, Deserialize, Type, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AIModelEntry {
    pub id: String,
    #[serde(default = "default_true")]
    pub enabled: bool,
    #[serde(default)]
    pub max_tokens: Option<i32>,
    #[serde(default)]
    pub max_context_chars: Option<i32>,
    #[serde(default)]
    pub supports_images: Option<bool>,
    /// "manual" | "discovered"
    #[serde(default)]
    pub source: String,
}
```

`SettingsStore` 增加：

```rust
#[serde(rename = "aiConnections", deserialize_with = "deserialize_null_as_default")]
pub ai_connections: Vec<AIConnection>,
```

`AIPreset` 增加：

```rust
#[serde(rename = "connectionId", default)]
pub connection_id: Option<String>,
```

`SettingsStore` 已有的 `#[serde(flatten)] extra` 必须保留，确保前端新增字段不会在 Rust `save()` 时被抹掉。

生成绑定：

```sh
cd apps/screenpipe-app-tauri
bun run bindings:generate
bun run bindings:check
bun run typecheck
```

Rust 与 `lib/utils/tauri.ts` 一起改、一起评审。

### 2.3 迁移算法（幂等）

位置：前端 `lib/hooks/use-settings.tsx` 的 `get()` 路径，新增 `migrateAiConnections(settings): boolean`，在 `normalizeSettingsArrays` 之前或同批执行，返回 `needsUpdate`。

> 说明：`SettingsStore.extra` 已保证 Rust 不丢 `aiConnections`；last-good 快照若不是迁移后版本，前端每次读取都会重新迁移，因此不在 Rust 复制一份迁移逻辑，避免两套算法漂移。Rust 侧只负责结构反序列化、默认值与不丢字段，并补 fixture 测试。

伪代码：

```ts
function migrateAiConnections(settings: Settings): boolean {
  const hadConnections = Array.isArray(settings.aiConnections);
  if (!hadConnections) {
    settings.aiConnections = [];
  }
  let changed = !hadConnections; // 仅当原来是 undefined

  for (const preset of settings.aiPresets ?? []) {
    if (preset.provider === "acp") continue;            // ACP 不是模型连接
    if (preset.connectionId) continue;                  // 已迁移或用户已编辑，绝不覆盖
    if (preset.provider === "screenpipe-cloud" || preset.provider === "pi") {
      continue;                                         // 旧 hosted：保留记录，不建可执行连接
    }

    const id = `conn:${preset.id}`;
    if (!settings.aiConnections.some((c) => c.id === id)) {
      settings.aiConnections.push({
        id,
        name: preset.id,
        vendor: preset.provider === "custom" ? "custom" : preset.provider,
        protocol: protocolForLegacyProvider(preset.provider),
        endpoint: preset.url ?? "",
        apiKey: typeof preset.apiKey === "string" && preset.apiKey ? preset.apiKey : null,
        models: preset.model ? [{
          id: preset.model,
          enabled: true,
          maxTokens: preset.maxTokens,
          maxContextChars: preset.maxContextChars,
          source: "manual",
        }] : [],
        createdAt: new Date().toISOString(),
      });
    }
    preset.connectionId = id;
    // 同一原子设置写入中移除旧位置的明文密钥；写入成功前不单独删除任何东西。
    if ("apiKey" in preset) preset.apiKey = "";
    changed = true;
  }
  return changed;
}
```

规则：

- 只有 `connectionId` 为空才迁移；用户后续编辑的字段永不被迁移覆盖。
- 不合并 endpoint/key 相同的旧 preset。
- `preset.model` 为空时不创建模型条目，连接保持“未配置”状态，运行时 fail closed。
- 迁移不删除旧 `provider/url/model`，便于展示与回滚。
- 迁移完成后，`AIPreset.apiKey` 必须为空；resolver 只从连接取密钥。

### 2.4 团队分享收紧（优先于一切 UI 工作）

`components/settings/ai-presets.tsx` 的 `sharePresetToTeam`：

```ts
const sharePresetToTeam = async (preset: AIPreset) => {
  const shared = {
    id: preset.id,
    prompt: preset.prompt,
    defaultPreset: preset.defaultPreset,
    connectionId: preset.connectionId,
    model: preset.model,
  };
  await team.pushConfig("ai_provider", preset.id, shared);
};
```

若团队分享需要连接元数据，只允许 `vendor/protocol/endpoint/models[].id`，绝不包含 `apiKey`。

新增测试：`components/settings/__tests__/ai-presets-team-share.test.tsx`
- 断言 `pushConfig` payload 的 JSON 字符串不包含密钥值；
- 断言保留 `connectionId` 与 `model`；
- 有/无有效 key 两种情况都覆盖。

### 2.5 存储健康与恢复测试

保持现有行为：

- `store_json_has_presets` 继续只要求 `settings.aiPresets` 非空。
- `normalizeSettingsArrays` 继续在空/缺失时补一个默认 preset。
- 迁移不得把 `aiPresets` 置空。
- 加密 store（`encryptStore`）关闭/开启都要能读取。
- 损坏 store、last-good 快照、部分迁移（有 connection 无 preset / 有 preset 无 connection）分别覆盖。

Rust 测试：

```sh
cd apps/screenpipe-app-tauri
bun run test:tauri store_json_has_presets
bun run test:tauri valid_settings_without_presets_restore_one_default_and_preserve_other_fields
```

前端测试：

```sh
bun run test:vitest --run lib/hooks/__tests__/settings-collection-normalization.test.ts
```

新增 `lib/hooks/__tests__/ai-connections-migration.test.ts`，覆盖：
1. 旧 custom/openai/anthropic preset 各生成 `conn:<id>`；
2. 已迁移 preset（有 connectionId）不重复生成；
3. 用户迁移后改过连接，重跑不覆盖；
4. ACP 不生成连接；
5. 旧 Cloud/pi 生成记录但不生成可执行连接；
6. 空 model 不生成模型条目；
7. 同一 preset 重复调用结果稳定；
8. 迁移后 `preset.apiKey === ""`。

### 2.6 阶段二验收

- Schema/ADR 已写入文档并在评审中确认。
- 迁移幂等测试通过。
- 团队分享 payload 不含密钥。
- `bindings:check`、`typecheck`、聚焦 Vitest、聚焦 Rust store 测试通过。
- 未提交改动仍不 commit（除非用户授权）。

---

## 3. 阶段三：唯一运行时 route 与共享 resolver

### 3.1 共享 resolver（前端）

新增 `apps/screenpipe-app-tauri/lib/ai/resolve-connection.ts`（最小模块，不新造存储）：

```ts
export type ResolvedPresetConnection = {
  connection: AIConnection;
  model: AIModelEntry;
};

export type ResolveErrorCode =
  | "missing_connection"
  | "missing_model"
  | "disabled_model"
  | "missing_endpoint"
  | "missing_credential"
  | "unsupported_protocol";

export type ResolveResult =
  | { ok: true; value: ResolvedPresetConnection }
  | { ok: false; code: ResolveErrorCode; message: string };

export function resolvePresetConnection(
  preset: AIPreset,
  connections: AIConnection[],
): ResolveResult;

export function buildPiProviderConfigFromPreset(
  preset: AIPreset,
  connections: AIConnection[],
  base?: Partial<PiProviderConfig>,
): PiProviderConfig; // 失败时抛出带 code 的 Error

export function protocolToPiProvider(protocol: AIConnectionProtocol): string;
```

规则：

- `preset.provider === "acp"` 不进入连接解析，走原有 ACP 路径。
- `preset.connectionId` 缺失或找不到连接 → `missing_connection`，错误文案引导到 Settings → Connections。
- 模型必须在连接 `models` 中且 `enabled === true`；否则 `missing_model`/`disabled_model`。
- endpoint 为空 → `missing_endpoint`。
- 需要密钥的协议（openai-completions/anthropic/gemini/codex）密钥为空 → `missing_credential`；Ollama 允许无密钥。
- 不回退到默认 preset、旧 Cloud 或其他连接。
- 每次调用返回快照，不缓存可变连接对象。

### 3.2 更新所有 providerConfig 构造点

必须逐一改到（不要再各自实现字段映射）：

1. `components/chat/standalone/hooks/use-pi-session-lifecycle.ts`（`buildProviderConfig`）
2. `lib/daily-summary-pi.ts`（`buildDailySummaryProviderConfig`）
3. `lib/live-views/generate-live-view-with-pi.ts`（`providerConfig`）
4. `lib/utils/generate-title-with-preset.ts`（`buildTitleProviderConfig`）
5. `lib/first-run/summarize-with-ai.ts`（`buildProviderConfig`）
6. `lib/workflows/model-provider.ts`（`resolveWorkflowProvider` 的用户 preset 分支）
7. `lib/utils/select-worktree-repository.ts`（`routerConfig` 只覆盖限额/工具，不重建连接）

每个调用点从 `settings.aiConnections` 取连接；设置未加载时返回/抛出类型化错误，不猜测。

### 3.3 Pi 侧 route

扩展 `PiProviderConfig`（`src-tauri/src/pi.rs`）：

```rust
#[serde(rename = "connectionId", default)]
pub connection_id: Option<String>,
#[serde(default)]
pub protocol: Option<String>,
```

`pi_registry_provider` 从返回 `&'static str` 改为 `Result<String, String>`，逻辑：

1. 无 `connection_id`：保持现有映射（`openai-byok`、`openai-chatgpt`、`ollama`、`anthropic-byok`、`custom`），确保旧 store/旧测试不破。
2. 有 `connection_id`：
   - 校验 endpoint 为 http(s) 且 host 非空；
   - route key 确定性派生：
     - `openai-completions` → `sp-oai-<hash8>`
     - `openai-codex-responses` → `sp-codex-<hash8>`
     - `anthropic-messages` → `sp-ant-<hash8>`
     - `gemini` → `sp-gem-<hash8>`
     - `ollama` → `sp-olm-<hash8>`
   - `hash8 = SHA-256(connectionId)` 的前 8 位小写十六进制；只使用 `[a-z0-9-]`，满足 Pi provider 命名约束。`sha2 = "0.10"` 已在 `src-tauri/Cargo.toml`，无需新增依赖。
3. ACP/`screenpipe-cloud`/`pi` 继续返回稳定错误。

同步修改：

- `resolve_pi_selection`：使用新的 `String` 返回值。
- `pi_set_model`：使用同一 route key；记录 `connection_id`。
- `build_models_json_with_api_url`：
  - provider key 用 route key；
  - `apiKey` 用每连接独立引用：`$SP_CONN_<HASH8>_API_KEY`；
  - ChatGPT OAuth 用 `$SP_CONN_<HASH8>_TOKEN`；
  - `wire_api` 由 `protocol` 决定（缺省按旧 provider 映射）；
  - 继续调用 `apply_custom_provider_compat` 处理 custom/Gemini 兼容；
  - 同一 `models.json` 中不同 route 互不覆盖。
- `ensure_pi_config`：保留按 key 合并；不删除其他 route。
- 子进程 env 注入（`pi.rs` ~3717-3745）：
  - 有 `connection_id` 时设置 `SP_CONN_<HASH8>_API_KEY`（或 `..._TOKEN`）；
  - 旧配置继续设置 `OPENAI_API_KEY`/`ANTHROPIC_API_KEY`/`CUSTOM_API_KEY`，仅为兼容；
  - 禁止两个连接共用同一个环境变量。
- `pi_start` 的 `--provider <route> --model <model>` 使用新 route。
- 热切换：`runningConfigRef` 增加 `connectionId`；比较条件加入 `connectionId`，确保同 endpoint/key 但不同连接也会触发重启或 `set_model` 到正确 route。

### 3.4 阶段三测试

Rust（`bun run test:tauri`）：

- 两个 custom 连接 → 两条独立 route，endpoint/key 不串线；
- 同模型不同连接 → 两个 provider 条目；
- 缺 connectionId 的旧配置仍映射旧名称；
- endpoint 为空/非法 → fail closed；
- ACP 不进 registry；
- `pi_set_model` 解析到同一 route；
- models.json 合并后旧 route 保留。

前端：

```sh
bun run test:vitest --run lib/ai/resolve-connection.test.ts
bun run test:vitest --run lib/workflows/model-provider.test.ts lib/ai-preset-deletion.test.ts lib/daily-summary-pi.test.ts
```

新增 resolver 测试至少覆盖：缺失连接、缺失模型、禁用模型、空 endpoint、空 key、Ollama 无 key、ACP、两个连接不串线、快照不被后续修改污染。

### 3.5 阶段三附：每日总结与后台调用链

来自 `2026-11-18-provider-stage1-next-steps.md` 切片 3 的硬合同，必须在同一阶段完成：

- 显式点击“生成”只授权本次摘要；不写 `enhancedAI`，不调用 `setEnhancedAiSuggestions`。
- 使用界面展示的 preset 与原始 model；**不调用**会改写模型名的 `pickPipePreset`。
- 无 model 的 ACP 不能当可执行连接；ACP 摘要另立合同。
- 工作目录改为 `commands.getActiveDataDir()` 下的摘要子目录（保留原子目录名），失败报错，不回退真实 `homeDir()`。
- 保留取消、缓存可读、日期切换、单次 transient retry、错误后输入/状态恢复。
- 测试：无产品 token、`enhancedAI=false`、有效用户连接时可生成；生成/重试不写 `enhancedAI`、不调用 `setEnhancedAiSuggestions`；已有 true/false 偏好保持。

---

## 4. 阶段四：设置界面拆分与模型发现

### 4.1 组件与位置

- 新增 `components/settings/ai-connections-panel.tsx`（注意：现有 `connections-section.tsx` 是外部数据连接/MCP，不要混用）。
- 在 `components/settings/ai-presets.tsx` 的 `AIPresets`（约 2150 行）中，在 preset 列表上方渲染该面板。
- 连接编辑对话框可复用现有 shadcn `Dialog`/`Input`/`Select` 与 `ai-presets.tsx` 已有的诊断视觉，但不复制 preset 逻辑。

### 4.2 功能清单

- 列表：名称、vendor、protocol、endpoint、认证状态（“已保存密钥”/“无密钥”）、被哪些 preset 引用。
- 新增/编辑：名称、vendor 模板、protocol、endpoint、apiKey（密码输入 + 显示切换）、模型目录。
- 模型目录：
  - 手动添加模型 ID；
  - 启用/停用；
  - 编辑 `maxTokens`、`maxContextChars`、`supportsImages`（默认不声明能力）；
  - 显示 `source`（manual/discovered）。
- 发现：
  - [模型名称已隐藏]-compatible：`GET <endpoint>/models`，Bearer；
  - Ollama：`GET <root>/api/tags`；
  - Gemini：`GET <endpoint>/models`，按现有 Gemini 约定；
  - 发现结果只作为候选，用户确认后才写入连接；
  - 发现不声称推理/视觉/工具能力。
- 测试连接：复用 `testAiPresetConnection` 的请求形状；区分 endpoint 可达、认证、模型发现、真实测试消息。
- 删除连接：若被任何 preset 引用，禁止删除并显示引用数量；解除引用后再删。
- 引用失效：沿用阶段一已有的修复入口，不新造状态机。

### 4.3 发现实现约束

新增 `lib/ai/discover-models.ts`：

- 10 秒超时（`AbortController`）；
- 响应正文上限 1 MB，超过即报错；
- 只允许 `http(s)`，校验 host；
- `redirect: "manual"` 或拒绝跨源重定向；
- 错误信息脱敏，不包含 URL query/key；
- 不写 console/telemetry 的密钥或响应正文；
- 每种协议一个 parser，配 fixture 测试。

### 4.4 preset 编辑器改造

- 当 `settings.aiConnections` 非空时：
  - 显示“连接”选择与“已启用模型”选择；
  - 保存时写 `connectionId` 与 `model`；
  - 不再要求手填 endpoint/apiKey；
- 连接为空时保留旧字段编辑，作为迁移/兼容路径；
- 失效连接/模型显示修复入口，不静默换模型；
- 角色只负责名称与 prompt。

### 4.5 可访问性与布局

- 所有输入有 `<Label htmlFor>` 或 `aria-label`；
- 错误用 `aria-describedby` 关联；
- 键盘可完成新增/编辑/删除/发现；
- 窄屏（375px）单列，不出现横向滚动；
- 连接列表与模型列表使用语义化列表/表格。

### 4.6 浏览器 mock 验证

```sh
cd apps/screenpipe-app-tauri
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

用 browser mock 留前后截图：连接面板、添加连接、发现模型、绑定 preset、删除被引用连接被阻止。仅 UI 验证不构建 Tauri。

---

## 5. 阶段五：厂商模板目录

### 5.1 数据

新增 `lib/ai/connection-templates.ts`：

```ts
export type ConnectionTemplate = {
  id: string;
  name: string;
  vendor: string;
  protocol: AIConnectionProtocol;
  baseUrl: string;
  auth: "bearer" | "x-api-key" | "none" | "oauth";
  authHint: string;
  discovery: "supported" | "unsupported";
};
```

首批：OpenAI、Anthropic、Google Gemini、DeepSeek、OpenRouter、Groq、xAI、Mistral、Ollama、LM Studio。

规则：

- 只映射已有 wire protocol；不兼容的标 `unsupported` 或不纳入。
- 目录外 endpoint 仍可用 custom + 手动模型。
- 模板不包含密钥、不自动请求。

### 5.2 测试

- 每个模板 → protocol 映射快照测试；
- 模板 baseUrl 合法性；
- 不支持发现的模板显示准确诊断；
- 用 fake server/fixture 测试每个 parser，不发真实请求；
- live smoke test 仅在用户明确授权并提供凭据时运行，结果如实记录。

---

## 6. 跨阶段回归矩阵

| 场景 | 期望 |
|---|---|
| 旧 Cloud preset（桌面 Pi） | 不发 hosted 推理/模型目录请求；显示修复指引 |
| 未配置 custom | 可打开设置；运行时明确报错；不回落 Cloud |
| 两个 endpoint/key 不同的 custom 连接 | 两条独立 route；并发启动不串线 |
| 旧 OpenAI/Anthropic/Ollama/Gemini/ACP preset | 迁移保留选择、prompt、限制；不可用时准确报错 |
| 团队分享 | payload 不含 API key/凭据值 |
| 模型发现 | 只是候选；不自动落盘；不声称 image/tools/reasoning 已验证 |
| 删除连接 | 被引用时阻止；解除后可删；preset 不静默换连接 |
| Store 恢复 | 有意未配置状态跨重启保存；损坏设置仍可恢复；迁移失败不丢最后一份凭据 |
| 录制 | provider 故障、密钥错误、发现失败、推理被拒都不暂停/丢弃已授权采集 |
| 非推理 Cloud 功能 | 未被本计划误改 |

---

## 7. 统一验收（全部完成后执行一次）

在 `apps/screenpipe-app-tauri` 下：

```sh
export PATH="$(dirname "$(rustup which cargo)"):$PATH"

bun run bindings:generate
bun run bindings:check
bun run typecheck
bun run test:vitest --run <本计划新增与受影响的全部测试文件>
bun run test:daily-summary-prompt-evals
bun run test:tauri <阶段二/三新增与受影响的 Rust 测试过滤>
git diff --check
```

真实构建与 E2E：

```sh
bun run build:tauri:e2e
SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording \
  bun run test:e2e --spec e2e/specs/chat-local-ai-gateway.spec.ts
SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording \
  bun run test:e2e --spec e2e/specs/chat-new-chat-first-message-ux.spec.ts
SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording \
  SCREENPIPE_E2E_RUN_ID=<固定值> SCREENPIPE_E2E_DATA_DIR=<固定根> \
  bun run test:e2e --spec e2e/specs/chat-local-ai-gateway.spec.ts
SCREENPIPE_E2E_PRESERVE_DATA=true SCREENPIPE_E2E_RUN_ID=<同一值> SCREENPIPE_E2E_DATA_DIR=<同一根> \
  bun run test:e2e --spec e2e/specs/chat-local-ai-gateway.spec.ts
```

记录每项的实际命令、环境、退出码、passed/failed/blocked/not-run。没有环境就记 blocked，不伪造。

---

## 8. 风险与回滚

| 风险 | 缓解 |
|---|---|
| Pi provider 名称约束与假设不符 | 先用真实 Pi 启动验证 `sp-oai-<hash8>` 可用；不可用则改为纯字母数字 route（仍由 connectionId 派生），并补回归测试 |
| 迁移破坏加密 store/last-good | 迁移只改字段、幂等；保留旧字段；覆盖开启/关闭 `encryptStore`；不删旧快照 |
| 两个并发 pipe 写 models.json 互相覆盖 | route key 稳定派生；`ensure_pi_config` 只增改本 route；冲突测试 |
| 团队分享泄露 | 阶段二第一刀收紧 + payload 字节断言 |
| 旧 preset 迁移后 key 丢失 | 同一原子设置写入中从 preset 移到 connection；写入失败保留原 preset；不单独删除 |
| 规格 001 与路径 B 冲突 | 以本计划与五阶段计划为准；完成前标注待规格更正复核 |
| 绑定生成需要 cargo | 显式 PATH；走官方脚本；不裸 cargo 构建 src-tauri |
| 原生构建/队列不可用 | 记 blocked；不本地编译回退、不清理共享锁 |

回滚：

- schema 为增量字段，旧代码可忽略；回滚只需恢复前端 resolver 与 Pi route 映射（保留 `connectionId` 字段不影响旧读）。
- 迁移不删除旧 `provider/url/model`，回滚后仍可运行。
- 不修改共享 Cloud/CLI/core 行为，避免跨批次回滚。

---

## 9. 执行顺序（给后续 Agent）

1. 稳定工作树：完成阶段 0 的切片 2 验收（或如实记 blocked/not-run）；**提交前问用户**。
2. 阶段二：先写 schema + 迁移测试，再改 Rust/TS 结构，再收紧团队分享；跑 `bindings:check`、`typecheck`、聚焦测试。
3. 阶段三：先写 resolver 测试，再改前端 7 个调用点；再改 Pi route/env/`pi_set_model`；跑 Rust 与 Vitest。
4. 阶段三附：每日总结合同（不含产品 token、不写 `enhancedAI`、不改模型名、工作目录用 `getActiveDataDir()`）。
5. 阶段四：先做发现 helper + fixture 测试，再做 Connections 面板与 preset 绑定，最后 browser mock 截图。
6. 阶段五：模板数据 + 映射测试。
7. 统一验收：第 7 节全部命令；写 `docs/superpowers/2026-11-XX-provider-complete-acceptance.md`。
8. 只有用户明确要求时才 commit/push；不发布、不开 PR、不打 tag。

---

## 10. 完成定义（Definition of Done）

- [ ] 阶段二 schema 与迁移落地，幂等测试通过，团队分享不含密钥。
- [ ] 每条旧 preset 有 `connectionId`（ACP 与旧 hosted 除外），`AIPreset.apiKey` 为空。
- [ ] 两个 custom 连接生成两条独立 Pi route，endpoint/key 不串线。
- [ ] 7 个 providerConfig 调用点统一走 resolver，缺配置 fail closed。
- [ ] `pi_set_model` 与热切换比较包含 connectionId。
- [ ] 每日总结不依赖产品 token，不写 `enhancedAI`、不改模型名、工作目录在 active data dir 下。
- [ ] Connections 面板可新增/编辑/测试/删除连接，模型可发现或手动录入，被引用连接不可删。
- [ ] preset 只能绑定已启用模型，失效引用有修复入口。
- [ ] 10 个厂商模板可用，映射测试通过，无新增重复 adapter。
- [ ] `bindings:check`、`typecheck`、聚焦 Vitest/Rust、E2E、browser mock 全部有真实记录；未运行项如实标注。
- [ ] 录制、暂停/过滤、SQLite 单写者、PII、密钥与团队分享安全未被削弱。

---

## 11. 本计划未覆盖（另立规格）

- Workflow `intelligent`/`assistant` 的硬编码 Cloud。
- `src-tauri/src/suggestions.rs`、`workflows_runtime.rs`。
- Pi/ACP web-search、本地代理、视频 CLI、`SCREENPIPE_API_KEY` 注入。
- `crates/screenpipe-core/src/agents/pi.rs`、CLI/Pipes 的默认值与连接合同。
- STT/TTS、同步、账号和其他云服务。
- 共享 `models.json`/`auth.json` 历史 Cloud 条目清理。
