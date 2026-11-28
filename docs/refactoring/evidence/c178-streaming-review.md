<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C178 时间线 WebSocket 完整静态复核

日期：2026-11-29。调查基线：`7d657930d62fc1738f76e5f3cb2703e0b1bbe1cf`。分支：`feature/refactor-c178-streaming-review`。

## 1. 范围、身份与结论

完整阅读 `crates/screenpipe-engine/src/routes/streaming.rs` 的全部 1573 行，并补读此前工具截断的区间；相邻 owner 和消费者按下文范围定向核对，不冒称通读整个子系统。本候选没有历史 slice。本次仅静态调查和四份文档入账，不改产品、历史 spec、runner 或冻结证据，不运行编译、测试、服务、App、真实数据库、设备或模型。

| 文件 | 物理行数 | 字节 | Git blob | SHA-256 |
| --- | ---: | ---: | --- | --- |
| `crates/screenpipe-engine/src/routes/streaming.rs` | 1573 | 65084 | `f2466fc2368e9ebd9d547382ad8778be88269cda` | `9bfe3a033f37108195c45666eca90c6870ff332eeb61e723852833192607b4a9` |

Git blob 已通过 `git rev-parse 7d657930d62fc1738f76e5f3cb2703e0b1bbe1cf:crates/screenpipe-engine/src/routes/streaming.rs` 复算；SHA-256 是工作树文件字节的另一种身份，不与 Git blob 混写。当前 blob 与 queue 原登记一致，保留原 baseline/blob/drift，另加 reviewed 身份。

结论：**reviewed + keep**，不新增产品 slice。时间线请求、cache/DB/live 编排、投影与发送策略已有具名函数；DB 音频归并、缓存、历史策略和 WebSocket 生命周期分别已有 owner。批处理状态进一步封装技术上可行，也能隐藏 buffer/deadline 的配对约束，但当前未见策略分叉或足以抵偿接线、可见性和验证变更的净收益；不因行数、单 caller 或未运行而判 keep。keep 不表示所登记行为均正确，更不表示运行验收通过。

## 2. 职责与 Interface 穷举

以下区间均指 `crates/screenpipe-engine/src/routes/streaming.rs`。

| 区间 | 当前职责与调用方必须知道的合同 |
| --- | --- |
| 1–99 | 请求的 flexible datetime、order/limit、`StreamCompletion` 与 `StreamEvent`；history 请求期 clamp，完成对象保留原始请求范围；全旧范围可直接完成。 |
| 101–181 | display 默认/上限 10000，DB fetch 非零即取最多 10000；partial cache 按时间比例分配 display 预算；原地均匀下采样保序及两端，0/1 分别清空/保头。 |
| 183–363 | snake_case DTO 和两阶段投影；`text`/`ocr_text` 别名、offset/fps、媒体/设备/音频/speaker/machine 元数据；过滤自身 App，只在首个 device 挂音频，必要时生成 audio-only 占位，不发送图片像素。 |
| 364–410 | WebSocket upgrade、共享连接数准入、lifecycle/connection guard、mpsc 容量 100、连接内 sent IDs 与 live 标记；超上限是真实 HTTP 503。 |
| 411–624 | 接收解析；today 最多等 cache warm 30 秒，读覆盖范围并分配 cache/backfill 预算；过去范围查询另有 120 秒 timeout；两个回填任务均由 lifecycle 跟踪，逐范围发送 Complete。 |
| 625–845 | cache/DB 初始事件、live frame、late audio、部分批次 deadline 与 keepalive 的 select 编排；发送期 history 再检查；完成前 flush；两主任务任一结束或 shutdown 即结束连接回调。 |
| 848–902 | 有界 DB 读取、按 timestamp/offset 排序后下采样、投影与最大时间追踪；请求方向转换。 |
| 904–973 | 首条 arm 100ms deadline、100 条容量触发、目标 8 MiB 的 JSON 数组分片、实际 sink 发送；单行超限及失败时重试粒度见行为线索。 |
| 975–1573 | 23 项内联测试、合成 DB/router fixture、DTO fixture；测试与生产私有函数跨同一 Interface，无本次迁移。 |

