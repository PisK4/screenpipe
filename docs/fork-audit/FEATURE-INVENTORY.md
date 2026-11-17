<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 产品功能全量清单与开放版裁剪基线

<!-- doc-covers: crates, apps/screenpipe-app-tauri, packages -->
<!-- doc-verified: c16ac155aab23368bd218529fcf95233da8321f6 -->

> 2026-11-16 核验，基线为上游 `main` `c16ac155a`（v2.7.151）。目的有两层：先完整记录当前产品各个功能面的职责、入口、数据和依赖，再为“无账号、无订阅、功能全开放”的新版本，以及后续 Agent Infra 精简提供可对照的事实基线。方法是 5 个并行静态代码盘点：对外接口面、采集处理流水线、存储数据底座、桌面应用用户功能、AI 能力与云服务。本文没有运行应用，行号固定于核验基线。
>
> 与个人分支的关系见 [个人分支增量盘点](README.md)：那份报告回答“个人分支改了什么（F01–F12）”，本文回答“上游产品本身有什么”。上游增量与接口风险见 [infra 化评估](INFRA-化评估.md)，逐项去留见 [精简决策矩阵](DECISION-MATRIX.md)。
>
> 本文中的“开放版”是目标版本的产品策略，不代表本文件已修改运行时。后续实现需要把账号/订阅/额度/企业授权等商业门禁与 OS 采集权限、用户暂停、隐私处理、数据完整性和本地 API 安全分开处理。

## 0. 一页总览

### 0.1 功能面鸟瞰

A–F 是盘点分类，不是严格的运行依赖层级，也不表示整层保留或整层删除。配置、权限、隐私、启动/退出、资源预算和可观测性贯穿这些分类。HTTP/MCP/CLI 是数据与控制通道，SDK 主要是采集集成，skills 是给外部 Agent 的使用说明，四者不能当成能力等价的查询协议。

```
┌─────────────────────────────────────────────────────────────────┐
│ F. 云 / 商业 / 企业   Cloudflare AI 网关 · Clerk 账号 · 订阅计费   │
│                      云同步 · 团队 · 企业版 · Workflows 云侧       │
├─────────────────────────────────────────────────────────────────┤
│ E. 桌面应用（用户产品）  Timeline · Search · Chat · Meetings ·    │
│                      Activity · Brain · Automations · Tray ·     │
│                      通知 · Onboarding · 设置(17节) · Workflows   │
├─────────────────────────────────────────────────────────────────┤
│ D. AI / Agent 能力    Pi 运行时 · ACP(Harness 接入) · pipes(21)  │
│                      skills(基线5/starter20/资产26，重叠) ·       │
│                      agent 探测自动接入(15种目标)                 │
├─────────────────────────────────────────────────────────────────┤
│ C. 对外接口面          HTTP API(~264) · MCP(34工具) · CLI(29) ·  │
│                      SDK(TS/Swift/Tauri) · 浏览器扩展 · deep link │
├─────────────────────────────────────────────────────────────────┤
│ B. 存储与数据底座      SQLite 单写者/恢复/隔离 · FTS5 · 25+表 ·   │
│                      Hybrid Parquet · Vault 加密 · secrets ·     │
│                      保留/驱逐 · sync/gateway/telemetry-wire      │
├─────────────────────────────────────────────────────────────────┤
│ A. 采集与处理流水线    屏幕截图(事件驱动) · a11y树 · OCR ·        │
│                      UI输入事件 · 音频+STT · 会议检测 ·            │
│                      PII脱敏 · 语义投影 · HD录制                  │
└─────────────────────────────────────────────────────────────────┘
```

### 0.2 规模统计

| 面 | 规模 |
|---|---|
| Rust crates | 27 个（`crates/*/Cargo.toml`，已核对） |
| Engine HTTP API（:3030） | 原清单估计约 264 个 endpoint，未逐项复算；已抽查主 `oasgen` 注册有 129 个 method+path（GET 53、POST 69、DELETE 4、PUT 3），不代表完整公共契约 |
| 桌面控制服务器（:11435） | 11 个 endpoint |
| MCP stdio 工具 | 34 个（+4 企业 gate 后出现）+ 3 resources；HTTP 传输 3 工具 |
| CLI 顶层命令 | 29 个（展开 70+ 子命令） |
| Tauri 命令 | ~300 个（`lib/utils/tauri.ts` 为权威绑定） |
| 连接器 | `screenpipe-connect` 67 个模块，用户可见 30+ 目标 |
| pipes | 内置 21 个 + Pipe Store 远程注册表 |
| 技能 | Pi 基线 5、starter 20、`assets/skills/` 26；集合存在重叠，不相加 |
| 前端/packages | app、workflows-web、workflows-ui、ai-gateway、ai-gateway-tail、screenpipe-mcp、cli、sdk、browser-extension、e2e |

### 0.3 关键结论

1. **上下文采集和对外查询已有可复用实现**：HTTP、CLI、MCP 提供数据与控制入口，SDK 提供采集集成，skills 提供使用说明（§3）；公共 schema、状态语义和不同传输间的一致性仍需稳定。`docs/VISION.md` 的上下文基础设施/Open API 方向支持这一用途，不能据此推导所有现有接口均属于 Infra 内核。
2. **当前内核被包在完整的桌面和云产品中**：桌面 app 16 个功能域、Pi/Chat/pipes、云 AI 网关、订阅计费和企业面同时存在。功能数量不等于依赖层级；同一个 HTTP server 同时承载查询、设备控制、pipes、连接器和云代理，后续必须按职责拆分。
3. **数据面有明确的不可破坏底线**：单写者协调、损坏隔离、页级恢复、写合并队列，以及捕获准入和数据库写入不因后台处理积压而丢数据（§2.2）。Vault、Hybrid Parquet、gateway 和同步属于可选部署或存储形态，不能与底线混为一谈。
4. **底层具备本地运行路径，但当前桌面产品仍有商业门禁**：CLI recorder/service、SDK、local/BYOK provider 和本地 API 可以不依赖 Screenpipe 云账号；上游桌面录制资格、24 小时历史窗口、额度和 provider 仍有现行门禁。开放版 vNext 将移除这些产品侧商业门禁，同时保留 OS 授权、隐私、完整性和外部 provider 凭据边界。
5. **捕获触发器由调用方拥有**：`screenpipe-capture` 头注释明确捕获触发器属调用方；SDK（NAPI addon）可复用同一 `paired_capture` 管线而不引入引擎依赖。这是现成的采集库入口，但 SDK 的音频字段仍有预留能力，不能直接视为完整录制引擎。

---

## 1. 数据面：采集什么、怎么处理（A 层）

> 默认值来源：`crates/screenpipe-config/src/recording.rs` 的 `RecordingSettings`、`crates/screenpipe-config/src/defaults.rs`、`crates/screenpipe-engine/src/event_driven_capture.rs`、`crates/screenpipe-engine/src/ui_recorder.rs`、`crates/screenpipe-engine/src/power/profile.rs`。
>
> 结构事实：`crates/screenpipe-vision/` 已不存在，OCR 引擎并入 `screenpipe-screen`。数据目录 `~/.screenpipe/`（`SCREENPIPE_DATA_DIR` 可覆盖）。

### 1.1 六类采集数据

