<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 遥测与外发通道复评

<!-- doc-covers: apps/screenpipe-app-tauri, apps/screenpipe-workflows-web, crates/screenpipe-engine, crates/screenpipe-core, crates/screenpipe-connect, crates/screenpipe-config, crates/screenpipe-audio, crates/screenpipe-redact, crates/screenpipe-secrets, crates/screenpipe-gateway, crates/screenpipe-telemetry-wire, packages/cli, packages/screenpipe-mcp, packages/sdk, packages/browser-extension, packages/ai-gateway, packages/ai-gateway-tail, packages/workflows-ui -->
<!-- doc-verified: 14ea890dc43d45e0c4fb915ac1de60944f239783 -->

**本轮按用户最新确认的边界复评：保留授权数据读入、本地存储、时间线及 Agent 的 Chat、日报、周报；允许用户自主配置并信任的远程 LLM Provider（BYOK），保留 Composio 集成及用户授权流程。** 移除遥测、官方日志上传、训练贡献、内容/凭据同步及限制本地能力的产品账号机制。不能仅因服务在云端、使用 OAuth 或经 Composio 取数就整体删除。

上一版把“本地优先”收紧为“必须纯离线”，现予纠正。用户选择的远程模型可处理任务所需上下文，Composio 可承担用户授权的数据连接；这两类用途与后台遥测、官方日志上传、训练贡献、同步和分享分开。当前经 Screenpipe 官方后端接入 Composio 的路径单独评估，不预先判删，也不承诺已有可直接替换的接入方案。用户选择可信服务商是产品信任决定，不等于本报告证明服务商绝不会泄露、留存或使用数据。

**本轮只重排报告中的处置结论和验收要求，没有删除、停用或迁移任何产品功能。** “移除”表示目标形态，实际删改范围、替代能力和数据迁移仍须另立有界规格；本次授权仅限文档，不接管 001/006 的实现或未提交文件。

## 0. 新边界与处置总览

### 0.1 允许什么、移除什么

| 规则 | 本轮边界 | 不能据此放行的情况 |
|---|---|---|
| R1 · 授权读入 | 保留邮箱、日历、文档等数据源的授权读取，也保留用户授权的 Composio 集成；允许为连接服务发送必要的认证信息和工具参数，权限与内容最小化 | 读取授权不等于允许上传无关录制、同步整库或训练贡献；Composio 的第三方连接服务与 Screenpipe 官方中转是不同依赖，后者见 C02 单独评估 |
| R2 · 本地底座与自选推理 | 采集、存储、检索、来源和报告留存在本地；Agent 可使用本机模型，也可使用用户自主配置并信任的远程 LLM Provider（BYOK）完成 Chat、摘要、报告、规划等任务 | 不把官方 hosted 默认、隐式转官方网关或静默更换 Provider 当作用户选择；本次允许远程 LLM 不自动批准独立的云转写、云脱敏、云 TTS 或远程 embedding 通道 |
| R3 · 移除非任务外传 | 移除遥测、官方日志上传、训练贡献、内容/凭据同步和云分享；保留本机文件导出。R1 的授权连接和 R2 的自选模型调用属于允许的任务用途 | BYOK/Composio 授权不延伸为后台同步、训练或分享授权；自有 SSH 主机、加密上传或点击“分享”仍不自动改变这些处置 |
| R4 · 无产品门禁 | 本地启动、录制、历史、查询、Agent 与报告不受 Screenpipe 产品账号、订阅、credits 或 entitlement 限制 | 数据源/Composio/模型服务所需的账号、授权、费用及限额与 Screenpipe 产品门禁分开；OS 权限、API 认证、真实磁盘/完整性和 PII 释放规则继续保留 |
| R5 · 联网分用途 | 授权连接、自选模型推理、必要认证与受控程序/模型下载分别评估；联网或内容出站本身不构成删除理由 | 不允许后台默认预热、下载统计和运行下载包后的未授权外发；下载与运行权限分开，runtime 只能按用户选择调用模型/连接服务 |

本轮“本地”指可信采集、持久历史、查询、任务编排和用户产物的底座，不要求模型及 Connector 必须纯离线运行。HTTP/CLI/MCP 可服务于用户采用远程 Provider 的 Agent，但仍须遵守访问认证、查询范围和隐私释放规则；不能借开放接口默认批量同步全部历史。局域网、自有服务器和云盘目录也不因属于用户就自动获准同步。

读取数据和远程推理都会产生必要的出站请求。按**接收方、任务目的、用户选择与数据范围**判断：授权的 Composio 读入和 BYOK 分析允许，后台统计、官方日志、同步、训练和分享不随之放行；不能只按 GET/POST 或“是否出机”裁决。

### 0.2 先看去留

| 能力或路径 | 新边界下的结论 | 对照编号 |
|---|---|---|
| 遥测、使用统计、归因、崩溃/行为日志上传 | **移除**发送及收集任务；保留最小本地故障诊断，不继续积累无用运营埋点 | T01–T08、D01–D05 |
| 原始采集、历史、时间线、来源回查、本地诊断 | **保留**，不为精简外发而降低持久性或安全规则 | D06、§9 |
| 数据源只读 Connector 与必要 OAuth | **保留能力及授权**；直连数据源和授权第三方连接服务分开记录，官方中转按各自条目评估；本地落库逐项核实 | C01–C04、§1.3 |
| Composio 集成及当前 Screenpipe 官方 MCP/代理 | **保留 Composio 集成和用户授权流程；官方中转单独评估，不预先判删**。是否需要改接及替代兼容性均待核 | C02 |
| Chat、日报、周报、会议总结、建议、LLM 规划 | **保留并接用户自选 Provider**，允许远程 BYOK；本地模型是可选后端，不是保留功能的先决条件；不扩大为独立云处理通道的批准 | A01–A05、A09 |
| 云脱敏、云转写、独立托管分类、云 TTS、训练贡献 | **维持原处置**：移除独立远程处理/上传链，所需本地替代先核；BYOK 不自动授权这些通道，Agent 经用户所选 LLM 的分类/规划见 A09 | A06–A11 |
| 账号/凭据/记忆/Pipe/整库跨设备同步，企业上传 | **移除**，包含用户自选 SSH 远端；旧数据取回与关闭队列先安排 | S01–S08 |
| 云分享、SOP 截图上传、团队托管 | **移除对应外传/托管路径**；现有本地文件、编辑和导出保留；未核字段仍标明 | C05–C07 |
| 连接器发邮件、Slack 发送、webhook 等写回动作 | **暂不纳入保留范围**，与只读采集分开；没有因“连接已授权”而获准保留 | C03 |
| 本机 memory 文件与本地桥 | **有条件保留**；用户选定的 Agent 可按 R2 使用远程模型，云盘/远程挂载同步及远端控制不随之获准 | S09、C04 |
| 产品账号限制、商业额度、远端策略钳制 | **移除机制并迁移旧状态**，不只依赖 local-edition 旁路 | U01、U02、U04、U05 |
| 更新、商店、skills、runtime 和权重下载 | **拆分处置**：上游商业绑定/计数/默认后台依赖退出；必要下载、随包资料和本地执行保留价值 | U03、U06–U10 |

保留 52 个稳定编号，以下逐项表的处置和验收已按新边界调整；不另加一张与正文结论并存的旧版决策表。源码事实仍固定原审计提交，“目标应保留”不等于“当前已经本地化或已通过验收”。

## 1. 阅读范围

- 核验日期：2026-11-19。
- 源码基线：`Master-2@14ea890dc43d45e0c4fb915ac1de60944f239783`。正文全部源码位置相对仓库根，行号固定于该提交；用 `git show 14ea890dc43d45e0c4fb915ac1de60944f239783:<path>` 读取，不能把评估 worktree 的旧 checkout 行号代入。
- 文档保存于 `feature/lean-infra-assessment` worktree。该 worktree 的 HEAD 仍为 `b8eb8d0bf`，因此**文档所在分支不是本轮审计源码基线**。原有精简评估和 HTML 保持其各自基线，本报告不把旧页面的 006“未实施”状态套到新提交。
- 已检查桌面 WebView、原生宿主、独立 engine、npm CLI wrapper、MCP、SDK、浏览器扩展、主要同步/连接路径及托管网关源码。SDK、不同分发包和外部 Agent 进程不能只凭桌面开关推定相同行为。
- 方法为静态调用、配置、门槛、载荷和后台注册核对。没有启动/停止 App，没有读取真实设置、凭据、录制或账户，没有访问生产服务，没有抓包，也没有运行原生构建、行为测试或发布流程。
- “存在”表示代码接线存在；“条件可达”表示还需账号、开关、构建或用户操作；“默认”只指已核的代码默认，不能代替当前安装状态。服务端留存、删除、训练用途和实际收到的数据，未取得运行证据时均不作保证。

### 1.1 三种容易混淆的“报告”

| 名称 | 实际含义 | 本轮建议 |
|---|---|---|
| 使用/健康报告 | 上报按钮使用、错误、CPU、内存、流水线健康等 | 移除运营统计与上传链；保留必要的本地诊断 |
| 日报、周报、会议总结 | 从已记录的上下文生成给用户看的内容 | 保留生成能力和本地结果；允许用户自选的本机或远程 LLM Provider（BYOK），不依赖 Screenpipe 账号或额度 |
| 分享、同步或训练贡献 | 把原文、摘要、截图、对话/工具轨迹或凭据送到另一系统 | 移除产品内外传链；本机文件导出与一次性旧数据取回分开安排 |

### 1.2 处置标签

- **移除**：按新边界退出该发送、托管或门禁路径；仅记录产品目标，不表示当前获准改代码。
- **迁移后移除**：去留已明确，实施前需处理旧队列、策略、凭据、数据取回或共享消费者，不表示继续长期保留外传。
- **保留并接自选 Provider**：保留 Chat、摘要、报告、建议和 LLM 规划，允许用户选择的本机或远程模型；任务所需上下文可发往该 Provider，不默认改路由或静默 fallback。
- **保留并本地化**：用于仍要求设备内处理的 PII/转写等独立通道，不泛指全部 Agent；替代能力先核实，缺失不放行原文、不停录，也不借 BYOK 自动回云。
- **保留读入 / 待核写回**：读取数据源与向外写内容分开；Composio 授权和第三方云连接允许，发送/写回不因连接已授权自动获准。
- **保留集成 / 单独评估官方中转**：保留 Composio 本身及授权流程，另核 Screenpipe 官方代理的账号、数据流和部署依赖，不预先判删、不承诺改接已实现。
- **保留 / 有条件保留**：保留相关能力；有条件项须核用户选择、调用者、目标、下游用途与数据范围，不能仅因调用远程模型就判为违规。
- **待核**：事实证据或实现覆盖不足；不能把缺证据解释为允许外传，也不能据此声称已经上传。

