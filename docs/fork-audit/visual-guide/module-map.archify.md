# 模块依赖与裁剪 {#module-map-guide}

先固定保留与开放的边界，再按规格处理自动触发和共享执行层；采集、查询和历史读取继续保留。

- 删除页面不会自动停止后台任务。
- 同一文件可能同时放生成、历史读取和共享函数。
- 每轮只改一条链，先立规格，验收后再继续。

@answer scope="基线 c16ac155a · 重点入口静态映射 · 去留与先后为建议"
@meta locale=zh-CN style=clean quality_profile=showcase
@source capture title="采集库由 Engine 与 SDK 复用" path=crates/screenpipe-capture/src/lib.rs lines=5:16
@source capture-caller title="帧持久化后才提交 semantic" path=crates/screenpipe-engine/src/event_driven_capture.rs lines=4109:4132
@source audio title="音频先保存并登记，转录可延期" path=crates/screenpipe-audio/src/audio_manager/manager.rs lines=1616:1685
@source db title="单写者、故障隔离与恢复" path=crates/screenpipe-db/src/lib.rs lines=5:26
@source storage title="存储模式与描述符" path=crates/screenpipe-db/src/storage/mod.rs lines=51:92
@source semantic title="可选规则整理不阻塞采集" path=crates/screenpipe-engine/src/semantic_worker.rs lines=5:20
@source ledger title="规则台账从持久记录构建" path=crates/screenpipe-engine/src/activity_ledger.rs lines=21:48
@source ledger-route title="查询可触发规则台账生成" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=125:149
@source privacy title="隐私释放检查" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source privacy-caller title="HTTP 注册隐私与存储中间件" path=crates/screenpipe-engine/src/server.rs lines=1622:1632
@source cli title="CLI search 直接使用 DB manager" path=crates/screenpipe-engine/src/cli/search.rs lines=29:104
@source mcp title="MCP 调用 HTTP" path=packages/screenpipe-mcp/src/index.ts lines=1317:1356
@source tray title="托盘直接启动或停止原生采集" path=apps/screenpipe-app-tauri/src-tauri/src/tray.rs lines=391:426
@source service title="Recorder 与 Server 已有两种运行方式" path=crates/screenpipe-engine/src/cli/service.rs lines=17:80
@source chat title="Chat 生命周期调用 Pi 会话" path=apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-session-lifecycle.ts lines=280:303
@source chat-migration title="聊天迁移目前由会话 hook 触发" path=apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts lines=338:363
@source title title="标题使用内部会话" path=apps/screenpipe-app-tauri/lib/utils/generate-title-with-preset.ts lines=196:221
@source title-caller title="会话保存时异步生成标题" path=apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts lines=773:818
@source daily title="日报组件调用生成 helper" path=apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx lines=219:241
@source daily-cache title="日报生成关闭后仍可读缓存" path=apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx lines=289:312
@source first-run title="首启摘要调用共享后台函数" path=apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs lines=484:509
@source startup title="桌面启动 Activity History 与首启任务" path=apps/screenpipe-app-tauri/src-tauri/src/main.rs lines=2444:2464
@source history title="History 的通用函数调用内部 Agent" path=apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs lines=1119:1151
@source history-read title="Activity History 另有读取命令" path=apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs lines=1715:1741
@source history-tick title="History 后台任务检查 activities 配置" path=apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs lines=1921:1954
@source meeting title="会议摘要由会议结束事件触发" path=crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md lines=1:29
@source finalizer title="会议摘要 finalizer 恢复未完成任务" path=crates/screenpipe-engine/src/meeting_summary/finalizer.rs lines=68:101
@source refresh title="finalizer 会再次请求摘要刷新" path=crates/screenpipe-engine/src/meeting_summary/finalizer.rs lines=338:361
@source brain title="Brain 视图调用生成器" path=apps/screenpipe-app-tauri/components/settings/brain-overview.tsx lines=1724:1750
@source live-refresh title="Live View 刷新会运行 Pipe" path=apps/screenpipe-app-tauri/components/settings/brain-overview.tsx lines=1252:1279
@source workflow title="Workflow 草稿调用共享后台函数" path=apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs lines=877:905
@source workflow-job title="Workflow 定时任务会运行 Pipe" path=apps/screenpipe-app-tauri/lib/workflows/scheduled-discovery.ts lines=201:229
@source cloud-workflow title="云 Workflow 使用单独的远端适配" path=apps/screenpipe-app-tauri/components/workflows/cloud-workflows.tsx lines=25:57
@source classifier title="独立 Engine 可另启事件分类器" path=crates/screenpipe-engine/src/bin/screenpipe-engine.rs lines=1604:1634
@source catalog title="读取 Workflow catalog 不启动分析" path=crates/screenpipe-engine/src/routes/workflows.rs lines=144:174
@source cloud title="Cloud Agent 是注入的执行器" path=apps/screenpipe-app-tauri/src-tauri/src/server_core.rs lines=808:849
@source setup title="后台探测并修复外部工具配置" path=apps/screenpipe-app-tauri/src-tauri/src/skills.rs lines=219:251
@source explicit-setup title="外部 Agent 的显式配置入口" path=crates/screenpipe-engine/src/cli/agent.rs lines=75:102
@source pipe-routes title="Pipe 路由注册依赖 manager 存在" path=crates/screenpipe-engine/src/server.rs lines=1366:1392
@source pipe-runtime title="Pipe 使用选定执行器" path=crates/screenpipe-core/src/pipes/mod.rs lines=4476:4498
@source desktop-scheduler title="桌面启动 Pipe 调度" path=apps/screenpipe-app-tauri/src-tauri/src/server_core.rs lines=948:970
@source engine-scheduler title="独立 Engine 同样启动 Pipe 调度" path=crates/screenpipe-engine/src/bin/screenpipe-engine.rs lines=1703:1731
@source session-runner title="原生会话分派 Pi RPC 或 ACP" path=apps/screenpipe-app-tauri/src-tauri/src/pi.rs lines=3244:3272
@source shared-kill title="ACP 仍复用 Pi 文件中的进程清理函数" path=crates/screenpipe-core/src/agents/acp/executor.rs lines=476:495

