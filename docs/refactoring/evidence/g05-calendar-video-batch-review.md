<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 批次四十三：C150 calendar_speaker_id 与 C189 video_utils 复核

日期：2026-11-27。复核基线：`80f1dddda11f515ec67d168a190e9b1a513d3f15`（批次四十二后）；产品源码 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`。

## 结论

- **C150 `crates/screenpipe-engine/src/calendar_speaker_id.rs`：reviewed + keep**。文件是一个 owner（日历辅助说话人识别）：纯决策规则、DB 姓名/语音去重、会议事件循环共同服务于唯一的公开入口 `start_speaker_identification`。纯决策函数已经是可独立测试的 Interface，唯一生产消费者就是同文件的循环；拆出子模块只增加跳转，不缩小 caller 要学的 Interface。41 项内联测试全部覆盖决策/去重合同。
- **C189 `crates/screenpipe-engine/src/video_utils.rs`：reviewed + keep**。文件是围绕 ffmpeg/ffprobe 的深操作目录：帧定位、四种帧提取、媒体校验、视频合并、元数据探测与缓存共享 `ensure_regular_media_file`、`get_ffprobe_path`、Windows 无窗口启动和错误字符串。合并组确实是唯一可考虑的第二个 job，但它已连续成块、只有一个 caller，迁出需要父模块 re-export 3 个公共类型 + 2 个函数并改共享 helper 可见性，Interface/Depth/Locality 都不变，只是文件变小；按“不按行数拆”保留。
- 两项均不写切片、不建 worktree。G05 pending 25 → 23；queue 顶层计数：investigation pending 106 / reviewed 134；decision undecided 106 / keep 116 / refactor 18；implementation not-started 235 / implemented 5；acceptance not-run 235 / passed 4 / blocked 1；integration not-integrated 236 / integrated 4。
- **本批仅静态复核**。未运行 Cargo、引擎/单元/集成测试、ffmpeg/ffprobe、真实媒体、真实会议/日历/音频、App native 或任何平台构建；acceptance 仍 not-run。keep 不表示功能验收通过。

## 版本与限制

- C150：`origin.blob`、`current.blob` 与 `git ls-tree Master-2` 均为 `139c18ee095ec92bbc3a535f3fcd023087e34084`；1397 行；文件内 41 项测试（38 项 `#[test]` + 3 项 `#[tokio::test]`），0 ignored。
- C189：`origin.blob`、`current.blob` 与 `git ls-tree Master-2` 均为 `40262583a4e9e797d0ea30f33c84d85c9d44bdf0`；1519 行；文件内 12 项测试（11 项 `#[test]` + 1 项 `#[tokio::test]`），0 ignored。
- 全文阅读两个文件并静态核对公共导出、生产 caller、集成测试与错误字符串；未编译、未跑测试、未调用 ffmpeg/ffprobe。
- 未读取真实录制、会议、日历、音频、凭据或用户数据；未改 OS 授权、采集、暂停/过滤、PII 释放或 SQLite writer 合同。
- 静态计数不是运行结果；`sqlx::migrate!` 编译期宏、sqlite-vec、ffmpeg 可用性与真实数据依赖均未在本机验证。

## C150 `calendar_speaker_id.rs` — reviewed + keep

### 职责

模块文档（`:5-28`）明确两段式设计：决策逻辑纯函数、无 IO；后台任务订阅会议事件并周期性查 DB 应用决策。实际分区：

| 行区间 | 职责 |
|---|---|
| `:39-41` | `MIN_TRANSCRIPTION_COUNT = 3`：单个设备上至少 3 段转写才视为可靠出现 |
| `:43-71` | `MeetingContext`、`NamingDecision`、`MetadataDecision`、`SpeakerDecisions` |
| `:73-237` | `decide_speaker_names`：Rule 1 输入设备→用户；Rule 2 1:1 输出→对方；Rule 4 消元；Rule 3 多人会议打 metadata |
| `:239-368` | `find_other_attendee`、`names_match`、`normalize_identity_name_part`、`is_email_identity`、`preferred_speaker_name`、`is_unnamed` |
| `:370-508` | `deduplicate_speaker_by_name`、`deduplicate_existing_speaker_aliases`：语音相似 + 姓名相似双信号合并 |
| `:510-563` | `MeetingEventData`、`ActiveMeeting`、`start_speaker_identification` |
| `:565-614` | `auto_name_input_speaker`：会议外的主输入说话人自动命名 |
| `:616-743` | `run_speaker_identification_loop`：`meeting_started`/`meeting_ended` 订阅与 30s 轮询 |
| `:745-1397` | `#[cfg(test)]`：41 项测试，0 ignored |

