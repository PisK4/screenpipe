# 039 深入取证笔记

## T006 — 名单、取舍与停止依据

研究基线始终为 `c8f42f664c8faf112195da96a0ffc2f297475315`。稳定名单见 [selection.json](selection.json)，本轮深入 **20 个主文件**，R01–R20；R21–R25 未分配。关联 caller、测试与领域文档仅作支撑，不消耗额外名额，也不声称已完成这些支撑文件的全职责调查。

### 选择方法与边界

先由 240 候选的职责群、批量 200 提交热度及轻量入口声明浏览，按 A 直接职责混杂/知识分散线索 → B 大且活跃/职责待核 → C 内聚反例选择；没有以总行数取 Top 25。D 分类未知在人工复核后为 0，不为凑层级造待核对象。A/B 的混杂是选取线索，不是深入前已经确认的缺陷。准确路径、编号、层次和逐项入选证据保存在 selection.json，正式地图会完整呈现。

R01 虽最大且热度 8，但入选理由是创建/调度/执行/历史同时存在；R09 connections UI 热度 0，仍因图标/OAuth/provider 表单/MCP 共置入选；R18 脱敏 pipeline 仅 989 行、约 410 测试行，作为 depth/locality 反例而非机械拆分目标。R19 凭据存储与 R20 SDK 覆盖独立责任域。多个同领域文件均占名额，没有合并计数。

**停止在 20 的原因**：已覆盖自动化、Agent 桥接、采集、写入、音频、隐私、设置/前端状态、连接 UI/HTTP、查询、平台树、桌面 IPC/健康、MCP、共享 workflow UI、语义、脱敏、凭据与 SDK；前三层代表已有具体源码入口。追加 5 个相近主文件会主要重复音频/Agent/桌面状态领域，本轮没有足够直接证据证明边际定位收益更高，因此保留名额而不凑数。未选文件仍待调查，不以群已覆盖冒充各文件完成。

### 层内取舍与未选代表

- `crates/screenpipe-core/src/agents/pi.rs`（6059 行，热度 5）与 `agents/acp/runtime.rs`（7417 行，热度 1）：待调查。本轮先读 App pi 桥接与 PipeManager 检查 caller 知识；未断言 core 两文件无结构问题。后续依跨层证据判断，不默认 Agent 为首批。
- `components/settings/pipes-section.tsx`（3858 行，热度 7）与 recording-settings（3865 行，热度 1）：前者与 R01 自动化链重叠、后者与 R07/R08 设置链重叠，暂延后；仍待调查，不据熟悉度预定首批。
- 音频 device_monitor（3551 行，0）、reconciliation（3166 行，1）、meeting_piggyback（2755 行，2）：R05 先核对上层生命周期与依赖，不能把 manager 结论外推到这三个实现。
- shortcut_reminder.swift（4221 行，0）、Windows 平台树、timeline/rewind 与 meeting UI：平台/显示验收成本高，轻量声明不足以优先于已见职责交叉；保持待调查，不代表无问题或允许跳过实机验收。
- DB maintenance（2492 行，0）、storage lifecycle（1907 行，0）、redact regex（2609 行，0）：R04/R18 先覆盖写入/脱敏调用 seam；这些底层实现尚未深入，不能直接推荐拆分。
- 其余 220 个未深入项均保留在 inventory.md / research.md 的完整清单，并标注有界职责群取样的延后理由、混杂与布局未知。不是规模排行榜，也不是待重构工单。

## 取证组织与实际命令

T007–T010 的四批各覆盖已选 5 个主文件。只读取证可分工，单一写入者串行整合本文件和正式地图；调查者不改源码、不改共享文档、不运行产品或访问用户数据。T011 的 R21–R25 无实际主文件，记录不适用并核对累计 20。

实际重放入口（完整20组 Git 数组命令与退出状态另存 source-evidence.json）：

```bash
python3 -I specs/039-large-file-navigation/scripts/collect_evidence.py
```

以下逐项记录以源码证据为主；测试只定位、不运行，未确认行为合同独立登记，不以结构建议夹带语义变更。

## T007 — R01–R05

本批委派曾因 API 429 终止，没有交付可采纳结论；由主执行者直接用固定 B 的 git show/git grep 取证完成。429 不是产品失败，也不是研究通过证据。阅读主要职责实现与所有公开入口，关联文件只核对相关使用点；不声称每个条件分支均已做运行证明。

### R01 — 自动化运行与调度

**现状**：`crates/screenpipe-core/src/pipes/mod.rs`，15218 行，已识别内嵌测试≈5819，非已识别测试≈9399，热度8。职责从配置/创建（`crates/screenpipe-core/src/pipes/mod.rs:524,3611,7940`）、本地覆盖与墓碑（同文件`:1069,1138`），到执行/结果分类（`:2491,4279,4897`）、调度/事件（`:6248,7728,8478`）、历史与会话清理（`:3996,4048,9379`）。调度属于 Pipe，不属于 AIAgent；`docs/features/pipes.md` 与 `docs/features/agent.md` 的区分必须保持。

**现有 interface**：`PipeManager::new` 接受目录、executor map、可选 PipeStore、API port（`:3229`）；caller 要设置本地 key/token registry、回调、run guard/context（`:3377–3425,6233–6248`），再 load/start scheduler。`create_pipe` 先验证标识/长度和 frontmatter、写入准入，再原子落盘；加载失败保留完整文件并报 ReloadFailed，不覆盖已存在目录（`:3611–3656`）。`run_pipe` 阻塞到执行结束，禁止持外层 manager mutex 等待（`:4198–4202`）；后台入口先在短锁内取快照，拒绝 suspended、同名运行及存活 PID（`:4279–4328`）。执行还要准备权限/token、上下文、Agent fallback；不能把手动/事件/定时的权限差异当重复代码直接合并。`start_scheduler` 先 stop 旧 loop，再增加 generation，防重启残留（`:6248–6263`）。`PipeStore` 是现有持久化 seam，CLI 的 None 仅 best-effort；默认 event claim 永远成功，不可承诺跨进程去重（`:1663–1700`）。错误包含配置/已存在/准入/进程/结构化模型错误，读取工具失败另分类，不等于所有非零输出可重试（`:2423–2960`）。资源条件是不能长持 manager 锁、同 Pipe 在途互斥、后台停用信号及执行清理；本轮未测容量或调度延迟。

**caller / 依赖**：App `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:821,828,919` 创建、注入 guard、启动；CLI/独立引擎 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1339,1377`、`crates/screenpipe-engine/src/cli/pipe.rs:42` 消费。core 依赖 executor/PipeStore；engine/App 适配持久化和 UI，不应让 core 依赖 App。`pipes_api.rs` 通过共享 manager 对外，不应绕过创建准入。公开配置/调度 helper 被调用处经符号检索核对，未宣称全部外部脚本已枚举。

**重复 / 测试**：后台执行与同步执行分别在`:4279`和`:4897`维护在途/PID/Agent/权限流程，是可见重复知识；是否可合并必须先比对语义，当前不是纯移动。测试主区为`crates/screenpipe-core/src/pipes/mod.rs:9417–15218`，另`:9276–9287,9322–9326`；覆盖创建、frontmatter、调度、错误/日志等，**已定位未运行**。相关`pipes/builtin_migrations.rs`测试仅作支撑，未深入。

**结构建议**：按职责整理，不新造公共 interface。保留现有`pipes/mod.rs`导出与manager组合，拟议`pipes/config.rs`配置/序列化≈900–1200、`pipes/local_files.rs`覆盖/墓碑/PID/日志存储≈1000–1400、`pipes/agent_resolution.rs`≈600–800、`pipes/process_result.rs`≈600–750、`pipes/schedule.rs`≈1200–1500、`pipes/event_dispatch.rs`≈600–800、`pipes/execution.rs`≈1600–2200；manager/registry facade≈1300–1800。均为非测试implementation粗估，测试留在所属规则旁，物理行会更高。**>800例外**：配置需兼容读写一体；local_files保留写入/恢复顺序；schedule保留时区/next-run同一规则；execution保留权限→进程→完成/清理事务；manager保留共享状态及公开surface。代价是仍有较大文件，后续按实际读写合同再切，不能此轮假装已达600。

Deletion test：删除这些实现文件，复杂度会回到同一个manager/多个运行入口，并不会消失；它们承担规则，不是参数转发。阅读收益是从文件名定位配置/调度/执行，locality提升；caller只认既有导出，不学习新生命周期。验证成本高，涉及持久化/时区/并发/权限；先保持行为搬迁，语义归并另立切片。**行为线索**：本批未确认新增独立缺陷；CLI无持久化的去重限制是现有合同，不标bug。未知：完整executor差异及所有事件触发适配未逐个深入。

### R02 — 桌面 Agent 会话桥接

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/pi.rs`，10689行，测试≈3301，热度2。聚合事件投影（`:25,213,660`）、安装/扩展修复（`:1847–2656`）、Provider映射/准入（`:2716,2972,3567–3970`）、会话池/进程（`:1176,1521`）、启动（`:3988`）、prompt/queue/steer/abort（`:5582–6053`）、热切模型/ACP操作（`:6088–6540`）及清理（`:7132`）。这里是App适配层，不与core Agent executor视为同一职责。

