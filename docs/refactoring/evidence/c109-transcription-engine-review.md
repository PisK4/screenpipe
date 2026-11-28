<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C109 所选转写引擎与会话职责复核

日期：2026-11-28。完整静态阅读、连接代码核对、测试定位及 Git 身份复算；不修改产品，不运行 Cargo、App、音频、模型或 Provider。

## 基线与结构决定

- 基线：`a30e40ba38d3b7a30bbb5274d8a0ad85c5c4f9d5`；独立分支 `feature/refactor-c109-transcription-engine-review`。
- `crates/screenpipe-audio/src/transcription/engine.rs`：1482行 / 67519字节；Git blob `3d27f00fc44589a7d56ecbdb21c5141c04e18da0`；SHA-256 `55961c2a6aca12d96d36cc0e5a5654445c494f75ffc7f26e363e91889e0708a8`。与origin/current历史blob一致，仍完整调查，不以身份一致代替职责证据。
- **当前结构 keep，不建产品 slice。** Module集中拥有所选backend工厂、共享模型与每次会话状态、恢复和分发；Whisper模型/推理、HTTP上传与Windows provider选择已有独立owner。私有迁移及去重技术上可行，但本轮未证明足以实施的额外Depth/Locality；不是因缺少native验收而判keep。
- C109 pending/undecided → reviewed/keep；implementation/acceptance/integration仍为not-started/not-run/not-integrated。文档集成不等于候选级运行验收。

## 完整文件分区与 Interface

| 物理行区间 | 当前职责 |
|---|---|
| 1–90 | imports、公开WhisperSharedContext与错误投影、初始GPU→CPU加载 |
| 92–142 | feature门控的私有mlx_memory，含:119–124测试专用函数 |
| 144–147 | test+parakeet-mlx专用内存查询包装 |
| 149–185 | 公开TranscriptionEngine及feature门控变体/共享字段 |
| 187–197 | cfg(test) unavailable engine构造helper |
| 199–231 | 额外keyterms合并、Parakeet词项投影 |
| 233–664 | 工厂/诊断与各backend选择、缓存/下载/降级；new本身:235–273 |
| 666–851 | session创建、共享Whisper恢复与各backend状态复制 |
| 853–878 | Whisper兼容context读取、实际runtime配置投影 |
| 880–945 | 公开TranscriptionSession、语言设置、plain详细结果包装 |
| 947–1324 | 转写分发、分块/恢复及词表后处理 |
| 1325 | 分隔空行 |
| 1326–1482 | cfg(test) merge_keyterms_tests，157行 |

测试专用四岛:119–124（6行）、:144–147（4行）、:187–197（11行）、:1326–1482（157行），合计178行；其余1304行是含注释/空行及条件编译分支的非测试物理范围，不代表单一平台全部编入。不能只按底部模块切出测试。

`transcription/mod.rs:9–19`公开engine、whisper与openai_compatible，Windows provider选择为条件私有Module；`lib.rs:35`另复导出TranscriptionEngine。三个公开enum（WhisperSharedContext、TranscriptionEngine、TranscriptionSession）的变体与字段也是Interface，不能仅凭仓内构造次数缩小它。工厂、session创建、config/兼容context及session语言/转写方法，还包含下载副作用、错误/Disabled区别、共享资源与同步推理耗时合同。

`core/engine.rs:8–20`配置enum有11个变体、没有逐变体feature门控；运行时enum的Qwen/Parakeet/MLX分支才受feature门控。`:30–36`的requires_avx2对Whisper为true、Qwen为非Windows时true、Parakeet/MLX/HTTP/Disabled为false；不把工厂旧注释外推成所有Windows Qwen都要求AVX2。

## 直接 caller、兼容路径与状态 owner

下表只计工厂和session创建：**5个生产文件、10处调用表达式**（4处new、5处create_session、1处create_session_with_keyterms），不是10个独立生命周期，也不把后续transcribe调用混进此数。

| 位置 | 已核实合同 |
|---|---|
| audio_manager/manager.rs:1398–1421,1484 | new由既有get_or_create_engine协调；receiver取得共享engine、创建一个session复用，失败以Disabled session继续接收 |
| audio_manager/reconciliation.rs:459–475 | 每个有效batch创建session并调用transcribe_detailed；失败保留既有重试/结果归档规则 |
| meeting_streaming/selected_engine.rs:269–292 | 唯一带extra_keyterms的生产创建点；clone共享engine、拒绝Disabled、按配置set_language |
| engine/routes/transcribe.rs:171–229 | 显式override才new，默认复用AudioManager实例；每请求创建session后transcribe |
| engine/routes/retranscribe.rs:350,407 | 请求构造一次engine，各chunk创建session、转写后由route更新DB |
| 同文件:561,635 | 会议重转写请求构造engine，各batch创建session；文件解码spawn_blocking不等于推理也在blocking task |

