<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03/G06/G07 批次九：隐私导出投影、会议实时笔记通知与 onboarding Live View 职责复核

基线：当前计划分支 HEAD `5aef7e1d8`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C138 / C059 / C044 reviewed + keep**。本次是静态结构复核，未运行 Cargo、TypeScript、React、Vitest、Tauri、SQLite/Hybrid、隐私导出 worker、真实会议/日历/通知或 App；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-db/src/db/privacy_exports.rs` 857 行（0 项文件内测试）、`apps/screenpipe-app-tauri/src-tauri/src/meeting_live_notes.rs` 903 行（10 项文件内测试）、`apps/screenpipe-app-tauri/lib/live-views/onboarding-live-view.ts` 865 行（App 侧 11 项 Vitest 测试）。
- C138 另核对 `privacy_release.rs` 的 install/读取调用、`screenpipe-redact/src/worker/release.rs`、App `diagnostic_logs.rs:686` 与 `crates/screenpipe-redact/tests/privacy_release.rs` 的 derived/local/replay 测试；C059 另核对 `main.rs:85/1926` 唯一启动点；C044 另核对 `brain-overview.tsx:95/1264` 唯一生产 caller、`onboarding-live-view.test.ts` 与相关 activation/follow-up 模块。
- caller 用根目录 `rg` 核对 Rust、TS/TSX、App、engine、worker 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置、迁移、i18n 配置或测试；没有启动 App、Tauri、SQLite、日历、通知、隐私导出、网络或真实采集。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C138 `crates/screenpipe-db/src/db/privacy_exports.rs` — reviewed + keep

**Interface 与调用方**

- 模块公开面：
  - `LOCAL_SURFACES`（`:24`，`pub(crate)` 的表/列/JSON 列注册表）、`local_release_streams`（`:119`）、`install`（`:151`）、`restore_payload`（`:126`，`pub(crate)`）、`local_sql_payload`（`:138`，`pub(crate)`）、`export_version`（`:222`）、`validate_activity_exports`（`:229`）。
  - `DatabaseManager` 方法：`ready_range_window`（`:339`，`pub(crate)`）、`stage_derived_export`（`:370`，私有）、`stage_activity_exports`（`:428`）、`acknowledge_derived_exports`（`:486`）、`activity_export_versions`（`:508`）、`prepare_derived_exports`（`:519`）、`derived_release_page`（`:676`，`pub(crate)`）。
  - replay 方法：`prepare_release_replay`（`:729`）、`release_replay_pending`（`:785`）、`finish_release_replay`（`:849`）。
- 生产 caller：
  - `db/privacy_release.rs:194` 调 `install` 建表/触发器；`:737/747` 调 `restore_payload`/`local_sql_payload`；`:848/860` 与 `:1266` 消费 `LOCAL_SURFACES`/`local_release_streams`；`:1146` 调 `restore_payload`。
  - `screenpipe-redact/src/worker/release.rs:28` 取 `local_release_streams()`，`:177` 对每个 local stream 调 `prepare_derived_exports`。
  - App `diagnostic_logs.rs:686` 调 `stage_activity_exports` 暴露支持活动导出；`crates/screenpipe-redact/tests/privacy_release.rs` 直接覆盖 stage/ack/derived/discovery/replay/local views/trigger upgrade。
- 文件内 0 项测试；集成测试集中在 `crates/screenpipe-redact/tests/privacy_release.rs`，其中 derived 相关至少 11 项（activity 重启/编辑/策略、feedback 分页重处理、parsed actor 快照、ack 重启/源回退、Hybrid 同一 worker、discovery 恢复、local views 重启、历史 replay、trigger upgrade、local JSON 类型/NULL），另有 benchmark。静态计数，未运行。

**职责与关键不变量**

- 单一“派生记录上传投影”生命周期：源记录留在本地且不被改写；触发器把变更登记到 `_privacy_export_sources`，staging 把内容拆成结构 `template_json` 与待处理 `text_json`，release worker 处理文本后再由 `privacy_release.rs` 发布；ack 只保留版本标记，replay 在行政范围内重新 staged 已确认副本。
- 新增 wire 字段默认按内容处理：`split_payload` 的 `structural` allowlist 只放行已知 schema 标识/时间；JSON pointer 的 `~`/`/` 转义；未知 stream 直接 `Protocol` 错误，避免静默绕过。
- 触发器合同：`local_*` 的 INSERT 用 AFTER（AUTOINCREMENT id 尚未生成），UPDATE/DELETE 用 BEFORE；`upgrade_insert_trigger` 发现旧 BEFORE INSERT 会 DROP 并清空该 stream 的 scan 游标，让生成 id 后漏掉的历史重新发现。表名/stream 只来自静态注册表，不拼接用户输入。
- 版本/确认合同：`stage_derived_export` 在事务内校验 `expected_source` 版本；已交付同版本直接删 payload 并 `pending=0`；内容变化才更新。`acknowledge_derived_exports` 只清理已持久 checkpoint 的 payload，replay 范围内的行不清理。
- 发现/分页合同：`_privacy_export_scan` 记录 `after_id/complete`；`prepare_derived_exports` 先推进发现游标，再按 `pending` 逐条 stage；local surfaces 不按时间 cutoff 过滤，parsed 用 semantic context，feedback 用 `updated_at`。
- replay 合同：只对 `parsed`/`feedback` 做 derived replay（local_* 不在此路径）；`_privacy_replays` 固定 request/stream/start/end，范围变化即报错；`release_replay_pending` 直接检查源身份与 ready sequence，避免被过滤读或无关新完成误导。

**Depth / deletion test**

- 删除该 Module 会把表/触发器安装、local surface 注册、payload 拆分/恢复、版本 staging、ack、发现游标与 replay 推回 `privacy_release.rs`、release worker 与 App 调用点；这些正是“源本地保留、只上传文本投影、变更即撤销”的知识，且隐私合同不能分散复制。
- 文件内确有两个 `impl DatabaseManager` 块（导出 staging 与 replay），但共享 `LOCAL_SURFACES`、`_privacy_exports`/`_privacy_export_sources`、`export_version` 与同一 worker；拆成 `install.rs`/`staging.rs`/`replay.rs` 会把同一生命周期切成三段并暴露 `pub(crate)` helper 给兄弟模块。没有第二种存储后端或第二个导出策略需要 seam。

**Behavior clues（不在本项修复）**

- C138-B1：`split_payload` 默认把字符串当内容，`structural` 只按精确路径放行；新增 schema 字段若需要保留结构，必须显式加入 allowlist，否则会被送到检测器。
- C138-B2：`local_*` INSERT 必须是 AFTER，否则 AUTOINCREMENT id 未生成；`upgrade_insert_trigger` 的 DROP + scan 重置是修旧触发器漏 id 的迁移路径。
- C138-B3：`local_sql_payload` 用内部 `_privacy_json_value` 区分 TEXT 列里的 JSON null 与 SQL NULL；发布时才转回 SQL 兼容投影。
- C138-B4：`ready_range_window` 的 `limit.min(500)` 是硬上限；分页按完成 sequence 而不是源时间，replay 范围外的持续捕获不能拖住窗口。
- C138-B5：`stage_derived_export` 的 `expected_source` 版本不符时直接 `Ok(())` 返回，不报错；并发源变更由触发器重新入队。
- C138-B6：activities 来自 SQLite 之外的桌面历史；`stage_activity_exports` 先与现有/已交付版本比对，删除的 id 会移除 source 行，编辑会重新 stage。
- C138-B7：`acknowledge_derived_exports` 不清理 replay 范围内的 payload；`finish_release_replay` 才删除 replay 行，清理失败靠下一次 checkpoint 重试。
- C138-B8：`prepare_derived_exports` 对 local surfaces 不解析 cutoff（传 `""` 仍可用），parsed 用 `semantic_run_id IS NOT NULL`，feedback 用整表；三者的时间字段与过滤条件不同。
- C138-B9：`_privacy_exports.released_json` 通过 `pragma_table_info` 做增量迁移，旧库缺列时 ALTER；新装库由 `CREATE TABLE IF NOT EXISTS` 直接得到当前 schema。
- C138-B10：`export_version` 是 serde_json 序列化后的 SHA-256；`validate_activity_exports` 用同一函数对拍 expected/current，任何字段变化都会触发 retry pending。

**风险与下一步**

- 真实 SQLite/Hybrid、触发器迁移、隐私策略切换、release worker、replay、重启恢复与并发写入未验证；0 项文件内测试，集成测试为静态核对，acceptance 仍 not-run。
- 保持单一隐私导出 Module；若未来出现第二种导出后端、独立 replay 服务或非 `DatabaseManager` 的消费者，再以具体变化重定 seam；B1..B10 不在本项顺手修。

## C059 `apps/screenpipe-app-tauri/src-tauri/src/meeting_live_notes.rs` — reviewed + keep

**Interface 与调用方**

- 唯一公共入口：`start(app: AppHandle)`（`:164`），由 `main.rs:85` 声明模块、`:1926` 在应用启动序列中调用一次。
- 私有面：`MeetingStartedEvent`（`:32`）、`MeetingRoomChangeOffer`（`:51`）、`room_change_offer_actions`（`:57`）、`prewarm_key`（`:83`）、`CalendarEventSignal`（`:89`）、`CalendarMatch`（`:105`）、事件标题/通知判定（`:126-162`）、`forward_screenpipe_event`（`:383`）、`choose_started_notification_title`（`:394`）、`was_prewarmed`（`:410`）、`meeting_notifications_enabled`（`:466`）、`hd_recording_default`（`:485`）、`build_hd_action`（`:510`）、`fetch_fresh_calendar_events`（`:540`）、`fetch_google_calendar_events`（`:561`）、`local_api_config`（`:601`）、`find_calendar_match`（`:608`）、`score_calendar_event`（`:627`）、`normalize_meeting_url`（`:665`）、`extract_meeting_url`（`:693`）。
- 文件内 10 项测试（`:699-903`，静态计数）：room-change 动作绑定、当前会议标题、标题不同但时间窗匹配、忽略远期 join link、忽略全天事件、标题回退 app、保留字面 "No Title"、同标题不同 start 的 prewarm 去重、无标题 prewarm 按 start 抑制、无标题 prewarm 不吞掉同 start 的有标题会议。

**职责与关键不变量**

- 单一会议实时笔记通知协调器：只消费 `meeting_started`/`meeting_about_to_start`/`meeting_room_change_offer` 与日历缓存事件，转发 transcript/streaming 事件到前端；会议检测本身不在本模块。
- prewarm 去重：`prewarm_key = title.trim().to_lowercase()|start`；先写 suppression 再发 toast，投递失败才移除；TTL 1 小时。 有 start 时只按精确 `title|start` 匹配；无标题 prewarm 的 `|start` 只在当前事件也无标题时生效，避免吞掉同刻双预订的有标题会议；只有日历 enrich 失败才退回 title-only。
- 日历时序合同：`cache_initialized` 只在 publisher 首次发布后为真；首次 miss 且无标题时 inline re-fetch native + ICS + Google 一次并回写缓存；之后缓存视为权威（最长约 60 秒旧），避免每次 `meeting_started` 扇出三个来源。
- 标题优先级：匹配到的日历标题 > `meeting.title` > `calendar_title` > `app` > "meeting"；manual 来源（app 或 detection_source 为 manual）不通知。
- 动作合同：prewarm 可有 "join and take notes" 与 "+ HD"（`prewarm_pending`）；started 固定 "open note"，可附 "open note + HD"（绑定 meeting，HD 启动后由 JS 打开 deeplink）；`hd_recording_default` 只有 `"ask"` 才加 HD 动作。
- 日历匹配：只接受 start ≤ now+10 分钟且 end ≥ now−5 分钟的事件；当前时间窗 +4、标题精确匹配 +8、有 join URL +2；全天事件忽略；URL 只接受 Google Meet/Zoom/Teams/Webex 主机，缺 scheme 时补 `https://`。