**现有 interface**：Tauri命令和内部`pi_start_inner/pi_prompt_inner`并存；session默认`chat`，内部用途由可信`PiStartScope`区分（`:3275–3305,3547`）。启动先拒绝search-only、读取已初始化设置快照、通过connection/启用模型/Provider准入，后验证项目目录和launch fingerprint，再复用或创建进程（`:3988–4042`）。fingerprint、runtime_id、provider_snapshot和set_model_guard约束并发复用/热切，不能只按session字符串复用（`:1521–1565`）。prompt取得conversation lease、prepare/附上下文后进统一命令队列，收到启动确认再mark_synced（`:5603–5631`）；queued prompt与steer/abort的取消范围不相同（`:5634,5976–6003`）。错误为String但经投影过滤，不应泄露原始stderr/凭据；后台安装失败和extension safe-mode另处理（`:660,906,2125–2337`）。pool锁、子进程EOF/终止、queue drain及临时内部会话清理是资源条件；本轮不运行进程。

**caller / 依赖**：`activity_history.rs:997–1013`订阅内部事件并start/prompt；`apps/screenpipe-app-tauri/src-tauri/src/chat_control.rs:110,219,237,333`构造配置和调度。前端发送路径经Tauri注册/生成绑定；内部用途不允许被交互caller伪造。App→core ACP/Pi、secret store、settings、queue；不把App状态反向塞入core。

**重复 / 测试**：Provider错误分类与R01进程结果分类都理解结构化模型错误，但面向用户投影与自动化fallback合同不同，不能凭字符串相似归并。配置准入同时在start与投递路径检查是防陈旧快照，不是无意义重复。测试`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:7433–10689`及`:2525–2538,2940–2970`，**已定位未运行**；queue测试仅相关使用点。**基线漂移**：最新Master-2已修改本文件的BYOK准入，地图仍描述B，后续实施必须重新核对该修复，不能回搬B的旧实现。

**结构建议**：保留现有`pi.rs`命令/再导出，拟议`pi/provider_config.rs`≈1100–1400、`pi/process_install.rs`≈1000–1400、`pi/error_projection.rs`≈650–800、`pi/extensions.rs`≈700–1000、`pi/session.rs`≈1000–1400、`pi/launch.rs`≈1400–1800、`pi/commands.rs`≈800–1100。为非测试粗估，subject测试同行。**>800例外**：Provider写配置与准入同目标；安装探测/修复同恢复链；extensions保留必需包信任规则；session/launch保留并发身份与清理；commands保留队列操作语义。代价是首轮仅改善导航，不把复杂launch拆成参数隧道。

Deletion test：删除新文件会把安装、身份、协议和错误知识回填命令caller，复杂度并不消失；公共Tauri名、session和queue合同不变，caller负担不增加。阅读收益高，locality较高；热度2但近期修复敏感；验证需原生队列+并发/重启/后台准入，不宜最先切。**行为问题**：不把B与Master-2差异当新发现bug；本轮未确认其他运行缺陷。未知：所有外部Provider/ACP进程与真实凭据均未验收。

### R03 — 事件驱动采集编排

**现状**：`crates/screenpipe-engine/src/event_driven_capture.rs`，6711行，测试≈2219，热度0。trigger/归并（`:343–558`）、capture节奏/活动状态（`:638–765`）、power/high-FPS与warm等待、主loop（`:1017`）、焦点元数据/遮罩/显示器归属（`:2507–3201`）、截图+AX/OCR与paired persistence（`:3345–4007`）、损坏检查（`:4478`）。

**现有 interface**：`event_driven_capture_loop`接收DB、monitor/identity、SnapshotWriter、activity feed、walker config、trigger channel、stop信号、metrics/cache及隐私/DRM/语言/power/focus等（`:1017–1043`）。caller必须提供同一monitor的状态，不得用cursor替代窗口center归属（`:3190–3201`）。截图禁用与视觉检查分别解析（`:1054–1066`）；主loop维持last_db_write、elements hash/cache与correlation，不能把旧frame hash当新树复用依据（`:1150–1155,2100–2110`）。截图走privacy-filtered入口（`:3356–3363`），AX worker超时/饱和记录并降级（`:3632–3660`），resolved URL再次过滤（`:4000–4007`）；保留原始授权捕获与推迟语义投影的原则不改变。stop/monitor任务结束时RAII释放截图source（`:1049–1052`）；timeout不是能取消任意OS阻塞的保证。

**caller / 依赖**：主loop实际caller为`crates/screenpipe-engine/src/vision_manager/manager.rs:779`；engine依赖screen/a11y/capture/db与snapshot writer，semantic_tx为下游可选投影，不应反向阻塞录制。`CaptureTrigger::as_str`是SDK等记录格式知识，和R20存在重复线索，不能擅改字符串。

**重复 / 测试**：共享focus/trigger/过滤知识也见SDK，但生命周期、默认节奏不同，先登记合同再考虑规则归属。内嵌测试`crates/screenpipe-engine/src/event_driven_capture.rs:4501–6711`，另`:839–842,4496–4499`；shared debug/test cfg不算纯测试，**已定位未运行**。测试存在不证明多屏隐私/时序已过。

**结构建议**：保持loop的状态owner，拟议`event_driven_capture/trigger.rs`≈450–650、`timing.rs`≈400–650、`focus_metadata.rs`≈600–800、`frame_capture.rs`≈1400–1800，`event_driven_capture.rs`主loop≈1400–1900（非测试粗估）。**>800例外**：frame_capture保留截图/AX身份一致性→隐私→持久化序列；主loop保留节奏/stop/correlation/last-write共享状态，代价是仍长，未来若无完整时序合同不继续切细。测试随subject，不迁测试降指标。

Deletion test：删除提取的trigger/focus/capture实现会让loop或SDK各自背负规则，不是消灭复杂度；只作内部文件组织，不加第二adapter。阅读收益高、locality中高、热度0、验证极高（多屏/暂停/隐私/OS超时）、回归风险极高，延后于纯UI导航切片。**行为问题**：未确认独立缺陷；fallback是否保留足够原始捕获需未来实机验收，不从静态源码断言丢数据。未知：所有OS实机时序与负载。

### R04 — 单 writer 写队列

**现状**：`crates/screenpipe-db/src/write_queue.rs`，4026行，测试≈1384，热度0。pause/resume（`:49–55`）、错误/故障升级/health（`:153–515`）、写入DTO与WriteOp（`:583–899`）、submit/drain（`:905–1170`）、事务/SQLite执行（`:1170–2405`）、UI行及文件可打开检查（`:2410–2646`）。

**现有 interface**：`WriteQueue::submit`通过有界mpsc/oneshot回响应，关闭映射PoolClosed（`:905–915`）；`spawn_write_drain_with`只启动一个drain并使用caller提供的共享semaphore、DB path、admission/failure/health/shutdown（`:538–581,942–952`）。全局pause区别于终止；drain按batch处理、更新contention与fatal状态，shutdown关闭rx后排空已入队尾批（`:976–1157`）。事务前清理遗留未提交事务，使用同一路径writer准入与SQLite锁，不得新建第二writer（`:1303–1310`）；fatal generation由生命周期owner恢复，本队列只上报（`:536–537`）。submit可能背压，不能把它描述成无界/永不等待，也不能把SQL执行拆到多个独立worker。错误分类区分争锁、pool饥饿、硬故障；重试预算不代表数据完整性错误可原地重开。

**caller / 依赖**：内部DB方法`db/accessibility.rs:493,518,537`、`db/audio.rs:41,403,510`、`db/frames.rs:80`等submit WriteOp；外部只经DatabaseManager。`screenpipe-db/src/lib.rs:80`再导出pause，`screenpipe-engine/src/sleep_monitor.rs:585`消费。db→sqlite-coordinator，engine不能获得随意write pool绕过队列。

**重复 / 测试**：不同WriteOp的SQL分支很长但不是多writer；故障策略与storage lifecycle交互是必要ownership，不能抽一个泛化retry helper改变错误语义。测试`crates/screenpipe-db/src/write_queue.rs:2647–4026`及`:2498–2501`，还有`screenpipe-db/tests/sqlite_architecture_invariants_test.rs`相关规则，**已定位未运行**；未执行数据库/故障注入。

**结构建议**：拟议`write_queue/types.rs`≈350–500、`health.rs`≈450–650、`execute.rs`≈1100–1400；现有`write_queue.rs`保留submit、drain、事务准入/提交顺序≈650–800，subject测试随实现保留。**>800例外**：execute集中typed WriteOp→SQL与结果映射，避免caller复制SQL/事务；含测试的drain/health仍可能超800，允许保留以证明故障状态。不引入多个drain或新的adapter。Deletion test：删execute/health则SQL/故障策略回流单writer或多个DB方法，复杂度不消失；public surface不变，caller负担低。阅读收益中高，locality高，热度0，验证/回归风险极高，先补写入合同回归再实施。

**行为问题与未知**：未确认独立bug；shutdown尾批执行失败如何被上层消费需要单独故障验收，不能仅看忽略返回值断言丢写。真实低盘、IOERR、重启恢复均未运行。

### R05 — 音频生命周期与设备编排

