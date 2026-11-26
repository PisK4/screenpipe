# 会议与日历上下文证据（batch-03）

- 仓库：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe`
- worktree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature-user-context-inventory`
- 基线：`75133e3e37ff6157fbe3511f182074cbb4b600d3`
- 核对日期：2026-11-26
- 对应文档：`docs/features/user-context/meetings.md`、`docs/features/user-context/calendar-context.md`

## 方法说明

- **亲读**：本批完整读过相关函数体、结构体或成段实现；结论可直接按行号复核。
- **定位**：只通过 `rg` 或局部片段定位到入口/字段，未逐行读完整实现；用于指出代码归属和下一跳。
- **未闭合**：静态路径上没有找到明确实现，或本批没有读完，不能升级为结论。
- **静态未运行**：没有启动 App、引擎、构建或产品测试，也没有访问网络；所有运行期行为描述均来自源码静态阅读。
- 行号对应上述基线 commit；仓库后续改动会使行号漂移，模块路径才是稳定入口。

## 实际执行的静态检查

```bash
rg --files | rg -i "meeting|calendar"
rg -n 'struct StartMeetingRequest|fn start_meeting_handler|fn stop_meeting_handler|fn update_meeting_handler|fn delete_meeting_handler|fn merge_meetings_handler|fn split_meeting_handler|fn export_handler' crates/screenpipe-engine/src/routes/meetings.rs
rg -n 'fn (insert_meeting_with_calendar|bind_calendar_event|end_meeting|mark_chunks_covered_by_live|mirror_live_meeting_to_audio_transcriptions|delete_meeting|update_meeting|merge_meetings|split_meeting)' crates/screenpipe-db/src/db/meetings.rs
rg -n 'TRIVIAL_MEETING|CALENDAR_JOIN_LEAD|CALENDAR_EXACT_URL|STICKY_PROCESS_WINDOW|ENDING_GRACE|LIVE_COVERAGE_WINDOW_SECS' crates/screenpipe-engine/src/meeting_watcher crates/screenpipe-audio/src/meeting_streaming
rg -n 'meetingLiveTranscriptionEnabled|audioCaptureMode|transcriptionMode|appendTypedTextToMeetingNote|meetingSummaryPipeSlug' apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx
rg -n '/meetings/start|/meetings/stop|/meetings/\$\{|calendar_event_id|summary-status|retranscribe' apps/screenpipe-app-tauri/components/meeting-notes apps/screenpipe-app-tauri/app/\(main\)/home/page.tsx
rg -n 'from_secs|calendar_events|snapshot|ics_calendars|meeting-reminders|Full Access' apps/screenpipe-app-tauri/src-tauri/src/calendar.rs apps/screenpipe-app-tauri/src-tauri/src/calendar apps/screenpipe-app-tauri/src-tauri/src/google_calendar.rs apps/screenpipe-app-tauri/src-tauri/src/ics_calendar.rs
rg -n '/connections/calendar|/connections/ics-calendar|/connections/google-calendar|ON DELETE CASCADE|meeting_transcript_segments' crates/screenpipe-engine/src/connections_api.rs crates/screenpipe-db/src/migrations
```

以下所有检查均为只读；没有执行任何产品或测试命令。

## 会议与简要音频（UC-04 / UC-03）

### M01 用户入口与请求结构

<a id="m01"></a>

- 结论：Home 的会议按钮把“开始/停止”直接映射到 `POST /meetings/start` 与 `POST /meetings/stop`；开始可带标题、参会人、恢复会议 id 和日历事件键，停止可带 `append_typed_text`。
- 证据：`apps/screenpipe-app-tauri/app/(main)/home/page.tsx:811`（会议状态 websocket）、`:852`（`toggleMeeting`）、`:858`（stop 调用）、`:863`（`append_typed_text`）、`:912`（`calendar_event_id`）、`:913`（start 调用）；`crates/screenpipe-engine/src/routes/meetings.rs:67`（`StartMeetingRequest`）、`:110`（`StopMeetingRequest`）、`:29`（`UpdateMeetingRequest`）。
- 方法：入口与请求结构为亲读；Home 调用点为定位。

### M02 开始、停止与更新端点

<a id="m02"></a>

- 结论：`start_meeting_handler` 负责恢复/采用/新建、单活动会议、日历抢占和 `meeting_started`；`stop_meeting_handler` 负责校验、结束并发出 `meeting_ended`；`update_meeting_handler` 只更新请求中出现的字段。
- 证据：`crates/screenpipe-engine/src/routes/meetings.rs:865`（开始）、`:1105`（停止）、`:683`（更新）。
- 方法：亲读。