会话实际执行：manager.rs:1484–1495先创建再移入tokio::spawn；selected_engine.rs:84–102先取得session再移入transcribe_loop的tokio::spawn；该循环:339–341调用transcribe。stt.rs:224–396接收借用session，VAD/文件安排后run_stt调用transcribe_detailed；它不是另一处引擎工厂。reconciliation和HTTP route各自在异步函数中直接await会话方法。

manager.rs:290–352的既有build协调者用独立task持有gate并发布engine，取消请求者不会提前放掉gate；:355–369接受Parakeet请求对应MLX runtime。该协调不在engine工厂内部；route override/new也没有经过此manager gate，不能把所有构造宣称为全局单实例。manager.rs:1585–1707先写原始chunk/DB再判断live后台抑制；本报告不据此保证整个receiver没有排队或推理竞争。

公开兼容路径另列、不作活跃caller收益依据：engine.rs:854仅在Ready时返回context；manager.rs:2150–2155保留包装，全仓Rust调用检索未见包装的调用者。stt.rs:112–221仍公开stt_sync/stt并接收外部WhisperState，lib.rs:36复导出stt；检索只见stt_sync内部调用stt，未见其他仓内Rust调用。旧HTTP分支失败回退Whisper，与当前engine HTTP分支直接返回错误不同；不合并、不删旧路径，也不声称engine是全仓唯一可能的WhisperState owner。

测试与工具另列：manager的:2653后、reconciliation的:1820后、controller的测试模块、handle_new_transcript.rs:235后的相关构造和core/e2e_ghost_word_silent_room.rs均为测试，不计生产工厂数。manager/reconciliation的ignored MLX测试会加载真实权重；engine的测试helper及内存helper被它们使用。audio-eval/src/bin/eval_transcription.rs:139–195会prime模型、可能下载，再new/create_session；examples/bench_*、wer_battle_test及tests/core_tests/accuracy/audio_pipeline_benchmark是工具/测试caller，不是后台生产链，也没有运行。

## 资源、恢复与分发合同

- :235–310工厂分配诊断generation，保留downloading状态不被末尾覆盖；不支持指令集时返回Disabled且只首次warn。Disabled成功值、缓存缺失后台下载、加载失败Err不是同一语义。
- :318–406 HTTP只装配配置/client；Qwen在Windows和其他平台用不同模型名，Windows+directml复用现有provider选择。缓存缺失会后台下载并返回Disabled，一般Qwen加载错误也降Disabled；feature未开则Err。
- :408–573 Parakeet在parakeet-mlx编入时自动升级；显式MLX入口使用相同模型与2GiB缓存上限。非MLX Parakeet用Windows provider或CPU；缺缓存下载，Windows DirectML加载错误降Disabled，其他加载错误可Err，不统一所有错误分支。
- :575–662 Whisper先查缓存，缺失时spawn后台下载并立即Disabled；有缓存时初始load用spawn_blocking先GPU后CPU。全局logging hook未安装，原退出/FFI注释保留。
- :688–813创建session先复制Ready context再create_state；GPU state创建失败才竞争Recovering、复用已发布CPU或缓存重建，失败发布带原因的Unavailable。CPU state失败直接Err；恢复路径不启动模型下载。
- :1112–1258推理恢复与创建恢复不同：缺state可采纳已发布CPU；推理失败先移除本session state/context，再发布Recovering或采用已有CPU，设置恢复锁存后重试同一音频。其他session仍可能保有Arc/GPU state，不能将本session drop描述为已释放所有GPU内存。
- `whisper/batch.rs:57–87`异步外观内直接进入同步transcribe_sync，没有spawn_blocking；线程优先级guard仅在同步函数内存活，不跨await。不能把“每session”读成绑定某个OS线程，也不能把移入Tokio task等同专用推理线程。
- :957–1101 Qwen过滤空/特定language前缀；Parakeet按30秒分块；MLX还固定尾块形状、逐chunk清缓存/catch_unwind，任一chunk成功即返回可能部分文本，全失败才Err。model mutex与底层GPU序列化不是同一个合同；本次不核验底层GPU_LOCK运行效果。
- :1261–1297 HTTP转交既有batch Adapter。openai_compatible/batch.rs:37–181拥有采样率校验、WAV/MP3、语言首项、prompt/context、headers、超时与最多3次上传尝试；Windows adapter选择在parakeet_windows.rs，不向engine复制这些规则。
- :927–945 set_language仅改Whisper/HTTP，其他no-op；transcribe_detailed当前统一包装plain文本。:1300–1322按词表顺序做大小写敏感子串replace；:1194采用另一session已发布CPU的成功早返绕过该末尾后处理，不能承诺所有成功路径均经过替换。

