<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 重构与既有 SDD 实施交接

日期：2026-11-26。接收者：下一位负责实际实施、验收与本地集成的 Agent。

> **2026-11-29 状态更新（本文其余部分保持 2026-11-26 交接时点快照，不回填）**
>
> 本文写作后已发生以下事实，凡与下文冲突以本块和 [README](README.md)、[queue.json](queue.json) 为准：
>
> - **C167 Pipes API 已完整静态复核**（2026-11-29）：`pipes_api.rs` 1608 行、server/桌面/native/MCP callers 与外围 auth/search-only/pipe permission 规则已核。判 **reviewed + keep**，无 slice：`pipe_setup_failure` 与 `format_run_context` 已跨路径复用；删除 Module 会使 create/config/stop/execution/context/favorites 的 HTTP 合同散回 handlers 和消费者，未见满足净收益门槛的内部 slice。C166 `pipe_store` 存储/并发写入不在本候选；SDD038 已交付的列表/搜索/create 不重做。当前源码声明 **20项=6 sync+14 async、0 ignored，全部 not-run**；旧摘要中的18项计数已由源码重核纠正。MCP create-pipe 不走 `/pipes/create`；CLI 直调 core 未证实为该 HTTP Interface caller。C167-B1–B7 与权限/暂停模式线索见[报告](evidence/c167-pipes-api-review.md)，仅登记不修。计数 **85 pending /155 reviewed**；decision **84 undecided /130 keep /26 refactor**；implementation **235 not-started/5 implemented**、acceptance **235 not-run/1 blocked/4 passed**、integration **236 not-integrated/4 integrated** 均不变。产品零修改；C167 顶层仍 not-started/not-run/not-integrated；C134 保持 blocked；SDD039 未完成。继续其他独立 pending；不重探 4266、不建 runner，043/C125、133 不重试，不 push/PR/安装/发布。
>
> - **C160 Live Views 已完整静态复核**（2026-11-29）：`live_views.rs` 1761 行与 HTTP、直调 CLI、native 五命令、扩展及 engine/native 调度注入点已核；`screenpipe-core/src/pipes` 无该调度 helper caller。判 **reviewed + keep**，无 slice：模板合同、v1→v2 迁移、target 编译、锁内持久化后同步 targets 与 hydrate 合并已集中，删除会把顺序知识散回六类消费者；canvas block id 依赖模板列表，未证明可独立成 Module。25 项同步声明（核心17、HTTP helper1、CLI2、native5）全部未运行，0 handler tokio、0 ignored；E2E 仅定位、未完整阅读或运行。C160-B1–B4 仅登记跨存储无共同事务、hydrate失败无回滚、quit-history拒绝与pipe双重拒绝，不修。[报告](evidence/c160-live-views-review.md)。计数 **86 pending /154 reviewed**；decision **85 undecided /129 keep /26 refactor**；运行三维仍 235 not-started/5 implemented、235 not-run/1 blocked/4 passed、236 not-integrated/4 integrated。产品零修改，C160 顶层仍 not-started/not-run/not-integrated；039 未完成。134 继续 blocked，不重探4266、不建runner；043/C125、133不重试，不push/PR/安装/发布。
>
> - **C186 结构化输出已完整静态调查**（2026-11-29）：主体 1759 行、HTTP Adapter、atomic_file owner 与 Live View/统一反馈/native 类型调用面已核。判 **reviewed + keep**，无 slice；存储、绑定/revision/版本及反馈动作历史已集中，再拆 schema/action/store 未证净 Depth/Locality，native 仅类型 Adapter。主体 **8 项同步**、HTTP Adapter **1 项仅 hash**、atomic_file **4 项同步**及权限/TS/真实 App+IPC+本地 HTTP E2E **全部未运行**，不算 handler、真实 Pipe/模型或跨存储验收。C186-B1–B14 登记 JSON/DB/SAF 非共同事务、反馈先 JSON 后 DB 无回滚、动作投影、规范化与 schema 子集，仅登记不修；Pipe allowlist 含绑定发现/提交且 deny 优先，MCP/CLI 无命中仅限已检索子树。计数 **87 pending /153 reviewed**；decision **86 undecided /128 keep /26 refactor**；其他 239 候选、origin/旧 current/slice/invariants/运行维度/task_commits 原样。产品零修改，顶层仍 not-started/not-run/not-integrated；认证/隐私、跨存储失败恢复、文件锁并发、App/native/多平台/性能均 not-run。继续单线独立 pending；134 保持 blocked，不重探 4266、不补 runner，043/C125、133 不重试，不 push/PR/安装/发布，**039 未完成**。下文旧状态为历史快照。[报告](evidence/c186-structured-outputs-review.md)。
>
> - **C170 活动摘要已完整静态调查**（2026-11-29）：父文件 3197 行、两个外置测试文件及 server/MCP/React/native、DB 一致读取与释放 owner 已核。判 **reviewed + keep**，无 slice；聚合 Interface 有 Leverage，guidance/SQL/采样已有局部 Interface，再迁文件未证净 Depth/Locality，不以行数、单 caller 或缺运行决定。**77 项=父 72+hybrid 2+key_text 3，42 sync/35 async，含 2 ignored，全部未运行**；纯规则、真实合成 SQL/Parquet、oracle、EXPLAIN/性能、serde、簇外 mock 分列。C170-B1–B14 登记整响应非同快照、ready 仅 frames/ui_events、sidecar 降级、history/时间边界与 include/采样成本，仅登记不修。计数 **88 pending /152 reviewed**；decision **87 undecided /127 keep /26 refactor**，其他 239 候选、origin/旧 current 身份/slice/invariants/运行维度/task_commits 原样。产品零修改，顶层仍 not-started/not-run/not-integrated；真实 HTTP/router/OpenAPI、权限/隐私、DB 并发、性能和 native/多平台均 not-run。继续单线独立 pending；134 保持既有 blocked，不重探 4266、不补 runner，043/C125、133 不重试，不 push/PR/安装/发布，**039 未完成**。下文旧阶段状态及下一步是历史快照。[报告](evidence/c170-activity-summary-review.md)。
>
> - **C171 artifact 路由已完整静态调查**（2026-11-29）：artifacts.rs 全部 2179 行及 DB/server/structured_outputs/native/前端/簇外测试已核。判 **reviewed + refactor**：HTTP 与 auto 的 SAF 三元身份优先、路径回落、update/insert/repoint 重复，拟集中到私有 registration Module；两入口容错差异须保留，尤其 auto SAF 查询错仍回落、逐项继续、repoint 只 warn、HTTP 独有读回，不能简单统一 Result。父 **37 项=25 sync+12 async、0 ignored** 全部未运行；11 async 为真实 auto 临时 DB/文件，末项为列表镜像，App E2E/skip/mock/TS 镜像分列。C171-B1–B13 登记 backfill 重入/重选、FS/DB 无回滚、索引与列表差异，只登记不修。计数 **89 pending /151 reviewed**；decision **88 undecided /126 keep /26 refactor**；其他 239 候选及 origin/旧 current 身份/slice/invariants/运行维度/task_commits 原样。产品零修改，尚无 SDD，顶层仍 not-started/not-run/not-integrated；下一步由当前 Agent 单线建立有界 SDD 与阶段化失败合成验证，再实施，不恢复双线合同。真实 HTTP/文件/DB/索引/权限/隐私、native/多平台/性能均 not-run。133 blocked、043/C125 不重试，不 push/PR/安装/发布，039 未完成。[报告](evidence/c171-artifacts-review.md)。
>
> - **C183 本地服务器装配已完整静态复核**（2026-11-29）：server.rs 全部 1796 行、AppState/SCServer、平台 bind、oasgen/raw 路由、可选 Pipe/MCP/connect/WS 接线、认证/CORS/查询准入、middleware 层序、非纯构造与 HTTP/WS 生命周期，以及 native/CLI 调用方和副作用 owner 已核。判 **reviewed + keep**，无历史 slice；集中装配与 serve Interface 有 Leverage，三种清单分别承载 schema/运行接线/身份政策，迁 auth/类型/测试未证明净 Depth/Locality；构造幂等/rollback 须独立界定行为，不夹带实施。父 **13 项=10 sync+3 async、0 ignored** 与簇外测试全部未运行：两项自建 Router 真实 TCP/WS、一项纯 panic future，完整 router oneshot 无 listener，不算全链验收。C183-B1–B14 登记重复 spawn/callback、once 首 DB、WhatsApp 安装/进程、认证承载差异、native abort 未 await 与 CLI pending shutdown，仅登记不修；panic 转错误不等于回滚，HTTP upgrade 不等于 detached callback 全寿命。计数 **90 pending /150 reviewed**；decision **89 undecided /126 keep /25 refactor**，其他 239 候选、origin/slice/invariants/全部运行维度/task_commits 原样。产品与历史证据零修改，无编译/测试/router 构造/服务/App/真实库/设备/模型；顶层仍 not-started/not-run/not-integrated，真实 router/认证/Vault/Pipe/privacy、OpenAPI、构造/关闭、native/多平台/性能 not-run。继续独立 pending；133 blocked、043/C125 不重试，039 未完成。[报告](evidence/c183-server-review.md)。
>
> - **C178 时间线 WebSocket 已完整静态复核**（2026-11-29）：streaming.rs 全部 1573 行完整阅读；请求/完成、history、预算/下采样、投影、cache/DB/live 编排、分片/deadline 与相邻 DB/cache/lifecycle owner、server/React/Swift 合同已核。判 **reviewed + keep**，无历史 slice；单纯迁文件不减少 Interface，批次状态封装虽可隐藏配对约束，尚未见足抵接线/可见性/验证变更的净 Depth/Locality，不按行数/单 caller/缺运行判定。父 **23 项=19 sync+4 async、0 ignored**，与簇外测试全部未运行；合成真实 router/WS、fake WebSocket/headless Swift/App 探针不等同端到端。C178-B1–B14 登记无请求代际、detached 回填寿命、live 范围、单行超限/中断恢复与 gate 差异，只登记不修；HTTP upgrade 不等于整连接持锁，protected_reads 直接 503 retryable:false 不承诺等待恢复。计数 **91 pending /149 reviewed**；decision **90 undecided /125 keep /25 refactor**，其他 239 候选、origin/slice/invariants/全部运行维度/task_commits 原样。产品与历史证据零修改，无 Cargo/测试/服务/App/真实库/设备/模型；顶层仍 not-started/not-run/not-integrated，权限/隐私热变更、DB/cache 并发、取消/超时/失败恢复/内存、native/多平台/性能 not-run。继续独立 pending；133 blocked、043/C125 不重试，039 未完成。[报告](evidence/c178-streaming-review.md)。
>
> - **C176 会议路由已完整静态复核**（2026-11-29）：meetings.rs 全部 1584 行完整阅读；请求/StopBody/日历 claim/history、共享状态、CRUD/transcript/summary-status、start/stop/room-change 与 export HTTP Adapter 及相邻 DB/notes/纯状态机/finalizer/导出 owner、真实 HTTP/WS/watcher/前端/native/MCP/ACP/pipe 消费面已核。判 **reviewed + keep**，本候选无历史 slice；既有共享 Interface 有 Leverage，编排与观察拼装有必要职责，再迁文件或新增完整 AppState 包装未见净 Depth/Locality，不按行数/单 caller/缺运行判定。父 7 项=6 sync+1 async 临时 DB claim、0 ignored，与相邻测试全部未运行；StopBody 仅 serde/Default，MCP mock/transport 与混合 E2E 不算真实引擎端到端。C176-B1–B14 包括 execution/claim/finalizer 代际差异、写入历史时间门不对称、空 body、导出 ID 优先、列表 fallback 错配及 Pipe POST 权限未决，只登记不修；外层 auth/Vault/Pipe/search-only/revocation 不代替逐会议历史门。计数 **92 pending /148 reviewed**；decision **91 undecided /124 keep /25 refactor**，其他 239 候选、origin/slice/全部运行维度/task_commits 原样。产品与历史证据零修改，无 Cargo/测试/服务/App/真实库/设备/模型；顶层仍 not-started/not-run/not-integrated，真实 HTTP/WS/OpenAPI、DB/并发/日历/权限/隐私、媒体/native/多平台/性能 not-run。继续独立 pending；133 blocked、043/C125 不重试，039 未完成。[报告](evidence/c176-meetings-review.md)。
>
> - **C175 健康路由剩余职责已完整静态复核**（2026-11-28）：074/078/080 后父 2515 行、audio_status 319、cache 139、vision 705（合计 3678 行）完整阅读；响应类型、health/backlog 两种缓存与接线、设备/会议/指标编排、typed reasons、显示器/metrics 端点及 server 五个 HTTP 入口、WS 五秒同 handler、前端/native/CLI/MCP 消费链、DB/音频配置 owner 已核。剩余结构 **keep**，不为行数/单 caller 再迁 reasons/类型或搬测试；保留 074/078/080 历史 refactor。59 项声明=父 33 sync+4 async 与 vision 22 sync、0 ignored，全部未运行；audio_status/cache 本地 0，父测试跨已迁生产 Interface、共享 dummy_response，mic-less 镜像与 recency 注释差异仅登记。JSON status_code=503 不等于实际 HTTP 503，/health 与 WS 的控制例外不能互推；C175-B7–B16 详见[报告](evidence/c175-remaining-health-review.md)。C175 推进 reviewed，计数 **93 pending /147 reviewed**；decision 92 undecided /123 keep /25 refactor 与其他 239 候选不变，历史 slice/运行维度/task_commits 原样。产品与旧证据零修改，无 Cargo/测试/HTTP/App/真实库/模型；顶层仍 not-started/not-run/not-integrated，真实 HTTP/WS/OpenAPI、超时/并发、DB/设备/权限/隐私、native/多平台/性能均 not-run。继续独立 pending；133 blocked、043/C125 不重试，039 未完成。
>
> - **C174 帧路由剩余职责已完整静态复核**（2026-11-28）：075/088/091–094 后父装配层 37 行与六个私有子模块（access 119、context 253、data 357、frame_media 1265、meta 163、ocr 498，合计 2692 行）全部读完；父文件仅剩 mod/pub use/私有 use 与两条历史 re-export（FrameContent、extract_hq_frame）。server.rs 11 条路由映射 9 个 `#[oasgen]` handler（`/text`、`/ocr` 各一对 GET/POST 共用 handler，`/ocr` 为 deprecated alias），workflows.rs:256,275 直调 get_frame_metadata/get_frame_context 并绕过 snapshot 与 privacy release 中间件；DB 读取 owner、`protected_reads()`/`release_middleware`、抽帧与 OCR owner 已核。剩余结构判 **keep**：职责已归位，再拆 preview/thumbnail、抽 FrameThumbnailCache 或提升守卫的 deletion test 均未见净 Depth/Locality，不为行数继续拆；decision 保持 refactor 仅保留六片历史事实。C174 由 pending 推进 **reviewed**，计数 **94 pending /146 reviewed**；decision 仍 92 undecided /123 keep /25 refactor，implementation/acceptance/integration 与其他 239 候选原样，slice 与 additional_slices 未动。13 项声明（10 常规 + 1 `#[ignore = "manual real-data benchmark"]` + 2 async OCR）与簇外 endpoint_test 七项、storage_compaction_api ignored 一项、privacy_release 两项 e2e 全部未运行；context/data/meta/access 无专属测试。C174-B11–B20 仅登记（私有 use、历史 re-export、路由别名、workflows 旁路、缓存/0..2 重解析、缩略图 3+3 回退、OCR abort 不中断 blocking、释放容错、URL 两路收集、next-valid 跳过）；产品与旧证据零修改，无 Cargo/测试/HTTP/App/真实库/模型。顶层仍 not-started/not-run/not-integrated，真实 HTTP/OpenAPI、数据库/权限/隐私链、ffmpeg/OCR、多平台/性能均 not-run；133 保持 blocked，不重试服务/换端口/放宽隔离/宿主回退，043/C125 不重试，039 未完成。[报告](evidence/c174-remaining-frames-review.md)。
>
> - **C173 剩余职责已完整静态复核**（2026-11-28）：077/095 后父 16 行装配、query 249 行、视图与测试 1391 行完整阅读，server/MCP 消费、独立 frame-context 路径及 DB/历史/快照/protected_reads 合同已核。剩余 keep，不为行数拆投影/搬测试；C173 推进 reviewed、decision 保持 refactor 以保留两片历史事实。实算 95 pending /145 reviewed，decision 92 undecided /123 keep /25 refactor；其他 239 候选、origin、两历史 slice 和全部顶层运行维度不变。26 sync（25 常规 + 1 ignored）/0 async 本轮未执行，query 无本簇专属测试；整行释放过滤不等于字段占位脱敏或完整隐私验收。C173-B10–B17 仅登记，产品/旧证据零修改，无 Cargo/HTTP/App/真实库/模型；顶层仍 not-started/not-run/not-integrated，真实 HTTP/OpenAPI、完整权限/隐私链、多平台/性能/故障均 not-run。继续其他独立 pending 候选；133 保持 blocked，不重试服务/换端口/放宽隔离/宿主回退，043/C125 不重试，039 未完成。[报告](evidence/c173-remaining-elements-review.md)。
>
> - **C098完整静态调查已登记；133仅设计与预检blocked**（2026-11-28）：device_monitor.rs 3551行/166956字节、44 sync/0 async/ignored均未运行。四处真实预算重复且test-only替身缺生产到期恢复，决定refactor仅预算局部；其余编排当前keep，公开监控路径/manager caller/独立设备操作owner及各gate/sweep顺序已核。C098推进reviewed/refactor，计数96 pending /144 reviewed、decision92 undecided /123 keep /25 refactor；其他239候选与候选级三维运行状态不变。133 slice为planned/blocked/not-integrated，sccache在Seatbelt内启动exit2 EPERM、预检整体exit1，T001/T002均未完成；无Cargo/44项before/manifest/after/产品变更。当前不重试或诊断启动服务、不换端口/放宽隔离/宿主回退，不能推断机器队列整体不可用。analyze的research旧下一步与待办回归证据对应待批准修订，原材料/日志不改；preflight.py须精确纳入版本控制，后续checks.py也不能被*.py忽略。源worktree保留，文档检查点不算实施或产品集成；可继续独立静态候选。043/C125不重试，039未完成。详见[C098报告](evidence/c098-device-monitor-review.md)及[133阻塞记录](../../specs/133-central-restart-budget/acceptance.md)。
>
> - **C105 录音会话编排已完整静态复核**（2026-11-28）：1613行含非测试846、测试767；AEC/raw收集/tap/分段/flush判keep，DSP/SourceBuffer/重采样/SCK拓扑/设备重建已有owner。两路循环/锁屏/收尾可私有抽取但未见足以实施的净Depth/Locality，不按行数拆。唯一仓内生产链为manager→core带tap公开包装→实现，无tap公开包装/StreamDeath旧路径不缩窄。16项声明=13 async+3 sync、0 ignored；Windows两/env两重叠一项，env早退不等于断言，人工stream不启设备但AEC真实DSP/Windows writer可写文件，全部未跑。C105由pending/undecided推进reviewed/keep，计数97 pending /143 reviewed、decision93 undecided /123 keep /24 refactor；其他239候选及三维运行状态不变。入队非耐久、30秒超时丢段仍Ok、锁屏/平台/abort收尾例外与内部尾部只登记，不新增全路径flush承诺。产品零变更，无Cargo/App/真实音频/模型/Provider；真实设备/多平台/并发/故障/性能not-run，043/C125仍blocked、039继续。[报告](evidence/c105-record-loop-review.md)登记C105-B1–B10。
>
> - **C109 所选转写引擎已完整静态复核**（2026-11-28）：1482行含非测试1304、四个测试岛178；backend工厂/共享模型/session/恢复和分发判keep，Whisper模型/算法、HTTP传输、Windows选择已有owner。私有迁移/MLX去重可行，但未证明足以立片的净Depth/Locality，不因行数或缺native保留。5个生产文件共10处创建表达式，兼容context/stt和测试/eval另列；锁定whisper-rs实际Send/Sync，!Send注释不作线程不变式。7项声明=3 async+4 sync、1 ignored全部未运行；损坏模型项真实native加载，ignored项真实CPU context/state但静音跳推理。C109由pending/undecided推进reviewed/keep，计数98 pending /142 reviewed、decision94 undecided /122 keep /24 refactor；其他239候选及三维运行状态不变。恢复早返绕过替换、keyterms去重/语言差异、plain结果与下载等只登记；产品零变更，无Cargo/App/真实数据/模型/Provider，多平台/并发/故障/性能not-run，043/C125仍blocked、039继续。[报告](evidence/c109-transcription-engine-review.md)登记C109-B1–B10。
>
> - **C108 会议流式协调已完整静态复核**（2026-11-28）：1528行含非测试1009、测试519，单会话状态/事件/tap/设备路由/收尾及具名策略判keep；provider/配置/事件词汇/DB/原始录音已有owner。策略或持久化簇可私有迁移但未见新增Depth/Locality，不为行数拆分。18项声明=13 sync+5 async全部未运行，临时SQLite/事件runtime/人工engine枚举不是Provider或native通过。C108由pending/undecided推进reviewed/keep，计数99 pending /141 reviewed、decision95 undecided /121 keep /24 refactor；其他239候选与三维运行状态不变。select内await覆盖/镜像、late final、stop-abort、tap两标志仅登记，不推断原始录音被阻塞或完整收尾已保证；并发/故障/真实音频/模型/native/多平台/性能not-run，043/C125保持blocked，039继续。[报告](evidence/c108-streaming-controller-review.md)登记C108-B1–B8。
>
> - **C110 paired_capture 已完整静态复核**（2026-11-28）：2561行含非测试1137、测试1424；engine/SDK共用焦点/AX-OCR/持久化编排判keep。192行分类簇技术上可迁但规则已集中，gate/平台/writer已有owner，未见新增Depth/Locality，不拆执行次序或搬测试。34项声明=14 async+20 sync，9项可进真实平台OCR，non_focused项不可误计；全部未运行。C110由pending/undecided推进reviewed/keep，计数由101/139变为100 pending /140 reviewed、decision由97/119/24变为96 undecided /120 keep /24 refactor；其他239候选及三维运行状态不变。共享OCR许可取消生命周期、raw/pixel文字、DB后gate确认等只登记；不宣称JPEG/SQLite跨文件atomic或完整隐私验收，native/多平台/并发/故障/性能not-run，043/C125保持blocked，039继续。[报告](evidence/c110-paired-capture-review.md)登记C110-B1–B8。
>
> - **C096 跨平台树遍历 Interface 已完整静态复核**（2026-11-28）：1518行含非测试920行、两个测试岛598行；共享词汇/配置/几何/预算/平台工厂与过滤适配判keep，不拆文件或搬测试。直接Rust引用与semantic同名类型/DB-redact JSON镜像分开；39项内联声明加11项macOS E2E全部未运行，其中8项真实App测试默认未ignore。C096由pending/undecided推进reviewed/keep，计数由102/138变为101 pending /139 reviewed、decision由98/118/24变为97 undecided /119 keep /24 refactor；其他239候选和三维运行状态不变。URL wrapper热更新、轻量与平台walk分阶段判断等只登记，不修复；native/多平台/隐私矩阵/性能仍not-run，043/C125保持blocked，039继续。[报告](evidence/c096-tree-interface-review.md)登记C096-B1–B6。
>
> - **C111 专用树遍历 worker 已完整静态复核**（2026-11-28）：1235行中生产区间1–588、测试590–1235；线程亲和、串行请求、generation、两slot隔离、owner-thread清理与后台续读已集中，已有私有runner seam，当前判keep、不建产品slice。engine唯一仓内生产consumer，7处Suspend；9项声明含8项fake合成与1项Windows ignored原生，全部未运行。C111由pending/undecided推进reviewed/keep，计数由103/137变为102 pending /138 reviewed、decision由99/117/24变为98 undecided /118 keep /24 refactor；其余三维和239候选不变。静态结构结论不等于行为验收；COM/原生/多平台/性能/全部并发故障仍not-run，043/C125保持blocked，039继续。[报告](evidence/c111-worker-review.md)登记C111-B1–B5。
>
> - **C134 剩余元素读取已完整静态复核**（2026-11-28）：049后306行只剩两公开读取入口与两内联测试；过滤/绑定/分页/计数与单次anchor读取已集中，Hybrid schema与snapshot已有owner，剩余判keep，不再切片。当前父与keyword_search.rs blob仍等于049 merge，旧slice/证据不改；18项直接调用测试为静态定位，未跑Cargo或测试。C134由pending推进reviewed，整体decision保留refactor（049已交付、剩余keep），顶层实施/验收/集成不提升。最新103 pending /137 reviewed，G03无pending但不是组验收完成；完整运行/真实数据/native仍not-run，043/C125保持blocked，039继续。[报告](evidence/c134-remaining-elements-review.md)登记B9–B13。
>
> - **132 / C137 结束上下文第二个局部已落地并集成**（2026-11-28）：三个既有pub async方法连续189行/7087字节归入私有 `db/meeting_context.rs`，父1065→876行、子196行、mod只增一行；零可见性/caller/旧tests/schema变化。T001=`2a74c4104`、T002=`318eb764e`，rehearsal/before/after同129项（DB14+engine115）逐名同序成功、0 failed/ignored，全部Seatbelt内离线构建/执行；1573 fixed/1829 protected及独立实际bytes恢复两完整Git基线通过。以 `7bc176228` no-ff合入Master-2，双父ec2adfab3/318eb764e、完整tree与已测feature相同、16路径；源worktree已非force移除、branch保留，主九WIP不变。只追加C137 additional_slices，顶层仍reviewed/refactor/not-started/not-run/not-integrated，五维计数不变，不关闭C137/039；055历史判断与证据不改。剩余生命周期/日历身份另行复核，完整故障/并发/真实数据/native/多平台/性能not-run，043/C125保持blocked不重试。顺带修正queue中C136/C191的旧next，不能重做056/057。详见[132集成记录](132-integration-2026-11-28.md)。
>
> - **047 已落地并集成**：配置职责迁入 `pi/config.rs`，T002=`2055621f5`，以 `d1e79e9c4` no-ff 合入 Master-2。下文 §3 第 1 条“先接 047 T002”、§4 的 dirty runner 处置均已不再是待办。
> - **048–057、071、073–128 六十七个局部切片已验收并集成**：C115 HTTP 传输（`e81e5e300`）、C134 帧级关键词搜索（`364ba6db5`）、C140 帧媒体定位 8 方法（`fa5799a3a`）、C135 时间线读取（`5c69bcf54`）、C135 OCR/AX 元素写入（`67ecf5b8d`）、C145 SQLite copy/compact（`2a89faf35`）、C041 chat 提及子系统（`d7fe5f446`）、C137 会议转录段/live 桥（`951dea9e3`）、C136 内容生命周期删除/保留组（`735b2657c`）、C191 视觉停摆 watchdog 策略（`04cad1bb2`）、C073 AI 工具自动连接（`12e710cec`）、C071 控制服务器 Origin/Host 边界（`92e15998f`）、C175 vision 健康分类（`2fa1cb1c`）、C175 音频状态分类（`51dd9630d`）、C174 帧预览/缩略图/媒体簇（`de02608d6`）、C187 滚动 burst 节流/投递簇（`7ebba70b4`）、C187 即时触发判定（`ba78b88aa`）、C175 健康缓存与降级快照（`fc03bd41d`）、C187 事件批容器与保留上限（`15696b5e1`）、C187 批量写入重试与通知（`d79877829`）、C173 元素响应/文本视图簇（`d28369afb`）、C187 tree walker 指标簇与 3 项累计器测试（`dafddb66b`）、C187 UI 录制配置与 4 项配置测试（`66f8e71c0`）、C187 UI 录制状态与 1 项状态测试（`f2e5ab9cb`）、C187 UI 录制 worker/句柄与 9 项生命周期测试（`b1cfd26d`）、C115 stdio 子进程传输（`53f657541`）、C174 帧按需 OCR（`ba9c09794`）、C115 store 文件层（`bf9bbe3d8`）、C115 OAuth 辅助（`b9ceb4b46`）、C174 帧上下文（`3574f77e4`）、C174 帧数据读取（`709a27ea7`）、C174 非图片帧端点（`2fc4d3081`）、C174 权限守卫与文件服务（`47a4ef573`）、C173 元素查询端点（`de3d0940b`）、C140 数据库音频搜索簇（`e469091c4`）、C140 数据库 OCR 搜索簇（`e3b843181`）、C140 数据库搜索计数簇（`201adfe142`）、C140 数据库搜索投影分发（`9da735bcc`）、C140 数据库相关标签聚合（`b1b9a8c8b`）、C140 数据库帧读侧与时间戳（`8eb8ca7be`）、R11 搜索内容投影（`37fea56ba`）、R11 Pipe 权限边界（`6e2697eb5`）、R11 搜索缓存编码与键（`9bfe737ca`）、R11 搜索相关标签（`25e2af1aa`）、R11 搜索历史访问策略（`12df95168`）、R11 搜索 admission 与降级响应（`766115850`）、R11 搜索读快照 middleware（`5e999c5c2`）、R11 搜索响应渲染簇（`5ff5dceaa`）、R11 搜索关键词端点 handler（`8e6d01dee`）、R11 搜索主 handler（`ef15ee510`）、R11 查询参数类型簇（`f6bea1a8f`）、R11 搜索响应类型簇（`604a82962`）、R10 连接命名实例路由（`61124eb05`）、R10 ICS 日历路由（`f5c0ddec9`）、R10 IMAP 收件箱路由（`36a9fc410`）、R10 OAuth callback 路由（`c223c2b7c`）、R10 WhatsApp 路由（`016f29ea4`）、R10 native Calendar 路由（`940713b7d`）、R10 Google Calendar 路由（`3e90745a5`）、R10 Credential proxy 核心（`3b55a63af`）、R10 Slack/Telegram 路由（`87e0dd863`）、R10 Browser pairing 路由（`0bd6893b0`）、R10 Browser bridge wrappers（`1c0ffd99b`）、Bee pairing 路由（`d2ce550a3`）、R10 Browser registry handlers（`7bbc422f3`）、R10 通用连接管理（`e71be7a16`）、R10 Browser pairing 内存状态（`97c1c5bef`）。均只交付局部，不提升对应完整候选顶层状态。
> - **131 / C114 连接存储第三个局部已落地并集成**（2026-11-28）：原 `mod.rs` 的76+42+72=190行存储、SecretStore回退、删除与多实例key规则归入私有 `connections/store.rs`，父1415→1231行、子195行、六行接线，五个跨父级调用最小 `pub(super)`，旧五个公开路径保留；T001=`2533363bc`，规格补充=`0dd143c49`，T002=`d31c48665`，状态文档=`67dc37063`。selfcheck通过；rehearse/before/after同120项（21+99）逐名通过、0 failed/0 ignored，1572固定/1812保护；独立实际bytes逆转恢复1415行/49813字节基线。以 `eb0c7917a` no-ff合入Master-2，第一父4492、第二父67dc，merge/feature tree相同、精确15路径；源worktree已移除、branch保留，原九条WIP不变。静态复核与未覆盖边界见[evidence/c114-remaining-review.md](evidence/c114-remaining-review.md)；131登记C114 additional_slices，顶层状态与五维计数不变；双存储优先级/损坏恢复/双删矩阵、真实provider/凭据/native/多平台/性能未验收，不重试043、不关闭C114/039。详见[131集成记录](131-integration-2026-11-28.md)。
> - **130 / C114 上下文渲染第二个局部已落地并集成**（2026-11-28）：原151+27两块归入私有 `connections/context.rs`，父1590→1415行、子183，3行接线、零可见性变化，旧入口/tests/caller/129 client不动，父私有加载继续可用。T001=`eb9c5b268`、T002=`dd2bd5aa5`、文档补充=`c2d1dacfc`；演练/before/after同120项（21+99）逐项通过、0 failed/0 ignored，1571固定/1797保护。以 `933f37358` no-ff合入Master-2，精确15路径，merge tree等于最终feature tree、两产品等于after产物，未重跑Cargo。源worktree目录与注册严格核不存在、分支保留，原9条WIP状态/hash/binary diff不变。T002前独立实际bytes门槛遗漏（原辅助脚本只读manifest），合并后才从实际文件补核并完整还原56713字节Git基线；不追溯为提交前执行，历史状态残留/辅助错误/attribution格式问题留痕，不改冻结证据或提交。130追加C114 additional_slices，129 slice与R10链原样、完整候选顶层及五维计数不提升；剩余职责另查，真实provider/凭据/native/多平台/性能与全部渲染分支未验收，不重试043、不关闭039。详见[130集成记录](130-integration-2026-11-28.md)。
> - **129 / C114 客户端首个局部已落地并集成**（2026-11-28）：上述67个局部之外新增129，不属于R10的114–128链。五函数原91行迁入私有 `connections/client.rs`，父1676→1590行、子96；父5行接线/唯一helper pub(super)可逆，两个pub旧路径、原imports/provider/registry/tests/caller不动。T001=`18bc98908`、日志空白说明=`85f9f28ed`、T002=`c1e0722f9`，rehearsal-02/before/after同119项（20 connect +99 engine）逐项通过、0 failed/0 ignored；1570固定/1782保护与实际bytes逆转通过。以 `72a385e39` no-ff合入Master-2，已测tree相同、16条路径；源worktree已非force移除、分支保留，原9条WIP状态/hash/binary diff不变。原始日志空白失败留痕，产品及非日志文本空白通过，未改日志/amend。C114 slice为implemented/passed/integrated，顶层仍pending/undecided/not-started/not-run/not-integrated，五维计数不变；剩余职责另行调查，真实TLS/CA错误告警/全部redirect分支/provider/凭据/App native/多平台/性能未验收，不归并代理内联CA、不重试043、不关闭039。详见[129集成记录](129-integration-2026-11-28.md)。
> - **C140 数据库帧读侧与时间戳局部已落地并集成**（2026-11-27）：`search.rs` 228–324 行的四个公开读方法（97 行）迁入私有 `db/search/frame_reads.rs`；T001=`f52cf0fc1`、T002=`0d6f7b7dc`，before/after 同 `db.rs` 42 项（全部常规、0 ignored）均 42 passed / 0 failed / 0 ignored，`8eb8ca7be` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 327 → 230 行，只剩四个公开检索入口；零正文调整、零可见性调整；`db.rs` 不直接调用被迁方法，直接覆盖在 engine 路由 lib 单测与 ignored 压力测试中未运行。C140 顶层仍 not-started/not-run/not-integrated，Hybrid/storage 与真实运行行为未复核。
> - **C140 数据库相关标签聚合局部已落地并集成**（2026-11-27）：`search.rs` 326–424 行的 `related_tags`（99 行，含完整 doc）迁入私有 `db/search/related_tags.rs`；T001=`42cfa0ca5`、T002=`c17b84683`，before/after 同 `db.rs` 42 项（全部常规、0 ignored）均 42 passed / 0 failed / 0 ignored，`b1b9a8c8b` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 425 → 327 行；方法保持 `pub`，零正文调整、零可见性调整；首轮 rehearsal 仅测试名单顺序与实测字母序不符，修正后复演通过。C140 顶层仍 not-started/not-run/not-integrated，真实 /search HTTP、engine 运行时查询、Hybrid/storage 与其余四个检索入口/帧 payload/时间戳未复核。
> - **C140 数据库搜索投影分发局部已落地并集成**（2026-11-27）：`search.rs` 227–602 行的 `search_with_tags_ordered_projection`（376 行，含 `#[allow(clippy::too_many_arguments)]`）迁入私有 `db/search/projection.rs`；T001=`41a6e928c`、T002=`13b7d325d`，before/after 同 5 个集成二进制 46 项（全部常规、0 ignored）均 46 passed / 0 failed / 0 ignored，`9da735bcc` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 800 → 425 行、成为装配层；唯一正文内联调整是方法改 `pub(super)`，属性随方法迁移（初版边界遗漏属性，冻结前修正）。C140 顶层仍 not-started/not-run/not-integrated，真实 /search HTTP、engine 运行时查询、Hybrid/storage 与其余帧 OCR/AX payload/时间戳与标签未复核。
> - **C140 数据库搜索计数局部已落地并集成**（2026-11-27）：`search.rs` 677–1201 行的 `count_search_results`、`count_search_results_with_tags`、`count_search_results_with_tags_filtered`（525 行）迁入私有 `db/search/count.rs`；T001=`11e94ef4c`、T002=`a799f68fb`，before/after 同 3 个集成二进制 46 项（全部常规、0 ignored）均 46 passed / 0 failed / 0 ignored，`201adfe142` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 1324 → 800 行、成为装配层；三方法只在本簇内互调，本片零可见性调整。C140 顶层仍 not-started/not-run/not-integrated，真实 /search HTTP、engine 运行时查询、Hybrid/storage 与其余检索投影/帧 OCR/AX payload/时间戳与标签未复核。
> - **C140 数据库 OCR 搜索局部已落地并集成**（2026-11-27）：`search.rs` 601–931 行的 `search_ocr_browse_page`、`into_ocr_results`、`search_ocr`（331 行）迁入私有 `db/search/ocr.rs`；T001=`aebc9f3eb`、T002=`ddca5b06a`，before/after 同 5 个集成二进制 46 项（全部常规、0 ignored）均 46 passed / 0 failed / 0 ignored，`e3b843181` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 1654 → 1324 行、成为装配层；唯一正文内联调整是 `search_ocr` 改 `pub(super)`，子模块经父 glob 取名字，浏览分页与行转换 helper 保持私有。C140 顶层仍 not-started/not-run/not-integrated，真实 /search HTTP、engine 运行时查询、Hybrid/storage 与其余检索投影/计数/帧 OCR/AX payload/时间戳与标签未复核。
> - **C140 数据库音频搜索局部已落地并集成**（2026-11-27）：`search.rs` 头部 `BackgroundAudioSearchRow` 与 impl 内连续的 `search_audio`、`search_audio_ordered`、`search_background_audio`、`search_live_meeting_transcripts`、`count_live_meeting_transcript_results`（约 568 行）迁入私有 `db/search/audio.rs`；T001=`88a6a6a32`、T002=`71fa5e208`，before/after 同 5 个集成二进制 47 项（44 常规 + 3 ignored 手工探针）均 44 passed / 0 failed / 3 ignored，`e469091c4` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2228 → 1654 行、成为装配层；唯一正文内联调整是 `count_live_meeting_transcript_results` 改 `pub(super)`，子模块经父 glob 取名字。C140 顶层仍 not-started/not-run/not-integrated，真实 /search HTTP、engine 运行时查询、Hybrid/storage 与其余检索/计数/OCR/AX payload 未复核。
> - **C173 元素查询端点局部已落地并集成**（2026-11-27）：`elements.rs` 36 行至 EOF 的 `ElementsQuery`、`default_limit`、`search_elements`、`get_frame_elements` 与 `FrameElementsQuery`（220 行）迁入私有 `routes/elements/query.rs`；T001=`303b91e63`、T002=`111dfe756`，before/after 同 26 项（`element_views::tests` 25 常规 + 1 ignored `dump_token_samples`）均 25 passed / 1 ignored / 0 failed，`de3d0940b` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 255 → 16 行、成为纯装配层；唯一正文内联调整是两处 serde 时间路径上移为 `super::super::time`，块前分隔空行在父 EOF 去掉以保持单换行。C173 顶层仍 not-started/not-run/not-integrated，真实 /elements HTTP、router/OpenAPI 与平台验收未复核。
> - **C174 权限守卫与文件服务局部已落地并集成**（2026-11-27）：`frames.rs` 44–144 行的三个守卫与 `serve_file`（101 行）迁入私有 `routes/frames/access.rs`；T001=`f9600f469`、T002=`6e8121a55`，before/after 同 13 项（ocr::ocr_tests 2 + thumbnail_tests 11，1 ignored benchmark）均 12 passed / 1 ignored / 0 failed，`47a4ef573` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 149 → 37 行、成为纯装配层；三个守卫标 `pub(super)`、`serve_file` 保持 `pub(crate)`，五个子模块 `super::` 引用零修改。C174 顶层仍 not-started/not-run/not-integrated，真实 /frames HTTP、router/OpenAPI 与平台验收未复核；合并时误入的 `__pycache__` 已在登记提交删除。
> - **C174 非图片帧端点局部已落地并集成**（2026-11-27）：`frames.rs` 109–251 行的 next-valid、metadata、`FrameTextResponse`/`FrameTextQuery` 与两个默认值辅助（143 行）迁入私有 `routes/frames/meta.rs`；T001=`d8cf9880e`、T002=`a13018a73`，before/after 同 13 项（ocr::ocr_tests 2 + thumbnail_tests 11，1 ignored benchmark）均 12 passed / 1 ignored / 0 failed，`2fc4d3081` no-ff 合入 Master-2；worktree 已移除、分支保留。C174 顶层仍 not-started/not-run/not-integrated，权限 helper/serve_file 与真实 /frames HTTP 未复核。
> - **C174 帧数据读取局部已落地并集成**（2026-11-27）：`frames.rs` 111–445 行的 `get_frame_data`、`try_extract_and_serve_frame`、`try_nearest_frame`（335 行）迁入私有 `routes/frames/data.rs`；T001=`ca9fdf0bb`、T002=`4346f0f6a`，before/after 同 13 项（ocr::ocr_tests 2 + thumbnail_tests 11，1 ignored benchmark）均 12 passed / 1 ignored / 0 failed，`709a27ea7` no-ff 合入 Master-2；worktree 已移除、分支保留。C174 顶层仍 not-started/not-run/not-integrated，权限 helper/serve_file/next-valid/metadata/文本响应未复核。
> - **C174 帧上下文局部已落地并集成**（2026-11-27）：`frames.rs` 568–802 行的帧上下文类型、`get_frame_context` 与两个 URL 辅助（235 行）迁入私有 `routes/frames/context.rs`；T001=`7f7792661`、T002=`4f2700eab`，before/after 同 13 项（ocr::ocr_tests 2 + thumbnail_tests 11，1 ignored benchmark）均 12 passed / 1 ignored / 0 failed，`3574f77e4` no-ff 合入 Master-2；worktree 已移除、分支保留。C174 顶层仍 not-started/not-run/not-integrated，get_frame_data/权限 helper/其他 handler/serve_file 未复核。
> - **C115 OAuth 辅助局部已落地并集成**（2026-11-27）：`mcp_servers.rs` 1027–1191 行的 11 个 OAuth 纯辅助 fn（165 行）迁入私有 `mcp_servers/oauth.rs`；T001=`39464f3c3`、T002=`7d3b78df8`，before/after 同 31 项（父 17 + http 14，0 ignored）均 31 passed / 0 failed，`b9ceb4b46` no-ff 合入 Master-2；worktree 已移除、分支保留。C115 顶层仍 not-started/not-run/not-integrated，OAuth 类型/流程方法、SecretStore/per-server 锁与 McpServerStore 职责未复核。
> - **C115 store 文件层局部已落地并集成**（2026-11-27）：`mcp_servers.json` 的 schema/路径/读取隔离/连接查询/原子写（274–364 行）迁入私有 `mcp_servers/store.rs`；T001=`78d9e6f49`、T002=`068c0167a`，before/after 同 31 项（父 17 + http 14，0 ignored）均 31 passed / 0 failed，`bf9bbe3d8` no-ff 合入 Master-2；worktree 已移除、分支保留。C115 顶层仍 not-started/not-run/not-integrated，OAuth/SecretStore/per-server 锁与 McpServerStore 方法未复核。
> - **C174 帧按需 OCR 局部已落地并集成**（2026-11-27）：`frames.rs` 818–1174 行的按需 OCR 生产块（357 行）与 1217–1335 行 `ocr_tests` 2 项（119 行）迁入私有 `routes/frames/ocr.rs`；T001=`ab8068f64`、T002=`0a6f71e04`，before/after 同 13 项（迁移 ocr_tests 2 + thumbnail_tests 11，1 ignored benchmark）均 12 passed / 1 ignored / 0 failed，`ba9c09794` no-ff 合入 Master-2；worktree 已移除、分支保留。C174 顶层仍 not-started/not-run/not-integrated，get_frame_data/权限 helper/其他 handler/serve_file 未复核。
> - **已吸收 handoff 批次静态复核**：43 份报告与 95 个候选登记以 `cd0e0d50f` 合入。批次中写 C135/C140「未实施」的条目是复核时点快照，其后由 049–052 交付局部，不能据报告回退状态。
> - **C135 剩余帧写入已复核判 keep**（2026-11-27）：`frames.rs` 余下 14 个方法不拆新 slice，理由与 B12–B16 线索见 [报告](evidence/c135-remaining-frames-write-review.md)。C135 因此为 reviewed + refactor，顶层仍 not-started/not-run/not-integrated。
> - **C187 剩余 UI 录制职责已复核判 keep**（2026-11-27）：`ui_recorder.rs` 在 076–086 之后的 1155 行（热循环、过滤 helper、输入门、test-only 包装与两个具名测试模块）不拆新 slice，理由与 B17–B20 线索见 [报告](evidence/c187-remaining-ui-recorder-review.md)。C187 因此为 reviewed + refactor，顶层仍 not-started/not-run/not-integrated。
> - **C140 剩余搜索职责已复核判 keep**（2026-11-27）：`search.rs` 余下四个公开检索入口、六个私有 `mod` 与子模块内的 Hybrid 选列分支不拆新 slice，理由与 B19–B22 线索见 [报告](evidence/c140-remaining-search-review.md)。C140 因此为 reviewed + refactor，顶层仍 not-started/not-run/not-integrated。
> - **R11 搜索内容投影局部已落地并集成**（2026-11-27）：`search.rs` 三段不连续块——帧提取 461–520（60 行）、截断 588–610（23 行）、内容投影 622–862（241 行）共 324 行——迁入私有 `routes/search/content.rs`；T001=`891b92066`、T002=`a09942369`，preflight-01/before/after 同 `routes::search::tests` 29 项（全部常规、0 ignored）均 29 passed / 0 failed / 0 ignored，`37fea56ba` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2862 → 2542 行；5 处可见性调整为 `pub(super)`，`search_result_to_content_item`/`truncate_middle` 保持 `pub`；父级保留 handler/缓存/权限/关键词/middleware，`server.rs` 与 CLI caller 零改动。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 Pipe 权限边界局部已落地并集成**（2026-11-27）：`search.rs` 的 `OptionalPipePerms` 提取器（18–46，29 行）与两个权限函数（254–355，102 行）共 131 行迁入私有 `routes/search/permissions.rs`；T001=`7e3531772`、T002=`229a9843d`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`6e2697eb5` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2542 → 2414 行；两个函数改 `pub(super)`，`OptionalPipePerms` 经 `pub(crate) use` 保持 crate 内路径，兄弟路由模块零改动；`PipePermissions` 改 `#[cfg(test)]`。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 搜索缓存编码与键局部已落地并集成**（2026-11-27）：`search.rs` 的 `SearchCacheEntry`、两个上限常量、`weight`/`build_search_cache_entry`（375–404，30 行）与 `compute_search_cache_key`（416–456，41 行）共 71 行迁入私有 `routes/search/cache.rs`；T001=`400194401`、T002=`c4f9ab6fc`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`9bfe737ca` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2414 → 2347 行（diff +6/−73）；5 处可见性改为 `pub(super)`，`SearchCacheEntry` 经父级 `pub use` 保持 crate 内路径，`weight()` 保持 `pub` 供 `server.rs` weigher 调用；`is_screenpipe_app`/渲染/handler/相关标签/middleware 留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 搜索相关标签局部已落地并集成**（2026-11-27）：`search.rs` 的 `RELATED_TAGS_LIMIT`/`RELATED_TAGS_TIMEOUT_SECS`（332–342，11 行）与 `related_namespace_key`/`group_related_tags`（347–379，33 行）共 44 行迁入私有 `routes/search/related_tags.rs`；T001=`c489f88c3`、T002=`9aa9e2d7f`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`25e2af1aa` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2347 → 2307 行（diff +5/−45）；4 处可见性改为 `pub(super)`，子模块不用 `use super::*` 以避免 unused import；`SEARCH_RETRY_AFTER_SECS`/handler 超时包装/缓存/权限/渲染/middleware 留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 搜索历史访问策略局部已落地并集成**（2026-11-27）：`search.rs` 的 `apply_search_history_access` 与 `apply_search_query_history_access`（424–455，32 行）迁入私有 `routes/search/history.rs`；T001=`d4eee45e0`、T002=`5c483e3bf`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`12df95168` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2307 → 2277 行（diff +3/−33）；2 处可见性改为 `pub(super)`，子模块经 `use super::*` 取得 `HistoryAccessPolicy`/`SearchQuery`/`DateTime`/`Utc`；`empty_search_response`/admission 辅助/两个 handler/缓存/权限/渲染/middleware 留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 搜索 admission 与降级响应局部已落地并集成**（2026-11-27）：`search.rs` 的 `SEARCH_RETRY_AFTER_SECS`（340–343，3 行）、`search_overloaded_response`/`search_timeout_response`（382–409，26 行）与 `classified_search_database_response`/`try_acquire_search_permit`（410–426，16 行）共 49 行迁入私有 `routes/search/admission.rs`；T001=`f15e7e76b`、T002=`ae9401d16`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`766115850` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2277 → 2234 行（diff +6/−49）；5 处可见性改为 `pub(super)`，子模块经 `use super::*` 取得响应/信号量/错误类型绑定；`is_screenpipe_app`/渲染簇/两个 handler/缓存/权限/历史访问/middleware 留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 搜索读快照 middleware 局部已落地并集成**（2026-11-27）：`search.rs` 文件末尾的 `storage_snapshot_middleware` 及 doc（2207–2234，28 行，连同前导空行）迁入私有 `routes/search/middleware.rs`；T001=`8e8c14cc1`、T002=`f3f916150`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`5e999c5c2` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2234 → 2208 行（diff +3/−29）；零可见性调整，函数保持 `pub(crate)`，父级 `pub(crate) use` 保持 `server.rs:1335` 路径；路径集合/放行条件/503 降级逐字保留；tests/两个 handler/渲染簇/缓存/权限/历史访问/admission 留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余职责待调查。
> - **R11 搜索响应渲染簇局部已落地并集成**（2026-11-27）：`search.rs` 的 `captured_at`（308–319，12 行）、`search_privacy`（342–348，7 行）、`is_screenpipe_app` 及 doc（349–358，10 行）、`render_search` 及 doc 与 `render_cached_search`（359–386，28 行）、`empty_search_response`（387–408，22 行）共 79 行迁入私有 `routes/search/render.rs`；T001=`5bd651f4f`、T002=`2b1fe6309`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`5ff5dceaa` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2208 → 2134 行（diff +5/−79）；4 处可见性改为 `pub(super)`，`search_privacy` 保持 `pub(crate)`、`is_screenpipe_app` 保持 `pub` 并经父级复导出保持 crate 内路径；`captured_at` 内 `super::starred::stamp` 改为 `super::super::starred::stamp`；`SearchResponse`/`SearchPrivacy`、两个 handler、缓存、权限、历史访问、admission、middleware 与 tests 留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余 handler/关键词职责待调查。
> - **R11 搜索关键词端点 handler 局部已落地并集成**（2026-11-27）：`search.rs` 的 `#[oasgen] keyword_search_handler`（1012–1082，71 行）迁入私有 `routes/search/keyword.rs`；T001=`df1cc35ac`、T002=`7d606d6dc`，preflight-01/before/after 同 29 项均 29 passed / 0 failed / 0 ignored，`8e6d01dee` no-ff 合入 Master-2；worktree 已移除、分支保留。父文件 2134 → 2066 行（diff +3/−71）；零可见性调整，函数保持 `pub(crate)`，父级 `pub(crate) use` 保持 `server.rs:64/817` 导入与注册路径；历史访问短路/分组/平铺分支/自身应用过滤/500 错误正文逐字保留；`KeywordSearchRequest`、请求辅助、查询类型、`search` handler 与全部子模块留父级。R11 顶层仍 not-started/not-run/not-integrated，investigation 仍 pending，其余 search handler/查询参数类型簇待调查。
> - **R11 剩余搜索职责已复核判 keep**（2026-11-27）：`search.rs` 在 102–113 十二片之后的 1067 行只剩 104 行装配层（11 个私有 `mod` 与外部路径 re-export）与 963 行 tests，不拆新 slice，理由与 B28–B30 线索见 [报告](evidence/r11-remaining-review.md)。R11 因此为 reviewed + refactor，顶层仍 not-started/not-run/not-integrated。
> - **R10 剩余连接职责已复核判当前 keep**（2026-11-28）：128登记后父2458行含109行接线、86行声明、103行router、5行分隔、2155行tests，不再按行数开产品slice。公开路径保持；七个单消费者请求可迁并复导出，但纯字段布局收益有限；43条路径保留单一装配点。四测试模块3/4/6/86合计99项，覆盖不均匀；同层外置测试可保留路径/pub(super)，不是技术上必须放宽权限。理由、helper正文与B24–B28见[报告](evidence/r10-remaining-review.md)。本次只静态复核，未重跑Cargo，最后运行仍128 after；R10整体仍reviewed+refactor，顶层三状态与五维计数不变。
> - **R10 Browser pairing 内存状态局部已落地并集成**（2026-11-28）：七类型、TTL 与两个 impl（119–306，188 行）迁入新建私有 `connections_api/browser_pairing_state.rs`（193 行）；T001=`678ece5db`、T002=`edcc9f5f4`，rehearse/preflight-01/before/after 同 99 全名均 99 passed / 0 failed / 0 ignored，以 `97c1c5bef` no-ff 合入 Master-2。父 2640→2458 行，16 处必要可见性/六接线完整可逆，State 保持 pub 并由父 pub use 保留旧公开路径；原 imports/paths、旧 handler/子模块、router/tests 完整后缀不变。1569 固定/1767 保护文件无漂移，merge tree 与已测 feature tree 相同、15 条变化路径；源 worktree 已在确认干净且已合并后移除、分支保留，主 checkout 原 9 条 WIP 不变。四项状态与一项 guard 测试不等于真实挂钟 TTL、全部去重分支、配对 HTTP/扩展端到端或真实凭据验收；App/native、多平台及性能未运行，R10 剩余职责另行复核、顶层不提升。详见[128 集成记录](128-integration-2026-11-28.md)。
> - **R10 通用连接管理局部已落地并集成**（2026-11-28）：五个通用连接 handler 与 MCP-OAuth provider/状态反查辅助（371–689，319 行）迁入新建私有 `connections_api/management.rs`（324 行）；T001=`2c02859aa`、T002=`21b6012cf`，rehearse/preflight-01/before/after 同 99 项均 passed / 0 failed / 0 ignored，`e71be7a16` no-ff 合入 Master-2。父 2952→2640 行，六可见性/七接线完整可逆，零路径/原 import 调整；共享类型、旧子模块、router/tests 后缀不动；1568 固定/1753 保护文件无漂移，merge tree 与已测 feature tree 相同、15 条变化路径。源 worktree 已在确认干净且已合并后移除、分支保留，主 checkout 原 9 条 WIP 不变。真实 MCP-OAuth/凭据 CRUD/上游 Test、五 handler 全面 HTTP、App/native、多平台和性能未运行，不提升 R10 顶层。详见[127 集成记录](127-integration-2026-11-28.md)。
> - **R10 Browser registry 局部已落地并集成**（2026-11-28）：`connections_api.rs` 682–1075 共 394 行的描述、六个 handlers、三个请求体与脚本常量/helper 迁入新建私有 `connections_api/browser_registry.rs`（401 行）；T001=`518596f04`、证据格式修正=`a821d96ae`、T002=`1d27af94f`，rehearse/preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`7bbc422f3` no-ff 合入 Master-2。父 3338→2952 行，12 处必要可见性、两处 include 相对路径、类型导入拆分与 8 行接线均可逆；JS 两文件、router 后缀与四个测试模块不动；1567 固定/1739 保护文件不变，merge tree 与已测 feature tree 相同、15 条变化路径。源 worktree 已在确认干净且已合并后移除、分支保留；原 9 条 `docs/features` WIP 不变。未运行 JS DOM/完整 registry HTTP/真实浏览器或 native，R10 顶层仍 not-started/not-run/not-integrated。详见[126 集成记录](126-integration-2026-11-28.md)。
> - **R10 Bee pairing 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 Bee pairing session state、TTL、poll 请求体与 start/poll handlers（1073–1218，146 行）迁入新建私有 `connections_api/bee_pairing.rs`（151 行）；T001=`6455ed23f`、T002=`b7af09b33`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`d2ce550a3` no-ff 合入 Master-2；父 3481→3338 行，两个 handler 与 poll 请求体必要可见性提升，session state/map helper/TTL 保持私有，父级接线净增 3 行；无 Bee pairing 直接测试，不声称真实配对行为已验收。worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 Browser extension bridge wrappers 局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 browser_ws/eval/cookies/status wrappers（676–708，33 行）迁入新建私有 `connections_api/browser_bridge.rs`（38 行）；T001=`7ca2abd7c`、T002=`3ea20a146`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`1c0ffd99b` no-ff 合入 Master-2；父 3511→3481 行，接线净增 3 行；worktree 已移除、分支保留。无独立 HTTP/真实 WebSocket wrapper 测试，不声称真实 bridge 行为已验收。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 Browser extension pairing 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 Browser extension pairing guard 与 start/status/pending/approve（671–778，108 行）迁入新建私有 `connections_api/browser_pairing.rs`（113 行）；T001=`7d741e417`、T002=`6ee887a96`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`0bd6893b0` no-ff 合入 Master-2；父 3614→3511 行，父级 6 行接线；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 Slack/Telegram 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 Slack/Telegram 路由（668–1036，369 行，发送/Slack 查询/user token/error helper）迁入新建私有 `connections_api/slack_telegram.rs`（374 行）；T001=`75cfe10ea`、T002=`6f973ba05`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`87e0dd863` no-ff 合入 Master-2；父 3980→3614 行，父级 3 行接线（mod + 生产 5 handler）；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 Credential proxy 核心局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 Credential proxy 核心（663–1334，672 行，`ResolvedAuth`/URL 模板/鉴权解析/实例查询拆分/webhook 与通用代理/config 读取）迁入新建私有 `connections_api/credential_proxy.rs`（677 行）；T001=`e7b89dae0`、T002=`cd1fdeee3`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`3b55a63af` no-ff 合入 Master-2；父 4647→3980 行，父级 5 行接线（mod + 生产 3 + `#[cfg(test)]` 4 符号）；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 Google Calendar 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 Google Calendar 路由（652–1225，574 行，查询类型/`GcalAuthError`/错误映射/token、status、events、disconnect/账户快照/分页/事件合并）迁入新建私有 `connections_api/google_calendar.rs`（579 行）；T001=`ebf696c72`、T002=`4829cf37b`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`3e90745a5` no-ff 合入 Master-2；父 5210→4647 行，父级 11 行接线（生产 3 + `#[cfg(test)]` 15 符号）；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 native Calendar 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 原生 Calendar 路由（646–845，200 行，`CalendarEventsQuery`/`NativeCalendarError`/错误映射/两个 handler/三平台实现）迁入新建私有 `connections_api/native_calendar.rs`（205 行）；T001=`2a82df01f`、T002=`c9e2b6181`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`940713b7d` no-ff 合入 Master-2；父 5404→5210 行，8 处可见性调整，父级保留 `CalendarEventsQuery` 复用导入；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 WhatsApp 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 WhatsApp 路由（643–675，33 行，`whatsapp_pair`/`whatsapp_status`/`whatsapp_disconnect` 与分区注释）迁入新建私有 `connections_api/whatsapp.rs`（38 行）；T001=`ba2e174fd`、T002=`aa9e32a29`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`016f29ea4` no-ff 合入 Master-2；父 5434→5404 行，三个 handler 改 `pub(super)`，`WhatsAppPairRequest` 留在共享类型区；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 OAuth callback 路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 OAuth callback 路由（1443–1594，152 行，`OAuthCallbackQuery`/`oauth_callback`/`oauth_callback_page` 与分区注释）迁入新建私有 `connections_api/oauth_callback.rs`（158 行）；T001=`54ac3b6ce`、T002=`c835346c0`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`c223c2b7c` no-ff 合入 Master-2；父 5579→5434 行，仅 `oauth_callback` 改 `pub(super)`，父级拆分 oauth 导入并加 `#[cfg(test)] use OAuthCallbackQuery`；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 IMAP 收件箱路由局部已落地并集成**（2026-11-28）：`connections_api.rs` 的 IMAP 收件箱路由（1438–1542，105 行，两个查询类型与 `imap_creds`/`imap_messages`/`imap_message`/`imap_mailboxes`）迁入新建私有 `connections_api/imap.rs`（110 行）；T001=`98923cdc2`、T002=`d7bb42459`，preflight-01/before/after 同 `connections_api::` 99 项均 99 passed / 0 failed / 0 ignored、全名不变，`36a9fc410` no-ff 合入 Master-2；父 5679→5579 行，两个类型、`query` 字段与三个 handler 改 `pub(super)`，limit clamp 与 401 字段不变；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 ICS 日历路由局部已落地并集成**（2026-11-27）：`connections_api.rs` 的 ICS 日历路由（859–943，85 行，`ics_feed_summaries`/`ics_calendar_status`/`ics_calendar_events` 与分区注释）迁入新建私有 `connections_api/ics_calendar.rs`（90 行）；T001=`4009358f0`、T002=`95b128945`，preflight-01/before/after 同 `connections_api::` 99 项（全部常规、0 ignored）均 99 passed / 0 failed / 0 ignored、全名不变，`f5c0ddec9` no-ff 合入 Master-2；父 5759→5679 行，三者改 `pub(super)`，父级 5 行接线（含 `#[cfg(test)] use`），feed 摘要仍不含 URL、默认时间窗不变；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **R10 连接命名实例路由局部已落地并集成**（2026-11-27）：`connections_api.rs` 的 Multi-instance 路由（623–746，124 行，`list_instances`/`connect_instance`/`disconnect_instance_route` 与分区注释）迁入新建私有 `connections_api/instances.rs`（129 行）；T001=`f8b39bcc3`、T002=`d90cef56c`，preflight-01/before/after 同 `connections_api::` 四个测试模块 99 项（全部常规、0 ignored）均 99 passed / 0 failed / 0 ignored、全名不变，`61124eb05` no-ff 合入 Master-2；父 5880→5759 行，三个 handler 改 `pub(super)`，router 注册、OAuth/普通实例合并顺序与响应形状不变，其余分区未动；worktree 已移除、分支保留。R10 顶层仍 not-started/not-run/not-integrated。
> - **C115 stdio 局部已落地并集成**（2026-11-27）：`mcp_servers.rs` 1324–1688 行的 stdio 子进程传输块迁入私有 `mcp_servers/stdio.rs`；T001=`552f3386a`、T002=`8f1f0bba6`，before/after 同 31 项（父 17 + http 14）exact 通过，`53f657541` no-ff 合入 Master-2；worktree 已移除、分支保留。C115 顶层仍 not-started/not-run/not-integrated，store/OAuth/SecretStore/per-server 锁未复核。
> - **候选顶层计数变为**：investigation 99 pending / 141 reviewed；decision 95 undecided / 121 keep / 24 refactor；implementation 235 not-started / 5 implemented；acceptance 235 not-run / 4 passed / 1 blocked；integration 236 not-integrated / 4 integrated。reviewed 计数因 C187 剩余职责复核由 132 增至 133、再因 C140 剩余搜索复核由 133 增至 134、再因 R11 剩余搜索复核由 134 增至 135、再因 R10 命名实例局部调查由 135 增至 136；refactor 的上升来自 C175、C174、C187、C173、R11 与 R10 局部切片决定，不代表完整候选调查或运行验收；再因C134剩余元素读取完整静态复核由136增至137、C111 worker完整静态复核由137增至138、C096树Interface完整静态复核由138增至139、C110 paired_capture完整静态复核由139增至140、C108会议流式协调完整静态复核由140增至141（后四项decision同时undecided→keep）；141个reviewed项的 `reviewed_against/reviewed_blob` 均可复算。
> - **仍未完成**：039 整轮、043 必需 native 验收（blocked）；R11 102 内容投影、103 权限边界、104 缓存编码/键、105 相关标签、106 历史访问策略、107 admission、108 读快照 middleware、109 搜索响应渲染簇、110 关键词端点 handler、102–113 十二个局部已集成，剩余 104 行装配层与 963 行 tests 已复核判 keep（R11 为 reviewed+refactor），完整候选运行验收仍 not-run；R10 114 命名实例、115 ICS 日历、116 IMAP 收件箱、117 OAuth callback、118 WhatsApp、119 native Calendar、120 Google Calendar、121 Credential proxy、122 Slack/Telegram、123 Browser pairing、124 Browser bridge wrappers、125 Bee pairing、126 Browser registry、127 通用连接管理与 128 Browser pairing 内存状态十五个局部已集成；通用连接管理及配对内存状态已迁出，父文件余下2458行的声明、router与tests已另行静态复核，当前keep、不再按行数开新slice（见R10剩余报告及B24–B28）。R10完整运行验收仍not-run，039整轮及其他pending候选继续待办。
>
> 下文保留原文以说明交接时点的判断依据与未承接事项；其 206 pending / 27 keep 等数字是 2026-11-26 快照。