**现状**：`crates/screenpipe-audio/src/audio_manager/manager.rs`，4050行，测试≈1398，热度1。构造/选项应用（`:372,470`）、start/stop/restart（`:521,687,754`）、设备/会话设备/用户禁用（`:766–1318`）、transcription model构建/能力刷新（`:2190`）、central handlers/stale recovery（`:2290–2514`）、Drop teardown（`:2610–2652`）。

**现有 interface**：`AudioManager::new(options, db)`先解析Windows AEC/macOS VPIO互斥并构造DeviceManager（`:372–383`）；`start`对disabled和已Running幂等，标Running再执行start_internal（`:521–532`）；`apply_options`必要时先停旧管线（`:470–476`），`restart`先stop再start，`stop_internal`先取消恢复，不等待native inference阻塞停止采集（`:687–751`）。session设备、用户disabled、suspended、meeting piggyback是不同状态，不得归并为一个enabled bool（`:1087–1310,2062–2103`）。shutdown停捕获并abort receiver tasks（`:1878–1889`）；Drop只有最后一个liveness owner拥有teardown（`:2610–2621`），clone drop不得终止仍被使用的manager。模型构建与录制句柄生命周期独立，失败/能力变化需保留已授权录制，不能为排版改先后。

**caller / 依赖**：`audio_manager/builder.rs:365`构造；`audio_manager/mod.rs`再导出，engine/App经builder及管理interface消费。manager→device_manager/recording handlers/DB/transcription；device_monitor/reconciliation/meeting_piggyback已有独立实现，不能再造一层纯转发。

**重复 / 测试**：start_device与start_session_device的共同资源与不同meeting归属须比对，当前不确认是应消除重复；选取线索不是缺陷。内嵌测试`crates/screenpipe-audio/src/audio_manager/manager.rs:2653–4050`，构造/start用例在`:2672,2758,2854,2956`附近，**已定位未运行**。docs/TESTING.md的音频切换/暂停/蓝牙合同未实测。

**结构建议**：保留manager组合/生命周期owner，拟议`audio_manager/engine_build.rs`≈500–700、`device_sessions.rs`≈600–800、`handler_recovery.rs`≈450–650；现有manager≈900–1200非测试行，**>800例外**是start/stop/apply/Drop共享资源owner应集中，含1398行subject测试后仍更大；代价是生命周期需整段阅读，不以移走测试制造达标。Deletion test：删新文件后构建/恢复复杂度回到manager和设备caller，不消失；只增加内部实现文件、不增加public seam，caller学习负担不变。阅读改善中，locality中高，热度1，验证极高且硬件敏感，风险高，延后。

**独立行为线索**：`start`在`start_internal`成功前标Running（`:531–532`），失败路径是否回滚需结合内部恢复/状态消费者核验；当前/期望合同未确认，不称复现bug。需独立合成失败与设备重启验收。未知：所有蓝牙/原生推理/会议竞争时序未运行。

## T008 — R06–R10

### R06 — macOS 隐私截图事务

**现状**：`crates/screenpipe-screen/src/screenshot_privacy/macos.rs`，3154行，测试≈1433，热度7。Policy/Producer（同文件`:111,117`）、worker/超时（`:460`）、壁纸与不可见shell判定（`:611–650`）、scene一致性（`:847`）、Dock masks（`:991`）、layer恢复缓存（`:1123,1168`）、prepare/rgba（`:1400,1698`）构成一次隐私截图。

**现有 interface**：`capture_filtered`、`cached_preview`、`evict_layers`、`render_stats`为现有入口（`crates/screenpipe-screen/src/screenshot_privacy/macos.rs:48,164,294,1131`）；前置macOS≥14、OS consent允许、stream slot active且未deferred（`:171,1408–1415`）。5秒capture/1秒queue期限，generation取消；超时后worker仍持permit防堆积，不是超时即OS工作已消失（`:17–21,460–500`）。排除身份/几何/层序必须一致，校验失败重试后扣留截图，不能降级发布未经隐私检查帧；日志不含窗口标题（`:189–202,399–428,816–819`）。caller不能因fresh标记就假设缓存语义（`:169`）。

**caller / 依赖**：`crates/screenpipe-screen/src/screenshot_privacy.rs:25,97,144,169`注册与调用，`screenshot_privacy/stream.rs:169`驱逐；engine经`event_driven_capture.rs:3356`，screen core/visual probe及HD采集消费共同入口。screen依赖consent/stream/a11y，不把过滤职责留给HTTP/UI。窗口匹配还涉及`screenshot_privacy.rs:204`、`capture_screenshot_by_window.rs:287`、`screenpipe-core/src/window_pattern.rs:41–99`；属于不同调用场景，不先断言可直接合并。

**测试**：`crates/screenpipe-screen/src/screenshot_privacy/macos.rs:1746–3154`主区，其他cfg测试区按inventory保留；**已定位未运行**。`docs/TESTING.md:72`和incognito/DRM条目要求真实SCK验证，本轮没有。**结构建议**：内部拟议`macos/capture.rs`≈500、`scene_filter.rs`≈230、`layer_cache.rs`≈230；现存`macos.rs`保留policy/prepare/render≈1100（非测试粗估）。**>800例外**：prepare/render保留采集→校验→合成→恢复的隐私事务，代价是仍长；1433行测试留在所属规则附近，capture/scene文件物理行可能超800，理由是并列测试证明失效不释放，代价是物理数不能代表生产复杂度。

Deletion test：若删除这些implementation文件，SCK/scene/cache知识回到同一隐私module，不消失；不创造第二adapter，外部caller仍只认filtered入口。阅读收益高、locality高、热度7但验证/隐私风险极高，**不是因为热度高就建议先动**。**行为线索B01**：`_fresh`参数未使用（`:169`），当前/期望合同未确认，需另行测缓存新鲜度与撤回过滤后的帧，不能本轮顺手更改。未知：实机空间/壁纸/多屏恢复及竞态未验证。