### M03 列表、详情、转写与历史访问

<a id="m03"></a>

- 结论：列表支持开始/结束时间、`limit`/`offset` 和 `q` 搜索；转写有独立端点；受限历史会返回 403。
- 证据：`crates/screenpipe-engine/src/routes/meetings.rs:338`（列表）、`:641`（转写）、`:215`（历史访问检查）、`:262`（活动状态解析）。
- 方法：亲读。

### M04 删除、批量删除、合并、拆分与导出

<a id="m04"></a>

- 结论：单删/批删走独立的数据库删除；合并保留最小 id、删除其余会议；拆分在原会议之后创建新行；导出以会议 id 或时间窗二选一。
- 证据：`crates/screenpipe-engine/src/routes/meetings.rs:668`（单删）、`:773`（批删）、`:803`（合并）、`:825`（拆分）、`:1306`（导出）；`crates/screenpipe-db/src/db/meetings.rs:1469`（合并实现）、`:1617`（拆分实现）。
- 方法：亲读。

### M05 启动冲突、恢复与日历抢占

<a id="m05"></a>

- 结论：开始端点会处理采集停止冲突 `recording_stopped`、恢复指定 id、采用已检测会议、空白字段补全和日历事件抢占；数据库用唯一的日历事件索引兜底“一个日历事件只描述一个会议”。
- 证据：`crates/screenpipe-engine/src/routes/meetings.rs:865`（开始流程）、`:84`（日历抢占）；`crates/screenpipe-db/src/db/meetings.rs:45`（带日历插入）、`:66`（指定时间插入）、`:184`（原子绑定）。
- 方法：亲读。

### M06 会议对象与 API 投影

<a id="m06"></a>

- 结论：`MeetingRecord` 只包含 id、起止时间、应用、标题、参会人、note、检测来源和创建时间；`calendar_event_id`、`end_reason` 不在这层 JSON 投影里。
- 证据：`crates/screenpipe-db/src/types.rs:433`（字段到 `:443`）；`crates/screenpipe-db/src/db/meetings.rs:624`（列表查询不选日历键/结束原因）、`:22`（`end_reason` 说明）。
- 方法：亲读。

### M07 会议转写段

<a id="m07"></a>

- 结论：会议转写是独立表/结构体，带来源、provider/model、设备、音频 chunk/文件、秒偏移、speaker 和文本；它不是 `audio_transcriptions` 的别名。
- 证据：`crates/screenpipe-db/src/types.rs:445`（`MeetingTranscriptSegment`，字段到 `:468`）；`crates/screenpipe-db/src/migrations/20260514000000_create_meeting_transcript_segments.sql:9`（建表）。
- 方法：结构体亲读；迁移为定位。

### M08 检测器选择与采集停止

<a id="m08"></a>

- 结论：macOS/Windows 默认走音频进程检测，可用 `SCREENPIPE_MEETING_DETECTOR` 覆盖（连字符/下划线、大小写不敏感）；采集停止状态会阻止或结束检测。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/mod.rs:53`（启动）、`:103`（默认与覆盖说明）、`:106`（环境变量读取）、`:166`（`ui-scan` 覆盖）、`:35`（`CAPTURE_STOPPED`）。
- 方法：亲读。

### M09 音频进程检测时序

<a id="m09"></a>

- 结论：检测循环只在有采集会话时推进；手动会议优先；候选需要确认窗口，结束后有宽限；日历快照只保留非全天事件。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/audio_process/mod.rs:47`（sticky 4 秒）、`:56`（候选确认 1 秒）、`:57`（结束宽限 20 秒）、`:67`（活动轮询 1 秒）、`:68`（空闲轮询 5 秒）、`:181`（订阅 `calendar_events`）、`:207`（过滤全天）、`:344`（房间身份）、`:346`（日历边界）。
- 方法：亲读。

### M10 进程、浏览器与忽略规则

<a id="m10"></a>

- 结论：浏览器会议必须能解析出受支持的会议平台；解析依据可来自 AX、当前标签页 URL 或历史帧证据；无法解析的浏览器不会直接启动；自身进程、忽略列表和特定消息/语音便签场景会被过滤。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/audio_process/resolve.rs:11`（忽略词）、`:42`（AX 仅用于归因阶段）、`:86`（浏览器集合）、`:98`（AX 候选）、`:108`（未归因标签页）、`:227`（数据库浏览器证据）、`:269`（进程解析与忽略）。
- 方法：亲读。

### M11 UI scan 后备

<a id="m11"></a>

- 结论：UI scan 是另一条检测路径；它以屏幕/AX 为主，音频或日历只用于续命；近期会议可合并/重开，但明确停止的会议不会被重新打开。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/ui_scan/lifecycle.rs:182`（音频/日历 keepalive）、`:225`（日历活动）、`:290`（插入/补全/重开）、`:301`（显式停止过滤）、`:329`（重开）。
- 方法：亲读。

