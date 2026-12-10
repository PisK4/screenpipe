# 会议与简要音频（macOS）

> 状态：partial · 最近核对：2026-12-03（仅补核 speaker 模型供给；原会议剖面未重验）· 原剖面基线：`75133e3e37ff6157fbe3511f182074cbb4b600d3`
> 本文记录现行形态：用户如何开始/结束会议、音频如何进入实时与后台转写、日历如何参与绑定、Agent 能读到什么，以及暂停和删除的边界。目标与现状分开写；未实现或未验证的内容放在文末。
> 证据与逐行锚点：`docs/features/user-context/evidence/2026-11-26-batch-03/meetings-calendar.md`。正文只给稳定模块路径，行号只在证据文件维护。原研究批次为静态只读，未运行 App、引擎、构建、产品测试或网络；2026-12-03 仅补 speaker 模型供给与局部测试，范围及证据见 [141 验收](../../../specs/141-rebrand-cd/acceptance.md)，不代表原会议剖面重新验收。
>
> 2026-11-29 补核：声音训练、说话人身份数据、转写词表和按应用排除系统音频。补核基线为 `ee4c766b3b37615989be8ef42a0ecc715906716a`，证据见[音频与环境补核](evidence/2026-11-29-batch-05/audio-environment.md)。原会议剖面和第三批证据仍对应原基线；本次没有全篇重新验收。

## 结论速览

| 问题 | 现行答案 |
|---|---|
| 日历会自动开始会议吗 | 不会。日历只参与绑定、续命和房间边界；启动仍靠音频进程或 UI scan |
| 自动检测靠什么 | macOS 默认观察持有音频输入的进程；浏览器会议还必须解析到受支持的会议平台 |
| 手动开始需要音频吗 | 不需要。手动会议可以只有标题/笔记；转写和实时笔记只有实际有音频时才出现 |
| 实时与后台转写的关系 | 两条链路。实时会议笔记独立开关；实时覆盖时后台被抑制，会议结束做镜像 |
| 笔记和总结怎么写回 | 用户编辑走 `PUT /meetings/:id` 串行保存；总结走 `POST /meetings/:id/summary`，服务端按 `## Summary` 合并 |
| 日历事件存在数据库吗 | 不存事件本体。只保留各源配置、会议绑定键和提醒账本；快照在内存/事件总线 |
| 删除会议删什么 | 审阅路径删除会议行，会议转写随外键级联；没有显式清理音频、帧、导出物或 Pipe 执行历史 |
| Agent 怎么读 | 通过引擎 HTTP 路由；内置 `meeting-summary` Prompt 展示了会议、转写、屏幕、speaker 和连接的实际读取顺序 |

## 用户能力与非目标

**能做什么：**
- 从 Home 或会议页手动开始会议，可带标题、参会人、恢复 id 和 Coming up 的日历事件。
- 让检测器在会议应用占用麦克风时自动开始；或在设置里关闭自动检测，改为手动。
- 会议中查看实时转写、编辑标题/参会人/笔记；结束后查看保存转写、重跑转写、导出 MP4、恢复或删除。
- 查看 Coming up，并从日历事件直接开始会议；活动会议存在时按钮不可用。
- 选择“始终采集/仅会议期间/关闭音频”与实时或批量转写；会议结束时自动写总结，也可手动运行总结 Pipe。
- 在录音设置中提供自己的名字并启动声音训练，维护转写词表；使用 macOS CoreAudio 全局 Process Tap 时，还可按应用排除系统音频。

**非目标与不承诺：**
- 不承诺仅凭日历就能判断用户真在开会；日历不是启动源。
- 不承诺没有音频仍有转写，也不承诺所有会议应用/浏览器页面都能被自动识别。
- 不承诺删除会议等于删除全部派生数据；审阅路径的范围见“暂停与删除”。
- 不承诺合并/拆分会议会重排既有转写段；本批没有看到显式重排逻辑。
- 不把系统权限提示、真实音视频质量和云端 Provider 行为写成本文结论；这些没有运行验证。

## 授权与配置

