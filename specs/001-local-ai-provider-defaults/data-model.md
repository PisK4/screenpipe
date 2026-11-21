# Data Model: 本地 AI 配置状态

**原始研究基线**: `3adbad2b958e74407e0b5bd8ec4604877180246d`
**连接基线**: Provider merge `dee87bb405f9e14409c6613a8901bc33d33904e9`；决定 A 修订观察点 `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e`（2026-11-18）。
**对应**: [spec.md](spec.md) FR-001–FR-010；技术依据见 [research.md](research.md) R11。采用既有模型不表示实现已验收。

沿用 `Settings.aiPresets` 与 `Settings.aiConnections`；preset 经 `connectionId` 引用连接，以 `model` 选择连接内模型。不新建第二套 schema、密钥仓库或迁移版本。配置状态与调用用途在运行时派生。

## AI preset

| 字段 | 含义与本轮规则 |
|---|---|
| `id` | 稳定引用身份；修复/迁移不变，新装未配置项为 `local-ai` |
| `provider` | Rust wire 已由 T004 改为 `Option<String>`：known/unknown 原样保留，缺失/null 为 None 且省略序列化，typed/plugin 保存证据见 acceptance §9.4；生成绑定待 T009。执行目标仍须补齐：未绑定旧项缺失/未知时待修复；完整有效绑定不因旧 provider 缺失/null/未知而失败。显式旧 Cloud/hosted alias 仍拒绝，有效 ACP 先分流 |
| `connectionId` | 既有可选引用；绑定后 connection 是连接信息唯一来源。引用缺失/失效不能回退到旧字段或其他项 |
| `model` | 对应连接内 `AIModelEntry.id`，必须存在且 `enabled=true`；不按套餐改为 `auto` |
| `url`、`apiKey` | 遗留兼容字段/迁移输入；不覆盖已绑定连接。成功同批迁移后旧 `apiKey` 清空，`provider/url/model` 保留 |
| `prompt`、`defaultPreset` | 角色提示与明确默认选择；迁移不变。每日总结要求恰好一个默认项 |
| `maxContextChars`、`maxTokens` | preset 级预算兜底；不因回填重写，不自动复制成 model 显式 options |
| `enterpriseManaged`、`acpAgent` | 保留组织来源、ACP adapter/认证/权限合同；组织来源不豁免 raw Pi Cloud 拒绝 |

新装路由字段：

```json
{
  "id": "local-ai",
  "provider": "custom",
  "connectionId": null,
  "url": "",
  "model": "",
  "apiKey": null,
  "defaultPreset": true,
  "enterpriseManaged": false
}
```

`aiConnections` 初始为空；不得为种子自动创建可执行连接或选择模型。新项沿用 prompt/limits 默认规则。个人设置保持至少一个 preset，组织策略 v2 的空列表例外不变。只有明确的 `local-ai` 未配置形态可保存空 endpoint/model 并跳过连接检查；保留无效旧记录不等于允许执行。

## AI connection 与模型目录

| 既有字段 | 含义与约束 |
|---|---|
| `AIConnection.id` | 稳定、唯一的连接身份；既有迁移生成 `conn:<preset.id>` |
| `name`、`vendor`、`createdAt` | 展示/来源元数据，不授予派发许可；不因普通保存改变 |
| `protocol` | 已支持 `openai-completions`、`openai-codex-responses`、`anthropic-messages`、`gemini`、`ollama`；本轮不扩协议 |
| `endpoint` | 显式目标；必须为带 host 的绝对 HTTP(S) URL，允许 API 路径；执行前检查最终 origin |
| `apiKey` | 可选 Provider 凭据。Anthropic/Gemini 需 key；OpenAI-compatible/Ollama 允许无 key；ChatGPT OAuth 保留独立凭据来源 |
| `models` | 嵌套 `AIModelEntry[]`，preset 的模型必须存在且显式启用 |
| `AIModelEntry.id`、`enabled` | 模型标识与执行开关；失效/禁用时不选其他模型 |
| `maxTokens`、`maxContextChars`、`supportsImages`、`source` | 既有模型 options/来源；本轮不扩目录能力。限制按 model → preset → 既有 base/default 解析 |

`resolvePresetConnection()` 返回同一连接与模型；`buildPiProviderConfigFromPreset()` 从该结果生成快照，固定 `connectionId/protocol/url/apiKey/model` 与有效 limits。兼容 `provider` 由协议映射保持自洽，不能让旧标签改变目标。已有 `PiProviderConfig.connectionId/protocol` 是基线字段，`PiStartScope` 不进入 IPC。

## 既有迁移与数据保护

复用 `migrateAiConnections()`，不新增第二条迁移。下述不变量需 T019 证明；当前实现存在的碰撞/持久化差额不能由采纳 A 自动视为通过。

