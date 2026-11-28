<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C110 paired_capture 职责复核

日期：2026-11-28。静态阅读、caller/测试定位与 Git 身份复算；不改产品，不运行 Cargo、平台 OCR、App 或真实用户数据查询。

## 基线与结构决定

- 基线：`e62b3f51c871979dbc996f1cb85725fbfc742877`；分支 `feature/refactor-c110-paired-capture-review`。
- `crates/screenpipe-capture/src/paired_capture.rs`：2561 行 / 103065 字节；Git blob `b7cec48b2e88f31b09ede06c088e310ab58da5f0`；SHA-256 `f65bc36216aeb107cbc986c1b1660611c211a1301d0ea225702227bd2e9deb36`。与 origin/current 历史 blob 一致，仍完整调查当前源码，不以身份一致替代职责复核。
- **当前结构 keep，不开产品 slice**。本文件是 engine/SDK 共用的已授权捕获持久化编排；OCR gate 状态、平台 OCR/AX、JPEG writer 和 DB 单 writer 已有独立 owner。分类规则确有可迁区间，但当前未证明额外 Depth/Locality 收益。
- C110 pending/undecided → reviewed/keep；implementation、acceptance、integration 保留 not-started/not-run/not-integrated。结构决定不等于录制、隐私或故障验收。

## 完整职责与 Interface

| 物理行区间 | 内容与判断 |
|---|---|
| 1–37 | header、Module 文档、依赖与平台 imports |
| 39–78 | gutter 纯文本清理、跨捕获/按需 OCR 的共享 semaphore |
| 80–145 | 像素窗口 bounds/clamp、原位 detach AX 可见性 |
| 147–252 | CaptureContext、PairedCaptureResult；调用方输入与持久化结果合同 |
| 254–818 | 两个公开入口和共同实现；其中 paired_capture_inner 为 277–818，共 542 行 |
| 820–880 | 平台 walk 兼容入口、错误转 NotFound 的共用 Adapter |
| 882–977 | 四张 app/URL pattern 表和两个 meeting scope helper，共 96 行 |
| 978–1026 | OCR crop-normalized → frame-normalized 坐标映射 |
| 1028–1123 | canvas/文本密度 thin 判断及内部 CHROME_ROLES，共 96 行 |
| 1125–1136 | OCR JSON 的 PII 清理 |
| 1137 | 分隔空行 |
| 1138–2561 | 一个 cfg(test) 模块，1424 行，含 34 项声明与 fixture |

非测试部分 1–1137 共 1137 物理行；测试部分 1424 行，均含原注释/空行，不将测试当待拆生产。两个分类区间共 192 行，未把夹在中间的 remap 纳入分类职责。

公开合同：
- paired_capture 接收已取得的 image、可选 TreeSnapshot 与可选 mutable OcrGate；paired_capture_deferred 显式跳过当次文字提取/缓存复用。截图与 AX 获取由 caller 负责，不由函数内重新获取全局焦点树。
- CaptureContext 明确区分 focused、monitor_hosts_focus、ax_screenshot_coherent、screenshot_disabled、in_meeting 和 pixel-space focused_window_bounds。它们不是可以互相推导的同义布尔值。
- PairedCaptureResult 包含帧 ID、媒体路径、文字来源、身份、hash、OCR/cache/gate 观测；accessibility_text 可以是历史命名的 OCR fallback，返回值也不等于所有最终 DB 列的原样副本。
- detach_tree_from_pixels 保留文字、对 nodes 与 semantic_nodes 原位写 on_screen=false；不是删除原始 AX，也不代替 caller 的焦点校验。
- ocr_semaphore 是 crate 根公开共享许可；walk_accessibility_tree 保留旧路径及平台策略，run_accessibility_tree_walk 为 crate 内 Adapter。

## 实际生产 caller 与 owner