### Interface 与调用方

- 公共面 6 项：`MeetingContext`、`NamingDecision`、`MetadataDecision`、`SpeakerDecisions`、`decide_speaker_names`、`start_speaker_identification`。`crates/screenpipe-engine/src/lib.rs:43` 公开模块，`:107` 再导出 `start_speaker_identification`。
- 唯一生产入口是 `start_speaker_identification`：App `apps/screenpipe-app-tauri/src-tauri/src/capture_session.rs:312` 与 CLI `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1671` 各调用一次并丢弃返回的 `JoinHandle`。没有其他 crate 内或 crate 外生产 caller。
- `decide_speaker_names` 与四个决策类型在 crate 外没有 caller，crate 内也只有本文件测试与循环使用；它们是公共 API，重构中不得删除或私有化。
- 测试：41 项内联；38 项纯函数测试覆盖姓名匹配、1:1 识别、消元、loopback、metadata；3 项 `#[tokio::test]` 用 `sqlite::memory:` + `sqlx::migrate!` + 512 维 embedding 验证去重。测试依赖编译期迁移宏与 sqlite-vec，静态计数不代表可运行。

### Depth / deletion test

- 删除本 Module 会把“输入设备→用户”“1:1 输出→对方”“消元”“多人打标”、姓名归一化/邮箱别名、语音+姓名去重、会议事件订阅与 30s 轮询推回 `capture_session`、`screenpipe-engine` 启动代码或 audio 层；这些是说话人识别规则，不能由调用方各自重写。deletion test 判定保留。
- Interface 很窄：生产 caller 只调用一个 spawn 入口；规则、阈值、事件形状、轮询节奏与去重策略都在内部。Depth 成立。
- 纯决策函数是一个已经成立的内部 seam：签名 `(&MeetingContext, &[ActiveSpeaker]) -> SpeakerDecisions`、无 IO、可直接测试。它不需要再拆文件才能测试；唯一生产消费者是同文件的 `run_speaker_identification_loop`。
- Locality：改一条命名规则或姓名匹配规则，只动本文件与对应测试；去重语音/姓名双信号也在同一处。拆成 `decision.rs` + `worker.rs` 会让规则、阈值、`names_match` 与消费者分居，且需要给 helper 加 `pub(super)`；Interface 不变，收益只是文件变小。

### Behavior clues（不在本项修复）

- **C150-B1**：规则执行顺序是 1 → 2 → 4 → 3。Rule 4 读取 `decisions.names`（含 Rule 1/2 刚产生的命名）做消元；Rule 3 使用循环开始时算好的 `unnamed_output` 打 metadata。调换顺序会改变输出。
- **C150-B2**：`MIN_TRANSCRIPTION_COUNT = 3`；Rule 1/2/4 与未命名候选过滤都要求达到阈值；Rule 2 只在恰好 2 个 attendee 时触发；Rule 3 只在 3+ attendee 时触发。
- **C150-B3**：同一 `speaker_id` 同时出现在 input/output 视为 loopback，Rule 1/2/4 都排除；Rule 3 的 metadata 仍只遍历 `unnamed_output`。
- **C150-B4**：Rule 1 要求非空 `user_name`；Rule 2 通过 `find_other_attendee` 要求 user 恰好匹配一个 attendee，否则不命名；Rule 4 要求过滤后恰好一个未命名候选且恰好一个未匹配 attendee。
- **C150-B5**：`names_match` 大小写不敏感；邮箱取 `@` 前 local part，再按 `+` 截断，`.`/`_` 转空格；支持首名前缀（要求空格边界）与首 token 匹配（至少一方含空格）。`is_email_identity` 要求 `@` 两侧都非空。
- **C150-B6**：`preferred_speaker_name` 优先非邮箱，其次优先无 `+` 的 local part；现有别名清理用它决定保留名，新命名去重同等样本时保留已有 speaker。
- **C150-B7**：`start_speaker_identification` 启动三个独立任务：别名清理先 `wait_until_resumed()`；`auto_name_input_speaker` 在 `user_name` 非空时启动；会议循环作为返回值。前两个句柄被丢弃，由运行时持有。
- **C150-B8**：`auto_name_input_speaker` 先睡 60s，再每 120s 查询；阈值 10 段转写；命名成功后调用 `deduplicate_speaker_by_name` 但**不退出**，继续等待新的未命名 cluster。每 tick 检查 `background_work::is_suspended()`。
- **C150-B9**：会议循环只接受 `calendar_attendees.len() >= 2` 的 `meeting_started`；`ActiveMeeting.started_at` 用 `Utc::now()`，不是事件自带时间戳；查询范围为 `[started_at, now]`。每 30s 一轮，跳过第一次立即 tick，每轮检查暂停状态。
- **C150-B10**：会议内已命名 speaker 记入 `named_in_meeting` 并从后续 observation 过滤；metadata 更新不加入该集合，可以重复更新。metadata 写入格式为 `{"last_meeting": "<title>; attendees: ..."}`。
- **C150-B11**：去重要求语音相似（`get_similar_speakers`）**且**姓名相似；只满足姓名不合并。合并时并行统计两边 embedding 数，样本多者保留；新命名去重同等样本保留已有 speaker，别名清理同等样本按 `preferred_speaker_name` 再按样本数。
- **C150-B12**：`MeetingEventData` 是 events crate 私有类型的本地反序列化副本，字段为 `app`、`timestamp`、`calendar_title`、`calendar_attendees`；事件名是 `meeting_started`/`meeting_ended`。
- **C150-B13**：3 项去重测试使用真实 `DatabaseManager`（`sqlite::memory:` + `sqlx::migrate!` + sqlite-vec）并插入 audio chunk/transcription；它们不是纯单元测试，运行需要编译期迁移与向量扩展。