`create_time_series_frame` 虽声明 `pub(crate)`，定向 Rust 引用检索只定位同文件两处生产调用及测试；不把声明可见性误写成跨模块共享事实，也不据此缩窄已有可见性。

## 3. 相邻 owner 与外层合同

- `crates/screenpipe-db/src/db/timeline.rs:74–443`：`find_video_chunks_limited` 在 `consistent_read` 内取得 heavy-read 许可，frame cap 为 1..10000，辅助查询有独立上限。SQL 对时间双端 inclusive，排除 cloud 媒体，按方向在下采样前 LIMIT；文字预览最多 200 字符，Hybrid 走 payload preview。音频 offset 校验、普通/live 转写去重、±15 秒挂载与无匹配帧时的合成归 DB owner，不在 route 再实现。
- `crates/screenpipe-engine/src/hot_frame_cache.rs:85–270`：frame/audio 的 BTreeMap、广播、UTC 日切、coverage、warm watch 和 inclusive 范围查询归缓存 owner；日切在 push 时执行。route 消费 coverage 与 warm 结果，不新建第二套缓存。
- `crates/screenpipe-engine/src/routes/websocket.rs:118–254`：共享上限 100 的连接 guard、TaskTracker 和全局 shutdown。`spawn` 为 AbortOnDropHandle；`spawn_detached` 只由共享 shutdown 取消，不是按请求代际或每连接自动取消。`on_upgrade` 返回 HTTP Response，后续 socket callback 另行运行；不能由 middleware 包住升级请求推断锁覆盖整个 socket 生命周期。
- `crates/screenpipe-engine/src/history_access.rs:23–68`：共享动态 policy，以 `timestamp >= cutoff(now)` inclusive 判断；route 同时做请求期范围 clamp 和发送期逐项检查。年龄限制不等于内容释放授权。
- `crates/screenpipe-engine/src/server.rs:1283,1331–1439`：唯一 GET `/stream/frames` 注册在 OpenAPI 生成之后，不称该 WS 已有 OpenAPI operation。入站执行顺序与 layer 声明相反；认证开启时 stream 不在 `:337–348` 的 auth 豁免名单，不能套用 health 例外。
- `crates/screenpipe-engine/src/routes/vault.rs:91–111`：锁定时 stream 不在 `/vault/`、`/health` 例外中，升级请求返回 423。Pipe endpoint 权限与认证也不等于逐消息历史过滤；本次未验收完整权限链或已连接 socket 的热变更。
- `crates/screenpipe-engine/src/routes/privacy_release.rs:23–40`：protected reads 开启时 `/stream/frames` 整面返回 HTTP 503、`privacy_surface_unavailable`、`retryable:false`。该直接分支不是后续 `pending()` 的 `retry-after:5` 暂态响应，不能承诺等待即恢复。
- `crates/screenpipe-engine/src/routes/search/middleware.rs:14–26` 不给 stream upgrade 包 `read_snapshot`，读取一致性归 DB 调用。`crates/screenpipe-engine/src/search_only.rs:37–87` 的历史白名单不含 `/stream/frames`，suspended 时升级请求 409；普通模式下的 MUTATIONS 读锁包 HTTP 请求处理，未证明覆盖 detached socket，故不登记“整个连接阻塞收尾”的推断。

## 4. 真实消费者及文档核对