**当前没有完成“完整落地 039、完成仓库重构、完整验收并合入主分支”。本轮停止产品推进，交接全部已知未交付事项，不只交接 047。不要再以写完规格、调查报告、基线测试或文档合并代替产品落地。**

## 1. 先读结论与事实源

- **有真实产品重构并合入**：040、041、044、045、046；其中 045/046 只完成 C119 的两个局部。042 是 eval 工具修复，不计产品重构。
- **已有实现，必需验收未完成且未合入**：043。
- **只有设计和迁移前基线，没有产品迁移**：047。T001 已提交，T002 未执行；runner 另有本 Agent 留下的五行未提交、未验证改动，见 §4。
- **当前仍有 206 个候选 pending**。27 个 keep 表示有证据决定保持结构，不表示功能验收通过，也不需要为了“落地”强行拆分。
- **更早 SDD 并非全是文档**：001、UI 收敛、023–025、026–033、035–038 等有代码进入主线；002、010-proactive 明确仍是规划。多项虽有代码，却仍缺必需原生、真实首启或端到端验收，见 §6。

唯一持续候选账本是 [queue.json](queue.json)，说明与集成证据入口是 [README](README.md)。本文是交接时点的事实清单，不建立第二份持续 queue。后续只在原账本和原切片记录新结果。