**Depth / deletion test**

- 删除该 Module 会把事件订阅、日历缓存/回源、prewarm 去重、标题选择、通知动作与 HD 默认值判断推回 `main.rs` 或 notification 客户端；10 项测试通过私有 helper 与 `start` 的行为固定了最容易静默回归的时序/去重合同。
- 事件转发、room-change、prewarm、started 四条订阅共享同一 suppression map、日历缓存与设置读取；拆成多个文件会让这些 runtime state 跨文件传递。会议检测是外部 owner，本文件只做“通知这一件事”，没有第二个通知策略或第二个启动点。

**Behavior clues（不在本项修复）**

- C059-B1：`meeting_started` 的 app 或 detection_source 为 `manual` 时完全跳过通知；手动会议不应被系统再提示。
- C059-B2：prewarm suppression 必须在 toast 之前写入；投递失败才移除，否则音频检测可能在写入前抢先发第二条。
- C059-B3：`cache_initialized` 之前且没有标题时才 inline 回源；publisher 已跑过后即使缓存为空也不再 fan-out，这是 API 成本合同。
- C059-B4：started 通知没有 join CTA，因为 v2 检测只在用户已进入会议后触发；join 只属于 prewarm。
- C059-B5：prewarm 的 HD session 是 `prewarm_pending`，等 `meeting_started` 升级为 meeting-bound；started 的 HD 直接绑定 meeting id。
- C059-B6：`hd_recording_default` 为 `"always"`/`"never"` 时不加 HD 动作；`"always"` 由引擎自动启动，通知再加按钮会是无操作。
- C059-B7：日历匹配窗口是 start−10min 到 end+5min；标题 +8 大于时间窗 +4，但 join URL +2 可能让“正在进行的无关会议”胜出，这是现有排序。
- C059-B8：`normalize_meeting_url` 只认五个已知会议主机；普通网页 URL 不会被当作 join link，避免日历 location 里的任意链接变成会议按钮。
- C059-B9：通知文本与动作标签走 `crate::localization::ui_text/ui_format`；修改文案需保持占位符与 i18n 提取合同。

