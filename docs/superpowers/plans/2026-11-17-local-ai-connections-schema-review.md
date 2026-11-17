# 阶段二持久化 Schema 建议（简化评审稿）

> 本文只提建议，不做决定。阶段二是决策门槛：前端与 Rust 读写方评审通过、待拍板项有结论前，不实现存储迁移。
>
> 依据计划：`docs/superpowers/plans/2026-11-17-local-ai-connections.md`「阶段二」。基于 Screenpipe `ff559ab876887780724f7c2a149d3773b54d7952` 的源码核查；未运行应用，未发起供应商请求。
>
> 原计划的全局约束写有“组织托管行为保留”（计划文档 :15-16，阶段一多条验收项同样如此）。用户已决定评估移除团队分享与企业策略，该约束实质上已被取代；**计划文档本身待更新，不在本稿处理**。

## 0.5 外部依赖与触发条件（随移除评估结论更新）

本稿当前按“两个 feature 保留、本地个人版不激活”撰写。另一个 Agent 正在评估移除它们；以下位置会在移除决定落地后失效或变成硬约束，**届时再改本稿正文，现在不动**。

| 本稿位置 | 依赖的现有行为 | 源码锚点 | 若移除会怎样 |
|---|---|---|---|
| §0.3、§3 | 团队分享 `ai_provider` 路径存在但本地版不显示 | `components/settings/ai-presets.tsx:2144,2198,2202`；`lib/hooks/use-team.ts:18,125` | 移除范围**仅限 `ai_provider` 分享路径**。`useTeam` 同时服务 `pipe` 分享（消费方 `components/settings/pipes-section.tsx:1505`），不能顺手删整个 hook。本稿 §3“完全不动”在移除后改为“已移除，无需考虑”。 |
| §0.4、§5 | 企业策略的 AI preset 子集存在（`enterpriseAiPresetPolicy` + `AIPreset.enterprise_managed`） | `lib/hooks/use-enterprise-policy.ts`；`lib/enterprise-ai-preset-policy.ts`；`src-tauri/src/store.rs:1788,1811` | 本稿只依赖**策略中的 AI preset 子集**，不依赖录制策略、应用更新策略、pipes、section 隐藏/锁定等其他部分。移除整个企业策略时，只需确认这个子集被删除；`enterprise_managed` 字段（默认 false）需明确处置：丢弃、忽略、还是保留为未识别 extra，否则旧 settings 反序列化会出问题。 |
| §0.4、§5 | 不升 version、不破坏 `version == 2` 健康判定 | `src-tauri/src/store.rs:345`（另有 `:2892`、`:2915` 使用同一字段） | **硬耦合**：`store_json_has_presets` 把 `enterpriseAiPresetPolicy/version == 2` 当作健康信号。若该字段被移除，这个豁免口随之消失，§4“保留一条非空未配置 preset”从推荐方案变成**唯一可行解**。§5 中“不升 version、只保证不破坏 version == 2”整段作废。 |
| §1 迁移 | 旧 preset 可能带 `enterpriseManaged` | `src-tauri/src/store.rs:1788` | 迁移映射需说明对这些旧字段的处置，见上一行。 |

## 0. 简化前提（已核实的事实）

1. **密钥加密已经存在且默认开启。** `encryptStore` 默认 `true`（`lib/hooks/use-settings.tsx:877`），`privacy-section.tsx` 有开关，`src-tauri/src/store.rs` 有 `.encrypt-store` flag。不需要设计新的密钥管理机制。
2. **不需要 SecretStore 引用层。** `apiKey` 从 `preset.apiKey` 挪到 `connection.apiKey`，两者都在同一份 settings、同一个 store.bin、同一次原子写里。不存在跨存储复制，所以不需要 `credentialRef`、SecretStore key 命名、`set → get` 两遍确认、独立 marker。
3. **团队分享是联网账号 + team admin 才激活的能力，本地个人版碰不到。** 按钮只在 `isTeamAdmin && !readOnly` 时显示（`components/settings/ai-presets.tsx:2144`），`isTeamAdmin` 要求 `team.team && team.role === "admin"`（:2198），API 在 `https://screenpipe.com/api/team` 且需要 `settings.user.token`（`lib/hooks/use-team.ts:18,125`）。写出的 `ai_provider` 配置还没有消费方（只有 `config_type === "pipe"` 被读回，`components/settings/pipes-section.tsx:1505`）。本期完全不动它；本地版不显示、无消费方，修密钥泄露另案处理。
4. **企业策略是构建标记 + 联网认证才激活的能力，本地个人版构建恒不启用。** `isEnterprise` 来自 `isEnterpriseBuildCmd()` 的 `enterprise-build` 构建标记（`lib/hooks/use-is-enterprise-build.ts:83`），普通/本地构建返回 false，代码注释明确 consumer builds 不发 Rust 命令、不联网；企业构建还要过账号或 license 认证、每 5 分钟拉策略。`isManagedDeployment = isEnterprise`（`lib/hooks/use-managed-policy.tsx:46`）。本期不新增 `managed_connections[]`、三态 `state`、credentialCommitment，不升 version，只保证新 schema 不破坏 `version == 2` 的健康判定。
5. **已有的诚实风险：** 用户手动关闭 `encryptStore` 时 `apiKey` 会明文落盘——这是现状 `preset.apiKey` 就有的行为，不是本方案引入的新风险，不在阶段二解决。

