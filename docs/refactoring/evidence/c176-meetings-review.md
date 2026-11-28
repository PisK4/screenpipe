<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C176 会议路由完整静态复核

日期：2026-11-29。调查始于 2026-11-28；本次只登记静态证据，不修改产品，不运行编译、测试、HTTP、App、真实数据库、采集、设备、模型或 Provider。

## 基线、范围与结论

- 基线：`0431d3af779314565e7072a1bd62ba429b5aceb4`；分支：`feature/refactor-c176-meetings-review`；工作树：`.claude/worktrees/feature+c176-meetings-review`。
- `crates/screenpipe-engine/src/routes/meetings.rs` 全部 1584 行已阅读；相邻状态机、note 合并 owner 完整阅读，DB、finalizer、导出 owner、外层门控及消费者按相关合同定向阅读。消费面辅助调查明确区分实际阅读与检索命中，不把全仓引用命中视为逐文件通读，也不据此关闭其他候选。
- **C176 判 reviewed + keep，不新增产品 slice。** 本候选没有历史 slice；不能沿用 C173–C175 的历史 refactor 状态。当前规则已有共享函数或相邻 owner，再迁文件未见足以抵偿新增接线、可见性与验证面的净 Depth/Locality；不是因行数、单 caller 或缺运行环境而保留。
- 发现的查询代际、写入历史门、空 body、响应形状等行为差异单独登记，不在职责调查里修复。keep 不代表这些行为正确、完整或通过验收。

## 源码身份