下表的验收句全部是**将来实施的最低验证要求**，不是本轮通过的测试。编号保持不变；混合条目明确区分保留能力与移除路径，实施切片再按实际消费者拆分。

### 1.3 Data Connector：读取、持久化与写回分开

| 已核对象 | 本地可用和持久化证据 | 按新边界处理 |
|---|---|---|
| IMAP 邮件读取 | handler 取回列表/正文后返回本地 API；所核 handler 未写入本地历史库或索引。不能推断所有下游都不保存 | 保留读入价值；如需跨日回查/离线报告，另定本地导入和来源记录，不能报告成已经落库 |
| 通用连接器代理 | 本机注入凭据并转发响应；所核 handler 没有把响应正文统一落库。保存连接配置不等于保存数据内容 | 保留符合边界的只读调用；逐方法核参数，阻止借请求体/查询外传其他上下文；写回另裁决 |
| Google Calendar 等取数 | 已核分页读取与整理；本次不据此承诺完整事件已经持久化到统一索引 | 保留数据源读入；逐数据源补落盘、刷新/删除和本地可查证能力的事实矩阵 |
| 当前 Composio 接线 | 状态/授权指向 Screenpipe 官方接口，注册的运行时 MCP 也指向官方；本地注册 MCP 不等于本地执行连接器或本地保存原始内容 | 保留 Composio 集成和用户授权；接受其作为第三方云连接服务。Screenpipe 官方中转单独评估，不预先判删，不承诺已有直连替代 |

证据：`crates/screenpipe-engine/src/connections_api.rs:1383–1454,1685–1726,2420–2494`；`apps/screenpipe-app-tauri/lib/composio.ts:75–140`。这些是本轮讨论补核的入口观察，不是对每个 Connector 的全量持久化审计。

“当前托管接线”指客户端默认向 Screenpipe 官方 `/api/composio` 查询状态、发起授权，并将其 `/mcp` 注册给 Agent；配置网站 base 覆盖时目标可变化。**保留 Composio 与是否继续使用 Screenpipe 官方中转是两个决定**：不能把授权 Composio 认作授权所有官方运营链，也不能仅因多一层代理就断言发生留存、训练或泄露。需核官方中转是否增加产品门禁、数据处理或不可自部署依赖，再决定保留、配置化或改接；Composio 自有凭据/MCP 的兼容性尚未验证，不预设“换地址即可”。证据：`apps/screenpipe-app-tauri/lib/composio.ts:8,93–140`；`apps/screenpipe-app-tauri/lib/web-url.ts:5–38`。

本地数据导入的目标合同：记录数据源、远端记录标识、时间、必要正文和查询范围；区分临时读取、缓存与持久索引；使用既有 writer/存储机制，不新建第二 DB writer。导入范围、保留/删除、断线/重启增量恢复及证据回查要明确；不要求为了 Infra 全量复制所有邮箱和文档。按需临时读取也可交给用户所选 Provider 分析，但不能据此承诺离线跨期可查。

需要 OAuth 的数据源账号、用户接受的 Composio 账号，与限制本地产品能力的 Screenpipe 账号分开。凭据仅向经授权的接收方提供，不进入模型 prompt。C02 允许 Composio 承担连接授权；C01 是另一条固定官方 OAuth broker 路径，仍按其原处置逐 provider 核迁移方式，不因本次保留 Composio 一并放宽。

### 1.4 与原报告判断的变化

| 原判断 | 本轮改为 |
|---|---|
| “优先退役”的运营统计与官方日志上传候选 | 去留明确为移除，旧任务/状态仍需迁移 |
| 将用户远程 Provider 与 SSH 同步一并判为不允许 | **纠正为允许用户自选远程 LLM/BYOK**；独立云转写/脱敏等通道及 SSH/跨设备同步仍按原处置，不扩大授权 |
| 将 Composio 的现有官方托管接线直接列为移除 | **保留 Composio 集成与用户授权流程；Screenpipe 官方中转单独评估，不预先判删** |
| Connector 整体归为可选外围 | 授权读入属于保留方向；本地持久化缺口必须明示，写回和官方中转分别处置 |
| 分享只需明确接收方、预览与用户同意 | 本轮不保留产品内云分享；保留本机文件导出，不代用户上传 |
| HTTP/CLI/MCP 或本机 memory 文件天然属于安全本地输出 | 核访问认证和实际用途；用户选择的远程模型可以消费必要上下文，云盘同步和任意传播不随之获准 |

本轮没有修改全局 Provider 设计或 001/006 规格。此前将本轮边界写为“必须本地推理”的判断已撤回；远程 LLM 的可用性、现有路由和各 runtime 合同仍需验收，不能将产品允许与实现完成混同。

## 2. 遥测、统计与诊断

### 2.1 使用统计与转化归因

| 编号 / 入口与触发 | 接收方与数据 | 新装、旧配置及撤销 | 建议与保留影响 | 最低验收句 | 固定提交证据 |
|---|---|---|---|---|---|
| T01 · WebView PostHog；挂载初始化、各页交互、身份关联 | `us.i.posthog.com`；安装标识、版本、事件属性；identify 可含邮箱、姓名、账号/Clerk/GitHub 标识、套餐及机器 analytics ID。并非仅匿名计数 | `LOCAL_EDITION`、debug、E2E、browser-dev 跳过初始化，本地版 identify 早退。普通路径缓存偏好默认允许，再异步核对环境关闭条件；旧偏好影响普通构建 | **移除** PostHog SDK、capture/identify/alias、行为统计和运营属性接线；远端 flag 另见 U01/U02；页面、设置及必要本地错误诊断保留。 | 全部窗口冷启动、引导、设置、Chat、时间线及旧偏好=true 时无统计请求，也不留下等待恢复上报的运营队列；页面能力可用。 | `apps/screenpipe-app-tauri/app/providers.tsx:111–159`；`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:1829–1905`；`apps/screenpipe-app-tauri/lib/telemetry-env.ts:47–81` |
| T02 · 原生桌面 AnalyticsManager；启动与周期保活、归因查询、邮箱 alias | PostHog capture；另 GET `screenpipe.com/api/attribution`。可含 host_name、邮箱、CPU/内存、版本、磁盘聚合、UTM、`app_started`/`app_still_running`、本地 health 指标 | `analyticsEnabled`、debug 与环境共同控制；本地版启动设禁遥测环境变量，见 §7。关闭后应同时阻止 attribution 和 alias | **移除** 原生网络统计、归因和邮箱身份合并；保留必要的本地健康诊断，不保留专为运营统计收集的字段。 | 新旧 profile、启停及休眠恢复均无 capture/attribution/alias；本地 health 与诊断正常，停止统计不影响采集。 | `apps/screenpipe-app-tauri/src-tauri/src/analytics.rs:181–296,300–518,584–739` |
| T03 · 独立 engine/CLI 统计；record、API/MCP 使用、录制流水线事件 | PostHog capture；event、distinct_id、release 与分发/支持上下文。API/MCP qualified-value 事件有采样 | 裸 CLI 的 `--disable-telemetry` 默认 false；配置默认 analytics=true。环境 `SCREENPIPE_DISABLE_TELEMETRY`、CI 等可关；不能套用桌面本地版编译判断 | **移除** 独立 engine/CLI 的运营统计发送与采样接线；本地事件、查询、结构化错误保留。 | 独立发行包不带 opt-out、旧配置=true、命令启动/退出及 API/MCP 使用时均无统计请求或待上报队列。 | `crates/screenpipe-engine/src/analytics.rs:168–250`；`crates/screenpipe-engine/src/cli/mod.rs:719–721,1315,1647–1649`；`crates/screenpipe-config/src/recording.rs:1068`；`crates/screenpipe-engine/src/bin/screenpipe-engine.rs:566–572,1971–1982` |
| T04 · engine 资源与健康报告；本地采样、心跳及状态变化 | PostHog；CPU/内存、负载、OS/CPU/GPU、泄漏趋势、聚合进程分桶、健康失败计数等，不据此推定上传录制正文 | 本地资源采样与网络报告分开。网络受 telemetry/env 控制；资源上报窗口为小时级，健康节奏按桌面/CLI 区分 | **移除** 资源/健康外发；保留本地必要采样、故障计数和受控本地文件，缩减纯上报字段。 | 跨心跳周期、状态变化与优雅退出无上报；本地 health 可用、资源开销受控，采集不因诊断阻塞。 | `crates/screenpipe-engine/src/resource_monitor.rs:404–434,527–667`；`crates/screenpipe-engine/src/telemetry_reporting.rs:8–13,38–84`；`crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1069–1073` |
| T05 · npm CLI wrapper；每条命令开始/完成 | PostHog；命令白名单分类、result、退出码、耗时、信号、版本/平台、支持上下文；无显式 ID 时以 `os.hostname()` 兜底 | wrapper 自有关闭变量与 `--disable-telemetry`；默认开启，与 Rust engine 是两层发送方，关一层不代表另一层关闭 | **移除** wrapper 开始/完成统计；保留命令转发、退出码与信号处理。 | 帮助、成功、失败及被信号中断均无 wrapper 请求；子进程退出状态与信号不变。 | `packages/cli/screenpipe/lib/telemetry.js:9–23,114–117,167–226`；`packages/cli/screenpipe/lib/cli.js:24–83,130–159` |
| T06 · npm 包安装期统计 | PostHog；`cli_install_npm`、平台/架构、版本、支持上下文，无 ID 时用 hostname | `postinstall.js` 有独立统计函数与环境 opt-out。已核 Windows 分支会调用；Unix 分支转入 shell 后退出，不能仅因函数存在断言 Unix 同样发送 | **移除** 安装统计函数和实际调用；下载/依赖安装归 U08，不混为内容上传。 | Windows、Unix 安装/失败/重装均核对无统计；必要安装行为与遥测分离。 | `packages/cli/screenpipe/scripts/postinstall.js:13–31,74–127,130–147` |
| T07 · SDK 录制使用统计，含 Node 与 Tauri/原生接线 | PostHog，错误另可走 Sentry；recording started/stopped/paused/resumed、权限变更，白名单 fps/bytes/elapsed/reason；宿主 userId 或匿名 ID | SDK 默认允许；`telemetry:false`、`SCREENPIPE_SDK_TELEMETRY=0` 等为自身合同。不能假设它识别 engine 所有同名环境变量；各宿主/绑定需单独覆盖 | **移除** SDK 默认及选项开启的运营统计/Sentry 接线；保留录制、权限处理和宿主可读的本地错误，不以可选 telemetry 重新引入外发。 | 各绑定默认及旧 telemetry=true 均不访问统计接收方；暂停/恢复、错误处理及持久录制不回归。 | `packages/sdk/session/telemetry-core.js:21–47,88–91,118–160`；`packages/sdk/session/telemetry.js:45–53,114–124`；`packages/sdk/tauri/rust/src/lib.rs:172–181,205–206` |
| T08 · acquisition handoff；下载来源 claim/bind/cancel | `{web_base}/api/attribution/download-handoff/*`；request_id/verifier/grant，bind 带账号 Bearer | analytics/env 控制。撤销时可能需一次 cancel 来退休已 claim 状态；这与持续统计不同，退役迁移要明确何时允许最后一次请求 | **迁移后移除** 下载归因状态、claim/bind/cancel 与后台 watch；本地退休旧状态不自动授权最后一次上报。 | 新旧 claim 均不自动请求官方；重启不重放、不复用退休授权；若旧服务必须主动解除，作为另行显式的一次性处理。 | `apps/screenpipe-app-tauri/src-tauri/src/acquisition_handoff.rs:419–434,451–490,518–538` |