039 原始研究固定于 `14b02b63481333ee5e86ba80f3468052b4eec810:specs/039-large-file-navigation/`，研究代码基线 `c8f42f664c8faf112195da96a0ffc2f297475315`：240 候选、深入 20。它本来只交付研究，不修改它来伪装后续实施进度。较早功能去留与未承接事项另见 [fork-audit 剩余工作](../fork-audit/REMAINING-WORK.md)，不能与结构重构混成删功能授权。

### 交接基线与检查口径

- 交接前主 checkout：`Master-2@5c1f06e25c071491dcb9612809f85432446445cf`，clean。
- 本文以本地 Git 提交的实际路径、`merge-base --is-ancestor`、spec/tasks/acceptance 和 queue 为证；没有重跑产品测试、构建或真实业务。下列测试数字均是原验收记录，不是本次重跑。
- 已核：039–047 的产品/工具/文档差异与集成状态、240 项账本统计、001–038 的全部 **43 个规格目录**的状态/任务文件存在性与勾选、关键历史合并，以及明确开放的验收项。
- 未核：001–038 每一条 FR/SC、每项历史测试日志和全部当前产品调用链；未逐项判断旧任务是否被后续代码完全替代。不能称“全历史 SDD 已完整审计或验收”。
- 规格名必须写全：有两个 009、两个 010、三个 023、两个 024、两个 025，不能只用数字定位。

