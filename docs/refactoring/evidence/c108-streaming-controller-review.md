<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C108 会议流式转写协调职责复核

日期：2026-11-28。静态阅读、caller/测试定位与 Git 身份复算；不修改产品，不运行 Cargo、App、真实音频、模型或 Provider。

## 基线与结构决定

- 基线：`c47133089a80325bd83b66d2b8672d09ed7b9bfd`；独立分支 `feature/refactor-c108-streaming-controller-review`。
- `crates/screenpipe-audio/src/meeting_streaming/controller.rs`：1528 行 / 61489 字节；Git blob `20a0ddd7d18fa7b7c4436bffadbb6d88b858d84a`；SHA-256 `a2267430d6c946c71cbe6d3db5cb38ab99d3f18015509243a51c1a3b28fcc6a2`。与 origin/current 历史 blob 相同，仍逐段调查当前职责、caller 和测试，不以身份一致代替调查。
- **当前结构 keep，不建产品 slice**。单一会话协调者拥有 active 状态、生命周期事件、tap/后台抑制、设备分发与收尾次序；provider 实现、配置/事件词汇、原始音频持久化和数据库规则已有 owner。逐一评估策略、持久化和词项 helper 后，尚未发现值得实施的进一步结构切片。
- C108 pending/undecided → reviewed/keep；implementation/acceptance/integration 保持 not-started/not-run/not-integrated。文档集成不提升候选级运行状态。

## 完整文件范围与 Interface

| 物理行区间 | 职责 |
|---|---|
| 1–65 | imports、公开 reattach topic、重试/活动/覆盖/stall/grace 常量 |
| 67–105 | 私有 ActiveMeetingStream，含设备 sender/retry、音频/转写时钟与通知状态 |
| 107–387 | 唯一公开启动函数及文档；函数本身 :113–387，共275行 |
| 389–472 | 启动/替换会话、keyterms 合并、就绪检查、tap 和事件 |
| 474–512 | attendee 词项解析与 best-effort DB 查询；原 doc 段落有覆盖标记文字混入，未修注释 |
| 514–652 | live 覆盖/镜像、final 重试/插入/持久化后 callback |
| 654–758 | 结束/status 事件、设备 provider 队列和断线退避 |
| 760–875 | live/error 状态、设备 key、RMS 音频活动、失活与 capture grace |
| 877–1008 | stall 通知、最大时长/原因优先级、provider readiness/error 事件 |
| 1009 | 分隔空行 |
| 1010–1528 | 一个 cfg(test) 模块，519行；18项声明与 fixture |

非测试区间1–1009，共1009物理行，含注释/空行；不将519行测试算成待拆生产。

`meeting_streaming/mod.rs:5–15` 保留私有 controller/config/events/selected_engine 四个 Module；仅从 controller 复导出 start_meeting_streaming_loop 和 MEETING_STREAMING_REATTACH_EVENT。启动函数接收配置、tap/接收端、共享 DB/engine 与可选 insert callback，返回 JoinHandle；调用方还须遵守事件生命周期、录音授权和 handle 停止合同，不只是知道函数参数。

## caller、事件与状态 owner