| # | 数据类型 | 采集方式 | 处理链 | 落库/落盘 | 代码 |
|---|---|---|---|---|---|
| 1 | **屏幕截图 JPEG** | 主路径先运行持续的整屏捕获流；macOS 使用 ScreenCaptureKit（回退 CoreGraphics），Windows 使用 WGC+xcap，Linux 使用 xcap+Wayland portal。事件触发从预生成帧缓存中选择需要落盘的帧；2fps 是可配置的后台截图获取默认值，不是上限，idle 间隔可能自动抬高。 | 先整屏捕获，再在隐私合成器中按当前 scene 脱敏，之后才进入预览、OCR、帧比较、裁剪、JPEG 编码和落盘；后台把满足条件的 JPEG 压成 MP4(10-30x)。场景变化不应停止或重建原生捕获流。 | `data/YYYY-MM-DD/{ts}_m{id}.jpg`；`frames` 表 | `screenpipe-screen/src/{monitor.rs,snapshot_writer.rs,screenshot_privacy/*,…}`、`screenpipe-capture/src/paired_capture.rs`、`engine/src/{event_driven_capture.rs,snapshot_compaction.rs}` |
| 2 | **a11y 树文本（主文本源）** | TreeWalkerWorker 遍历焦点窗口 AX 树：macOS AX API / Windows UIA / Linux AT-SPI2。默认 walk 3s、max_depth 35、max_nodes 5000 | 树遍历→逐行几何→可选语义解析→可选内联 PII 脱敏→随帧写入 | `frames.accessibility_text/tree_json`、`elements`(source='accessibility') | `screenpipe-a11y/src/tree/*`、`screenpipe-capture/src/tree_walker_worker.rs` |
| 3 | **OCR 文本（兜底）** | "像素有字但树没有"时兜底。macOS=Apple Vision、Windows=Windows.Media.Ocr、Linux=Tesseract；另有 Custom(外部 HTTP OCR) | 文本区域检测→像素签名比对（变了才跑）→OCR（全局并发=1） | `frames.full_text/text_json`、`elements`(source='ocr') + FTS | `screenpipe-screen/src/{apple.rs,microsoft.rs,tesseract.rs,custom_ocr.rs}` |
| 4 | **UI 输入事件** | UiRecorder：macOS CGEventTap / Windows SetWindowsHookEx+UIA / Linux evdev。Click/Scroll/Key/Text(300ms聚合)/AppSwitch/WindowFocus/Clipboard | 批量写库(100条/1s)→frame_linker 关联到帧→隐私过滤(密码字段/密码管理器应用/Secure Input) | `ui_events` 表 | `screenpipe-a11y/src/platform/*`、`engine/src/{ui_recorder.rs,frame_linker.rs}` |
| 5 | **音频 + STT + 说话人** | 麦克风(cpal)+系统声音(macOS SCK/Process Tap、Windows WASAPI loopback、Linux Pulse)。30s AAC 块；VAD(Silero 默认)；AEC 默认关 | VAD→转录(whisper 系/parakeet/parakeet-mlx/deepgram/openai 兼容)→说话人分离(diarization)→聚类落库→日历辅助命名 | `data/audio/*.mp4`；`audio_chunks`、`audio_transcriptions`、`speakers`、`speaker_embeddings`、`diarization_*` | `screenpipe-audio/src/{audio_manager/*,transcription/*,vad/*}` |
| 6 | **会议** | 会议检测 5s 循环：音频进程枚举(macOS/Win)或 AX 扫描(Linux)+日历匹配；piggyback 对会议应用自身开 per-process tap | 检测→影响音频/HD 管线→meeting_start/end；实时流式转录(meeting_streaming)+LLM 摘要 finalizer | `meetings`、`meeting_transcript_segments` | `screenpipe-audio/src/{meeting_detector.rs,meeting_streaming/}`、`engine/src/meeting_watcher/` |

附加：**HD 会话式录制**（独立高帧率 SCK 流→H.264 MP4，绑定 meeting 或定时器，"ask"默认）；**语义投影**（`screenpipe-semantic` 的本地确定性解析，将 a11y 树投影为 conversation/message/document/task/calendar_event/page，落 `semantic_*` 表；`RecordingSettings` 结构默认关闭，但 CLI 与桌面新配置默认开启，可显式关闭）；**活动台账**（engine 派生层，`activity_*` 表，不经 Pi）。

### 1.2 横切：PII 脱敏（`screenpipe-redact`）

| 机制 | 说明 |
|---|---|
| 内联脱敏 | 写库前对 a11y/OCR 文本执行。`RecordingSettings` 的 `usePiiRemoval` 默认随 enterprise 构建变化；桌面 `SettingsStore` 新配置显式设为 true，不能笼统写消费者默认关闭 |
| 异步文本脱敏 | 后台 worker（文本 5s/图像 10s 轮询），**破坏性覆写**源列。适配器：`regex`(确定性,永远先跑)、`onnx`(xlm-roberta)、`opf`(candle MoE)、`tinfoil`(机密计算 enclave)、`pipeline`(regex+AI 兜底) |
| 图像脱敏 | `rfdetr`(RF-DETR-Nano ONNX,12+1 PII 类,recall 95.7%)、`rfdetr_mlx`(Apple Silicon MLX,~8ms)、`tinfoil_image`；检出区域**涂纯黑**原子覆写源 JPG |
| 配置 | `piiBackend`(enterprise=tinfoil/消费者=local)、`piiRedactionLabels=["secret"]`、默认 9 列、`piiRedactionPseudonyms=false` |

### 1.3 引擎编排要点（默认状态）

| 组件 | 默认 |
|---|---|
| vision_manager、event_driven_capture、frame_linker、disk_pressure 事件发布 | 恒开；低磁盘是否停止录制由桌面端 `stopRecordingOnLowDisk` 用户设置决定，默认开启但可关闭 |
| PowerProfile 五档（Performance/Balanced/Saver/AudioPaused/FullPause，按电源/电量/热状态） | auto |
| focus_tracker（非焦点显示器降档） | off |
| 锁屏/睡眠暂停捕获 | `recordWhileLocked` 主要影响锁屏时的音频/录制策略；截图另由 sleep monitor 门控 |
| UiRecorder 引擎层 | opt-in（桌面端打开）；键盘文本/剪贴板内容落库**消费者构建默认关** |
| 语义投影 | `RecordingSettings` 结构默认 false；CLI `record` 与桌面端新配置默认 true，可显式关闭 |
| HD 自动录制 | "ask" |
| 保留策略 retention（Media 只删文件 / Lean 再删 elements/树JSON/ui_events / All） | 需用户开启 |

跨平台差异摘要：macOS 能力最全（SCK/Apple Vision/Process Tap/进程枚举会议检测/parakeet-mlx 需 ≥26）；Windows=WGC/UIA(有冻结风险选项)/WASAPI；Linux 链路最简（Tesseract/Pulse/无进程音频传感器）。Apple Silicon 专属：`screenpipe-rfdetr-mlx`（**未端到端启用**）、parakeet-mlx。

---

## 2. 数据面：怎么存（B 层）

### 2.1 数据实体（逻辑 schema，活动数据库路径由 storage descriptor 解析）

**核心捕获实体**

