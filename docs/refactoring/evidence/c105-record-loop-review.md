<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C105 录音会话、实时 tap 与分段收尾职责复核

日期：2026-11-28。完整静态阅读、caller/相邻owner核对、测试定位与Git身份复算；不修改产品，不启动设备、音频、App、模型或Provider。

## 基线与结构决定

- 基线：`bef498e8076ff2583c4587dc7aa527bee46d7f0c`；独立分支 `feature/refactor-c105-audio-record-loop-review`。
- `crates/screenpipe-audio/src/core/run_record_and_transcribe.rs`：1613行 / 65008字节；Git blob `3d7e41eb372e0803393db6d643ae14b8f4fdb778`；SHA-256 `046872359771653c2edb0d5680d295bca30593fdf41286faa0be14ae2af155f9`。与origin/current历史blob相同，仍逐段调查，不以身份一致代替职责证据。
- **当前结构 keep，不建产品 slice。** 本Module拥有单设备录音会话的AEC/raw编排、收集/分段、tap、接收错误及队列flush；DSP、缺口补偿、重采样、SCK拓扑判断和设备重建已有owner。评估过两路循环、锁屏门、接收分类及收尾seam，私有迁移技术上可行，但未发现足以实施的净Depth/Locality收益；不因行数或未跑音频验收而保留。
- C105 pending/undecided → reviewed/keep；implementation/acceptance/integration保持not-started/not-run/not-integrated。文档集成不提升候选级运行状态。

## 完整文件分区与 Interface

| 物理行区间 | 职责 |
|---|---|
| 1–60 | imports、8秒接收/10秒启动常量、静音阈值及mono输出常量 |
| 62–88 | StreamDeath类型、固定Display及Error实现 |
| 90–107 | 静音判别与raw recorder输出转live frame |
| 109–546 | 文档与录音函数；函数本身:113–546共434行 |
| 126–386（函数内） | 输入且软件AEC启用：mic/speaker订阅、重采样、处理/时钟、分段和退出 |
| 388–544（函数内） | raw：SourceBuffer、接收/输出watchdog、分段与退出 |
| 548–636 | recv_audio_chunk及广播/超时分类 |
| 638–757 | SCK真实信号观察、typed stream death、平台输出超时适配 |
| 759–771 | 秒/毫秒epoch时钟 |
| 773–845 | 共用flush_audio：拆尾、入队、超时/断开与指标 |
| 846 | 分隔空行 |
| 847–1613 | cfg(test)模块，767行；测试与run_stopped_recorder等fixture |

非测试区间1–846共846物理行，含注释/空行/平台分支；不等于本机所有分支编入。helper整体:548–845共298物理行，含既有具名函数，不把它们重算成“尚未抽取”。

`core/mod.rs:13–14`声明私有run_record_and_transcribe Module、公开复导出StreamDeath；实现函数虽写pub，不能从crate外经该私有路径访问。**core本身公开**（lib.rs:30），`:91–132`的record_and_transcribe与record_and_transcribe_with_live_tap两个pub包装是对外公开入口，不是crate内专用。旧路径、StreamDeath变体/Display、running/disconnected共享标志、duration与队列/停机时序均属Interface；不因仓内只有一条生产链缩窄公开面。

名称不代表职责：本文件不调用转写模型、不写文件或SQLite。flush成功只表示flume接收成功；磁盘/DB持久化与后续STT在manager。duration按整秒计算，builder.rs:171默认30秒、:236–239可配置；不是所有调用都强制30秒，tests使用1秒。

## caller、状态及资源 owner

