# 共享控制与数据生命周期（macOS）

> 状态：partial · 原剖面：2026-11-26，基线 `75133e3e37ff6157fbe3511f182074cbb4b600d3`。
>
> 2026-11-29 补核固定在 `ee4c766b3b37615989be8ef42a0ecc715906716a`：ACP 工具映射、Vault 在线锁定、按设备清理、外部结果的聊天副本，以及画像／技能、音频配置、布局和 canvas 的生命周期登记。证据见[第五批检查与目录](evidence/2026-11-29-batch-05/checks.md)，原剖面其余范围保留[第三批证据](evidence/2026-11-26-batch-03/controls-lifecycle.md)。本次不执行维护动作，不改变任何权限或数据。
>
> 2026-12-03 仅补核文本／图像 PII 模型的固定来源、缓存校验与失败保留合同；隔离合成测试及许可缺口见 141 验收的 [T013](../../../specs/141-rebrand-cd/acceptance.md#t013-文本-pii-模型固定来源与运行期校验2026-12-03)／[T014](../../../specs/141-rebrand-cd/acceptance.md#t014-图像-pii-模型固定来源与共享校验2026-12-03)，不重验其余控制链。
>
> 本文分别说明采集控制、HTTP 准入、隐私释放、存储维护和删除。原调查只读源码与测试文本；本次模型切片另有隔离测试，没有读取实际设置、录制或凭据，没有运行产品或执行删除实验。

## 控制发生在不同环节

用户的 OS 授权、录制开关、应用／窗口过滤决定能否取得新证据；它们不自动删除过去的记录。HTTP 认证决定调用者能否进入 API；Pipe 权限再限制某次自动化请求。隐私释放决定已保存内容何时、以什么投影可读；保留与删除则改变索引、负载和媒体。关闭其中一个开关不能替代其他层。

| 环节 | 当前合同 | 用户可观察的边界 |
|---|---|---|
| 新数据采集 | OS 权限、capture session、每类记录开关及采集过滤；屏幕与输入的最终装配分别追踪 | 保存设置、请求启动成功和真正采到数据是不同结果 |
| HTTP 身份 | 开启 `api_auth` 时接受实际 API key 或注册表内活跃 Pipe token；有明确豁免路径 | 无效身份通常 403；免此层认证不等于免其他检查 |
| Pipe 范围 | Bearer Pipe token 命中注册表后检查端点，给 handler 附权限上下文 | 可有端点、数据、内容类型与隐私限制；并非所有 handler 都有同等适配 |
| Vault 锁 | 已锁定时除 `/vault/*` 与 `/health` 外返回 423；在线 `POST /vault/lock` 返回 409 | 在线锁定被禁用；handler 要求先停止服务，再执行 `screenpipe vault lock`，不是本轮执行指令 |
| 历史年龄 | 有可配置的滚动年龄策略；此基线桌面初始化为 `unrestricted()` | 不能把 24 小时策略符号写成桌面现行套餐限制 |
| 退出后只查历史 | 后台 suspended 时，非历史白名单请求返回 409 `search_only` | 与历史年龄限制、普通录制暂停不是同一状态 |
| 隐私释放 | 最终 policy 与 protected reader 决定可读版本；部分 surface 整体 503 | 有 handler 不保证该策略下可调用；等待处理与缺适配不能混写 |
| 保留／删除 | 时间范围、媒体驱逐、轻量化、对象删除各有合同 | 搜索行消失、媒体删掉、封存字节回收和副本撤回须分别确认 |

采集控制的逐设置、权限降级与状态链路见[屏幕](screen-context.md)、[交互事件](interaction-events.md)与[会议／简要音频](meetings.md)。本表不重复每种捕获分支，也没有用共享门替代各能力文档。[G01–G05](evidence/2026-11-26-batch-03/controls-lifecycle.md#g01) [D01–D03](evidence/2026-11-26-batch-02/sources.md#d01)

## HTTP 身份与调用方范围

### API 认证

`server.rs` 的认证层在 `api_auth=false` 时直接继续。开启时，依次取 `Authorization: Bearer`、`screenpipe_auth` cookie、查询串 `token`；存在的较高优先级值优先，不因其无效而自动尝试低优先级值。合法身份是配置的 API key，或以 `sp_pipe_` 开头且仍在权限注册表中的 token。其他请求返回 403。

免该认证层的路径包括 `/health`、`/ws/health`、音频／视觉设备状态、OAuth callback、浏览器配对 start/status、`/notify` 和 `/pipes/store*`。这是认证层的实际例外表，不代表匿名调用能绕过 Vault、handler 自身授权或配对确认。Pipe store 的部分操作另有 handler 检查；本文没有审计整个发布系统。[G01](evidence/2026-11-26-batch-03/controls-lifecycle.md#g01)

### Vault 的准入与操作可用性

Vault 已锁定时的 423 是请求准入规则，不表示运行中可以完成锁定。`routes/vault.rs` 的在线 lock handler 对已通过外层检查的有效请求返回 409，明确禁用在线锁定：服务仍持有活跃 SQLite 连接。handler 指定的维护顺序是先停止 Screenpipe，再用 CLI 锁定。search-only 白名单允许请求进入，也不会改变这个 409。unlock 和 setup 是独立实现，本文不把它们与 lock 合并成同一可用性承诺。[C03](evidence/2026-11-29-batch-05/connections-controls.md#c03)

### Pipe 权限与背压

Pipe middleware 只从 Authorization Bearer 取 `sp_pipe_*`。命中注册表后执行端点规则，并给请求附加 `PipePermissions`；speaker 路径另检查音频权限。没有命中的 token 在该层继续，但开启 API 认证时，外层会先拒绝无效 token。不能孤立引用“当普通用户继续”分支，解释成任意伪造 token 都可访问。

因此认证层和 Pipe 层的 token 提取也不完全相同：前者还接受 cookie／query，后者只读 Bearer。本文记录该静态差异；未验证把 Pipe token 放在不同承载方式时，各 handler 的最终行为，也不将差异直接判为已复现安全问题。

带 Pipe 权限上下文的请求还受查询 semaphore 与超时保护：没有容量时立即 503，普通查询超时 30 秒后 504。特定 workflow mutation 使用 150 秒预算且不占源查询槽，嵌套源请求仍单独受限。普通用户／App 请求不经过这项 Pipe 背压。该机制用于限制自动化查询竞争，不证明系统在所有负载下都不会影响捕获。[G02](evidence/2026-11-26-batch-03/controls-lifecycle.md#g02)

## 三种容易混淆的“不可用”

### 历史年龄

`HistoryAccessPolicy` 以原子秒数保存最大年龄；0 表示不限，启用 24 小时策略时按请求时间滚动裁剪。具体 handler 可裁开始时间、过滤对象，或在无法安全投影时拒绝请求，不应把所有端点概括成同一种分页行为。

此基线 `main.rs` 的桌面 `RecordingState` 初始化与 engine server 默认均为 `unrestricted()`；本轮生产装配检索未找到启用 24 小时策略的调用。保留该类型与测试不等于桌面仍存在旧账号／套餐门。[G03](evidence/2026-11-26-batch-03/controls-lifecycle.md#g03)

### 退出后提供历史

`search_only::history_only` 根据 `background_work::is_suspended()` 准入。GET／HEAD 的已保存历史入口、少数只读用途 POST 与 Vault 操作在白名单内；其他请求返回 409 `search_only`。退出时另有等待已准入 mutation 完成的协调锁。

白名单包括 `/search`、会议、记忆、活动摘要／账本、星标与部分帧读取；POST 则只列 `/raw_sql`、`/chats/search`、vision 标签批读、`/export`、Vault lock/unlock 等指定路径。它不使这些请求跳过认证、隐私释放或各自 handler 检查。`/stream/frames` 不在该白名单，不能因为它读历史就自动推断退出后仍可用。[G04](evidence/2026-11-26-batch-03/controls-lifecycle.md#g04)

### 隐私释放

桌面在 `server_core.rs` 配置最终 ReleasePolicy：

- 文本保护为 `require_pii_completion && async_pii_redaction`。
- 图像保护为 `require_pii_completion && async_image_pii_redaction`。
- 两项都为 false 时，`protected_reads()` 可以返回原 manager；不是任何配置下都强制启用保护读取。

未读取本机设置，因此本文不判断当前安装版是否进入该状态。单看异步 PII 开关不足以确定最终 policy。[G05](evidence/2026-11-26-batch-03/controls-lifecycle.md#g05)

文本 PII 的 ONNX／OPF 下载入口已固定到不可变 revision，并共用 `crates/screenpipe-redact/src/adapters/text_model_files.rs` 校验缓存与下载摘要；失败保留已有文件，只清理本次临时文件。`onnx.rs`／`opf.rs` 的生产装配仍经 `load_or_download`，获取失败沿用 ONNX→OPF→regex，不改变上述 release policy。局部合成测试不证明实际推理效果；NC-4.0 许可声明与再分发权仍未闭合，不能把内容校验当作分发获准。

图像 `rfdetr.rs`／`rfdetr_mlx.rs` 也已固定到各自 revision，并复用同一单文件校验，保留完整自定义路径；桌面默认 ONNX，engine 仅编入 MLX 且存在实验开关时尝试 MLX，失败回退 ONNX，获取失败不新增录制等待，也不放宽上述释放条件。图像许可声明矛盾与真实推理未验，metallib／各平台 ORT 仍只有静态盘点、未完成固定供给；整体保持 partial，证据见 [141 T014](../../../specs/141-rebrand-cd/acceptance.md#t014-图像-pii-模型固定来源与共享校验2026-12-03)。

受保护读取开启后，全局 `release_middleware` 直接以 503 `privacy_surface_unavailable` 拒绝以下未适配 surface，`retryable=false`：

| 路径 | 受影响的已定位消费 |
|---|---|
| `/raw_sql` | 搜索窗口 `#tag` SQL，以及 ACP companion 的 `query_recordings` |
| `/export` | 时间线／星标等 HTTP 视频导出 |
| `/chats/search` | 独立 MCP `search-chats` 的原始聊天检索；ACP `search_chats` 另走聊天 broker |
| `/frames/preview-media/*` | 预览媒体读取 |
| `/artifacts*` | 制品列表、读取及同前缀请求 |
| `/data/backup` | HTTP 数据备份 |
| `/stream/frames` | 时间线帧流 |
| `POST /frames/*/ocr`、`POST /frames/*/text` | 按需 OCR 与文本操作；即使请求不持久化也适用 |

这个拒绝会持续到策略或实现改变，不应写成“只要等待处理完成就能恢复”。其余路径在 handler 前后比较 release revocation epoch；读取失败或 epoch 改变返回 503 `privacy_pending`，附 `retry-after: 5`。epoch 一致的响应附隐私完整性 `unknown` 与状态端点信息；这不等于每种对象均获得内容级释放证明。

认证、Vault、Pipe 范围、storage snapshot、release、search-only 和 handler 是叠加关系。HTTP 的拒绝名单不能直接外推到直开数据库的 CLI 或 Tauri 命令；后两者也不能作为绕过受保护读取的替代方案。`filter_pii` 正则、Pipe privacy filter、异步文本／图像 release 是不同处理层，逐类型适配见各能力文档。[G01](evidence/2026-11-26-batch-03/controls-lifecycle.md#g01) [G05](evidence/2026-11-26-batch-03/controls-lifecycle.md#g05)

## Agent 接入、读取与内容使用分开管理

独立 MCP、ACP companion、Pi 扩展、HTTP、CLI 和 Tauri 不是同一个适配器。ACP 的 `query_recordings` 请求 `/raw_sql`，`keyword_search` 请求 `/search/keyword`，`search_chats` 走聊天控制 broker。protected HTTP 拒绝表因此直接影响 `query_recordings`；不能把 `/chats/search` 的合同自动套到 broker，也不能用直开数据库绕过拒绝。逐工具映射见[屏幕](screen-context.md)和[会话](conversations.md)。[C05](evidence/2026-11-29-batch-05/connections-controls.md#c05)

外部 AI 工具自动接入写的是本机 MCP 启动配置、API 地址、本地 API key 和随附技能。它不复制记忆行，也不等于把内容上传到模型服务。自动接入的 opt-out 与显式断开另有持久状态；删除源录制不会删除这些接入配置。详见[记忆与外部工具接入](memories.md)。

必须分别阅读四种数据方向：

| 方向 | 当前行为 | 清理或授权边界 |
|---|---|---|
| 模块按请求返回 | 通用 Connector、Composio 和浏览器 handler 不把响应写进录制索引 | 不能据此承诺全产品不保存 |
| 会话自动保存 | 进入内置持久聊天工具消息的结果在回复结束和流式输出的 1,500 毫秒防抖路径保存；该 hook 截取每个结果前 4,000 个 UTF-16 代码单元 | 不是所有保存器的统一上限；按聊天生命周期清理，临时会话与纯 live Pipe watch 有跳过规则 |
| 模型使用与显式另存 | Agent 消费结果；写 memory 或 artifact 另产生持久内容 | 本地删除不撤回模型已读上下文或外部副本 |
| 本机消费者接入 | 自动接入写外部工具 MCP 配置和本地凭据 | 不是记忆同步；断开和 API key 轮换分别管理 |

Screenpipe 云账户已移除，Composio 第三方集成保留。现行 consumer MCP 不依赖 Screenpipe 账户 token；batch-05 C01 描述的是旧 relay 基线，仅作历史证据，见[专篇](../composio.md)。

## 数据保存在哪里

| 数据面 | 已确认位置／形式 | 不能合并的语义 |
|---|---|---|
| 录制索引与关系 | SQLite；Hybrid 可把大负载封存到 Parquet | SQLite 负载列 NULL 不代表原始内容从未采到 |
| 屏幕／音频媒体 | 独立截图、音频或视频文件，由索引关联 | 记录存在不保证媒体仍在；retention 可只驱逐媒体 |
| 会话 | App 聊天 JSON，包括工具消息、图片和附件元数据；Pi 超大输入另写 `pi-chat/large-context/` 文本文件；原始日志检索另读来源目录 | 自动保存不等于录制索引入库或显式写 memory；原始附件、聊天 JSON 和外置文本不是同一对象 |
| 日历 | 来源内存快照、事件总线；配置／提醒账本另落盘 | 不是长期事件归档 |
| 记忆与画像 | memories／FTS；保留标签 `user-profile` 供会话提示使用 | 画像不是独立数据库；删除不修改已开始会话的上下文 |
| 技能与消费者接入 | canonical `skills` 文件及 provenance；外部工具 MCP 配置、API key、随附技能 | 过程知识、授权配置、静态检索指引与 Obsidian 摘要是不同对象 |
| 音频身份与配置 | speaker 名字、embedding／centroid 等身份记录；词表设置；音频排除 JSON | 训练、转写替换、采集过滤和删除录音不是同一动作 |
| 显示器布局 | SQLite `display_layout` 保存名字、身份与几何快照 | 环境历史独立于单帧 `monitor_id`；不代表已完成全部坐标消费 |
| 生成内容 | outputs／FTS 与文件副本；workflow／Live View 模板、target、canvas 另有文件 | canvas 便签与手写不是 artifact 正文，跨文件无统一事务 |
| 连接与浏览器响应 | 通用 handler 按请求返回；聊天模块自动留存进入持久会话的工具消息 | 授权成功不证明归档，模块不归档也不证明没有聊天副本 |

分别见[屏幕存储](screen-context.md)、[会话](conversations.md)、[日历](calendar-context.md)、[记忆](memories.md)、[生成内容](generated-context.md)、[Data Connector](../data-connector.md)与[浏览器](browser-context.md)。这些位置不能被一个“数据目录”或“备份”标签概括为完全相同的可移植集合。

## 保留与删除对象矩阵

下表复用各能力已读路径，仅表示相应操作的静态范围；没有执行删除，也没有做磁盘取证。没有找到传播路径的项不写成全局绝对否定。

| 对象 | 已读的保留／删除行为 | 副本或未闭合边界 |
|---|---|---|
| frames／elements | 时间段删除；元素锚引用会迁移；media／lean／all 分级保留 | 逻辑删除、媒体清理、Hybrid 物理回收不同；细节见[屏幕](screen-context.md) |
| ui_events | 时间段删除同窗事件；lean 删除事件，media 留存 | 会议 note 或生成结果已复制文字的传播未闭合；见[交互](interaction-events.md) |
| audio | 时间段删除转写并处理孤儿 chunk；媒体保留策略另行生效 | 跨时间窗共用 chunk、会议实时段、导出副本须分开；见[会议](meetings.md)与[屏幕](screen-context.md) |
| meeting | 删除会议行及会议转写外键级联 | 已查删除链未显式清音频、帧、MP4 或执行历史；合并／拆分重归属未闭合；见[会议](meetings.md) |
| semantic／actor | 显式范围删除路径有孤儿 semantic 清理；关联和修正另有表 | 不据此声称 retention、actor 修正及全部派生同步清除；见[语义](semantic-context.md) |
| activity-ledger／AI Activity | 规则账本有 reconcile／替换；Activity 展示历史另存 Tauri store | `activityHistory` 与录制删除／保留、导出迁移的统一合同未闭合；见[活动](activity-context.md) |
| memory／user-profile | 删除普通 memory 行及 FTS；来源帧删除只将 frame_id 置 NULL；画像删除入口要求确认 | 不撤回已开始会话或模型上下文；Obsidian 同步与断开按目的地处理；见[记忆](memories.md) |
| agent-owned skills | 创建确认、agent-owned patch 哈希校验；原生移除删除 canonical 目录并尽力清聊天镜像，Agent API 没有 delete | 来源清单、既有提示和外部副本不构成统一清理事务；不随 memory 或录制删除；见[记忆](memories.md) |
| 技能学习 Pipe | 默认关闭；停用后停止该任务的后续调度 | 已保存技能、学习状态和变更报告不因停用自动删除；见[学习边界](memories.md#65-可复用技能过程知识文件不是-memory-行) |
| 外部工具接入 | 显式断开先持久 opt-out，再移除该工具 MCP 配置和随附技能，阻止后台立即重连 | 不轮换全局 key，不撤回进程已加载的凭据或已另存内容；不是源数据删除；见[自动接入](memories.md#74-外部-ai-工具自动接入配置与本地访问凭据) |
| speaker 身份／词表／音频排除 | 训练调整说话人身份；词表和排除分别由设置／独立 JSON 管理 | 删除会议或转写不能被解释成清空身份、恢复替换前文字或清空排除设置；本轮未验证全量身份清除；见[会议](meetings.md) |
| display_layout | 时间段删除会处理同窗布局，但保留该区间最新快照以解释后续坐标 | 不是删除区间中全部布局行；见[屏幕](screen-context.md) |
| chat／工具结果／附件 | 删除本地聊天 JSON；归档只改 hidden；持久聊天自动保存进入工具消息的结果 | 源 JSONL、原始附件、外部副本及 Pi 外置上下文不由删聊天统一撤回；导入可重建；见[会话](conversations.md) |
| Pi 超大上下文 | 合并输入超过 160,000 个 UTF-16 代码单元时另写 `full.txt` 及每 24,000 单元的文本分块，消息只放引用与预览 | 已读聊天 JSON 删除函数不清该目录；其独立保留策略未审完；见[消息保存](conversations.md#44-消息正文图片附件与工具结果) |
| starred／tags | 星标结束保留记录；已读路由未找到星标 DELETE；帧／音频删除级联移除标签关系 | 标签名行可保留，星标不是录制保留策略；见[标注](annotations.md) |
| calendar | Google／ICS 按账户或 feed 断开／停用；快照层收到空值只清对应源，事件本体无历史业务表 | 原生断开标记到发布器未闭合；已绑定会议、提醒账本、源服务事件不由断开统一删除；见[日历](calendar-context.md) |
| artifact | 删除 outputs／FTS 并尽力删除登记副本 | 源工作目录文件、已分享副本、反馈行不构成同一事务；见[生成内容](generated-context.md) |
| feedback／workflow／Live View | 各有更新、归档或模板删除合同；原生 `delete_brain_view` 先删模板／targets，再移除 canvas JSON | 若 canvas 清理失败则返回错误，但模板不回滚；HTTP 模板删除不执行此原生清理链；feedback 可悬空，artifact／feedback 与模板独立；见[生成内容](generated-context.md) |
| 外部响应／显式 add | 通用代理本身不归档；持久聊天留存工具消息；`/add` 写入既有帧／转写表 | 断开连接不清聊天、记忆或制品副本；专用来源未全审；见[Data Connector](../data-connector.md) |
| 按设备清理 | `/data/delete-device` 按 `machine_id` 删除本地 DB 记录及孤儿 semantic | 该路径不收集或删除媒体文件，响应中视频／音频文件删除数为 0；不是跨设备同步能力；见下节 |
| export／backup | 写成独立文件或存储 bundle | 已读原对象删除链没有通用副本撤回机制；备份也不是脱敏导出的同义词 |

时间线与 Storage 手动删除还存在 `local_only` 参数差异。已读时间线只传 start/end；Storage 显式传 true。DB 删除之后媒体收集条件、共用 chunk 与删除失败日志会影响最终字节，不能把 UI 成功提示解释成全目录擦除。完整实现证据沿用[第二批生命周期](evidence/2026-11-26-batch-02/sources.md#d10)。

### 按设备清理的兼容入口

当前服务器仍注册 `GET /data/device-storage` 和 `POST /data/delete-device`。前者统计本地 `machine_id` 记录；后者拒绝空 ID，在单个数据库事务中删除该设备的 elements、frames、关联转写、孤儿媒体索引与 ui_events，并清理孤儿 semantic。

这条路径返回空的媒体文件集合，handler 固定返回 `video_files_deleted=0`、`audio_files_deleted=0`。因此它是本地数据库的按设备兼容清理，不是物理媒体清除操作，也不恢复已退役的跨设备同步。本文没有执行删除，不推断其他独立清理任务何时回收文件。[C04](evidence/2026-11-29-batch-05/connections-controls.md#c04)

## 更换目录与迁移不是一个动作

Storage 设置选择新目录时，先验证目录，再保存 dataDir 并停止／重启引擎；UI 说明从新目录开始录制。这条路径不是把旧目录全部内容搬到新目录。聊天路径也与所选 dataDir 有关，但更改设置不等于自动迁移旧聊天文件。

存储格式迁移是另一张卡片：轮询状态，区分 pending、blocked、error、completed 和当前是否使用新存储；启动／重试／取消分别调用原生命令。后端在取得生命周期锁前后核对 canonical root，避免等待期间目录被改后仍执行旧确认。迁移是用户显式维护动作，会有计划地停止录制，保存 capture intent 和持久失败标记，迁移后启动并验证运行存储。

失败路径尝试恢复数据库与原 capture intent，包含用户原先暂停的状态；持久错误仍阻止自动重新迁移。取消只允许未完成且没有运行中的迁移。删除原数据库要求显式永久确认、匹配 root、状态允许且正在新存储运行，再把 generation 传给数据库删除入口。本文确认这些 native 准入，不声称已运行每个失败恢复分支，也未审计 `delete_migration_source` 内所有物理删除校验。[G06](evidence/2026-11-26-batch-03/controls-lifecycle.md#g06)

## 备份、导出与显式维护

CLI backup 用活动存储解析路径。普通 SQLite 备份取得 writer semaphore 后执行 `VACUUM INTO`；compact 同样显式协调 writer。Hybrid backup 在临时目录制作一致索引，固定读取代际，复制备份索引引用的已发布／dirty payload，写 checksum／字节 manifest 后同步并 rename；恢复拒绝覆盖已有目标。

已读 bundle 合同是数据库索引及其引用 payload，不是扫描所有聊天、媒体、制品、密钥和任意外部目录的“全用户上下文备份”。这也不是保证隐私已释放的公开导出：HTTP `/data/backup` 在 protected 模式被拒绝，CLI 另走直开 DB 路径。两者不能互相代替安全合同。

MP4 export 则按会议 id 或时间窗导出另一个媒体文件；HTTP、CLI 和 Tauri 各自有入口，本文没有证明它们的准入、数据路径和图像处理完全相同。显式 backup／compact／迁移为一致性协调 writer 或暂停捕获，不应被描述为普通后台归档／索引可以无限阻塞录制。后台保留的有界切片与失败重试见[屏幕生命周期](screen-context.md)。[G07](evidence/2026-11-26-batch-03/controls-lifecycle.md#g07)

## 接缝结论与验证边界

在约定静态范围内，采集→保存／按需读取→用户和 Agent 消费→控制与清理的主链已分别落到各能力文档。共享审阅补出了全局 release 拒绝名单，并校正第二批只按 handler 描述可用性的不足；该修正不代表本轮更改产品，也不是漏洞判决。

仍需有界验收的事项包括：权限中途撤销与恢复、真正启动健康度、多消费者负载、各类型 release 的组合策略、对象删除后的派生重算与独立副本、Hybrid 物理回收、迁移断电恢复、CLI／Tauri／HTTP 的准入对齐。没有运行证据，不承诺完全不丢数据、彻底遗忘或所有入口保护等价。