| 消费方/owner | 已读合同 |
|---|---|
| capture/lib.rs:18–26 | pub mod paired_capture；crate 根保留五项 re-export，deferred/bounds/detach 还可经 Module 路径访问 |
| engine/event_driven_capture.rs:3489–3511,4092–4123 | 两处 context 装配；过滤后仅像素路径用 deferred，主路径按 defer 标志选择入口，否则传 live gate |
| 同文件 :3844,4031–4080 | 不一致 AX 先 detach；归一化窗口几何转实际像素，截图 scope/未知排除时抑制像素；这些最终隐私门不迁入分类 helper |
| 同文件 :4125–4136 | 帧成功后才提交 semantic，不能让后台解析阻塞录制 writer |
| sdk/recorder-core/src/platform/recorder.rs:1113–1155 | SDK 自有焦点归属判断，传 snapshot、无 gate；不是 engine 完整隐私链或其等价保证 |
| capture/tree_walker_worker.rs:103–119 | Platform Adapter 调 crate 内 run_accessibility_tree_walk；专用线程/隔离/续读归 C111 |
| engine/routes/frames/ocr.rs:208,287–303 | 按需 OCR 同取 ocr_semaphore，macOS 分支将 permit 移进 blocking closure；共享并发预算不能各建一份 |
| screen/snapshot_writer.rs:57–124 | resize/JPEG、create_new 冲突不覆盖、flush/sync；本文件仅调用，不复制文件 writer |
| db/frames.rs:193–294 | 准备 full_text，提交 InsertSnapshotFrameWithOcr，元素随后独立排队；不新开第二 writer |
| db/write_queue.rs:1744–1811 | 实际 frames INSERT，OCR 文本/框在帧列，元素延后；不能照旧注释说仍写 ocr_text 表 |
| capture/ocr_gate.rs:79–147 | 每 app pending/indexed signature 与 crop-relative cached payload；observe 不提交，ocr_indexed 由持久化后确认 |

examples 中的 A/B probe 与测试中的 result/context 构造单列为验证用途，不当生产 caller。audio/tests/audio_pipeline_benchmark/meeting_benchmark.rs:30,101 是本地同名 is_meeting_app，不是本文件 pub(crate) 函数的跨 crate caller。

engine/meeting_watcher/shared/profiles.rs 拥有识别正在通话的 app/signal profile（:9–19,64–87,225–253）；这里的 meeting 表只在 in_meeting 已成立时限定补 OCR 的范围。名单有名称交叠但判定问题不同，不借此归并或让 capture 依赖 engine。

## 编排顺序与保留行为

1. :289–315 限定焦点屏的 tree/身份；不一致 AX 保留 raw evidence，但 pixel_tree_snapshot 不可供像素正文。debug_assert 要求 caller 已把对应节点标 off-screen，不是 release 下自动清理。
2. :317–336 先写 JPEG，disabled 则空路径。JPEG 与后续 SQLite 不是跨文件原子事务；DB 失败可以发生在 JPEG 已写之后，未在本次新增清理或改写录制语义。
3. :348–388 计算终端偏好、AX 可用/薄弱和 active meeting scope。wants_ocr 是门控后的布尔组合，不把三种触发误述成互斥优先级。文本薄弱先看 canvas title/URL，再按节点 UTF-8 字节量与 chrome 比率；变量 chars 与实际 len 字节计数有别。
4. :405–518 计算 clamp 后窗口 crop、detect/union/signature，再 observe gate；无文字不改已 indexed 状态，也不附旧 cached text。Skip 仅在存在 indexed payload 时复用并重映射；无 gate 保留旧触发行为。
5. :525–632 仅 escalation 才做 OCR；平台调用、crop-relative cache 与 frame-space JSON 各有用途。gutter 清理只改 flat text，不改每个 box 文本；失败与合法空结果分开。
6. :638–727 选择 AX/OCR/hybrid、保留 raw tree、清除不一致 hash/像素全文，再对指定文字做 PII。不是完整 raw tree 同步脱敏的全局证明，不移除后续隐私释放门。
7. :748–790 通过现有 DB writer 提交，成功后且 OCR 引擎未失败才确认 gate；合法空 OCR 仍可提交。DB 与 engine 失败不得让未落库内容提前 indexed。

