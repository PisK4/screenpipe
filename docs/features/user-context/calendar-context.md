# 日历上下文（macOS）

> 状态：partial · 最近核对：2026-11-26 · 基线：`75133e3e37ff6157fbe3511f182074cbb4b600d3`
> 本文记录现行形态：macOS 上原生日历、Google Calendar 和 ICS 订阅如何被授权/配置、读取/发布、缓存、绑定到会议，以及用户如何查看、暂停和断开。现状与目标分开；未实现或未验证的内容放在文末。
> 证据与逐行锚点：`docs/features/user-context/evidence/2026-11-26-batch-03/meetings-calendar.md`。正文只给稳定模块路径，行号只在证据文件维护。研究为静态只读：没有运行 App、引擎、构建、产品测试或网络，也没有读取真实日历、用户设置或凭据。

## 结论速览

| 问题 | 现行答案 |
|---|---|
| 支持哪些来源 | macOS EventKit 原生、Google Calendar OAuth（多账户）、ICS/webcal 订阅 |
| 日历事件存在本地数据库吗 | 不存事件本体；快照在每个来源的内存中合并后发事件总线。持久化的只有配置、会议绑定键和提醒账本 |
| 日历会自动开始会议吗 | 不会。日历只参与绑定、续命和房间边界；启动仍靠音频进程或 UI scan |
| 读取窗口多大 | 后台发布器：原生 1 小时前/2 小时后、60 秒发布；Google 1/2 小时、60 秒轮询；ICS 1/48 小时、600 秒轮询。Coming up 另按需读 0/8 小时 |
| 一个来源失败会清空其他来源吗 | 不会。每个来源独立保留最近快照；空成功清该源，失败保留该源 |
| 一个日历事件能绑几个会议 | 一个。数据库有原子抢占和唯一性兜底 |
| Coming up 能看到什么 | 最多 8 个即将开始事件，区分 loading/ready/empty/not-connected/error；活动会议时不可点击 |
| 暂停/断开删什么 | 断开单源或删除订阅；不删已发生会议。事件本体本来不落库，提醒账本另有生命周期 |

## 用户能力与非目标

**能做什么：**
- 在设置里连接 macOS 原生日历、一个/多个 Google 账户，或添加、测试、启停、删除 ICS/webcal 订阅。
- 在会议页 Coming up 看到即将开始的事件，点击事件直接开始会议。
- 让日历作为绑定线索：有精确会议 URL 时按 URL 绑定；没有 URL 时按标题和时间匹配。
- 让日历活动在音频/窗口证据短暂消失时给会议续命，并在房间切换时结束旧会议、开始新会议。
- 在会前收到提醒/预热通知；通知只持久化哈希身份和发生时间，不写会议链接。
- 通过引擎 HTTP 接口（`/connections`、各来源 events/status）读取连接状态和事件。

**非目标与不承诺：**
- 不承诺仅凭日历事件自动开始会议；当前主链没有这个行为。
- 不承诺所有来源的错误都能在 UI 里区分到同一细粒度；Google/ICS 的完整错误码矩阵本批未穷举。
- 不承诺日历事件会作为可查询历史长期保存；它们通常只在内存快照和会议绑定字段里出现。
- 不承诺断开日历会删除提醒账本、已记录会议或会议里的标题/参会人。
- 不把系统日历权限、Google OAuth 真实流程、ICS 站点兼容性写成本文已验证的结论。

## 提供方与配置

| 来源 | 用户配置 | 读取方 | 存储/授权 |
|---|---|---|---|
| macOS 原生 | 设置卡片连接，系统授权；可重置授权 | App 发布器 + 引擎 `/connections/calendar/*` | 系统 EventKit 权限；事件不落业务库 |
| Google | OAuth 连接，可多账户，可单独断开 | App 发布器经本地 `/connections/google-calendar/events`；引擎也可直接查 | OAuth 令牌；事件不落业务库 |
| ICS/webcal | 添加名称/URL、测试、启用/停用、删除 | App 轮询器 + 引擎 `/connections/ics-calendar/*` | App 写 `store.bin` 的 `ics_calendars`；引擎读同一文件 |