### 2.2 崩溃、后台客服与手动反馈

| 编号 / 入口与触发 | 接收方与数据 | 新装、旧配置及撤销 | 建议与保留影响 | 最低验收句 | 固定提交证据 |
|---|---|---|---|---|---|
| D01 · 桌面 Rust/WebView 崩溃上报 | Sentry 美国 ingest；error/panic、版本与经处理的 context。Rust client、WebView SDK/插件有不同初始化/关闭路径 | Rust 启动早读 analyticsEnabled；缺键不等于明确拒绝。实际本地编译版会在此之前设置禁遥测环境变量；普通/旧安装须另核。前端隐私开关可 opt-in/out 并 init/close Sentry，不能仅看 PostHog | **移除** 桌面 Rust/WebView/插件的 Sentry 外发与重启恢复接线；保留本地 crash log 和错误呈现。 | UI 未加载、隐私开关旧值=true、panic 和 WebView 错误均无 Sentry；本地故障记录仍可定位问题。 | `apps/screenpipe-app-tauri/src-tauri/src/main.rs:489,764–894,1258–1260`；`apps/screenpipe-app-tauri/src-tauri/src/analytics.rs:19–63`；`apps/screenpipe-app-tauri/components/settings/privacy-section.tsx:486–503` |
| D02 · 独立 engine Sentry | Sentry ingest；错误、引擎 ID、CLI 设置 context；路径清理与采样不等于没有外发 | `config.analytics_enabled` 控制；独立 CLI 默认及环境见 T03，不继承桌面版保证 | **移除** 独立 engine Sentry；保留本地 last-panic.log，不沿用 analytics=true 作为外发许可。 | 默认启动、旧配置及故障均无 Sentry；panic 仍留下可用的本地记录。 | `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:604–760`；`crates/screenpipe-engine/src/crash_log.rs:5–54` |
| D03 · MCP stdio/HTTP 的异常遥测 | Sentry；异常与节流消息，transport tag。beforeSend 清理 request/user/extra/breadcrumbs、部分密钥和 home 路径 | 两种传输默认初始化；有 MCP 自有和通用关闭变量。真实宿主另起进程时不一定继承桌面环境 | **移除** MCP 两种 transport 的 Sentry；保留结构化工具错误、本地日志和 MCP 本身。用户选定的远程 LLM 可经 Agent 使用 MCP 返回的必要上下文，不能因此恢复异常遥测。 | 外部宿主分别启动 stdio/HTTP，启动/API key 发现/工具失败均无 Sentry；访问认证、隐私释放与查询范围有效，任务上下文只交给用户选定的模型，不触发同步。 | `packages/screenpipe-mcp/src/telemetry.ts:12–20,47–68,89–146,178–219`；`packages/screenpipe-mcp/src/index.ts:250–253,2407–2408`；`packages/screenpipe-mcp/src/http-server.ts:416,431` |
| D04 · 消费者后台客服日志；轮询服务端收集任务 | `screenpipe.com/api/user/log-requests` 及返回的上传路径；Bearer、设备头、确定性脱敏日志包。该白名单路径不含截图/音视频/完整聊天/时间线库 | 本地版或 managed 在入口返回 None；普通消费者需账号、匹配身份及开关，普通新装默认与旧迁移可能开启。企业日志为 S07，不能据此说 managed 全部无日志上传 | **移除** 消费者客服轮询、请求受理与自动上传；保留必要本地收集和脱敏；企业路径另见 S07。 | 本地版、普通版旧开关=true、关闭/重启及在途响应竞态均无轮询/上传，旧任务不重放；本地诊断导出可用。 | `apps/screenpipe-app-tauri/src-tauri/src/remote_support_logs.rs:151–197,331–377,474–560,597`；`apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs:5–18`；`apps/screenpipe-app-tauri/src-tauri/src/store.rs:2315,3229–3235` |
| D05 · 用户点击发送反馈；Rust 后台完成上传 | `{web_base}/api/logs` 申请签名 URL → PUT → confirm。可含日志、聊天、console、settings_json、诊断、analytics ID、可选截图/视频；手动脱敏还可能调用 Tinfoil | 没有据 `analyticsEnabled` 或本地版统一关断的证据；是显式动作，不是每次启动自动上传。任务开始后有独立生命周期 | **移除** 产品内官方反馈上传及云脱敏；仅保留本机生成、脱敏、预览和文件导出，不代用户提交到其他站点。 | 点击诊断/反馈只能本地预览导出，不请求签名 URL、不 PUT、不 confirm、不访问 enclave；旧上传任务不恢复，脱敏失败不导出未处理敏感包。 | `apps/screenpipe-app-tauri/src-tauri/src/feedback_upload.rs:543–732,794`；`apps/screenpipe-app-tauri/src-tauri/src/feedback_redact.rs:74–93,244–289`；`apps/screenpipe-app-tauri/src-tauri/src/web_base.rs:21–50` |
| D06 · 本地 panic、诊断包与资源记录 | 本机文件与本地 API；白名单日志、确定性脱敏、大小/超时约束 | 可在 telemetry 关闭时工作。后台客服收集与手动反馈使用不同数据边界，不能互相放宽 | **保留** 必要本地诊断、panic 与受控资源记录；删除纯运营行为跟踪的目的不要求删除故障排查数据。 | 阻断公网仍可诊断/本地脱敏/导出；日志有大小、轮转和隐私约束，不为弥补遥测关闭而扩大记录正文。 | `apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs:5–18,31–120`；`crates/screenpipe-engine/src/crash_log.rs:5–54`；`crates/screenpipe-engine/src/resource_monitor.rs:408–425` |

## 3. 内容与凭据同步