已读 docs/features/user-context/screen-context.md:112–123,143–155 与 docs/TESTING.md 的 OCR/多屏要求。旧 checklist 的终端名单比当前 :356–360 更宽；本次以源码为当前事实，不修改受保护的 features WIP 或以文档代替运行。

## 测试：34 项声明，全部未运行

| 分组 | 声明数 | 位置 |
|---|---:|---|
| 异步持久化/截屏开关/AX 与 OCR 编排 | 14 | :1149,1236,1279,1343,1416,1611,1948,1991,2039,2078,2228,2321,2383,2460 |
| OCR JSON PII | 4 | :1480,1494,1501,1511 |
| plain text PII/disabled | 3 | :1525,1544,1554 |
| detach 可见性 | 1 | :1594 |
| thin/canvas/meeting scope | 10 | :1660,1677,1683,1694,1808,1821,1836,1857,1883,1892 |
| window clamp | 1 | :2291 |
| OCR 坐标映射 | 1 | :2534 |

合计 14 tokio::test + 20 test，无本文件 ignored 声明。同步项是纯 helper/库调用；异步项使用临时 SQLite/目录与 SnapshotWriter，不是 fake DB。合成图像也不等于 fake OCR。

从输入与生产分支可定位下列 9 项会进入平台 OCR 路径（未执行，不声称 OCR 成功）：
- deferred_extraction_persists_pixels_and_recovers_after_reopen 的恢复段，55 字节 AX 节点低于 100 字节 thin 阈值；前两次 deferred 不 OCR。
- test_paired_capture_without_accessibility、test_paired_capture_empty_accessibility_text，缺文字且无 gate。
- test_paired_capture_with_accessibility_text，26 字节 AX 节点同样进入 thin fallback，不能只凭测试名认定跳过 OCR。
- meeting_app_in_meeting_without_gate_keeps_legacy_forced_ocr。
- meeting_gate_crop_escalation_runs_ocr、window_bounds_blind_the_gate_to_neighboring_window_text 的无 bounds 对照、window_local_fingerprint_is_invariant_to_window_moves 的首次输入、meeting_gate_retries_after_failed_db_insert。

另 5 项异步测试不应笼统列成必然 OCR：screenshot_disabled、detached+disabled 分支不 OCR；meeting_app_outside_meeting_gets_no_forced_ocr 用 150 字节丰富 AX；meeting_app_in_meeting_gate_skips_ocr_when_no_text_regions 做 detect 但空图不 escalation；non_focused_monitor_keeps_pixels_without_any_text_or_element_reference 初始/恢复用 150 字节丰富 AX，循环由非焦点门禁止 OCR 与缓存复用。它们仍有真实临时 DB/文件操作，不等于全 fake。

现有测试覆盖/断言与执行结果分开：文本来源、失配 raw evidence、background 隔离、meeting scope、crop/move/cache、DB 失败重试有源码断言；未见本模块对取消时 permit 生命周期、全部 engine failure、完整 raw PII/异常 JSON、所有边界/故障/多平台的完整矩阵。没有执行名单、binary list 或 passed 计数。后续 runner 必须显式选名并核平台路径，不能整模块运行来冒充纯合成验证。

## Depth、Locality 与候选 seam

此 Module 把 engine 与 SDK 的已取得像素/AX 转为一个帧结果，隐藏 OCR 几何重映射、状态提交、来源投影和 writer 顺序。删除后两类 caller 都要重新实现这些规则；这部分有真实 Leverage。文件不是靠 tests 行数支撑价值，也不因为函数长就自动应拆。

本次明确考虑了分类簇：:882–977 与 :1028–1123 共 192 行；包含四表、meeting_app/URL 与 thin 判断。迁成私有子模块技术上可行，不必扩大公开 Interface；测试可保留同一路径或按职责定位。不采纳“只有一个 caller 所以永不拆”作为通则。这里具体的收益缺口是：pattern 和薄弱判断本已集中，唯一生产编排仍需组合 terminal、in_meeting、focus、disabled、deferred 和 gate；只搬表/函数不减少这些合同、不收拢分散修改，也未提供新的可替换 Adapter。OCR gate 的 pending/indexed 状态已由独立 Module 集中，不能为形成更大私有文件而再复制一套状态。