### Invariants

- 保持公共路径 `screenpipe_engine::calendar_speaker_id`、6 个公共项名称/签名、`lib.rs:107` 再导出与 `start_speaker_identification` 返回类型。
- 保持 Rule 1/2/4/3 的顺序、阈值、loopback 排除、消元条件、metadata 触发条件与输出格式。
- 保持姓名归一化/邮箱/`+` 别名/首名匹配规则、`preferred_speaker_name` 优先级、去重双信号与保留策略。
- 保持 `meeting_started`/`meeting_ended` 事件名与字段、60s/120s/30s 节奏、暂停门控、`Utc::now()` 起点与 DB 调用序列。
- 不删除/私有化 crate 外无 caller 的公共决策 API；不改 speaker 命名/合并、采集、暂停过滤、PII 合同；不增删依赖。
- 41 项内联测试保持可发现；不把静态计数写成运行通过。

## C189 `video_utils.rs` — reviewed + keep

### 职责

| 行区间 | 职责 |
|---|---|
| `:22-27` | `VIDEO_METADATA_CACHE`：全局 `RwLock<HashMap<String,(fps,duration)>>` |
| `:29-80` | `get_ffprobe_path`：ffmpeg 同目录优先，Unix `which` / Windows `where`，找不到时 warn 并返回默认候选 |
| `:82-113` | ffprobe JSON 反序列化类型与 `ensure_regular_media_file` |
| `:115-223` | `FrameLocator`、`input_seek_arg`/`video_filter`、compacted 判定、半帧 seek、末帧 clamp、`plan_frame_locator` |
| `:225-285` | 缺失二进制分类、`probe_frame_metadata_or_unknown`、`probe_frame_metadata` |
| `:287-373` | `extract_frame`：内存 base64 JPEG，静态图跳过 locator |
| `:375-411` | `MergeVideosRequest`/`MergeVideosResponse`、`ValidateMediaParams`、`validate_media` |
| `:413-532` | `merge_videos`：逐文件校验/probe、跳过坏输入、x265 输出 |
| `:534-660` | `MediaLayout`、`canvas_for`、`probe_media_layout`、`build_concat_filter` |
| `:662-766` | `extract_frames_from_video`：临时目录抽帧为 `DynamicImage` |
| `:768-892` | `get_video_fps`、带缓存/无缓存 fps+duration 探测 |
| `:894-921` | `parse_frame_rate`、`parse_time_from_filename` |
| `:923-1103` | `get_video_metadata`、技术元数据、`VideoMetadata`/DB 转换、覆盖类型 |
| `:1105-1255` | `extract_frame_from_video`、`cleanup_old_frames` |
| `:1257-1452` | `#[cfg(test)]`：12 项测试，0 ignored |
| `:1454-1519` | `extract_high_quality_frame`：3840×2160 PNG |

### Interface 与调用方

