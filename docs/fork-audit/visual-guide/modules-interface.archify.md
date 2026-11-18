# 接口与 Agent {#interface-guide}

同一个本地服务里混有查询、控制和业务执行。Infra 化要按职责拆，先固定外部读取的边界。

- HTTP、MCP、CLI 的功能和权限范围需要分别验收。
- 查询可以返回上下文，控制操作必须有明确范围。
- 内置 Agent 保留并接入用户 Provider，外部读取适配同步保留。

@answer scope="现状 c16ac155a · 去留为后续建议 · 静态核对"
@meta locale=zh-CN style=clean quality_profile=showcase
@source mcp title="MCP 实际调用 Engine HTTP" path=packages/screenpipe-mcp/src/index.ts lines=1317:1356
@source http-mcp title="HTTP MCP 的工具注册子集" path=packages/screenpipe-mcp/src/http-server.ts lines=300:334
@source mcp-controls title="MCP 查询与音频控制分发" path=packages/screenpipe-mcp/src/index.ts lines=2286:2333
@source mcp-pipe title="创建 pipe 会写文件并请求安装运行" path=packages/screenpipe-mcp/src/index.ts lines=1480:1507
@source cli title="CLI 直读存储并输出 JSONL" path=crates/screenpipe-engine/src/cli/search.rs lines=29:104
@source router title="OpenAPI 之外继续注册普通路由" path=crates/screenpipe-engine/src/server.rs lines=1167:1221
@source pipes-router title="可选业务与流式接口注册" path=crates/screenpipe-engine/src/server.rs lines=1366:1581
@source ledger title="台账可按请求写回" path=crates/screenpipe-engine/src/activity_ledger.rs lines=21:58
@source ledger-refresh title="台账查询默认 refresh" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=44:53
@source ledger-reconcile title="refresh 触发规则台账生成" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=125:143
@source ports title="生产与开发默认端口不同" path=apps/screenpipe-app-tauri/src-tauri/src/dev_isolation.rs lines=54:62
@source privacy title="数据释放状态" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source chat title="Chat 启动 Pi 或 ACP" path=apps/screenpipe-app-tauri/src-tauri/src/pi.rs lines=3244:3272
@source executors title="多个 Agent executor 注入 PipeManager" path=apps/screenpipe-app-tauri/src-tauri/src/server_core.rs lines=808:849
@source pipe-runtime title="Pipe 调用选定执行器" path=crates/screenpipe-core/src/pipes/mod.rs lines=4476:4498
@source pi title="Pi 子进程、模型和本地 API 凭据" path=crates/screenpipe-core/src/agents/pi.rs lines=1820:1919
@source activity-history title="叙述生成调用 Pi" path=apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs lines=1119:1151
@source tray title="托盘拥有原生录制控制" path=apps/screenpipe-app-tauri/src-tauri/src/tray.rs lines=391:426
@source desktop-http title="桌面控制 HTTP 负责通知和窗口" path=apps/screenpipe-app-tauri/src-tauri/src/server.rs lines=342:370
@source service title="无桌面后台服务入口" path=crates/screenpipe-engine/src/cli/service.rs lines=17:80

## 三个查询入口怎么连？ {#transport-map}

@architecture id=transport-flow title="两条不同的读取路径"
| harness | 外部 Agent | external |
| mcp-adapter | MCP 适配 | backend | source:mcp |
| http-api | 本地 HTTP | backend | source:router |
| history | 活动数据库 | database | source:cli |
| local-cli | 本机 CLI search | backend | source:cli |
| harness > mcp-adapter | 工具请求 |
| mcp-adapter > http-api | HTTP |
| http-api > history | 查询 |
| local-cli > history | 直读 |