## 2. 039 整轮实际账目

以下均为上述基线的候选顶层计数，不能与局部切片数量互换：

| 维度 | 实际状态 |
|---|---|
| investigation | pending 206；reviewed 34 |
| decision | undecided 206；keep 27；refactor 7 |
| implementation | not-started 235；implemented 5 |
| acceptance | not-run 235；blocked 1；passed 4 |
| integration | not-integrated 236；integrated 4 |

候选级 passed/integrated 只有 **R15、R16、C210、C214**，其中 C210/C214 共用 044。implemented 的第五项是未集成的 C125/043。C119 顶层仍保守记 not-started/not-run/not-integrated，但其 `slice` 的 045 和 `additional_slices` 的 046 已实际交付；不能据顶层字段说它没有代码，也不能据两个局部说整候选已完成。C122 顶层未实施，047 尚未登记为其 slice。

### 040–047：逐片交付证据

| 规格 / 候选 | 产品或工具实际变更 | 实施、验收、集成事实 | 证据与下一步 |
|---|---|---|---|
| 040 / R16 | `packages/workflows-ui/src/{workflows-app,workflow-detail-view,profile-view}.tsx` 的真实 Implementation 归位 | T002 `4c654c28949cfb6fdf79031b25498a3e8bfce8b6`；T003 `35e4c013ac92f9ae76577b86e18db4264eaf1676`；本地合成验收 passed，merge `09be497d2cb41beea665017f0088b677ca5da096` | [片内验收](../../specs/040-workflow-ui-responsibilities/acceptance.md)、[集成验收](integration-2026-11-26.md)：139 项 App、22 项 editor、两宿主 type/build。已交付，不重做同片；保留其 not-run 与 B07，不外推真实 App 更新。 |
| 041 / R15 | `packages/screenpipe-mcp/src/client.ts` 拥有 client 实现，旧 `index.ts` 消费 | T002 `6616d5688df39334e6327735c58d4846733ab92c`；T003 `b2711599cfbbdcc69a6e2291426248e0395b7920`；本地合成验收 passed，同一 merge `09be497d2` | [片内验收](../../specs/041-mcp-client-responsibilities/acceptance.md)、[集成验收](integration-2026-11-26.md)：118 项、type/build/pack；真实认证未运行，B06 未修，不另造 client owner。 |
| 042 / F01 | `apps/screenpipe-workflows-web/scripts/eval-workflow-editor.cjs` 等 eval 工具修复 | `ff262ad360b8d0c1f98565bf323438f9f79df93d`，已随 `09be497d2` 集成；不是产品职责切片 | [验收](../../specs/042-workflow-editor-eval/acceptance.md)；原工具失败保留，修复后 22 项通过；尚未接 CI。未来 UI 变化重跑，不算新产品交付。 |
| 043 / C125 | 新 `crates/screenpipe-core/src/atomic_text.rs`、旧 memory 直接重导出及七个非 memory caller 文件改路径 | **implemented / blocked / not-integrated**；T001 `ece0d52848a3504a5c8ab44b6459ddc5295ada4f`；T002 检查点 `9203184b2cea5666fc70f3e1c344e83ba254d500`；分支 HEAD `857b55397cfd755da30bb3e164c79350a02db99f` | 仅在 `feature/atomic-text-writer`；[源分支验收](../../.claude/worktrees/feature+atomic-text-writer/specs/043-atomic-text-writer/acceptance.md) §T002。下一步和停止条件见 §5。未合入，所以主线没有新 writer 文件是正常状态。 |
| 044 / C210、C214 | `crates/screenpipe-semantic/src/parsers/{catalog,mod,web_content}.rs` 的分类知识归位 | T002 `a1331d045786c303c4f43dbcf0a8fa6515ee6281`；passed / integrated，merge `66e3ad351aded157f4e97241fcfe5f9654cb54fe` | [验收](../../specs/044-semantic-reading-classification/acceptance.md)：原基线 6 项、改后六组 69 项与原文核验。已交付，不重复重构；其他 semantic keep 项不随之 passed。 |
| 045 / C119 局部 | `agents/acp/runtime/event_projection.rs` 承接 16 个转换函数，父 runtime 保留兼容入口 | T002 `d19b37aae5b2bc7b41a630f6cc5bfcb3a3fbf563`；局部 passed / integrated，merge `d253008a0fd9a1093f73189294b41c08653c64ac` | [集成验收](045-integration-2026-11-26.md)：前后同组 23/23、复验与 tree 核验。不可作为 C119 完整验收。 |
| 046 / C119 局部 | `agents/acp/runtime/catalog.rs` 承接 catalog、启动/安装/登录知识，父导出保持 | T001 `0a7dd9d7085657b9d5e5419a659207203bafcb50`；T002 `ccab7a15b9d51e90598293607ecc127c2b876457`；局部 passed / integrated，merge `fb7a26968965b02418866329c01608cdba88f2ed` | [集成验收](046-integration-2026-11-26.md)：前后同组 80/80、verify/review。`install_status` 只编译未运行；保留 unused-import warning。片内 acceptance 的“尚未集成”是当时快照，以集成记录为后续事实。 |
| 047 / C122 局部计划 | **没有产品变更，没有 `pi/config.rs`** | 设计 `e14f895d7f10d4dbb9ddca3435c52e9113aa23d4`；T001 `7b9b5d0fec24b05e4a183bd95ba7449cea907ea0`；只完成迁移前基线，not-integrated | 仅在 `feature/pi-config-owner`，[源分支任务](../../.claude/worktrees/feature+pi-config-owner/specs/047-pi-config-owner/tasks.md)、[源分支验收](../../.claude/worktrees/feature+pi-config-owner/specs/047-pi-config-owner/acceptance.md)。直接实施 T002，详见 §4；不要重写设计。 |