| 已核实位置 | 当前合同 |
|---|---|
| audio_manager/manager.rs:418–420,544–556 | 创建共享 tap；订阅音频 broadcast 后调用启动函数，是仓内唯一直接生产启动 caller |
| 同文件 :694–748 | 先停生产者并限时排空原始录音，再 abort controller handle；不等同于等待 provider/final 全部落库 |
| 同文件 :1696–1707 | 原始 chunk 已落盘/DB后才判断 background_suppressed，跳过的是后台 STT，不是原始录音写入 |
| core/run_record_and_transcribe.rs:294–307,468–481 | tap active 时发送人工缓冲/采集帧；持续收集原始音频，不等待 controller/provider |
| meeting_streaming/events.rs:27–65 | active 与 suppress_background 为两个独立共享标志；广播 send 不等待订阅者 |
| meeting_streaming/selected_engine.rs:37–119,327–391 | 每设备 provider task；ingest 与 transcriber/最新chunk mailbox分开；发送 delta/final/error，不拥有 controller 状态 |
| meeting_streaming/config.rs:16–60,125–148 | 当前 provider 为 Disabled/SelectedEngine；旧 cloud 字符串宽读映射 SelectedEngine，不代表仍使用已退役 provider |
| App recording.rs:557–575 | 录制恢复后发独立 reattach topic，不重发真正 meeting_started 以免重复触发 Pipe |
| engine meeting_watcher/audio_process/mod.rs:185、ui_scan/mod.rs:136 | 订阅自动结束请求；audio_process/events.rs:75–126匹配目标后才结束DB会议并发结束事件 |
| App meeting_stall_notifications.rs:40–57、meeting_live_notes.rs:164–184 | 消费两个stall topic，转发转写/error/status；真实OS通知与UI行为未运行 |
| engine routes/websocket.rs:269–279 | 允许指定audio事件透传，事件消费者不是 controller 的直接Rust函数 caller |
| db/meeting_transcripts.rs:38–83,159–201,226–361 | segment INSERT OR IGNORE/事务、标覆盖、同设备镜像，数据库规则不在此复制 |

`core/run_record_and_transcribe.rs` 的 Windows tap 测试及 App e2e seed 是相邻验证，不计入 C108 的18项。本次没有改或重跑055/132等历史slice；DB live桥已归 meeting_transcripts.rs，不能再按旧 meetings.rs 行号重做。

## 协调规则与保留次序

- :122–179 disabled 清 tap两标志后返回；enabled先订阅，再查当前活动会议。started/reattach按resolved ID处理，同ID不重复启动；reattach与真正start保持不同topic。
- :247–279 只结束匹配active会话；不匹配的结束保留当前状态。结束发送session-ended、清tap两标志，有live_transcript_seen才标覆盖/镜像，随后status。
- :281–302 final/delta匹配当前会话时更新live状态；persist_finals开启时final另起task持久化，不要求该final仍属于当前active。live信号先于持久化确认，不能把它读作“已落库才抑制后台”。
- :304–325 接收帧先记计数/RMS再非阻塞try_send。Lagged只记录、Closed退出循环；原始录音/回填在相邻任务，不把live队列当耐久队列。
- :328–381 每30秒先apply grace、stall，再判auto-end。max-duration先于inactivity；发送请求不等于同步结束DB会议。live开时15分钟无活动/2小时上限；background-only不参与这些自动结束条件。
- :403–439 合并用户词表与非空attendee额外词项时sort/dedup；attendee按逗号/@/空白/点/下划线拆，至少3个Unicode scalar且含字母，不是联系人读取或邮件服务调用。engine存在且非Disabled才live就绪；provider Disabled即使readiness_error=None仍被supports_live_transcription关掉。
- :514–561 用15秒覆盖窗口依次调用mark与mirror，失败各自记录；不是两次调用组成一个事务。mirror先读segments/chunks再开写事务，选择规则归DB，不能简写为“两次查询”或所有段严格在15秒内。
- :563–652 最多18次尝试，重试间隔5秒（不含DB耗时），不是整体90秒硬超时。empty final成功返回；stream_id空时legacy；仅新插入id>0回调，audio_chunk_id=-id，固定duration5秒、空文件路径、时间截负到0。once当前只产生Ok(true)或Err，保留外层Ok(false)分支，不顺手清理。
- :688–758 设备名+方向为key；mpsc容量128、Full丢live帧，Closed移sender、清live信号/抑制并退避5秒。UUID区分重连stream；发起provider任务不等于等待它收尾。
- :807–875 计数包括空/静音帧；只有RMS output>0.001/input>0.01更新时间。grace推进watermark，即使background-only或预算已满也消费generation；最多4次，仅重置活动时钟，不延后2小时上限。
- :884–927 live且开始至少60秒后检查；零帧是audio-stall，已有帧+45秒内语音+尚无live转写才transcript-stall。两通知分别锁存，不是“最近60秒没帧”或静音必报警。