| 入口 | 当前怎样工作 | 后续要固定什么 |
| --- | --- | --- |
| HTTP | 服务运行时读数据，带接口状态与分页 | schema、时间、来源、分页、失败语义 |
| MCP stdio | 工具转调 HTTP，含查询和控制 | 上下文工具与副作用工具分开 |
| MCP HTTP | 独立注册一小组工具 | 不能承诺与 stdio 等价 |
| CLI search | 解析活动库，直接用 DB manager | 本机读取范围与隐私策略 |
| CLI JSON 输出 | 每行一个 ContentItem | 明确 JSONL，与 HTTP 外壳区分 |
| SDK | 给其他应用复用采集 | 单独验收平台与录制能力 |
| skills | 告诉 Agent 怎么用接口 | 独立安装，不依赖内部 Pi |

@callout level=warning title="名称不能代表完整能力"
| MCP 的 control-recording 目前只启停音频。全局录制控制仍需核对原生与 CLI 入口。[](source:mcp-controls) |
| CLI search 不经过 HTTP 门禁，但仍使用 DB manager。不能据此推导它跳过所有存储保护。[](source:cli) |

## HTTP 里面要拆开哪些职责？ {#api-map}

@tree id=api-tree title="按职责划分接口"
| server | 本地 HTTP 服务 | - | source:router |
| context | 上下文查询 | server |
| evidence | 搜索、帧、元素、转录 | context |
| aggregates | 活动概览与规则台账 | context | source:ledger |
| control | 本机控制与维护 | server |
| devices | 设备、录制、隐私、健康 | control |
| lifecycle | 保留、删除、备份、恢复 | control |
| business | 业务执行与集成 | server | source:pipes-router |
| automations | pipes、workflow、Agent | business | source:pipe-runtime |
| network | 连接器、云代理、商店 | business | source:pipes-router |

| 接口组 | Infra 方向 | 检查重点 |
| --- | --- | --- |
| health、search、elements、frames | 核心候选 | 来源、时间与缺失原因清楚 |
| meetings、transcript、speakers | 上下文候选 | 媒体与转录引用稳定 |
| activity-summary、activity-ledger | 规则聚合候选 | 与模型总结分开 |
| 设备、隐私、存储维护 | 留最小控制 | 默认查询工具不获破坏性权限 |
| raw_sql | 本地诊断 | 不做外部 Agent 主协议 |
| OpenAPI | 版本化接口说明 | 与实际路由、签入快照一致 |
| pipes、workflow、Agent | 保留并接入用户 Provider；插件化另评 | 找全调度、配置与产物依赖 |
| 云代理 | 待确认的远端适配 | 找全凭据、调用方与在跑任务 |
| 浏览器执行、deep link、桌面控制 | 可选适配 | 配对、动作与窗口职责分开 |

@callout level=note title="读接口也可能做派生写入"
| Activity Ledger 的 refresh 默认开启，查询可能先生成台账。客户端读取上下文时，服务内部也可能写库。[](source:ledger-refresh) [](source:ledger-reconcile) [](source:ledger) |

## 内部 Agent 当前怎样运行？ {#agent-map}

@architecture id=execution-flow title="会话与自动化共用执行层"
| conversation | Chat 与总结 | frontend | source:chat |
| sessions | 原生会话控制 | backend | source:chat |
| pi-runner | Pi 或 ACP | backend | source:chat |
| scheduler | Pipe 调度 | backend | source:executors |
| selected-executor | 选定 Agent 执行器 | backend | source:pipe-runtime |
| provider | 已配置模型或服务 | external | source:pi |
| conversation > sessions | 启动会话 |
| sessions > pi-runner | 选择后端 |
| pi-runner > provider | 模型请求 |
| scheduler > selected-executor | 触发任务 |
| selected-executor > provider | 生成结果 |

001 已确认所有桌面构建的 raw Pi 拒绝 Cloud，含共用后台入口。core PiExecutor、ACP、CLI 保留各自合同。

下表其他开放或收敛建议仍需独立规格。标题、Brain、Live View、Agent setup 和 Cloud Agent 不因 001 自动获准改造。