| 实体 | 存什么 | 写入方 |
|---|---|---|
| `frames`(+FTS) | 帧：snapshot_path、full_text(OCR+AX 合并)、text_json(逐词框)、accessibility_text/tree_json、app/window/url、capture_trigger、content_hash/simhash、redacted_at 闸门列 | 捕获管线、gateway ingest、云同步 |
| `elements`(+FTS) | 统一 OCR/AX 结构元素（role/text/树形/归一化 bbox/automation props） | 捕获管线 |
| `ui_events` | 输入事件（点击/按键/滚动/剪贴板/切窗）+ frame_id 关联 | ui_recorder |
| `video_chunks` / `audio_chunks` | mp4/wav 分段登记（cloud_blob_id 确认后才删本地） | 录制管线 |
| `audio_transcriptions`(+FTS) | 转写文本、speaker_id、diarization 元数据、跨设备去重 | 转写 worker |
| `speakers` / `speaker_embeddings` | 说话人档案与声纹向量（sqlite-vec vec0 FLOAT[512]） | 音频管线 |
| `diarization_runs` / `diarization_segments` / `speaker_identity_evidence` | 说话人分离运行/分段/证据 | diarization provider |
| `meetings` / `meeting_transcript_segments` | 会议窗口与转写段（"只允许一个 open 会议"不变量） | meeting_watcher |
| `memories`(+FTS) | 持久记忆（content/tags/importance/frame_id） | memories 路由/agent |
| `semantic_runs` / `semantic_items`(+FTS) / `semantic_actors` 等 | 语义投影实体与参与者 | semantic_worker；结构默认关闭，CLI/桌面新配置默认开启 |
| `activity_tasks` / `activity_intervals` / `activity_actions` / `activity_evidence` | 活动台账派生层（源删则级联删） | engine activity_ledger |
| `tags` / `vision_tags` / `audio_tags` | 标签 junction | tags 路由 |
| `feedback` | 对产物的 up/down 评价 | ai_feedback 路由 |
| `outputs`(+FTS) / `output_search_index` | pipe/chat/agent 产出文件登记 | 产物管线 |
| `pipe_executions` / `pipe_scheduler_state` / `pipe_event_runs` | pipe 运行历史/调度状态/事件触发 | pipe 运行器 |
| `starred_sessions` | 用户星标时间段（HD 重放请求） | starred 路由 |
| `display_layout` / `upload_source_identity` | 显示器拓扑 / 数据源标识 | 各自初始化 |

**存储格式/簿记**：Hybrid Parquet 描述符（`storage_metadata`/`frame_payloads`/`payload_files`/`upload_bindings`）、FTS 回填进度、恢复写金丝雀。已退役表（新库不建）：`ocr_text`(并入 frames)、`accessibility`、`ui_monitoring`、`ocr_text_embeddings`(无写入方) 等。

**其他存储**：`secrets.sqlite`(AES-256-GCM,密钥在 OS keychain)、媒体文件目录、Hybrid Parquet payload(ZSTD+SHA256)、team-memory 文件(markdown+YAML frontmatter)、`vault.meta`、`store.bin`/`config.toml`、同步 Cursor(原子 temp+rename)。

**查询类型**（`screenpipe-db/src/db/search.rs`）：统一入口 `search`→`search_with_tags`→`…ordered`→`…projection`(lightweight 跳过 text_json)。参数：query、content_type(all/ocr/audio/input/accessibility/memory)、时间、app/window/url/speaker/device/machine、tags、排序。另 `search_audio` 纯音频。

### 2.2 基础设施特性

| 特性 | 说明 | 默认 |
|---|---|---|
| **单写者协调**（`screenpipe-sqlite-coordinator`） | 每库一个信号量写道；`SqliteManagerLease` 一物理文件一代；故障路径墓碑化 | 恒开 |
| **损坏隔离** | `.quarantine.json` 标记 + "访问失败≠损坏"分类学 + integrity_check 验证 | 恒开 |
| **页级恢复**（`screenpipe-sqlite-recovery`） | 内嵌官方 recovery 扩展，恢复=验证过的新文件（fresh-generation swap） | 恒开 |
| **写合并队列** | 单序列化 writer：攒批≤500→单 BEGIN IMMEDIATE→COMMIT；连续致命错误升级重建 pool，杜绝静默丢写 | 恒开 |
| FTS5 全文检索 | frames/elements/memories/audio_transcriptions/semantic_items/outputs 等；传统表常用 external-content，hybrid 的 `frames_fts` 为 contentless-delete | 对应功能启用时使用 |
| 向量检索（sqlite-vec） | 仅声纹 vec0 FLOAT[512]；无文本/帧向量索引 | 恒开 |
| 可取消查询 | 调用方断开时中止慢查询 | 恒开 |
| 分档连接池/PRAGMA | 按设备档（RAM+核数）设 mmap/cache/池；每小时 ANALYZE 采样 | 恒开 |
| Hybrid 存储模式 | SQLite 拥有行可见性、不可变 Parquet 拥有 sealed bytes；offline sealing/compaction/backup/restore/parity | 按 descriptor 启用 |
| 保留/驱逐/瘦身 | 按天数删除、媒体驱逐(保留可搜索)、strip_heavy_text | 配置驱动 |
| **Vault 静态加密**（`screenpipe-vault`） | ChaCha20-Poly1305 流式加密、Argon2、锁定期间禁录制/读 | opt-in |
| **凭据加密**（`screenpipe-secrets`） | secrets.sqlite AES-256-GCM + OS keychain | opt-in |
| 通用同步原语（`screenpipe-sync`） | 插件化 BlobDestination（预签名 PUT/LocalFs）、TicketedPipeline、可选 body 加密(密钥包裹+轮换)、原子 cursor；**同步对象是"客户自有对象存储"，无内置调度器** | 库 |
| 企业遥测 wire（`screenpipe-telemetry-wire`） | JSONL schema、直传 manifest(batch=内容哈希)、write_only/readable 模式、设备 ID=机器 UUID SHA-256 截断(raw 不出机器) | 企业版 |
| 客户自托管网关（`screenpipe-gateway`） | 轮询 write-only 档案桶→一次性摄取进本地 db(两层幂等)→客户网络内 v1 REST + ed25519 签名 policy 离线认证 + 审计日志只留客户侧 | 独立二进制（企业部署选项） |
| 资源治理（`screenpipe-resource`） | 采样器+Governor CPU 预算车道（默认后台 30% 单核）+协作暂停 gate（**capture 与 DB 写永不等待**） | 恒开 |

**精简不可破坏的底线**：单写者协调、损坏隔离、页级恢复、写合并队列四件套；捕获准入和数据库写入不能因为资源治理、归档、压缩、索引或 PII 处理积压而拒绝或丢弃已授权采集；继续保存凭据时保持 OS keychain/SecretStore 保护，并维持已配置隐私和本地 API 安全语义。保留云归档时，删除本地媒体前必须确认远端副本；这不等于必须保留云模块。Hybrid Parquet、Vault、同步原语、企业 telemetry wire、gateway 和 retention 是可配置或部署形态，需逐项决定去留，不能笼统写成不可裁底线。

---

## 3. 接口面：对外暴露什么（C 层）

### 3.1 Engine 本地 HTTP API（:3030，`crates/screenpipe-engine/src/server.rs`）

鉴权：`api_auth` 开启时包括 localhost 在内的非豁免请求均需 token（Bearer/Cookie/`?token=` 三通道）。key 由 `auth_key.rs` 统一解析，来源包括 `SCREENPIPE_API_KEY`、设置、SecretStore、legacy/recovery 文件或生成值，不能简化成只读 `auth.json`。豁免路径包含 `/health`、特定设备状态、OAuth 回调、`/notify`、`/pipes/store*` 等。pipe token（`sp_pipe_*`）另走权限规则。CORS 限制 localhost origin；它和 API token 是不同边界。OpenAPI：`GET /openapi.yaml|json`。

这里记录当前实现。新版取消登录、订阅、额度和功能授权门禁；本地服务的认证和 LAN 访问策略与商业解锁分别决定，不把“全部功能开放”推导为任意网络客户端都获得读写权限。

**读类（查询/观测）——包含 Infra 数据入口和上层产品查询，不能整表认定为必需**：