已读docs/features/user-context/meetings.md:101–141,213–259及音频测试约束；它们是产品背景，不是本次真实录音、授权、模型或性能验收。

## 测试：18 项源码声明，全部未运行

| 分组 | 数量 | 属性位置与实际断言范围 |
|---|---:|---|
| final持久化后callback | 1 async | :1014；两个不同turn写临时内存SQLite，回调负ID能对应DB段 |
| 音频计数/RMS/语音时钟 | 1 sync | :1109；静音、语音、input/output阈值差、空帧和recency过期 |
| stall锁存与静音排除 | 1 async | :1169；阈值、两类条件、静音/旧语音/恢复语音、background-only |
| lifecycle ID别名 | 1 sync | :1247；meeting_id或id，不是整个事件循环验收 |
| attendee词项 | 1 sync | :1266；名字/email拆词、短词、None/空白 |
| live就绪与未就绪启动 | 2 async | :1279,1316；tap active及后台抑制初值，实际调用start_streaming_session |
| inactivity/max-duration | 3 sync | :1344,1354,1483；live失活、最大时长、background-only不自动结束 |
| capture grace | 6 sync | :1369,1391,1422,1435,1454,1468；重置时钟、预算/watermark、无新generation、background-only、硬上限 |
| live转写/错误与后台抑制 | 1 sync + 1 async | :1493,1506；匹配meeting的live信号与错误解除抑制 |

总计13个test与5个tokio::test，无本文件ignored声明。没有把519行测试当作生产代码或把相邻Windows tap测试计入。

- 持久化测试用真实sqlite::memory:与现有DB写入，不是fake DB；没有使用真实用户库。
- 两个启动测试及error/stall测试会调用全局screenpipe_events。events_manager.rs:117–134在lazy初始化时tokio::spawn清理task；尤其stall测试不能改成无runtime的普通test。它断言本地通知标志，未验证桌面OS通知、偏好设置或消费者实际收包。
- live_ready测试创建OpenAICompatible枚举和reqwest Client，endpoint为localhost:0，但只检查engine配置并发session-start事件，没有给route_frame_to_provider发送音频、没有调用transcribe；不能称为真实Provider通过，也不能说完全没有HTTP类型依赖。
- 13个同步测试使用人工samples、Instant相对时间及内存tap；没有启动设备、模型或provider task。事件ID别名测试直接测events.rs词汇，不是外部生产caller。
- 未见本文件直接覆盖整个select循环、重复/跨meeting事件乱序、late final/结束镜像竞态、Full/Closed/重连矩阵、重试全部18轮与callback重复/失败、多个设备及stop-abort收尾的完整测试。声明数不等于覆盖率或运行结果。

后续验证须按具体行为选择测试并隔离全局事件状态；需要runtime的项不能当纯函数执行。不运行整个audio crate来顺带触发设备/模型测试，不沿用旧slice日志冒充本次通过。

## 结构裁决：已评估的 seam 与代价

公开Interface让AudioManager只需启动一个协调task，而不必复制事件订阅、会话替换、tap两标志、设备路由、重试、stall/grace及结束请求。删除该Module后这些规则会回到manager或provider，是现有Depth与Leverage，而非靠文件行数论证。

1. **ActiveMeetingStream与活动策略簇。** RMS、grace、stall和auto-end已有具名私有函数及直接测试；常量、状态字段和验证集中。迁成私有子Module技术上可行，也可保持公开路径与测试访问；不是因为“只有一个caller”或“必须扩权”才保留。当前迁移仍需让协调器知道frame/transcript/error先后更新、tap标志与grace→stall→auto-end顺序，没有收拢一份原先分散的规则。未见需要第二个独立策略Adapter的变化点，不再加转调层。
2. **final持久化/覆盖簇。** :514–652没有直接修改ActiveMeetingStream，确实可形成私有子文件；不是与生命周期技术上不可分。当前方法把DB规则留在meeting_transcripts.rs，controller只保留重试、callback及结束时触发顺序。抽文件能改善局部导航，但不会封装晚到final与收尾的时序，也不会减少DB/事件/callback合同；未证明足以单开行为保持产品slice的维护收益。若未来要收拢flush/等待等时序，必须另立行为变更任务，不能借机械搬运实现。
3. **attendee词项。** 解析与best-effort查询共一小簇，调用只服务启动keyterms；引入新的词项抽象或共享联系人Module会扩大职责，本次不做。
4. **主select循环。** 函数:113–387含订阅、启动探测与select；select本体:181–385。分支围绕同一个active状态并明确结束→停tap→覆盖/镜像→status次序，保持一个owner。将任意分支搬走并不自动缩小Interface，需额外传递active、tap、DB、engine、config等状态。没有据此证明任何未来抽取都无益，只是本轮未发现更小且完整的seam。