证据：[C01](evidence/2026-11-26-batch-03/meetings-calendar.md#c01)、[C06](evidence/2026-11-26-batch-03/meetings-calendar.md#c06)、[C08](evidence/2026-11-26-batch-03/meetings-calendar.md#c08)。

### 原生日历授权

状态接口返回可用性、授权状态、日历数量等；授权状态可以是 `granted`、`denied` 或错误。发布器读取事件的条件是 `Full Access`，或本次会话已经获授权；系统权限被限制时，是否还能读取决于本次会话的授权记录。没有授权时仍发布空的原生快照，而不是让旧数据永远留着；读取失败则保留上一份。设置卡片的断开/重置会回到系统权限流程，是否真正撤销 TCC 由系统决定，本批未运行验证。

证据：[C01](evidence/2026-11-26-batch-03/meetings-calendar.md#c01)、[C02](evidence/2026-11-26-batch-03/meetings-calendar.md#c02)。

### Google Calendar

发布器启动延迟 10 秒，正常每 60 秒轮询，未连接时降为 15 分钟；OAuth 连接完成后可立即触发刷新。App 通过本地引擎的 `/connections/google-calendar/events?account_snapshots=true` 取每个账户快照；一个账户失败时，健康账户继续发布，失败账户保留上一份。来源键对账户邮箱做哈希，避免把邮箱写进提醒账本或支持日志。断开删除对应账户的 OAuth 令牌，其他账户不受影响。

证据：[C04](evidence/2026-11-26-batch-03/meetings-calendar.md#c04)、[C08](evidence/2026-11-26-batch-03/meetings-calendar.md#c08)、[C15](evidence/2026-11-26-batch-03/meetings-calendar.md#c15)。

### ICS/webcal

用户添加订阅后，App 写入 `store.bin` 的 `ics_calendars`；引擎读取同一键，必要时用 keychain 解密 `SPSTORE1` 文件。轮询每 600 秒一次，抓取 1 小时前到 48 小时后；`webcal://` 转成 `https://`。每个订阅独立保留最后一次成功快照：HTTP 失败不清空该订阅，空列表是有效快照。删除/停用订阅后，该 feed 从下一轮刷新中消失，其他 feed 保留。测试 URL 使用与正式轮询相同的解析逻辑，返回可解析事件数量。

证据：[C05](evidence/2026-11-26-batch-03/meetings-calendar.md#c05)、[C06](evidence/2026-11-26-batch-03/meetings-calendar.md#c06)。

## 读取与发布

### 原生发布器

默认每 60 秒发布一次，回看 1 小时、前看 2 小时。发布的是完整快照：成功读取到空列表也发布空；无授权也发布空；读取失败保留上一份。另有 `current meeting` 读取入口，用于当前正在进行的会议，它与 1/2 小时窗口是不同调用。

证据：[C02](evidence/2026-11-26-batch-03/meetings-calendar.md#c02)。

### Google 发布器

启动延迟、正常/未连接两种轮询间隔如上。每次刷新可以拿到多个账户快照；账户级失败被隔离，不会清空其他账户。发布的事件经过统一投影：标题、起止、全天、会议 URL、日历名、参会人、来源。Google 的“参考提醒”（有会议链接但本身只是准备事项）带排除标记，不参与会议检测。

证据：[C04](evidence/2026-11-26-batch-03/meetings-calendar.md#c04)、[C09](evidence/2026-11-26-batch-03/meetings-calendar.md#c09)。

### ICS 发布器

每 600 秒轮询启用的 feed；每个 feed 独立抓取、解析、保留。空 feed 会替换该 feed 的旧事件；HTTP 失败不会。发布结果按来源合并，去重后进入日历总线。

证据：[C05](evidence/2026-11-26-batch-03/meetings-calendar.md#c05)。

### 引擎侧读取

- `/connections`：列出原生日历、ICS、Google 的可用/连接状态；ICS 还带 feed 数与错误。
- `/connections/calendar/events`、`/connections/calendar/status`：原生事件与状态。
- `/connections/ics-calendar/events`、`/connections/ics-calendar/status`：ICS 事件与订阅状态。
- `/connections/google-calendar/events`、`/connections/google-calendar/status`、`/connections/google-calendar/disconnect`：Google 事件、状态与断开。

原生在无集成平台（如 Linux）上返回预期不可用；授权/内部错误有不同映射。Google 事件经过 OAuth token；ICS 从共享 store 读取。

证据：[C07](evidence/2026-11-26-batch-03/meetings-calendar.md#c07)、[C08](evidence/2026-11-26-batch-03/meetings-calendar.md#c08)、[C09](evidence/2026-11-26-batch-03/meetings-calendar.md#c09)。

## 快照、缓存与落盘边界

### 内存中的来源快照

日历总线传的是“当前完整快照”，不是增量；每个来源保留最近一次列表。空的原生刷新不会清掉 ICS/Google，每个来源只替换自己的部分。合并结果通过 watch channel 和 `calendar_events` 事件总线发布；App 内订阅者拿到的是合并后的快照。合并层收到某来源的空列表时只清该来源；最后一条事件被清掉后，合并结果为空。测试覆盖空原生保留 ICS、来源顺序、单源编辑/删除和单源清空；各断开按钮是否产生对应空快照需另查生产者，原生断开标记仍未闭合。

证据：[C03](evidence/2026-11-26-batch-03/meetings-calendar.md#c03)、[C15](evidence/2026-11-26-batch-03/meetings-calendar.md#c15)。

### 什么会落盘

- ICS 订阅配置：`store.bin` 的 `ics_calendars`；启用加密时是加密存储，引擎用 keychain 解密。
- Google：OAuth 令牌由 OAuth store 管理；日历事件本身不写入业务数据库。
- 原生：系统日历权限；事件来自 EventKit，不写入业务数据库。
- 会议绑定：会议行的 `calendar_event_id` 保存绑定键；这是内部字段，不在 `MeetingRecord` API 投影里。
- 提醒账本：`meeting-reminders.json` 只保存哈希身份和发生时间，保留 7 天。

证据：[C06](evidence/2026-11-26-batch-03/meetings-calendar.md#c06)、[C12](evidence/2026-11-26-batch-03/meetings-calendar.md#c12)、[C15](evidence/2026-11-26-batch-03/meetings-calendar.md#c15)、[M06](evidence/2026-11-26-batch-03/meetings-calendar.md#m06)。

### 为什么不是“日历数据库”

当前设计把日历当作外部实时信号：每次刷新重建快照，事件本体不进入本地可查询数据库。这样断开源时没有“历史事件清理”问题，但也意味着不能把日历事件当历史记录长期查询；会议绑定只保留去重键，不保留完整事件快照；重启后要靠各来源重新发布，不能只靠业务库还原日历事件。这是现行边界，不是本文推断的优化项。

## 日历到会议：绑定、续命与房间边界

### 绑定键

- 有受支持的会议 URL 时优先使用 URL 身份；支持 Google Meet、Zoom、Teams、Webex 等。
- 没有可用 URL 时使用标题 + 起止时间的纯时间键；全天事件不参与绑定。
- 精确 URL 的绑定窗口是开始前 10 分钟到结束后 10 分钟；纯时间只在开始前 3 分钟窗口内。
- 多个候选无法唯一确定时不绑定；已知房间但多个候选也不会硬猜。
- 一个日历事件只能由一个会议持有；数据库用条件更新 + 唯一索引保证，路由侧查询失败会 fail closed。

证据：[C10](evidence/2026-11-26-batch-03/meetings-calendar.md#c10)、[M12](evidence/2026-11-26-batch-03/meetings-calendar.md#m12)。

### 绑定发生的时机

- 手动开始：Coming up 点击直接把事件键带进 `POST /meetings/start`。
- 自动检测：检测器解析到会议 URL 后，用 URL 身份找日历事件；找到就绑定。
- 活动会议补全：会议页发现重叠日历事件时，用 `PUT /meetings/:id` 补空标题/参会人并写入绑定键。
- UI scan 重开近期会议时，也会补日历信息并尝试绑定；已被其他会议持有则不抢占。

证据：[C11](evidence/2026-11-26-batch-03/meetings-calendar.md#c11)、[M05](evidence/2026-11-26-batch-03/meetings-calendar.md#m05)、[M11](evidence/2026-11-26-batch-03/meetings-calendar.md#m11)。

### 续命与房间边界

会议处于活动/结束宽限状态时，当前有活动日历事件可以维持会议，避免仅因音频短暂静音就结束。跨越到另一个日历会议室时，检测器结束旧会议（原因 `room_changed`），在同一时间边界启动新会议。纯时间只确认开始前窗口；精确 URL 明确有结束后 10 分钟宽限。日历不会单独启动会议，只在已有检测证据时参与。

证据：[M12](evidence/2026-11-26-batch-03/meetings-calendar.md#m12)、[M13](evidence/2026-11-26-batch-03/meetings-calendar.md#m13)。

## Coming up 与用户操作

Coming up 的父组件调用 `fetchUpcomingCalendarSnapshot({hoursAhead:8})`；默认回看 0 小时，前看 8 小时。这是前端按需读取窗口，与供检测器使用的后台发布器 1/2 小时、ICS 1/48 小时窗口不同。

聚合函数并发读取原生、Google、ICS 三源，把事件按 `start + trim/lowercase(title)` 去重，再按开始时间排序。`connected=true` 或拿到事件的来源计入 `connectedSources`；其中请求失败的计入 `failedSources`；无法确定连接状态且失败的另记 `unknownSources`。UI 的实际分支依次是：有事件为 `ready`；没有 connected source 为 `not-connected`；无事件且已连接来源全部失败为 `error`；其余为 `empty`。因此部分失败、未确定连接状态并不必然显示 error；catch 只把原来的 loading 改为 error，否则保留原状态。

展示层再排除全天、已结束、与活动会议同标题等不适用事件，最多展示 8 个并按天分桶。活动会议存在时事件按钮禁用。此处已核对聚合、状态选择与点击主链，未穷举每个 provider 的格式、时区与错误转换。

点击流程：用户点击事件 → 前端取日历绑定键、标题、参会人 → 调用 `POST /meetings/start`（`app` 为手动，带 `calendar_event_id`）→ 路由抢占事件 → 会议与日历事件一对一绑定。如果开始失败（采集停止、事件已被其他会议持有等），会议不会创建或不会获得该绑定，具体错误回到 UI。

证据：[C11](evidence/2026-11-26-batch-03/meetings-calendar.md#c11)、[C18](evidence/2026-11-26-batch-03/meetings-calendar.md#c18)、[M24](evidence/2026-11-26-batch-03/meetings-calendar.md#m24)、[M01](evidence/2026-11-26-batch-03/meetings-calendar.md#m01)、[M05](evidence/2026-11-26-batch-03/meetings-calendar.md#m05)。

## 提醒、通知与 speaker

### 会议提醒

提醒只针对带受支持会议链接的事件；默认提前 30 秒，最大可配 30 分钟；保留 7 天。持久化的是哈希身份和发生时间，不保存会议 URL；账本文件独立于业务数据库。本批只覆盖主路径和常量，跨天/重复会议/时区/通知权限未穷举。

证据：[C12](evidence/2026-11-26-batch-03/meetings-calendar.md#c12)。

### 会前预热与通知去重

日历事件可以触发“screenpipe 已准备好转写”的会前通知。通知使用标题 + 开始时间作为去重键；之后同一会议的普通 `meeting_started` 通知会被抑制。日历快照缺失时通知路径会即时补读；预热失败会释放抑制，避免挡住后面的正常通知。通知是否启用还受提醒偏好控制。

证据：[C13](evidence/2026-11-26-batch-03/meetings-calendar.md#c13)。

### 日历辅助 speaker 命名

规则包括：输入设备上唯一未命名 speaker 视为用户；1:1 会议中输出设备唯一未命名 speaker 视为另一位参会人；剩余未命名 speaker 按参会人列表推断。需要 `user_name` 配置、足够的转写段和明确的设备信号；歧义时不猜。本批只定位入口与规则摘要，未深读全部判定和写回路径。

证据：[C14](evidence/2026-11-26-batch-03/meetings-calendar.md#c14)。

## API/Agent 读取

- `/connections` 是发现入口：Agent 先看哪些日历源已连接，再查对应 events/status。
- 原生、ICS、Google 的 events 路由返回统一形状的事件（标题、起止、全天、会议 URL、日历名、参会人、来源）；Google 额外带参考提醒排除标记。
- 事件本身不落业务库，因此 Agent 不能把 `/connections/*/events` 当作历史归档；历史会议只能读会议表和会议转写。
- 会议 API 不投影 `calendar_event_id`；Agent 若需要日历关联，必须依赖绑定后的会议标题/参会人，或自行按时间/URL 匹配。
- MCP/CLI 与这些 HTTP 路由的逐项映射本批未核对；本文只确认 HTTP 路由和 App 内调用。

证据：[C07](evidence/2026-11-26-batch-03/meetings-calendar.md#c07)、[C08](evidence/2026-11-26-batch-03/meetings-calendar.md#c08)、[C09](evidence/2026-11-26-batch-03/meetings-calendar.md#c09)、[M06](evidence/2026-11-26-batch-03/meetings-calendar.md#m06)。

## 前端状态、失败与空态

| 场景 | 行为 |
|---|---|
| 原生未授权/拒绝 | 设置卡片显示未连接/需授权；发布器发布空原生快照 |
| 原生可用性失败 | 事件路由按错误映射返回；不会伪造空事件 |
| Google 未连接 | 设置卡片显示未连接；发布器降频轮询 |
| Google 某账户失败 | 该账户保留上一份，其他账户继续；UI 显示错误/需注意 |
| ICS 无订阅 | 设置卡片显示未连接；无事件列表 |
| ICS 单个 feed 失败 | 该 feed 保留上一份；空 feed 则清空该 feed |
| Coming up 未连接 | 区分 `not-connected`，给连接入口 |
| Coming up 空 | 已连接但无即将开始事件 |
| Coming up 错误 | 错误状态 + 重试 |
| 活动会议 | Coming up 点击禁用 |
| 原生无集成平台 | 预期不可用，不当作崩溃 |

证据：[C02](evidence/2026-11-26-batch-03/meetings-calendar.md#c02)、[C04](evidence/2026-11-26-batch-03/meetings-calendar.md#c04)、[C05](evidence/2026-11-26-batch-03/meetings-calendar.md#c05)、[C11](evidence/2026-11-26-batch-03/meetings-calendar.md#c11)。

## 暂停、删除与隐私边界

### 暂停/断开

- 原生：设置卡片断开/重置涉及用户断开标记与系统权限流程；本批没有找到发布器读取 `calendarUserDisconnected` 的位置，不能保证该动作本身让发布器立即清空快照。发布器确认无授权时才走已读的空快照分支。
- Google：按账户断开，删除该账户 OAuth 令牌；其他账户继续。
- ICS：停用或删除订阅，App 写回 `store.bin`；下一轮刷新不再包含该 feed。
- 快照合并层收到某源的空快照时只清该源，其他来源保留；这证明合并合同，不替每种断开操作证明生产者已发布空快照。
- 日历断开不删除已发生的会议；会议仍保留标题、参会人、note 和转写。

证据：[C15](evidence/2026-11-26-batch-03/meetings-calendar.md#c15)、[C02](evidence/2026-11-26-batch-03/meetings-calendar.md#c02)、[C04](evidence/2026-11-26-batch-03/meetings-calendar.md#c04)、[C05](evidence/2026-11-26-batch-03/meetings-calendar.md#c05)。

### 删除边界

日历事件本体不落业务库，因此没有“删除日历事件历史”这一步。ICS 配置存于 `store.bin`，删除订阅会移除配置项；启用加密时文件是加密存储，引擎读取时解密。Google 断开删除令牌；提醒账本单独持久化，有 7 天保留，本批未核对断开动作是否清理账本。会议上的 `calendar_event_id` 随会议行删除而消失；会议删除本身的范围见 `meetings.md`。原生权限是否被系统实际撤销取决于操作系统，本批未运行验证。

### 隐私相关的事实边界

本文只说代码里能看到什么：ICS 配置在 `store.bin`，启用加密时使用 keychain 解密；提醒账本只存哈希身份/时间；Google 来源键对邮箱哈希。不据此断言“绝对安全”或“没有泄露面”；日志、系统备份、第三方 OAuth/ICS 服务的行为不在本批验证范围。不把参考提醒排除规则扩展为所有来源都已覆盖；Google 已确认，其他来源未逐项确认。

证据：[C06](evidence/2026-11-26-batch-03/meetings-calendar.md#c06)、[C12](evidence/2026-11-26-batch-03/meetings-calendar.md#c12)、[C15](evidence/2026-11-26-batch-03/meetings-calendar.md#c15)、[M18](evidence/2026-11-26-batch-03/meetings-calendar.md#m18)。

## 代码归属与测试

| 职责 | 模块 |
|---|---|
| 原生状态/授权/发布 | `apps/screenpipe-app-tauri/src-tauri/src/calendar.rs` |
| 来源快照合并/总线 | `apps/screenpipe-app-tauri/src-tauri/src/calendar/snapshots.rs` |
| Google 发布器 | `apps/screenpipe-app-tauri/src-tauri/src/google_calendar.rs` |
| ICS 发布器/设置卡片命令 | `apps/screenpipe-app-tauri/src-tauri/src/ics_calendar.rs` |
| ICS 配置存储 | `apps/screenpipe-app-tauri/src-tauri/src/store.rs` |
| 提醒/预热 | `apps/screenpipe-app-tauri/src-tauri/src/calendar/reminders.rs`、`meeting_live_notes.rs` |
| 引擎连接与日历路由 | `crates/screenpipe-engine/src/connections_api.rs` |
| ICS 共享解析/读取 | `crates/screenpipe-connect/src/ics_calendar.rs` |
| 日历绑定 | `crates/screenpipe-engine/src/meeting_watcher/shared/calendar.rs` |
| 设置卡片 | `apps/screenpipe-app-tauri/components/settings/*calendar-card.tsx` |
| Coming up | `apps/screenpipe-app-tauri/components/meeting-notes/coming-up.tsx` |

现有测试覆盖：快照的空原生保留其他源、来源顺序、单源替换、断开单源、并发刷新；Google 参考提醒排除、失败账户保留、健康账户继续；ICS 空 feed 与 HTTP 失败区分、多 feed 去重、`webcal` 转换、测试 URL；App 日历工具 `lib/utils/calendar.test.ts` 覆盖 ICS 条目/upcoming 合并等。本批**静态未运行**任何测试；“存在测试”不等于“当前改动已通过”。

证据：[C16](evidence/2026-11-26-batch-03/meetings-calendar.md#c16)。

## 限制与未闭合

- 原生发布器是否读取 `calendarUserDisconnected`：本批静态路径未找到读取点，需要专项确认。
- Google/ICS 的完整错误码、UI 文案和重试策略未穷举；本文只覆盖主路径。
- Coming up 的三源并发聚合、去重、窗口与 UI 状态选择已补核（C18）；各 provider 的全部格式、时区和错误转换未穷举。
- 提醒调度的重复会议、跨天、时区、通知权限、失败重试未深读。
- 参考提醒排除是否覆盖原生/ICS：只确认 Google 投影与发布。
- 原生日历在权限变化、应用重启、账户切换后的发布行为：静态阅读，未运行。
- MCP/CLI 的日历工具映射未核对；断开日历是否清理提醒账本未找到明确路径，未下结论。

这些边界不改变“日历是外部实时信号、事件不落业务库、绑定一对一、日历不单独启动会议”的主链结论；但在做数据保留承诺或跨源一致性承诺前，需要补运行与逐源证据。
