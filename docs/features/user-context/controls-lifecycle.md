# 共享控制与数据生命周期（macOS）

> 状态：partial · 最近核对：2026-11-26 · 代码基线：`75133e3e37ff6157fbe3511f182074cbb4b600d3`
>
> 本文把各能力共用的采集控制、HTTP 准入、隐私释放、存储维护和删除边界放在一起阅读。仅做静态源码、配置与已有测试调查；没有读取实际设置、录制或凭据，没有运行产品、构建、产品测试或数据维护命令。固定版本证据见[共享治理证据](evidence/2026-11-26-batch-03/controls-lifecycle.md)。

## 控制发生在不同环节

用户的 OS 授权、录制开关、应用／窗口过滤决定能否取得新证据；它们不自动删除过去的记录。HTTP 认证决定调用者能否进入 API；Pipe 权限再限制某次自动化请求。隐私释放决定已保存内容何时、以什么投影可读；保留与删除则改变索引、负载和媒体。关闭其中一个开关不能替代其他层。

| 环节 | 当前合同 | 用户可观察的边界 |
|---|---|---|
| 新数据采集 | OS 权限、capture session、每类记录开关及采集过滤；屏幕与输入的最终装配分别追踪 | 保存设置、请求启动成功和真正采到数据是不同结果 |
| HTTP 身份 | 开启 `api_auth` 时接受实际 API key 或注册表内活跃 Pipe token；有明确豁免路径 | 无效身份通常 403；免此层认证不等于免其他检查 |
| Pipe 范围 | Bearer Pipe token 命中注册表后检查端点，给 handler 附权限上下文 | 可有端点、数据、内容类型与隐私限制；并非所有 handler 都有同等适配 |
| Vault 锁 | 锁定时，除 `/vault/*` 与 `/health` 外，本中间件返回 423 | 这是已读 HTTP 门；不据此声称已审计所有本地文件加密或 CLI |
| 历史年龄 | 有可配置的滚动年龄策略；此基线桌面初始化为 `unrestricted()` | 不能把 24 小时策略符号写成桌面现行套餐限制 |
| 退出后只查历史 | 后台 suspended 时，非历史白名单请求返回 409 `search_only` | 与历史年龄限制、普通录制暂停不是同一状态 |
| 隐私释放 | 最终 policy 与 protected reader 决定可读版本；部分 surface 整体 503 | 有 handler 不保证该策略下可调用；等待处理与缺适配不能混写 |
| 保留／删除 | 时间范围、媒体驱逐、轻量化、对象删除各有合同 | 搜索行消失、媒体删掉、封存字节回收和副本撤回须分别确认 |