| 消费面 | 已核对范围与合同 |
| --- | --- |
| React 时间线 | `apps/screenpipe-app-tauri/lib/hooks/use-timeline-store.tsx:390–767,819–834`：连接 `/stream/frames`；descending、limit 2500，全日请求与同 socket 下一日预取；数组 buffer、500ms flush、audio_update 合并、legacy 单帧；`:477–487` 识别裸 JSON 字符串 keepalive；Complete 仅匹配当前本地日双边界，重连后重发请求。 |
| Swift 原生时间线 | `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineAPI.swift:61–85,136–189,241–259,338–429` 等定向段：默认 limit 2500，request/response 四形状解码，单 pendingRequest、重连退避；最大消息 `64 * 1024 * 1024` 并赋给 socket。单槽与陈旧回调保护不等于服务端请求代际。 |
| 工具与其他路径 | 已确认的生产消费者为上述两类；定向检索未定位其他 MCP/CLI/SDK 生产消费者，不把搜索未命中当全仓不存在证明。`crates/screenpipe-engine/examples/timeline_ui_simple/index.html:225–258` 使用 EventSource/SSE，不能完成当前 WS upgrade；示例不是生产合同。性能/探针脚本不作为验收运行。 |

`docs/NATIVE_TIMELINE.md:70–87` 描述请求范围、批次、keepalive、audio_update 与 Complete；`docs/features/user-context/screen-context.md:210–217` 明确有上限/降采样、媒体路径及文字投影而非原始全量导出；`docs/features/user-context/interaction-events.md:190–197` 不承诺返回 ui_events。`docs/features/user-context/controls-lifecycle.md:74–77` 的释放限制须与上述直接拒绝分支区别，不由笼统的 503/retry-after 描述推导 stream 可重试恢复。本次不修改功能文档或主 checkout 的九条 WIP。

## 5. 测试声明与实际验证面

源码 attribute/函数名静态复算：**23 项 = 19 sync + 4 tokio async，0 ignored，全部未运行**。此前口头估数不是证据，以此清单为准。行号为函数声明行，均在 `crates/screenpipe-engine/src/routes/streaming.rs`。

| 类别 | 函数名与行号 |
| --- | --- |
| async 合成真实 router | `timeline_websocket_completes_empty_cached_and_database_ranges` :981；`timeline_websocket_reads_saved_history_with_screenshots_off` :986 |
| 编码与音频投影 | `websocket_batches_are_split_by_encoded_size` :1144；`test_audio_not_duplicated_per_ocr_entry` :1194；`test_multiple_audio_entries_not_duplicated` :1223；`test_no_audio_entries_handled` :1248 |
| 请求与 history | `test_stream_frame_limit_is_bounded` :1264；`restricted_stream_clamps_crossing_ranges_at_the_inclusive_cutoff` :1284；`restricted_stream_marks_wholly_old_ranges_empty` :1307；`unrestricted_stream_preserves_old_ranges` :1319 |
| DB/cache 预算 | `test_stream_db_fetch_limit_uses_memory_cap_not_display_limit` :1333；`partial_today_cache_reserves_slots_for_older_db_frames` :1345；`full_today_cache_keeps_the_entire_display_budget` :1376；async `timeline_fetch_downsamples_after_bounded_db_fetch` :1388 |
| 下采样 | `downsample_keeps_both_ends_and_spans_range` :1455；`downsample_preserves_descending_order` :1466；`downsample_noop_when_under_limit` :1477；`downsample_limit_one_keeps_head_without_panicking` :1484；`downsample_limit_zero_clears` :1491 |
| 过滤、deadline 与占位 | `test_create_time_series_frame_filters_screenpipe_app_names` :1498；`test_stream_batch_deadline_is_armed_once` :1510；async `test_pending_batch_flush_only_waits_when_armed` :1526；`test_audio_only_frame_creates_placeholder` :1541 |

前两个 async 共用 `:990–1095` fixture：临时 Hybrid DB、合成帧与 seal、可选 warm cache、disabled AudioManager、真实 SCServer router、临时 localhost listener 和 tokio_tungstenite；断言范围完成并关闭资源。截图关闭时读取已存历史不是关闭整个路由。这里只阅读测试，不启动 listener，不使用真实活动数据，也不称 App/native 端到端。DB 下采样项造 3000 帧、display 2500，不能证明超过 10000 个候选的全天完整覆盖。

编码测试用 24 行及重复的大段文字断言多消息可解码、目标大小与 buffer 耗尽；未直接覆盖单行超限、发送中断或序列化失败后的重试。deadline 测试检查首次 arm 不延后；不等于真实调度延迟验收。