## 测试：7项源码声明，全部未运行

| 属性位置 | 声明与实际范围 |
|---|---|
| :1337 tokio::test | corrupt_whisper_model_disables_transcription_without_failing_startup：写人工损坏文件，但调用真实Whisper GPU/CPU native加载，不是fake loader |
| :1353 tokio::test | whisper_session_without_state_keeps_gpu_and_cpu_causes_sticky：人工Unavailable、无native state，重复转写错误保留原因 |
| :1384 tokio::test、:1385 ignore | whisper_session_adopts_published_cpu_context_and_transcribes_same_audio：需要缓存large-v3-turbo、真实CPU context/state；输入静音在batch RMS门返回空，不能据名称称为实际模型推理验收 |
| :1434 test | whisper_recovering_state_rejects_a_second_allocator_with_gpu_cause：直接检查Recovering错误投影，不是并发分配压力测试 |
| :1448 test | appends_new_keyterms_and_dedups：已存在base词/新词/空白；未覆盖extra内部重复或大小写规范化 |
| :1456 test | empty_extra_returns_base_unchanged：断言长度，不是完整对象相等矩阵 |
| :1462 test | set_language_forces_single_language：构造HTTP枚举/Client并检查语言，不上传音频、不请求Provider |

合计3 async+4 sync，1 ignored。底部模块虽叫merge_keyterms_tests，却包含native加载；不能整模块作为纯helper测试运行。其余三个测试岛是helper，不额外计成测试声明。相邻manager/reconciliation/selected_engine测试及eval不计入7项。

未见本文件测试直接覆盖各feature/platform工厂全矩阵、真实GPU损坏/并发恢复、MLX分块部分成功/内存平台期、Qwen前缀、HTTP错误与全部后处理路径。未跑Cargo，既不声称这些分支编译通过，也不把静态7项当覆盖率。

## 结构裁决：评估过的 seam 与代价

删除该Module，当前manager、live、reconciliation和HTTP调用方就必须另找共同owner承接所选模型生命周期、缓存/下载/降级、共享恢复、backend差异与词表处理；否则知识会扩散。这是现有Depth和Leverage，不是行数比。公开兼容路径及测试构造不作为额外生产收益虚计。

1. **工厂与诊断。** new/new_observed把generation与下载/ready/unsupported状态留在一处，backend真实随配置变化。可迁私有factory文件而保持公开路径，但没有消除调用方须知的下载/Disabled合同，也没有收拢另一处分散的工厂owner；不增通用backend trait或配置状态包。
2. **Whisper恢复簇。** 创建时恢复:700–804与推理时恢复:1155–1257确有重叠，私有Module/helper技术上可共享缓存重建、发布和错误投影，并非“合并必然改行为”。但两入口分别产出新session或更新现有session并重试同音频，错误来源、锁/Arc释放、早返及锁存落点不同；合并需显式区分阶段/结果，抽成大状态包会把同一owner拆成往返协议。当前规则已集中，未证明迁移或统一helper的净Locality收益足以立片；未来若专门统一恢复合同须另立有界任务。
3. **MLX初始化与内存。** 两个配置入口的cache-only加载、下载及2GiB设置确有重复，统一私有helper可以减少一处双改，这是本轮最具体的局部收益。两块目前相邻且同属一个工厂，私有mlx_memory已集中FFI；再抽取还要承接诊断generation/downloading与保留两个入口日志。收益限于此局部重复，不改变caller能力、推理缓存生命周期或跨owner知识，当前选择保留。native/feature验证成本是实施约束而非keep的唯一理由，也不将这两块登记成必须偿还的技术债。
4. **backend推理外移。** Qwen/Parakeet/MLX确实是实际不同Adapter；可迁私有子Module，不必扩大公开Interface。Whisper与HTTP已有算法/传输owner，engine保留共享状态恢复和分发；其余各分支当前也各在单点，未见第二份分散规则可收拢。单纯换文件可改善导航但不自动增加Depth；不为整齐新增统一trait、转调层或错误规范化。
5. **词项/语言/后处理与测试。** 两个小helper已具名、无独立第二owner；统一Parakeet/Whisper/HTTP偏置会抹掉replacement偏好、数量/字符预算差异。搬测试不增加结构收益。保留现有路径，不因公开enum字段较多就顺手改成opaque类型或重写调用方。