C120/C121/C122 等 reviewed 调查不计产品交付。C122 的调查提交 `23d68e9e41c954233698a5f6dc6f68d0ca8edd88` 已由 `5c1f06e25` 合入，只有五个 docs/证据路径；66 项合成测试不能把它变成配置迁移完成。C120、C121 同样只有调查和窄测，来源分别见 [C120](evidence/c120-chat-control-review.md)、[C121](evidence/c121-cli-runtime-review.md)、[C122](evidence/c122-pi-runtime-review.md)。

## 3. 接手顺序：先完成已有实施闭环

1. **先接 047 T002**：继续现有 `feature/pi-config-owner`，核对基线和 dirty patch，再按已有 plan/manifest 迁移；完成 after、verify、connected-code review、acceptance、独立 Task commit、总控登记与本地 no-ff。不得又开同义规格代替实施。
2. **043 条件满足才续验**：官方 native 前置和授权均满足才运行封装测试；仍不可用就保持 blocked，继续独立候选，不消耗整轮反复重试同一失败。
3. **C119/C122 剩余候选闭环**：用完整职责报告逐条核对“已迁移 / 有理由保持 / 必需验收未完成”。045/046 后不要再建重复 catalog/转换切片；047 完成也不能自动关闭 C122。发现行为线索时单独承接，不夹带修复。
4. **206 pending 按原 queue 逐项处理**：读取当前源与 caller、测试和历史，决定 keep/refactor/已被后续代码解决；需要实现的，最小有界 SDD 足够后立即做到产品和验收，不再连续交付一批只有调查的提交。每完成一个 Task 立即独立 commit；验收后及时本地集成，不攒大包。
5. **更早 SDD 的实际缺口按 §6 分别收尾**：已实现的不重复写；纯规划不冒充已获执行授权；依赖真实采集、模型或 OS 权限的验收缺口明确停住，不能以本交接授权运行。

