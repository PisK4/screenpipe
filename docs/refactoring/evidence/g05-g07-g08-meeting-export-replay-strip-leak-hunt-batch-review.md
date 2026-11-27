<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05/G07/G08 批次十一：会议 MP4 导出、会议回放条与内存泄漏 harness 职责复核

基线：当前计划分支 HEAD `f8bf4605b`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C163/C017/C220 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C163 / C017 / C220 reviewed + keep**。本次是静态结构复核，未运行 Cargo、ffmpeg、ffprobe、Python 测试、Vitest、React、Tauri、App、SQLite、真实录制/会议数据或内存压力循环；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/meeting_export.rs` 893 行（7 项文件内普通测试 + 1 项 `#[ignore]` real-data 测试）、`apps/screenpipe-app-tauri/components/meeting-notes/replay-strip.tsx` 907 行（配套 `replay-strip.test.tsx` 395 行、10 项 Vitest）、`scripts/memory-leak/leak_hunt.py` 1244 行（配套 `test_leak_hunt.py` 98 行、5 项 unittest）。
- C163 另核对 engine `lib.rs:68`、`routes/meetings.rs:1348/1350/1381/1383`、`cli/export.rs:21/82/95`，以及 App `src-tauri/src/meeting_export.rs:21-24/232` 的跨 crate 调用；C017 另核对 `note-view.tsx:105/1415/2463` 的唯一生产挂载；C220 另核对 `scripts/memory-leak/README.md` 与同目录 `leak_probe.py` 的定位差异。
- caller 用根目录 `rg` 核对 Rust crate、App、CLI、脚本与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、脚本、依赖、配置或测试；没有启动 App、Tauri、ffmpeg/ffprobe、SQLite、真实会议、WebSocket、真实 API 或内存压力循环。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C163 `crates/screenpipe-engine/src/meeting_export.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`MeetingExportSummary`（`:55`，`output_path`/`frame_count`/`audio_chunk_count`/`duration_secs`/`file_size_bytes`）、`resolve_meeting_window`（`:65`）、`export_meeting_to_mp4`（`:88`）、`export_meeting_to_mp4_video_only`（`:100`）、`export_range_to_mp4`（`:117`）、`export_range_to_mp4_video_only`（`:128`）。
- 私有核心：`export_range_to_mp4_with_audio`（`:137`，含音频开关的单一实现）、`parse_ts`（`:406`）、`secs_since`（`:410`）、`audio_device_key`（`:419`）、`is_chunk_timestamp_suffix`（`:443`）、`target_dims`（`:458`）、`normalize_vf`（`:476`）、`extract_chunk_frames_batch`（`:491`）、`extract_snapshot_frame`（`:528`）、`build_concat_list`（`:554`）、`escape_concat`（`:581`）、`run_mux`（`:585`）、`run_checked`（`:678`）、`ffprobe_dimensions`（`:690`）、`ffprobe_duration`（`:713`）、`run_ffprobe`（`:732`）。
- 常量：`MAX_EXPORT_FRAMES=30_000`（`:41`）、`MAX_AUDIO_INPUTS=800`（`:45`）、`MAX_VIDEO_WIDTH=2560`（`:48`）、`MIN_FRAME_DURATION_SECS=0.04`（`:52`）。
- 生产 caller：
  - engine HTTP `routes/meetings.rs:1348/1350/1381/1383` 同时使用会议/任意范围与含音频/video-only 四个入口；
  - engine CLI `cli/export.rs:21/82/95` 使用会议导出与任意范围导出；
  - App `src-tauri/src/meeting_export.rs:21-24` 跨 crate 导入 `export_meeting_to_mp4`、`export_range_to_mp4` 与 `MeetingExportSummary`，由两个 Tauri 命令（立即导出 / 后台 job）调用。
- 文件内 7 项普通测试（`:743-858`，静态计数）：`target_dims` 两项、`concat_list` 两项、`audio_device_key` 两项、`chunk_timestamp_suffix` 一项；另有 `#[ignore]` 的 `export_real_meeting_opens_mp4`（`:860`），读真实 `~/.screenpipe/db.sqlite` 并 `open` 导出文件，默认不运行。

**职责与关键不变量**

