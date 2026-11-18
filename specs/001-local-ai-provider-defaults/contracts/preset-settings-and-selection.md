# Contract: 桌面配置、选择与修复

**状态**：设计合同，尚未实施。对应 FR-001–FR-008、FR-010。状态定义以 [data-model.md](../data-model.md) 为准；执行以 [桌面派发合同](desktop-provider-dispatch.md) 为准。

## 模式与默认值

桌面所有构建使用同一套未配置种子与 Provider 规则，不按 `LOCAL_EDITION` 或 managed 状态分流。设置读取失败时不播种或保存 AI 默认、不请求 Cloud 目录；显示加载/设置错误，不阻塞已经授权的录制与查询。组织策略仍由现有 Module 负责企业功能与设置展示，不新增 IPC、缓存或权限豁免。

桌面新装与确实缺失列表采用 `local-ai` 未配置项。`SettingsStore::default()` 直接构造该未配置项；`init_store` 的缺项回填复用同一构造，不查询运行时模式。前端默认、normalize、登录、旧 Pi 迁移、模型升级、reset 与跨窗口事件都不能重新播种 Cloud，也不能替换已保存的 prompt、ID、限制或其他字段。已持久化 Cloud 不被当作缺项重写。

前后端共享 `fixtures/local-ai-provider-cases.json` 合同 fixture（相对本规格目录，实施阶段创建）。它只含合成设置和预期分类，不含真实 key、用户数据或新增的产品存储 schema。

## Provider 的无损表示

原生采用以下确定方案，避免只读 raw JSON、下一次 typed 保存又丢失原值：

- `AIPreset.provider` 改为 `Option<String>`，使用字段级 `#[serde(default, skip_serializing_if = "Option::is_none")]`。未知字符串直接保留；缺失或 null 视为未提供，得到 None，保存时省略该键。不使用 `AIPreset::default()` 中的 Cloud 字段代填。数字、对象、数组等结构错误仍按既有读取错误处理，不把任意 JSON 合法化。
- 执行路径将 provider 字符串解析到现有已知 Provider 规则；原 `AIProviderType` 改为内部解析/构造 enum（不再作为 AIPreset 序列化类型），已知值和旧 alias 在执行时继续识别。非已知字符串保留在 preset 字符串中，不能仅因 UI 联合类型不认识就 normalize。其他 AIPreset 字段沿用现有默认；不为了阻断执行而清空 model/url/key。
- specta 对 AIPreset 导出可缺失的 `provider?: string | null`（以实际 generator 输出为准），由 `Option<String>` 直接描述 JSON wire，不再由原 Provider union 限制。前端消费无损 wire 类型，支持的 Provider 仍由现有选择列表和运行时校验限定；未知值可以被展示/保留，但不能提交为可执行选择。先迁移全部原生消费点及测试构造，再官方生成/检查绑定；完成必要的 TS 类型适配后运行 typecheck，不用强制断言或补 Cloud 值掩盖类型错误，不手改绑定。
- 前端读取用保留原字符串/缺失字段的 preset 表示；用于选择卡片的支持列表仍是已知 Provider 集合。unsupported 值显示待修复与原标识，不通过 UI 默认值改成 OpenAI/custom/Cloud；标识作为普通文本显示，不拼进日志或 HTML。
- `sanitize_legacy_fields` 保留其他既有迁移与窄范围 orphan ACP 修复，停止 unknown→custom 的持久化改写。先完成已有 ACP 修复，再判断剩余 unsupported 值。上述无损编解码不按模式分支，避免 `SettingsStore::get` 与 `app_mode::is_managed` 重入；桌面是否可执行由派发处判定。

读取、保存无关设置、编辑另一 preset、last-good 恢复四条路径都必须保留 unsupported 原值和缺失状态。健康判定仍检查非空数组/组织策略，不因单项 Provider 未支持就把整份设置视为损坏。所有桌面 raw Pi 适配器（含 managed 与 LegacyBackground）都先校验原 provider，不再把未知值映射为 custom 或把缺失值映射为 Cloud；只保留已知值与旧 alias 的识别，Cloud alias 仍拒绝。有效 ACP 及独立 CLI/core PiExecutor 的执行合同保持；需要类型适配时不得持久化覆盖原值，也不得改变它们的选择规则。