## 查路径时，用哪些简称？ {#path-key}

| 简称 | 仓库相对目录 |
| --- | --- |
| F | `apps/screenpipe-app-tauri/` |
| N | `apps/screenpipe-app-tauri/src-tauri/src/` |
| E | `crates/screenpipe-engine/src/` |
| C | `crates/screenpipe-core/` |
| A | `crates/screenpipe-audio/src/` |
| D | `crates/screenpipe-db/src/` |

下表路径接在对应目录后。出处可查看固定源码范围；完整功能面仍见原审计清单。

## 哪些底座不要随内置 AI 边界调整一起裁？ {#core-map}

| 模块与去向 | 入口路径 | 谁调用／何时启动 | 需要联动与接替 |
| --- | --- | --- | --- |
| 屏幕与文字：保留 | `crates/screenpipe-capture/src/paired_capture.rs` | E/event_driven_capture；SDK 也复用 | 保留触发、a11y／OCR、隐私、图片和帧写入 |
| 音频与 STT：保留 | A/audio_manager/manager.rs | AudioManager 录制与处理链 | 原音频先保存；说话人和摘要分开取舍 |
| 存储与恢复：保留 | D/lib.rs、storage/mod.rs | 采集、派生和查询共同使用 | 单写者、旧格式与故障恢复没有删减替代 |
| semantic：单独选择 | E/semantic_worker.rs | event_driven_capture 在帧落盘后提交 | 停派生入口，不影响原帧保存；保留旧结构记录 |
| Activity Ledger：保留候选 | E/activity_ledger.rs、routes/activity_ledger.rs | 查询可触发 refresh；History 也取台账 | 调整 History 生成时保留 Ledger 与证据读取 |
| 隐私释放：保留 | E/routes/privacy_release.rs | E/server.rs 中间件注册 | 更换接口时仍保留安全释放，不能直接绕过 |
| HTTP／MCP／CLI：保留查询 | E/server.rs、cli/search.rs；packages/screenpipe-mcp | MCP 调 HTTP；CLI 用 DB manager | 分别保留功能、权限和失败状态，不能整组删路由 |
| 最小本机控制：保留职责 | N/tray.rs；E/cli/service.rs | 托盘直调原生；CLI 可运行后台服务 | CLI／API 接替仍需验收；不能先删暂停与恢复入口 |

采集与落盘关系见源码。semantic 在持久帧之后执行，音频保存先于可延期转录。[](source:capture) [](source:capture-caller) [](source:audio) [](source:semantic)