| 已核位置 | 当前合同 |
|---|---|
| core/mod.rs:91–132 | 无tap公开包装转到带tap包装；后者是本实现唯一直接生产函数caller |
| audio_manager/manager.rs:1322–1396 | 唯一仓内生产启动链：取已存在stream、设备running、配置duration/AEC及tap，外task内再spawn录音；等待结果后分类错误 |
| 同文件:32–38,1375–1381 | macOS VPIO沿anyhow cause chain按StreamDeath::ReceiveTimeout类型识别并记降级，不解析Display字符串；普通Ok仍被外层标为unexpected exit |
| device/device_manager.rs:298–335 | 停止先将running=false，再stop底层stream；teardown失败保留stream，成功才移除；recorder不拥有native重建 |
| core/stream.rs:542–589 | subscribe取广播接收端；stop先置disconnected，再限时控制native teardown/保留未完成worker句柄 |
| manager.rs:694–751,794–807 | 停设备、abort外层recording handles；消费者最多等5秒队列为空再abort。没有join所有内层recorder或证明正在处理的持久化完成，不能照注释宣称全尾音频已耐久 |
| manager.rs:2352–2378,2465–2506；device_monitor.rs:1609–1626 | 监控已结束handle；排除session设备、按Arc身份防止清理新handle；重启决策与native重建在外部，不在本函数retry同一死stream |
| core/aec.rs:44–89,133–215 | Sonora DSP、10ms/16k帧、队列对齐/等待与bypass已有owner；录音函数只push/process，不复制算法 |
| core/source_buffer.rs:82–183 | raw路径缺口判定、至多500ms补静音及立即drain集中；不是耐久队列，也不保证补回所有广播丢包 |
| utils/audio/resample.rs:70–132 | StreamResampler内部保留partial input，提供独立flush；本文件只用process，未在结束排空该内部尾部 |
| core/sck_output_watchdog.rs:106–130,159–219 | SCK健康历史/45秒静音/拓扑退化/退避判断及拓扑读取已有owner；非SCK与其他平台适配留在recorder |
| meeting_streaming/events.rs:27–95 | tap active与background_suppressed独立，send为同步broadcast best-effort；帧含mono/rate/设备与时间 |

`tests/core_tests.rs:76,150`、cfg(test)的core/e2e_ghost_word_silent_room.rs:98调用无tap包装，不计新增生产链。stream.rs:1087–1149另有macOS ignored真实麦克风/Apple AEC录制写回测试，直接调用实现，不计本文件16项、不运行。测试构造器stream.rs:595–621只建人工广播、无native worker、is_sck_backed=false；不能把fixture名称里的Windows或e2e当真实系统采集。

已读产品meetings.md与docs/TESTING.md音频约束作为背景；录音授权、暂停/过滤、PII释放、原始录音优先及SQLite既有single-writer合同不因本次静态结构判断改变。

## 编排、时钟与收尾的真实范围