| 模块 | 不做登录的版本 | 后续 Infra |
| --- | --- | --- |
| 桌面 raw Pi 与 provider | 001 先解除默认托管与 Cloud 派发 | 保留并接入用户 Provider；独立执行链另评 |
| ACP | 按实际 Harness 凭据使用 | 外部互操作可选 |
| skills | 保留已有本地说明 | 留外部读取必需包 |
| pipes | 本地功能先开放 | 保留，接入用户 Provider；插件化另评 |
| Chat、标题、日报、首启摘要 | 先开放 | 保留，使用自选 Provider |
| Activity History、Brain、Live View | 先开放 | 保留，使用自选 Provider |
| Agent setup、自动探测、Cloud Agent | 本地与远端依赖分别显示 | 留显式接入，取消后台自动注入 |

@callout level=note title="Pipe 可以选择不同执行器"
| 现有注册包括 Pi、ACP 和 cloud-agent。调整执行器时检查选定执行器，不能只搜索 Pi 进程。[](source:executors) [](source:pipe-runtime) |
| Activity History 的叙述生成会调用内部 Agent。它与规则台账 Activity Ledger 分开处理。[](source:activity-history) |
| STT、PII、semantic 与 Ledger 有独立实现。调整 Pi 边界后仍要清理接线并验收保留能力。 |

## 桌面精简后，哪些操作仍有入口？ {#desktop-map}

| 桌面模块 | 长期形态建议 | 不能丢的职责 |
| --- | --- | --- |
| 首启流程 | 最小 setup | OS 授权、目录、采集与隐私配置 |
| Timeline、Search、Viewer | 可选查看器 | 回到原始帧和音频证据 |
| Meetings、Chat、Brain 等页面 | 逐个决定去留 | 先保留下层数据与查询 |
| Settings | 必要控制入口 | 设备、API、隐私、存储、恢复 |
| Tray、Dock、overlay、通知 | 控制客户端或 CLI 伴随入口 | 暂停、故障、权限、低盘提醒 |
| Connectors、browser | 可选集成 | 凭据与外发动作范围 |
| 权限、恢复与诊断 | 必须有替代入口 | 采集故障可定位并恢复 |

@callout level=warning title="两个本地端口职责不同"
| Engine 默认 :3030 提供上下文与控制。桌面默认 :11435 主要管通知和窗口。端口可配置，开发隔离使用不同默认值。[](source:router) [](source:desktop-http) [](source:ports) |
| 桌面通知服务不能直接当作无桌面采集服务。 |
| 托盘可直接调用原生录制控制。去掉它前，先验证 CLI/API 能接替这些操作。[](source:tray) [](source:service) |

## 对外接口要返回哪些状态？ {#status-contract}

| 情况 | 返回含义 | 调用者怎么做 |
| --- | --- | --- |
| 查询成功且无匹配 | 本次未返回匹配，历史完整性另查 | 调整筛选并检查 privacy 状态 |
| partial | 只返回部分结果 | 保留缺口与来源状态 |
| privacy_pending | 隐私处理尚未完成 | 等待后按规则重试 |
| privacy_surface_unavailable | 当前接口无释放适配器 | 改用支持的接口 |
| Vault 锁定、存储恢复中 | 当前数据暂不可读 | 解锁或修复后再读 |
| serving，但未 capturing | 能查历史但没在录新数据 | 检查采集意图和设备状态 |

状态表是后续契约检查目标。当前隐私错误已有区分，其余格式仍需按路由对齐。[](source:privacy)

实际字段与各入口差异见目录中的“外部怎么读数据”。

## 修改接口或调整 Agent 边界前核对 {#interface-checks}

- [ ] 每个工具标清查询、控制或外发动作。
- [ ] MCP 两种传输分别验证工具与参数。
- [ ] CLI 与 HTTP 的时间、筛选和隐私范围经过比对。
- [ ] OpenAPI 与实际可用路由同步。
- [ ] 调整内置 Agent 边界后，STT、规则台账和采集仍工作。
- [ ] 去掉桌面入口前，CLI/API 能接替必要控制。
- [ ] 受限、等待、失败和无结果能区分。