存储、隐私、查询与控制是共享底座。减少生成功能时继续使用它们。[](source:db) [](source:storage) [](source:ledger) [](source:ledger-route) [](source:privacy) [](source:privacy-caller) [](source:mcp) [](source:cli) [](source:tray) [](source:service)

## 上层模块从哪里拆，哪些要一起改？ {#consumer-map}

下表“接替”是后续建议。内置 AI 保留并接入用户 Provider；外部 Agent 的数据入口已有实现，生成与写回接替仍需设计。

| 模块 | 入口路径 | 调用者／后台 | 接替建议 | 联动修改与历史 |
| --- | --- | --- | --- | --- |
| Chat | F/app/chat/page.tsx；N/pi.rs | use-pi-session-lifecycle；ACP 预热 | 用户 Provider 或外部 Agent 显式接入 | 会话、预热、发送和事件一起处理；先给历史迁移留入口 |
| AI 标题 | F/lib/utils/generate-title-with-preset.ts | use-chat-conversations 保存时异步调用 | 保留，使用用户 Provider | 统一配置；保留已存标题与来源 |
| Timeline 日报 | F/lib/daily-summary-pi.ts | daily-summary.tsx 按需触发 | 保留，使用用户 Provider | 保留日期缓存读取与生成入口 |
| 首启摘要 | N/first_run_summary.rs | onboarding arm；main 启动后台任务 | 保留，使用用户 Provider | arm、tick、重试、通知联动；保留已存 chat |
| Activity History | N/activity_history.rs | 手动命令与后台 tick | 保留，使用用户 Provider；Ledger 继续保留 | 统一配置，保留历史读取；共享 helper 另处理 |
| 会议摘要 | C/assets/pipes/meeting-summary/pipe.md | 会议结束事件；finalizer 恢复和重投 | 保留，使用用户 Provider | Pipe、触发、重投和状态一起处理；保留转录与会议 |
| Brain／Live View | F/lib/live-views/generate-live-view-with-pi.ts | brain-overview 创建与 Pipe 刷新 | 保留，使用用户 Provider | 生成、刷新、绑定任务联动；保留模板、画布与产物 |
| 本地 Workflow | N/workflows_runtime.rs；F/lib/workflows/scheduled-discovery.ts | 草稿、分析和 Pipe 定时任务 | 保留，使用用户 Provider；外部编排另评 | 手动与定时入口共用 Provider 配置；保留 catalog、草稿与进度 |
| 云 Workflow／事件分类器 | F/components/workflows/cloud-workflows.tsx；E/workflow_classifier.rs | 云页面轮询；独立 Engine 的 enable_workflow_events | 待确认的远端适配 | 两条链分别处理；调整 Pi 不会自动停分类器 |
| Cloud Agent | C/src/agents/cloud.rs | server_core 注册；选用它的 Pipe 调用 | 待确认的显式远端 adapter | 先处理关联 Pipe，再调整注册；保留凭据和任务历史 |
| 自动 Agent setup | N/skills.rs；E/cli/agent.rs | 桌面启动后的探测与配置修复 | 复用显式 agent setup | 停自动修复，保留用户配置、skills 和退出标记 |

Chat 与标题的直接调用可分别核对。历史迁移目前挂在会话 hook，不能只删除页面。[](source:chat) [](source:chat-migration) [](source:title) [](source:title-caller)

日报缓存、首启任务与 History 读取各有独立入口。调整生成入口时保留已有输出。[](source:daily) [](source:daily-cache) [](source:first-run) [](source:startup) [](source:history-read) [](source:history-tick)

会议、Live View 与 Workflow 都使用共享任务能力。调整调度前先处理这些消费者。[](source:meeting) [](source:finalizer) [](source:refresh) [](source:brain) [](source:live-refresh) [](source:workflow) [](source:workflow-job) [](source:catalog)

云 Workflow 页面与事件分类器是两条入口，分别处理。Cloud Agent 与自动接入也分别收拢。[](source:cloud-workflow) [](source:classifier) [](source:cloud)

显式 `screenpipe agent setup` 可继续复用。取消自动修复时保留显式安装。[](source:setup) [](source:explicit-setup)

## 哪些共享部分应当最后处理？ {#shared-map}