## 1. 持久化结构：就是一份 JSON

在 settings 下新增 `settings.aiConnections`，以稳定 `connectionId` 为键的 map（前端 owner = `useSettings`，走现有 store 写路径）：

```ts
aiConnections: {
  [connectionId: string]: {
    connectionId: string;            // 稳定 ID，例 "conn:preset_default"
    vendor: string;                  // 厂商名，只用于展示/模板，不参与路由
    protocol: string;                // "openai-chat" | "ollama" | ... 决定适配器
    endpoint: string;                // Base URL
    apiKey?: string;                 // 直接内联，由既有 encryptStore 保护
    models: Array<{
      modelId: string;               // endpoint-facing ID
      enabled: boolean;
      contextChars?: number;
      maxTokens?: number;
      capabilities?: { image?: boolean; tools?: boolean; reasoning?: boolean };
      verified: boolean;             // 默认 false；发现只给候选
    }>;
  };
}
```

- 模型目录**嵌套在连接里，只存一份**；不另建顶层集合。
- `AIPreset` 保留 `id` / `prompt` / `defaultPreset` / `maxContextChars` / `maxTokens`，新增 `connectionRef: string | null`、`modelRef: string | null`；旧 `provider` / `url` / `model` / `apiKey` 保留为 nullable 读兼容字段并标 deprecated。运行时优先用新引用；65 个文件引用 `AIPreset`，扁平结构不能一次拆掉。
- **route ID 从 `connectionId` 确定性派生**（如 `route_<sanitize(connectionId)>`），不用 `provider` 字符串——多个 custom 连接都叫 `"custom"`，固定 route 会互相覆盖。这是"两个自定义连接互不覆盖"的关键。

## 2. 迁移：一次 map，不做两遍

- 每个旧 preset 生成一条连接，`connectionId = "conn:" + preset.id`；把旧 `url / model / apiKey / provider` 原样搬进新连接。
- **默认不合并**：endpoint 或 key 不同就各建一条；endpoint 和 key 都相同才允许 dedupe。
- **幂等靠 get-or-create**：`connectionId` 已存在且已有 `models` 就跳过，不需要独立 marker 字段。
- **Gemini 特例**：`isGeminiPreset`（`lib/utils/gemini-preset.ts:8`）靠 `provider === "custom"` + 精确 URL 判定，迁移时把 URL 逐字写进 `connection.endpoint`，v1 不改成正式 `gemini` provider。
- **ACP / chatgpt / ollama / cloud**：ACP 保持 `connectionRef: null` 走独立路径；`native-ollama` 建无 key 连接；`screenpipe-cloud` 保留托管语义；`openai-chatgpt` 是 OAuth 特案，v1 可保持原字段不动，只迁其他 provider。

## 3. 团队分享：本期完全不动

`sharePresetToTeam`（`ai-presets.tsx:2202`）是 team admin 才显示、依赖 screenpipe.com 账号的联网功能；本地个人版不显示，`ai_provider` 配置也没有消费方。本期不修改、不加白名单模块、不加剥 key 代码——避免动共享代码库里本地版用不到的路径。它把 key 写进分享 payload 的问题另案处理。注意：`useTeam` hook 同时承载 `pipe` 分享（有消费方），移除评估只针对 `ai_provider` 路径，不要删整个 hook。

## 4. 空 setup 与 store 健康

**沿用阶段一方案：保留一条非空"未配置" preset**（endpoint/model 空、无 key，运行时给可操作错误），健康规则一行不改。

这样不用动 `store_json_has_presets`（`src-tauri/src/store.rs:345`）、`normalizeSettingsArrays`（`use-settings.tsx:930`）、`assertValidAiPresetUpdate`（`use-settings.tsx:945`）这三道 2026-06-11 设置被清空事故后加的恢复防线。零 preset 合法化需要产品明确要求后再单独评估。**若企业策略被移除，`enterpriseAiPresetPolicy/version == 2` 这个健康豁免口随之消失（见 §0.5），本方案从推荐变为唯一可行，不要再考虑允许空 preset。**

## 5. 本期明确不做

- 不引入 SecretStore 引用层、key 命名规范、两遍确认迁移。
- 不修改团队分享任何代码（本地版不显示、无消费方；密钥泄露问题另案）。
- 不修改企业策略任何代码；不升 version。
- 不修改 `encryptStore` 默认值与隐私设置。
- 不改 standalone CLI 与组织托管行为。

## 6. 待拍板

1. `connectionId = "conn:" + preset.id` 这个派生规则可以吗？还是想要独立 UUID？
2. `apiKey` 内联在连接 JSON（由既有 encryptStore 保护），确认接受吗？
3. Gemini / openai-chatgpt 按上面 v1 特案处理，可以吗？

## 7. 验收清单

- 一次 map 迁移：旧 preset 的 id、prompt、限制保留；重入不重复建连接、不覆盖新输入。
- 两个 endpoint/key 不同的 custom 连接各自独立 route，互不覆盖（阶段三验证）。
- 未声明能力不标 verified；有意未配置 preset 可跨重启保存，损坏设置仍能从 last-good 恢复。
- 聚焦测试：
  ```sh
  cd apps/screenpipe-app-tauri && bun x vitest run lib/ai-preset-deletion.test.ts
  cd apps/screenpipe-app-tauri && bun run test:tauri store_json_has_presets_rejects_empty_or_missing
  ```