以上是接手入口，不是本次已执行事项。本轮只落盘交接文档，没有继续上述实施。

## 4. 047：可以直接落地，但先处理遗留工具改动

### 4.1 现场与证据

- worktree：`.claude/worktrees/feature+pi-config-owner`；分支 `feature/pi-config-owner`；HEAD `7b9b5d0fec24b05e4a183bd95ba7449cea907ea0`。
- 产品基线：`5c1f06e25c071491dcb9612809f85432446445cf`；Pi blob `f406860e2b38c1f2a8860e6d10ec40647c1a9810`；现产品仍等于此基线。
- T001 成功命令：`python3 -I specs/047-pi-config-owner/scripts/checks.py baseline baseline-preflight2.log`（cwd 为该 worktree）。66 passed / 0 failed / 0 ignored；独立 `pi-settings-migrate` example check exit 0，未执行 main。
- 首次 `baseline.log` 是预检失败，原因是把 integration 目录当普通文件，未启动 Cargo；修复后成功日志为 `evidence/baseline-preflight2.log`。**不能覆盖失败日志，也不能重新以 baseline 默认名运行。**
- manifest SHA-256：`3f358d820a2b8f390ff008a4f9acafb9b5c2b5846ddfffb45f85f569774f1a89`。
- 提交版 runner SHA-256：`46f16f5199e916cd4953ecd07d563ac504aef7a612103cf1a770b05394698731`，与 manifest 一致。
- 当前 dirty runner SHA-256：`cdee20009a004f072aadb67900bb52bf99f82e6c25df44bf1e47c7a0de2e70a5`，**未验证**。
- `tasks.md:13` 已勾 T001，但 `tasks.md:44` 仍写“T001/T002 均 not-started”，是过期文字。以 T001 提交和 acceptance 为准；接手时同步文字，不因此重做 T001 或勾选 T002。

### 4.2 本 Agent 留下的唯一未提交改动

在 `scripts/checks.py` 的 after 分支增加了以下五行，本次交接**原样保留，没有执行或提交，也没有改 manifest**：

```diff
+        assert not re.search(r'^use dirs::', '\n'.join(parent.splitlines()), re.M), 'unused dirs import after config move'
+        assert 'use dirs::' in source
+        assert 'use super::{find_bun_executable, PiExecutor, REQUIRED_PI_EXTENSION_PACKAGE};' in child
+        assert 'pub async fn ensure_pi_config' in child
+        assert 'impl PiExecutor {' in child and 'impl PiExecutor {\\n    pub async fn ensure_pi_config' not in parent
```

已知问题：runner hash 检查会先拒绝当前版本；`use dirs::` 假设没有源码依据（原实现使用全限定 `dirs::...`）；末行以字面 `\\n` 检查也不可靠。它不是 T001 成功版，更不是产品修复。