- 单一 job：把会议或任意 `[start, end)` 导出为一个 MP4。会议入口只负责从 DB 解析窗口（live meeting 的 end 取 `now`），随后与范围入口走同一私有核心；video-only 变体只关闭音频分支，供隐私敏感附件使用。
- 帧时间合同：帧按 video chunk 分组、每个 chunk 只解码一次 ffmpeg，用 chunk 内的 `offset_index` 还原精确帧时刻（VFR 下不能按平均 FPS 推算）；快照路径逐张解码。
- 容错合同：单帧提取失败只跳过该帧并让前一帧延长，不中断整个导出；缺失或损坏的音频 chunk 跳过；输出没有任何可用内容时返回错误而不是 0 字节文件。
- 音频合同：只保留 mic 设备，避免双设备录制造成回声；音频输入数受 `MAX_AUDIO_INPUTS` 限制，仍是单次 ffmpeg mux。
- 时间/几何合同：origin 取最早帧或音频；concat 首帧从 origin 持有、末文件重复以保证最后一帧有停留时长；单帧最短 `0.04s` 防止 ffmpeg 静默丢弃零时长条目；尺寸偶数化并受 `MAX_VIDEO_WIDTH=2560` 限制。
- 规模合同：`MAX_EXPORT_FRAMES=30_000` 之上不再逐帧提取；注释说明典型 4 小时会议远低于此上限。

**Depth / deletion test**

- 删除该 Module 会把 ffmpeg 解码、chunk 内帧时间还原、失败帧容错、mic 设备筛选、concat 列表生成、尺寸/时长约束与 mux 调用推回 engine HTTP 路由、CLI 和 App 三处；7 项普通测试通过纯函数面固定了最容易静默回归的几何、concat 与设备键语义。
- 四个公共入口共享一个私有核心，接口小、行为集中；没有第二种导出实现需要内部 seam。拆出 concat/ffprobe/快照等 helper 文件只会把“必须一起看的帧时间与 mux 约束”分散，不增加 leverage。

**Behavior clues（不在本项修复）**

- C163-B1：`MAX_EXPORT_FRAMES=30_000`、`MAX_AUDIO_INPUTS=800`、`MAX_VIDEO_WIDTH=2560`、`MIN_FRAME_DURATION_SECS=0.04` 是硬编码上限/下限；超出帧上限的导出会在 30k 帧处截断，不是失败。
- C163-B2：视频帧时刻来自 video chunk 的 `offset_index`，不是按平均 FPS 计算；改动提取路径时必须保留 chunk 分组。
- C163-B3：失败帧跳过并延长前一帧、损坏音频 chunk 跳过；因此成功导出的 frame_count 可能小于区间内实际帧数。
- C163-B4：音频只保留 mic 设备；多设备录制时扬声器音频不会进入导出，这是防回声的刻意选择。
- C163-B5：live（未结束）会议导出到“当前时刻”；同一会议在结束后再导出会得到更长文件。
- C163-B6：video-only 明确用于隐私敏感附件（如手动反馈报告），App 侧两个变体都可达。
- C163-B7：`#[ignore]` real-data 测试读取用户真实数据库并调用 macOS `open`，默认测试链路不会执行。

**风险与下一步**

- 真实 ffmpeg/ffprobe、真实会议数据、A/V 同步、Windows/Linux 路径、App 后台 job 与文件写入未运行；7 项测试为静态核对，acceptance 仍 not-run。
- 保持单一导出 Module；若未来出现第二种导出格式、导出后端（如纯快照时间线）或需要独立进度回调，再以具体变化重定 seam；B1..B7 不在本项顺手修。

## C017 `apps/screenpipe-app-tauri/components/meeting-notes/replay-strip.tsx` — reviewed + keep

**Interface 与调用方**

- 公共面：`ReplayStrip({meetingId, segments, timeRange})`（`:119`）；导出纯函数 `normalizeFrameSamples`（`:53`）、`frameAtOrBefore`（`:68`）、`formatReplayElapsed`（`:89`）。私有：`capturePointer`（`:103`）、`releasePointer`（`:111`）、`formatClock`（`:900`）。
- 唯一生产 caller：`components/meeting-notes/note-view.tsx:105` 导入、`:2463` 在 `activity.audio_summary.top_transcriptions` 存在时挂载；`:1415` 的注释只说明打开会议不应触发 ReplayStrip 重渲染。`rg` 未发现第二个生产使用者。
- 配套 `replay-strip.test.tsx`（395 行，10 项 `it`）mock Tauri event、next router、api、timeline store、speaker popover、meeting-context 与 `ReplayAudio`，通过组件渲染/交互和三个导出纯函数测试。

**职责与关键不变量**