| 编号 / 入口与触发 | 接收方与数据 | 新装、旧配置及撤销 | 建议与保留影响 | 最低验收句 | 固定提交证据 |
|---|---|---|---|---|---|
| S01 · 账号 data sync；后台分页读取本地记录并上传 | 默认 `screenpipe.com/api/user/data-sync/ingest`，NDJSON；OCR/parsed、转写/speaker、UI 输入片段、memories、时间、应用、窗口、URL；不只使用统计 | 要求 dataSyncEnabled、账号资格/token、匹配的设备/账号同意及远端允许；每页重查。无账号新装不等于有旧 token 的升级安装；关闭会处理本地游标，不代表远端删除 | **迁移后移除** 账号内容同步及后台分页上传；保留原始本地记录，旧云数据取回和删除责任另行明确。 | 旧开关/token/账号同意仍有效、换账号、重启与 backlog 均无上传；checkpoint 不复活，不误删本地历史。 | `apps/screenpipe-app-tauri/src-tauri/src/data_sync.rs:100–110,161–207,236–237,282–394,438–469,703–712,768–785`；`apps/screenpipe-app-tauri/components/settings/account-section.tsx:203–241` |
| S02 · 跨设备搜索、设备列表与 Cloud MCP | 本地 `/data-sync/search`、`/data-sync/devices` 转发至上游；Cloud MCP 指向 `/api/user/data-sync/mcp`。查询词与返回的工作内容经过云端 | 需云 JWT；无 token 返回不可用/未授权。退出后外部 Agent 的已写配置仍可能指向 Cloud MCP | **迁移后移除** Cloud MCP、云搜索转发及自动写入外部客户端的云配置；保留本地 HTTP/CLI/MCP。 | 本地查询不访问云端；旧 Cloud MCP 条目不被重建；本地接口按原权限可用，云历史取回不变成长期同步。 | `crates/screenpipe-engine/src/routes/data_sync_proxy.rs:31–56,84–90`；`crates/screenpipe-engine/src/server.rs:1352–1360`；`apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts:448`；`apps/screenpipe-app-tauri/components/cloud-ai-client-setup.tsx:9` |
| S03 · 连接凭据跨设备同步 | 默认 `screenpi.pe/api/sync`；ConnectionConfig 可含 credentials 与 OAuth token，blob 加密不改变其是凭据外发 | connectionsSyncEnabled 默认 false，需登录及 sync runtime；历史开关/token 可恢复。可按需惰性初始化，不依赖已停用的旧 OCR 归档上传 | **迁移后移除** 凭据跨设备同步，包括加密 blob；保留本机 SecretStore、数据源授权与本地连接。 | 旧开关=true/token 有效、重启及手动 push/pull 均无凭据同步；本机凭据不丢；历史云端删除单独确认。 | `crates/screenpipe-engine/src/sync_api.rs:545–670,925–1000,1081–1100,1427–1444`；`crates/screenpipe-core/src/connections/sync.rs:5–9,51–80`；`crates/screenpipe-core/src/sync/client.rs:20,187–239` |
| S04 · memories 跨设备同步 | 同一 sync 服务；记忆正文、source/source_context、tags、importance 等，非无内容计数 | memoriesSyncEnabled 默认 false，登录后可后台 push/pull；有 tombstone，不等于服务端已删除所有副本 | **迁移后移除** 远端记忆同步、后台任务和旧 tombstone 重放；本地记忆、来源与查询保留。 | 旧开关/token/重启/删除标记不触发云请求；本地记忆及来源完整，关闭客户端不被写成云端已删除。 | `crates/screenpipe-engine/src/sync_api.rs:408–416,1423–1425,1725–1765,1783–1876`；`crates/screenpipe-core/src/memories/sync.rs:39,44–62,185–195` |
| S05 · Pipe 配置跨设备同步 | 同一 sync 服务；完整 pipe.md raw_content，可能含 prompt、调度、权限和用户写入的敏感内容 | pipeSyncEnabled 默认 false；登录后可后台同步；旧数据和 tombstone 需处理 | **迁移后移除** Pipe 配置云同步；保留本地 prompt、权限、调度、编辑和运行历史。 | 旧配置手动/后台 push/pull 均无上传；本地改动不丢失，私有 prompt 不被转成公开或云端分享。 | `crates/screenpipe-engine/src/sync_api.rs:395–403,1360–1420`；`crates/screenpipe-core/src/pipes/sync.rs:32–56` |
| S06 · 旧云录制归档/恢复残留 | 上传/init/trigger 多入口已返回 removed/410；`/archive/download` 仍可凭显式 token 从 sync 服务下载解密历史 blob 到本机 | 启动会关闭旧上传设置，但 S03–S05 仍在，不能把“旧同步已删除”推广到所有同步。下载入口的实际用户调用与权限仍需运行验证 | **迁移后移除** 旧上传/归档同步残留；可暂保用户显式的一次性历史取回，再退出长期运行链。此恢复兼容不代表允许新上传。 | 上传/init/run 不复活；取回需显式选择，不提交新本地内容、不同步凭据；完成后无后台轮询，恢复数据本地可读。 | `apps/screenpipe-app-tauri/src-tauri/src/sync.rs:18–19`；`apps/screenpipe-app-tauri/src-tauri/src/main.rs:2578–2582`；`crates/screenpipe-engine/src/sync_api.rs:69–75,104–110,858–862,904–909`；`crates/screenpipe-engine/src/archive.rs:188–213,353–460` |
| S07 · 企业 hosted/direct 上传、心跳策略、日志/截图请求与恢复命令 | hosted ingest 可送完整 AX/OCR、转写、事件、memories、snapshots/starred；direct 模式写客户桶，但票据/控制面仍有依赖。另有 hostname/设备状态、管理员日志、按策略截图 JPEG、恢复命令 | 需 managed/许可证/组织配置；个人模式无配置通常不动作，旧 MDM、环境或企业配置仍须核。DirectWriteOnly、DirectReadable 与 HostedIngest 的权限不同 | **迁移后移除** 企业 hosted/direct 上传、组织策略/心跳、日志/截图任务与恢复命令；不把自建企业桶列为例外。共享本地 Module 先核消费者。 | 残留 MDM/许可证/策略也不注册外传或管理任务；用户暂停、OS 授权、PII、低盘及持久性不弱化，旧资料可本地导出。 | `apps/screenpipe-app-tauri/src-tauri/src/enterprise/sync.rs:100–104,1844–1851,2280–2350,2410–2620`；`apps/screenpipe-app-tauri/src-tauri/src/enterprise_sync.rs:1298–1348,1530–1560,1647,1758–1775,2425–2560`；`apps/screenpipe-app-tauri/src-tauri/src/enterprise/upload.rs:7–25,78–117,305–365`；`apps/screenpipe-app-tauri/src-tauri/src/enterprise/screenshot_delivery.rs:197–205,295–297`；`apps/screenpipe-app-tauri/src-tauri/src/enterprise/recovery.rs:174–177` |
| S08 · 用户 SSH/SFTP 远端同步；手动或周期 | 用户指定主机；整目录、`VACUUM INTO` DB 快照及媒体。live store.bin 未排除，旧 connections.json、*-oauth.json 也需按真实目录内容评估 | 需用户配置；关闭同步不代表远端副本删除。其主机公钥校验存在独立风险，见 §6，不能因目标自选就认定安全 | **迁移后移除** 整库/媒体/配置到 SSH/SFTP 远端的同步，目标自有也不例外；保留本地一致性快照与恢复，不把远端安全修复当成保留理由。 | 旧远端配置、周期任务、手动入口和重启均不建立同步连接；本地 DB/媒体/凭据不被打包外发，本机快照/恢复仍一致。 | `crates/screenpipe-connect/src/remote_sync.rs:5–8,30–40,69–135,247–255,595–680`；`apps/screenpipe-app-tauri/src-tauri/src/remote_sync_commands.rs:15–101` |
| S09 · 外部 memory 文件同步 | 本机 Agent 文档旁路文件或 Obsidian vault；agent_context 目标主要写静态 MCP 召回说明，Obsidian 等可写记忆正文 | 只处理启用的目标；无连接时惰性。下游云盘或 Agent Provider 是否再发送，是另外一跳，不由本函数保证 | **有条件保留** 本机 memory 导出/召回说明；用户选定的 Agent 可按 R2 使用远程 LLM，不因模型远程就禁用。云盘/远程挂载同步仍不放行；未选定目标不自动写入敏感记忆。 | 未配置/禁用不写、撤销不重建；目标路径、正文范围与模型用途明确；用户授权的模型消费与云盘/远程同步分别验收，不把本函数无网络当作端到端不出站证明。 | `crates/screenpipe-core/src/memories/external_sync.rs:98–130,201–229,387–396,489–500`；`crates/screenpipe-engine/src/external_memory_sync.rs:45–55,281–326` |

## 4. 报告、推理与内容贡献