**风险与下一步**

- 真实 Tauri event 总线、日历 publisher、native/ICS/Google 日历、通知投递、HD session、macOS/Windows 与 App 长运行未验证；10 项测试为静态核对，acceptance 仍 not-run。
- 保持单一通知协调器；若未来出现第二个会议通知宿主、独立日历匹配服务或非 Tauri 消费者，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C044 `apps/screenpipe-app-tauri/lib/live-views/onboarding-live-view.ts` — reviewed + keep

**Interface 与调用方**

- 公共面：`OnboardingPipeCandidate`（`:42`）、`OnboardingLiveViewStage`（`:58`）、`OnboardingLiveViewProgress`（`:67`）、`OnboardingLiveViewResult`（`:96`）、`OnboardingLiveViewFailureCode`（`:105`）、`OnboardingLiveViewSetupError`（`:116`）、`rankOnboardingPipeCandidates`（`:170`）、`selectOnboardingPipeCandidates`（`:238`）、`declaredFrontmatterConnections`（`:261`）、`prepareOnboardingLiveViewShell`（`:518`）、`createOnboardingLiveView`（`:684`）。
- 私有面：`GOAL_SHELLS`（`:82`）、`words`/`expandedGoalWords`（`:128/137`）、`jsonBody`（`:250`）、`waitForServer`（`:292`）、`loadStoreCandidates`（`:310`）、`ensurePipeReady`（`:384`）、`boundPipeSlugs`（`:474`）、`slotInputs`（`:484`）、`saveFirstDashboard`（`:581`）、`refreshDashboard`（`:635`）。
- 生产 caller：`components/settings/brain-overview.tsx:95` 导入、`:1264` 在 onboarding 重试时调用 `createOnboardingLiveView`；其他导出只被 `lib/live-views/__tests__/onboarding-live-view.test.ts` 直接使用。E2E `onboarding-h1-follow-up.spec.ts` 和 `onboarding-activation.ts` 引用的是通知/事件标识，不是本模块。
- 文件内 11 项 Vitest 测试（静态计数）：frontmatter 两种声明、目标排序与过滤、产品目标优先于热度、推荐目标只选 portable Store Pipe、AI 选 Pipe/安装/保存/启动 hydration、AI 调用失败仍出确定性 dashboard、AI 绑定无效 Pipe 仍 fallback、AI+Store 都失败时 fail closed、重试更新同一 first-dashboard、推荐 Store Pipe 不可用时换本地 Pipe、没有可启动 Pipe 时保持可恢复。