1. 缺失/null 连接集合初始化为空；仅受支持、尚未绑定的旧 preset 进入迁移。ACP、旧 hosted 与未知/缺失 provider 保留，旧 alias 按既有识别路径处理，不凭空生成执行连接。
2. 映射：`openai/custom → openai-completions`，`openai-chatgpt → openai-codex-responses`，`anthropic → anthropic-messages`，`native-ollama → ollama`。每项单独连接，不按 endpoint/key 自动合并。
3. 旧非空模型建立 `enabled=true, source=manual` 条目；空模型保留空目录。仅 trim 模型用于目录/解析，不默默改变 preset 身份或选择；不把 preset limits 固定成 model options。
4. 连接新增、preset 绑定、旧 key 清空经同一既有设置写入口持久化。成功后凭据在 connection，旧位置为空；保存失败不得只持久化删除旧 key，重启读取最后完整状态。读取/写入入口调用同一迁移，第二次运行无新增、无覆盖、无重复清空。
5. 已有 `connectionId` 的项及已有连接均不覆盖。`conn:<id>` 已存在但 preset 未绑定时，必须确认目标数据/凭据与迁移输入一致才可复用；不一致就保留原 key、原连接和未绑定状态，报告待修复。不得用现存但不同 key 的连接替换原凭据。
6. 迁移只改变声明的连接集合、绑定和 key 位置；ID/default/prompt/model/limits/组织标记/ACP 与无关设置保留。普通 preset 编辑不顺带修改共享 connection；显式编辑共享连接应显示其引用关系。

## 派生配置状态与选择

| 状态 | 判定 | 分析行为 |
|---|---|---|
| 未配置 | `local-ai`，无绑定、空模型/endpoint、无 key | 可保存编辑，给设置入口；不准备目录或启动 Pi |
| 待修复 | 显式 Cloud/旧 hosted alias、未绑定旧项的 provider 缺失/未知、preset 选择失效、默认歧义、连接缺失、不支持协议、endpoint 无效、缺协议必需凭据、模型缺失/禁用或迁移冲突 | 保留原值并定位修复项；不发请求、不挑其他项 |
| 可执行 | preset 身份有效且非显式旧 Cloud，连接、启用模型、endpoint、协议及凭据来源通过（旧 provider 缺失/null/未知不覆盖有效图）；ACP 满足独立 adapter 合同 | 使用同一解析快照；认证/可达性仍可能失败 |

连接 resolver 错误为 `missing_connection`、`missing_model`、`disabled_model`、`missing_endpoint`、`missing_credential`、`unsupported_protocol`；URL/网关和 preset 选择检查继续在各自边界执行。已有绑定即使失效也不能走 legacy fallback。只有真正未迁移的兼容入口可沿用原 Provider 默认 endpoint，不能把空 connection endpoint 视为默认地址。

Chat 有 active/saved `presetId` 时精确查找，失效则待修复；没有历史引用才采用唯一明确默认项。每日总结使用唯一默认 preset 及其解析连接/模型，独立于 Pipe picker。Activity/首启/Workflow/Pipe 保留自身选择规则，但 raw Pi 同样拒绝 Cloud。

用户取消修复不写入；正常/异常重启重读已保存图。认证失败、超时、服务不可达不触发默认回填、快照恢复或换 Provider。修复后重试使用用户确认后的连接快照，不静默改目标。

## 运行时上下文与恢复

`PiStartScope::{UserPreset, LegacyBackground}` 仅由原生调用方传入，不序列化、不由 session 前缀或 IPC 指定。两种 scope 都执行桌面准入；scope/策略/有效配置进入 session 复用身份，ACP 单独处理。

- 沿用 `store.bin`、加密、串行写队列、last-good/previous；不增加 DB writer。unknown provider 无损表示不使整份设置损坏，结构错误/截断/解密失败仍走原保护。连接 protocol 未支持/缺失时不可为完成 typed 读取而删除含 key 的连接再保存；若当前类型无法表达，安全读取失败/恢复也必须保留原文件和完整快照。resolver 的 unsupported fixture 是对抗性运行态输入，不表示未知协议已成为合法 typed 存储或新增协议。
- 恢复 pre-migration 快照可安全重跑既有迁移；post-migration 快照保留图与凭据，不恢复旧字段来掩盖失效绑定。未配置非空列表仍是健康状态。
- 旧版可能只读 preset key、不认识连接，或把 unknown/空配置回退 Cloud。JSON 可读不保证功能与凭据兼容；回退先停用分析入口并确认目标版本，不自动把 key 搬回旧位置，不删除快照或清目录。
- raw Pi 分析不新增/清除共享 Pi Cloud auth；独立 ACP 等仍保留原凭据用途。迁移与证据不访问全局 auth/生产凭据；只比较合成 key 保真，不输出真实值、可逆编码或含凭据 URL。