| 编号 / 入口与触发 | 接收方与数据 | 新装、旧配置及撤销 | 建议与保留影响 | 最低验收句 | 固定提交证据 |
|---|---|---|---|---|---|
| A01 · Chat / Pi / Pipe / ACP 模型执行与模型目录 | 用户 Provider 或遗留 hosted endpoint；对话、prompt、工具结果与所选本地上下文。各 runtime 不是同一执行合同 | 桌面 Pi 已拒无连接的 legacy screenpipe-cloud/pi 分支，连接绑定校验 endpoint；core PipeExecutor/Pi 仍有旧默认/模型目录路径。某入口构造 hosted 请求不代表通过原生校验成功执行 | **保留并接自选 Provider** Chat 和必要 Pi/Pipe/ACP 执行；允许用户选择的本机或远程 LLM/BYOK，不整删 runtime。移除 Screenpipe hosted 默认与产品门禁，不隐式改走官方网关。 | 无 Screenpipe 产品账号可配置并使用所选 Provider；以受控 endpoint 验证实际接收方、模型、必要上下文及凭据隔离；失败不静默换 Provider，不影响采集/历史，本地模型缺失不阻塞远程 BYOK。 | `apps/screenpipe-app-tauri/src-tauri/src/pi.rs:2954–2982,3193–3237`；`crates/screenpipe-core/src/pipes/mod.rs:2010–2035,4859–4930`；`crates/screenpipe-core/src/agents/pi.rs:495–521,1443–1457` |
| A02 · 日报/周报与时间线摘要 | 取数与缓存可全在本机；生成经所选 Pi/Provider 时上下文可能出站。周级取数不要求另建云报告服务 | UI 分开本地缓存与生成；同意/取消/失败/重试归 001 对应任务，不能把旧 on/off 或打开时间线直接当本次外发同意 | **保留并接自选 Provider** 日报/周报，允许远程 BYOK；保留本地取数、ledger、缓存、区间和来源回跳，移除托管默认与商业门禁，不强制本地模型。 | 区间准确、结果本地保存回查；生成按用户授权只调用所选 Provider；无模型/取消/失败/重启不擅自换路由或补传，不影响采集和已有报告。 | `apps/screenpipe-app-tauri/lib/daily-summary-pi.ts:227–235`；`apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx:66–76,175–177,219–232,278–286`；`crates/screenpipe-engine/src/routes/activity_summary.rs:322,2475,2671` |
| A03 · 首次总结、活动历史后台生成与重试 | 先读本地 meetings/activity-summary/ledger；生成请求由模型配置决定。另有生命周期统计，不等于上传报告正文 | 有引导、学习、资格、preset、失败重试和 allowance pause 状态；已有引导完成不能独自证明每次后台生成已获授权。报告事件与正文要分开核 | **保留并接自选 Provider** 首次总结/活动历史；迁移商业 pause 与旧 hosted 任务路由，保留用户已授权的生成与合理重试；引导完成不代替生成授权。 | 新装、旧 pause、失败/重启仅按授权使用所选本机或远程 Provider，重试去重且不切换接收方；结果本地可查，模型不可用不影响采集与历史。 | `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs:70–80,149–159,415–515`；`apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs:232–250,566–659,905–966,1419–1489,1791–1940` |
| A04 · 建议增强；定时与会议触发 | hosted `/chat/completions`；活动上下文。无增强/token 时有确定性模板分支 | 需增强设置及 token 等条件；不是所有建议默认都发往模型。旧开关及会议触发需纳入撤销 | **保留并接自选 Provider** 有价值的建议；移除固定官方 hosted 增强和商业门禁，可复用用户所选 LLM/BYOK；保留本地确定性模板，不新增平行推理通道。 | 未启用不生成；会议/定时仅按用户授权与最小上下文调用所选 Provider；撤销后不补发，失败不静默转官方，不依赖 Screenpipe 账号或 credits。 | `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs:166–183,1420–1464` |
| A05 · 会议收尾、重启补排与摘要 Pipe | 读取会议上下文；实际出站由运行 Pipe/Provider 决定 | 有 finalizer/requeue 与本地笔记路径；会议结束、重启与独立 Pipe 不止一个入口 | **保留并接自选 Provider** 会议收尾、摘要 Pipe 和已有笔记；允许远程 BYOK，迁移 requeue 中的旧 hosted 路由，不以本地模型作为保留前提。 | 结束/中断/重启遵守生成授权并去重，使用当前已授权的 Provider；任务凭据失效或用户撤销时不擅自重放/换路由；模型失败不停录、不丢转写，摘要及来源本地可读。 | `crates/screenpipe-engine/src/meeting_summary/finalizer.rs:53–69,178,225–253`；`crates/screenpipe-core/src/pipes/mod.rs:4859–4930` |
| A06 · Workflow 助手简化问答与完整训练轨迹贡献 | `/api/trajectories?noticeVersion=…`；精简问答或完整会话/工具轨迹，经严格云脱敏后上传。完整轨迹分段、确认和本地队列与精简路径不同 | 独立账号、sharing/training 开关、notice version/consent epoch；旧队列、撤销、账号切换、重启是关键。云脱敏本身也是出站，不能只看最终上传 | **迁移后移除** 训练贡献、云脱敏、上传与旧队列调度；本地会话和必要的工具执行记录保留，不继续收集纯贡献用途轨迹。 | 无论旧同意/账号/epoch 如何，均无云脱敏或分段上传；重启/换账号不重放，删除贡献队列不误删用户会话。 | `apps/screenpipe-app-tauri/lib/trajectories/collector.ts:10,83–112`；`apps/screenpipe-app-tauri/lib/trajectories/full-trajectory.ts:110–157,180–183,213–252`；`apps/screenpipe-app-tauri/components/workflows/workflow-sharing-controls.tsx:94–100` |
| A07 · 录制后/搜索时文本与图像 PII 脱敏；手动反馈脱敏 | 选 Tinfoil backend 时，文本/图像可发 enclave；本地 backend 可下载权重后本机处理。搜索 filter_pii 可因 Pipe 权限触发 | 后台异步开关、backend、Pipe 权限和手动反馈是独立门槛；“隐私保护”这个名称不代表数据始终不出机。默认与各发布构建支持矩阵仍需逐环境验收 | **保留并本地化** 文本/图像 PII 处理；移除 Tinfoil 等远程内容处理，先核本地覆盖与平台能力。不得用 regex 存在代替等价证明，也不得失败放行原文。 | 全文本/图像链无 enclave 请求；本地模型缺失/失败、积压和撤销时隐私释放 fail-closed，同时持续持久录制、推迟处理；不得回退云端。 | `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:1251,1283–1334,1433–1471`；`crates/screenpipe-engine/src/routes/search.rs:1099–1110,1545–1635`；`crates/screenpipe-redact/src/adapters/tinfoil.rs:388`；`crates/screenpipe-redact/src/adapters/tinfoil_image.rs:286`；`apps/screenpipe-app-tauri/src-tauri/src/feedback_redact.rs:244–289` |
| A08 · 云转写、实时会议语音与直连语音 Provider | 官方转写代理或 Deepgram；发送音频，和本地 Whisper/Parakeet 等下载权重不同 | 引擎选择、密钥与旧订阅转换会影响路由；不从“本地版”推出所有语音默认，更不能把本地权重下载说成音频上传 | **保留并本地化** 语音/实时会议转写；移除官方代理和远程音频 Provider 的内容发送，用户自有语音 key 不构成本轮例外。 | 新旧引擎配置、断网、重启均不发送音频；本地缺模型/失败明确提示，不静默换云、不阻塞持久录制。 | `crates/screenpipe-audio/src/transcription/deepgram/mod.rs:9,37,86`；`crates/screenpipe-audio/src/meeting_streaming/config.rs:10–12`；`apps/screenpipe-app-tauri/src-tauri/src/store.rs:2239,2851–2862`；`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:1907` |
| A09 · Workflow 识别、规划与后台更新 | classifier 默认 hosted base 可接收 app/window 标题及转写前缀；桌面 workflows_runtime 另有 Cloud 资格、历史材料、旧 hosted 映射 | classifier 开关默认 false；workflow-activity 模板默认 disabled。构造参数与原生实际可执行分开，不能声称所有旧 hosted 分支已经成功外发 | **保留并接自选 Provider** 服务统一 Agent 的 LLM 识别/规划能力，允许远程 BYOK；退出固定官方 hosted 默认、Cloud 资格与旧映射，其余本地 Workflow 按价值裁决，不整域删除。 | 未启用无后台识别；启用后按授权调用用户所选 Provider，核上下文范围和实际路由；旧资格/任务不恢复官方 hosted 请求，本地 Workflow 资料可编辑/导出，不借此新增独立云分类通道。 | `crates/screenpipe-engine/src/workflow_classifier.rs:67,154–288`；`apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs:215–224,624–645,671–718`；`crates/screenpipe-core/assets/pipes/workflow-activity/pipe.md:3` |
| A10 · Workflow 视频/SOP 旁白语音合成 | release 路径向 `api.screenpipe.com/v1/tts` 发旁白文本；视频/截图合成可在本机 | 用户触发生成；release 与开发覆盖能力不同，不能靠开发 URL 覆盖证明可自建 | **移除** 托管 TTS 文本发送；本地 TTS 如确有需求再验其可行性，不承诺已经替代；既有视频/截图/字幕/SOP 必留。 | 生成不发旁白到远端；无本地 TTS 时明确禁用该生成步骤或报缺，不回云；原有资料可读可本地导出。 | `crates/screenpipe-core/src/workflow_video.rs:195–211` |
| A11 · 托管 AI 网关的监控、结算与 tail | 这是服务端，不是新的客户端发送器；请求进入托管网关后可形成鉴权/usage/cost/结算日志，并转内部 collector | 是否发生取决于是否使用该托管服务。不能据源码断言部署的日志字段、保留期或第三方子处理者全貌 | **移除** 对 Screenpipe 官方 AI 网关、结算和 tail 的强制调用/部署依赖；保留用户自选 Provider/BYOK，不把其正常推理计费误作产品门禁。共享服务端源码是否删另查消费者。 | Agent 不因旧 hosted 映射或自填 endpoint 被隐式导向官方网关；所选模型路由可核，Screenpipe 零账号/credits 不阻塞能力；Provider 自身认证、费用/限额与本地资源保护分别呈现。 | `packages/ai-gateway/src/index.ts:1376–1382`；`packages/ai-gateway/src/services/hosted-ai-settlement-ledger.ts:133–145`；`packages/ai-gateway-tail/src/index.ts:157–196,236` |

## 5. 连接、分享与独立部署依赖

### 5.1 连接与分享

| 编号 / 入口与触发 | 接收方与数据 | 新装、旧配置及撤销 | 建议与保留影响 | 最低验收句 | 固定提交证据 |
|---|---|---|---|---|---|
| C01 · OAuth 授权码交换/刷新、部分回调；独立后台刷新 | 固定 `screenpi.pe/api/oauth/exchange`；code/redirect_uri、refresh_token，部分 provider 回调先到官方域；MCP OAuth 也有官方 callback | 显式连接后可后台刷新；SecretStore 启动会注册刷新 scheduler，先等 60 秒再按 15 分钟扫描临近过期 token。关闭 data/connection sync 不关闭 OAuth refresh | **保留授权，迁移后移除中转**：凭据保存在本机，必要换码/刷新仅面向原始数据源。当前官方 broker 退出；逐 provider 核可行性，不能支持的连接明确报缺。 | 旧 token 和刷新周期也不访问官方 broker；仅向所授权数据源发送必要认证材料，撤销不续期；不能直连的不偷用中转。 | `crates/screenpipe-connect/src/oauth.rs:1024–1135,1236,2457–2495`；`crates/screenpipe-engine/src/mcp_servers_api.rs:717–727`；`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:763–775`；`crates/screenpipe-connect/src/oauth_refresh_scheduler.rs:62–69,241–275` |
| C02 · Composio 状态、授权与 MCP | App → `{web_base}/api/composio` → Composio；用户 Bearer、授权状态，实际调用可携带内容 | 需产品账号/用户动作；onboarding/next-steps 有入口；MCP 注册后是持续存在的连接，不仅是一次授权请求 | **保留集成 / 单独评估官方中转**：保留 Composio 集成及用户授权流程，接受其第三方云连接用途；当前 Screenpipe 官方代理是否保留、配置化或改接待核，不预先判删，也不以本地 Connector 替代作为前提。 | 核 COMPOSIO_API、状态/授权及 MCP URL、Bearer 接收方和服务端数据流，区分 Composio 授权与 Screenpipe 产品门禁；保留已承诺的连接能力，官方中转及自有凭据/MCP 改接兼容性单独验收，不承诺直连已实现或内容已统一落库。 | `apps/screenpipe-app-tauri/lib/composio.ts:6–8,74–125`；`apps/screenpipe-app-tauri/components/onboarding/setup-connections.tsx:89`；`apps/screenpipe-app-tauri/components/first-run/next-steps.tsx:570` |
| C03 · 第三方连接器及本地凭据代理 | 用户配置/授权的 Slack、Outlook、n8n、Discord/webhook 等；代理注入凭据后发送调用内容。Slack 专用发送含 text/blocks/attachments，Outlook 有 sendMail | 配置连接并被 Agent/Pipe/用户调用才发送；OAuth 刷新另归 C01。IMAP 与本机 OS 日历已核为读入类，不能说所有连接器都在上传录制 | **保留读入 / 待核写回**：直读数据源与用户授权的第三方连接服务均保留价值；Slack 发送、sendMail、webhook 等写回不因已有连接授权自动获准。代理/IMAP 读取未证明统一落库，见 §1.3。 | 凭据不进模型 prompt；读请求/工具参数只含授权任务所需内容，返回上下文可供所选 Provider 分析；逐源区分临时/缓存/持久状态，禁用/撤销不续读，写回另核。 | `crates/screenpipe-engine/src/connections_api.rs:2223–2300,2576–2650,3720–3722`；`crates/screenpipe-connect/src/connections/outlook_email.rs:64–72`；`crates/screenpipe-connect/src/connections/n8n.rs:16–22`；`crates/screenpipe-connect/src/connections/ntfy.rs:16–22`；`crates/screenpipe-connect/src/connections/imap.rs:56–107`；`crates/screenpipe-connect/src/calendar.rs:5–12`；`crates/screenpipe-connect/src/calendar_windows.rs:5–13` |
| C04 · 浏览器扩展与本地桥 | 默认 `127.0.0.1:3030` 的 HTTP/WS 与本地 focus；可执行服务端下发脚本/读取 cookie，配对 token 进入 WS query | 仓库 src/dist 未找到 PostHog/Sentry 接线；这不是商店发布包一致性证明。若 base 改远端，数据与控制能力也越过本机 | **有条件保留** loopback 浏览器上下文读入/配对桥；用户选定 Agent 可按 R2 使用远程 LLM，但扩展远端 base、cookie 外传和通用脚本动作不因此获准，继续按最小权限验收。 | 浏览器桥的默认且受支持连接保持 loopback；未配对/撤销不能读 cookie 或执行；桥不擅自上传内容，后续授权模型调用与扩展自身外发分开核，不扩大远程控制。 | `packages/browser-extension/src/config.ts:10,30–35`；`packages/browser-extension/src/worker.ts:121–147,187–206`；`crates/screenpipe-connect/src/connections/browser/bridge.rs:155–225`；`crates/screenpipe-engine/src/connections_api.rs:2963–3033` |
| C05 · Pipe “Copy share link” | 客户端 POST `screenpipe.com/api/pipes/share`；完整 raw_content、名称及 author id/email；该调用处未带 Authorization | 用户点击触发；无产品账号也可能进入。按钮叫复制链接仍包含先上传动作；服务端鉴权/可见性/留存未核 | **移除** Pipe 云分享上传；保留本机复制/导出 pipe.md 及本地运行，按钮不再先上传后返回链接。 | 复制/导出无分享请求、无作者信息上报；旧分享任务不继续；本地 prompt/历史不丢，云端旧链接删除能力另核。 | `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx:1314–1337` |
| C06 · SOP/Workflow 分享、网页访问与云目录 | `/api/sops`、`/api/sops/images`、访问检查及云目录；SOP 正文、截图和链接。云端打开并非天然等于只打开一个本地文件 | 显式 Share/Open on web；截图可能先上传再生成网页。企业 member-workflows 与本地库另有消费者 | **迁移后移除** 官方 SOP/截图分享、云目录和依赖网页托管的路径；保留本地 SOP、截图证据、编辑与文件导出。 | 本地浏览/导出不上传截图或正文；旧队列不重放；原有文件/来源完整，云端副本的取回/删除不冒充已完成。 | `apps/screenpipe-app-tauri/lib/workflows/guide-web-images.ts:9–53`；`apps/screenpipe-app-tauri/lib/workflows/guides.ts:35,61,82`；`apps/screenpipe-app-tauri/lib/workflows/cloud-catalog.ts:61–77` |
| C07 · 团队邀请、团队摘要与托管成员内容 | 官方团队相关接口；邀请对象、成员身份与托管内容/摘要可能经过服务端 | 已定位前端入口，逐路由 body、后台重试及默认挂载尚未全部核完；不能据组件存在断言无账号自动发 | **移除已识别的托管路径 / 待核实现细节**：团队云邀请和托管摘要不进入目标个人版；本地摘要/导出保留。尚未核清的 body/重试不写成已证上传。 | 补齐实际消费者与后台任务后拆除；旧团队配置不请求托管接口；本地报告不依赖团队资格，移除不误删个人资料。 | `apps/screenpipe-app-tauri/components/team-invite-popover.tsx:84,117`；`apps/screenpipe-app-tauri/lib/hooks/use-team-summary.ts:100` |
| C08 · Chat 链接富预览 | 定位到 GitHub issue/PR API、YouTube/Loom oEmbed URL 构造；请求会披露被预览对象/视频标识 | 已确认目标构造，调用者自动加载时机、缓存与所有 fallback 尚未完整闭环，列为待核，不报告默认全部出站 | **待核 / 有条件读入**：保留离线文本链接；仅考虑显式直读原始资源的预览，不自动泄露会话 URL、查询或内容给预览服务。调用/fallback 尚未闭环。 | 未点读取无请求；已点时只取选定原始资源且不带其他上下文；不调用云摘要/第三方预览中转，离线呈现正常。 | `apps/screenpipe-app-tauri/lib/chat/link-preview.ts:160,193–211` |