**职责与关键不变量**

- 单一 onboarding Live View 编排：从目标/分类选 Store Pipe 候选，优先 AI 生成计划、失败则确定性 fallback，安装/启用 Pipe，保存固定 `first-dashboard` 的 BrainView，再触发各 Pipe 的 hydration，并持续上报 stage 进度。
- 候选排序：只保留 `review_status === "approved"`、slug 非空、无 connections 的 Pipe；目标词/扩展词命中 +8、前缀 +3，featured +2，preferred slug ×100，`log10(install_count+1)` 最多 +3；截断 20，按 relevance 降序、原序稳定。
- AI 计划不是必需：AI 抛错或绑定 0/超过 2 个 Pipe 时使用 `buildFallbackLiveViewPlan`；只有 AI 不可用且 Store 也没有候选时才抛 `ai_plan_failed`；其他步骤分别映射 `server_not_ready`/`store_unavailable`/`no_store_candidates`/`pipe_requires_connection`/`pipe_install_failed`/`pipe_enable_failed`/`dashboard_save_failed`/`refresh_failed`。
- Pipe 安装：先尝试 enable 现有 Pipe；失败后读 Store detail，合并 `connections` 数组与 `source_md` frontmatter 声明，有任一连接需求就抛 `pipe_requires_connection`；install 后 best-effort 写 `ai_agent`，再 enable，返回 `{name, installed}`。
- Dashboard：固定 id 优先；`MAX_DASHBOARDS` 满且无现有视图时失败；标题冲突追加 ` 2`、` 3`；`expectedRevision` 用现有 revision；slots id 由标题 slug 生成并去重；保存后按 `live-view:${view.id}:${slot.id}` 触发 Pipe run，`already running` 计为成功启动，0 个启动才抛 `refresh_failed`（视图已保存）。
- 进度与收尾：`onProgress` 异常被吞掉；任何失败都 `markOnboardingLiveViewSetupNeedsRetry` 并原样抛出；成功 `markOnboardingLiveViewSetupReady`。`prepareOnboardingLiveViewShell` 先建空 shell 并登记 activation，保证后续失败仍可恢复。

