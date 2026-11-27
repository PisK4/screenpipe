<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G07/G04 批次三十一：会议上下文工具与 a11y 事件词汇职责复核

基线：当前计划分支 HEAD `7b7cb62aa8ac853b668d416c66d5dedc1cfa278f`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C047/C088 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C047 / C088 reviewed + keep**。本次是静态结构复核，未运行 Vitest、React、TypeScript、Cargo、平台采集、A11y API、SQLite 或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/lib/utils/meeting-context.ts` 1072 行；`crates/screenpipe-a11y/src/events.rs` 1081 行。
- 核对测试：`apps/screenpipe-app-tauri/lib/utils/meeting-context.test.ts` 242 行；`crates/screenpipe-a11y/src/events.rs` 文件内测试。
- 测试按声明与展开项静态计数：C047 10 个 `it(` + 1 个 `it.each`（2 个 case）= 11 个声明、12 个执行项；C088 9 个 `#[test]`，其中 2 个带 `#[cfg(feature = "db")]`，默认 feature 下 7 项、开 `db` 后 9 项。未运行。
- 核对消费者：C047 逐个导出 `rg -l`（排除自身、`node_modules`、`__tests__`），并单独核对 prompt 面在 `crates/` 的引用；C088 逐个 `pub` 项在 `crates/` 与 `apps/` 内搜索（排除 `target/`），并核对 `lib.rs` 再导出与 `Cargo.toml` feature。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Vitest、事件总线、A11y 平台 API 或 SQLite。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C047 `apps/screenpipe-app-tauri/lib/utils/meeting-context.ts` — reviewed + keep

**Interface 与调用方**

- 公共面 30 个导出：类型 `AppUsage`、`WindowActivity`、`AudioSegment`、`MeetingAudioChunk`、`SpeakerSummary`、`AudioSummary`、`EditedFile`、`ActivitySummary`、`MeetingContext`、`FrameSample`；函数 `buildMeetingSummarizeDisplayLabel`、`sourceQualifiedSpeakerName`、`fetchActivitySummary`、`fetchClipboardCount`、`fetchMeetingContext`、`pickReceiptUrls`、`pickAppWindows`、`topAppSummary`、`hostFromUrl`、`pathFromUrl`、`extractPipePromptBody`、`buildEnrichedSummarizePrompt`、`extractImageDataUrlsFromMarkdown`、`buildMeetingSummarizeInstructions`、`buildMeetingMarkdown`、`renderMeetingTranscript`、`findNearestFrameId`、`fetchMeetingAudio`、`mergeMeetingAudioChunks`、`fetchFrameSamples`。
- 生产消费者（非测试文件）：`MeetingAudioChunk` 被 `transcript-panel.tsx`、`replay-strip.tsx`、`copy-meeting.ts`、`replay-audio.tsx` 使用；`MeetingContext` 被 `copy-meeting.ts`、`note-view.tsx` 使用；`ActivitySummary`/`WindowActivity`/`pickReceiptUrls`/`pickAppWindows`/`hostFromUrl`/`pathFromUrl` 被 `receipts.tsx` 使用；`buildMeetingMarkdown`/`renderMeetingTranscript` 被 `copy-meeting.ts`、`note-view.tsx` 使用；`fetchMeetingAudio` 被上述四个 meeting-notes 组件使用；`fetchFrameSamples` 被 `replay-strip.tsx` 使用；`fetchMeetingContext` 被 `copy-meeting.ts`、`note-view.tsx` 使用；`sourceQualifiedSpeakerName` 被 `transcript-panel.tsx` 使用；`FrameSample` 被 `replay-strip.tsx` 使用；`AudioSummary` 被 `lib/first-run/learning-window.ts` 使用。`AppUsage`、`AudioSegment`、`EditedFile`、`SpeakerSummary` 没有独立导入，但作为 `ActivitySummary`/`AudioSummary` 的字段结构被消费。
- 当前无外部生产 caller 的导出：`buildEnrichedSummarizePrompt`、`buildMeetingSummarizeInstructions`、`buildMeetingSummarizeDisplayLabel`、`extractImageDataUrlsFromMarkdown`、`extractPipePromptBody`（prompt 簇，仅测试或文件内使用）；`fetchActivitySummary`、`fetchClipboardCount`（由 `fetchMeetingContext` 内部调用）；`findNearestFrameId`（当前无任何调用方）；`mergeMeetingAudioChunks`（由 `fetchMeetingAudio` 内部调用，测试直接覆盖）；`topAppSummary`（由 prompt 与 markdown 内部调用）。按“当前无生产 caller 的公开面”记录，属产品/退役判断，不在本项删除或切片。
- 测试：`meeting-context.test.ts` 242 行；10 个 `it(` + 1 个 `it.each`（2 个 case）= 11 个声明、12 个执行项；静态计数未运行。测试导入 prompt 三函数、`extractImageDataUrlsFromMarkdown`、`extractPipePromptBody`、`mergeMeetingAudioChunks`、`renderMeetingTranscript` 与两个类型，重点覆盖 prompt 文本、图片占位、采样、音频去重与 speaker 标签。

**职责与关键不变量**

- 单一 feature 面向的 utility module：把会议记录转换为“上下文获取、prompt、markdown/clipboard、音频/帧取数”四种视图。它不拥有会议记录本身、不拥有本地 API、不拥有音频文件；HTTP 失败一律降级为空值而不是抛出。
- Prompt 合同：`buildMeetingSummarizeInstructions` 是静态指令，明确要求先读 `/meetings/:id/transcript`、再读 OCR、再给未命名 speaker 做屏幕名字匹配，禁止例行 `POST /export`/ffmpeg/截图；要求总结以独立 `## Summary` 行开始，且 `PUT /meetings/:id` 追加到现有 notes、失败时不要写占位。该文本与 `crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md` 是行为 parity 面；`crates/screenpipe-core/src/pipes/builtin_migrations.rs:338/1482` 的历史迁移文案直接写死了本文件路径与函数名，移动/改名会让这些文案失真。
- 图片合同：`extractImageDataUrlsFromMarkdown` 只匹配 markdown 图片语法中的 `data:image/...`，按出现顺序去重、默认上限 8；prompt 用 `[attached image N: alt]` 占位，绝不把 base64 放进 prompt 文本。
- 音频排序合同：`sortAudioChunks` 先按 timestamp 升序，同一时刻 `live` 在 `background` 前，再按 `audioChunkId`；`groupConsecutiveSpeakerTurns` 在同一 speaker label 且与“最近合并 chunk”的间隔 `<10s` 时合并，用 `lastTimestamp` 而不是首 chunk，避免长 turn 吞掉后续对话；空 transcription 被跳过。
- 音频去重合同：`mergeMeetingAudioChunks` 的 key 是“秒级 timestamp + 小写 deviceType + 规范化小写 transcription”，刻意不含 speaker label；`sortAudioChunks` 保证 live 行先出现，因此带 diarization 标签的 routed 副本胜出；不同 device（mic 回声 vs 远端）不会被合并。`fetchMeetingAudio` 先取 `/meetings/:id/transcript`，再分页 `/search?content_type=audio`（每页 200、最多 10 页、cap 默认 1000），最终统一走 merge。
- Speaker 标签合同：`sourceQualifiedSpeakerName` 只改写 `speaker`/`speaker N` 形态；`input` → `Microphone · …`，`output` → `Meeting audio · …`，其他 deviceType → `Unidentified · …`；真实姓名原样返回。测试固定 mic 与 meeting audio 两路同名 speaker 不互相吞并。
- Markdown/clipboard 合同：`buildMeetingMarkdown` 只输出有数据的小节；duration 至少 1 分钟；notes 原样保留；tabs 用 markdown 链接；transcript 优先完整 chunk，缺省时回退到 context 的 top transcriptions；clipboard 句末按单复数输出。
- Frame 合同：`fetchFrameSamples` 并行取 OCR 与 accessibility，frame id 从 `content.frame_id`（OCR）或 `type==="UI"` 的 `content.id`（accessibility）读取，按 frame id 去重并按时间排序；`findNearestFrameId` 用 `content_type=all` 的 ±60s 窗口，只接受 `content.frame_id`，当前无调用方。
- Context 获取合同：`fetchActivitySummary` 固定 `include_memories/snippets/recording/guidance=false`，失败返回 null；`fetchClipboardCount` 只统计 `event_type==="Clipboard"`，不取 keystrokes；`fetchMeetingContext` 并行两路，`ok = activity !== null`。

**Depth / deletion test**

- 删除该文件会让 meeting-notes 的四个组件分别实现 context 获取、markdown、音频分页/去重、frame 采样与 speaker 标签规则；`MeetingAudioChunk` 的字段形状与 `timestampMs`/`sortAudioChunks`/`groupConsecutiveSpeakerTurns` 是共享词汇，拆开会把秒级去重与 10 秒合并窗口复制到多个文件。16 个外部符号被 7 个生产文件导入，是真实 seam。
- Prompt 簇当前没有生产 caller，但它是与 `pipe.md` 和 `builtin_migrations.rs` 绑定的 parity 面；如果把 prompt 构建器搬出本文件，需要同时更新 engine 迁移文案与 pipe 同步说明，收益只是文件行数，不是 Interface 或 Locality 的实质提升。按“不按行数拆”的原则保持原位。
- 当前无调用方的 `findNearestFrameId` 与 `buildMeetingSummarizeDisplayLabel` 是退役候选，不是拆分候选；删除属于产品/API 决定，本项不顺手删。

**Behavior clues（不在本项修复）**

- C047-B1：10 个 `it(` + 1 个 `it.each`（2 个 case）= 11 个声明、12 个执行项，静态计数未运行；测试文件还导入 `MeetingAudioChunk`/`MeetingContext` 类型与 6 个函数。
- C047-B2：prompt 簇当前无生产 caller；`buildMeetingSummarizeDisplayLabel` 与 `findNearestFrameId` 当前无任何调用方。记录为退役/产品判断，不据此删除或切片。
- C047-B3：`buildMeetingSummarizeInstructions` 的文本与 `crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md` 行为同步；`builtin_migrations.rs:338/1482` 的迁移文案写死了本文件路径与函数名。移动/改名必须同步这些引用，本项不动。
- C047-B4：`mergeMeetingAudioChunks` 的去重 key 使用秒级 timestamp、deviceType、规范化 transcription，不含 speaker label；live 行先排序，保证带标签的 routed 副本胜出。
- C047-B5：`sortAudioChunks` 的 tie-break 是 live 优先再 audioChunkId；`groupConsecutiveSpeakerTurns` 的 10s 窗口比较 `lastTimestamp`，不是首 chunk。
- C047-B6：`sourceQualifiedSpeakerName` 只改写 `speaker`/`speaker N`；input→Microphone、output→Meeting audio、其他→Unidentified。
- C047-B7：`fetchMeetingAudio` 先 routed transcript、再 `/search` 分页（200/页、最多 10 页、cap 1000）；routed 行缺 audioChunkId 时用 `-segment.id`，speakerName 默认 `me`/`speaker`。
- C047-B8：`fetchFrameSamples` 并行 OCR+accessibility，frame id 读取两套字段，按 id 去重后按时间排序；`findNearestFrameId` 只接受 `content.frame_id`，±60s。
- C047-B9：`pickReceiptUrls` 去 URL hash 后去重、按 minutes 降序、limit 12；`pickAppWindows` 排除浏览器 URL 与 `(no window)`、按 app+window 去重、limit 8。
- C047-B10：图片 regex 只匹配 markdown 图片中的 `data:image/...`，去重上限 8；prompt 用占位符替代 base64，绝不把图片数据放进文本。
- C047-B11：`buildMeetingSummarizeInstructions` 明确禁止例行媒体导出/截图，要求 `## Summary` 独立行、speaker 重命名需屏幕证据、无内容时不要写占位；`followUpAsk` 才追加连接器推送段。
- C047-B12：`fetchActivitySummary` 的四个 include 开关固定为 false，失败返回 null；`fetchClipboardCount` 只数 Clipboard、不取 keystrokes；`ok` 只由 activity 是否非空决定。12 个执行项全部静态计数，Vitest/React/HTTP 未运行。

**风险与下一步**

- 未运行 Vitest/React/TypeScript/本地 HTTP/真实会议/音频文件；12 个执行项为静态计数，acceptance 仍 not-run。
- 若未来 prompt 簇被产品正式退役，先以退役项处理 `buildMeetingSummarizeDisplayLabel`/`findNearestFrameId` 与 `pipe.md`/`builtin_migrations.rs` 的同步，而不是在本项按行数拆文件。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称会议上下文、音频合并或 frame 采样已验收。

## C088 `crates/screenpipe-a11y/src/events.rs` — reviewed + keep

**Interface 与调用方**

- 10 个 `pub` 项：`UiEvent`（`:11`）、`EventData`（`:50`）、`ElementContext`（`:128`）、`AncestorHop`（`:162`）、`ancestors_to_json`（`:176`）、`ElementBounds`（`:211`）、`AccessibilityNode`（`:224`）、`WindowTreeSnapshot`（`:495`）、`Modifiers`（`:521`）、`EventType`（`:688`）。`lib.rs:76` 重新导出其中 8 个；`prelude` 也导出常用类型。
- 消费者：`AccessibilityNode` 被 `platform/retained_tree.rs`、`platform/windows_uia.rs`、`platform/windows_uia_tests.rs` 与 `screenpipe-engine/src/routes/frames.rs` 使用；`ElementBounds` 被 `retained_tree.rs`、`windows_uia.rs`、`macos.rs`、`lib.rs` 使用；`EventData` 被 10 个平台/测试文件使用；`EventType`、`Modifiers`、`UiEvent` 各被 5–8 个平台/测试文件使用；`WindowTreeSnapshot` 被 Windows platform 与 `lib.rs` 使用；`ElementContext` 被 5 个平台/测试文件使用；`AncestorHop`/`ancestors_to_json` 由 `platform/macos.rs` 使用。
- 测试：9 个 `#[test]` 声明，其中 `to_db_insert_carries_element_ancestors`（`:993`）与 `to_db_insert_maps_scroll_deltas`（`:1014`）带 `#[cfg(feature = "db")]`；默认 feature（`crates/screenpipe-a11y/Cargo.toml:12 default = []`）下 7 项，开 `db` 后 9 项。`screenpipe-engine/Cargo.toml:33` 显式启用 `features = ["db"]`，所以引擎工作区构建会编译 9 项；不能写成“9 项全默认通过”。未运行。

**职责与关键不变量**

- 单一 job：a11y crate 的跨平台事件与无障碍树词汇（schema）。它定义鼠标/键盘/文本/剪贴板/app 切换/window focus 事件、元素上下文、祖先链、无障碍节点树、窗口快照、修饰键与事件类型，并可选地把事件转换成 `screenpipe-db` 的 `InsertUiEvent`。它不拥有平台捕获、树遍历策略或数据库写入。
- Serde 合同：`UiEvent.data` 用 `#[serde(flatten)]` + `#[serde(tag = "event_type")]` 序列化；可选字段 `skip_serializing_if = "Option::is_none"`；`AccessibilityNode.children` 空时跳过；`EventData` 的变体名是 `click`、`move`、`scroll`、`key`、`text`、`app_switch`、`window_focus`、`clipboard`。这些形状被数据库、HTTP 与 AI 消费，不能随手改。
- 祖先链合同：`ancestors_to_json` 接收 leaf-first，反转为 root-first；超过 `max_hops` 时保留 root 半段与 leaf 半段、丢中间；name 去空白后最多 80 chars；空链或 `max_hops==0` 返回 `None`；序列化为 `[{"role":...},...]`。3 项测试固定。
- 事件构造合同：`UiEvent::click`/`text`/`app_switch` 初始化所有可选字段为 None；`text` 自动填 `char_count`；`event_type()` 与 `EventType::as_str()` 对每个变体返回固定字符串；`EventType::from_str` 接受长名与短别名 `c/m/s/k/t/app/a/window/w/paste/p`，未知返回 None。
- 修饰键合同：`Modifiers` 是 u8 位图，SHIFT/CTRL/OPT/CMD/CAPS/FN 分别 1/2/4/8/16/32；`any_modifier()` 只检查 CMD|CTRL；macOS `from_cg_flags` 的位映射是平台合同。
- DB 转换合同（`#[cfg(feature="db")]`）：每个 `EventData` 变体映射到 `UiEventType` 与对应列；AppSwitch 把 name 放进 `text_content` 且 pid 放 `app_pid`；WindowFocus 优先 title、否则 app；Clipboard 把 operation char 转 u8；元素 bounds 序列化为 JSON 字符串；`ancestors` 原样透传；最终 `app_name`/`window_title` 对 AppSwitch/WindowFocus 用事件内字段覆盖。
- 树节点合同：`AccessibilityNode::node_count` 含自身；`max_depth` 叶子为 0；`find_by_type`/`find_by_name` 深度优先返回首个；`find_all_*` 收集全部；`interactive_count` 使用固定 11 类可交互 control type；`named_node_count` 只数非空 name；`bounds_count` 数有 bounds 的节点；`content_hash` 只看当前节点字段、忽略 children；`estimated_byte_size` 计入 String capacity、children capacity 与递归。`WindowTreeSnapshot` 携带 `element_count` 与 `tree_hash`。

**Depth / deletion test**

- 删除该文件会让 10 个平台/引擎模块各自定义事件与树类型，serde 形状、祖先链压缩、修饰键位图和 DB 转换会分散；`lib.rs` 的再导出与 `screenpipe-engine` 的 `frames` 路由会断裂。这是一个被跨平台 Adapter 共享的词汇 Module，不是一个含多个可替换 job 的文件。
- 不建议把 `AccessibilityNode` 搬去 `tree/`：`tree/mod.rs` 已有独立的 `AccessibilityTreeNode`、`TreeSnapshot`、`node_count`/`content_hash`/`max_depth_reached` 词汇，且承担 walker/budget/URL 过滤职责；把 events 的节点搬过去会与现有命名冲突，并迫使 `retained_tree.rs`、`windows_uia.rs` 与 engine `frames.rs` 同时改导入。两者是否是历史重复，需要单独的产品/数据模型判断，不是本批切片。
- `to_db_insert` 是可选 feature 的 Adapter 面，默认不编译；拆成 `db.rs` 只会增加 `#[cfg]` 与再导出，不增加 Depth。保持同文件，与事件 schema 的变体一一对应，反而更容易核对穷尽性。

**Behavior clues（不在本项修复）**

- C088-B1：9 个 `#[test]` 中 2 个受 `db` feature 门控；默认 7 项、开 `db` 9 项；`screenpipe-engine` 开启 `db`。静态计数未运行。
- C088-B2：`lib.rs:70` 已有 `pub mod tree;`，`tree/mod.rs:80/379` 定义 `AccessibilityTreeNode` 与 `TreeSnapshot`，并自带 `node_count`/`content_hash`/`max_depth_reached`；events 的 `AccessibilityNode` 是并行词汇。记录为 clue，不在本批合并或搬移。
- C088-B3：`lib.rs:76` 再导出 events 的 8 个类型；任何搬移必须保留旧路径，否则平台 Adapter 与 engine `frames.rs` 断裂。
- C088-B4：`ancestors_to_json` 的 root-first、丢中间、80 字符上限、空链/0 hops 返回 None 由 3 项测试固定。
- C088-B5：`UiEvent` 的 serde flatten/tag 与可选字段 skip 是数据库、HTTP 与 AI 消费的 wire 形状。
- C088-B6：`Modifiers` 位图与 `any_modifier` 只算 CMD|CTRL；macOS `from_cg_flags` 是平台合同。
- C088-B7：`EventType::from_str` 的短别名集合是输入解析合同；未知返回 None。
- C088-B8：`to_db_insert` 覆盖全部 8 个 EventData 变体；AppSwitch/WindowFocus 的 app/title 覆盖规则与 Clipboard operation→u8 是数据库语义。
- C088-B9：`AccessibilityNode` 的 count/find/hash/estimated size 方法都挂在同一类型上；`content_hash` 忽略 children，由调用方逐节点比较。
- C088-B10：`WindowTreeSnapshot` 的 `element_count`/`tree_hash` 由平台树构建方填充；字段是跨平台快照合同。
- C088-B11：`AncestorHop`/`ancestors_to_json` 当前只有 macOS 平台 consumer；`ElementContext.ancestors` 是可选字符串透传到 DB。
- C088-B12：9 项测试全部静态计数；未运行 Cargo、平台 A11y API、AX/UIA/AT-SPI2、SQLite 或 App。

**风险与下一步**

- 未运行 Cargo/平台 A11y API/AX/UIA/AT-SPI2/SQLite/App；默认 7 项、开 `db` 9 项均为静态计数，acceptance 仍 not-run。
- 若未来确认 `tree/mod.rs` 与 `events.rs` 的树词汇确为重复，再以具体数据模型决定归并方向；本项不搬 `AccessibilityNode`、不拆 `to_db_insert`，也不改任何 serde 形状。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称 a11y 事件 schema 或 DB 转换已验收。