| 设置 | 默认值 | 对会议的影响 | 证据 |
|---|---|---|---|
| 自动会议检测 | 开 | 关闭后不再自动开始；按 UI 说明还会停止实时会议笔记、智能录制和“仅会议期间”采集 | [M23](evidence/2026-11-26-batch-03/meetings-calendar.md#m23) |
| 实时会议笔记 | 开，provider 当前只有“所选引擎” | 决定会议内是否请求实时转写；关闭不影响已保存的后台转写 | [M17](evidence/2026-11-26-batch-03/meetings-calendar.md#m17)、[M23](evidence/2026-11-26-batch-03/meetings-calendar.md#m23) |
| 音频采集模式 | `meetings-only` | `always` 持续采集；`meetings-only` 只在会议确认后采集；`disabled` 不采集 | [M17](evidence/2026-11-26-batch-03/meetings-calendar.md#m17)、[M23](evidence/2026-11-26-batch-03/meetings-calendar.md#m23) |
| 转写模式 | `batch` | `smart`/`batch` 归入批量；其他值走实时 | [M17](evidence/2026-11-26-batch-03/meetings-calendar.md#m17) |
| 结束时追加输入文本 | 开 | 首次结束时把会议窗口内输入文本追加到 note，并附同窗帧观察到的文件路径；不证明实际编辑 | [M15](evidence/2026-11-26-batch-03/meetings-calendar.md#m15)、[M23](evidence/2026-11-26-batch-03/meetings-calendar.md#m23)、[M28](evidence/2026-11-26-batch-03/meetings-calendar.md#m28) |
| 总结 Pipe slug | `meeting-summary` | UI 手动运行总结和状态查询使用该 slug | [M22](evidence/2026-11-26-batch-03/meetings-calendar.md#m22)、[M23](evidence/2026-11-26-batch-03/meetings-calendar.md#m23) |

默认值主要用于新设置；已有设置不会因为升级被强制反向补写音频模式。会议检测复用采集链路的屏幕/音频前提，不新增独立会议权限；系统权限提示和 TCC 行为本批未运行验证。

配置进入运行时的方式：`meetingLiveTranscriptionEnabled`/provider 决定实时会议流；`audioCaptureMode` 映射为 `always`/`MeetingsOnly`/`disabled`；`transcriptionMode` 映射为批量或实时，与“实时会议笔记”不是同一个开关；忽略应用在检测候选阶段过滤。

## 手动开始、Coming up 与恢复
### 从 Home 开始

1. 用户点 Home 的会议按钮。
2. 前端 `toggleMeeting` 组装 `POST /meetings/start`，`app` 标记为手动，可选带 `title`、`attendees`、`resumeMeetingId`、`calendar_event_id`。
3. 引擎 `start_meeting_handler` 处理：恢复指定 id、采用已检测会议、补全空白字段、抢占日历、插入新会议；成功后发出 `meeting_started`。
4. 采集已停止时返回 `recording_stopped`；已有活动会议时按单活动会议和日历所有权规则处理，唯一约束兜底。

证据：[M01](evidence/2026-11-26-batch-03/meetings-calendar.md#m01)、[M02](evidence/2026-11-26-batch-03/meetings-calendar.md#m02)、[M05](evidence/2026-11-26-batch-03/meetings-calendar.md#m05)。

手动开始不要求日历或音频。没有音频时会议仍可存在，标题/参会人/笔记仍可编辑；只是没有转写行，实时会议笔记也不会出现。
### 从 Coming up 开始

Coming up 最多显示 8 个事件，按天分组；无事件、未连接、错误是不同状态。用户点击事件后，前端把事件转换为日历绑定键，调用同一个 `POST /meetings/start`，带标题/参会人；路由抢占事件，一个日历事件只能由一个会议持有。活动会议存在时按钮禁用。

如果用户先自动检测到会议、之后才打开 Coming up，前端还会用重叠日历事件补全活动会议的空标题/参会人，并把绑定键写入该会议；只填空字段，不覆盖用户已写内容。

证据：[M24](evidence/2026-11-26-batch-03/meetings-calendar.md#m24)、[M05](evidence/2026-11-26-batch-03/meetings-calendar.md#m05)、[C11](evidence/2026-11-26-batch-03/meetings-calendar.md#c11)。
### 停止与恢复

- 停止走 `POST /meetings/stop`，可带 `id` 和 `append_typed_text`；路由校验目标、允许停止，已经结束时幂等返回。
- 停止先释放运行时会话再持久化结束，发出 `meeting_ended` 并返回会议对象。
- 恢复通过开始请求的 `resumeMeetingId` 指定已结束会议，清除结束状态并复用该行；明确停止不会被 UI scan 的“近期会议重开”重新打开。
- 重复结束取第一次结束时间；结束原因可以被更明确的停止原因升级。

证据：[M02](evidence/2026-11-26-batch-03/meetings-calendar.md#m02)、[M11](evidence/2026-11-26-batch-03/meetings-calendar.md#m11)、[M15](evidence/2026-11-26-batch-03/meetings-calendar.md#m15)。

## 自动检测
### 选择与最短路径

- macOS/Windows 默认使用音频进程检测；`SCREENPIPE_MEETING_DETECTOR` 可覆盖为 `ui-scan` 等值，大小写和连字符/下划线兼容。
- 音频进程检测只在存在采集会话时运行；采集停止会阻止它继续。手动会议优先于检测到的会议。
- 采集链路上报“谁持有音频输入”；检测器排除自身进程、忽略应用和不符条件的候选。
- 候选需在 sticky 窗口内持续出现并经过确认窗口；丢失证据先进入结束宽限，超过宽限才结束。
- 会议进行中，日历活动可续命；房间切换会结束旧会议并启动新会议。

证据：[M08](evidence/2026-11-26-batch-03/meetings-calendar.md#m08)、[M09](evidence/2026-11-26-batch-03/meetings-calendar.md#m09)、[M13](evidence/2026-11-26-batch-03/meetings-calendar.md#m13)。
### 浏览器归因是硬前提

浏览器会议不是“标题里有 Meet 就算”：优先从 AX、当前标签页 URL 或历史帧证据解析受支持的会议平台；无法归因的浏览器不会仅凭持有麦克风启动；数据库查询失败、AX 扫不到、标签页取不到 URL 时等待后续证据，没有“未知浏览器照样启动”的回退。`Signal` 等特定场景、消息类应用的呼叫信号有额外门控；忽略应用在候选阶段被过滤。

证据：[M10](evidence/2026-11-26-batch-03/meetings-calendar.md#m10)。
### UI scan 与日历

UI scan 以屏幕/AX 为主，音频或日历只用于续命；检测到会议窗口后开始会议，`detection_source` 记录为 UI scan 来源。近期同一会议的结束行若并非用户明确停止，可以重开并补全日历信息；明确停止的会议被排除。自然结束和 keepalive 与音频进程路径共用部分状态逻辑，但结束超时不同。

当前主链上，`calendar_events` 只做三件事：给已检测会议解析绑定（精确 URL 优先，无 URL 时用标题+时间）、让活动会议在证据短暂消失时继续存活、判断房间边界。它不会单独触发开始会议；全天事件被过滤，一个事件只能绑定一个会议。

证据：[M11](evidence/2026-11-26-batch-03/meetings-calendar.md#m11)、[M12](evidence/2026-11-26-batch-03/meetings-calendar.md#m12)、[M13](evidence/2026-11-26-batch-03/meetings-calendar.md#m13)。

## 结束与 `meeting_ended`

| 结束方式 | 行为 |
|---|---|
| 用户停止 | 走停止路由，可追加输入文本/编辑文件，结束原因记录为显式停止 |
| 音频/窗口证据消失 | 进入结束宽限；超过宽限由检测器结束 |
| 实时会话超时 | 15 分钟无音频活动或 2 小时最大时长，请求自动结束 |
| 房间切换 | 结束旧会议（`room_changed`），同一时间边界启动新会议 |
| 应用关机 | 结束活动会议，不追加用户输入文本 |
| 孤儿清理 | 启动/扫描时关闭没有正常结束的会议；手动会议有超时阈值 |

会议结束事件带 `meeting_id`、结束时间、`duration_secs`、`transcript_segments` 和 `skip_pipes`。小于 10 秒无论有无转写都跳过 Pipe；小于 60 秒且转写段为 0 也跳过；时长或段数未知则不跳过，避免误杀正常会议。

首次结束时，按设置决定是否把窗口内输入文本和文件路径列表追加到 note：输入文本格式为 `## typed during meeting`，路径列表的现行标题为 `## files edited during meeting`；两者都有行数/字符/数量上限，重复结束不会重复写入，关机结束不带用户输入。

“files edited” 实际查询会议起止时间内 `frames.document_path` 的非空去重值，最多 200 条。这只能证明同窗捕获曾带有这些文档路径，不能证明文件被编辑、保存或修改了多少次；该标题不构成文件写入审计。

证据：[M09](evidence/2026-11-26-batch-03/meetings-calendar.md#m09)、[M13](evidence/2026-11-26-batch-03/meetings-calendar.md#m13)、[M14](evidence/2026-11-26-batch-03/meetings-calendar.md#m14)、[M15](evidence/2026-11-26-batch-03/meetings-calendar.md#m15)。

## 音频：模式、实时与后台

本批不深挖识别算法，只写用户模式、音频来源和会议关联。

| 模式 | 行为 | 边界 |
|---|---|---|
| `always` | 持续采集并转写 | 与会议无关；磁盘/算力/云端成本持续存在 |
| `meetings-only` | 只在会议确认后采集/接收音频 | 自动检测关闭或无法确认会议时，没有会议音频 |
| `disabled` | 不采集音频 | 会议仍可手动开始，但没有音频转写 |
### 实时会议笔记

实时链路需要实时开关打开、provider 为当前所选引擎且就绪。会议开始后，音频帧送入实时 tap；实时最终段写入 `meeting_transcript_segments`，来源标记为实时。一旦看到实时转写，后台转写被抑制，避免同一段音频重复出两份；前端优先显示实时最终段，再用后台段补覆盖不到的间隙。实时会话有自己的失活/最大时长自动结束，并在长时间没有可转写音频时发停摆通知。

证据：[M16](evidence/2026-11-26-batch-03/meetings-calendar.md#m16)、[M17](evidence/2026-11-26-batch-03/meetings-calendar.md#m17)、[M22](evidence/2026-11-26-batch-03/meetings-calendar.md#m22)。
### 后台转写与结束镜像

音频 chunk 先落盘，再按转写模式调度；批量模式在音频会话期间可以延迟，会话结束后补做。会议结束时，实时链路把被实时覆盖的 chunk 标记为已覆盖（15 秒覆盖窗口），并把实时会议段镜像到 `audio_transcriptions`，让普通音频搜索也能看到同一段话。镜像按同设备、最近距离匹配 chunk，不是文本模糊匹配。没有实时转写时会议转写完全来自后台；没有音频时两条路径都没有结果。

来源与结果：音频来自输入/输出设备；会议转写段保存设备名、设备类型、provider/model、音频 chunk/文件路径和音频内秒偏移。会议转写是独立表，普通转写是另一张表，通过镜像和 chunk 关联；`meeting_id` 归属会议，`calendar_event_id` 只用于日历所有权，不在会议 JSON 投影里。speaker 可带 id/name，前端支持改名与重新分配，总结 Prompt 也会读取未命名 speaker 并在需要时写回。

证据：[M07](evidence/2026-11-26-batch-03/meetings-calendar.md#m07)、[M16](evidence/2026-11-26-batch-03/meetings-calendar.md#m16)、[M25](evidence/2026-11-26-batch-03/meetings-calendar.md#m25)。

### 用户声音训练与说话人身份

声音训练是用户显式提供身份的入口，不是新建一个独立录音器。用户在录音设置填写名字，点击 Train 后看到 30 秒倒计时；完成时，前端把“当前时间前 2 分钟至当前时间”交给原生命令，以覆盖早于对话框开始的音频 chunk。实际样本来自已有输入音轨转写，因此仍受音频采集模式、权限与是否已有输入录音限制。

原生命令拒绝空名字、禁用音频和并发训练。后台每 15 秒查询一次这段时间的音频搜索，最多 40 次；单次请求 `limit=50`，只提取 `device_type=Input` 的去重 chunk ID。首次找到 chunk 后，逐个调用 `/speakers/reassign`，带用户名字、`propagate_similar=true` 和 `scope=chunk`。它先校正选中 chunk 的归属，再按声音相似度规则传播，不是直接重命名整个原身份。

原生命令返回 `training started` 只确认任务已启动；完成、超时和逐 chunk 失败记录在后台日志。UI 的 “Voice training started” 更不能单独证明接受成功：前端没有检查 `commands.trainVoice` 返回的 `status`，封装返回 `{status:"error"}` 时仍会显示该成功提示；只有抛出的异常才进入失败提示。[A01](evidence/2026-11-29-batch-05/audio-environment.md#a01)

说话人上下文不只有名字：数据库还保存声音特征样本 `speaker_embeddings`、`speakers.centroid` 与 `embedding_count`，以及区分说话段落的 `diarization_segments` 和身份依据 `speaker_identity_evidence`。这些是用于匹配与修正的本地身份数据，不是用户身份真实无误的证明。重分配的相似传播会移动转写、会议段、特征样本、分段和身份依据的关联；不能把它理解为只改一行显示文字。[A02](evidence/2026-11-29-batch-05/audio-environment.md#a02)

说话人使用的两份 ONNX 模型已固定到旧方仓库的历史 commit，并在首次缓存使用与下载落盘前校验 size／SHA-256；校验在后台，通过前不提供路径，失败保留已有文件，正确内容的 ORT 加载错误不触发删除／重下。正确缓存不会重复下载，但首次启动可能等到下一次约 30 秒刷新才启用说话人识别；记忆化后不持续复验外部文件改写。这里只完成局部合成验证，内容身份不证明模型许可或识别质量；导出来源、LICENSE／NOTICE／归属及真实录音／平台验收仍缺证，见 [141 T012 验收](../../../specs/141-rebrand-cd/acceptance.md#t012-speaker-模型固定来源与运行期内容校验2026-12-03)。

### 自定义转写词表

录音设置的 Transcription Dictionary 支持添加、导入、删除词条，并提供替换词输入。后端录制配置将它保存为 `vocabularyWords`，每条后端结构为 `word` 与可选 `replace_with`；旧的字符串数组按只有 `word` 的词条兼容读取。

词表有两种不同作用：运行时把非空 `word` 加入实时会议的 keyterms；`TranscriptionSession` 在成功取得文字后，再按后端词条的 replacement 执行字符串替换。后者是识别结果后处理，不是模型确认的原话，也不是对历史转写的批量修订。[A03](evidence/2026-11-29-batch-05/audio-environment.md#a03)

**当前 UI 和后端的替换字段不一致。**前端保存的是 `replacement`，后端反序列化读取 `replace_with`，这条设置链没有字段转换。由 UI 新增的替换值不进入后端 replacement；普通 `word` 仍进入词表。后端使用 `replace_with` 的配置支持替换，但不能把该能力写成当前 UI 替换输入已完整接通。[A03](evidence/2026-11-29-batch-05/audio-environment.md#a03)

### 按应用排除系统音频

macOS 的应用音频排除以 bundle ID 为键，独立保存在 `~/.screenpipe/audio-exclusions.json`；`SCREENPIPE_AUDIO_EXCLUSIONS_PATH` 可覆盖路径。文件包含 `excluded_apps`，每项保存 `bundle_id` 和可选名称、图标。设置页在音频开启且 Process Tap 可用时展示此项；Apply 先写排除文件，再执行原有采集／服务重启流程。[A04](evidence/2026-11-29-batch-05/audio-environment.md#a04)

CoreAudio **全局 Process Tap** 读取列表，将 bundle ID 解析为运行中进程的 AudioObjectID，并在建立 tap 时排除。运行循环每 500 毫秒检查列表及解析集合，重建受 60 秒冷却限制；因此文件更新不等于所有后端立即生效。引擎遇到文件缺失、不可读、JSON 错误或形状错误时使用空排除列表；设置页读取错误则会显示错误。这不是屏幕应用过滤，不改变已有转写，也不等于从会议自动检测候选中排除该应用。输入麦克风及其他音频后端不由这条全局 tap 排除合同覆盖。[A04](evidence/2026-11-29-batch-05/audio-environment.md#a04)

## 存储与 API 投影

会议行 `MeetingRecord` 的 API 投影只有 `id`、`meeting_start`、`meeting_end`、`meeting_app`、`title`、`attendees`、`note`、`detection_source`、`created_at`。`calendar_event_id` 和 `end_reason` 在数据库/路由内部使用，不在这层对象里；列表查询也不选这两个字段。

会议转写段保存归属 `meeting_id`、来源 `source`/`provider`/`model`/`item_id`、设备、音频 `audio_transcription_id`/`audio_chunk_id`/`audio_file_path`/`audio_start_time_secs`、speaker 信息和文本/时间。

| 动作 | 路由 | 关键返回/字段 |
|---|---|---|
| 开始/停止/更新 | `POST /meetings/start`、`POST /meetings/stop`、`PUT /meetings/:id` | 会议对象；更新只改请求出现的字段 |
| 列表/单会/转写 | `GET /meetings`、`GET /meetings/:id`、`GET /meetings/:id/transcript` | 时间窗、`limit`/`offset`、`q`；转写段 |
| 总结/状态 | `POST /meetings/:id/summary`、`GET /meetings/:id/summary-status` | 合并进 note；状态机与错误类型 |
| 删除/合并/拆分 | `DELETE /meetings/:id` 等 | 删除行 / 保留最小 id / 新建拆分行 |
| 导出 | 导出路由或 Tauri 导出 | 会议 id 与时间窗二选一，输出 MP4 |

`q` 覆盖标题、参会人、note 和会议应用，不搜索转写正文。会议列表对象使用 `MeetingRecord` 字段，转写端点输出 camelCase（如 `capturedAt`、`deviceType`、`speakerId`、`audioChunkId`）。

证据：[M03](evidence/2026-11-26-batch-03/meetings-calendar.md#m03)、[M04](evidence/2026-11-26-batch-03/meetings-calendar.md#m04)、[M06](evidence/2026-11-26-batch-03/meetings-calendar.md#m06)、[M07](evidence/2026-11-26-batch-03/meetings-calendar.md#m07)、[M20](evidence/2026-11-26-batch-03/meetings-calendar.md#m20)。

## 笔记、总结与用户编辑
### 笔记

标题、参会人、note 走同一个串行保存队列；同一时间只有一个保存请求在飞，后到草稿覆盖排队草稿。最终调用 `PUT /meetings/:id`，只提交当前草稿字段；失败回到 UI 错误状态。会议结束后仍可编辑，恢复会议也复用同一路径。`note` 是纯文本字段，输入文本/编辑文件是服务端追加段落。

证据：[M22](evidence/2026-11-26-batch-03/meetings-calendar.md#m22)。
### 自动总结与服务端合并

内置 `meeting-summary` Pipe 标记为手动调度，但触发事件包含 `meeting_ended`；状态路由还要求 Pipe 启用且带该触发，才认为自动总结开启。会议结束时调度器运行 Pipe；Prompt 先读会议和会议转写，再按优先级读无障碍、parsed、OCR，读取未命名 speaker 和已连接应用，最后写总结。Prompt 明确要求会议转写是主要证据、屏幕文字不能否定可读语音、无有效语音时不保存拒绝式总结，常规总结不抓截图/不上传音视频/不调用导出。保存走 `POST /meetings/:id/summary`，与用户笔记 PUT 分开。

服务端识别 1–6 个 `#` 加 `Summary` 类标题：已有总结标题时从最后一个标题替换到结尾，否则追加；内联提到 Summary 的普通文本不算标题；空内容或拒绝式开头被拒绝。这样总结脚本不会覆盖用户前言。

证据：[M19](evidence/2026-11-26-batch-03/meetings-calendar.md#m19)、[M21](evidence/2026-11-26-batch-03/meetings-calendar.md#m21)。
### Finalizer、状态与手动运行

Finalizer 扫描“运行完成但 note 没有总结”的情况；已有总结则跳过，不复活用户已删除的总结。空转写标记 `nothing_to_summarize`；运行成功但保存丢失则有限重试，仍失败标记 `summary_not_saved`，前端显示重试入口。服务重启会重排中断运行，但持久化尝试次数不会重置预算。状态为 `Off`、`Idle`、`Pending`、`Running`、`Ready`、`Failed`；活跃会议总是 `Idle`；调度器派发宽限 90 秒，保存宽限 30 秒。摘要编辑与笔记编辑最终汇入同一 `note` 字段；手动运行总结会读取/更新 Pipe 配置，再调用 `/pipes/:slug/run`，参数带 `meeting_summary { meeting_id, meeting_end }`。

证据：[M19](evidence/2026-11-26-batch-03/meetings-calendar.md#m19)、[M20](evidence/2026-11-26-batch-03/meetings-calendar.md#m20)、[M22](evidence/2026-11-26-batch-03/meetings-calendar.md#m22)。

## 前端状态与失败

| 场景 | 现行状态/行为 |
|---|---|
| Coming up 未连接 | `not-connected`，提供连接入口；不是“没有会议” |
| Coming up 已连接但无事件 | `empty`，显示无 upcoming |
| Coming up 请求失败 | 有事件仍 ready；无连接先 not-connected；无事件且已连接源全失败才 error；其余 empty。catch 仅将 loading 改 error |
| 活动会议进行中 | Coming up 点击禁用，防止再开一个 |
| 会议列表无数据 | “还没有会议”空态；搜索时切换为“没有匹配结果” |
| 列表请求失败 | 错误文案 + 重试，不把错误伪装成空列表 |
| 启动时采集已停止 | `recording_stopped` 冲突 |
| 受限历史 | 403；转写/导出等受同一历史权限约束 |
| 总结关闭/等待/运行 | `Off` / `Pending` / `Running`；前端轮询 |
| 总结完成但无保存 | 宽限内保持 Running，超时转 Failed；`summary_not_saved` 有重试提示 |
| 空转写 | `nothing_to_summarize`，不生成拒绝式总结 |
| 转写面板 | 区分实时最终段和已保存后台段；实时行优先，后台补间隙 |
| 重跑转写/导出 | 活动会议中不可用；批量重跑/导出在结束后基于已保存音视频运行 |

证据：[M24](evidence/2026-11-26-batch-03/meetings-calendar.md#m24)、[M22](evidence/2026-11-26-batch-03/meetings-calendar.md#m22)、[M20](evidence/2026-11-26-batch-03/meetings-calendar.md#m20)、[M16](evidence/2026-11-26-batch-03/meetings-calendar.md#m16)。

## Agent/API 读取

- 引擎 HTTP 路由是会议数据的主要读取/操作面：列表、单会、转写、总结状态/写入、更新、删除、合并/拆分、导出。
- 会议列表默认 `limit=20`，支持时间窗和 `q`；`q` 不搜索转写正文。
- 会议对象不投影 `calendar_event_id`；Agent 若需日历关联，只能依赖会议字段自行匹配，或依赖 UI/服务端完成绑定。
- 内置 `meeting-summary` Prompt 是可核对的 Agent 工作流：会议 → 会议转写 → 音频搜索兜底 → 无障碍/parsed/OCR → speaker → 连接 → 保存 → 回读校验。
- 会议上下文 bundle 还读活动摘要和输入类搜索（用于剪贴板计数）；它是总结用整理材料，不是完整原始转写。
- 独立 MCP server 提供 `list-meetings`、`start-meeting`、`stop-meeting`、`get-meeting`、`update-meeting`。开始只透传 app/title/attendees，停止不带 body，不覆盖 HTTP 的恢复 id、日历绑定键、指定停止目标等全部参数。
- MCP `get-meeting` 先取得整份转写，再在客户端按 `transcript_offset` 截取最多 200 段、40,000 字符，并给出下一 offset；这是工具输出裁剪，不是服务端分页。`update-meeting` 走通用 PUT，可改 note，不自动使用总结合并端点保护用户前言。
- CLI 的 export（别名 `export-meeting`）可按会议 id 或时间窗导出；本批未完成全部会议 CRUD 的 CLI 映射。
- 上述入口还须叠加[共享控制](controls-lifecycle.md)；例如保护读取启用时 HTTP `/export` 整面返回 503，不能由路由或工具存在推出实际可用。

证据：[M03](evidence/2026-11-26-batch-03/meetings-calendar.md#m03)、[M21](evidence/2026-11-26-batch-03/meetings-calendar.md#m21)、[M25](evidence/2026-11-26-batch-03/meetings-calendar.md#m25)、[M28](evidence/2026-11-26-batch-03/meetings-calendar.md#m28)。

## 暂停与删除
### 暂停

- 停止采集后，启动会议得到 `recording_stopped`；进行中的会议按停止/自动结束收尾。
- 关闭自动检测：不再自动开始；按 UI 说明，实时会议笔记、智能录制和 `meetings-only` 采集也停止。
- 关闭实时会议笔记：会议仍可开始和记录，但不再请求实时转写；后台转写仍按采集/转写模式工作。
- 音频模式改为 `disabled`：不再采集音频；已有会议记录和转写不删除。
- 日历暂停在来源侧：原生授权、Google 断开、ICS 禁用/删除；不删除已发生的会议。

证据：[M08](evidence/2026-11-26-batch-03/meetings-calendar.md#m08)、[M23](evidence/2026-11-26-batch-03/meetings-calendar.md#m23)、[C15](evidence/2026-11-26-batch-03/meetings-calendar.md#c15)。
### 删除会议

审阅路径：UI 确认删除（提示“笔记和转写永久删除”）→ `DELETE /meetings/:id` → 数据库 `delete_meeting` → 会议行删除，会议转写表通过 `meeting_id` 外键 `ON DELETE CASCADE` 删除。本批没有看到显式删除音频 chunk/文件、屏幕帧、导出 MP4 或 Pipe 执行历史的代码路径，因此不能把“删除会议”推断为全部清除。

合并保留最小 id，起止时间取并集，参会人取并集，note 按时间拼接，其他会议行删除；本批没有看到转写段重排到幸存会议。拆分保留原会议元数据并缩短结束时间，新建 `detection_source=split` 的会议；本批没有看到转写段按时间重新归属。

证据：[M04](evidence/2026-11-26-batch-03/meetings-calendar.md#m04)、[M18](evidence/2026-11-26-batch-03/meetings-calendar.md#m18)、[M22](evidence/2026-11-26-batch-03/meetings-calendar.md#m22)。

### 声音身份、词表与音频排除的清理边界

这些对象与会议行分开管理：

| 对象／操作 | 已确认范围 | 清理边界 |
|---|---|---|
| 删除会议 | 删除会议及会议转写 | 不调用声音身份删除，也不清转写词表和应用音频排除文件 |
| `/speakers/delete` | 事务内删除该 speaker 的普通转写、声音特征样本与身份行，再清普通转写不再引用的候选 chunk | handler 在事务成功后尽力删符合条件的音频文件；失败仅记日志；这不是仅“忘记声音特征”的操作 |
| 身份外键 | `speaker_identity_evidence` 随 speaker 删除级联；`diarization_segments.speaker_id` 删除后设为空 | 分段与身份依据还受音频 chunk 的级联约束；不能承诺一次删除覆盖全部文本副本和媒体 |
| 删除词条／排除应用 | 改后续运行配置或全局 tap 排除集合 | 不重新识别、改写或删除既有转写；不会撤回已经进入笔记、总结和模型上下文的文字 |

声音训练没有独立的“撤销本次训练”记录；它调用现有 chunk 重分配和相似传播。本文确认上述代码与外键，不把它升级为完整声纹遗忘保证。声音身份删除、共用音频文件及所有引用表的组合效果没有运行验收。[A02](evidence/2026-11-29-batch-05/audio-environment.md#a02)、[A05](evidence/2026-11-29-batch-05/audio-environment.md#a05)

## 代码归属与测试

| 职责 | 模块 |
|---|---|
| 会议 HTTP 路由 | `crates/screenpipe-engine/src/routes/meetings.rs` |
| 总结状态路由 | `crates/screenpipe-engine/src/routes/meeting_summary_status.rs` |
| 自动检测 | `crates/screenpipe-engine/src/meeting_watcher/`（`audio_process`、`ui_scan`、`shared`） |
| 会议数据库 | `crates/screenpipe-db/src/db/meetings.rs`、`crates/screenpipe-db/src/types.rs` |
| 总结合并/恢复 | `crates/screenpipe-engine/src/meeting_summary/` |
| 实时会议流 | `crates/screenpipe-audio/src/meeting_streaming/` |
| 录音/转写调度 | `crates/screenpipe-audio/src/core/`、`crates/screenpipe-audio/src/audio_manager/` |
| 声音训练与身份 | App 的 `components/settings/hooks/use-voice-training.ts`、`src-tauri/src/voice_training.rs`；engine 的 `routes/speakers.rs`；db 的 `db/speakers.rs`；模型供给与校验为 `crates/screenpipe-audio/src/speaker/models.rs`、`crates/screenpipe-audio/src/models/download.rs` |
| 转写词表 | `crates/screenpipe-config/src/recording.rs`、engine 的 `recording_config.rs`；audio 的 `transcription/engine.rs` |
| 应用音频排除 | App 的 `src-tauri/src/audio_exclusions.rs`；audio 的 `core/process_tap/macos.rs` |
| 会议 UI | `apps/screenpipe-app-tauri/components/meeting-notes/`、`app/(main)/home/page.tsx` |
| 设置与默认值 | `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`components/settings/recording-settings.tsx` |
| 总结 Prompt | `crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md` |

引擎侧测试覆盖 finalizer 恢复预算/保存恢复/空转写/丢失保存、日历单所有权、实时覆盖与镜像、会议事件阈值；前端有 `meeting-summary-lifecycle`、`meeting-summary-run`、`note-save-queue`、`coming-up`、`past-meetings` 等测试。本批**静态未运行**任何测试；“存在测试”不等于“当前改动已通过”。

证据：[M26](evidence/2026-11-26-batch-03/meetings-calendar.md#m26)。

## 限制与未闭合

- 删除传播：会议行 + 转写级联以外的音频、帧、导出物和 Pipe 执行历史，本批未逐项确认；不要把“删除会议”理解为“删除所有派生数据”。
- 合并/拆分：没有看到转写段重排；这是需专项确认的边界，不是已保证的“不会丢段/不会错配”。
- 实时段的来源字面值、provider 失败后的具体落盘状态、多引擎并发：只做静态主路径，未运行验证。
- MCP 主要会议工具已核对，但没有覆盖 HTTP 的全部参数；CLI 仅补核媒体导出，未完成所有会议 CRUD 映射。
- 日历绑定在“多个候选、房间同名、URL 变体”上的最终行为只确认主窗口和“无法唯一确定则不绑定”的方向，完整组合未穷举。
- 原生/Google/ICS 的完整错误码与 UI 文案矩阵未穷举；系统权限、TCC、真实音频设备和云端 Provider 行为未运行验证。
- 声音训练成功率、误归属传播、声音身份删除与媒体清理没有运行验收；30 秒 UI 倒计时和 `training started` 都不是成功证明。
- 词表 UI 的 `replacement` 与后端 `replace_with` 未对齐；本文登记现状，不修改产品代码。应用音频排除只确认 macOS 全局 Process Tap 路径，不外推其他后端。

这些边界不影响当前主链的可解释性，但会影响“能否承诺完全不丢数据、覆盖所有会议应用”的说法。后续若要提升状态，需要逐项补运行证据。