| 功能 | 表面 | 位置 |
|---|---|---|
| 全库搜索（OCR/音频/输入/a11y/记忆/parsed；时间/app/window/url/speaker/device/tag/PII 过滤；csv/tsv） | GET /search | `routes/search.rs:80` |
| 关键词搜索 | GET /search/keyword | `search.rs:1818` |
| UI 元素搜索（跨 frame 按钮/链接/表单，为 computer-use 设计） | GET /elements | `routes/elements.rs:774` |
| 单帧全量/缩略图/文本/上下文/元数据/下一有效帧/预览样本 | GET /frames/:id… | `routes/frames.rs` |
| 活动 bundle（app/窗口/音频/健康/记忆/片段，agent 友好一揽子） | GET /activity-summary | `routes/activity_summary.rs:45` |
| 活动台账 | GET /activity-ledger | `routes/activity_ledger.rs` |
| 会议列表/详情/转录/摘要状态 | GET /meetings… | `routes/meetings.rs` |
| 说话人（未命名/搜索/相似/声样） | GET /speakers… | `routes/speakers.rs` |
| 记忆/标签/语义 actor 读 | GET /memories…、/tags/autocomplete、/semantic/actors/search | `routes/memories.rs` 等 |
| 聊天会话搜索（本地+Codex/Claude/Cursor/Gemini） | POST /chats/search | `agent_chats.rs` |
| Agent 自改进上下文 | GET /agent/self-improvement/context | `agent_profile.rs` |
| 工作流目录（只读） | GET /workflows… | `routes/workflows.rs` |
| 健康检查（捕获新鲜度/历史/存储，豁免鉴权） | GET /health | `routes/health.rs` |
| 设备列表/状态、流水线指标 | GET /audio/list、/vision/list、/audio/metrics、/vision/metrics | `routes/audio.rs` 等 |
| 存储预览/备份、归档/保留/同步状态、vault 状态、隐私状态 | GET /data/*、/archive/status、/retention/status、/sync/status、/vault/status、/privacy/status | `routes/data.rs` 等 |
| 云数据代理（设备/搜索，服务端持有 JWT） | GET /data-sync/* | `routes/data_sync_proxy.rs` |
| 实时流（帧流/全事件/健康/会议 overlay/指标；WS/SSE） | GET /stream/frames、/ws/events、/ws/health… | `server.rs:1574` |

**写/控制类**：

| 功能 | 表面 | 位置 |
|---|---|---|
| 写入任意内容（外部灌数据入口） | POST /add | `routes/content.rs:532` |
| 裸 SQL（只读式+检查，history 受限时 403） | POST /raw_sql | `content.rs:723` |
| 标签/说话人/记忆/语义 actor 管理 | POST /tags…、/speakers/update、/speakers/merge、/speakers/reassign…、/memories…、/semantic/actors/* | 各路由 |
| 会议控制（start/stop/merge/split/summary/retranscribe/delete）+ 导出 MP4 | POST /meetings/*、POST /export | `routes/meetings.rs` |
| 音频/视觉设备控制、HD 录制控制、重转写 | POST /audio/*、/vision/device/*、/capture/hd/*、/audio/retranscribe | `routes/audio.rs` 等 |
| 产物注册、结构化输出提交、Live View 写、反馈写 | POST /artifacts/register、/outputs/targets/:id/submit… | 各路由 |
| Agent 技能/档案管理 | POST /agent/skills/manage、/agent/profile/manage | `agent_skills.rs` |
| Vault 控制、云同步控制、归档控制、保留策略、数据删除（破坏性） | POST /vault/*、/sync/*、/archive/*、/retention/*、/data/delete-* | `routes/vault.rs` 等 |
| 工作流提交（agent 提议、引擎校验持久化） | POST /workflows/rollout、/workflows/edits、/workflows/corrections… | `routes/workflow_*.rs` |
| OpenAI 兼容转写代理（≤250MB） | POST /v1/audio/transcriptions | `routes/transcribe.rs` |
| 云聊天/搜索代理（服务端持有 JWT） | POST /v1/chat/completions、/v1/web-search | `routes/cloud_proxy.rs` |
| 本地聊天（OpenAI SDK 可直连） | POST /v1/local/chat/completions | `local_chat.rs` |
| 连接卡阻塞 broker（供 harness MCP 工具，6s ACK+120s 等待） | POST /v1/connect-request、/v1/connect-response | `routes/connect_broker.rs` |
| 电源模式 | GET/POST /power | `routes/power.rs` |

**pipes 子路由**（28 个：列表/安装/启停/配置/日志/执行历史/排期预览/WS 输出流 + Pipe Store 代理：列表/发布/评论/自动更新）——`pipes_api.rs`、`routes/pipe_store.rs`。

**connections 子路由**（43 个：60+ 集成凭据；浏览器注册表/驱动/配对；OAuth 回调；日历（Apple/Google/ICS）；IMAP 邮件；Slack/Telegram/WhatsApp 发送；Bee 手环；通用连接 CRUD+凭据代理 proxy）——`connections_api.rs:3642`。

**用户自建 MCP server 子路由**（12 个：注册表代理（官方 registry.modelcontextprotocol.io）/测试/工具调用/OAuth；`x-screenpipe-session` 会话 allowlist）——`mcp_servers_api.rs:735`。

### 3.2 MCP（`packages/screenpipe-mcp`）

npm `screenpipe-mcp@latest`，stdio 34 工具（+企业 4 team 工具）+ 3 resources（`screenpipe://context|guide|guide/pipes`）。外部 Agent Harness 消费数据的**正式通道**。关键工具：search-content、activity-summary、search-elements、frame-context、keyword-search、list/get/start/stop/update-meeting、export-video、update-memory、add-tags、search-speakers 族、search-chats、list-workflows、send-notification、control-recording、list/create/run-pipe、team-*（企业）。HTTP 传输版另有 3 工具。API key 发现链：env → bundled `screenpipe auth token` → npx。

### 3.3 CLI（`crates/screenpipe-engine/src/cli/`）

npm 启动器 spawn 平台二进制。29 个顶层命令：**record**（~70 个 flag）、**search**（免 daemon 解析当前 SQLite/hybrid storage 后查询）、status/profile、star、**team**（组织查询+pipes/skills 部署）、**pipe**（14 子命令+models 管理）、view（Live View）、audio/vision、sync、mcp setup、**agent setup/remove**（写外部 agent 配置）、setup、service、connection、vault、install、login/logout/whoami、survey/doctor/diagnose、auth token、db（check/recover/cleanup/unlock）、storage、backup、export。

现有 `service install` 已经提供无 Tauri 的后台运行入口（`crates/screenpipe-engine/src/cli/service.rs:17`）：

- **Recorder**：默认 `--use-all-monitors --use-system-default-audio`，采集本机并提供本地 API。
- **Server**：`--disable-vision --disable-audio`，服务已有或同步的数据。
- macOS 使用 LaunchAgent，Linux 使用 systemd user service；该安装命令在 Windows 当前不支持。进程常驻不代表 OS 允许采集，仍需验证图形会话和系统授权。
- `auth token` 经统一 resolver 获取本地 API key，不需要通过桌面设置页复制。删除桌面 UI 之前，应先验证 service、config、token、status、doctor 和 storage 命令能覆盖最小控制面。

后续先复用并验证此入口，再依据实际隔离需求决定是否拆 capture/query 进程。

### 3.4 SDK（`packages/sdk/`）

- **TS/NAPI**：`requestPermissions`、`Recorder` 类（start/stop/snapshot/framesWritten/audioLevel/filterStatus/setFilters/focusedApp；`dataDir` 开启 paired-capture 数据落库）+ Session 层事件订阅。
- **Swift**：`ScreenpipeClient`（node bridge JSON-line RPC）。
- **Tauri 插件**：原生 Rust recorder core 的命令和事件适配；可复用采集而不用完整的 Screenpipe 桌面产品。
- **边界**：`packages/sdk/recorder-core/src/lib.rs:52` 的 `microphone` 和 `system_audio` 仍标为预留，不能把 SDK 等同于完整音频采集/STT/会议引擎。SDK 的数据目录、storage mode、默认值和平台能力还需独立验收。

### 3.5 浏览器扩展（`packages/browser-extension/`）

WS 桥到 `/connections/browser/ws`（心跳/退避/token 配对），**在 tab 上执行服务端下发的 JS**（agent 浏览器操作的执行端），配对 UI、存活探测。

### 3.6 Deep link 与其他对外面

- `screenpipe://`（企业为 `screenpipe-enterprise://`）：14 类路由（auth、subscription-success、oauth 回调、timeline、frame、meeting、chat、pipe、artifact、install-pipe、view、first-run-agent、database-recovery、status）。
- **桌面控制服务器** :11435：/notify（显示通知面板）、通知 CRUD、/inbox、/window-size、/focus、/app-icon、/installed-apps。
- mDNS 广播（LAN 发现）；内置技能资产 `assets/skills/` 26 个 SKILL.md（agent 的"说明书"接口）。

### 3.7 查询、控制与业务集成的边界

同一 server 内有三种不同职责，后续精简不能按 HTTP 方法或“C 层”整包决定：

| 职责 | 代表入口 | 输入/输出与依赖 | 后续精简时的处理 |
|---|---|---|---|
| 上下文查询 | `/search`、`/elements`、`/frames/:frame_id/context`、`/meetings/:id/transcript`、`/activity-summary` | 读取已落盘的时间、来源、文本、图片、音频证据和确定性聚合；受 storage/privacy 状态影响 | 核心候选，固定 schema、分页、时间窗和错误语义 |
| 本机控制与数据维护 | `/audio/*`、`/vision/device/*`、`/capture/hd/*`、`/data/*`、`/privacy/*`、vault、retention | 改变采集意图、设备、数据保留、隐私或文件；有些操作具有破坏性 | 保留最小控制面，但与 Agent 默认只读工具分开 |
| Agent/终端产品业务 | `/pipes/*`、`/workflows/*`、`/agent/*`、`/connections/*`、`/mcp-servers/*`、`/v1/*` 云代理 | 可能启动模型、执行自动化、写外部系统、发送消息或使用云凭据；部分 GET 只读接口仍依赖上层产物 | 开放版保留，Infra 阶段按子模块删除或插件化 |

`/activity-summary` 是可复用的确定性上下文聚合：必须提供 `start_time`/`end_time`，支持本地日历和相对时间；`include_*` 可关闭非必要字段，snippets 默认上限 8、最大 12，并限制单片段长度。返回 `data_status`、`query_status`、`guidance`、apps/windows/audio 等，见 `routes/activity_summary.rs:45`、`:104`、`:246`。它适合作为首个广域上下文调用，但不能保证所返回片段覆盖全部历史；精确证据仍需通过 `/search` 和 frame/transcript 继续查询。

`search-only`（`crates/screenpipe-engine/src/search_only.rs:21`）只描述桌面 Quit 后的历史请求白名单，未列入的操作可能返回 409。CLI service 的 Server 模式是另一个运行入口，不能把两者等同。OpenAPI 也仅覆盖部分路由：主注册、普通 axum handler、可选 pipe/power router 和 WS/SSE 的公开程度不同；签入快照仍需手工同步。

---

## 4. AI 与 Agent 能力（D 层）

> 总体架构：交互式对话和叙述性生成通常走「Pi coding agent 子进程」：选 `AIPreset`(provider+model+url+key) → 拉起 Pi（RPC 交互或 print 模式）→ Pi 请求 provider（云端网关或本地/BYOK）。STT 直连转录引擎，PII 脱敏由独立适配器处理，semantic parser 和 Activity Ledger 是本地确定性处理，不经 Pi。另有 ACP 接入外部 Harness、云端 Agent 执行器。

### 4.1 Provider 体系

当前 `AIPreset` 判别联合包含 8 个值：`openai`、`openai-chatgpt`（ChatGPT OAuth）、`native-ollama`、`custom`（OpenAI 兼容）、`screenpipe-cloud`、`acp`（外部 Harness 后端）、`pi`、`anthropic`（BYOK），见 `lib/hooks/use-settings.tsx:109`。较宽的 `AIProviderType` 还保留 `embedded`，不能把类型名直接视为可用预设。opencode 等 Harness 由 ACP 等接入路径处理。

新装默认预设使用 `screenpipe-cloud`、model=`auto`，`makeDefaultPresets` 按档位生成一个或两个预设（`use-settings.tsx:656`）。默认有预设不证明云服务免登录可用；开放版还需重做本地准入并明确 provider 配置。企业托管 preset 另有 allow/lock/managed 和加密下发 key。

### 4.2 Pi 运行时

| 功能 | 说明 |
|---|---|
| Pi coding agent | 固定版本 `@earendil-works/pi-coding-agent@0.84.1`，bun 安装；AgentExecutor 默认实现（`agent ≠ model`） |
| 交互式 RPC | app 常驻 Pi 进程池（pi.rs 8437 行，30+ tauri 命令：pi_start/prompt/queue/steer/abort/set_model/…） |
| 批处理与交互模式 | pipes 等后台任务可使用 `pi -p`；每日总结使用 `piStart`/`piPrompt` 交互式会话；prompt 通过临时文件或 RPC 传递 |
| 自动注入扩展 | permissions、orphan guard、self-improvement、chat-control、register-artifact、structured-output、workflow-workspace、tinfoil、context-pruning、mcp-bridge、subagents、web-search |
| 运行时补丁 | 对固定版本 Pi 原子应用 8 个补丁（压缩/summary/transport） |
| 配置/依赖管理 | models.json 合并写、legacy 凭据升级、bun 自动安装 |

### 4.3 ACP（Agent Client Protocol）

把任意 ACP 兼容 Harness（Claude Code/Codex/Cursor/opencode/kimi/copilot 等 7 个目录项）当模型后端：适配器子进程、安装/登录/审批模式（ask/allow-all）、`claude-acp` 支持云路由（ANTHROPIC_BASE_URL 指向网关）、provider automations 只读投影、steering extension。

### 4.4 Skills 系统

| 层 | 内容 |
|---|---|
| 基线技能（每 session 注入 `.pi/skills/`） | screenpipe-api（本地 API 用法+端口/key 渲染）、screenpipe-cli、screenpipe-chats、render-html-report、screenpipe-workflow-maintenance |
| Starter skills（当前源码 20 个，装到外部 agent） | recall、meeting-prep/follow-up、worklog、research-synthesis、focus-review、… |
| 技能资产总量说明 | `crates/screenpipe-core/assets/skills/` 当前有 26 个 `SKILL.md`；baseline、starter 和 assets 存在重叠，不能把 5+20+26 当成 51 个互相独立的技能 |
| 用户技能仓库+镜像 | 从 `~/.claude/skills` 等导入，store 为真源，PiExecutor 指纹 diff 镜像进 `.pi/skills/` |
| 企业托管技能 | 策略下发审核包，禁自动发现 |
| 记忆外写 | memories 摘要写 CLAUDE.md/AGENTS.md/Obsidian（幂等） |

### 4.5 pipes 系统（自动化运行时）

pipe = `pipe.md`（frontmatter：cron/事件触发/preset/permissions/executor）+ Pi 执行；PipeManager ~1.5 万行。**内置 21 个**（workflow-discover/deepen/review/maintain/activity/patterns/procedures/timing/discovery、skill-learning、day-recap、standup-update、meeting-summary、speaker-reconciliation、commitments 等）。触发：cron/事件（meeting_ended 等）/连接触发器（IMAP/Slack 轮询，at-least-once）/run-now。pipe 级权限（reader/writer/admin/none）、MCP 白名单、执行历史落库、**NDJSON 轨迹落盘**（eval/训练用）、跨设备同步（E2E）、团队 pipe E2EE、Pipe Store 远程注册表（发布/评论/自动更新）。

### 4.6 AI 功能逐项

| 功能 | 链路 |
|---|---|
| Chat 主对话（多会话/引用溯源/图表/浏览器侧栏/定时 prompt） | preset（默认云端 auto） |
| Chat 建议词 | 云网关，10min 定时+会议事件 |
| 每日总结 | Pi，activity-summary/parsed/OCR→Markdown 日报 |
| 首启摘要 | 原生启动后台 Pi 会话，用默认 preset 生成；preset 可以指向云端，也可以按配置使用本地/BYOK provider |
| 会话标题生成 | preset，pi-title |
| Activity history | 原生定时生成+云配额 QuotaPause 退避 |
| Brain / Live Views | AI 生成 metric/list/chart/table/timeline/markdown 块+模板 kit+画布 |
| 会议管线 | 检测→实时转录(deepgram/cloud)→实时笔记→summary pipe→导出 MP4→说话人合并→声纹训练 |
| 语音听写/云端语音/TTS | 网关 `/v1/voice/*`、`/v1/tts`；当前可能有付费档门禁。开放版移除产品侧门禁，但云 provider 的凭据、成本和可用性仍是外部依赖 |
| Workflows 助手 | 3 个 Pi 任务 |
| Web search（agent 联网） | Pi 扩展+网关；当前可能有付费档门禁。开放版移除产品侧门禁，但是否可用仍取决于 provider、网络和凭据 |
| 转写引擎矩阵 | whisper 系/parakeet/deepgram/cloud/openai 兼容，按硬件分级自动选择 |
| 语义解析（parsed records） | `screenpipe-semantic` 确定性解析（chatgpt/claude/editor/obsidian/web 等 parser），实验性 |
| PII 移除 | 见 §1.2 |
| 记忆（memories） | sqlite+MCP 工具+跨设备同步+外写 CLAUDE.md |
| 反馈 | 赞/踩+通知反馈 |

### 4.7 Agent 探测与 MCP 接入

- **本机 Agent 探测（15 目标）**：claude、claude-code、codex、cursor、gemini、openclaw、hermes、runner、windsurf、vscode、opencode、antigravity、cline、kiro、grokbot——按 home 目录特征识别。
- **自动接入**：写 MCP 配置（指向本机 engine+key）+ 装 screenpipe-api/cli 技能 + starter skills；reconciler 每 60s 修复；opt-out 标记优先。`screenpipe agent setup` / 桌面启动自动。
- Grok Bot 专用桥；用户自建 MCP server（http/stdio/OAuth/DCR）+ 官方 registry 代理；ACP 内嵌 MCP（portable 模式）。

### 4.8 其他 Agent 执行器

云端 Agent（Codex/Claude/Cursor Cloud，本地取数压成 ≤200 条/24KB capsule 且需 opt-in 才进远端 prompt）；ChatDestination executor（结果投递到 chat）；chat control 协议（agent→host 投递，TCP）；git worktree 隔离（每任务兄弟 worktree）；bash 环境隔离；CLI 运行时加速（解析到 `<data>/cli/<ver>/`）。

---

## 5. 桌面应用用户功能（E 层）

> 窗口架构：每个 Tauri 窗口加载一个独立 Next.js 路由。主 overlay(/overlay)、Home(/home)、Settings(/settings)、Search(/search)、Chat(/chat)、Onboarding、PermissionRecovery、NotificationPanel、NotificationInbox、ShortcutReminder、StarredSessions、Viewer。前端可调用命令 ~300 个（`lib/utils/tauri.ts`）。

| 功能域 | 内容摘要 |
|---|---|
| **时间线与回放** | 原生时间线（浏览/缩放/跳帧/删除/导出）、Web 时间线回退、音频字幕/转录回放、Daily Summary、Live Text（帧上划选 OCR/高亮/分析）、区域 OCR 叠加、星标会话控制条（Alt+Shift+B） |
| **搜索** | 全局搜索浮窗（看过/说过/听过；范围过滤）、说话人/应用/标签过滤、聊天结果、结果→时间线跳转、复制/查看器 |
| **AI 对话** | 独立聊天窗+多会话 tab、模型/思考档位选择、ACP 外部 agent 预设、引用与溯源、用量仪表、定时化 prompt、聊天内浏览器侧栏、听写/图表/链接预览、历史/快捷切换 |
| **会议** | 录制开关+自动检测、实时转录+字幕 pill、笔记工作区（编辑/摘要预设/重跑）、会议聊天（带引用）、往期会议（回放/分享）、日历集成（Apple/Google/ICS+入会提醒）、会前通知 |
| **Activity Ledger / Activity History** | Ledger 是 engine 的 `deterministic-v1` 本地确定性派生（做了什么的任务/区间/证据）；桌面另有 Activity History 的叙述性生成、范围选择、条目动作（开时间线/生成 Skill/转聊天/看证据）和 quota pause。两者不能合并为一个“AI 生成台账”功能 |
| **Brain / Library** | 三标签（overview/memories/artifacts）、Live View 仪表盘（AI composer/画布/模板 kit/布局编辑/反馈）、模板包安装 |
| **Automations (pipes)** | Pipe 商店（Discover/My Pipes）、定时任务编辑（cron/触发器/连接/投递）、团队共享/分叉、云任务/远程 agent 卡、运行监视/watch pipe、发布到商店 |
| **连接器** | 统一连接页 30+ 目标（Claude/Cursor/Codex/Grok/Warp/ChatGPT/浏览器/日历/Gmail/Drive/Sheets(Composio)/WhatsApp/Obsidian/Notion/Linear/…）、MCP-OAuth 一键目录、AI 工具记忆同步、浏览器自动化权限、Skills 导入 |
| **设置（17 子节）** | Screen（截屏/显示器/帧率/HD/转录积压）、Audio & meetings（模式/引擎/设备/语言/词汇/蓝牙）、Speakers、Disk & retention、Privacy（过滤/隐身/PII/加密/远程日志/遥测）、Permissions(macOS)、Activities、AI features、Models & keys(presets)、AI credits、Account（登录/订阅/数据同步/密钥恢复）、Team、Referral、General（自启/更新/语言）、Appearance、Notifications（预设/静音/逐项）、Shortcuts |
| **系统托盘/Dock** | 星标会话、Open/Chat/Search/Timeline、录制状态文本、逐显示器/逐设备开关、Fix permissions、套餐/Upgrade、版本、暂停（5/15/30/60min）、Record HD（15-120min）、Settings、Quit；健康图标；Dock 菜单；macOS 应用菜单 |
| **权限与安全** | 5 类权限检测/请求/reset/重启处理、权限恢复窗口、Keychain/vault、PII 掩码、屏幕捕获保护（窗口自身防截屏）、企业策略（隐藏 UI/recording-only） |
| **通知系统** | 富通知面板（markdown+动作按钮）、收件箱、录制健康（卡顿/音频未采集/转录中断/显示器变化）、磁盘压力、DB 恢复、会议提醒、pipe 通知、更新、端口冲突；偏好预设+静音时段+逐项开关 |
| **快捷键 overlay** | 屏幕边缘 pill（可拖/锚点记忆）、悬停展开（时间线/搜索/聊天/录音/星标）、会议实时转录卡（Pin/停止/历史）、健康事件卡 |
| **Onboarding** | 登录门、归因、权限轮盘、时间线形态选择、引擎启动等待、套餐选择、信任披露、连接引导、Workflows 首任务、试用激活实验、企业 license、语言选择 |
| **指标/状态** | AI credits 用量、上下文用量、磁盘用量、录制状态条（逐设备脉冲点）、健康检查、启动 splash/模型下载进度、pipe 活动 |
| **其他** | 文件查看器（markdown/json/code/image/沙箱 HTML）、命令面板（⌘K 全动作）、更新横幅（staged/回滚/诊断/changelog）、反馈（日志上传+PII redact）、远程支持日志、语音训练/语音备忘、工作时段调度暂停、Workflows 产品模式（灰度切换）、公告气泡、i18n |

---

## 6. 云 / 商业 / 企业（F 层）

### 6.1 云端 AI 网关（`packages/ai-gateway`，Cloudflare Worker，api.screenpipe.com）

| 能力 | 说明 |
|---|---|
| 路由 | /v1/chat/completions、/v1/messages+/anthropic/*（Claude 兼容）、/v1/models、/v1/usage、/v1/web-search、/v1/listen、/v1/realtime、/v1/tinfoil/*（机密计算）、/v1/voice/*、/v1/tts、admin:* |
| 供应商池 | OpenAI/Anthropic/Gemini/Vertex/OpenRouter/…/screenpipe-enclave/screenpipe-glm/tinfoil 等 12+ |
| 模型别名/退役 | 老模型 ID 统一映射，老 preset 不炸 |
| 难度路由（auto 档） | trivial/normal→haiku，hard→frontier；启发式+embedding 分类器；session pin |
| 档位/限流 | 匿名/免费/订阅/business 各 RPM+日额度；Supabase user_credits |
| 托管 AI 计划门禁 | free 只有 auto；basic/business 逐级开 frontier；后台流量被 gate 静默降级 auto，交互流量 403 触发升级 UI |
| 成本控制 | 分供应商计价、每日成本预留/结算、企业 AI 记账头（enterprise-id-hash + operation） |
| 转写 | Deepgram 主通道+自托管 whisper 隧道备份+成本预算+A/B |
| 交互/后台分档 | `x-screenpipe-latency` 头，后台走 flex 档 |

`ai-gateway-tail`：审计 drain worker（抽样 2% 发审计收集器）。

### 6.2 账号 / 计费 / 额度

Clerk 登录（深链回执）→JWT 一切云能力的 Bearer；token 加密迁入 SecretStore；User/plan 模型（basic/standard/business/pro/team/enterprise/lifetime）；**新装 free 无卡用户强制 Stripe checkout**；升级/促销流（PostHog 实验）；/v1/usage 权威额度；Credits；下载占位→账号归属 handoff；自动更新（渠道/staged/诊断）。

### 6.3 云数据服务

| 服务 | 说明 |
|---|---|
| 消费者 data sync | 每 5 分钟新帧/音频/UI/memories/parsed 以 JSONL 上传账号 bucket；设备级 opt-in |
| 加密云同步 | 账号级 E2E 归档（presigned PUT 通用对象存储）；密钥层级 master/data/search；HMAC 密文搜索 |
| pipe/记忆跨设备 | PipeConfig blob+memories manifest，LWW+墓碑 |
| 团队记忆 | markdown 文件 blob 同步（兼容 Obsidian/Skills） |
| `screenpipe team` CLI | 组织查询（hosted org 走 screenpi.pe；write-only org 走客户自建 gateway） |
| 企业遥测同步 | hosted ingest（JSONL）或凭票据直传客户桶；frame backfill、截图队列、录制覆盖率对账、隐私主机身份（双域哈希）、MDM 元数据 |
| 反馈/远程日志 | 脱敏分片上传；远程支持日志**非企业默认开** |
| 远程控制偏好 | 云端 force off 默认值 |
| 公告/实验 | PostHog flag 下发公告+功能开关，5min 刷新 |
| Composio 代理 | Gmail/Zoom/Drive 经网站代理 |
| 60+ 连接器 | 凭据存本地 SecretStore，Pi 拿代理端点指令（slack/linear/notion/github/jira/imap/outlook/fireflies/…） |

### 6.4 Workflows 产品

「从屏幕+音频证据自动发现工作流」：pipeline 5 个托管任务（activity→patterns→procedures→timing→discovery）→ SOP 文档+Agent Skill；编辑器（步骤/变量/证据/截图/回放/语音补全）；导出 SOP/Skill 或 handoff 给 Claude/Codex/Cursor；录制器共存（独立 profile/端口，经鉴权 HTTP API 读取）；`@screenpipe/workflows-ui` 80+ 模块（web host 可脱离 Tauri 运行）；网关计费。

### 6.5 企业能力

enterprise-build 特性+运行时判定（license/ingest URL/env/marker）；Windows 企业接管（优先占用控制端口）；策略控制面（/api/enterprise/policy+托盘/窗口执行）；设备自动配置；数据上传（hosted ingest/直传）；恢复/诊断通道；企业 AI preset 策略；企业 AI 记账；导出过滤；录制访问控制。

### 6.6 本地能力、上游云服务与外部凭据的边界

| 类别 | 当前能力或依赖 | 新版处理方向 |
|---|---|---|
| 纯本地服务与 SDK | 采集、OCR、whisper/Parakeet 转写、语义解析、PII 移除、ollama/BYOK provider、本地 API/MCP、CLI service、vault、记忆库、pipe 调度、skills | CLI/SDK 具备本地路径；桌面应用仍可能有账号和历史门禁，开放版会移除产品侧商业门禁 |
| 需要外部凭据或服务 | Cloud LLM、云端 Deepgram、第三方 BYOK、ChatGPT OAuth、云同步、Data Sync、Pipe Store、Team/Enterprise、Web Search、连接器、ACP Harness 自有账号 | 开放版取消 Screenpipe 产品账号/订阅/额度门禁，但不替用户提供第三方凭据，也不保证外部服务免费 |
| 产品商业与发布面 | 登录、升级/结账、公告实验、反馈/日志上传、自动更新渠道 | 从开放版主路径移除登录/订阅/额度/授权拦截；更新、外发日志和反馈按本地设置或显式 opt-in 处理 |

---

## 7. 各功能面的目标边界

用户已确定新版取消产品登录、套餐、商业额度和功能授权，以及长期将总结分析交给外部 Harness。为便于后续逐项决策，以下分别描述开放版要求和 Infra 裁剪建议；不代表已经完成改造或批准具体实施顺序。商业额度的取消不包含后台处理预算、防资源耗尽限流或第三方服务限额，功能开放也不自动开启采集、上传和自动化。

| 功能面 | 开放版 vNext | 后续 Agent Infra | 不能整层推断的原因 |
|---|---|---|---|
| A 采集与处理 | 取消账号/商业录制准入，保留采集选择和隐私控制 | 屏幕/a11y/音频是核心来源；HD、说话人、semantic、确定性聚合逐项判断 | 采集源、可选派生计算、PII 和 LLM 会议摘要混在同一功能面 |
| B 存储与底座 | 功能开放，保持迁移、恢复和数据兼容 | 保持单写者、持久写入和恢复；Hybrid/Vault/sync/gateway 按需求保留 | 数据完整性是不变量，某种文件布局和部署形态不是不变量 |
| C 接口与集成 | 所有保留接口不受商业授权限制，安全策略独立设置 | 固定上下文查询和必要本机控制，分离业务执行、连接代理和云接口 | HTTP method、GET 数量、MCP 工具数量都不能证明是否属于内核 |
| D AI/Agent 能力 | 现有功能不因套餐禁用，provider 按实际配置可用 | 内部 Pi/Chat/Pipe/Workflow 的生成执行交给外部 Agent；保留消费数据所需 MCP/skills/CLI 适配 | 外部 Agent 接入、内部 Agent 运行和非 Agent 的 STT/PII/parser 是不同职责 |
| E 桌面产品 | 保留功能开放；onboarding 去掉登录/套餐/license | 保留最小控制客户端；Timeline/Search 可作为可选查看器，其余按模块裁剪 | 权限恢复、API 配置、数据恢复和健康提示不能跟 Chat 等业务页面一起删除 |
| F 云/商业/企业 | 删除本地产生的登录/订阅/额度/feature entitlement；外部服务访问仍按对方认证工作 | 商业逻辑移除，远端服务和企业部署能力隔离 | 本地去门禁不能替代云服务端 JWT、OAuth、团队数据授权或 provider 费用 |

详细模块、入口、依赖、摘除边界和建议分别记录在 [决策矩阵](DECISION-MATRIX.md)。矩阵中的“建议”不代表功能已经删除。

## 8. 交接后的实施依据

1. **先明确开放版范围。** 用户已决定不用登录和产品授权来分功能；覆盖前端路由、native 录制准入、历史查询、pipe 数量/调度、模型档位、额度轮询和远程 flag。不能仅把 UI 中的登录按钮隐藏，或者把已登录/enterprise 状态写成常量冒充授权。
2. **先验收完整路径，再裁模块。** 无云账号启动、OS 授权、采集落盘、全量历史读取、HTTP/MCP/CLI 使用、暂停隐私和重启恢复。云功能无法连接时只返回对应服务不可用，不影响本地链路。
3. **优先复用 CLI service 和现有采集库。** macOS/Linux 先验证 recorder/server 模式，再决定是否需要分离新的 daemon。SDK 的 capture 能力可复用，但不能假定它包含完整的音频/STT/会议能力。
4. **同步定义最小控制面和数据接口。** 权限、启停、设备、隐私、数据目录、保留/删除、磁盘、迁移/恢复、API 地址/安全和健康状态都要有入口。UI 精简后，CLI/API 必须能承担相应职责。
5. **后续按职责裁剪 D/E/F。** 每个变更标注调用者、后台任务、配置、路由、表/迁移、技能和 UI 影响；原始数据/确定性派生与模型产物分开。对 F01–F12 下钻到子项，例如 F09.4 CJK 检索不能随 Pi 删除。

## 9. 对 C1–C7 的复核记录

| 原结论 | 复核 | 修正依据 |
|---|---|---|
| C1：内核已成形，精简只需删依赖 | 有保留地同意 | 采集、查询、MCP/CLI 有实现；但 schema/OpenAPI、状态语义和传输差异仍需稳定。SDK 是采集库，skills 是使用说明；不能当作四条等价查询通道 |
| C2：六层覆盖现有功能 | 同意作为索引 | 六个功能面覆盖广，但不是单向依赖图；应另列跨面运行/隐私/权限控制，见 §10 |
| C3：所有存储/安全模块不可动 | 同意完整性底线，收窄实现范围 | `screenpipe-db/src/lib.rs:16` 的不变量是单写者、故障 generation 隔离、事务不覆盖模型/网络。Hybrid/Vault/gateway 是独立取舍，已存在数据不得因移除功能而损坏 |
| C4：云全是叠加项，桌面无账号全链路可用 | 当前桌面路径不成立 | `src-tauri/src/recording.rs:127` 拒绝 LoggedOut；`:414` 下发 24h 策略。CLI service 和 SDK 有本地路径。新版明确移除商业门禁，但不改写远端服务的认证事实 |
| C5：A/B/C 全必需，D/E 去留待定 | 需修正 | C 中有执行器/商店/云代理；A/B 中有可选派生和部署形态。长期去 Agent 方向已定，下一步解决摘除边界；开放版不因此提前删除上游功能 |
| C6：先内核，最后处理商业面 | 调整顺序 | 当前先去本地产品门禁；最小控制面和查询主路径同时设计。优先复用 `cli/service.rs:17`，不预设重写 headless 服务 |
| C7：F01–F12 和功能面交叉映射 | 同意，但须到子项 | 旧 fork 不整分支合入；CJK 搜索等跨域修复单独评估。矩阵是决策记录，旧统计仍是历史快照 |

与 `docs/VISION.md:13`、`:28` 的“上下文基础设施/Open API”方向一致；该愿景仍同时保留 Record/Rewind/Ask 的终端产品和自动化目标。因此“删除内部 Agent、取消商业门禁”是用户的新 fork 决策，不能伪称上游愿景本来就要求这样做。愿景中的稳定性、设备资源和本地隐私原则可以继续用作验收标准。

## 10. 跨功能面的说明

| 横切面 | 涉及模块与当前行为 | 开放版与后续裁剪要保留的合同 |
|---|---|---|
| 启动/停止与服务生命周期 | Tauri native `main.rs`、`recording.rs`、`headless.rs`；CLI `record`/`service`；power/sleep | 无账号可启动；暂停后采集停止；服务可区分录制、仅查询、故障和退出；进程活着不代表有新数据 |
| 系统权限与用户意图 | OS permission UI、device selectors、pause、schedule、lock/sleep、ignored apps/URLs | 系统授权与用户录制意图不因“全部功能开放”被覆盖；关闭某源应在状态里可见 |
| 产品门禁与访问安全 | account/entitlement/history policy/quota、API auth、pipe scope、第三方 OAuth | 取消商业权限分级；本地调用方安全和第三方凭据分别建模，不冒用上游 JWT 或管理员角色 |
| 配置与默认值 | `screenpipe-config`、桌面 `SettingsStore`、CLI flags/env/persisted config | 分清结构默认、入口默认和已保存用户选择；更新模式不能覆盖用户隐私、数据路径和设备偏好 |
| 数据与来源 | frames、transcript、input、semantic、ledger、memories、AI outputs | 原始观测、确定性派生和生成内容应有来源、时间与 evidence id；删除生成层不能丢源数据 |
| 发布状态与失败 | history policy、privacy release、Vault、storage recovery、partial query | 无商业截断；明确 unavailable、pending、partial、unsupported 的差别，不把受限/失败返回空数据当无历史 |
| 持久写入与后台工作 | DB writer、resource governor、indexing、redaction、archive、sync | 已授权捕获优先 durable persist；后台不足延期处理；OS 拒绝、用户暂停和真实低盘/损坏保护另论 |
| 媒体和数据生命周期 | storage generations、snapshot compaction、retention、media eviction、backup/restore | 外部 Agent 不依赖内部文件路径/表布局；导出和恢复需覆盖传统 SQLite 与 hybrid，切数据目录不能误报丢失 |
| 外发与凭据 | remote logs、analytics、sync、cloud provider、connectors、MCP tools | 本地可用不依赖外发；需要发送屏幕/音频/诊断时有显式配置；凭据不返回给只读查询客户端 |
| 构建、平台、更新 | `debug-dev` 官方构建队列、签名/TCC、macOS/Windows/Linux、update channels | 文档仅记录基线，不自动安装/升级/发布；后续实现按官方脚本和平台测试，跨平台能力不能从 macOS 推断 |

## 11. 后续查阅方式与验证限制

按职责查本文件 §§1–6，按去留查 [决策矩阵](DECISION-MATRIX.md)，按个人增量查 [F01–F12](README.md)，按上游演进风险查 [infra 评估](INFRA-化评估.md)。清单中的源码短路径以对应 crate 或 `apps/screenpipe-app-tauri/` 为根；做实现时应重新确认当前代码，不能照旧行号整文件复制。

已复核 MCP 工具 34+4、starter skills 20、skill assets 26、内置 pipes 21、CLI 顶层命令 29、crates 27，以及截图流、CLI service、SDK、账号准入、semantic/PII 默认值和确定性聚合边界。其余约 264 路由、连接器/Tauri 命令规模和性能数字沿用原始静态清单，尚未逐项运行或重新计数；它们用于导航，不是上线能力或性能保证。没有实机/构建/迁移验证记录。