- 单一 job：一次会议的回放面板。权威 `time_range` 优先；缺失时用 transcript chunk 与 notable-quotes sample 的 min/max 前后各留 30 秒作为近似边界。
- 播放时钟合同：`PLAYBACK_TICK_MS=100` 的 interval 按 `performance.now()` 与倍率推进 cursor，到 `rangeEndMs` 自动停；倍率循环 1/2/4/8。
- 加载合同：`fetchMeetingAudio` 与 `fetchFrameSamples` 都带 cancel guard；meetingId 或 bounds 变化时重置 cursor/audioStatus 并暂停。
- 帧选择合同：`frameAtOrBefore` 二分找不晚于 cursor 的帧；cursor 早于首帧时 clamp 到最早帧（会议 bounds 有 padding、采集可能晚于 meeting_start），不是空画面。
- 图片容错合同：`/frames` 图片失败进入 `unavailableFrameIds`，active frame 与 thumbnail 都剔除，并可能回退到更早的可用帧。
- 音频容错合同：当前音频文件报错会暂停播放；按 play 会清空 audioStatus 并递增 `audioAttempt` 重建 `ReplayAudio`；mute 只影响音频，不阻止画面播放。
- 交互合同：pointer 与键盘（箭头 5%/Home/End）共享 `seekFromEvent`/`onScrubberKeyDown`；pointer capture 是 best-effort，seek 先于 capture，capture 失败不能吞掉 seek。
- speaker 合同：只有 `audioChunkId > 0` 的 chunk 可打开重命名 popover；live-only 行的合成负数 id 必须排除；重命名同时写单 chunk override 与同原 speaker 的批量 override。
- 时间线跳转合同：`setPendingNavigation` + router.push，再于 250ms 后 `emit("navigate-to-timestamp")` 兜底已挂载 Timeline；注释明确不再调用 `showWindow("Main")`（旧实现会额外弹 NSPanel rewind 窗口）。
- 布局合同：caption 固定 96px、`line-clamp-3`，避免不同长度 transcript 在 scrub 时让整块跳动；完整 transcript 仍通过底部统计与其它 UI 可导航。

**Depth / deletion test**

- 删除该组件会把 transcript/frames 加载、播放时钟、scrub 交互、12 格缩略图、speaker override、空/错误状态与 timeline 跳转推回 `note-view.tsx`；这些逻辑共享 cursor/chunks/frames/overrides 状态，拆成 hooks 会把同一份状态拆成跨文件 props/context，interface 面积变大而 locality 变差。
- 10 项测试全部通过组件公共 interface 或其导出的纯函数触发，覆盖重复帧、未来帧、图片失败、全帧不可用、无 notable quotes、caption clamp、控制行、cursor 早于首帧、点击进度条、按时间顺序播放并干净暂停；测试面与 interface 一致。
- 没有第二种会议回放实现或第二宿主需要复用该状态机；文件不是“多个不相关 job 拼在一起”，而是同一回放面板的加载/呈现/交互实现。

**Behavior clues（不在本项修复）**

- C017-B1：`timeRange` 是权威边界；notable-quotes sample 被截断为 20 条最长，单独使用会低估会议 span，只作 fallback 与时间范围缺失时的近似。
- C017-B2：cursor 早于第一张采集帧时显示最早帧并据此起播，避免“有帧却显示无画面”。
- C017-B3：音频报错会暂停；用户再次按 play 才重置并重试，不会自动无限重试。
- C017-B4：`openInTimeline` 的 250ms `emit` 是已挂载 Timeline 的兜底；不要恢复 `showWindow("Main")`，那会同时弹出 NSPanel rewind 窗口。
- C017-B5：speaker popover 用 `audioChunkId > 0` 过滤 live-only 行；`audioFilePath` 为空不影响重命名。
- C017-B6：缩略图 12 个目标点各自取最近且未使用的帧；帧数少于 12 时输出更少，不是补空。
- C017-B7：caption 高度锁 96px 是防跳动布局决定，不是内容截断合同；完整文本仍在 chunk 数据里。

**风险与下一步**

- 真实 React/Vitest、Tauri event、真实会议音频/帧接口、浏览器渲染与可访问性未运行；10 项测试为静态计数，acceptance 仍 not-run。
- 保持单一 ReplayStrip；若未来出现第二个会议回放宿主、需要把播放时钟复用到非会议时间线，或 transcript/frames 数据源改为共享 store，再以具体变化重定 seam；B1..B7 不在本项顺手修。

## C220 `scripts/memory-leak/leak_hunt.py` — reviewed + keep

**Interface 与调用方**