- 公共面 9 个函数：`get_ffprobe_path`、`extract_frame`、`validate_media`、`merge_videos`、`extract_frames_from_video`、`get_video_fps`、`get_video_metadata`、`extract_frame_from_video`、`extract_high_quality_frame`；7 个类型：`MergeVideosRequest`、`MergeVideosResponse`、`ValidateMediaParams`、`VideoMetadata`、`VideoMetadataOverrides`、`VideoMetadataItem`、`VideoMetadataOverride`；另有 `From<VideoMetadata> for DBVideoMetadata` 与 `VideoMetadataOverride::apply_to`。`FrameLocator`/`plan_frame_locator` 是 `pub(crate)`，属于引擎内部 seam。
- 生产 caller：
  - `routes/content.rs:25-26` 导入并 `:770` 调 `merge_videos`、`:787` 调 `validate_media`；`server.rs:814` 挂 `/experimental/validate/media`。
  - `routes/frames.rs:37` 导入 `extract_frame_from_video`，`:851`/`:1181`/`:1872` 调用；`:2032` 以 `extract_hq_frame` 别名再导出 `extract_high_quality_frame`（仓库内未找到该别名的其他 caller）。
  - `routes/search.rs:71` 导入并在 `:1631` 调 `extract_frame`。
  - `video_cache.rs:711` 调 `get_video_fps`；`meeting_export.rs:36/145` 调 `get_ffprobe_path`。
- 仅测试使用、但属公共 API 的项：`get_video_metadata`（只在 ignored 的 `video_utils_test.rs:209` 调用）、`extract_frames_from_video`（`video_utils_test.rs:101/157`）、`VideoMetadataOverrides`/`Item`/`Override::apply_to`（仓库内无 caller）。重构不得删除或私有化。
- 文件内 12 项测试（11 sync + 1 tokio），0 ignored：帧率解析、concat filter、画布选择/偶数、CFR seek、compacted decode ordinal、metadata 缺失回退、越界 clamp、frame 0、seek 精度、缺失二进制分类、目录拒绝。
- 直接相关的集成测试 13 项：`tests/frame_locator_test.rs` 6 项（全部在 `find_installed_ffmpeg()` 为 None 时提前返回，缺 ffmpeg 可能“空通过”）；`tests/video_utils_test.rs` 4 项（3 ignored，1 项活跃用静态图走 `extract_frame`）；`tests/first_frames_test.rs` 2 项直接调 `extract_frame_from_video`（该文件 4 项全 ignored，另 2 项是 HTTP/文件写路径，间接）；`tests/compaction_encoder_test.rs` 1 项直接调 `extract_frame_from_video`（另 2 项只测编码器，间接）。

### Depth / deletion test

- 删除本 Module 会把帧序号→seek/解码计数、ffprobe 探测与缓存、JPEG/PNG 输出参数、媒体校验、concat 画布/滤镜、创建时间回退与错误字符串推回 `routes/frames`/`routes/search`/`routes/content`/`video_cache`/`meeting_export`。这些是“如何用 ffmpeg 安全读写本地媒体”的知识，应集中一处。deletion test 判定保留。
- 每个公共函数本身是深操作：caller 只需给文件路径/序号/质量，内部隐藏 ffprobe 调用、JSON 解析、定位策略、平台无窗口、错误分类与临时文件清理。Interface 宽是功能数量造成的，不是浅 wrapper。
- **为什么不拆 merge**：`:375-660` 的合并组（请求/响应、validate、layout、canvas、concat filter，约 286 行）确实有独立 caller（`routes/content.rs`），与帧提取不共享函数，只共享 `ensure_regular_media_file`、`get_ffprobe_path`、Windows `CREATE_NO_WINDOW` 与错误字符串。但迁到私有 `video_utils/merge.rs` 需要：在父模块 re-export `MergeVideosRequest`/`MergeVideosResponse`/`ValidateMediaParams`/`merge_videos`/`validate_media` 以保持 `routes/content.rs` 与 `server.rs` 的公共路径；把 `ensure_regular_media_file` 提到 `pub(super)`；拆走 3 项合并测试。收益只是 `video_utils.rs` 变小；合并逻辑当前已连续成块，Locality 不变，而 ffmpeg/平台知识会多一层可见性维护。按“文件含多个不相关 job 才按 job 拆、不以行数拆”的规则，保留是当前最小完整结构。若未来 merge 出现第二个 caller、独立 owner 或平台变体，再按有界切片重评。
- Locality：改帧定位只动 `:115-285` 与内联测试；改合并只动 `:375-660` 与其 3 项测试；改缓存只动 `:22-27`/`:775-820`。这些块已经局部化，拆文件不会让修改更集中。