**建议接手动作**：先 `git status --short` 与 `git diff -- specs/047-pi-config-owner/scripts/checks.py` 核对仍恰好是以上五行，没有其他会话改动；保留本节证据后，只撤销这五行，使 runner 回到 T001 提交版并核对上述摘要。若出现其他差异，停止，不整文件覆盖。不要通过改 manifest hash 把错误 patch 伪装成冻结基线；确需新 runner 时另存版本与理由、保留旧证据。

### 4.3 T002 的实际产品工作与完成门槛

入口为该分支已有 `plan.md`、`contracts/config-owner.md`、`tasks.md` 和 `evidence/manifest.json`，不新建 048 来重复描述：

1. 只改 `crates/screenpipe-core/src/agents/pi.rs`，新增 `crates/screenpipe-core/src/agents/pi/config.rs`；不改为 `pi/mod.rs`。manifest 已保存五组完整生产原文和预期父/子内容。
2. 配置根、seed/auth/settings/provider compat、`PI_SETTINGS_LOCK`、对应常量/helper 和 19 项配置测试一起归私有子 Module。其他执行器、技能/扩展、安装发现、spawn/reap/kill、重试及 ignored 父子执行器 E2E 留父。
3. 保持 8 个 public free functions 的旧路径显式 re-export；`impl PiExecutor` 可直接在子 Module 定义 `ensure_pi_config`，旧 associated method 路径不变，不加委托 wrapper。只允许 plan 中那一处 rustdoc 链接目标限定例外，其他原文、cfg、ignore、错误与顺序不改。
4. 在原 worktree 执行：

   ```sh
   python3 -I specs/047-pi-config-owner/scripts/checks.py after
   python3 -I specs/047-pi-config-owner/scripts/checks.py verify
   ```

   此时 `after.log`、`verify.log` 尚不存在；若接手时已经存在，先看内容，使用 runner 支持的新日志名，不覆盖。必须仍为相同 66 个逻辑测试（19 个映射新路径、47 个留父路径）和独立 example compile，不以过滤后 0 tests 或另选测试替代。
5. 主线程检查 8+1 旧 Interface，以及 App/Pipe/ACP/engine/example 的 connected callers；调用方、依赖、资产、指针、历史证据保持。App 自有配置/auth/会话 owner 不迁，不把 App/core 语义强行统一。
6. 写逐 FR/SC 的实际 acceptance，保留 warning 和 not-run，`git diff --check` 通过；T002 完成后立即独立 commit。随后才单独登记局部实施/验收/集成事实并 no-ff 合入 `Master-2`。C122 整体状态不自动提升。

**冻结集合特别提醒**：T001 manifest 固定了 **19 个注册 worktree 的指针/不存在状态**，runner 要求集合全等。现在新建/删除 worktree，即使没有写 `.specify/feature.json`，也会让核验失败。先完成现有 047 的 after/verify 再建立后续登记 worktree；不悄悄改历史 manifest。它还检查相对固定基线的 `docs/` 差异，因此不要把本交接或后续登记合入 047 来“更新基线”，也不要随意 rebase。

本交接为此复用已干净、tree 与基线相同的 C122 worktree，在其中从最新 Master-2 建 `feature/refactor-handoff`，**没有新增/删除 worktree**。原 `feature/refactor-pi-runtime-review` 分支仍保留 `23d68e9e...`；该目录当前分支不再是原 C122 分支，不能只凭目录名判断。受保护 C122 证据字节未改变。

C122-B1..B5（models/auth 并发、seed marker、streaming 资源、retry PID、App/core 语义分叉）只登记了源码线索，047 不修；unused-import warning、043 和全局构建配置也不在本片。

## 5. 043 与完整候选：明确阻塞，不假装完成

### 043 / C125

准确位置：`.claude/worktrees/feature+atomic-text-writer/specs/043-atomic-text-writer/acceptance.md`，可脱离 worktree 用 Git 读取：

```sh
git show 857b55397cfd755da30bb3e164c79350a02db99f:specs/043-atomic-text-writer/acceptance.md
```

已实现检查点真实包含新 writer 和 caller 迁移；局部结果为 core 合同 11/11、memory 32/32、engine 4/4 + 14/14、connect 2/2。首次 engine ORT 链接失败和后续指向既有缓存的成功分开保存，不抹掉失败。三个 App 文件的整文件 rustfmt 基线也失败，不能称全文件全绿。

必需原生通知故障测试曾通过官方入口运行：

```sh
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound) (allow network-outbound (remote ip "localhost:4226"))' bun run test:tauri --offline --locked notifications::store::tests::notification_history_write_is_atomic_and_reports_failure
```

cwd 是该分支的 `apps/screenpipe-app-tauri`。结果 **blocked / exit 1**，尚未进入原生 Cargo：

```text
[native-build-queue] machine-wide sccache did not start with all worktree bases; refusing local compilation
```

后续只读统计为 `Base directories (none)`。队列 idle 不证明 sccache 健康。接手时先读 [macOS 构建规范](../macos-dev-builds.md) 和旧日志；没有官方前置恢复与适当授权，不重试、不改全局缓存/权限、不启停 daemon，不裸跑 App Cargo、不 fallback。恢复后才用封装重验原生 caller 与必需测试，再决定 T002 完成和集成。Windows/Linux、网络盘、真实 ENOSPC/EIO/掉电仍 not-run；writer 不提供锁、CAS 或多文件事务。

### C119 与 C122

- C119：完整 [职责报告](evidence/c119-acp-runtime-review.md) 已给出 owner/保留理由与 C119-B1..6，57 项调查合成不等于完整验收；045/046 不重做。完整 terminal、权限/session、进程退出、真实平台与资源故障链未验收，不以再拆文件代替合同检查。
- C122：先落地 047；之后按 [职责报告](evidence/c122-pi-runtime-review.md) 的保持项与验收缺口决定是否可关闭结构目标。B1..B5 不借结构整理擅自裁决。真实 Pi/Bun/Provider、安装登录、平台、负载、完整隐私链均不能由 66 项推定通过。

## 6. 更早 SDD：不是“全没写代码”，但也不能全标交付

本节覆盖 001–038 的全部 43 个目录。表中“代码证据”表示已核到主线关联提交/合并，不声称本次完整重审了实现或所有验收。`Draft`、任务全勾或缺少 `tasks.md` 都不能单独决定产品状态；028–030 有 tasks，031–037 缺 tasks，但均应查代码和 acceptance，而不是按 `0/0` 判断没实施。

### 6.1 纯规划、记录漂移与明确开放项

| 完整规格名 | 核实状态 / 原证据 | 接手动作与停止条件 |
|---|---|---|
| [001-local-ai-provider-defaults](../../specs/001-local-ai-provider-defaults/acceptance.md) | 有代码合并 `fc270fd7bef2f191932389f651afc21d8bce5d59`；tasks 仍只勾 T001–003，35 项未勾，acceptance 末尾仍是 2026-11-19 的 launcher 时点。不是“零实现”，也无完整产品验收 | **先对账再补差**：把当前 Provider/Agent 改造与 T004–T038 逐项对应，已替代的标来源，不重新套旧 aiPresets 方案覆盖现代码；未解决的产品缺口继续原规格。T033–035 App/重启/capture 门槛未由本轮证明；不能因旧任务未勾而重写已合入实现。 |
| [002-macos-sharing-control-ax](../../specs/002-macos-sharing-control-ax/acceptance.md) | 明确仅规划，23 项未实施；旧 worktree 同步曾被审批分类器拒绝，当前注册列表已无该旧路径 | 先复核最新采集代码和旧范围是否仍适用；不能沿用旧 worktree 路径或绕过曾被拒绝的操作。其原规格声明“未授权实施”，交接不是 AX 行为改动、原生故障注入或采集授权。 |
| [006-development-feedback-loop](../../specs/006-development-feedback-loop/acceptance.md) | 工具已实施合入，原交付 `8b2e4985a821b1a059a70dea6897c9c8a8dae170`；T009 未勾，历史原因是共享 001 fixture 缺失 | 当前 001 fixture 文件已存在，不能机械沿用“缺失”结论；先核正式源提交/blob及 sourceCaseId 对应，复用现有 mock 工具，补受影响验收。mock 成功不替代 001 产品验收。 |
| [007-telemetry-gates-retirement](../../specs/007-telemetry-gates-retirement/acceptance.md) | 大量真实代码已合入；T063 未勾，完整全新首启录制/权限/时间线/所选 Provider 旅程仍缺证据 | 继续该任务的隔离验收而不是重做退役。缺设备/TCC/授权保持 blocked；不碰生产 recorder、不用 healthy 或缓存画面顶替持久新记录。 |
| [008-uiux-design-system-refresh](../../specs/008-uiux-design-system-refresh/acceptance.md) | UI 代码收敛已合入 `29c0ac37f1f28f3d56125716b7d446f45fbaba62`；T030 原生焦点仍开放 | 与 021 合并看证据。没有隔离且获准的激活测试方式，不重复跑同样 Accessory 配置，不改前台守卫。 |
| [010-proactive-work-review](../../specs/010-proactive-work-review/spec.md) | 只有规划，37 项全未实施，**没有 acceptance.md**；spec 明确未授权实施 | 不能算已交付，也不能凭“逐一落地”跳过此历史授权边界。先判断产品目标是否仍需、与后续 Pipe/Workflow 的关系，再获对应实施授权，不另复制同义规格。 |
| [021-uiux-independent-windows](../../specs/021-uiux-independent-windows/acceptance.md) | 隔离/观察支持已落地；T001 未勾，acceptance 还指出 T003 运行行为并未全部验证 | E2E App 固定 Accessory 非系统前台，helper 在输入前正确阻断；真实子 WebView attach、正反 Tab、AX 名称与亮暗焦点环仍未证实。不得放宽安全输入目标检查来凑绿。 |
| [023-acceptance-findings-repair](../../specs/023-acceptance-findings-repair/acceptance.md) | 代码关联提交 `47bfafa5560f24b11f7a07d53972fb0402ded1b7` 已在主线；T005 仍未勾；真实锁屏/解锁与退出截图 not-run，原生 health 有历史长度断言失败 | 对照实际 Git 收尾提交与任务，补缺失记录；不可把显式 skip 后通过写成完整 health 全绿。不清理 F-101 生产数据，不依据旧 F-105 方向推翻后续退役决定。 |
| [023-agent-role-identity](../../specs/023-agent-role-identity/acceptance.md) | 实现已随 `97f34fa360ce7f3c82198954c120ecbbdc65604b` 合入；T025 **虽勾选但验收仍 blocked**，T026 只是有 PR 时的交付事项 | 缺真实原生文件选择器导入→重启→删除源文件的完整证据；现有原生/前端单测不能替代该旅程。不加测试后门、不碰真实头像目录；先核隔离方案及授权。 |
| [024-agent-terminology](../../specs/024-agent-terminology/acceptance.md) | 已同上合入；`fa8b42f2eb1cfda855633610c6eddea0c6ce5cee` 又补真实升级 E2E；T017 未勾仅“若准备 PR” | 不重复命名迁移；保留尚未覆盖平台边界。tasks 中 T018 编号有两条声明，不能把简单 checkbox 数当完成率。本轮不开 PR、不 push。 |
| [025-agent-execution-visibility](../../specs/025-agent-execution-visibility/acceptance.md) | 代码及原生标题/会话切换/Stop 修复已合入，后续证据同 `fa8b42f2e`；T017 仍只是 PR 条件项 | 不把未开 PR 当未实现；已有证据按实际构建版本解释，不宣称本次重跑或所有平台通过。 |
| [038-agent-automation-create](../../specs/038-agent-automation-create/acceptance.md) | 31 项全勾，切片③ merge `3a7162c610bc9f31fa816c3432a9d34008df5512` 已在主线；但 acceptance 明确真实 Agent 写回/启用链路 blocked/not-run | 先核当前测试 App/引擎是否支持 create；旧安装版本的 405 不是当前代码结论。另行在授权的隔离环境完成 raw_content 写回、保持 disabled、用户确认启用等旅程，不在真实任务直接试。 |

### 6.2 其余早期切片：代码/工具已在主线，不重做规格

下表列出未在上表单列的全部目录。共同代码提交只是关联证据，不代表每项完整运行验收相同；后续以各自 acceptance 的具体合同核剩余项。