| 路径（相对仓库根） | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/routes/meetings.rs` | 1584 | 56995 | `f4ebb448752cd72e0bd99137e32f54da506c40b6` | `e2242cdf2868975a39afde98e64a2693c903bafe4486b6631c32c5b8ac054b6a` |

`reviewed_against` 为上述基线；`git rev-parse <sha>:<path>` 复算 Git blob，SHA-256 对文件字节计算，两种身份分开。保留 origin 与 current 原有 baseline/blob/drift，只增补本次 reviewed 身份。

## 完整职责、Interface 与 owner

下列行号均对应基线源码，数量是静态声明而非运行结果。

| 父文件位置 | 职责与 Interface 必知合同 | 相邻 owner / 验证面 |
|---|---|---|
| 1–214 | 请求/响应、默认值、宽容 StopBody extractor、灵活时间解析、日历 claim、room-change decision 解析 | 时间解析复用 `routes/time`；日历持久化归 DB。请求多数 snake_case，room-change camelCase；StopBody 不能随意换成普通 Json |
| 215–235 | `require_meeting_history_access` 按 meeting_start 判受限窗口；无法解析也拒绝 | 仅显式调用者有此时间门，不等于全路由统一门控 |
| 237–335 | camelCase 状态响应；`resolve_meeting_status_from(db, manual_meeting)` 优先有效 manual ID，失效时有条件清槽，再查询最近 active；共享 emit | HTTP、两个 WS 和 watcher 生命周期真实共享这两个函数；不是 UI 自行推断 active |
| 337–387、640–665 | 列表、详情、transcript HTTP 编排与错误映射 | 列表 clamp_start 后调用 DB；detail/transcript 查 meeting 后 guard；transcript 查询归 DB，route 不复制关联/回退 SQL |
| 389–638 | summary-status：reload Pipe 配置、最近 execution/claim 查询与代际过滤、调用纯状态机、补充失败说明 | `routes/meeting_summary_status.rs` 只持纯状态规则；`meeting_summary/notes.rs` 判断有效已保存总结；两表 SQL 是此观察编排的私有实现 |
| 667–855 | delete/update/save-summary/bulk-delete/merge/split 的请求验证、DB 调用与响应映射 | update/start 共用 claim_calendar_event；save-summary 与 finalizer 共用 notes 保存 owner；merge/split 事务归 DB，HTTP 不复制规则 |
| 857–1103 | status/start；录制停止拒绝、恢复/收养/新建分支、日历关联、manual 槽与运行状态及事件接线 | DB 负责行与日历独占，watcher/音频管理负责运行生命周期，route 负责请求编排；不能移动时重排 await 或副作用 |
| 1105–1223 | stop：指定 ID 校验、已结束幂等、清运行态、await 结束落库、可选 typed-text 追加与状态事件 | 不是全链无 DB 等待；先查状态/DB，再做运行态和持久化处理；空 body 是真实消费者合同 |
| 1225–1262 | room-change：验证 decision/current active，发送带 token 的响应事件 | `accepted:true` 只确认事件发送被接受，不证明 watcher 完成房间切换 |
| 1264–1404 | export 请求/响应、输出路径选择、时间/历史门、audio/video-only 分派与错误映射 | HTTP Adapter；抽帧、同步、编码与文件生成策略在 `meeting_export.rs`，CLI 直接调用该 owner |
| 1406–1584 | 七项测试与临时 DB fixture | 六 sync、一 async、零 ignored；未运行，不能将 serde 测试当 extractor HTTP 验收 |

server.rs:782–802 注册 16 个相关 handler 操作，其中 retranscribe 的实现另有 owner；本文件实现其中 15 个。`/ws/meeting-overlay`、`/ws/meeting-status` 另在 server.rs:1286–1287 注册。注册存在不代表权限或真实运行通过。

## 相邻持久化、总结与导出合同

- `crates/screenpipe-db/src/db/meetings.rs:184–224`：bind_calendar_event 在写事务里只绑定空 owner、排除其他 owner，再确认自身归属；重复本 owner 可成功。route 的 claim helper 复用此 owner，不另做唯一性 SQL。
- 同文件 226–278：end_meeting 使用 COALESCE 保留首次 meeting_end，返回 newly_ended，并保护显式停止原因；reopen 清结束字段。列表/详情相关读取有可回收连接重试，不据此声称整条 HTTP 具有共享快照。
- 同文件 538–843：delete 删除会议行；update 只更新 Some 字段。merge 以输入最小 ID 为 survivor，汇总时间/参会人/note 后删除其余行；split 要求 closed 且点严格在区间内部，缩短旧行并新建 split 行。已读实现未见 merge/split 转写重归属 SQL，不能描述为完整媒体/转写重排；删除会议也不等于清除媒体、导出或 Pipe 历史。最小输入 ID 不存在等边界仅登记，不在本次修改。
- `crates/screenpipe-engine/src/meeting_summary/notes.rs:1–216`：识别 1–6 级整词 Summary heading；拒空与明确失败前缀；替换最后一个 Summary heading 至 EOF，保留之前用户内容；HTTP 与 finalizer 共用 save_meeting_summary。此处已有真实共享策略，不再造第二份 note merge。
- `crates/screenpipe-engine/src/routes/meeting_summary_status.rs:1–307`：纯状态机接收已筛到当前输入代际的 execution/claim，无 SQL。live 优先 Idle；execution 事实优先 auto 开关；completed 无有效已保存总结时有 30 秒保存 grace；无 execution 时看 auto、claim 和 90 秒 dispatch grace。11 项 sync 测试未运行，不与父七项混算。
- `crates/screenpipe-engine/src/meeting_summary/finalizer.rs:85–329` 相关段：扫描近期已完成/未保存运行并恢复 note、限制重试及重启补偿，查询用途不同于 summary-status。两者都理解 meeting_ended/代际，但不能只因访问同表就称重复查询实现。**实际 key 规则有差异**：route execution 查询只等于裸 meeting ID，claim 查询接受裸 ID 或 ID@% 并按时间过滤；finalizer 能解析带代际 key，重试查询也接受前缀。此差异不在本次归一或修复。
- `crates/screenpipe-engine/src/meeting_export.rs:65–215` 相关入口：meeting window 解析后复用 range 导出核心，audio 与 video-only 分派、媒体查询、尺寸/临时帧处理归此 owner；只定向读 HTTP 所需合同，不把导出整文件列为完整复核。CLI `src/cli/export.rs:33–82` 直接调用 owner，不经过 HTTP 或其权限链。

## 外层门控：不同合同不可互相替代

| owner | 对会议请求的实际作用 | 不能据此推断 |
|---|---|---|
| `server.rs:337–360,1369–1463` | 会议不在 auth 豁免；启用相应认证配置时校验 header/cookie/query token，活跃 pipe token 与普通 key 有各自路径 | 认证成功不是 history 时间窗口授权；未知 pipe token 在内层放行不代表外层认证放行 |
| `routes/vault.rs:91–111` | 仅 /vault/ 与 /health 免锁；会议与 export 无此豁免，锁定返回 423 | 不等于逐 meeting_start 的历史门 |
| `pipe_permissions_middleware.rs:69–210` | registry 中的 Bearer sp_pipe_* 按 endpoint 权限检查，注入 permissions；Pipe 请求另有 permit 与一般 30 秒预算 | user/app 请求不因此获得相同限制；不是按会议时间授权 |
| `search_only.rs:1–170` | quit-history 暂停写入时允许 GET/HEAD /meetings*、POST /export 等白名单；其他 mutation 返回 409，锁用于等待在途 mutation | 不是普通模式的 history 时间窗口 guard |
| `routes/privacy_release.rs:1–120` | protected_reads 开启时 /export 整面 503；会议不在该原始面禁表，仍有前后 revocation 检查和相应脱敏读取链 | revocation 稳定不等于逐会议历史时间校验，也不证明整个隐私链已运行验收 |
| `routes/search/middleware.rs` | 所核 storage_snapshot 条件没有会议路径 | 不把搜索/帧快照覆盖自动套到会议，亦不推断 DB 内部没有一致性措施 |

读取侧 list 使用 clamp_start，detail/transcript/summary-status 与 meeting export 显式调用 history guard，range export clamp 起点。相对地，delete/update/save-summary/bulk-delete/merge/split 没有同样本地 guard；已核外层门控不补逐会议时间校验。只登记此不对称，不将其夸大为“无需认证即可写入”，也不在本次偷偷补权限行为。

## 真实消费者与 wire 兼容

消费面为定向阅读；未逐一通读全仓 386 处引用。

| 消费者（路径相对仓库根） | 核对的合同 |
|---|---|
| `apps/screenpipe-app-tauri/components/meeting-notes/index.tsx:148–165,206,456–480`、`note-view.tsx:637–706,886–904` | 列表裸数组/分页、detail 裸 MeetingRecord、transcript createdAt、summary-status 的 pipe/not_before、串行 PUT 保存；日历关联与标题/参会人同时发送 |
| `components/meeting-notes/past-meetings.tsx:174–179,348–352` | merge 返回 MeetingRecord；DELETE 消费者忽略响应内容 |
| `app/(main)/home/page.tsx:855–931`、`app/shortcut-reminder/use-meeting-overlay.ts:255–303` | start 可按 ID 恢复/带日历；stop 带当前 ID，主页面可带 append_typed_text；失败或延时后通过 status 重同步 |
| `src-tauri/src/commands/native_actions.rs:1228–1270,1440–1490`、`meeting_live_notes.rs:48–67`、`activity_history.rs:838–856` | 原生 start/stop 先查 status；room-change camelCase body；历史锚点读取裸会议列表；不等于本次运行 native |
| `packages/screenpipe-mcp/src/index.ts:1139–1180,1263–1315,1549–1657` | list/get/start/stop/update/export；stop 无 body；get 先读完整 transcript，再客户端限制 200 段/40000 字符并支持 offset；MCP schema 不暴露所有 route 字段 |
| `crates/screenpipe-core/assets/acp/screenpipe-tools.mjs:1169–1206` | list/detail/transcript 代理，get 无 MCP 那种截断；文本拼接不是 producer 分页 |
| `crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md:52–53,129–141`、legacy 副本及 `src/pipes/builtin_migrations.rs:140` | summary POST 后 GET 验证；fallback 错按 data[0] 读会议列表，与裸数组响应不一致；迁移 prompt 断言不是运行测试 |
| `src/routes/websocket.rs:547,639`、watcher `ui_scan/lifecycle.rs:255–256,405–406,434–435`、`ui_scan/events.rs:93–94`、`audio_process/lifecycle.rs:327–328,441–442,461–462` | WS/watchers 共用状态 resolver 与事件 emitter；已集中 manual/active 的权威解释，不能称它们各持一套状态算法 |

`MeetingRecord`（db/types.rs:433–443）为 snake_case；`MeetingTranscriptSegment`（446–466）为 camelCase；MeetingStatusResponse 序列化为 camelCase（manualActive/activeMeetingId/stoppableMeetingId 等），summary-status 为 snake_case。不要为了样式一致更改 wire 字段。前端/native/CLI/MCP/ACP 的定向范围内未定位到 split、bulk-delete 真实调用，不据此删除已注册公共面。

默认 Pipe 允许表以 GET /meetings* 为主；summary pipe 未见显式 permissions 块。其 POST summary 最终权限来源的完整执行链本次未核实，不能由 prompt 中存在 curl 就推导端点必定放行；此未决点保留，不作权限正确性结论。

## 测试声明与证据限制

父文件 **7 项 = 6 sync + 1 async，0 ignored，全部未运行**。

| 测试属性/函数位置 | 名称 | 实际验证面 |
|---|---|---|
| 1411–1412 | `room_change_choice_is_strict_but_case_insensitive` | 纯 decision parser |
| 1442–1443 | `claim_calendar_event_enforces_single_ownership` | 临时 DB+migrations，调用实际 claim；不是 mock 唯一性证明，亦不是生产用户数据库 |
| 1480–1481 | `export_request_defaults_to_audio_but_allows_video_only` | serde 默认与显式 include_audio |
| 1495–1496 | `test_stop_meeting_request_tolerant_body` | serde/Default；不执行 StopBody 的真实 HTTP extractor |
| 1514–1515 | `test_list_meetings_request_relative_dates` | 列表时间反序列化 |
| 1541–1542 | `test_list_meetings_request_iso_dates` | ISO 日期反序列化 |
| 1563–1564 | `test_list_meetings_request_optional_dates` | 可选日期/默认值 |

相邻/簇外证据单列，全部未运行：

- summary-status 纯 owner 11 sync；notes owner 5 sync+1 async 临时 DB。不是父七项已迁出或本轮新增测试。
- `crates/screenpipe-engine/tests/endpoint_test.rs:2016–2040` 真实构造路由调用 start，检查 recording_stopped 409/允许时 200；`routes/privacy_release.rs:270–300,420–424` 真实调用 detail/transcript 脱敏路径。声明不等于本轮执行。
- `crates/screenpipe-db/tests/single_open_meeting_invariant_test.rs` 验证真实 DB 单 open 约束，不是 HTTP；`tests/meeting_detection_eval.rs` 为检测器状态机；`tests/tags_test.rs:196–204` 只断言 OpenAPI 路径。
- MCP `export-video.test.ts` 为自建 mock /export 与手写格式；`client-transport.test.ts:150–160` 为合成 handler/transport。所核 MCP 测试没有真实引擎驱动 list/get/start/stop/update 的证据，不将工具名断言算端到端覆盖。
- 前端 meeting-notes/index、activity-ledger、calendar-nudge 等相关测试 mock localFetch/status；native meeting_live_notes 的 room-change 测试只核 URL/body。
- E2E 多个 meeting spec 的 helper 直接请求引擎；但 `meeting-summary-recovery.spec.ts:316–430` 拦截部分 window.fetch，属于混合验证，不整体称生产合同测试。其余只核 helper/关键断言的 spec 不冒称全文审阅。
- meeting_export 另有 7 sync 与 1 ignored async 真实导出测试的静态索引；未运行、未将整个导出 owner 计为完整复核。

## Depth、Locality、deletion test 与实施代价

1. **状态 resolver/emitter 保留同一生产 Interface。** 它们确有 HTTP/WS/watcher 多 caller；删除共享 resolver 会使 manual 槽失效清理、active 优先级及 wire 映射重新由调用者承担，已有 Leverage。其依赖不是另一个可替换 adapter 的抽象接口，单纯从 routes 搬到新文件不会增加行为隐藏；反而涉及多个 watcher imports、兼容导出与事件接线。若未来明确改变领域 owner，再以专门范围评估，不把多 caller 本身当必须拆文件的理由。
2. **start/stop 作为请求编排保留。** 日历独占归 DB/shared claim，运行生命周期归 watcher/音频，手动槽及响应归此层。删除编排后必须由另一个 owner 重新组织请求验证、await 和副作用，客户端不能靠一组裸 DB 操作安全替代它；不是说 watcher 当前复制完整 handler。仅抽一个接收完整 AppState/请求并原样返回的 Module，不减少 Interface 必知约束；进一步拆为步骤会额外暴露中间态与顺序。尚未见应集中而未集中的同份生产流程，不以行数制造新 slice。
3. **summary-status 保留当前聚合 Seam。** 调用方现在只需一个响应；删除后需拼 Pipe 配置、execution、claim、已保存 note 和纯状态机输入，复杂度确实存在。状态机和 note 合并已各有 owner，数据库查询与 UI 状态转换并非两份同一实现；finalizer 恢复用途不同，不能合并为通用查询而改变现有筛选合同。key/时间代际差异是需单独验证的行为问题；搬原文既不修复也不证明它，归一则超出行为保持范围。只有出现明确共同的代际合同及验证方案，才值得另立有界工作。
4. **CRUD 与 export 不再套浅层。** CRUD 保留边缘验证/错误映射，事务已有 DB owner；summary 保存已有 shared notes owner。export 是现成核心之上的 HTTP Adapter，删掉 adapter 只是取消 HTTP 入口，编码/同步复杂度仍在核心；再抽 export route 文件主要改变导航和父模块接线，不隐藏新策略。不能从“Adapter 不深”推导删除必要入口，亦不为搬文件增加抽象。
5. **测试不因行数搬迁。** 七项紧邻当前 helper/请求合同，临时 DB fixture 只服务 claim；没有用测试专用替身替换生产算法的新增需求。搬迁需改私有可见性、imports/测试路径及验证映射，而不消除目前分散生产规则。技术上可迁不等于本次有净收益。

因此本次仅完整调查和登记，不生成新 spec、不改产品、不挪测试、不改历史 runner/日志/冻结证据，也不把行为问题混进职责重构。

## 行为线索 C176-B1–B14（仅登记，不修复）

- **B1 状态与序列化：** resolver 优先有效 manual ID，失效时有条件清槽，再取最近 active；status 为 camelCase、record 为 snake_case、transcript 为 camelCase、summary-status 为 snake_case，消费者依赖各自形状。
- **B2 停止 body 与验收缺口：** MCP stop 无 body，依赖 StopBody 宽容 extractor；父测试只测 serde/Default。替换为普通必填 Json 会破坏该合同，具体 HTTP 拒绝状态仍须真实请求验证。
- **B3 日历关联与字段丢弃：** update/start 共享 claim；update claim 失败时不传 title/attendees，但其他字段仍可继续更新。前端有同时发送这三字段的真实调用，不把它描述为整个请求原子失败。
- **B4 总结查询代际差异：** route execution SQL 只匹配裸 meeting ID，claim SQL 接受 ID 或 ID@%；finalizer/retry 接受带代际 key。前者按 started_at/claimed_at 筛最新输入，不等同后者解析 generation；查询错误降为无 execution/无 claim，均最多检查 10 条。未验证带代际运行在 UI 的实际结果。
- **B5 总结状态的不同 grace：** 纯状态机 live 优先 Idle，execution 事实先于 auto 开关；completed 无 summary 有 30 秒 grace，claim 可长期 Pending，无 claim 只有 90 秒 dispatch 窗口。不能把 finalizer 恢复窗口和这两个 grace 合并。
- **B6 写入时间门不对称：** 所列读取端点显式 clamp/guard，delete/update/save-summary/bulk-delete/merge/split 没有同样 guard；已核 auth/Vault/Pipe/search-only/revocation 不补逐会议时间窗口。只登记差异，不声称未认证可写或擅自修权限。
- **B7 启停并非纯 DB 操作：** start 先拒 capture_stopped，包含恢复/收养分支；stop 指定 ID 校验及已结束幂等，有 DB 等待、运行态清理、typed-text 和事件副作用。单 open/日历/首次结束时间保护各有 DB 合同，搬迁不得重排。
- **B8 房间切换仅入队：** room-change 校验当前 active 后发事件，accepted:true 不证明已执行或结果已持久化；token 的后续消费归 watcher，本次未端到端运行。
- **B9 导出并非严格 XOR：** match 的 Some(meeting_id) 分支忽略同时给出的 start/end；无 ID 且只有 end 返回缺 start 的 400。默认 include_audio=true；meeting 分支 guard，range 分支 clamp 起点；protected_reads 下外层整面禁用 /export。
- **B10 删除/合并/拆分范围：** 已读 SQL 未见 merge/split 转写重归属，删除会议不等于擦除媒体/导出/Pipe 历史；merge 仍以输入最小 ID 为目标，目标不存在等异常不在本次修复。
- **B11 总结保存与通用 PUT 不同：** POST summary 拒空/失败内容并通过 shared notes owner 保留最后 Summary heading 前内容；通用 PUT note 不自动套这条合并规则。finalizer 直接走该 owner，不经过 HTTP 权限链。
- **B12 列表 fallback 响应错配：** summary pipe/legacy prompt 与迁移 preamble 使用 data[0]，而实际列表裸数组；这里只登记 prompt 消费错配，不修改受管或历史产物。
- **B13 MCP 截断及暴露面：** get-meeting 的 200 段/40000 字符限制在客户端，producer 返回完整 transcript；ACP 无相同截断。MCP start/update schema 不暴露所有 route 字段，不能称接口能力完全等同。
- **B14 Pipe 权限未决：** 默认允许表主要为 GET /meetings*，summary pipe 未见显式权限块；其 POST summary 最终权限来源未完整追溯。prompt 有调用不能代替放行/验收证据，保留独立后续线索。

## 登记、未运行与后续

- 仅 C176 从 pending/undecided 推进 reviewed/keep；`slice`、implementation、acceptance、integration、task_commits、origin 与其他 239 候选原样。
- 调查计数：**93 → 92 pending / 147 → 148 reviewed**；decision：**92 → 91 undecided / 123 → 124 keep / 25 refactor**。implementation 仍 235 not-started / 5 implemented；acceptance 235 not-run / 1 blocked / 4 passed；integration 236 not-integrated / 4 integrated。
- 本次未运行 Cargo/check/测试、真实 HTTP/WS/router/OpenAPI、DB/并发/日历/权限/隐私整链、ffmpeg/OCR、App/native、多平台/性能、真实会议/采集/模型/Provider。父七项及相邻测试声明不提升 acceptance。
- C176 顶层仍 **not-started / not-run / not-integrated**；静态报告的本地合并不等于候选运行集成。以后若处理 B4/B6/B12/B14 等行为线索，须独立界定与验证，不能据本次 keep 冒称已修复。
- 继续 039 独立 pending 候选；039 未完成。133 仍 blocked，不重试服务/换端口/放宽隔离/宿主回退；043/C125 不重试。无 push/PR/安装/发布，主 checkout 九条 docs/features WIP 与历史证据不动。