### R07 — 设置耐久持久化与恢复

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/store.rs`，6058行，测试≈3017，热度4。Windows重试/ACL（`:19–263`）、SPSTORE1/keychain（`:280–903`）、durable write（`:367–467`）、last-good快照/L1–L5恢复（`:486–636,1047–1262`）、缓存（`:1001–1304`）、schema/default/migration（`:1306–2653`）、init/onboarding/ICS/故障告警（`:2654–3048`）。

**现有 interface**：`get_store`缓存与tokio内block_in_place（`apps/screenpipe-app-tauri/src-tauri/src/store.rs:1269`），`SettingsStore::for_ai_admission`只取准入快照（`:2232`），`get`清洗回写（`:2265`），recording转换是同步热路径（`:2310,2338`）。先读探针防空覆盖，再解密交插件；无法解密且无有效快照要Err，反序列化失败不覆盖源（`:1060–1090,2734–2743`），Unix0600与fsync/rename不许因拆文件丢失。restart前需persist（`:990`）。错误恢复分级有顺序，不能把每个fallback当独立可交换helper。

**caller / 依赖**：`apps/screenpipe-app-tauri/src-tauri/src/main.rs:147,1146,1151,1234`导出/初始化/告警；`recording.rs`、`storage_migration.rs`消费recording转换；`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:3791,4003,6097`消费admission。`activity_history.rs:395,1631`与`storage_migration.rs:250`使用reencrypt。Rust类型经tauri-specta给前端，再被R08扩展；App→store/secrets/vault，没有第二持久化owner。

**重复 / 测试**：默认忽略列表`store.rs:1926–1974`对比`lib/hooks/use-settings.tsx:566–597`，作用域字符串/Windows条目有差别；shortcut默认两端也不同（`:2040–2105`对前端`:702–787`）。是具体重复知识，但新装/已有store优先级不同，不把差异直接叫bug。测试`store.rs:3051–3078,3081–6058`，**已定位未运行**；keychain与Windows重试未实测。

**结构建议**：保留`store.rs`初始化/缓存≈600；拟议`store/durable.rs`≈600–800、`crypto.rs`≈400、`recovery.rs`≈600–800、`schema.rs`≈700、`migrations.rs`≈400、`platform/windows_store.rs`≈260，均非测试粗估，subject测试随规则。**>800例外**：recovery/durable/schema含对应测试后预计仍超800，保留故障矩阵与读写规则同处，代价是物理行仍多；若阶段一只拆schema，原store仍大，接受而不搬测试凑数。Deletion test：删除内部实现会使解密/耐久恢复回流init及多caller，复杂度不消失；保留get_store导出可避免扩散。阅读高、locality中高、热度4、验证/启动恢复风险高，晚于纯UI；**行为线索B02**是默认值双源，期望权威侧未定，先独立验证新装、缺字段、旧store和重启。未知：系统keychain和Windows文件系统错误未运行。

### R08 — 前端设置合同与写队列

**现状**：`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`，1770行，内嵌测试未识别/未知，热度6。Settings扩展类型（`:296–544`）、默认/迁移（`:546–843`）、FIFO写队列（`:847–889`）、token镜像后剥离（`:922–988`）、store单例/迁移（`:991–1305`）、Provider/字体/auth副作用（`:1358–1757`）。

**现有 interface**：`useSettings/useOptionalSettings`、SettingsProvider、getStore/saveAndEncrypt/flush入口（`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:887,891,922,1759,1768`）。写入串行且写前迁移/归一，token成功镜像secret store后才剥离（`:849–854,938–963`）；restart前flush，缺store才seed默认，不能把parse失败当新装（`:996–1000`）。platform失败保留平台无关默认（`:766–790`）。hook需在Provider内，不能让caller直接绕过queue写插件；这里不是新设置权威。

**caller / 依赖**：`app/providers.tsx:70`挂Provider，`components/settings/agents.tsx:20`、`components/standalone-chat.tsx:17`消费DEFAULT_PROMPT；全仓符号检索显示大量导入，不把一次import计数当所有动态调用已枚举。前端→Tauri store/secret commands和migration helper；跨端设置类型从生成绑定扩展，有显式双源注释（`:295`）。DEFAULT_PROMPT在`components/rewind/agents-selector.tsx:184`另有文本，默认值与R07具体差异属于B02。

**测试**：`lib/hooks/__tests__/default-settings-*.test.ts`、`settings-collection-normalization.test.ts`、`settings-input-capture.test.tsx`、`settings-logout-persistence.test.tsx`、`ai-connections-migration.test.ts`、`settings/settings-write-queue.test.ts`，**已定位未运行**；完整Provider副作用直接覆盖未找到。

**结构建议**：拟议`lib/hooks/settings/types.ts`、`defaults.ts`≈350、`store-client.ts`≈470、`provider.tsx`≈420（implementation粗估），现存`use-settings.tsx`保留兼容导出，不新增转发行为。预计无>800生产块；未来若subject测试随块后超800，明确是测试归属而非可搬走的行数。Deletion test：去掉store-client/Provider实施，写序列/迁移知识回流各hook caller；保留旧导出而不是改全部import。阅读收益中高、locality中高、热度6、验证中、设置持久化风险中高；应优先于R07做职责定位但**不顺手统一默认值**。未知：所有auth变化/重启竞态未运行。

### R09 — 连接配置 UI

**现状**：`apps/screenpipe-app-tauri/components/settings/connections-section.tsx`，4740行，内嵌测试未知，热度0。安装探测（`:237–434`）、图标/tile目录（`:745`）、多CLI/Provider面板、OAuthPanel（`:2315`）、API字段（`:2571`）、MCP OAuth目录与面板（`:3317,3356`）、容器（`:3793`）。面板不是同一生命周期：CLI安装/卸载、token表单保存、配对轮询和OAuth取消不能仅按相似按钮合并。

**现有 interface**：props含focusConnectionId/category/scopeVariant/requestId、consume回调、panelOnly/close（`connections-section.tsx:3786–3801`）。GitHub release请求30s预算（`:99–101`）、API cache30s（`:4017–4048`），焦点请求必须消费防重放；provider id须与connector id同名（`:3315`）。Grok等安装失败恢复idle并显示friendlyToolError（`:1457–1475`），不能把失败标已连接；API表单校验/凭据持久化与OAuth轮询分别拥有清理。静态SVG不作为业务职责复杂度。

**caller / 依赖**：`app/(main)/home/page.tsx:1070`、`components/workflows/integrated-workflows.tsx:72`及post-install/nudge消费；`lib/connections/inline-connect.ts:10`复用目录知识。UI→lib/api/Tauri安装与engine连接HTTP。`MCP_OAUTH_PROVIDERS`（`:3317`）与`crates/screenpipe-engine/src/connections_api.rs:305–336`和`src-tauri/assets/extensions/connection-gate.ts:37–49`三份URL表，并有Keep in sync注释，是确认的知识复制，不等于已确认数据漂移。

**测试 / 限制**：`connection-credential-forms.test.tsx`、`connection-descriptions.test.tsx`、`integration-icon-keys.test.ts`、`connect-apps-nudge.test.tsx`、`post-install-connections-modal.test.tsx`、`integrated-workflows.test.tsx`，**已定位未运行**；主容器/安装探测直接覆盖未找到。调查者最初对520–2280/2620–3300仅声明浏览，主执行者已补读各面板的状态/错误/副作用，静态SVG/纯展示JSX没有逐字符审计；不声称所有provider实机安装都已验证。

**结构建议**：拟议`connections/detection.ts`≈200–300、`tiles.tsx`≈350–500、`panels/cli.tsx`≈700–1000、`panels/oauth.tsx`≈600–800、`panels/api.tsx`≈600–800、`panels/memory.tsx`≈500–700，原容器≈700。**>800例外**：CLI家族若合在同文件≈1000，保留同安装状态/文案配对关系，代价是仍长；进一步按实际Provider文件分开而不造通用策略。Deletion test：面板/探测文件删除后复杂度回容器，不是新抽象；caller仍旧导出。阅读与locality高、热度0、验证中、风险中；三份目录统一属于语义/跨端变更，另立验收，不能混入纯移动。未知：跨OS安装和三端URL集合运行一致性。

### R10 — 连接 HTTP 域路由

**现状**：`crates/screenpipe-engine/src/connections_api.rs`，5880行，测试以inventory区间为准。聚合连接状态/多实例、WhatsApp、native/ICS/GCal日历、OAuth、凭据proxy（`:1901–2515`）、Slack（`:2576–2935`）、browser pairing/bridge/registry（`:2943–3470`）、Bee（`:3472–3616`）、router（`:3618`），热度0。

**现有 interface**：router接收cm/wa/screenpipe_dir/secret_store/browser_bridge/registry/api_auth_key（`connections_api.rs:3618–3639`），caller须传共享状态，不为每域新建secret pool。MCP OAuth随机server id按URL反查connector（`:305–336`）；browser配对仅loopback+extension origin、TTL2分钟（`:103,2963`），proxy占位符URL解析失败即错且跳过指定OAuth字段（`:1910,1926`）；browser列表稳定排序、navigate fire-and-forget（`:3120–3162`）。跨Provider错误保持原status/body映射，不因拆router统一成200。资源为共享凭据/配对TTL、外部HTTP取消和secret store单writer。

**caller / 依赖**：`crates/screenpipe-engine/src/server.rs:1241–1250`注册；前端OAuthPanel通过oauthListInstances/Status/Connect/Cancel/Disconnect消费，browser handlers委托`routes/browser.rs`（`:3055–3075`）；`include_str!`依赖相对browser_scripts路径（`:3243,3302`）。engine→connect/secret store/浏览器bridge，前端只消费HTTP，不让router倒依赖UI。

**重复 / 测试**：MCP provider URL三副本同R09；wrapper仅适配state，不据此判shallow缺陷；三日历后端归一规则尚未证明等价。内嵌`mcp_oauth_connector_tests`（`:3727–3791`）、GCal（`:3794–3848`）、error responses（`:3855–3916`）、主tests（`:3919–5880`），**已定位未运行**。

**结构建议**：拟议`connections/mod.rs`state+router≈150–300，`pairing.rs`、`calendar/{native,ics,gcal}.rs`各≈300–600、`proxy.rs`≈610、`slack.rs`≈360、`browser.rs`≈530、`bee.rs`≈140、其他连接CRUD/WhatsApp/Telegram各≈300–600；现存connections_api保留兼容入口。无预计>800的非测试块；calendar/proxy/browser若带现有大量测试后物理超800，保留同subject错误/凭据矩阵，代价是阅读仍需按test区区分。Deletion test：删除域实现后相关HTTP/凭据规则回router，不会消失；共享state与route名不变，caller负担低。阅读/locality高、热度0、验证中高、凭据风险高；可比原生恢复更早，但须端点回归与include_str路径检查。**行为项**：三目录是否漂移未运行确认；本轮未确认新增缺陷。未知：全部外部连接和日历后端未实际调用。

## T009 — R11–R15

### R11 — 查询合同、投影与准入

**现状**：`crates/screenpipe-engine/src/routes/search.rs`，2862行，测试≈964，热度2。参数与pipe权限（`:21–393`）、帧/related tags（`:473–555`）、缓存/投影/去重（`:556–981`）、search/keyword handler（`:1036–1781`）、全路由storage snapshot middleware（`:2837–2862`）。

**现有 interface**：`search(Query<SearchQuery>, State<Arc<AppState>>, OptionalPipePerms)`（`search.rs:1036`）。顺序是format/fields→pipe权限→parsed限制→history cutoff→storage token/privacy epoch→可用缓存→route-wide permit→DB查询→related tags降级→释放permit→投影/权限过滤/去重/PII/可选帧→stars与缓存。缓存读侧要求非history受限、不含frame、可缓存render且非pipe数据受限，并匹配privacy epoch（`:1195–1209`）；写侧另要求starred metadata可用（`:1681–1693`），不能把两侧条件写成完全相同。许可满返回503；数据库分类只单列PoolTimedOut→503 overloaded与SQLite interrupt→408 timeout，其余由helper返回None，不存在独立“争锁”分类分支（`:934–973`）。handler另先处理InvalidArgument→400，未分类错误→500（`:1403–1421`）。related tags超时降None不导致整查询失败（`:1400–1459`）。帧并发4、每次最多20，不能移除资源上限。caller不应在外层复制过滤顺序或自行复用旧token。

**caller / 依赖**：`crates/screenpipe-engine/src/server.rs:740,817,1335`注册两端点与middleware；`cli/search.rs:26,93`直接复用结果投影。OptionalPipePerms定义/trait在`search.rs:21,23,46`，除本handler（`:1039`）外还被8个文件消费：`crates/screenpipe-engine/src/agent_chats.rs:6,85`、`crates/screenpipe-engine/src/routes/activity_summary.rs:323`、`crates/screenpipe-engine/src/routes/starred.rs:4,73,160`、`crates/screenpipe-engine/src/routes/workflow_catalog.rs:7,28,49,68,90,275,611`、`crates/screenpipe-engine/src/routes/workflow_edits.rs:7,516`、`crates/screenpipe-engine/src/routes/workflow_pipeline.rs:7,85,343`、`crates/screenpipe-engine/src/routes/workflow_workspace.rs:5,44,69`、`crates/screenpipe-engine/src/routes/workflows.rs:6,158,195`；这些是权限extractor的跨域消费点，不把测试构造或符号命中统算为caller。engine→db/core/semantic；MCP经HTTP，没有反向Rust依赖。

**重复 / 测试**：权限类型与shared privacy helper挂在search文件，是知识定位外泄；MCP stdio与HTTP另有参数表，不默认应完全相同。重复default_limit常量本身不足以判同一规则。内嵌`search.rs:1870–2833`和`crates/screenpipe-engine/tests/endpoint_test.rs:967,1077`，**已定位未运行**。

**结构建议**：拟议`routes/query_params.rs`≈180、`search_view.rs`≈280、`pipe_perms.rs`≈180、`search_cache.rs`≈200，原search handler/keyword/related≈1100（非测试粗估）。**>800例外**：handler需集中cache→permit→降级→privacy先后，代价是仍需通读；subject测试归所属实现后search/cache等物理可超800，保留端点/策略断言不搬测试。Deletion test：删这些实现，参数/权限/投影复杂度回各route/CLI，不消失；已有名字及返回合同不变。阅读/locality高、热度2、验证中高、权限隐私风险高，宜在纯UI之后，只作机械移动。

**行为线索B03**：受限pipe在`search.rs:1490–1496`把total设为retain后长度，随后`:1499`再去重，total可能与最终返回条数不同；当前计数注释确认的是避免泄露，期望是否必须等于去重后数量未定。需独立endpoint合同用例，非运行复现。未知：所有query组合和DB负载未测。

### R12 — macOS AX 树 implementation

**现状**：`crates/screenpipe-a11y/src/tree/macos.rs`，3775行，测试≈1084，热度0。app/semantic policy（`:22–161`）、document/browser URL/Arc（`:184–724`）、walker与增强AX（`:725–1100`）、terminal识别（`:1101–1621`）、批量AX读取（`:1622–2055`）、walk/extract/bounds（`:2033–2468`）、焦点解析与节点发射（`:2492–2861`）。

**现有 interface**：`MacosTreeWalker`实现`TreeWalkerPlatform`，trait在`tree/mod.rs:770–788`，walk在autorelease pool内（`macos.rs:751–764`）。前置AX权限、配置max_nodes/depth/timeout；返回Found/Skipped/NotFound，不能将Skipped当空树删除旧语义。排除/ignored/incognito/include与增强AX settle顺序不得重排（`:790–952`）；单次batch XPC与周期yield、URL探测深度/访问量预算都属于性能interface（`:338–339,2033–2046`）。AX失败跳过节点/返回状态，不代表OS权限被绕过。

**caller / 依赖**：`tree/mod.rs:865`工厂；`screenpipe-capture/src/tree_walker_worker.rs:106`、`paired_capture.rs:824–845`、engine`event_driven_capture.rs:3174,3632`、SDK`recorder.rs:802`经walker消费。点击路径通过`tree/mod.rs:25`再导出browser URL，`platform/macos.rs:2072`调用。a11y→window_pattern/url_filter/incognito，engine/capture→a11y，反向不存在。

**重复 / 测试**：EXCLUDED_APPS另在`tree/linux.rs:206`、`tree/windows.rs:42`，名单同义与平台例外未核清；BROWSER_NAMES已有`url_filter.rs:15`集中例子，不能自动将所有名单统一。terminal字符串提取未找到其他副本。主tests`macos.rs:2863–3775`，另`:1204–1358`及小型cfg测试item均保留；`tests/e2e_tree_walker.rs`、`e2e_obsidian.rs`为支撑，**已定位未运行**，有依赖AX权限的ignored live测试。

**结构建议**：拟议`tree/app_policy.rs`≈180、`macos_browser_url.rs`≈520、`macos_focus.rs`≈230、`macos_terminal.rs`≈210、`macos_ax_batch.rs`≈430，原walk/文本发射≈900。**>800例外**：单次walk共享depth/budget/terminal状态，硬切会参数隧道；含现有测试的terminal/walk物理仍可能超800，保留对应解析断言，代价是规模仍不能一眼读完。Deletion test：删除URL/batch实现，unsafe/AppleScript与AX知识回到walker，而非消失；保留trait和工厂，caller负担不变。阅读/locality高、热度0、验证需真实AX窗口、隐私/OS风险高，延后。

**行为线索B04**：两条incognito判定一处传pid、另一处传0（`macos.rs:790–800,908–952`），但`incognito/macos.rs:226`当前忽略pid，未证差异。登记为合同统一疑问而非bug；未来需匿名窗口/点击路径独立验收。未知：其他平台与Arc TCC未实测。

### R13 — 桌面 IPC 命令聚合

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/commands.rs`，4478行，测试≈484，热度1。窗口/tray、keychain/chat、onboarding、login、通知/shortcut reminder、缓存/自启动/fps等命令共置（`:30,268,408,763,873,2034,2271,2515,3087,4273,4444,4465`）。