**Depth / deletion test**

- 删除该 Module 会把候选排序、Store detail/frontmatter 解析、AI/fallback 计划、安装/启用、dashboard 保存/刷新与进度错误映射推回 `brain-overview.tsx` 或 onboarding 页；11 项测试通过 `createOnboardingLiveView` 与纯 helper 固定了这些行为。
- 纯排序/解析 helper 与编排确实服务同一 onboarding 流程，且共享 `OnboardingPipeCandidate`/失败码/候选上限；拆成 `rank.ts`/`install.ts`/`orchestrate.ts` 会增加跨文件状态与测试 mock 面，却没有第二个消费者。没有第二种 onboarding 计划策略或第二个 dashboard 宿主需要 seam。

**Behavior clues（不在本项修复）**

- C044-B1：`rankOnboardingPipeCandidates` 过滤 approved 且无 connections；preferred slug 乘 100，确保产品路由优先于热度，但只在同一候选集合内排序。
- C044-B2：AI 计划绑定 0 个或超过 `MAX_SELECTED_PIPES=2` 个 Pipe 都视为无效并 fallback，不是部分采用。
- C044-B3：`ensurePipeReady` 先 enable，失败才读 detail；connections 同时来自 detail 数组与 `source_md` frontmatter，任一非空即拒绝安装。
- C044-B4：`prepareOnboardingLiveViewShell` 在 dashboard 数已达 `MAX_DASHBOARDS` 且没有目标 id 时失败；标题冲突只追加数字后缀，不改 id。
- C044-B5：`waitForServer` 最多 20 秒、每 500ms 一次；只认 `response.ok`，不解析 health body。
- C044-B6：`refreshDashboard` 按 pipe 聚合 slots，target_ids 是 `live-view:${view.id}:${slot.id}`；单个 Pipe 失败不阻止其他 Pipe，0 个成功才失败。
- C044-B7：`refresh_failed` 发生时 dashboard 已保存；错误码与消息区分“视图没保存”和“已保存但任务没启动”。
- C044-B8：`planSource` 只在 final result/progress 暴露 `"ai"` 或 `"fallback"`；`planFallbackReason` 仅在 fallback 时出现。
- C044-B9：install 后写 `ai_agent` 是 best-effort；失败仍继续 enable，Pipe 可继承默认 agent。
- C044-B10：`onProgress` 回调异常被静默吞掉，进度上报不能破坏 setup；测试未覆盖该 catch。

**风险与下一步**

- 真实 Tauri commands、Store HTTP、AI 计划调用、Pipe 安装/启用/run、BrainView 保存、sessionStorage/activation 与 11 项 Vitest 未运行；acceptance 仍 not-run。
- 保持单一 onboarding 编排；若未来出现第二个 Live View 创建宿主、独立计划服务或非 onboarding 复用，再以具体变化重定 seam；B1..B10 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖、配置、迁移或测试。
- C138 是派生记录隐私导出投影的唯一生命周期 owner（表/触发器/拆分 staging/ack/replay）；C059 是会议实时笔记通知的唯一协调器（prewarm 去重/日历缓存/HD 动作）；C044 是 onboarding Live View 的唯一编排（候选排序/AI fallback/安装/保存/刷新）。三者均不因行数、两个 impl 块或纯 helper 数量拆分。
- 真实 Cargo/TS/React/Vitest/Tauri、SQLite/Hybrid、日历/通知、隐私 worker 与 App 平台验收均 not-run；三个候选 acceptance 仍 not-run，integration 仍 not-integrated。