- 公共面是 CLI：`run`/`start`/`stop`/`status`/`analyze` 五个子命令（`build_parser:1197`），公共参数在 `add_common:1179`；`main:1235` 去重 process name 后分发。脚本以 `python3 scripts/memory-leak/leak_hunt.py <cmd>` 使用。
- 主要内部结构：`SharedState:44`、`utc_now:73`、`parse_base_url:77`、`pid_alive:90`、`read_daemon_pid:100`、`process_rows:108`、`aggregate_process_tree:191`、`find_screenpipe_process:230`、`fd_count:252`、`capture_snapshot:290`、`growth_mb_per_hour:355`、`sampler_loop:371`、`ApiClient:504`、`fanout:564`、各 scenario（`health_poll:583`、`search_fanout:641`、`timeline_stream:662`、`frame_walk:721`、`meeting_walk:758`、`memory_artifact_lists:782`、`audio_readonly:800`、`websocket_churn:879`、`audio_toggle:894`）、`ws_once:825`、`run_harness:913`、`start_daemon:1016`、`stop_daemon:1065`、`analyze:1111`、`status:1153`。
- 无产品代码 import；使用入口是 `scripts/memory-leak/README.md` 的运维命令。`test_leak_hunt.py` 用 `importlib` 加载脚本并直接测试模块级函数。
- 测试（`test_leak_hunt.py`，5 项 unittest，静态计数）：默认 search fanout 500 次均不含 frame images；opt-in frame 压力 500 次至少出现一次且 `limit <= 20`；`aggregate_process_tree` 递归计入 descendants；root 选择按整树 RSS；显式 `--pid` 固定请求树。
- 同目录 `leak_probe.py`（665 行）是另一个只读 delta 探针，文件 docstring 明确差异（一次一类 endpoint、真实 `/stream/frames` 协议、vmmap 桶 delta），不是本脚本的重复实现。

**职责与关键不变量**

- 单一 job：24/7 黑盒内存泄漏压力 harness。采样线程持续读取目标进程树 RSS/CPU/fd/线程，主循环轮换 API/WebSocket 压力场景，越阈值时抓取 OS 级快照，并把样本写入 run 目录。
- 进程合同：默认按 `screenpipe-app`/`screenpipe`/`screenpipe-engine` 名字找整树 RSS 最大的进程，排除自身 PID；`--pid` 直接固定根 PID 并聚合其所有后代。macOS/Linux 用 `ps`（macOS 另有 `lsof`、`vmmap`、`sample`），Windows 用 PowerShell/CIM。
- 压力合同：frame images 与 audio start/stop 默认关闭；启用 frame images 时 search fanout 强制并发 1，避免监控本身制造被测的内存压力；`MAX` 阈值默认 8192 MB RSS 或 512 MB/h 斜率，快照冷却 3600 秒。
- 记录合同：每个 run 目录含 `config.json`、`samples.jsonl`、`samples.csv`、`summary.json`；每次采样 flush；`latest` symlink 指向最近 run。
- 守护进程合同：`start` 以 `start_new_session=True` 拉起后台 `run --forever`，PID 写 `leak-hunt.pid`；`stop` 先 SIGTERM 等 10 秒，再 SIGKILL；`status --analyze` 汇总样本。
- 退出码合同：`analyze` 0 = 未越阈值，1 = 无样本，2 = suspect leak；这是脚本对自动化的对外合同。

**Depth / deletion test**

- CLI 是唯一 interface，内部 scenarios 共享 `SharedState`/`ApiClient`/`fanout`/采样器；新增 scenario 只需一个函数加列表一行，符合“小接口、大量行为”。
- 删除脚本会失去这个 24/7 运维工具，但它的复杂度不会回到产品代码；`leak_probe.py` 目的不同，不能替代。把它拆成包不会增加 depth，只会让 README/启动路径多一层；它是单文件交付的运维脚本，没有第二个实现或宿主需要跨文件 seam。

**Behavior clues（不在本项修复）**

- C220-B1：默认 `include_frame_images=False`、`allow_audio_toggle=False`；frame 压力是 opt-in 且低基数、串行，注释明确避免监控成为内存压力来源。
- C220-B2：阈值默认 8192 MB / 512 MB/h，snapshot cooldown 3600 秒；阈值越线只抓快照，不自动重启 screenpipe。
- C220-B3：`--pid` 指向的树包含全部后代；进程名匹配还接受 `name.<suffix>` 形式（如 `screenpipe-app.exe`）。
- C220-B4：Windows 的 CPU% 由两次 `cpu_seconds` 差值计算，其他平台用 `ps` 的 `pcpu`；fd 计数在 `/proc` 不存在时回退 `lsof`。
- C220-B5：`ws_once` 手写 WebSocket 握手，HTTPS 直接返回 False；该 harness 只面向本地 HTTP API。
- C220-B6：`start` 已有存活 PID 时直接返回 0，不重复启动；PID 文件在 `stop` 成功后删除。
- C220-B7：`analyze` 的 0/1/2 退出码是自动化接口；改语义会破坏脚本调用方。
- C220-B8：`test_leak_hunt.py` 只覆盖参数生成与进程树聚合，不启动采样线程、不连 API、不写磁盘。

**风险与下一步**

- 真实 Python unittest、采样/快照、API/WebSocket、Windows PowerShell 分支、macOS `vmmap`/`sample`、daemon 生命周期与长期内存行为未运行；5 项测试为静态核对，acceptance 仍 not-run。
- 保持单文件 CLI；若未来需要非 CLI 复用采样/分析、出现第二个 harness 宿主，或 README/启动方式改为安装包，再以具体变化重定 seam；B1..B8 不在本项顺手修。