### M12 日历信号与绑定窗口

<a id="m12"></a>

- 结论：日历事件不单独启动会议；它参与会议绑定、活动续命和房间边界。精确会议 URL 的绑定窗口更宽（开始前 10 分钟/结束后 10 分钟），纯时间匹配只在开始前 3 分钟窗口内；全天事件被过滤；多个候选无法唯一确定时不绑定。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/shared/calendar.rs:50`（3 分钟）、`:54`（精确 URL 10 分钟）、`:58`（结束后 10 分钟）、`:164`（URL 身份）、`:228`（时间匹配窗口）、`:242`（精确 URL 开始窗口）、`:244`（精确 URL 结束宽限）、`:290`（过滤全天）、`:383`（绑定解析）、`:460`（活动日历事件）、`:615`（边界跨越）。
- 方法：亲读。

### M13 启动、采用、房间切换与关机

<a id="m13"></a>

- 结论：检测器启动时解析日历绑定并开始/采用会议；房间切换会结束旧会议并启动新会议；关机结束不带用户输入文本；结束会发出状态和 `meeting_ended`。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/audio_process/lifecycle.rs:309`（结束事件/状态）、`:346`（关机结束）、`:377`（应用启动）、`:524`（EndMeeting）、`:549`（RoomChanged）、`:576`（房间切换结束并新建）。
- 方法：亲读。

### M14 自动结束

<a id="m14"></a>

- 结论：`meeting_auto_end_requested` 是独立的结束信号；实时音频会话在长时间无活动或超过最大会话时长后会请求自动结束。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/audio_process/events.rs:75`（处理自动结束）、`:91`（结束调用）；`crates/screenpipe-audio/src/meeting_streaming/controller.rs:40`（15 分钟无音频）、`:41`（2 小时上限）、`:828`（请求条件）、`:968`（触发）。
- 方法：亲读。

### M15 结束事件、用户输入/编辑文件与孤儿会议

<a id="m15"></a>

- 结论：`meeting_ended` 载荷带会议 id、结束时间、时长、转写段数和 `skip_pipes`；小于 10 秒一律跳过 Pipe，小于 60 秒且零转写段也跳过；用户输入文本与编辑文件只在会议首次结束时追加；重启后可关闭孤儿会议。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/shared/events.rs:17`（60 秒）、`:19`（10 秒）、`:35`（事件数据）、`:55`（跳过判定）；`crates/screenpipe-db/src/db/meetings.rs:267`（输入文本）、`:339`（编辑文件）、`:386`（追加并结束）、`:470`（孤儿会议）、`:460`（重开）。
- 方法：亲读。

### M16 实时段、后台抑制与结束镜像

<a id="m16"></a>

- 结论：实时会议转写有独立的最终段落库；实时会话会抑制后台转写；会议结束时标记被实时覆盖的音频 chunk，并把实时转写镜像到 `audio_transcriptions`，覆盖窗口 15 秒。
- 证据：`crates/screenpipe-audio/src/meeting_streaming/controller.rs:47`（15 秒覆盖窗口）、`:516`（标记覆盖）、`:544`（镜像）、`:608`（写实时段）、`:733`（按是否有实时转写设置后台抑制）、`:771`（开启抑制）、`:785`（解除抑制）；`crates/screenpipe-db/src/db/meetings.rs:878`（标记覆盖）、`:945`（镜像）。
- 方法：亲读。

### M17 音频模式与转写调度

<a id="m17"></a>

- 结论：用户侧音频模式有 `always`、`meetings-only`、`disabled`；转写模式映射到实时或批量。会议实时转写只在启用且 provider 就绪时工作；批量转写会在音频会话期间延迟并在结束后补做。
- 证据：`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:640`（实时转写默认开）、`:657`（默认 meetings-only）、`:730`（默认批量）；`crates/screenpipe-engine/src/recording_config.rs:319`（转写模式映射）、`:323`（音频模式映射）、`:327`（会议流配置）；`crates/screenpipe-audio/src/core/run_record_and_transcribe.rs:111`（实时/批量说明）；`crates/screenpipe-audio/src/audio_manager/manager.rs:122`（meetings-only 等待）、`:215`（旧暂停字段说明）、`:583`（reconciliation）。
- 方法：亲读。