### 5.2 上游控制、商业门槛与下载

| 编号 / 入口与触发 | 接收方与数据 | 新装、旧配置及撤销 | 建议与保留影响 | 最低验收句 | 固定提交证据 |
|---|---|---|---|---|---|
| U01 · 远端 flag、公告与实验刷新 | PostHog SDK/flags；安装身份、版本、flag 曝光；下行公告/实验/策略 | 本地版不 init PostHog；普通路径有周期/前台刷新。停 SDK 不自动清除已持久化策略，见 U02 | **移除** 运营 flag、公告、曝光与实验；保留本机 /notify、公告校验及本地通知。停 flag 与清旧策略分别做。 | 启动/聚焦/跨周期无 flag 或曝光请求；本地通知可用；本地能力不由远端实验决定。 | `apps/screenpipe-app-tauri/app/providers.tsx:120,133–159`；`apps/screenpipe-app-tauri/lib/feature-flag-refresh.ts:8,27–48`；`apps/screenpipe-app-tauri/components/desktop-remote-control.tsx:79–143,209–214`；`apps/screenpipe-app-tauri/src-tauri/src/notifications/routes.rs:249–271,824–866` |
| U02 · remoteControlPolicy 持久恢复；WebView 前解析录制设置 | 此步在本机，但值可来自旧远端 flag；forceDisabled 可覆盖 semanticContext、音频/智能录制等偏好，另有更新偏好控制 | 原生 store 解析会应用已保存 schemaVersion=1 策略，无本地版旁路。停止请求、离线或换本地版都不能证明旧钳制消失；last-good/prev 恢复也需覆盖 | **迁移后移除** remoteControlPolicy 和远端偏好钳制；迁为明确的本地用户设置/默认，不全部强开，不移除 OS/隐私/完整性约束。 | 带旧策略和 last-good/prev 恢复时不再受远控；无重启循环；授权/暂停仍有效，用户选择不被迁移覆盖。 | `apps/screenpipe-app-tauri/lib/desktop-remote-control.ts:513–533,614–628`；`apps/screenpipe-app-tauri/src-tauri/src/store.rs:2548–2630,5983–6115` |
| U03 · 官方 App 更新检查/下载与鉴权 | 默认 `screenpipe.com/api/app-update/{channel}/{target}-{arch}/{version}`；平台/架构/版本，条件下 Bearer 或许可证。普通发行构建可运行时覆盖空 endpoints | source-build 与 debug 有提前返回；本地版不是独立总开关。**auto_update=false 只控制自动重启/安装时机，不保证不检查/下载**。标准本机脚本无 official-build 是源码证据，实际包仍需验证 | **移除** 默认上游商业更新 feed 与强制后台依赖；可保留无内容/身份上报的用户显式签名制品下载方案，属于部署供给，不是云分析例外。 | 实际发行包无默认上游轮询/下载或 Bearer/许可证外发；手动受控下载只携必要版本/平台信息，签名/架构校验保留，不操作发布指针。 | `apps/screenpipe-app-tauri/src-tauri/src/updates.rs:30–69,251–257,1099–1154,1317–1335,1512–1555,2159–2203`；`apps/screenpipe-app-tauri/src-tauri/src/main.rs:2322`；`apps/screenpipe-app-tauri/scripts/build_macos.sh:18`；`apps/screenpipe-app-tauri/src-tauri/Cargo.toml:307` |
| U04 · 登录、entitlement、trial/paywall、credits/allowance 状态机 | 账号验证 `/api/user`、托管 usage/计费接口及浏览器 checkout；身份/token、资格与使用额度。资格依赖不全是统计 | 本地非 managed personal_access 已旁路部分启动/录制/历史限制；普通与企业逻辑仍在。旧 quota pause 也可能影响后台报告；各入口需逐个迁移 | **迁移后移除** Screenpipe 产品登录、商业 entitlement/paywall/credits/allowance 对本地底座及 Agent 的限制；保留数据源/Composio/Provider 所需认证、OS 权限及 API 认证。 | 无 Screenpipe 产品账号、零 credits、过期产品 token、旧 pause、超过 24h 历史仍可采集/查询并使用用户所选 Provider；第三方认证/费用/限额与真实资源/完整性保护不被绕过。 | `apps/screenpipe-app-tauri/src-tauri/src/startup_auth.rs:117–145,262–280`；`apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs:8–18`；`apps/screenpipe-app-tauri/src-tauri/src/recording.rs:213–245,418–435`；`apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs:1791–1940`；`apps/screenpipe-app-tauri/lib/hooks/use-usage-status.tsx:17–20` |
| U05 · 推荐奖励、邀请推广、升级与商业跳转 | `/api/referral?email=…`、`/api/referral/invite`、checkout/offer 等；邮箱/邀请对象/推荐链接与套餐信息 | 部分为组件加载取状态，发送邀请需用户操作；本地界面隐藏不能替代原生/后台退出 | **移除** 推荐奖励、营销邀请、checkout/升级状态查询与强制跳转；保留离线说明、权限引导和本地帮助。 | 核心界面/设置无营销或套餐请求，无邀请自动发送；本地能力不需要购买或产品注册。 | `apps/screenpipe-app-tauri/components/settings/referral-card.tsx:54–70,138–151`；`apps/screenpipe-app-tauri/components/settings/business-upgrade-card.tsx:27`；`apps/screenpipe-app-tauri/components/first-run/trial-activation-paywall.tsx:32` |
| U06 · Pipe Store 列表/安装/发布/计数/更新；UI、engine、CLI | 默认 engine base `screenpi.pe` 可覆盖，CLI 部分默认 `screenpipe.com`；发布送 source_md/readme；安装取得内容后另报计数；更新可暴露已安装 slug | 打开商店可拉目录/更新；设置的 Pipe 自动更新默认 true，设置页挂载可调 `/pipes/store/auto-update`。不意味着所有无账号冷启动必定触发，需核实际挂载与存量 Pipe | **拆分处置**：移除官方商店运营代理、发布/计数和默认自动更新；保留本地 Pipe 与可核来源的显式内容导入价值，不把商店退出解释为禁止所有下载。 | 旧 slug/更新开关不触发官方后台或计数；本地 Pipe 编辑/运行/历史不丢；显式导入不上传私有 prompt/凭据，CLI/API 都覆盖。 | `crates/screenpipe-engine/src/routes/pipe_store.rs:30–32,84–235,288–314,387–440`；`crates/screenpipe-engine/src/cli/install.rs:100,135,174`；`crates/screenpipe-engine/src/cli/pipe.rs:172–176,223–238,311,366,440`；`apps/screenpipe-app-tauri/components/pipe-store.tsx:523–555,729–736`；`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx:1919–1923`；`apps/screenpipe-app-tauri/src-tauri/src/store.rs:1607` |
| U07 · skills registry 与 GitHub/npm 扩展安装 | registry 可先拉上游 raw GitHub，失败回 bundled；安装时取远端 skill/package。第三方指令/代码下载扩大依赖，不等于上传录制 | 用户打开/安装入口与自动配置扫描分开；registry 有随包兜底。具体第三方包的运行行为不能由本仓静态穷尽 | **有条件保留** 随包/本地 skills 及显式可核来源导入；移除默认后台 registry/运营接线；下载包仅按用户选择调用模型或连接服务，不重新引入遥测/同步。 | 离线随包可用；未选择无 registry 请求；固定来源/版本并保留路径/大小验证；撤销不重写外部 Agent 配置，第三方包不擅自改 Provider、上传轨迹或同步内容。 | `apps/screenpipe-app-tauri/src-tauri/src/skills.rs:886,930–936,1459–1489,1682–1749`；`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:5636–5650,5758–5759` |
| U08 · Bun/Pi/MCP/ACP 与 ffmpeg 等安装、预热、下载 | npm registry、GitHub、相关制品主机；通常是下载包/版本与平台信息，不是录制上传。下载后执行的包可能有独立网络行为/遥测 | 初始化后会 ensure Pi，且 MCP prewarm 在 Pi 安装早退前单独执行；`bun x` 缓存不等于不查网络。npm 安装 shell 还可下载 ffmpeg/调用系统包管理器 | **保留必要运行能力，改为受控供给**：随包/缓存/镜像/显式下载，退出默认预热和隐藏安装统计；runtime 可调用用户选定的本机/远程 LLM，执行和数据流遵守授权。 | 空/热缓存与离线均测；未启用不预热，预置后无隐式下载/统计；核包完整性、失败呈现及最终模型/连接目标，不只验安装成功，也不强制推理纯本地。 | `apps/screenpipe-app-tauri/src-tauri/src/main.rs:1692–1694`；`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:6100–6217`；`crates/screenpipe-core/src/agents/acp/mod.rs:23–28`（导出入口已定位，实际包版本和全部冷启动分支待补核）；`apps/screenpipe-app-tauri/scripts/pre_build.js:45–85,188,229–230,880`；`packages/cli/screenpipe/scripts/postinstall.sh:14–49` |
| U09 · 本地语音/图像/PII 模型权重 | Hugging Face/GitHub 等模型源；下载文件/版本信息。**不能把权重下载写成音频、截图或文本上传**；托管推理见 A07/A08 | 缺模型、启动预下载或用户选择 backend 可触发；cache、模型平台支持与包体按构建不同 | **保留** 本地语音/PII/图像权重和加载能力，采用预置/镜像/显式下载；移除内容云 fallback，不能因权重缺失放宽隐私或停录。 | 预置后离线可运行；缺模型清楚报缺/推迟处理，不发送内容；下载与恢复校验、跨平台支持和持续持久录制分别验收。 | `apps/screenpipe-app-tauri/src-tauri/src/main.rs:1719–1726`；`crates/screenpipe-audio/src/models/download.rs:72–137,242`；`crates/screenpipe-redact/src/adapters/onnx.rs:114`；`crates/screenpipe-redact/src/adapters/opf.rs:100`；`crates/screenpipe-redact/src/adapters/rfdetr.rs:201`；`crates/screenpipe-redact/src/adapters/rfdetr_mlx.rs:113` |
| U10 · i18n 翻译服务与构建时依赖 | 脚本服务使用 `api.gtx.dev`；界面字串/目录与构建资料，不据此声称上传用户录制 | 本地版构建要求 cached i18n；构建工具的联网不等于已安装 App 运行时联网。其他 mode 与发布包需独立证明 | **保留** 中文离线包与本机编译；在线字串生成仅作为单独构建工具评估，不进入运行链，不发送用户上下文。 | cached 构建/运行无翻译服务请求；权限说明/UI 字串离线完整；其他构建模式明示发送材料且不携录制/聊天。 | `apps/screenpipe-app-tauri/scripts/i18n/service.mjs:19`；`apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs:4–9`；`apps/screenpipe-app-tauri/src-tauri/build.rs:601–609`；`apps/screenpipe-app-tauri/scripts/install-local-macos.ts:52–65` |