- :126–185输入且screenpipe_aec_enabled才走软件AEC。初始mic_deadline=启动时刻+10+8=18秒；只有非空mic chunk续为当前时刻+8秒，speaker流/50ms tick不续期。空mic仍可能触发process，但不当成有效交付续命。
- :187–276在speaker_receiver为None时才通过DeviceManager/默认输出订阅；已持有receiver不会每轮重新选择默认输出。speaker recv错误经.ok()变None，不显式清receiver；mic与speaker样本计数各推导时间，重采样错误只记录，不回退本chunk。
- :292–328 DSP输出同时进collected_audio及active live tap；AEC frame用16k/mono和DSP时间戳。raw :467–481先SourceBuffer补偿再向tap clone，live frame用设备采样率/mono与当前epoch毫秒。两路都不因background_suppressed停录音入队，后台STT抑制由manager落盘后决定。
- :152–153,404–405以rate×duration.as_secs()+2秒尾部为收集门槛；一次callback/DSP输出可越过门槛，flush不强制精确固定长度。flush分离末尾样本作为下一缓冲，不把它概括成重复发送2秒重叠的算法。
- :548–636每次recv_audio_chunk新建8秒timeout；成功收到空Vec也结束本次等待，再次调用重建timeout，不等于刷新设备健康。raw启动elapsed<18秒时超时返回None，因此第一次致命判定并非精确18秒；Lagged只记指标并继续。
- :572–582非空input即使全零也更新交付健康；output仅非空且非静音才更新信号/拓扑。静音定义为非空且每个abs严格小于1e-6，不把空Vec当有效mic交付。
- :699–756 macOS非SCK输出空闲超时非致命；SCK交给已有watchdog，判死时先置disconnected再返回；Windows输出空闲非致命；Linux等其他平台输出走fail_stream_dead先置位。不能把所有平台输出都当普通静音或统一成先flush后断连。
- :335–378,496–535正常分段flush失败以?提前返回；捕获循环部分错误转入final flush，final失败只warn再处理原始错误。AEC typed timeout在final尝试后调用fail_stream_dead，raw capture_failed/StreamDeath在final尝试后置位；但不保证final入队成功或全路径均到这里。
- :166–185,421–439锁屏暂停只在外循环检查，sleep1秒再continue；不保证内循环每帧立即响应锁屏。观察过暂停后解锁直接return Err，不经过末尾flush。已收集缓冲、AEC/重采样内部剩余与取消/abort的完整处置需要单独验证，不借结构整理修复。
- :775–844 flush为空则直接成功；否则拆尾后send_async最多等30秒。成功记chunks_sent；channel断开Err；超时记chunks_channel_full并warn丢段，但返回Ok。此处不写文件，后续manager先落盘/DB的代码不把入队成功追溯成耐久承诺。
- :759–771 SystemTime早于UNIX_EPOCH才使expect失败；普通仍在epoch之后的时钟回拨不会由该expect检出。segment_start_time为秒级墙钟，在regular flush完成后重新取值；live AEC样本推导时间与raw当前时间不是同一精度/基准。

## 测试：16项源码声明，全部未运行

| 属性位置 | 声明与实际范围 |
|---|---|
| :852 async | native_worker_failure_flushes_audio_before_publishing_disconnection：人工stream/capture_failed、零容量flume，断连标志延迟到成功入队；无文件/DB |
| :903 async | aec_mic_callback_stall_requests_recovery_and_flushes_captured_audio：真实Sonora处理人工samples、停mic callback后实时时钟等待，断言typed错误与一次队列尾段 |
| :968 async | aec_silent_callbacks_keep_recording_past_receive_timeout：持续人工零帧约9秒，检查未死亡与交付健康；不是实际麦克风静音实验 |
| :1101 async | stopped_raw_recorder_flushes_each_final_fragment_once：1秒/3.2秒/零样本/空停止fixture，断言最终队列样本 |
| :1123 async | stopped_raw_recorder_keeps_regular_chunk_and_one_retained_tail：duration=1秒、3秒samples，检查regular+final拼接及时间范围 |
| :1143 async | stopped_aec_recorder_flushes_processed_tail_once：Sonora处理后16k/帧对齐和非空长度；不覆盖所有DSP/resampler内部尾部 |
| :1157 async，env | stopped_recorder_emits_real_final_flush_outcomes_for_support：需SCREENPIPE_TEST_AUDIO_TRACE_PATH才建日志文件并测队列成功/断开；无变量直接return，不能当作断言已执行 |
| :1214 async | full_recording_channel_yields_until_capture_can_be_queued：容量1、同线程10ms后消费者排空，验证yield；不测30秒超时丢段 |
| :1267 async，Windows+env | stopped_raw_recorder_persists_short_fragments_with_production_writer：需SCREENPIPE_TEST_AUDIO_EVIDENCE_DIR，调用production MP4 writer写人工fixture；无变量return |
| :1300 sync | live_tap_marks_recorder_mono_output_as_mono：人工4通道配置、mono recorder frame metadata；不测试OS多通道采集/混音 |
| :1317 sync | stream_death_display_is_byte_for_byte_backcompat：固定日志Display字节 |
| :1330 sync | stream_death_survives_downcast_through_anyhow_context：cause chain类型保留 |
| :1347 async | silent_input_preserves_delivery_health_and_resumes_on_the_same_stream：人工零/非零帧与旧Instant值，不是真的等29/30/31/120秒 |
| :1401 async | missing_input_callbacks_still_request_recovery：人工sender保持存活却不发帧，真实等待8秒timeout |
| :1433 async，Windows | windows_live_meeting_audio_tap_e2e_uses_background_recorder_shape：人工sender/tap，验证live与后台队列都收到mono，非Windows native E2E |
| :1521 async | recorder_e2e_keeps_running_after_zero_fill_input：人工speech+快速零帧、读取队列，验证不因零填充断流；不是实际8秒设备回归 |