簇外证据全部未运行，并区分验证面：

- `crates/screenpipe-engine/tests/stream_frames_test.rs:30–279` 两项非 ignored 测试：`test_dense_range_stream_spans_full_requested_window`、`test_large_production_stream_is_split_for_native_clients`，使用合成 DB 和真实 router/WS；后者构造超过 64 MiB 的逻辑响应并要求各消息不超过 8 MiB。该特定 fixture 不把“单行也有硬上限”变成生产保证。
- 同文件五项 ignored：`test_new_frames_not_pushed_to_client_bug`、`test_multiple_clients_receive_new_frames`、`test_frames_filtered_by_time_range`、`test_reconnection_receives_fresh_data`、`test_empty_time_range`；需要运行中服务，不执行。
- `apps/screenpipe-app-tauri/lib/hooks/use-timeline-stream-completion.test.ts:51–71` 是真实 store 配合 fake WebSocket；Swift `apps/screenpipe-app-tauri/src-tauri/swift/timeline_stream_tests.swift:12–40`、`apps/screenpipe-app-tauri/src-tauri/swift/timeline_tests.swift:142–210` 是 headless 合同断言，不是原生 App 运行。
- `apps/screenpipe-app-tauri/e2e/specs/timeline.spec.ts:147–244` 是拦截 WebSocket 的 App 探针，跳过 native timeline 模式；只核定向段，不冒称通读或通过整个 E2E。

## 6. Depth、Locality、deletion test 与实施代价

1. **请求与流编排保留**：server 和两类客户端只跨请求/消息 Interface，不必理解 cache coverage、DB cap、投影、live 和完成前 flush 的顺序。删除 handler 不会让这些复杂度消失，替代服务器 owner 必须重建；不能直接声称现有客户端已经各有同一实现。cache/DB/lifecycle 已是依赖 owner，无需再加接受完整 AppState 的转发层。
2. **批处理私有函数簇保留**：编码和 deadline 规则已分别集中；删除这些函数会把编码、字节核算及首次 arm 规则内联回发送循环，函数本身有真实作用。仅搬到私有子 Module 并继续透传 buffer/deadline/sender 不减少 Interface。进一步设计 BatchState 能隐藏配对与 reset，是真实可选收益，不能以“只有一个 caller”否定；但容量分支、Complete 顺序、audio/keepalive 直发和失败退出仍属发送编排，当前无已发现的 reset 分叉。为此改生产状态表示、移动 DTO 依赖及测试路径，尚未显示足以另立行为保持 slice 的净收益。
3. **预算与下采样保留**：三种预算分别回答 display、DB 内存与 partial-cache 配比，不是同一限制的重复实现；纯函数已给测试明确 Seam。DB 自己的硬 cap 是数据读取保护，不应为“去重”删掉。再抽通用采样 Adapter 没有第二个实际变体支持。
4. **投影保留**：DB FrameData→TimeSeriesFrame 与 TimeSeriesFrame→wire 承担不同模型转换；live 路径字段相似，但输入形态和音频挂载不同。可进一步共用字段构造，不过需处理所有权与 payload 差异，当前已知规则没有多份分叉，不据相似字段批量改写。
5. **测试保留**：相关断言已经直接调用生产私有函数；单纯搬测试只改变导航和访问关系。fixture、测试 helper 与真实 owner 的差别已列明，不把测试行数当待迁生产职责。

以上判断是当前结构收益判断，不是给并发、错误、内存或权限行为背书；行为修复必须独立界定。

## 7. 行为线索（仅登记，不修复）