@architecture id=shared-dependencies title="调用关系决定摘除先后"
| first | 首启摘要 | frontend | source:first-run |
| workflows | Workflow 草稿 | frontend | source:workflow |
| helper | 通用后台会话 | backend | source:history |
| session | Pi 或 ACP 会话 | backend | source:session-runner |
| pipe-users | 会议与视图任务 | frontend | source:meeting |
| manager | PipeManager | backend | source:desktop-scheduler |
| executor | 选定执行器 | backend | source:pipe-runtime |
| first > helper | 调用 |
| workflows > helper | 调用 |
| helper > session | 启动 |
| pipe-users > manager | 触发 |
| manager > executor | 执行 |

| 共享部分 | 当前依赖 | 后续处理边界 |
| --- | --- | --- |
| N/activity_history.rs 通用 helper | 首启摘要、Workflow 草稿等 | 先迁调用者，再决定移动或删除函数 |
| PipeManager 与 scheduler | 桌面和独立 Engine 都会启动 | 两处构造、事件、连接触发与在跑任务一起核对 |
| Pipe 路由 | 当前注册依赖 manager 存在 | 保留；若未来调整执行器，先让历史读取脱离 manager |
| Pi／ACP／cloud executor | Pipe 选定执行器；原生会话另有入口 | 001 只改桌面 raw Pi；core PiExecutor、ACP、cloud executor 各守原合同 |
| 通用进程清理 | ACP 复用 Pi 文件中的函数 | 物理删除 Pi 文件前迁出仍需保留的公共函数 |

原生会话与 Pipe 执行是两条入口。只停一个调度器，不能推导所有内部生成已停止。[](source:session-runner) [](source:pipe-runtime) [](source:desktop-scheduler) [](source:engine-scheduler) [](source:shared-kill)

## 如何按风险安排每轮改造？ {#removal-order}

001 当前先改桌面 raw Pi 的默认与托管拒绝，包含共用后台入口。它不按下表从阶段 1 开始，也不把首启或 History 改成手动触发。

下表是后续结构性收敛建议。只有后续规格明确范围时才执行，不能替代 001 的任务拆解。

| 建议阶段 | 具体模块候选 | 放在这里的依据 | 结束条件 |
| --- | --- | --- | --- |
| 1 · 收敛自动触发 | Agent setup 自动修复、首启摘要、History 自动生成 | 页面外仍有后台任务 | 改为显式请求或用户触发，保留配置与历史读取 |
| 2 · 收敛生成入口 | AI 标题、日报、Chat、Brain 创建 | 直接调用内部会话 | 统一走用户 Provider，保留已有输出 |
| 3 · 收敛任务触发 | 会议摘要、Live View 刷新、Workflow、Cloud Agent Pipe | 事件与定时任务依赖 PipeManager | 接入用户 Provider，处理在跑任务并保留产物 |
| 4 · 调整共享执行层 | 通用后台 helper、PipeManager、Pi／ACP／cloud executor | 仍被前述模块调用 | 消费者统一 Provider 配置，历史接口能独立工作 |
| 5 · 再议终端与部署 | 查看器、托盘、个人云集成；企业托管按已确认方向移除 | 涉及控制替代与数据兼容 | 必要控制、旧数据读出和恢复均可用 |

阶段 1 到 3 可按独立链交错推进。共享层的结构性拆解要等消费者迁移；001 先在桌面共用入口拒绝托管，不拆执行器。

Pipe 历史读取当前依赖 manager，若未来移除执行器，先解耦再处理。[](source:pipe-routes)

@callout level=warning title="停用不等于清理用户数据"
| 不删除历史 migration，不用清表来模拟回滚。先停止运行入口，再单独规划数据迁移或清理。 |
| 物理文件相邻、名称相似，都不能代替调用关系。Activity Ledger 与 Activity History 分开处理。 |

## 哪些边界还需要实机确认？ {#removal-checks}

- [ ] 先立本轮规格，注明具体入口、调用者与接替方式。
- [ ] 手动、定时、事件、重试和预热入口都已核对。
- [ ] Cloud Agent 的远端在跑任务另查撤销与生命周期。
- [ ] Workflow classifier 的独立开关与启动入口另查。
- [ ] 旧会话、台账、会议、任务和产物仍可读。
- [ ] 采集、STT、隐私与单写者没有被共享文件删除牵连。
- [ ] 桌面精简前，CLI／API 能接替暂停、权限与恢复。
- [ ] 重走录制、查询、积压、故障和重启验收后再记完成。