### M18 删除范围与转写级联

<a id="m18"></a>

- 结论：单删最终调用 `delete_meeting`；会议转写表以 `meeting_id` 外键 `ON DELETE CASCADE` 关联。静态可见的删除路径没有显式清理音频 chunk/文件、屏幕帧、导出物或 Pipe 执行历史。
- 证据：`crates/screenpipe-db/src/db/meetings.rs:1377`（删除实现）；`crates/screenpipe-db/src/migrations/20260514000000_create_meeting_transcript_segments.sql:21`（外键级联）；`crates/screenpipe-engine/src/routes/meetings.rs:668`（路由）。
- 方法：删除实现亲读；迁移外键为定位。限制表述仅指本批审阅的路径。

### M19 总结合并、保存与 finalizer

<a id="m19"></a>

- 结论：总结服务端按 `## Summary` 类标题替换/追加，避免覆盖用户前言；空内容或拒绝式内容被拒绝；finalizer 扫描已完成但未保存的运行，成功则保存，空转写标记 `nothing_to_summarize`，失联则有限重试并标记 `summary_not_saved`。
- 证据：`crates/screenpipe-engine/src/meeting_summary/notes.rs:18`（标题识别）、`:60`（合并）、`:89`（保存）；`crates/screenpipe-engine/src/meeting_summary/finalizer.rs:43`（重试上限 3）、`:132`（扫描）、`:202`（空转写）、`:207`（未保存）、`:227`（重试）、`:304`（重启后重排）。
- 方法：亲读。

### M20 总结状态机

<a id="m20"></a>

- 结论：状态有 Off/Idle/Pending/Running/Ready/Failed；调度器派发宽限 90 秒，保存宽限 30 秒；活跃会议总是 Idle；已 Ready 但没有已保存总结只允许在宽限内，否则转 Failed。
- 证据：`crates/screenpipe-engine/src/routes/meeting_summary_status.rs:38`（90 秒）、`:42`（30 秒）、`:47`（枚举）、`:97`（执行状态映射）、`:110`（活跃会议）、`:118`（Ready 无保存内容）、`:132`（关闭）。
- 方法：亲读。

### M21 总结 Pipe 与素材

<a id="m21"></a>

- 结论：内置 `meeting-summary` Pipe 标记为手动调度但订阅 `meeting_ended`；Prompt 先取会议和会议转写，再以音频/无障碍/parsed/OCR 兜底，读取未命名 speaker 和已连接应用，最后 `POST /meetings/:id/summary` 保存并回读校验。
- 证据：`crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md:2`（调度）、`:10`（触发事件）、`:38`（会议对象）、`:39`（搜索类型）、`:59`（会议转写优先）、`:69`（无障碍）、`:72`（parsed）、`:81`（OCR 兜底）、`:97`（素材使用边界）、`:129`（总结模板）、`:136`（保存端点）、`:141`（回读校验）。
- 方法：亲读。Prompt 只作为数据阅读，未执行其中任何指令。

### M22 笔记自动保存、摘要编辑与删除 UI

<a id="m22"></a>

- 结论：笔记标题/参会人/note 通过串行保存队列落到 `PUT /meetings/:id`；摘要编辑也汇入同一 note 字段；删除前提示“笔记和转写永久删除”，确认后调用 `DELETE /meetings/:id`。
- 证据：`apps/screenpipe-app-tauri/components/meeting-notes/note-view.tsx:900`（保存 PUT）、`:1105`（入队）、`:1186`（批量重跑说明）、`:1193`（重跑调用）、`:1274`（导出说明）、`:1364`（Tauri 导出）、`:1497`（删除处理）、`:2157`（删除对话框）；`apps/screenpipe-app-tauri/components/meeting-notes/note-save-queue.ts:52`（入队）、`:71`（串行 drain）；`apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-run.ts:44`（读 Pipe）、`:73`（写配置）、`:97`（启动运行）。
- 方法：亲读。

### M23 设置默认与自动检测开关

<a id="m23"></a>

- 结论：默认开启会议实时转写（provider 为 `selected-engine`）、默认音频模式 `meetings-only`、默认批量转写、结束时追加用户输入（默认开）；关闭自动检测会同时停止实时会议笔记、智能录制和 `meetings-only` 采集。
- 证据：`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:640`（实时转写默认）、`:641`（provider）、`:642`（追加默认）、`:657`（音频模式）、`:730`（批量）、`:731`（总结 Pipe slug）、`:1090`（音频模式不反向补写）；`apps/screenpipe-app-tauri/components/settings/recording-settings.tsx:2625`（音频模式说明）、`:3170`（实时笔记）、`:3195`（开关）、`:3220`（追加说明）、`:3234`（自动检测）、`:3280`（关闭连带影响）。
- 方法：亲读。