| 规格 | 已核关联代码或交付证据 | 接手边界 |
|---|---|---|
| [003-macos-install-single-launch](../../specs/003-macos-install-single-launch/acceptance.md) | `0097a7eeddafcf8e743f04064ea134fcb85843ca`，含 `process_exit.rs` 改动；任务全勾 | 不以本交接授权重新安装；读原生剩余风险。 |
| [005-performance-diagnostics](../../specs/005-performance-diagnostics/acceptance.md) | `8d302fa1c89c6c645552e9a2487deb6a18eefdb7` 等观测/诊断工具代码 | 属工具观测交付，不等于资源或性能问题全部解决。 |
| [009-uiux-design-system-foundation](../../specs/009-uiux-design-system-foundation/acceptance.md) | UI 收敛 `29c0ac37f` | 单片验收已记录；不外推 008/021 的焦点闸门。 |
| [009-zh-i18n-completion](../../specs/009-zh-i18n-completion/acceptance.md) | `e5c16fe21d2be33a882cc78682fee4f2a9b471fe` 等代码与翻译 | cached 模式证据不等于所有运行模式无请求。 |
| [010-uiux-shell-navigation](../../specs/010-uiux-shell-navigation/acceptance.md) | UI 收敛 `29c0ac37f` | 与 010-proactive 无关，不串用任务。 |
| [011-uiux-chat-ask](../../specs/011-uiux-chat-ask/acceptance.md) | UI 收敛 `29c0ac37f` | 不把浏览器 mock 当真实模型链。 |
| [012-uiux-activity-rewind](../../specs/012-uiux-activity-rewind/acceptance.md) | UI 收敛 `29c0ac37f` | 不把 UI 验收当真实采集/持久性验收。 |
| [013-uiux-meeting-workspace](../../specs/013-uiux-meeting-workspace/acceptance.md) | UI 收敛 `29c0ac37f` | 保留原 mock/原生边界。 |
| [014-uiux-pipes-workspace](../../specs/014-uiux-pipes-workspace/acceptance.md) | UI 收敛 `29c0ac37f` | 保留原 not-run，不重复搬 UI。 |
| [015-uiux-connections-workspace](../../specs/015-uiux-connections-workspace/acceptance.md) | UI 收敛 `29c0ac37f` | 不以 UI 通过推导真实 OAuth/provider 验收。 |
| [016-uiux-context-panels-acceptance](../../specs/016-uiux-context-panels-acceptance/acceptance.md) | UI 收敛 `29c0ac37f`；本身含验收职责 | 不计成额外独立产品功能。 |
| [017-uiux-interaction-state-feedback](../../specs/017-uiux-interaction-state-feedback/acceptance.md) | UI 收敛 `29c0ac37f` | 已有状态回归，当前行为变动才重跑相关项。 |
| [018-uiux-content-hierarchy](../../specs/018-uiux-content-hierarchy/acceptance.md) | UI 收敛 `29c0ac37f` | 同上，以原 acceptance 为限。 |
| [019-uiux-icons-and-brand-assets](../../specs/019-uiux-icons-and-brand-assets/acceptance.md) | UI 收敛 `29c0ac37f` | 不新做品牌资产。 |
| [020-uiux-workflows-consumer-boundary](../../specs/020-uiux-workflows-consumer-boundary/acceptance.md) | UI 收敛 `29c0ac37f`，原任务为消费者边界核验 | 不能仅凭规格存在计作新产品代码片。 |
| [022-browser-development-loop-hardening](../../specs/022-browser-development-loop-hardening/acceptance.md) | 主线有关联代码 `97fe8dd69ed6ce53fdd55670dbf0ebd44d7ccb26` 及工具交付 | 不把开发反馈工具当生产原生验收。 |
| [023-uiux-motion-feedback](../../specs/023-uiux-motion-feedback/acceptance.md) | `cd0dfb1b980df149c3618769d6d91e45292cdf92` 等 UI 代码 | tasks 全勾不消除原验收限制。 |
| [024-uiux-motion-adoption](../../specs/024-uiux-motion-adoption/acceptance.md) | 同 `cd0dfb1b9` | 保留 reduced-motion 合同，不与 Agent 术语规格混用。 |
| [025-cold-start-and-scene-stability](../../specs/025-cold-start-and-scene-stability/acceptance.md) | `d67c1953789e7481fe8e73cc5c782c632bada4af` 等原生代码 | 不外推所有冷启动/窗口平台验收。 |

### 6.3 026–037：主线有实际退役代码，运行验收另算

以下合并均已机械核对为 `Master-2@5c1f06e25` 的祖先。除 034 主要是改造清单外，表列合并有实际产品/工具路径变化；不因 spec 仍 Draft 或 031–037 无 tasks 就说没有实施。现行方向和历史冲突优先读 [REMAINING-WORK §0/§0.1](../fork-audit/REMAINING-WORK.md)。

| 规格与原验收 | 已核主线合并 | 未完成边界（原记录，未重跑） |
|---|---|---|
| [026-workflow-auto-recognition-removal](../../specs/026-workflow-auto-recognition-removal/acceptance.md) | `5c804085fd9acee0bfae52cab2fe5faf9cef0dae` | 出网观测 blocked。 |
| [027-official-ai-channel-removal](../../specs/027-official-ai-channel-removal/acceptance.md) | `b2bf07ff50d5387d42d98fda192d34793d7bf778` | 出网观测 blocked；后续 BYOK 修复不可被旧实现覆盖。 |
| [028-cloud-transcription-removal](../../specs/028-cloud-transcription-removal/acceptance.md) | `c9c8cbdcfafcecd47fd2b4d50a74584cd36de671` | 出网观测 blocked。 |
| [029-trajectory-contribution-removal](../../specs/029-trajectory-contribution-removal/acceptance.md) | `2644e627be31fc29ef78529d301f55297fe0d5cf` | 运行观测 blocked。 |
| [030-gateway-tts-removal](../../specs/030-gateway-tts-removal/acceptance.md) | `99d49f98e80c84ed74076ea489d0b7fca0b59449` + `faa23b3c233871b15dbadcc152e9cf483dfe68f0` | 运行抓包 not-run。 |
| [031-remote-pii-redaction-removal](../../specs/031-remote-pii-redaction-removal/acceptance.md) | `27ca93c21a34287ceb90395fd984eb14161f2c2d` | 运行抓包 not-run；本地隐私保护保留。 |
| [032-team-sharing-removal](../../specs/032-team-sharing-removal/acceptance.md) | `3142a50717caade214992f25eaed3c4a0c6fcb58` | UI 遍历 not-run。 |
| [033-pipe-sop-cloud-share-removal](../../specs/033-pipe-sop-cloud-share-removal/acceptance.md) | `3f9dbd36935252a0a289d858f60b015676038288` | 运行抓包 not-run。 |
| [034-oauth-direct-connection](../../specs/034-oauth-direct-connection/acceptance.md) | `fe30ea80ac5d7276064205e38f176090fa682862` | 主要交付清单，不是 17 家 OAuth 全直连；实机授权回归 blocked。 |
| [035-update-source-plan](../../specs/035-update-source-plan/acceptance.md) | `9ebd132359d01bcc791e62e886608ddcd62a8151` | 自动检查已停；24h 长跑 not-run，自建更新方案待评审，不授权发布。 |
| [036-memory-sync-default-tightening](../../specs/036-memory-sync-default-tightening/acceptance.md) | `768da9c6465b269576b0d220fa6c6b2845f15952` | 默认已收紧，30min 静置 not-run；保留用户批准目的地的同步能力。 |
| [037-server-packages-removal](../../specs/037-server-packages-removal/acceptance.md) | `14acd477b1dcfcfea054d5af3ffd03c9e38967a3` | 五包删除；原 e2e gateway 车道随包删除，不等于所有客户端路径运行验收。 |

未被这些切片承接的 U06 自有源、U07 skills registry、U08 runtime 下载/预热、CLI 官方登录/安装出口和两个 deferred 测试，继续在 fork-audit 原账中处理。它们是行为/供给或产品决策工作，不在 047 或本次交接中顺手改。

## 7. 206 pending 与 27 keep：逐项入口，不再漏掉大头

完整路径、状态、`next` 和证据已在 queue；下表是交接时点的穷尽编号索引，不复制另一套状态文件。区间均包含端点，R 编号与 C 编号独立。

| 群 | pending 数 | 全部 pending 编号 | 继续前必须核对 |
|---|---:|---|---|
| G01 共享 UI/MCP/SDK | 4 | R20；C217–C219 | recorder SDK 的生产 caller；workflow-editor 与样式真实 owner，不为行数拆 UI。 |
| G02 core/redact/semantic | 9 | C118、C123、C195–C201 | 权限扩展、worktree、redact adapters/worker 与已 reviewed owner 的关系；不启动模型/真实扩展。 |
| G03 DB/存储 | 16 | C133–C148 | writer/事务/恢复/隐私释放，SQLite 单 writer；不用真实数据库验证猜测。 |
| G04 a11y/audio/capture/screen | 31 | R05、R12；C088–C090、C092–C093、C095–C111、C202–C208 | 生命周期和 OS/设备适配；先读 `docs/TESTING.md`，平台验收缺口不伪装 keep。 |
| G05 engine/connect | 49 | R03、R10、R11；C114–C116、C149–C191 | route/权限/凭据/后台状态 owner；结构项不夹带官方出口退役。 |
| G06 App native | 43 | R02、R07、R13、R14；C049–C087 | 最新 Pi/Provider/迁移与窗口状态；Tauri 只走官方封装，前置不可用即 blocked。 |
| G07 App 前端 | 50 | R08、R09；C001–C048 | 当前 Agent/连接/时间线/Chat caller 和状态；不覆盖后续术语、迁移或录制修复。 |
| G08 Windows/脚本 | 4 | C192–C194、C220 | 目标平台证据；Windows native 先读对应 skill，非目标平台不宣称通过。 |

27 个 keep：C091、C094、C112、C113、C117、C120、C121、C124、C126、C127、C128、R01、C129、C130、C131、C132、R04、R18、R06、R19、C209、C211、C212、R17、C213、C215、C216。其理由和代价已在 queue 与 README 引用的调查中，复用，不另造拆分任务；局部合成证据不能把它们自动标 acceptance passed。

用下面的只读命令从当前账本得到每项精确路径，不依赖本文的历史行号：

```sh
python3 -I - <<'PY'
import json
from pathlib import Path
q = json.loads(Path('docs/refactoring/queue.json').read_text())
for c in q['candidates']:
    if c['investigation']['status'] == 'pending':
        print(c['id'], c['group'], c['path'], c['next'], sep='\t')
PY
```

对每项，只有存在实际产品改动/合理 keep 证据、对应验收和实际集成，才提升相应状态；调查 reviewed 与代码 implemented 分开。不要用“206 个文件都要拆到 600 行”代替职责判断。Module、Interface、Depth、Locality 与 deletion test 仍按现有设计约定。

## 8. 权限、工作区与证据保护

- 本次只依据本地项目文件和 Git，不查询 Screenpipe 活动、真实录制或凭据，不请求外部模型/服务。交接不授权发送文件、开 PR、push、发布、安装、删除 worktree 或分派外部人员。
- **避免运行可能启动真实 login shell 的 install_status 现有测试，除非先证明隔离；不运行真实登录/安装/HTTP/MCP/模型/录制/凭据/OS 授权或 App native。** 对现有合成测试中的 fake/loopback 不得偷换成真实服务。
- 047 保持稳定 1.98、既有缓存、临时 HOME/数据根、显式 env、Seatbelt 禁网和用户目录/Keychains 保护；不下载、不放宽沙箱、不改全局构建/权限/043。App/engine caller 字节及旧导出固定。
- 已授权录制不能被后台索引/归档/脱敏/同步阻塞；暂停/过滤、PII 释放、OS 同意和完整性合同不变，SQLite 单 writer。真实平台、负载、故障、权限链缺口如实保留，不以本机合成通过外推。
- 新 feature 从届时最新 `Master-2` 的独立 worktree 开始；047 是继续已有固定基线任务，不因此重建或 rebase。每 Task 单独本地 commit；有界验收后按既有授权 `--no-ff` 集成，核实际分支、HEAD、双父、变更文件和 tree；保留源分支。禁止 reset、改写别人提交、裸 stash 或覆盖未知 WIP。
- `feature/refactor-control` 已过时且有三个未跟踪证据文件；它不是当前交接目的地，不导入、不删除。046 登记 worktree 实际嵌套在 `.claude/worktrees/feature+acp-catalog-host/.claude/worktrees/feature+refactor-046-registration`，不要误写同级路径。
- 043/047 资料未在 Master-2 的 `specs/` 下出现；上文源 worktree 链接供本机访问，也可用 `git show <完整HEAD>:specs/<完整名>/<文件>` 读取提交版。047 dirty patch 只能由当前 worktree/本文读取，不在其 HEAD 中。没有这些 Git 对象或 worktree 时明确报告缺失，不猜测文件丢失。
- 所有失败、blocked、not-run 和旧验收版本继续保留；不重跑或重写历史 runner/log 来伪造当前结果。历史 spec status、task checkbox 与 acceptance 冲突时，逐项对账，不能任选一个宣称完成。

## 9. 交接文档自己的完成标准

这份交接只关闭“把现状与未落地事项交给下一 Agent”这一任务，不关闭 039 或任何产品验收。

本次交付仅 `docs/refactoring/HANDOFF.md` 与 README 索引/恢复入口：不改 queue、产品、规格、manifest 或历史证据，不处置 047 dirty runner。文档检查核对 43 个早期目录均有入口、206 个 pending 编号与 queue 一致、关键提交与主线 ancestry、043/047 非祖先、链接存在和 diff 范围；不运行产品命令。实际 docs 提交/合并 SHA 以 Git 查取，不在提交中猜自己的 SHA。

后续整轮完成需同时满足：240 项都有当前可追溯结论；应实施切片已改产品并逐项验收；集成与 source HEAD/tree 有实际证据；所有必需 blocked 不再被算作通过。未解除这些条件前，明确报告“整轮未完成”，不以文档或提交数量替代。