## 6. 四项需要单独看待的信任问题

这些是本轮盘点时发现或进一步核实的源码事实，不等于已完成漏洞复现；也没有实施修复。

### 6.1 同步加密不自动证明服务端无法解密

S03–S05 使用加密 blob，但自动管理的解锁材料由账号标识加固定域字符串派生；账号标识来自 JWT subject。服务端保存并在 `/init` 返回盐、encrypted_master_key、nonce 等用于解锁的材料。静态上，这不足以支撑“服务端在密码学上没有解密条件”的承诺；不需要据此进一步声称服务端已经读取明文。

证据：`crates/screenpipe-core/src/sync/keys.rs:21–35,91–100`；`crates/screenpipe-engine/src/sync_api.rs:475–490`；`crates/screenpipe-core/src/sync/client.rs:187–239`。本轮已把跨设备云同步列为移除目标，不再以另做加密方案作为保留理由；该信任问题保留作旧数据取回、凭据撤销与远端历史处置的风险记录。删除本机开关不能证明远端历史已删除。

### 6.2 SSH 目标由用户填写，也仍要验证对方身份

S08 的 SSH handler 在 `check_server_key` 无条件返回 `Ok(true)`。注释写 accept-new，但该函数本身没有展示首次信任记录或密钥变化拒绝。它又能发送完整数据库/媒体及部分配置，因此不能只以“自有服务器”判断风险已消失。证据：`crates/screenpipe-connect/src/remote_sync.rs:247–255`。

同文件 `:69–120` 仅排除 store.bin 的旧备份而保留 live store.bin，也没有按该名单排除旧连接/OAuth 文件。按新边界，S08 远端同步退出；这些风险仍关系到旧配置退休和历史副本暴露，不能以“先修 SSH 后保留同步”代替本轮结论。共享的 `VACUUM INTO` 本地一致性快照与恢复能力继续保留。

### 6.3 SecretStore 有无密钥时的明文编码回退

`crates/screenpipe-secrets/src/store.rs:517–531` 在无加密 key 时保存 base64 + 零 nonce，`:610–648` 按零 nonce 兼容读取。base64 是编码，不是加密。静态存在该分支，不代表当前机器的 keychain 失效或现有凭据均为明文。

这对无可用 OS keychain 的独立部署、远端同步/备份和凭据打包很重要。须明确允许的存储模式、告警或拒绝条件，保留已有凭据的可恢复性；不能借退出云服务删除 SecretStore 或绕过数据库单写者保护。

### 6.4 安装供应链与遥测需分别处理

npm CLI 的 macOS shell 可从第三方 latest URL 下载 ffmpeg 并移除 quarantine；桌面构建也有 ffmpeg、Bun、模型等下载。这些首先是制品来源、固定版本、完整性和离线可部署问题，不能全部列作“上传用户数据”。证据：`packages/cli/screenpipe/scripts/postinstall.sh:14–36`；`apps/screenpipe-app-tauri/scripts/pre_build.js:45–85,188,229–230`。

本轮没有执行这些脚本。后续若保留，应分别验证预置/镜像、固定版本、校验和失败呈现；停止统计函数不会顺带解决安装依赖。

## 7. 本地个人版已有的保护及其边界

### 7.1 已核实的原生关断链

`apps/screenpipe-app-tauri/src-tauri/build.rs:601–609` 在**编译期**读取 `SCREENPIPE_LOCAL_EDITION=1` 并发出 `cargo:rustc-cfg=screenpipe_local_edition`；不需要名为 local-edition 的 Cargo feature。它同时禁止与 enterprise-build 混用，并要求 cached i18n。

原生 `local_edition.rs:6,20–24` 读取该编译 cfg；`main.rs:489` 在程序入口调用 initialize，早于 Sentry 初始化，并设置 `SCREENPIPE_DISABLE_TELEMETRY=1`。因此，已正确构建的本地版原生遥测并非只靠默认 `analyticsEnabled=false`，旧设置 true 也不能越过这些发送方的环境闸。

标准本机安装脚本 `scripts/install-local-macos.ts:52–65,245–246` 把上述本地版与 cached 环境传给构建；`scripts/build_macos.sh:18` 本身不设置 edition，**会继承调用环境**，不能因脚本行没写变量就断言 signed 构建一定漏掉。其他渠道及实际安装包仍需产物验证，本轮没有检查安装包。

### 7.2 保护不能跨通道外推

- WebView PostHog 不 init、identify 早退；这覆盖不了独立 npm wrapper、SDK 与外部宿主另起的 MCP 进程。
- 原生禁 telemetry 不等于禁账号同步、分享、训练贡献、手动反馈、OAuth broker、更新、skills/模型下载。
- 消费者 remote_support_logs 已明确跳过本地版；企业管理员日志与手动反馈有各自入口。
- `personal_access` 仅放行本地非 managed 的商业资格，不授予组织权限，也不修改 loopback/LAN 的认证决定。
- 本地版不拉远端 flag，仍可能解析旧 remoteControlPolicy；迁移必须覆盖正常 store、last-good、prev 等恢复路径。

## 8. 后续实施建议顺序

去留按新边界分类，但本轮不实施。每个实际切片先核当时基线和共享消费者；保留的 Agent 可使用用户所选本机或远程 Provider，Composio 集成继续保留。涉及仍须本地处理的独立通道，替代未证明前不能先拆坏，再用未授权的云 fallback 补齐。