### M24 Home、Coming up 与列表状态

<a id="m24"></a>

- 结论：Coming up 有点击开始、无事件、未连接、错误等状态；活动会议时按钮禁用；会议列表有真空态、搜索无结果、错误重试；点击日历事件会以日历绑定键开始会议。
- 证据：`apps/screenpipe-app-tauri/components/meeting-notes/coming-up.tsx:25`（状态类型）、`:196`（刷新禁用）、`:247`（活动会议禁用）、`:278`（点击开始）；`apps/screenpipe-app-tauri/components/meeting-notes/index.tsx:156`（列表请求）、`:206`（单会议请求）、`:441`（重叠日历补全）、`:543`（从头开始）；`apps/screenpipe-app-tauri/components/meeting-notes/list-view.tsx:84`（空态抑制）、`:131`（错误）、`:161`（空态）、`:384`（无会议标题）。
- 方法：亲读。

### M25 会议相关上下文 bundle

<a id="m25"></a>

- 结论：会议上下文会拉活动摘要（关闭 memories/snippets/recording/guidance）、输入类搜索（剪贴板计数）、会议转写；总结 Prompt 再以转写为主、音频搜索兜底，并把 speaker 名称写回。
- 证据：`apps/screenpipe-app-tauri/lib/utils/meeting-context.ts:244`（活动摘要）、`:269`（输入搜索）、`:431`（总结 Prompt）、`:523`（转写段渲染）；`crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md:44`（未命名 speaker）、`:62`（会议转写接口）、`:103`（speaker 命名优先级）、`:116`（更新 speaker）。
- 方法：亲读。

### M26 现有测试（静态未运行）

<a id="m26"></a>

- 结论：会议相关路径有前端单元/组件测试和引擎侧 finalizer/日历绑定测试；本批只读未运行。
- 证据：`apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-lifecycle.test.ts`（定位）、`meeting-summary-run.test.ts`（定位）、`note-save-queue.test.ts`（定位）、`coming-up.test.tsx`（定位）、`past-meetings.test.tsx`（定位）；`crates/screenpipe-engine/src/meeting_summary/finalizer.rs:470`（恢复预算测试）、`:496`（保存恢复测试）；`crates/screenpipe-engine/src/routes/meetings.rs:1443`（日历单所有权测试）。
- 方法：定位；**静态未运行**。

### M27 未闭合（会议）

<a id="m27"></a>

- 删除传播到音频 chunk/文件、屏幕帧、导出物、Pipe 执行历史：本批只确认会议行删除与转写级联，未逐项确认所有派生数据。
- 合并/拆分是否重新归属转写段：本批未看到显式重排逻辑，未升级为“绝不重排”的结论。
- 实时转写段 `source` 的精确字面值：前端按 `"live"` 判定，数据库字段为字符串；未在写入处逐行确认所有来源值。
- MCP 主要会议工具已在 M28 补核；CLI 只补核 export/export-meeting，全部 CRUD 的 CLI 映射仍未完成。
- 原生日历发布器是否读取 `calendarUserDisconnected`：本批静态路径未找到读取点，需专项确认。
- Google/ICS 完整错误码矩阵、提醒调度的全部状态：本批只覆盖主路径与已读测试。
- 真实运行、权限提示、系统音频/麦克风行为：未运行，不能据此下结论。

### M28 MCP 会议映射与路径字段补核

<a id="m28"></a>