另考察了主流程内部抽取：JPEG→detect→OCR→投影→PII→DB→gate commit 是现有执行次序与提交点，不是任意可交换步骤。当前泛化抽取会暴露 crop、cache、failure、source、hash、PII 和 commit 的大量中间态；未发现一份更小 Interface 同时封装完整规则的实施方案。保持当前顺序比新增参数包/转调层更小，不宣称未来任何 seam 都不可能成立。

clamp/remap/PII/semaphore/walk 也没有因分类簇讨论被一起打包；各自已有明确窄用途，兼容入口与共享 permit 的外部调用合同保留。不以搬测试或拆声明作为结构收益，不开产品 spec、不引入依赖。

## 行为线索：只登记，不修复

- **C110-B1 — 焦点与像素一致性是输入合同**：:289–315,679–709 把 stored AX 与 pixel text 分开；debug_assert 依赖 caller 事先 detach，release 不自动执行断言。非焦点屏禁止身份/文字/元素引用，不把调度 active 当焦点证明。
- **C110-B2 — gate 提交晚于持久化**：:748–790 只有 DB 成功且引擎未失败才确认 indexed；合法空 OCR 会提交。JPEG 先于 DB，不声称跨文件 atomic，也不在重构调查中新增补偿删除。
- **C110-B3 — 一个 OCR 许可服务多个入口**：:68–77,565–592 与按需 handler 共用 semaphore；capture 在 async 作用域持 permit 并等待 blocking task，没有如 handler :296–300 那样移入 closure。取消与 task 生命周期的结构性差异待按真实 caller 另核，不能据此声称整个调用链已满足 abandoned-work bound；本次不修。
- **C110-B4 — 旧 walk 入口的线程策略**：:824–879 Windows 是 thread_local cached walker + update_config，其他平台该入口新建；失败映射 NotFound。C111 owner-thread Adapter 直接调共用 runner，不把缓存和线程生命周期当普通搬运工具函数。
- **C110-B5 — 相似会议名单用途不同**：:906–975 在 active meeting 下限定 OCR scope；engine profile 判断是否在通话，audio benchmark 为本地同名测试 helper。不是跨 crate caller，也不以字符串相同归并名单或新增 engine 依赖。
- **C110-B6 — 薄弱计数是字节与角色启发式**：:1093–1114 使用 node.text.len()，<100 或 content ratio<0.3 视薄；canvas title/URL 提前 true，meeting 名称本身不是 thin。真实识别质量与 UI chrome 分类未验收。
- **C110-B7 — 合成 fixture 可以触发原生 OCR**：34 项中 14 async/20 sync，9 项可进入平台 OCR，non_focused 项不能误计；后续 runner 显式选名，不把临时 DB/人工图片当 fake 引擎。
- **C110-B8 — 文本、框与 raw evidence 不是同一释放面**：:602–609 gutter 只改 flat text；:711–727 PII 作用于指定文本/JSON；:1128–1135 异常 JSON 原样回退。raw tree、返回 accessibility_text 与 DB full_text 投影不同，不能从某个已脱敏字符串推断完整隐私安全。

## 状态与未运行

只新增本报告并更新 queue/README/HANDOFF，共四条文档路径。其他 239 候选、历史 slice、固定证据与三维运行状态不变。计数变为 **100 pending / 140 reviewed**，decision **96 undecided / 120 keep / 24 refactor**；完整候选 passed/integrated 仍只有 R15、R16、C210、C214。

未运行 Cargo/测试/构建、平台 OCR/AX/UIA/AT-SPI、App、真实像素/录制/会议/凭据、网络/Provider 或付费模型。没有验证首启授权、取消/并发、全部 gate/PII/fault、低盘/断电、多平台、多屏或性能；静态 keep 不提升 acceptance。043/C125 保持 blocked、不重试，039 整轮继续。