总计13 async+3 sync，0 ignored；Windows-only两项（:1267,:1433）、env门控两项（:1157,:1267），去重为三个特殊项，不能2+2重复计数。run_stopped_recorder是helper不计测试。macOS ignored真实麦克风测试属于相邻stream.rs另列。

人工广播fixture不打开设备；AEC项仍创建真实Sonora DSP与resampler，不称为全部依赖fake。部分测试使用真实sleep与全局设备交付时间/锁屏偏好，后续如运行需按行为选择和隔离，不将测试名、env早退或源码声明当通过。没有直接断言全部锁屏/解锁/取消矩阵、30秒send超时、SCK/其他平台判死与flush时序、内层task停机/全部内部尾部或真实写盘DB完成。

## 结构裁决：已评估 seam 与代价

外部只需提供stream/running、duration/queue、metrics及可选tap/AEC依赖，即可运行单设备会话；删除本Module，manager或device_monitor将不得不承接两路收集、接收/平台错误、分段/tap与flush协议。复杂度会回到caller，这是现有Depth/Leverage，而不是“一个caller所以不拆”。DSP/缺口/重采样/拓扑判断已各有Module，既有私有helper也保留Locality。

1. **AEC与raw循环。** 实际存在两种处理路径，不是假想变化；拆成两个私有async函数或子Module可保持所有公开路径、无需扩大可见性。它们各有局部状态，主要算法已分别在aec、source_buffer和resample；再迁出将保留几乎相同的stream/queue/tap/metrics输入与flush协议，只把现有连续分支变成文件/函数跳转。本轮未见额外分散规则可收拢，或需要另一个独立recorder Adapter的caller；不为了434行函数而新建循环trait/中间状态包。
2. **锁屏门。** 两路都有近似的paused标志、sleep/continue与unlock Err；私有gate技术上可复用，不是不能抽。当前规则来源已集中在screen_lock.rs:43–46，recorder只组合running/loop状态；helper若只返回pause/rebuild决定，仍须caller维护continue/返回及缓冲处置，隐藏的规则有限。若改变为立即停流或flush则是行为变更，不借机械搬运实现。
3. **分段和收尾。** flush_audio已经是共用seam，封装拆尾/入队/超时/指标。regular+final与错误终结两处结构相似，私有helper可保持现状；但AEC/ raw的断连发布条件与提前退出例外不同，统一还需显式阶段/错误结果或分支标志，并未减少caller的buffer/time/error合同。保留不是声称抽取必改行为，而是没有足够净收益；不另造通用flush coordinator，也不新增耐久/清理保证。
4. **接收与输出策略。** recv_audio_chunk、classify_output_recv_timeout和现有SCK watchdog已拆开“广播结果/平台适配/拓扑决策”；再迁私有receive文件可改善导航，但平台判断没有第二份分散owner。不能把mic_deadline的select与raw timeout强行共用而统一掉不同语义。
5. **类型/时钟/tap helper与测试。** StreamDeath及Display是小而真实的跨Module词汇，移文件不增加Depth；秒/毫秒读取及mono frame包装也无第二份策略可收拢。只搬767行测试不是结构收益，不缩窄公开包装或新增依赖注入框架以制造测试seam。