| 批次 | 包含编号 | 先解决什么 | 保留与阻塞条件 |
|---|---|---|---|
| ① 纯统计、日志上传与运营限制 | T01–T08、D01–D05、U01/U02/U04/U05 | 删除目标是统计收集/发送、官方日志任务和商业/远控状态机；先安排旧 claim、策略、quota pause、反馈任务退休 | 保留必要本地 health/诊断/通知；无产品账号可采集/回看/查询。不得借此弱化 OS/PII/完整性保护 |
| ② 内容外传、训练、分享与同步 | S01–S08、A06、C05–C07 | 停止后台队列、手动入口及恢复重放；区分凭据、正文、截图与旧云副本 | 保留本机历史/报告/凭据/文件导出；旧数据显式取回和远端删除责任先定义，S08 自有主机不例外 |
| ③ 保住自选 Provider 的 Agent 与隐私处理 | A01–A05、A07–A11 | Agent 的 Chat/报告/LLM 规划接用户所选本机或远程 Provider，退出官方 hosted 默认/结算门禁；独立脱敏/转写/TTS 通道按原处置核本地替代 | 必留 Chat、日报/周报和来源回查；本地模型缺失不阻塞 BYOK。PII 等独立处理仍 fail-closed、不静默回云、不拒录 |
| ④ 保留 Data Connector 与 Composio | C01–C04、S09 | 分开 OAuth、中转、只读查询、写回与持久化；保留 Composio，单独核官方中转的数据流/产品门禁与改接兼容性，补落盘缺口 | 不预先删除 Composio，不承诺已可直连/离线；C01 另按原处置，写回不获默认批准，memory 可供用户所选模型消费但不变成同步 |
| ⑤ 可重复部署与剩余读入 | U03、U06–U10、C08 | 移除默认上游商业/运营依赖，保留受控安装、权重/程序供给和必要离线包；富预览补核 | 下载不夹带用户内容/凭据、不恢复统计；保留 Pipe/skills/runtime、完整性校验，下载后的模型/连接调用按用户授权核验 |

D06 和 §9 底座贯穿每批。C07/C08/U08 的事实缺口继续补证；目标已分类不等于细节已审完。以上顺序不预定删码量，也不把一个编号直接等同一次整目录删除。

### 8.1 每项的实施单与证据

记录编号、保留能力、移除或待评估路径、真实调用者/fixture、旧设置/队列迁移、用户资料取回、凭据/远端历史责任、所选 Provider/Connector 接入及必要本地替代覆盖、UI/CLI/HTTP/MCP 合同、回滚与本地 eval。通过另行授权的有界 SDD 切片实施，结果写该轮 acceptance.md；本报告不是代码验收或执行授权。

至少覆盖：全新无产品账号；旧开关=true 且 token 有效；退出/换账号；离线后重启与 backlog；last-good/prev 恢复。不能只禁下一次点击而让在途任务和重启队列继续上传；必要的凭据撤销应是最小化、明确的一次性操作，不顺带发送内容。

Connector 验收还需覆盖只读/写回隔离、查询参数与请求体最小化、临时读取/缓存/持久索引区分、本地来源可回查、断线增量恢复，以及服务端删除与本地保留规则。保存连接配置与原始正文落库必须分别证明。

网络验收按接收方、用途和数据范围设矩阵：允许用户所选 LLM/BYOK、授权数据源/Composio 的认证与任务请求，以及显式制品下载；禁止的统计、官方日志、训练、同步和分享不共用这份授权。C02 当前官方中转另核，不预先归入删除验收。阻断 Provider/连接服务仍须证明采集持续；不得静默换模型或接收方。PII 失败仍 fail-closed、推迟处理而非丢录制。仅封域名得到网络错误不证明发送器已退役；实际最终目标与下游行为需核对，不能只看 loopback 第一跳。

## 9. 明确保留的底座

| 保留内容 | 为什么不能随外发精简一起删 |
|---|---|
| OS 授权、用户暂停、应用/窗口/URL 过滤 | 决定采集是否被授权，商业资格退出不能放宽 |
| 单 writer SQLite、快照一致性、磁盘/数据完整性、恢复 | 数据丢失无法用“更轻量”补偿；不得以后台预算拦已授权写入 |
| 类型化本地查询、HTTP/CLI/MCP、分页与来源证据 | 内置与外部 Agent 共用可信上下文，允许用户所选远程 LLM 消费任务所需返回内容；访问认证/隐私释放不弱化，不宣称各入口语义已等价或开放接口允许整库同步 |
| 时间线、截图/录制回看、已有日报/周报/会议笔记与 SOP | 保留 App 的可查证体验；切断托管服务不等于删除用户产物 |
| 自选 Provider 接口、必要 Pi/Pipe/ACP 执行能力 | 本机或远程 BYOK 都是允许方向；保留 Agent 编排、上下文控制和本地结果，不强制本地模型，不静默换 Provider 或绕到官方网关 |
| 授权 Data Connector、Composio 集成与只读接入 | 邮箱、日历、文档是上下文来源；必要第三方授权允许，落盘/索引、来源和撤销分别证明；C02 官方中转单独评估，C01 broker 和写回不一并批准 |
| 本地诊断/脱敏/导出，`/health`，本地 `/notify` | 能离线诊断和呈现结果；与官方日志上传、远端公告分开 |
| SecretStore、PII 释放、token 撤销、API/LAN 认证、制品签名 | 都是独立的信任要求；移除账号、云端或组织模式不代表这些保护失去用途 |

## 10. 未验证与完成边界

1. **未证明实际运行请求符合用途边界，也不以零网络为目标。** 用户所选 LLM 和授权 Connector/Composio 可出站。SDK 内部行为、动态下载的 Pi/ACP/MCP/扩展包、PostHog 项目远端配置/自动交互捕获/回放、第三方依赖、平台特有分支不能靠本次源码检查穷尽。应在实际发行产物上用合成数据和受控 endpoint 区分允许调用与未授权外发。
2. **接收端未知。** 本轮未取得 SaaS 部署、子处理者、保留期、备份删除、训练处理、分享链接可见性和服务端鉴权证据。代码中有签名上传/脱敏/密文不等于证明接收端最终如何使用或删除。
3. **默认值有作用域。** 桌面本地版、消费者/官方发行、source/debug、managed、独立 engine、npm wrapper、MCP、SDK 是不同入口；已有安装的开关/token/策略可与新装不同。当前机器究竟编译了什么、存了什么，本轮未检查。
4. **少数项仅完成定位。** C07 团队完整载荷与重试、C08 富预览实际自动加载/fallback、U08 ACP 包常量/全部冷启动链和外部包行为仍需补证；连接器按族归类，未逐个穷尽全部 provider 方法。不能把“未找到更多”写成“绝无其他外发”。
5. **浏览器扩展发布一致性未知。** 仓库 src/dist 的静态观察不能证明商店安装包完全相同；宽权限、远端 base、脚本/cookie 能力要另做最小权限验收。
6. **001/006 不在此改写。** 本轮纠正为允许用户自选远程 LLM/BYOK、保留 Composio，不再要求全部 Agent 纯本地推理；遥测/官方日志、训练、同步和产品门禁仍按原移除方向。没有修改两个线程的规格/实现/fixture。固定源码基线含 006 mock 底座及部分验收；浏览器 mock 不能证明真实 Provider 路由、Composio 中转/改接、原生隐私或录制已验收，产品允许不等于实现完成。
7. **许可与发行不在本轮。** 社区版目标不自动改变当前代码许可；本报告不是许可意见，也未创建/修改 release、tag、发布指针、安装包或生产设置。
8. **本轮交付范围。** 原报告的 52 项事实与证据列保留，按新边界修订处置/验收，加入 Connector 持久化补核、修订阅读规则和实施顺序；README/总评仅加最小导航与边界提示。未改生产代码、001/006、旧 HTML 或总评历史正文，不提交、不推送；表内产品验收仍待实施。

## 11. 本轮文档检查

2026-11-19 按用户确认，允许自选远程 LLM/BYOK、保留 Composio 并单独评估 Screenpipe 官方中转后复验。以下只证明文档一致性与引用可定位，不证明 Provider 路由、Composio 改接、本地替代或原生/网络/安全验收通过。

| 检查 | 实际结果 |
|---|---|
| Python 只读自检：编号连续、无重复及六列主表 | 52 项；T 8、D 6、S 9、A 11、C 8、U 10；编号、六列及主表强调标记全部通过 |
| 原报告事实与证据保留 | 52 行原事实三列和源码证据列 SHA-256 均与修改前一致；本次更新 15 项的处置/验收，另改总览、定义、实施顺序及导航，不重写事实 |
| 依据固定提交执行 `git show 14ea890dc43d45e0c4fb915ac1de60944f239783:<path>` 检查引用 | 169 处完整仓库路径引用、134 个不同路径均存在且行号不越界；含 Composio 接入说明，不等于端到端运行验收 |
| 新旧边界一致性 | 已撤回不允许远程 BYOK、直接退出 Composio 的旧处置；规则、总览、逐项处置、实施顺序、底座及导航同步修订 |
| 三份修改文档的行尾空白、围栏与导航 | 空白/围栏检查通过；README/总评指向最新 §0；总评去掉新增横幅及其空行后的摘要与修改前一致，历史正文未改 |
| `git diff --check -- docs/fork-audit/README.md docs/fork-audit/LOCAL-INFRA-CUT-PLAN.md` | exit 0，无输出 |
| `git diff --no-index --check -- /dev/null docs/fork-audit/TELEMETRY-EGRESS-INVENTORY.md` | exit 1，stdout/stderr 为空；保留真实返回，不标为 exit 0。新文件空白另经自检通过 |
| 工作区范围核对 | 评估 worktree 只涉及报告、README 和总评横幅；原 `.archify/` 与在途改动保留。主 checkout 的 001/006 等在途文件未由本轮修改 |
| App/原生构建/真实网络/服务端留存/产品验收 | not-run；未改代码、运行设置或发布产物，未提交/推送 |

只读自检使用 `python3 -I -`，提取编号并按 T/D/S/A/C/U 分区检查、比较事实/证据列摘要，再在固定提交逐路径/行号校验。原事实三列摘要为 `a4536dfa3b78a27029c853084cc344253489efab731d5549d99fe763611a0634`，原证据列摘要为 `6fb6f243ba6672c2c557546890d789dfc68abb442e9f38506c555a1e1d1ee625`；摘要用于确认没有重写这几列。本次修订后的处置/验收两列摘要为 `dfcdb8e865d1ef0849ba8553145b24d04832b3100bd939777a9960d5f92e73da`。

自检初次将 loopback 地址误当作源码路径，收窄为完整仓库路径后通过；总评历史摘要初次未剔除横幅后的新增空行，修正比较范围后与原摘要一致。这两次为检查器问题，未据此回退文档，也未运行产品测试。

主 checkout 的 `b57db1e80f44d7d2372d0a5dd084955a99328b19` 不自动纳入本报告源码覆盖。最新产品边界已更新，源码证据仍固定原审计提交；后续实现需在当时基线重新定位、协调 001/006 并运行相应 eval。