- **C178-B1**：history 请求期以 `end < cutoff` 判断全旧，交叉范围抬高 start；Complete 仍携原始范围；发送期 frame/audio 再按当前 now 检查，inclusive 截止不冻结于连接创建。
- **C178-B2**：display 默认/上限 10000，非零 DB fetch 取最多 10000，SQL LIMIT 早于 route 下采样。下采样保住的是已选集合两端，不保证任意密度全天原始数据都被抽到。
- **C178-B3**：today 判定结合缓存 UTC 日与请求 end>=now；warm 最多等 30 秒但 bool 结果未检查；无 coverage 时 cache display 预算为零，partial coverage 按跨度留 DB 名额，0/1 等边界另有逻辑。
- **C178-B4**：同一连接新请求清共享 sent IDs 并更新 live 标记，没有 request generation 或取消旧回填；旧 detached 任务与新范围可交错。React 同 socket 有相邻日预取，不能未经验证假设单一请求串行。
- **C178-B5**：today backfill 在此处没有 past 分支的 120 秒 timeout；detached 任务受全局 shutdown 跟踪，但不自动随 socket close 取消。通道发送失败的处理随路径不同，不承诺关闭连接立即停止 DB 工作。
- **C178-B6**：live 只按 live 标记、history 与 sent ID 筛选，未按当前请求 start/end 过滤；自身 App 的 ID 在过滤前已登记。broadcast lag 仅记录日志，不在这里补发丢失项。
- **C178-B7**：批次容量 100、首次入队 arm 100ms 且后续不顺延；编码按 UTF-8 JSON 字节以 8 MiB 为目标拆数组，但单行超过目标仍整行发送。Swift 上限 64 MiB，WebView 默认上限与极端单行相容性未验证。
- **C178-B8**：编码先 `mem::take` 清 buffer，再序列化和逐消息发送；中途失败不保留剩余 buffer，恢复粒度是客户端重发请求，不是逐片确认或服务端可靠投递。
- **C178-B9**：Complete 在同一初始事件 channel 排在该任务帧之后并先 flush；多个任务、live/audio 仍可交错。无效请求 JSON 仅 log，无对应错误/完成响应；keepalive 为裸 JSON 字符串，audio_update 是独立对象，不经 frame 字节拆包。
- **C178-B10**：wire 为 snake_case，`text` 与 `ocr_text` 双份；音频仅挂首 device，纯音频可形成占位，媒体路径不等于图片像素或完整元素/输入事件导出。
- **C178-B11**：stream upgrade 不享 auth/Vault 的 health 例外；protected reads 整面 503 retryable:false，search-only suspended 时 409，连接数上限另有真实 503。middleware 的 HTTP upgrade 生命周期不等于 detached socket 生命周期，不推断整连接持锁。
- **C178-B12**：React Complete 按当前本地日匹配，下一日预取没有相同主请求 timer；Swift 重连单 pendingRequest、64 MiB 上限。已核范围不证明多范围并发、乱序 Complete 或全部重连恢复正确。
- **C178-B13**：DB inclusive、文字 200 字符预览、音频 offset/±15 秒归并及负 ID 合成由 DB owner 决定；缓存 coverage/warm/日切由 cache owner 决定，不为迁移改变源数据或复制这些规则。
- **C178-B14**：SSE 示例与当前 WS 路由协议不同；部分文档对 503/retry-after 的概括不替代直接拒绝分支。只登记，不修改示例、文档 WIP 或历史证据。

## 8. 入账与未运行

queue 仅更新 C178 的 reviewed 身份、investigation、decision、行为线索、risks 和 next；origin、旧 current baseline/blob/drift、slice、invariants、implementation、acceptance、integration、task_commits 原样。由 pending/undecided 推进 reviewed/keep 后，240 项应为 **91 pending /149 reviewed**；decision 为 **90 undecided /125 keep /25 refactor**。运行三维仍为 **235 not-started /5 implemented**、**235 not-run /1 blocked /4 passed**、**236 not-integrated /4 integrated**。

本次静态文件/JSON/身份/范围校验不算运行验收。真实 WS/HTTP、认证/Vault/Pipe/隐私热变更、DB/缓存并发、取消/超时/失败恢复、极端消息内存、前端渲染、App/native、多平台和性能均 not-run；C178 顶层仍 not-started/not-run/not-integrated。文档本地合入不提升这些维度。133 保持 blocked，不重试服务/换端口/绕隔离；043/C125 不重试，039 未完成。