- `packages/screenpipe-mcp/src/index.ts:1139-1182` — **主线程亲读**。`list-meetings` 规范化时间后请求 `/meetings`，列表 note 预览截为 200 字符；空结果提供关键词与时间窗提示。
- `packages/screenpipe-mcp/src/index.ts:1549-1651` — **主线程亲读**。工具包含 `start-meeting`、`stop-meeting`、`get-meeting`、`update-meeting`。开始只发 app/title/attendees；停止无 body。get 先取完整转写，再按非负 offset 在客户端裁剪，最多 200 段、40,000 字符并输出续取 offset。update 透传 title/attendees/note/meeting_app/meeting_start/meeting_end 到通用 PUT，不调用 summary 合并端点。
- `crates/screenpipe-engine/src/cli/mod.rs:270-385` — **主线程亲读**。该命令定义段含 Export 与 `export-meeting` 别名，按 meeting id 或起止时间导出；本段没有覆盖全部 CLI 命令，不能作为完整 CRUD 不存在的证明。
- `crates/screenpipe-db/src/db/meetings.rs:335-387` — **主线程亲读**。`get_meeting_edited_files` 查询会议时间窗内非空 `frames.document_path`，DISTINCT 去重、排序、LIMIT 200。`files edited during meeting` 是现行标题，不证明编辑、保存或文件写入。
- 全局 HTTP export 准入另见 [G05](controls-lifecycle.md#g05)；未运行 MCP、CLI 或导出。

## 日历上下文（UC-07）

### C01 提供方与用户配置入口

<a id="c01"></a>

- 结论：macOS 原生日历、Google Calendar OAuth、ICS/webcal 订阅是三条独立来源；设置卡片分别负责授权/连接/测试/断开/启停。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/calendar.rs:64`（原生状态）、`:227`（授权状态）、`:315`（当前会议）；`apps/screenpipe-app-tauri/components/settings/apple-calendar-card.tsx:61`（状态）、`:139`（连接）、`:159`（断开/重置）；`google-calendar-card.tsx:70`（状态）、`:194`（断开）；`ics-calendar-card.tsx:58`（读取条目）、`:66`（保存条目）、`:81`（测试 URL）、`:121`（即将开始）。
- 方法：设置卡片为定位；原生入口为亲读。

### C02 原生授权、读取与当前会议

<a id="c02"></a>

- 结论：原生发布器默认回看 1 小时、前看 2 小时；读取需要 Full Access 或本次会话已获授权；没有授权时发布空快照；读取失败保留上一份快照。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/calendar.rs:270`（窗口参数）、`:277`（默认 1/2 小时）、`:350`（发布循环）、`:353`（空列表/无授权也发布）、`:354`（失败保留）、`:360`（启动）、`:369`（60 秒间隔）、`:378`（本次会话授权）、`:383`（Full Access 判断）。
- 方法：亲读。

### C03 快照、缓存与事件总线

<a id="c03"></a>

- 结论：日历总线传的是“完整快照”而非增量；每个来源保留最近一次列表，空的原生刷新不会清掉 ICS/Google；每次替换后通过 watch 与 `calendar_events` 事件总线发布合并结果；测试覆盖空刷新、来源顺序、单源编辑/删除和断开。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/calendar/snapshots.rs:4`（完整快照/来源保留）、`:56`（watch）、`:66`（replace）、`:78`（发布）、`:87`（合并）、`:92`（事件总线）；测试 `:125`（空原生保留 ICS）、`:171`（单源替换）、`:186`（断开单源）。
- 方法：亲读。

### C04 Google 轮询与账户快照

<a id="c04"></a>

- 结论：Google 发布器启动延迟 10 秒，正常 60 秒轮询，未连接时 15 分钟；通过本地 `/connections/google-calendar/events` 以 `account_snapshots=true` 取多账户快照；失败账户保留上一份，健康账户继续；来源键对账户邮箱做哈希。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/google_calendar.rs:20`（60 秒）、`:27`（未连接 15 分钟）、`:28`（启动延迟）、`:69`（启动）、`:80`（间隔切换）、`:126`（来源键）、`:136`（账户快照合并）、`:158`（失败保留说明）、`:169`（本地请求 URL）、`:202`（事件投影）。
- 方法：亲读。

### C05 ICS 轮询与逐订阅保留

<a id="c05"></a>

- 结论：ICS 发布器每 600 秒轮询，抓取回看 1 小时/前看 48 小时；每个订阅独立保留最近成功快照，HTTP 失败不清空该订阅，空列表是有效快照；`webcal://` 会转成 `https://`。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/ics_calendar.rs:56`（抓取解析）、`:62`（webcal 转换）、`:95`（逐源保留）、`:127`（启动）、`:144`（1/48 小时）、`:153`（发布）、`:161`（600 秒）；测试 `:304`（空 feed 与 HTTP 失败区分）、`:358`（多 feed 去重）。
- 方法：亲读。

### C06 ICS 配置的共享落盘

<a id="c06"></a>

- 结论：ICS 订阅由 App 写入 `store.bin` 的 `ics_calendars` 键；引擎用同一个文件读取，必要时用 keychain 解密 `SPSTORE1` 内容；因此 UI 与 HTTP 路由看到同一份订阅配置。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/store.rs:2925`（`IcsCalendarEntry`）、`:2932`（设置结构）、`:2942`（读取 key）、`:2951`（写入 key）；`crates/screenpipe-connect/src/ics_calendar.rs:50`（`SPSTORE1`）、`:126`（`store.bin`）、`:131`（解析 `ics_calendars`）。
- 方法：亲读。

### C07 引擎侧连接列表与原生路由

<a id="c07"></a>

- 结论：`/connections` 汇总原生日历、ICS 和 Google 的可用/连接状态；原生事件与状态分别有 `/connections/calendar/events` 和 `/connections/calendar/status`；Linux 无原生集成，属于预期不可用。
- 证据：`crates/screenpipe-engine/src/connections_api.rs:445`（原生可用性）、`:454`（连接描述）、`:460`（ICS 设置读取）、`:479`（ICS 条目）、`:781`（日历路由注释）、`:856`（原生事件）、`:873`（原生状态）、`:963`（平台分支）、`:3665`（路由注册）。
- 方法：亲读集合列表/路由段；平台细节为定位。

### C08 引擎侧 ICS/Google 路由与断开

<a id="c08"></a>

- 结论：ICS 有状态与事件路由，从共享 store 读取；Google 有状态/事件/断开路由，事件经过 OAuth token 与 Google Calendar API；断开删除 OAuth 令牌。
- 证据：`crates/screenpipe-engine/src/connections_api.rs:999`（ICS 状态）、`:1027`（ICS 事件）、`:1054`（ICS 抓取）、`:1152`（Google 状态）、`:1210`（Google 事件）、`:1267`（账户实例）、`:1619`（Google 断开）；`crates/screenpipe-connect/src/ics_calendar.rs:373`（共享抓取实现）。
- 方法：亲读。

### C09 Google 事件投影与参考提醒

<a id="c09"></a>

- 结论：Google 事件 JSON 包含全天标记、会议 URL、日历名、参会人，以及 `excludeFromMeetingDetection`；个人参考提醒（有会议链接但本身不是会议）在发布/会议检测中被排除。
- 证据：`crates/screenpipe-engine/src/connections_api.rs:1467`（事件 JSON）、`:1478`（全天）、`:1488`（会议 URL）、`:1499`（参考提醒排除标记）、`:1548`（参考提醒判定）；`apps/screenpipe-app-tauri/src-tauri/src/google_calendar.rs:202`（投影）、`:247`（参考提醒测试）。
- 方法：亲读。

### C10 日历到会议的绑定与所有权

<a id="c10"></a>

- 结论：绑定键优先用会议 URL 身份；没有可用 URL 时用标题+起止时间的纯时间键；纯时间只在开始前 3 分钟窗口内，精确 URL 还覆盖开始前 10 分钟和结束后 10 分钟；一个日历事件只能由一个会议持有，数据库原子抢占并有唯一索引兜底。
- 证据：`crates/screenpipe-engine/src/meeting_watcher/shared/calendar.rs:50`（时间窗口）、`:54`（URL 开始）、`:58`（URL 结束）、`:74`（去重身份）、`:164`（URL 身份）、`:228`（时间匹配）、`:383`（绑定解析）；`crates/screenpipe-db/src/db/meetings.rs:131`（按日历键查会议）、`:184`（原子绑定）；`crates/screenpipe-engine/src/routes/meetings.rs:84`（路由侧抢占）。
- 方法：亲读。

### C11 Coming up 与点击绑定

<a id="c11"></a>
- 结论：Coming up 最多展示 8 个事件，按天分桶；状态包含 loading/ready/empty/not-connected/error；活动会议时不可点击；点击后用 `calendarBindingKey(event)` 作为开始参数。
- 证据：`apps/screenpipe-app-tauri/components/meeting-notes/coming-up.tsx:25`（状态）、`:196`（刷新）、`:247`（活动会议禁用）、`:278`（点击）；`apps/screenpipe-app-tauri/components/meeting-notes/index.tsx:441`（重叠补全）、`:460`（写入日历键）、`:548`（点击开始参数）。
- 方法：定位与亲读结合。

### C12 会议提醒账本

<a id="c12"></a>
- 结论：提醒只持久化哈希身份与发生时间，不写会议链接；默认提前 30 秒，最大 30 分钟，保留 7 天；提醒要求受支持的会议链接，并订阅日历快照。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/calendar/reminders.rs:6`（只存哈希/时间）、`:22`（默认 30 秒）、`:23`（最大 30 分钟）、`:24`（7 天）、`:54`（需要会议链接）、`:246`（账本文件）、`:309`（按偏好触发）。
- 方法：亲读。

### C13 会前预热与通知去重

<a id="c13"></a>
- 结论：日历事件可触发会前提醒/预热，并用标题+开始时间抑制随后同会议的普通 `meeting_started` 通知；缓存缺失时会即时补读。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/meeting_live_notes.rs:8`（模块职责）、`:26`（预热抑制窗口）、`:83`（去重键）、`:207`（订阅快照）、`:228`（抑制表）、`:240`（预热通知）、`:294`（订阅开始事件）。
- 方法：亲读。

### C14 日历辅助 speaker 命名

<a id="c14"></a>
- 结论：日历参会人与输入/输出设备信号可用于会议内 speaker 命名（单人输入、1:1 输出、剩余参会人推断）；本批只定位入口，未深读全部判定。
- 证据：`crates/screenpipe-engine/src/calendar_speaker_id.rs:5`（模块说明）、`:13`（规则摘要）、`:81`（决策入口）。
- 方法：定位；未深读。

### C15 持久化、暂停与删除边界

<a id="c15"></a>
- 结论：日历事件本身不落业务数据库，快照只在内存/事件总线；持久化的有各提供方配置（ICS 在 store.bin，Google 在 OAuth store，原生使用系统授权）、会议绑定字段和提醒账本。快照层收到单源空列表时只清该源、保留其他源；这不证明每种断开按钮都已触发该发布，原生标记的读取仍未闭合（C17）。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/calendar/snapshots.rs:4`（内存完整快照）、`:186`（断开单源测试）；`apps/screenpipe-app-tauri/src-tauri/src/store.rs:2942`（ICS 配置）；`crates/screenpipe-engine/src/connections_api.rs:1619`（Google 断开）；`apps/screenpipe-app-tauri/src-tauri/src/calendar/reminders.rs:246`（提醒账本）。
- 方法：亲读与定位结合。

### C16 现有测试（静态未运行）

<a id="c16"></a>
- 结论：快照合并/断开、Google 失败账户保留、ICS 空 feed/失败区分、日历工具函数有测试；本批未运行。
- 证据：`apps/screenpipe-app-tauri/src-tauri/src/calendar/snapshots.rs:125`、`:171`、`:186`、`:203`；`apps/screenpipe-app-tauri/src-tauri/src/google_calendar.rs:274`；`apps/screenpipe-app-tauri/src-tauri/src/ics_calendar.rs:304`；`apps/screenpipe-app-tauri/lib/utils/calendar.test.ts`（定位）。
- 方法：定位；**静态未运行**。

### C17 未闭合（日历）

<a id="c17"></a>
- 原生发布器对 `calendarUserDisconnected` 的读取：静态路径未找到，需专项确认。
- Google/ICS 的完整错误码与 UI 映射矩阵：本批只覆盖主路径和已读测试。
- Coming up 聚合主链已补核，见 C18；各 provider 内部格式、时区和错误转换仍未穷举。
- 提醒调度的全部边界（重复会议、跨天、时区、通知权限）：未深读。
- 原生日历在系统权限变化/应用重启后的发布行为：只读代码，未运行验证。
- 参考提醒排除是否覆盖所有提供方：本批确认 Google 投影与发布，其他源未逐项确认。

### C18 Coming up 三源聚合与状态补核

<a id="c18"></a>

- `apps/screenpipe-app-tauri/lib/utils/calendar.ts:417-472` — **主线程亲读**。`mergeCalendarEvents` 按 `${start}::${title.trim().toLowerCase()}` 去重并按开始时间排序；`fetchUpcomingCalendarSnapshot` 默认 hoursAhead=8、hoursBack=0，通过 Promise.all 并发读 native/Google/ICS。connected 或有事件的源计入 connectedSources，其中失败者计入 failedSources；未确定连接且失败的源另记 unknownSources。
- `apps/screenpipe-app-tauri/lib/utils/calendar.ts:475-529` — **主线程亲读**。`pickComingUpEvents` 排除全天、已结束、与活动会议同标题及不满足可选重叠条件的事件，再按开始时间排序。
- `apps/screenpipe-app-tauri/components/meeting-notes/index.tsx:301-372` — **主线程亲读**。调用聚合函数时 hoursAhead=8；依次判断有事件 ready、无连接 not-connected、已连接源全失败 error、其余 empty。catch 仅将旧 loading 改为 error，其他旧状态保留；活动会议变化会刷新。
- 已读前端窗口不是后台发布窗口的延长证明；各 provider 内部所有字段转换、时区和错误组合仍未穷举。未读取实际日历或运行 UI。