**现有 interface**：Tauri/specta命令名及生成绑定是外部surface；`apps/screenpipe-app-tauri/src-tauri/src/main.rs:330,911`注册。`get_local_api_config`必须try_lock不能await长启动锁（`commands.rs:268–306`）；chat列表以单readdir取mtime避免大量IPC（`:2323–2364`）；window操作按主线程要求，错误返回Result<String>或日志而不是忽略全部失败。caller需区分调用失败与窗口生命周期完成；不能改宏命令路径导致invoke名变化（`:9`说明registry使用完整handler路径）。

**caller / 依赖**：`src-tauri/src/main.rs`、`tray.rs:5,11`、`window/show.rs:1033–1655`、`shortcuts.rs:18,373`、`process_exit.rs:677`、`apps/screenpipe-app-tauri/src-tauri/src/server.rs:196,897`、`notifications/routes.rs:437`等；前端`lib/chat-storage.ts:88`和workflow desktop platform消费生成命令。commands→window/store/secrets/recording/notifications，同时其他原生域直接依赖commands的便利helper，产生导航枢纽。

**重复 / 测试**：`update_show_screenpipe_shortcut`自行unregister_all后仅重建show（`commands.rs:873–904`），而`shortcuts.rs:193`拥有全部shortcut应用规则；默认快捷键在R07/R08/tray也重复。静态检索该旧命令只找到定义/生成surface，当前UI主要走updateGlobalShortcuts，不能推断已经触发用户故障。10个cfg测试区间完整见inventory，起点`:53,681,1132,1404,1657,1770,2090,3242,3257,3307`，**已定位未运行**。

**结构建议**：保留`commands.rs`兼容导出/共享helper≈400–600；拟议`commands/windows.rs`≈600–800、`notifications.rs`≈900–1100、`onboarding.rs`≈300–500、`chat_secrets.rs`≈400–600、`system.rs`≈400–600、`login.rs`≈400–600。**>800例外**：notifications含overlay尺寸/路由/生命周期同一规则，先保留≈1000而不硬切成相互转发，代价是仍长；对应tests会进一步增加物理行。Deletion test：删除域实现后各窗口/IPC caller须各自背负相同规则，不消失；保留再导出避免大面积import改动。阅读/locality高、热度1、验证需原生命令注册/绑定与窗口、风险中高。小域可早切，全部命令不可一次搬空。

**行为线索B05**：旧shortcut入口可能清其他键；实际活跃caller未找到，期望合同须另确认。`get_chats_dir`含legacy复制（`:408–451`），数据目录隔离期望未确认，需独立合成目录验收，不读真实历史。未知：完整TS动态invoke面和跨OS窗口未验收。