### Behavior clues（不在本项修复）

- **C189-B1**：`FrameLocator` 有两类：CFR 录制块用六位小数 `-ss`，并提前半帧（`(index-0.5)/fps`，下限 0）避免向上取整落到下一帧；`compact_` 前缀文件与无法读取/非有限 fps 一律用 `select=eq(n,index)` 全解码；负序号在入口拒绝。
- **C189-B2**：越界序号按 `round(duration*fps)` 钳到最后一帧；duration 非有限或 ≤0 不钳；`total_frames < 1` 返回 0。`f64::MAX` 表示“未知 duration”，因此不触发钳位。
- **C189-B3**：`is_missing_binary_error` 只把 spawn 的 `NotFound`/“no such file”/“os error 2”归类为缺 ffprobe；其他 probe 失败回退到解码计数，`extract_frame_from_video` 在“metadata 不可读 + 提取失败/无输出”时返回 `VIDEO_CORRUPTED`，路由据此映射而不是 500。
- **C189-B4**：错误字符串是跨层合同：`VIDEO_NOT_FOUND`、`VIDEO_NOT_FILE`、`VIDEO_CORRUPTED`、`FFPROBE_NOT_FOUND` 被 `routes/frames.rs:1090-1103` 用 `contains` 识别，测试也断言前缀；任何改动必须逐字保留。
- **C189-B5**：`extract_frame` 对 jpg/jpeg/png/webp/bmp/gif/tiff 静态图完全跳过 locator；视频输出 0.75 倍缩放的 JPEG base64（`-q:v 10`），供搜索/时间线内联返回。
- **C189-B6**：`extract_frame_from_video` 拒绝空文件与 <1024 字节文件（`VIDEO_CORRUPTED`）；输出到硬编码 `/tmp/screenpipe_frames/frame_<ordinal>_<uuid>.jpg`；调用方给 JPEG 质量；成功后 spawn 清理 1 小时前的帧；失败不删除本次输出。
- **C189-B7**：`extract_high_quality_frame` 输出 3840×2160 PNG（lanczos、`compression_level 0`、`preset veryslow`、`qscale 1`），不检查文件大小，不创建输出目录；与 `extract_frame_from_video` 的损坏判定不对称。
- **C189-B8**：`extract_frames_from_video` 用 `find_ffmpeg_path().expect(...)` 与多处 `to_str().unwrap()`，缺 ffmpeg 或非 UTF-8 路径会 panic；源 fps 读取失败默认 1.0；源 fps >10 时降到 1fps；临时目录抽帧后可选复制到 caller 目录，返回 `Vec<DynamicImage>`。
- **C189-B9**：元数据缓存 key 是原始路径，没有 mtime/内容失效；达到 1000 条时移除任意 500 条，不做 LRU；缓存会保存 NaN/`f64::MAX` 等探测结果。
- **C189-B10**：`get_video_fps_and_duration_uncached` 用 `f64::NAN` 表示“探到了但没有可用帧率”、`f64::MAX` 表示缺 duration；`get_video_fps` 对外把非有限值换成 1.0；`get_video_metadata` 的技术元数据默认 fps 30、duration 0，三处默认值不一致。
- **C189-B11**：`get_video_metadata` 创建时间优先级：ffprobe `creation_time`（RFC3339、`%Y-%m-%d %H:%M:%S%.f %z`、无时区格式）→ 文件名 `monitor_1_YYYY-MM-DD_HH-MM-SS.mp4` → 文件系统 created → `Utc::now()`。
- **C189-B12**：`merge_videos` 逐输入跑 `validate_media` 与 `probe_media_layout`，失败只跳过；全坏才报错；画布取最大宽高并向下取偶（`& !1`）；任一输入有音频就生成音轨，缺音频用 `anullsrc` 按视频流时长补静音；输出 libx265 `hvc1`、ultrafast、crf23、yuv420p、faststart；失败删除输出，成功校验文件存在。
- **C189-B13**：`get_ffprobe_path` 不是 Result：找不到时只 warn 并返回默认候选路径，后续 ffprobe 调用才会失败；Windows 搜索 `ffprobe.exe` 与 `ffprobe`，Unix 先同目录再 `which`；每个 ffmpeg/ffprobe 命令在 Windows 设置 `CREATE_NO_WINDOW`，重复但一致。
- **C189-B14**：`get_video_metadata`、`extract_frames_from_video`、`VideoMetadataOverrides`/`Item`/`Override::apply_to` 在仓库内没有生产 caller；`routes/frames.rs:2032` 的 `extract_hq_frame` 别名也没有其他引用。它们是公共 API，保持不动。
- **C189-B15**：内联 `mod tests` 位于 `extract_high_quality_frame` 之前（`:1257-1452` vs `:1454-1519`），是历史排布，不是结构 seam；不要据此拆分。