## 行为线索：登记，不顺手修复或宣称缺陷

- **C105-B1 — 入队不是耐久。** :809–841成功仅flume入队，30秒超时丢段仍Ok、只记chunks_channel_full；manager落盘/DB在之后。stop的5秒队列空判断不证明在途写盘已完，不扩张保证。
- **C105-B2 — 拆尾短缓冲条件。** :794–799长度<=overlap时整段clone并作为保留尾，同时原段发送；可能重复发送的条件分支保留。常规达到门槛时通常len>overlap，final overlap=0；不把该分支无条件说成真实录音重复。
- **C105-B3 — 两路超时不是同一时钟。** AEC初始18秒、仅非空mic续8秒；raw每次recv重建8秒且elapsed<18时再容忍。空帧不更新input交付健康，speaker/tick不续mic；完整timing矩阵未跑（:157–158,218–225,548–633）。
- **C105-B4 — 锁屏/解锁例外。** :166–185,421–439只在外循环暂停，暂停不flush、解锁直接Err不走final；缓冲与授权门观察延迟的完整影响未验，不借结构整理修行为。
- **C105-B5 — 断连发布非统一。** :367–378,527–535部分错误在final尝试后发布；SCK :725、其他平台输出:755→666可先发布，stream.stop:552也先置位；manager嵌套spawn/abort不等于join内层录音。不能承诺所有退出先保存尾段。
- **C105-B6 — 内部尾部与speaker生命周期。** :187–276只在None时订阅speaker，错误不显式清receiver；resampler/AEC可保留内部帧，但结束仅flush collected_audio，未调用StreamResampler::flush或排空DSP队列。质量/默认设备切换与尾部完整性未验。
- **C105-B7 — 时间与段长。** :152–153,404–405按整秒duration+2秒收集，callback可越界；默认30秒非硬约束。segment墙钟秒、AEC样本推导毫秒、raw当前毫秒不同；now_epoch仅epoch前失败，不将普通回拨写成必panic。
- **C105-B8 — typed错误合同。** StreamDeath::ReceiveTimeout经cause chain供macOS VPIO识别，Display字节由测试固定供日志兼容；不是依赖字符串分类（:70–88；manager:32–38,1375–1381）。
- **C105-B9 — tap/静音/丢帧。** live仅看tap.active，background_suppressed不停止原始队列；input零样本是有效交付，空帧不同；Lagged只记指标，SourceBuffer有限补静音不能恢复原内容；mono metadata不等于已验系统混音（:218–244,292–309,467–481,570–599）。
- **C105-B10 — 测试门控与副作用。** 16声明=13 async+3 sync、0 ignored；Windows两/env两有重叠，无变量早退不代表断言执行。人工stream不启设备但AEC用真实DSP，Windows writer可写文件；邻接macOS ignored麦克风项另列，全部未运行。

## 状态与验证范围

仅新增本报告并更新queue/README/HANDOFF四条文档路径。C105补reviewed_against/reviewed_blob与调查/决定/线索；其他239候选对象和所有候选origin、slice、task_commits、implementation/acceptance/integration不动。总计 **97 pending /143 reviewed**，decision **93 undecided /123 keep /24 refactor**；完整passed+integrated仍仅R15、R16、C210、C214，C125仍blocked。

已复算源码行/字节/blob/SHA、测试声明及平台/env分组，检查公开路径和连接代码；交付执行JSON对象/运行状态比较、143项reviewed Git身份、精确四路径及空白检查。只证明证据与总账一致，不替代录音行为验收。

未运行Cargo、任何测试、App/native、真实活动/录制/音频/会议/凭据、模型或Provider；无下载、无业务网络。未验收真实设备/多平台/锁屏权限、并发取消/stop、全部采样率/尾部/队列/磁盘故障、PII与性能。主九条WIP、历史runner/冻结证据均不动；不重试043/C125、不关闭039。
