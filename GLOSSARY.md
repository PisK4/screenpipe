# Screenpipe 产品与 AI 配置

本上下文描述 screenpipe 桌面端的 AI 能力：用户如何选择模型、绑定自己的 Provider、以及哪些分析请求在什么范围内执行。

**语言约定**：主词条使用项目里已有的写法，不新造译名。代码标识符、文案与文档使用同一主词条；`_Avoid_` 列的是需要停止使用的说法。

## 产品范围

**Agent Infra**：
本 fork 的长期方向：本地采集与索引的数据通过 HTTP、CLI、MCP 供外部 Agent 使用，同时保留自选 Provider 的内置 AI。
_Avoid_: Context layer, 本地 AI Infra, 基础设施

**local edition（本地个人版）**：
不依赖产品账号与商业门禁，即可录制、查询并使用内置 AI 的桌面构建形态。
_Avoid_: 本地版, 社区版, 免费版

**本地全开放版**：
specs/001 所属的产品阶段：解除桌面 AI 的托管默认值与隐式回退，覆盖所有桌面构建（all-build local AI）。
_Avoid_: 本地个人版（指阶段时）, 本地 AI Infra

**managed 构建**：
由组织策略管理的桌面构建形态，与 local edition 相对。
_Avoid_: 企业版, 托管模式

## AI 配置

**AI preset**：
一种 AI 使用角色，保存名称、prompt、模型选择、默认标记与所绑定的 connection。
_Avoid_: Provider, 模型配置, AI 设置项

**AI connection**：
用户自带的一个模型服务目标，保存 protocol、endpoint、凭据与模型目录。
_Avoid_: Provider, 供应商, 渠道, API 配置

**connection protocol（连接协议）**：
AI connection 与模型服务之间实际使用的线协议。
_Avoid_: provider type, API 类型, provider

**provider**：
旧 preset 中表示执行后端的字段。决定 A 之后它只是迁移输入，不再是配置的权威来源。
_Avoid_: 用它指 AI connection, 供应商, 渠道

**配置状态**：
一个 preset 与 connection 组合的可用性，只有三种：未配置、待修复、可执行。
_Avoid_: 空配置, 无效配置, 不可用, 已启用

**连接迁移**：
把旧 preset 的 provider、endpoint 与凭据转换为 AI connection、并让 preset 绑定的唯一过程。
_Avoid_: 数据迁移, 凭据迁移, schema 升级

## 分析执行

**分析操作**：
用户在前台主动发起的一次 Chat 或每日总结请求。
_Avoid_: AI 调用, 模型请求, 推理调用

**每日总结（daily summary）**：
由唯一默认 preset 驱动的产品内摘要分析，属于分析操作。
_Avoid_: 日报, 总结任务, 自动摘要

**interactive Pi（交互式 Pi）**：
raw Pi 中由用户在 Chat 或每日总结里直接触发的执行路径。
_Avoid_: 前台 AI, 内置 AI

**raw Pi**：
桌面应用内经 Pi 派发的全部执行路径，含交互 Chat、每日总结、Activity、首启总结、Workflow 与定时 Pipe。
_Avoid_: 桌面 Pi, 内置 AI

**PiExecutor**：
core 层的独立 Pi 执行器，服务桌面 Pipes 与 standalone CLI；不受桌面 raw Pi 的托管拒绝约束。
_Avoid_: 后台 Pi, 独立 Agent

**ACP**：
Agent Client Protocol 的接入层。ACP preset 的模型调用归该 Agent 自己，不经过 AI connection。
_Avoid_: Agent Provider, 编码 Agent 配置

**Screenpipe Cloud（托管推理）**：
由 Screenpipe 运营方提供的模型推理与模型目录服务。本 fork 的桌面执行链不再使用它。与音频转写引擎的同名值不是同一概念。
_Avoid_: screenpipe-cloud, hosted, gateway, Cloud, hosted inference, 托管模型

**hosted alias（旧托管别名）**：
旧设置中以编码 Agent 名称（`pi`、`opencode`、`claude-code`）表示的 provider 值，语义是 Screenpipe Cloud，不是独立 Provider。
_Avoid_: 旧 Cloud, legacy alias

**已知网关 origin**：
配置的 endpoint 经规范化后与 Screenpipe Cloud 同源。这是 endpoint 层面的拒绝条件，与 provider 字段无关。
_Avoid_: gateway, 托管 URL, hosted endpoint

## 代码标识符对照

| 主词条 | 代码 / 持久化标识 |
|---|---|
| AI preset | `AIPreset` |
| AI connection | `AIConnection` |
| connection protocol | `AIConnectionProtocol` |
| provider | `AIProviderType`（枚举）、`AIPreset.provider` |
| 配置状态 | 无单一标识符（`未配置` / `待修复` / `可执行`） |
| 连接迁移 | `migrateAiConnections()` |
| 每日总结 | `daily-summary-pi.ts` |
| interactive Pi | 桌面 `pi_start` / `pi_set_model` 的 UserPreset scope |
| raw Pi | `pi.rs` 的 `build_models_json*` / `pi_start_inner` 路径 |
| PiExecutor | `crates/screenpipe-core/src/agents/pi.rs` |
| ACP | `crates/screenpipe-core/src/agents/acp/` |
| Screenpipe Cloud | `screenpipe-cloud`（持久化枚举值）、`screenpipe`（Pi 配置内部键）、`use_screenpipe_cloud`（ACP 开关） |
| hosted alias | `pi` / `opencode` / `claude-code`（旧 provider 值） |
| 已知网关 origin | `validate_desktop_pi_provider` 的 forbidden origin 参数（计划中） |