采集控制的逐设置、权限降级与状态链路见[屏幕](screen-context.md)、[交互事件](interaction-events.md)与[会议／简要音频](meetings.md)。本表不重复每种捕获分支，也没有用共享门替代各能力文档。[G01–G05](evidence/2026-11-26-batch-03/controls-lifecycle.md#g01) [D01–D03](evidence/2026-11-26-batch-02/sources.md#d01)

## HTTP 身份与调用方范围

### API 认证

`server.rs` 的认证层在 `api_auth=false` 时直接继续。开启时，依次取 `Authorization: Bearer`、`screenpipe_auth` cookie、查询串 `token`；存在的较高优先级值优先，不因其无效而自动尝试低优先级值。合法身份是配置的 API key，或以 `sp_pipe_` 开头且仍在权限注册表中的 token。其他请求返回 403。

免该认证层的路径包括 `/health`、`/ws/health`、音频／视觉设备状态、OAuth callback、浏览器配对 start/status、`/notify` 和 `/pipes/store*`。这是认证层的实际例外表，不代表匿名调用能绕过 Vault、handler 自身授权或配对确认。Pipe store 的部分操作另有 handler 检查；本文没有审计整个发布系统。[G01](evidence/2026-11-26-batch-03/controls-lifecycle.md#g01)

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

受保护读取开启后，全局 `release_middleware` 直接以 503 `privacy_surface_unavailable` 拒绝以下未适配 surface，`retryable=false`：

| 路径 | 受影响的已定位消费 |
|---|---|
| `/raw_sql` | 包括搜索窗口的 `#tag` SQL 路径 |
| `/export` | 时间线／星标等 HTTP 视频导出 |
| `/chats/search` | Agent 原始聊天日志检索 |
| `/frames/preview-media/*` | 预览媒体读取 |
| `/artifacts*` | 制品列表、读取及同前缀请求 |
| `/data/backup` | HTTP 数据备份 |
| `/stream/frames` | 时间线帧流 |
| `POST /frames/*/ocr`、`POST /frames/*/text` | 按需 OCR 与文本操作；即使请求不持久化也适用 |

这个拒绝会持续到策略或实现改变，不应写成“只要等待处理完成就能恢复”。其余路径在 handler 前后比较 release revocation epoch；读取失败或 epoch 改变返回 503 `privacy_pending`，附 `retry-after: 5`。epoch 一致的响应附隐私完整性 `unknown` 与状态端点信息；这不等于每种对象均获得内容级释放证明。

认证、Vault、Pipe 范围、storage snapshot、release、search-only 和 handler 是叠加关系。HTTP 的拒绝名单不能直接外推到直开数据库的 CLI 或 Tauri 命令；后两者也不能作为绕过受保护读取的替代方案。`filter_pii` 正则、Pipe privacy filter、异步文本／图像 release 是不同处理层，逐类型适配见各能力文档。[G01](evidence/2026-11-26-batch-03/controls-lifecycle.md#g01) [G05](evidence/2026-11-26-batch-03/controls-lifecycle.md#g05)

## 数据保存在哪里

| 数据面 | 已确认位置／形式 | 不能合并的语义 |
|---|---|---|
| 录制索引与关系 | SQLite；Hybrid 可把大负载封存到 Parquet | SQLite 负载列 NULL 不代表原始内容从未采到 |
| 屏幕／音频媒体 | 独立截图、音频或视频文件，由索引关联 | 记录存在不保证媒体仍在；retention 可只驱逐媒体 |
| 会话 | App 的聊天 JSON；原始日志检索另读来源目录 | 不属于 `/search` 的统一录制索引 |
| 日历 | 来源内存快照、事件总线；配置／提醒账本另落盘 | 不是长期事件归档 |
| 记忆 | memories、FTS；出站文件依目的地不同 | 记录与静态检索指引、Obsidian 摘要不是同一对象 |
| 生成内容 | outputs／FTS 与文件副本；workflow／Live View 另有文件 | 不是所有正文都进入 `/search`，跨文件不自动有事务 |
| 连接与浏览器响应 | 已查通用路径按请求返回 | 授权成功和读取成功不证明内容已归档 |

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
| memory | 删除行及 FTS；来源帧删除只将 frame_id 置 NULL | Obsidian 下次有效同步可重写，断开则保留已写文件；模型已读上下文不撤回；见[记忆](memories.md) |
| chat | 删除本地 JSON；归档只改 hidden | 源 JSONL 保留，自动再导入可能重建；外部／导出副本另算；见[会话](conversations.md) |
| starred／tags | 星标结束保留记录；已读路由未找到星标 DELETE；帧／音频删除级联移除标签关系 | 标签名行可保留，星标不是录制保留策略；见[标注](annotations.md) |
| calendar | Google／ICS 按账户或 feed 断开／停用；快照层收到空值只清对应源，事件本体无历史业务表 | 原生断开标记到发布器未闭合；已绑定会议、提醒账本、源服务事件不由断开统一删除；见[日历](calendar-context.md) |
| artifact | 删除 outputs／FTS 并尽力删除登记副本 | 源工作目录文件、已分享副本、反馈行不构成同一事务；见[生成内容](generated-context.md) |
| feedback／workflow／Live View | 各有更新、归档或模板删除合同 | 无通用全量删除；feedback 可悬空，模板删除保留 artifact／feedback；见[生成内容](generated-context.md) |
| 外部响应／显式 add | 通用代理本身不归档；`/add` 写入既有帧／转写表 | 由调用方后续保存的文件和专用来源未全审；见[Data Connector](../data-connector.md) |
| export／backup | 写成独立文件或存储 bundle | 已读原对象删除链没有通用副本撤回机制；备份也不是脱敏导出的同义词 |

时间线与 Storage 手动删除还存在 `local_only` 参数差异。已读时间线只传 start/end；Storage 显式传 true。DB 删除之后媒体收集条件、共用 chunk 与删除失败日志会影响最终字节，不能把 UI 成功提示解释成全目录擦除。完整实现证据沿用[第二批生命周期](evidence/2026-11-26-batch-02/sources.md#d10)。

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