### Invariants

- 保持 `screenpipe_engine::video_utils` 全部公共路径/名称/签名，包括 `routes/frames.rs:2032` 的 `extract_hq_frame` 别名；不删除仅测试使用的公共 API。
- 保持 `FrameLocator` 语义、六位小数 seek、半帧提前量、越界 round clamp、`compact_` decode ordinal、静态图跳过 locator。
- 保持四种提取函数各自的输出位置/格式/质量、损坏判定、清理策略与 Windows 无窗口；保持 `extract_frames_from_video` 的 panic 行为（另开 API 变更才能改）。
- 保持 `VIDEO_NOT_FOUND`/`VIDEO_NOT_FILE`/`VIDEO_CORRUPTED`/`FFPROBE_NOT_FOUND` 字符串与路由映射。
- 保持元数据缓存 key/容量/淘汰、NaN/MAX 语义、三处 fps/duration 默认值、创建时间回退顺序。
- 保持 merge 的输入跳过、画布偶数、音轨补齐、x265 参数、失败清理与输出命名；保持 `get_ffprobe_path` 的探测顺序与失败回退。
- 不增删依赖；不读真实媒体/录制；不改采集、暂停过滤、PII、磁盘完整性合同；12 项内联测试与直接集成测试保持可发现。

## 验收前置（接手 Agent 执行，本会话未运行）

```sh
# C150：内联决策/去重测试（3 项 tokio 依赖 sqlx 迁移与 sqlite-vec）
cargo test -p screenpipe-engine --lib calendar_speaker_id

# C189：内联测试
cargo test -p screenpipe-engine --lib video_utils
# 直接集成测试（ffmpeg 可用性会决定是否空通过）
cargo test -p screenpipe-engine --test frame_locator_test
cargo test -p screenpipe-engine --test video_utils_test
cargo test -p screenpipe-engine --test compaction_encoder_test
# first_frames_test 全 ignored，需真实本地数据，默认不运行
cargo test -p screenpipe-engine --test first_frames_test

# 两者共同的最小编译检查
cargo check -p screenpipe-engine
git diff --check
```

- 本批没有实施切片，以上命令是若未来触碰这两个文件时的最小回归集，不代表当前已通过。
- `video_utils_test` 的 3 项 ignored 需要本地 screenpipe 数据；`first_frames_test` 4 项全 ignored；`frame_locator_test`/`compaction_encoder_test` 依赖本机 ffmpeg，缺 ffmpeg 会提前返回，不能把“通过”当覆盖。
- App `capture_session.rs` 与 CLI 启动路径未运行；真实会议/日历/音频、真实 ffmpeg 媒体与 Windows 平台均 not-run。

## 风险

- C150 是说话人命名/合并逻辑：规则顺序、阈值、loopback、姓名归一化或去重双信号变化会静默改名或合并错误 speaker；真实会议/日历/音频未运行。
- C150 的 3 项去重测试依赖 `sqlx::migrate!` 与 sqlite-vec，静态计数不等于可运行；41 项测试未在本机执行。
- C189 是本地媒体读写核心：定位/seek、缓存、错误字符串或 merge 参数变化会让时间线取错帧、导出失败或路由错误码退化；真实媒体与 ffmpeg/ffprobe 未运行。
- C189 的 12 项内联测试与 13 项直接集成测试未运行；ffmpeg 条件测试可能空通过，ignored 测试需要真实数据。
- C189 的合并组虽然独立，但拆分会新增父模块 re-export、共享 helper 可见性与测试搬迁；本批保持原样，未来若拆必须把公共路径和错误字符串逐字保留。
- Windows 平台分支（无窗口启动、`where` 查找、`ffprobe.exe`）只做静态核对，不能宣称平台通过。

## 下一步

- C150、C189 均 reviewed + keep；不建 spec/branch/worktree，implementation/acceptance/integration 保持 not-started/not-run/not-integrated。
- G05 仍有 23 个 pending；继续按 queue 选择边界清楚的小候选，保持静态复核与 not-run acceptance。
- 本批不 push、不 install、不增删 worktree；所有 Cargo/ffmpeg/真实媒体/会议/音频/平台验收留给接手 Agent。