provider帧处理已在selected_engine，配置/事件词汇已分离，数据库单writer和原始录音优先已在相邻owner，不为缩短controller再造provider trait、通用timer框架或中间状态包。仅迁测试不计结构收益。

## 行为线索：登记，不修复或宣称缺陷

- **C108-B1 — reattach不等于真正start**：:129–179,183–245先订阅后查DB，重复同ID不启动；独立topic避免恢复触发用户Pipe。App recording.rs发送该topic；保留两条恢复入口，不简化为一次启动探测。
- **C108-B2 — tap两标志与原始录音分开**：live就绪才active，看到delta/final即抑制后台STT，错误/Closed解除；不是最终段持久化成功才抑制。manager在原始chunk落盘后检查该标志，不由live队列决定原始录制写入。
- **C108-B3 — final任务与结束收尾有独立时序**：:281–292为final派生task，允许非当前active的final持久化；:261–263,372–373在select分支await覆盖/镜像，期间协调循环不poll新事件。不能据此直接断言原始录音被阻塞，也不能声称晚到final已完整镜像；等待、积压与竞态需独立运行验证。
- **C108-B4 — stop/closed不是同一显式收尾**：manager.rs:745–748直接abort coordinator，controller audio-rx Closed分支:322–324直接return；这些位置未显式清tap两标志或join provider/final任务。启动session会重置，完整停止/恢复语义待核，不在本轮补清理或判断数据丢失。
- **C108-B5 — live_seen不是永久“曾覆盖”标志**：:742–746及:783–785会清它，结束分支取当时值决定是否mark/mirror；Full丢live帧、Lagged只debug。依赖耐久chunk/回填的全链语义未验收，不把现有标志换成累积值。
- **C108-B6 — grace与stall不同计时基准**：只在语音RMS过阈值时刷新活动；watermark始终消费、最多4次grace、不突破2小时；stall看开始60秒、零帧或最近45秒语音且无live信号，两通知分开锁存，不是最近无帧检测。
- **C108-B7 — 重试/身份/callback保留**：最多18次、间隔5秒但无整体硬deadline；空stream用legacy、DB去重id=0不回调，新段负ID仅在落库后回调。once当前不返回Ok(false)，外层分支保留；未借复核清理或改通知形状。
- **C108-B8 — 事件测试需要runtime且不代表native**：18项=13 sync+5 async；1项真实临时SQLite，事件lazy初始化spawn任务，localhost:0枚举未转写/发网络。stall本地标志断言不是OS通知或多平台音频验收。

## 状态、检查与未运行

本次只新增本报告及更新queue/README/HANDOFF四条文档路径。C108变为reviewed/keep，原origin/current历史字段、slice、implementation、acceptance、task_commits、integration均不回写为实施成功；其他239候选保持。计数为 **99 pending / 141 reviewed**，decision **95 undecided / 121 keep / 24 refactor**。完整passed+integrated仍只有R15、R16、C210、C214；C125保持blocked。

未运行Cargo、测试、App、native、真实音频/录制/会议/凭据、Provider/模型或网络业务。未验证多设备、重连、事件积压/乱序、取消/关机、全部覆盖/镜像/PII/故障、低盘/断电、多平台与性能。keep仅为当前静态结构决定，acceptance仍not-run；不重跑055/132等历史runner，不重试043/C125，不关闭039。