## 行为线索：登记，不顺手修复

- **C109-B1 — 注释与线程事实不同。** :666–668、:880–881称WhisperState为!Send；锁定whisper-rs rev `b649c3fccc8dcee4512c2778b049e64aa2d15978`的`src/whisper_state/mod.rs:16–23`明确unsafe impl Send/Sync，本地checkout HEAD已核与Cargo.lock一致。manager/live确将session移入Tokio task。登记注释偏差，不外推native线程安全或全部feature编译验收。
- **C109-B2 — 两阶段恢复不是一个完成点。** :700–804与:1155–1257分别处理create_state与推理失败，共享Ready/Recovering/Unavailable；同一session释放不保证其他Arc已释放。并发、取消、内存峰值与故障恢复未运行，不合并状态机。
- **C109-B3 — keyterms去重有限。** :202–218只用base词表构建existing，trim extra但不把新词加回集合；extra内部重复、大小写/Unicode规范化无额外保证。Parakeet投影另有replacement优先/100项上限，不统一。
- **C109-B4 — 语言选择按backend。** :927–933只改Whisper/HTTP；selected_engine调用set_language不表示Qwen/Parakeet同样支持强制语言，不扩张#5650覆盖。
- **C109-B5 — detailed当前仍plain。** :936–945统一TranscriptionOutput::plain；reconciliation.rs:470–472仍提remote diarization turns，不能据注释宣称本Interface已返回结构化远端分段；不顺手扩展或修文案。
- **C109-B6 — MLX允许部分成功。** :1032–1100尾块补零固定形状、逐chunk清cache/catch_unwind；空文本成功也使had_success为true，任一成功返回部分或空文本，全失败才Err。没有真实MLX运行证据。
- **C109-B7 — 替换与成功早返不统一。** :1300–1322为有序、大小写敏感、无词边界子串replace；:1194采用另一session CPU恢复的成功早返跳过它。保留差异，影响与修复均须独立验证。
- **C109-B8 — 工厂可启动下载。** 缓存缺失路径会派生后台下载并返回Disabled；feature缺失/平台错误分支不一。Disabled session成功空文本不等于完成耐久chunk转写，stt.rs:273–313已有保留待回填处理；不运行new做探测，不增全局单实例承诺。
- **C109-B9 — 兼容面不等于活跃链。** engine/manager的whisper_context与stt/stt_sync保留公开路径，仓内检索未见外部生产调用；旧stt HTTP失败回退Whisper而当前engine不回退，不归并、不删除、不虚计收益。
- **C109-B10 — 7项声明不等于纯fake或native通过。** 3 async+4 sync、1 ignored，损坏模型项真实加载，ignored项真实context/state但静音绕过推理；邻接MLX测试/eval可能加载下载。只静态定位，不执行整模块或沿用旧日志。

## 状态与检查范围

本次仅新增本报告及更新queue/README/HANDOFF四条文档路径。其他239候选对象、origin与current历史字段、slice、task_commits及三维运行状态保持；C109仅补reviewed_against/reviewed_blob与静态调查/决定/线索。计数 **98 pending /142 reviewed**，decision **94 undecided /122 keep /24 refactor**。完整passed+integrated仍仅R15、R16、C210、C214；C125保持blocked。

已复算源码行/字节/blob/SHA及测试岛，核过锁定依赖源码和caller；交付执行JSON对象/运行状态比较、reviewed Git身份复算、精确路径及diff空白检查。它们只验证证据与总账一致，不替代产品测试。docs/features/user-context/meetings.md和docs/TESTING.md音频章节只作产品/验收背景；历史检查表中的旧Provider文字不作为当前实现依据。

未运行Cargo、测试、App/native、真实活动/音频/录制/会议/凭据、Provider或模型；无依赖/模型下载，无网络业务。未验收多平台/feature、设备质量、GPU/CPU恢复并发与取消、全部错误/PII/低盘/断电、内存/性能。未改两处!Send注释或任何产品代码，不重跑历史runner、不重试043/C125、不关闭039。
