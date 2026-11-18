# Data Model: 本地 AI 配置状态

**基线**: `3adbad2b958e74407e0b5bd8ec4604877180246d`
**对应**: [spec.md](spec.md) FR-001–FR-010；技术依据见 [research.md](research.md)。

本轮沿用 settings 内的 `aiPresets` 数组。没有新表、Connection 实体、密钥仓库或迁移版本；下面的状态与调用用途均在运行时派生。

## AI preset

| 现有字段 | 含义与本轮规则 |
|---|---|
| `id` | 稳定引用身份。已存在项修复时保留 ID；桌面新装未配置项为 `local-ai` |
| `provider` (`Option<String>`) | 现有 JSON 字符串 wire；known/unknown 原样保留，缺失为 `None` 且省略序列化字段；执行时才解析已支持集合 |
| `url` | Provider 的既有 base URL；custom 执行需绝对 HTTP(S) URL 与 host；允许合法 API 路径 |
| `model` | 用户选择的模型；必需时非空。不按产品商业分级改写为 `auto` |
| `apiKey` | 既有可选凭据；无密钥 Provider 不要求填写或持久化占位 key |
| `prompt` | 既有角色提示；编辑其他字段不能丢失或重置 |
| `defaultPreset` | 用户显式指定的默认项。桌面每日总结要求恰好一个默认项；多个默认属于待修复选择 |
| `maxContextChars`、`maxTokens` | 沿用既有存储、范围处理和执行预算，不因回填重写既有值 |
| `enterpriseManaged` | 既有组织来源标记；修复时保留，不豁免桌面 Cloud 拒绝 |
| `acpAgent` | 既有 ACP adapter、认证路由与权限设置；本轮保留 |

新装/缺项回填的路由字段为：

```json
{
  "id": "local-ai",
  "provider": "custom",
  "url": "",
  "model": "",
  "apiKey": null,
  "defaultPreset": true,
  "enterpriseManaged": false
}
```

新项采用现有 prompt 与限制默认规则；测试合同校验上述路由字段一致。设置必须保持至少一个 preset，组织策略 v2 已允许的空列表例外保持原样。只有明确的桌面 `local-ai` 未配置形态可以保存空模型/endpoint 并跳过连接检查；其他无效执行配置不得因为能存储而被视为可执行。

## 派生配置状态

| 状态 | 判定 | 允许操作 | 分析行为 |
|---|---|---|---|
| 未配置 | 桌面默认 `local-ai`，custom、空 endpoint/model、无 key | 保存、关闭、编辑；录制和查询继续 | 给出设置入口；不准备模型目录或启动 Pi |
| 待修复 | 桌面 Cloud/旧 pi；Provider 缺失或未知；选择失效；模型缺失；custom URL 不合法；默认选择歧义 | 查看原值、显式修复、取消编辑；保留其他设置 | 返回安全配置错误，不挑另一项 |
| 可执行 | 选择身份有效，Provider 受支持，模型/endpoint 满足各自规则；ACP 满足既有 adapter 合同 | 发起分析、编辑；连接检查可单独执行 | 按选择派发；Provider 的认证与可达性仍可能失败 |

认证失败、超时、模型不存在或服务不可达是一次操作的失败，不是设置损坏；不会触发默认回填、快照恢复或 Provider 替换。连接检查通过和模型列表发现都不改变“真实分析是否完成”的证据状态。

## 状态转换

| 事件 | 前置状态 | 结果与写入 |
|---|---|---|
| 桌面新装或确实缺失列表 | 无配置 | 生成未配置项；组织空列表例外保持；不改变采集授权 |
| 读取旧 Cloud / 恢复 Cloud 快照 | 任意 | 原条目成为待修复；不改 ID、模型、key 或其他项 |
| 用户编辑并保存有效 Provider | 未配置/待修复 | 当前项成为可执行；保留 ID、角色及未编辑字段 |
| 用户取消修复 | 待修复 | 不写入；本地功能继续 |
| 已有选择的 ID 不再存在 | 任意 | 待修复选择；不得解析到默认项或首项 |
| 第一次打开没有历史选择的 Chat | 无历史引用 | 仅采用唯一明确默认项；默认未配置则显示未配置 |
| 正常/异常重启 | 已保存状态 | 重读同一状态；仅损坏文件走既有恢复 |
| Provider 请求失败后重试 | 可执行 | 相同 Provider 与模型；用户修复后按新配置发起，不切到 Cloud |

## 选择与关系

- Chat 的 active preset / 已保存 `presetId` 引用 `AI preset.id`。区分“没有选择过”和“曾经选择的 ID 失效”。前端与交互式原生 Chat broker 一致处理。
- 桌面每日总结引用当前唯一 `defaultPreset=true` 的项，并显示其名称/模型；不复用为 Pipe 安装选择而设计的 `pickPipePreset`。
- Activity、首启总结、Workflow 与 Pipe 保留其独立选择规则；其桌面 Pi 派发同样不能使用 Cloud，产品替代体验另案。

## 运行时上下文

`PiStartScope::{UserPreset, LegacyBackground}` 只由原生调用方传递，不序列化，不从 `sessionId` 前缀推导，也不能由 IPC 调用者指定。两种 scope 都执行同一桌面 Provider 准入（拒绝 Cloud、未知、坏配置），区别在错误分类与选择规则；ACP backend 单独处理。scope 与生效策略加入 session 复用身份，防止同一 ID 复用不同用途留下的子进程。

`PiProviderConfig` 沿用现有字段和 IPC JSON 形状。持久化 `AIPreset.provider` 采用字段级默认的 `Option<String>`：未知字符串原样读写，缺失/null 为 None 且序列化省略该键，数字、对象、数组等结构损坏仍返回读取错误。前端保留原值，执行解析使用已知 Provider 集合；生成绑定随 Rust 同步，详见 [配置合同](contracts/preset-settings-and-selection.md)。这使缺失值可被识别为待修复，避免经默认反序列化变成 Cloud。

## 持久化与恢复不变量

1. `store.bin`、last-good / previous snapshot、加密与串行设置写队列沿用现有机制；不增加 DB writer。
2. 未配置项是非空列表中的合法持久状态；不修改 `store_json_has_presets` 的健康定义以接受损坏文件。
3. 未支持值、旧 Cloud、有效 preset 和无关设置不能因普通读写丢失。保存其他设置时也要证明这些条目保留。
4. 桌面 raw Pi 分析不新增/清除共享 Pi Cloud 认证；原有文件条目保留给 ACP 等独立路径。raw Pi 派发不能因条目存在而获准使用它。
5. 本轮不迁移凭据。证据仅比较凭据保留结果，不输出值、其可逆编码或含凭据的 URL。