## 保存与执行

| 操作 | 合同 |
|---|---|
| 保存桌面 `local-ai` 未配置项 | 允许空 endpoint/model、无 key；跳过连接测试；不可执行 |
| 保留旧 Cloud/unsupported 项并关闭编辑 | 无需联网；取消不写，保存其他设置不重写该项 |
| 修改为有效配置 | 沿用现有各 Provider 字段规则和连接测试规则，保留原 ID、prompt 与未编辑字段 |
| 连接检查 | 先检查字段并按 Provider 规则解析实际 endpoint；Cloud/unsupported/失效引用及任何 Provider 命中已知托管网关 origin 时均不发请求；失败使用脱敏分类 |
| 模型发现 | 使用同一有效 endpoint/origin 检查，只在所选 Provider 的有效目标上执行；手动输入模型仍可用；发现结果不等于分析成功 |
| 无 key 本地配置 | 不要求填写或保存占位 key；实际 Pi adapter 兼容机制见派发合同 |

`usePiModels` 不再请求托管 `/models`，返回稳定的空目录形态。Cloud 新建选择卡在所有构建都不可选，但已有 Cloud 条目仍显示、可修复。两个 preset 编辑入口都适用：设置页与 `components/rewind/ai-presets-selector.tsx`，包括 ACP 不可用时原有自动选 Cloud 的分支。

## Chat 选择

- 有 active/saved `presetId` 时必须按该 ID 解析；找不到就待修复，不选默认项/首项。
- 没有历史选择时仅采用唯一明确默认项；没有或多个默认项时给设置指引。默认未配置可以被选中，但不能发模型请求。
- React lifecycle 与交互式原生 `chat_control` 使用相同规则。后台 Pipe/Activity 保留 default/first 选择，但同样不能派发 Cloud。
- 编辑选中项后保持身份；endpoint/key/prompt/limits 变化走既有重启流程。单纯 provider/model 热切换仍须通过原生检查。

## 每日总结选择与同意

桌面每日总结显示并使用唯一明确默认 preset，不调用 `pickPipePreset`，不把模型变成 `auto`，不要求 Screenpipe 产品 token。Pipe 安装保留原选择规则。

没有有效配置时先给设置入口，不显示购买/登录为修复办法。有效配置尚无 Enhanced AI 同意时，复用现有对话框取得本次生成同意，文案说明使用所选 Provider、相关上下文将被发送到该目标；仅执行本次生成，不写 `enhancedAI=true`，不调用 `setEnhancedAiSuggestions`。已有同意与本地缓存沿用。

触发、确认、认证失败后的重试、运行时重试、取消后再生成都遵守这一规则；未获得本次同意的操作不能通过重试分支绕过，也不能顺手开启独立建议。无持久同意时后续点击可能再次确认，按钮称“生成本次总结”，不承诺开启全局功能。

`runDailySummaryWithPi` 的工作目录复用 Provider 方案：现有原生 `getActiveDataDir()` 返回当前录制数据目录，在其下保留原有摘要工作子目录名。`getScreenpipeBaseDir()` 返回存放 store.bin 的设置基目录，自定义录制目录下二者可以不同，不互相替代或兜底。取得活动目录失败时返回安全设置错误，不回退真实 home；不移动设置、既有摘要缓存或历史产物。验证默认目录、自定义录制目录和隔离实例的实际解析路径，其他 home 用途不做全仓重构。

## 用户可见状态示例

以下是设计用 ASCII，实施后的浏览器截图另留验收证据：

```text
首次进入：AI 未配置
  [配置模型]                         录制与历史查询可用

遗留配置：Screenpipe Cloud · 需要修复
  [编辑原配置]                       原 ID / 角色 / 限制保留

配置完成：默认 · 我的本地模型 / selected-model
  Chat [发送]                        每日总结 [生成]
```

新增文案沿用现有可访问控件、焦点/键盘语义与 i18n 包装；补本地 zh-CN catalog，以 cached 模式生成，不触发外部自动翻译。