### R14 — 桌面健康信号与恢复编排

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/health.rs`，4373行，测试≈2257，热度0。boot/CPU（`:60–213`）、设备/recording cache（`:215–390`）、health response/signals（`:461–740`）、overlay/status决策（`:742–913`）、respawn（`:915–1148`）、tray icon（`:1233–1298`）、1Hz轮询（`:1400–2023`）、通知（`:2027–2128`）。

**现有 interface**：`start_health_check(AppHandle)`启动主题与主loop；`check_health`非2xx仍解析body（`health.rs:1400,2091–2128`）。先poll/计数，再status/capture/manual recovery、respawn、设备/cache/tray/stall/overlay，顺序是行为合同。1秒poll、5秒HTTP、90次capture stall阈值、300秒通知cooldown，respawn窗口/次数限制（`:586–650,938–959`）；连接瞬断不立即把Recording变错，避免闪烁。调用方需共享cache与boot状态，不在tray重复poll或重复启动watchdog。

**caller / 依赖**：`apps/screenpipe-app-tauri/src-tauri/src/main.rs:225,1896`启动，`server_core.rs:365,417,577`、`apps/screenpipe-app-tauri/src-tauri/src/permissions.rs:393–409`更新boot；`tray.rs`、`updates.rs`、`recording.rs`读写cache；`overlay_health.rs:528`及engine_events消费。health→recording/store/overlay/stale_tier与命令，反向读接口不能变成各域自建健康规则。

**重复 / 测试**：overlay detail的英文字符串既由`health.rs:766–768`产生又在`:788–799`匹配，并被前端测试断言，是跨文件隐式协议；不能为去重直接改文案/错误码。tests`health.rs:2130–4373`及`:707–719`，**已定位未运行**；纯函数覆盖不代表轮询/OS状态已验证。

**结构建议**：拟议`health/boot_phase.rs`≈170、`status_cache.rs`≈200、`signals.rs`≈300、`decisions.rs`≈240、`respawn.rs`≈220、`tray_icon.rs`≈90，原轮询+通知≈750，均非测试预估。**>800例外**：signals/decisions含现有大测试矩阵后预计物理超800，理由是边界断言跟随规则，代价是测试量大；若loop加subject tests超800，保留有序聚合而不为行数拆时序。Deletion test：删cache/decision则tray/update/overlay自行理解状态，复杂度回caller；保留现有interface更深。阅读/locality高，热度0，验证原生队列+真实轮询，告警/录制恢复风险高，延后。

**行为项**：过时行号注释只属文档修正线索；`vision_process_exhausted`分阶段填充并在loop覆盖，不凭中间默认值断言bug。本批未确认独立运行缺陷。未知：所有真实时序/平台差异未验收。

### R15 — 外部 MCP stdio 入口

**现状**：`packages/screenpipe-mcp/src/index.ts`，2068行，内嵌测试未识别/未知，热度1。argv/base URL（`:42–67`）、API key discovery（`:88–267`）、tool catalog（`:285–881`）、resources（`:887–1058`）、HTTP/error（`:1069–1157`）、dispatcher（`:1203–2041`）、stdio lifecycle（`:2043`）。

**现有 interface**：`packages/screenpipe-mcp/src/cli.ts:41`动态import入口；先connect stdio再懒加载key，不让attach依赖60秒认证发现；env支持SCREENPIPE_LOCAL_API_KEY/SCREENPIPE_API_KEY（`index.ts:88,248,2043–2056`）。fetch注入Authorization/request id/client/agent headers，非2xx与backend-down分类，再转MCP content/isError（`:1069–1157,2031–2040`）。tool名字/schema/error形状是对外合同，拆文件不能顺手更名。文件系统工具和HTTP工具的失败语义不同，caller须收到明确error；秘密不进stdout。

**caller / 依赖**：`packages/screenpipe-mcp/src/cli.ts:41`；`http-server.ts:166,236,303`是独立实现而非本文件caller。index→search-result/time-normalization/chat-search/workflow-tools/notification-request，HTTP→engine；没有Rust导入。

**重复 / 测试**：stdio search schema/handler与`http-server.ts:166,236`复制且支持集合不完全同，差异意图未定；`create-pipe`硬编码`os.homedir()/.screenpipe`（`index.ts:1265`），而core路径helper支持数据目录，属于位置知识外泄。`screen-search.test.ts`、`stdio-startup.test.ts`、`stdio-lifecycle.test.ts`、`http-server.test.ts`、`search-result.test.ts`、`notification-request.test.ts`经dist黑盒验证，**已定位未运行**。

**结构建议**：拟议`client.ts`认证+headers+error≈300、`resources.ts`≈180、`tools/{search,meetings,pipes,system}.ts`各≈200–400；原index保留transport/dispatch≈600–800，若仅注册再导出可≈200，但不要同时保留巨大映射再造空wrapper。无预计>800块。Deletion test：删client则key/header/error回每handler，复杂度不消失；同一transport/tool合同caller学习负担不变。阅读/locality高、热度1、验证需build/pack内容和stdio/HTTP黑盒、凭据/外部协议风险中高。

**行为线索B06**：自定义数据目录时create-pipe可能写错位置（`:1265`），期望合同未定；export-video catch返回普通content与通用isError不同（`:1580–1590`），也需独立协议验收。不在结构移动中统一行为。未知：全tool端点映射、安装包和远程连接未运行。

## T010 — R16–R20

### R16 — 共享工作流 UI 组合根

**现状**：`packages/workflows-ui/src/workflows-app.tsx`，1365行，内嵌测试未识别/未知，热度2。CommandPalette（`:181–257`）、AppShell（`:260–448`）、三个小helper EmptyWorkMap/ProcessingView/ErrorNotice（`:450–473`）、WorkflowsView（`:475–556`）、CatalogPlaceholder、skill dialog（`:588–699`）、WorkflowDetail（`:714–825`）、ProfileView（`:826–913`）与WorkflowsApp控制器（`:914–1365`）共置。

**现有 interface**：`WorkflowsAppProps`/`WorkflowsPlatform`在`packages/workflows-ui/src/platform.ts:40–188`，host提供真实能力而非UI自己创建后端。catalog刷新和迟到结果有cancel/AbortController守卫（`workflows-app.tsx:1038–1087`），merge保留较新revision（`:1053,1325–1331`）；个人scope才允许answers/edit/correction（`:1319–1333`）；409重载但保留原冲突和草稿，不能“刷新成功”吃掉用户编辑（`:1321–1329`）。任务轮询/命令数量上限是资源interface，卸载后不得写状态。错误内联重试/重连不替换已开editor。

**caller / 依赖**：`packages/workflows-ui/src/index.ts:4`再导出；桌面宿主`apps/screenpipe-app-tauri/components/workflows/integrated-workflows.tsx:79`与独立Web宿主`apps/screenpipe-workflows-web/app/workflows-client.tsx:18`消费。包内另有`packages/workflows-ui/src/cloud-workflow-editor.tsx:15,225`直接消费WorkflowDetail，不属于Web宿主目录。内部依赖catalog/filter/model/platform/editor，包不倒依赖桌面宿主。App级command palette另有`apps/screenpipe-app-tauri/components/command-palette.tsx`，宿主范围不同，不默认需要强行复用。revision回调在同文件多处读同一规则，归并可能改变冲突处理，不是纯移动。

**测试**：`apps/screenpipe-app-tauri/lib/workflows/local-editor-parity.test.tsx:6,144`、`library.test.tsx:8`、`components/workflows/workflow-loading.test.tsx:6,12`、`context-navigation.test.tsx:7,37`、`workflow-usage.test.tsx:6,15`，**已定位未运行**。

**结构建议**：保留现存`workflows-app.tsx`控制器/列表≈650–750，EmptyWorkMap/ProcessingView/ErrorNotice三个小helper仍归组合根的列表/状态展示侧，不借机删未使用helper；拟议`app-shell.tsx`≈300（含command palette）、`workflow-detail-view.tsx`≈230、`profile-view.tsx`≈95；index及workflows-app保留现有导出，使包内cloud editor与双宿主的导入兼容，不设计新的platform interface。不按400行下限填充小视图，预计无>800生产文件。Deletion test：删除视图实现，渲染/交互复杂度回组合根，非空转发；不增加controller↔host知识。阅读/locality收益高、热度2、验证双宿主mock及包内cloud editor为主、风险相对较低，列早期候选但不是用户已选首批。

**行为线索B07**：`WorkflowsView`声明reviewIds/documentFilters，但body未消费，caller仍传（`workflows-app.tsx:475–556,1318`）；是否应在此层过滤未确认，不能从prop名推定权限缺陷。需独立reviewRequest/scope集合验收。死代码/未使用prop清理也不夹带此次纯拆。未知：双宿主实际加载/取消/冲突未运行。

### R17 — 应用家族语义解析

**现状**：`crates/screenpipe-semantic/src/parsers/families.rs`，2207行，严格测试cfg未识别到（不能外推不存在测试），热度0。FamilyParser按conversation/mail/document/task/calendar/terminal分派（`:20–130`），家族解析和surface fallback（`:133–1675`）、共享树/文本/键helper（`:1677–2207`）。

**现有 interface**：`SemanticParser::manifest/parse`，由profile匹配；无profile或无item返回NotHandled让registry继续，不是Empty（`families.rs:103–130`）。conversation按标记→labeled UIA→Fluent→chat list→Discord/Codex/Chromium回退（`:150–187`）；顺序改变会改变输出归属。manifest priority与catalog profile联动，candidate上限256、正文/缓冲限制是资源条件（`:18,1072–1075,1770`）。caller只学parse/manifest，不应学习各应用树细节。

**caller / 依赖**：`crates/screenpipe-semantic/src/parsers/mod.rs:9,19,35–41`注册，依赖`parsers/catalog.rs`与persisted_web，投影由semantic registry消费。`families.rs:274–411`的Codex surface与`parsers/chatgpt.rs:41–66`、Slack/Discord与`native_macos.rs:598,790`存在有序重叠；高priority/不同平台fallback有意保留，不先当重复bug。`key_component`在`families.rs:2194`与多个parser另有实现，语义是否完全相同未证。

**测试**：外部`crates/screenpipe-semantic/tests/family_parsers.rs:93–779`、`messaging_contract.rs:88,223`，**已定位未运行**；fallback用例位置`:501`。没有产品运行/fixture回放结果。

**结构建议：保持原样**。当前文件仍2207>800，显式例外：六家族+共享caps/fallback集中，interface小而隐藏大量应用知识；代价是定位某家族要跳较长区段。未来可按家族命名implementation文件，但未证明收益大于shared helper可见性/顺序认知成本，本轮不推荐机械拆。Deletion test：删除FamilyParser会把多家族应用识别/归一逻辑回registry/其他parser，复杂度显著回流caller，深module成立。阅读改善中、locality当前高、热度0、验证fixture较丰富但语义风险高，保持/延后。

**行为线索B08**：256候选截断在密集标记树中的可见性影响未验证；当前资源上限明确，期望是否告知截断未定，不能称已证丢失。未知：平台真实树、所有应用profile覆盖与重复键等价性。

### R18 — 脱敏策略与降级管线

**现状**：`crates/screenpipe-redact/src/pipeline.rs`，989行，测试≈410，非已识别测试≈579，热度2。regex前置/policy/config（`:41–185`）、batch去重（`:193–320`）、RequiredPipeline（`:322–385`）、Redactor实现（`:386–578`）。

**现有 interface**：regex_only/regex_only_with_policy/regex_then_ai与pseudonyms组合（`pipeline.rs:145,154,170,185`），默认AI阈值12字符、regex spans≥5跳AI（`:53–59`）；cache key区分普通/complete/required。普通batch/串行AI失败保留regex输出（`:276–296,535–557`），complete路径用`?`传播模型失败（`:423–449`），required有独立能力要求；三种错误合同不能为“去重”合并。batch相同key只推理一次，policy/pseudonym/version决定缓存身份。

**caller / 依赖**：App `src-tauri/src/server_core.rs:1294,1316,1329`、engine bin`screenpipe-engine.rs:1868,1897,1910`构造；engine `privacy_filter.rs:31`、feedback_redact.rs:41与redact worker消费。regex render与本文件span render有类似实现，policy前后差异待核，不先统一。

**测试**：`pipeline.rs:580–989`、`crates/screenpipe-redact/tests/hybrid_frames.rs:118`、`crates/screenpipe-redact/tests/privacy_release.rs:164`、`worker_integration.rs:601,1474,1624`，**已定位未运行**；regex-only不能冒充required model detection已有合同测试线索，非本轮通过。

**结构建议：保持原样**，989>800显式例外：约579非测试行已接近600，410行内嵌测试跟随fallback/policy；代价是物理阈值超出，但移动测试只改变指标。Deletion test：删除管线，regex/policy/cache/AI降级/required知识回至少多个caller，深module价值明确；拆required只把内部耦合暴露给caller。阅读中、locality高、热度2、验证较丰富、PII回归风险高，保持。**行为项**：未找到本轮可确认的独立缺陷；陈旧remote/backoff注释不是授权修行为。未知：缓存容量与真实检测质量未验收。

### R19 — 凭据存储与共享池

**现状**：`crates/screenpipe-secrets/src/store.rs`，1702行，测试≈843，热度0。秘密库池注册/隔离（`:25–200`）、SecretStore打开/迁移/恢复（`:201–500`）、CRUD/加密/lease（`:518–835`）、write permit（`:847`）。

**现有 interface**：按规范路径共享pool；单连接/DELETE journal/FULL/mmap0（`store.rs:97–105,112–185`），写入经coordinator permit（`:847–856`），破损代隔离与恢复有owner。nonce全零表示base64明文，非零加密；读支持混合存储格式，但无key不可读加密项（`:620–648`）。legacy marker迁移与显式replay不同（`:336–465`），refresh lease单owner（`:559–594`）。caller不能新开第二writer、不能把加密失败当不存在秘密。

**caller / 依赖**：App `auth_token.rs:97`、`apps/screenpipe-app-tauri/src-tauri/src/oauth.rs:48,684`、`chatgpt_oauth.rs:60,266`、`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:5470`、`server_core.rs:713`；engine `auth_key.rs:262`、core `crates/screenpipe-core/src/pipes/mod.rs:1892,1920`、CLI connection等共同消费。commands里的reencrypt/decrypt是使用者（`apps/screenpipe-app-tauri/src-tauri/src/commands.rs:2379,2435`），不是第二凭据存储。typed DB error hook知识与redact有相似链遍历；架构测试直接字符串匹配内部pragma（`screenpipe-db/tests/sqlite_architecture_invariants_test.rs:111–115`），移动实现需同步验证而非删除测试。

**测试**：`store.rs:860–1702`、`crates/screenpipe-db/tests/migration_source_recovery.rs:110–446`、`crates/screenpipe-db/tests/multi_pool_wal_parity_test.rs:65–153`及DB架构不变量，**已定位未运行**。

**结构建议：保持原样**。1702>800例外：≈859非测试行的打开/密钥探测/迁移/单writer集中，再加843测试；代价是较长，但拆pool/store会扩大敏感生命周期可见面，测试也不能移走以达标。Deletion test：删除module，12+使用者需回填pool/加密/恢复，复杂度与风险回流，interface depth成立。阅读改善中、locality高、热度0、验证故障矩阵较多、凭据/单writer风险极高，保持。

**行为线索B09**：reencrypt/decrypt循环逐行UPDATE无包围整批事务（`store.rs:720–815`），中途失败可能混合态，读逻辑原本支持混合格式；期望是允许渐进还是原子迁移未确认。需要独立合成故障/重启验收，不能直接断言丢凭据。未知：跨进程文件锁/实际keychain与低盘未运行。

### R20 — SDK 录制编排

**现状**：`packages/sdk/recorder-core/src/platform/recorder.rs`，1652行，测试≈448，热度0。Recorder生命周期/MP4（`:85–446`）、monitor选择（`:448–611`）、MP4 loop（`:612–702`）、focus filter（`:703–858`）、paired capture（`:860–1189`）、permissions（`:1190–1204`）。

**现有 interface**：平台mod对mac/windows用真实实现、Linux走stub（`packages/sdk/recorder-core/src/platform/mod.rs:11–17`）。重复start报错，ffmpeg启动失败回滚；paired启动失败仅warn保留MP4（`recorder.rs:231–273,325–353`）；stop先标flag、排空MP4 trailer、filter再paired，保留首错但尽量清理全部（`:357–400`）；Drop只置flag/停UI hook不能替代async stop（`:107–138`）；snapshot可独立于录制。capture defaults/monitor归属/PII参数是caller使用条件，不等同engine所有默认。`TreeWalkerConfig`在blocking线程创建，walker不是Send（`:1077–1085`）。

**caller / 依赖**：NAPI `packages/sdk/src/lib.rs:229`起与Tauri plugin`packages/sdk/tauri/rust/src/lib.rs:754,805,955`消费；SDK→screen/a11y/capture/db，不能倒依赖桌面App。trigger字符串与engine`crates/screenpipe-engine/src/event_driven_capture.rs:525–537`重复，注释声称matches的节奏与engine默认有差异；是否应统一需先确认SDK独立合同。ignore-incognito多处透传不是可删除授权。

**测试**：`recorder.rs:1205–1652`、`packages/sdk/__test__/lifecycle.test.mjs`、`options.test.mjs`，**已定位未运行**；原生媒体与双平台未运行。

**结构建议**：拟议`platform/filters.rs`≈180、`monitors.rs`≈165、`paired.rs`≈330；现存`recorder.rs`剩余≈530非测试+448所属测试≈980物理行。**>800例外**：生命周期与其测试同处，不把测试拿走造瘦身；代价是物理依然超800。Deletion test：删这些文件，filter/monitor/paired实施回recorder，不消失；只是内部文件组织，不新增public adapter。测试引用私有helper需移动import/可见性，宿主interface不变。阅读/locality高、热度0、验证中高、隐私/媒体生命周期风险高，先澄清B10再选源码切片。

**行为线索B10**：paired walker仅设置monitor/incognito（`recorder.rs:1080–1085`），MP4另有ignored windows/URLs filter；options文档仅明确暂停MP4，DB是否同样过滤未定，不能从此断言隐私漏洞。需用合成窗口、忽略配置与隔离DB检验并确认合同，不读真实用户数据。未知：DB捕获过滤/SDK与engine节奏是否需一致。

## T011 — 名额与空批次核验

R21–R25未分配；已覆盖全部实际20个主文件，本批无新增调查对象，记为不适用但完成名额核对。R01–R20路径唯一、全部属于240候选，每个占1名额，关联callers/tests没有重复计为主文件；20≤25，余220保留待调查。R09有静态装饰内容未逐字符审计、所有条目均无运行证明，这些限制不得隐去。

## T012 — 结构与行为分流

各条目的建议路径均为**拟议**，不是已创建源码；400–800/约600仅为导航软目标，小于400不填充，超过800按上述职责/保留理由/代价逐项记录。所有数字为粗估，subject测试不搬走以达标；未深入的220项没有布局承诺。公共interface不变优先于小文件；不引入通用adapter或长期导航站点。

| 编号 | 源码线索 / 当前合同 | 期望合同状态 | 后续独立范围与验收 |
|---|---|---|---|
| B01 / R06 | `screenshot_privacy/macos.rs:169`接收未使用fresh；当前缓存实现可查 | fresh是否必须禁缓存未确认 | 合成场景变更/缓存失效/过滤撤回后的新鲜度；先确认不能放松隐私 |
| B02 / R07/R08 | Rust/TS默认忽略与快捷键存在文本差别，当前已有store与新装路径不同 | 哪一侧权威未确认，文本等价也须辨别 | 新装/缺字段/旧store/重启defaults矩阵，规则统一不得算纯移动 |
| B03 / R11 | 受限total在去重前计算，源码先后可确认 | total是否应等于去重后返回数未确认 | 隔离endpoint样例，避免泄露拒绝项计数 |
| B04 / R12 | incognito入口pid实参不同、当前实现忽略pid | 是否应统一使用pid未确认，无已证行为差别 | 匿名窗口/点击/树路径合同，不因统一参数绕过过滤 |
| B05 / R13 | 旧shortcut入口unregister_all后只恢复show；未找到活跃caller | 该入口应保留/弃用/修复未确认 | 合成多快捷键调用、注册名兼容；legacy chat复制另核隔离路径 |
| B06 / R15 | create-pipe写固定home；export-video catch普通content | 自定义data-dir和MCP isError期望需确认 | 临时目录+mock engine/stdout协议测试；独立修复不要顺手改协议 |
| B07 / R16 | reviewIds/documentFilters在WorkflowsView未读、caller仍传 | UI过滤应在哪层未确认 | review/scope列表与edit能力合同；不由prop名断言权限漏洞 |
| B08 / R17 | 256候选资源上限明确 | 是否要求显示截断未知 | 合成密集树与fallback覆盖，不能取消上限影响热路径 |
| B09 / R19 | 重加密逐行写，读取本来支持混合nonce格式 | 渐进/原子批迁移期望未确认 | 中途写失败+重启+混合读，数据不丢；不碰真实凭据 |
| B10 / R20 | paired walker与MP4过滤配置不同；options仅明示MP4 | DB是否同样受ignore规则未确认 | 隔离窗口+DB+SDK配置矩阵，确认授权/隐私范围后另立切片 |
| B11 / R05 | start先标Running再start_internal，错误回滚需结合内部路径 | 状态错误时对外合同未确认 | 模型/设备合成失败及restart状态机，不能从两行推定永久Running |

全部B项为**源码线索**，无合成产品复现、无运行复现；工具的合成assert仅验证研究统计，不验证上述行为。R01/R02/R03/R04/R10/R14/R18未确认新的独立行为缺陷。结构条目与规则归并/行为修复后续必须分范围、验收及提交。

## T013 — 可比较优先级与依赖（仅供用户选择）

建议等级：S1=可优先评审的有界结构切片，S2=先补合同/测试再切，S3=高风险热路径延后，K=保持。不是精确收益评分；同层先后只是相对建议。热度为固定200提交路径触碰，0不等于稳定/安全。**源码首批尚未由用户选择**。

| 排序 | 主文件 | 阅读/定位改善 | 规则 locality / caller负担 | 热度 | 验证成本 | 回归风险 / 依赖 / 不确定性 |
|---|---|---|---|---:|---|---|
| 1 / S1 | R16 | shell/detail/profile文件名能直接定位，减少组合根混读 | 保持platform/index导出，host不学新interface；revision规则不顺手归并 | 2 | 中；双宿主mock、加载/取消/409用例 | 较低至中；B07另验，不承诺prop过滤已经修好 |
| 2 / S1 | R09 | 面板/图标/探测从4740行中分离，路径收益直接 | 先内部搬迁，三端provider表统一另立合同 | 0 | 中；表单、OAuth取消、安装探测mock，跨OS安装较高 | 中；依赖现有导出兼容，B02不混入 |
| 3 / S1 | R08 | 类型/default/store-client/Provider分开，写队列易找 | FIFO/token镜像仍单owner，旧hook导出不变 | 6 | 中；migration/写队列/重启flush回归 | 中高；依R07现有合同，不改默认权威；B02需独立决策 |
| 4 / S1 | R13 | 只选一个IPC域整理，消除通用commands导航枢纽 | 维持registry/re-export/命令名，不顺手清旧快捷键 | 1 | 中高；原生队列/TS绑定/窗口 | 中高；先小域，不一次搬全文件；B05独立 |
| 5 / S1 | R10 | calendar/proxy/browser等路由域显式分布 | 共享state/secret owner保留，provider目录跨端另议 | 0 | 中高；端点/错误映射/include_str路径 | 高；凭据/配对origin不能放松；与R09表复制仅事实关联 |
| 6 / S2 | R15 | catalog/client/resources/dispatch分开，工具定位好 | key/header/error集中，stdio/HTTP差异先保留 | 1 | 中高；build/pack/黑盒双transport | 中高；B06先确认，打包清单需同步 |
| 7 / S2 | R11 | shared权限/参数/投影脱离巨型handler | 多route不再向search学extractor，CLI投影仍同规则 | 2 | 高；endpoint+权限/cache/epoch/资源限制 | 高；先冻结顺序与B03计数合同，不改结果格式 |
| 8 / S2 | R01 | config/schedule/process-result/registry可按文件找 | 保留PipeManager/PipeStore与executor；执行分支归并另做 | 8 | 高；创建/持久化/时区/权限/并发/CLI | 高；按一个职责切，需与现有038/退役基线重新核对 |
| 9 / S2 | R02 | installation/provider/errors/session分开 | Tauri与内部scope、queue owner保持，不把core/App强合并 | 2 | 极高；原生队列、进程、并发、准入 | 高；最新Master-2已修BYOK，必须以新切片基线复核后再动 |
| 10 / S2 | R20 | filter/monitor/paired的定位收益明确 | public SDK interface不变，默认/trigger跨engine不自动统一 | 0 | 高；NAPI/Tauri/macOS/Windows媒体与隔离DB | 高；先确认B10过滤合同，不以拆文件扩大采集授权 |
| 11 / S3 | R07 | durable/crypto/recovery/schema导航收益高 | 恢复入口集中，caller仍同get_store | 4 | 极高；keychain/Windows/损坏恢复/重启 | 极高；依B02默认矩阵，不能以较少import代替恢复合同 |
| 12 / S3 | R14 | boot/cache/decision/respawn局部可读 | 不让tray/updates各自poll；字符串协议不顺改 | 0 | 极高；原生时序、通知、sleep/restart | 高；需录制/健康状态回归，纯helper测试不足 |
| 13 / S3 | R05 | model build/device session/recovery易定位 | lifecycle/Drop/liveness归一个owner，复用已有音频实现文件 | 1 | 极高；设备/蓝牙/推理/会议竞争 | 极高；B11需失败回滚矩阵，不能先拆再猜状态 |
| 14 / S3 | R12 | URL/AX batch/terminal位置清楚 | 保留trait/factory，平台名单语义未统一 | 0 | 极高；AX/真实窗口/Arc TCC/多屏 | 极高；B04与平台差异未知，不能跨平台搬策略表制造行为变化 |
| 15 / S3 | R06 | scene/cache/worker分开可找 | 隐私事务仍同module，不把恢复责任推caller | 7 | 极高；SCK/scene变更/过滤/恢复/OS阻塞 | 极高；B01先确认，高热度不是先改理由 |
| 16 / S3 | R03 | trigger/timing/focus/capture位置明确 | state owner保留，semantic下游不阻塞录制 | 0 | 极高；多屏/时序/暂停/隐私/资源负载 | 极高；依R06/R12既有合同，不同时跨多个热路径重构 |
| 17 / S3 | R04 | SQL DTO/health/drain可分别定位 | 单drain/同路径writer绝不拆散；DB方法不学事务细节 | 0 | 极高；IOERR/FULL/contention/shutdown/重启 | 极高；写入合同优先，先补最窄故障回归，不能按行数提前改 |
| K | R17 | 家族很大但有有序fallback，导航收益未压倒成本 | 当前parse interface深；拆共享helper可能反增跨文件跳转 | 0 | 中高；fixture丰富但覆盖仍需复验 | 高语义风险；保持2207行例外，B08另证 |
| K | R18 | 非测试≈579，硬拆收益低 | policy/cache/required/fallback已有高locality | 2 | 中高；PII/required/batch能力矩阵 | 高；保持989行含测试，render归并不是纯移动 |
| K | R19 | 安全owner集中比缩行更有价值 | pool/key/nonce/lease/迁移归一module，多caller少知识 | 0 | 极高；凭据/故障/单writer/重启 | 极高；保持1702行含测试，B09另确认 |

### 取证重放入口

```bash
python3 -I specs/039-large-file-navigation/scripts/collect_evidence.py
```

实际执行退出0，读取20个B blob、保存SHA-256/总行数，按59个实际符号组成的20组查询进行20次`git grep -n -F ... B -- apps crates packages scripts`，记录1222个命中。准确数组命令、符号、退出状态和未裁剪命中见[source-evidence.json](source-evidence.json)，脚本[collect_evidence.py](../scripts/collect_evidence.py)可直接复验，不依赖调查者口头声明或本机临时输出。命中不等于每条都是caller，文中已按definition/import/caller/test区分；不把grep退出0当产品测试通过。
