<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G07 批次二十一：LLM 连接面板与会议笔记编辑器职责复核

基线：当前计划分支 HEAD `66db7e6780dc6ac382dbea4403dc12a6239969cf`；产品树 `Master-2@e81e5e300`。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C027/C015 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C027 / C015 reviewed + keep**。本次是静态结构复核，未运行 Vitest、React、TipTap、Tauri、真实 webview 或任何网络/图片下载；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/components/settings/ai-connections-panel.tsx` 924 行（6 项直接 Vitest）、`apps/screenpipe-app-tauri/components/meeting-notes/note-editor.tsx` 950 行（5 个 note-editor 测试文件共 42 项直接测试 + 5 项 summary reveal helper 测试）。
- C027 另核对 `app/(main)/settings/page.tsx:40/308` 的挂载、`components/settings/agents.tsx:120-121` 对 `PROTOCOL_LABELS` 的复用、`lib/ai/connection-templates` 与 `lib/ai/discover-models` 的输入边界、`__tests__/ai-connections-panel.test.tsx` 的 6 项测试；`settings-navigation.test.tsx:51-53` 是 `vi.mock` 该面板，不算覆盖。
- C015 另核对 `note-view.tsx:107/2356`、`meeting-workspace.tsx:7/496` 的挂载，`meeting-summary-transition.test.tsx` 仅覆盖 `meetingSummaryRevealBlocks`，以及 5 个 note-editor 测试文件（paste-images 8、paste 4、placeholder 1、remote-images 23、roundtrip 6）。
- caller 用根目录 `rg` 核对 App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、React、TipTap、webview、网络请求或图片下载。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C027 `apps/screenpipe-app-tauri/components/settings/ai-connections-panel.tsx` — reviewed + keep

**Interface 与调用方**

- 公共面：`searchIndex`（`:53`，Settings 搜索索引）、`PROTOCOL_LABELS`（`:62`）、`AIConnectionsPanel`（`:130`）。私有：`newConnectionId`（`:70`）、`ConnectionDraft`（`:78`）、`draftFromConnection`（`:89`）、`emptyDraft`（`:101`）、`draftToConnection`（`:113`）、`defaultModelEntry`（`:126`）与组件内 CRUD/发现/模型编辑回调。
- 生产 caller：`app/(main)/settings/page.tsx:40/308` 在 `case "ai"` 渲染；`components/settings/agents.tsx:120-121` 只导入 `PROTOCOL_LABELS` 用于 agent 绑定展示；设置搜索按 `searchIndex` 约定索引本面板字段。
- 依赖：`useSettings().updateSettings` 持久化 `aiConnections`/`aiAgents`；`discoverModels` 与 `ModelDiscoveryError` 负责模型发现；`connectionTemplateById` 提供 vendor/protocol/baseUrl 模板。
- 测试：`components/settings/__tests__/ai-connections-panel.test.tsx` 6 项（列出连接/引用数/认证状态；被 agent 引用的连接禁止删除；启用开关只翻目标模型；手动模型随连接保存；发现结果只是候选，Add 后才进草稿；发现失败显示脱敏错误且不写模型）；`settings-navigation.test.tsx` 只是 mock 面板的导航测试，不计覆盖。静态计数未运行。

**职责与关键不变量**

- 单一 job：Settings 中 LLM provider/模型目录的编辑面板。它维护连接草稿与已保存连接的模型启用/选项，渲染引用数与删除门控，并把模型发现结果作为候选交给用户确认；持久化与发现传输在 `useSettings`/`discoverModels`，本文件不直接写 provider 后端。
- 身份合同：`ConnectionDraft.id=null` 表示新增，编辑时保持稳定 ID；`draftToConnection` 在新增时生成 `conn:` 前缀 ID，编辑时沿用原 ID；名称/endpoint/vendor 都 trim，vendor 空回 `"custom"`，apiKey trim 后为空写 `null`（`:113-124`）。
- 引用合同：`referenceCounts` 只统计 `aiAgents[].connectionId`；引用数 >0 时删除按钮 disabled，`deleteConnection` 也再次早退，形成双保险；编辑不受引用约束（`:149-157/199-203/412-430`）。
- 模型合同：模型启用默认 `enabled !== false`；toggle 只翻目标连接的目标模型；手动添加按 trim 后的 ID 去重；发现候选只是字符串列表，用户点 Add 才以 `source:"discovered"` 加入草稿；发现失败只显示 `ModelDiscoveryError` 的脱敏消息，不写入任何模型（`:205-285`）。
- 草稿/已保存模型选项合同：编辑草稿时 `modelDialog.modelId` 是纯 model ID，只改草稿；编辑已保存连接时用 `connectionId\u0000modelId` 编码，`saveModelOptions` 立即写回已保存连接。两种路径不能混用（`:287-323`）。
- UI 合同：空状态、引用 badge、协议标签、API key 显隐、模板提示、模型数量、manual/discovered badge、删除/编辑/选项 aria-label 都是用户可见合同；`searchIndex` 用 `msg()`，运行期文案用 `ui()`。

**Depth / deletion test**

- 删除该 Module 会把 provider 列表、引用计数/删除门控、草稿与已保存连接的双路径模型选项、发现候选确认、模板应用与设置搜索索引推回 settings page、agents 或新的 provider 面板；这些状态共享同一份 `aiConnections`/`aiAgents` 设置，分散后容易出现“删除仍被引用的连接”或“发现结果直接写库”。
- 6 项直接测试通过组件公共 interface 固定了列表/删除门控/启用/手动模型/发现确认/失败不写入的语义；文件长来自一个设置面板的完整编辑状态机，不是多个不相关 job。拆出草稿 helper 不改变 seam，也不增加 depth。

**Behavior clues（不在本项修复）**

- C027-B1：`draftToConnection` 每次保存都重写 `createdAt`（`:122`），编辑会刷新创建时间；这是现状，不要在不了解消费方时改。
- C027-B2：`modelDialog.modelId` 用 `\u0000` 拼 connectionId/modelId 来区分草稿与已保存模型（`:289/320`）；这是脆弱编码，改两侧前先确认没有 model ID 含 NUL。
- C027-B3：apiKey 用 `trim()` 判空但保存原值；全空白写 `null`，非空保留前后空白。不要擅自 trim 密钥。
- C027-B4：引用数只来自 `aiAgents[].connectionId`；悬空引用不会出现在这里，删除门控只保护仍被 agent 绑定的连接。
- C027-B5：删除按钮 disabled 与 `deleteConnection` 早退是双保险；移除其中一层前先确认 UI 事件不会绕过。
- C027-B6：发现结果只是候选，Add 才进入草稿；不要因为发现成功就自动保存模型。
- C027-B7：`supportsImages` 未声明时保持 `null`，发现流程不声称能力；UI 文案明确“只声明你验证过的”。
- C027-B8：`matchedTemplate` 用 `endpoint.startsWith(template.baseUrl)` 做提示匹配，不是安全校验；恶意前缀只会显示错误 authHint，不会改变保存的 endpoint。
- C027-B9：`searchIndex` 用 `msg()`、UI 用 `ui()`；新增字段要同时更新搜索索引与渲染标题，`settings-search` 有 drift 检查。
- C027-B10：`newConnectionId` 优先 `crypto.randomUUID()`，回退时间戳+随机串；不要改成可预测的自增 ID。
- C027-B11：模型启用默认是 `enabled !== false`；旧数据缺字段视为启用，toggle 后写成显式布尔。
- C027-B12：发现失败只显示脱敏错误，不把原始 provider 响应写进模型列表；新增错误路径要保持这个边界。

**风险与下一步**

- 真实 React 渲染、settings 持久化、provider 发现请求、安全存储与引用重绑未运行；6 项直接测试为静态核对，acceptance 仍 not-run。
- 保持单一 LLM provider 设置面板；若未来出现独立的连接管理页、发现结果需要持久化候选，或 model options 需要独立编辑器，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C015 `apps/screenpipe-app-tauri/components/meeting-notes/note-editor.tsx` — reviewed + keep

**Interface 与调用方**

- 公共面：`MeetingNoteImageLabels`（`:46`）、`NoteEditorProps`（`:302`）、`NoteEditorHandle`（`:313`）、`NoteEditor`（`:725`，`React.memo`）、`createMeetingNotePlaceholderExtension`（`:368`）、`createMeetingNoteEditorExtensions`（`:381`）、`meetingSummaryRevealBlocks`（`:727`）、`imageFilesFromTransfer`（`:753`）、`meetingNotePastePayloadFromTransfer`（`:777`）、`meetingNotePasteTextContent`（`:795`）、`embedImageSource`（`:826`）、`embedPastedImageSources`（`:854`）、`imageSourcesFromHtml`（`:879`）、`htmlWithoutImages`（`:905`）。私有：`ResizableImage`（`:150`）、`MarkdownHardBreak`（`:276`）、`blockedImageView`/`blockedImageSpec`、`readAtMost`、`escAttr`、`getMarkdown`、`plainTextToEditorContent`、`htmlHasReadableText`、`transferData`、`isPasteableImageSource`。
- 生产 caller：`note-view.tsx:107/2356`（会议笔记主编辑器，持有 `NoteEditorHandle`）、`meeting-workspace.tsx:7/496`（工作区笔记）；`meeting-summary-transition.test.tsx` 只使用 `meetingSummaryRevealBlocks`。
- 测试：5 个 note-editor 测试文件共 42 项——paste-images 8（部分粘贴保留 blocked/alt/尺寸/顺序、web 图嵌入、失败保留地址、read-only 时不写入、占位填充不移动光标、drop 返回值、粘贴选区不被下载期间的选择替换）、paste 4（文件+文本、item/file 去重、HTML 图片源与可读文本、纯图片 URL 不变成可见文本）、placeholder 1、remote-images 23（远程图只显示 alt/chip、后续更新不自动加载、嵌入图替换重绘、用户点击才下载、失败/非图片/read-only/变更竞态、SVG 保留、复制不带按钮、data URL 不 fetch、前 10 张上限、20MB 上限等）、roundtrip 6（heading hard break、段落/列表/引用、尾随 hard break、常见文本、图片后块）。`meeting-summary-transition.test.tsx` 另有 5 项仅覆盖 summary reveal helper。静态计数未运行。

**职责与关键不变量**

- 单一 job：会议笔记的 markdown-first TipTap 编辑器。它负责 markdown ↔ 富文本往返、硬换行/图片的序列化、粘贴/拖拽图片的安全嵌入、外部 value 同步与只读切换，以及 summary 区块的 reveal 动画；内容持久化/autosave 在父组件。
- 图片安全合同：笔记只渲染 `data:image/` 源；远程/非 data 图片显示为带地址的 blocked chip/alt 文本，markdown 保留原地址，不自动加载。只有用户手势（粘贴或点 “Load image from host”）才下载；`embedImageSource` 15s 超时、只接受 `image/*` content-type、最多 20MiB，并 resize 成 data URL（`:34-137/814-877`）。
- 粘贴合同：图片文件与 HTML/text 一起处理；文本替换当前选区，图片插入选区之后，避免图片吃掉文本选区。web 图片先以 `pendingDownload` 占据位置，下载完成后按位置回填；`pendingDownload` 不序列化、不渲染、不复制。一次粘贴最多下载 10 张 web 图，其余保留地址（`:528-575/814-859`）。
- 只读合同：`readOnly` 时编辑器不可编辑，下载完成也不写入；`insertImages` 返回 false；shell 空白点击不聚焦。summary 写入期间到达的图片保持 blocked，等可编辑后用户再点 Load（`:143-137/577-640/690-704`）。
- 序列化合同：resize 过或有宽高、或 data URL 不在 markdown 支持的 gif/png/jpeg/webp 集合时，输出转义后的 HTML `<img>`；否则输出标准 markdown 图片。图片后强制 `closeBlock`，防止后续 heading/list 粘到图片行。图片属性转义防引号破坏标签（`:150-265`）。
- 硬换行合同：heading 内 hard break 序列化为 `<br>`，表格内同理；普通段落仍是反斜杠+换行；尾随 hard break 不输出，避免 heading 尾反斜杠在下次加载变成字面文本（`:267-300`）。
- 外部同步合同：`lastEmittedRef` 记录编辑器刚 emit 的 markdown，外部 `value` 与之相同则跳过 setContent；否则 setContent 后尽量恢复 selection，越界则 focus end。避免 base64 图片被无谓重解析（`:642-661`）。
- Summary reveal 合同：`meetingSummaryRevealBlocks` 找最后一个文本为 “summary” 的 H1–H3，从其开始返回后续同级子元素；`summaryRevealKey` 变化时按 reduced-motion 逐块动画（`:663-688/727-737`）。
- 编辑器配置合同：`createMeetingNoteEditorExtensions` 是生产与测试共用的完整扩展集；StarterKit 禁用 hardBreak（用 `MarkdownHardBreak`）、Link 自动链接且 `noopener noreferrer`、图片 resize 最小 64、TaskList/TaskItem、Markdown html/tightLists/linkify（`:377-429`）。

**Depth / deletion test**

- 删除该 Module 会把 markdown 往返、图片安全策略（远程图不自动加载、用户手势下载、大小/时限/数量上限）、粘贴/拖拽编排、read-only 竞态、summary reveal 与编辑器扩展配置推回 `note-view`/`meeting-workspace`，或迫使每个调用点各自实现图片策略；这些行为共享同一份 TipTap schema 与序列化合同。
- 42 项直接测试通过组件与导出的纯 helper 固定了最容易静默回归的图片/粘贴/往返语义；文件长来自一个编辑器的完整内容安全与序列化状态机，不是多个不相关 job。拆出 paste/image helper 会改变测试导入面但不改变 seam 或 depth；没有第二种笔记编辑器实现需要 seam。

**Behavior clues（不在本项修复）**

- C015-B1：只有 `data:image/` 源会渲染成图；远程图显示为 chip/alt 文本且不加载，markdown 保留地址。不要为“体验”改成自动加载，否则会把 URL 交给第三方。
- C015-B2：下载只发生在用户手势（粘贴或点 Load image），并有 15s/20MiB/10 张上限；不要把这些限制当成可省略的优化。
- C015-B3：`pendingDownload` 不序列化、不渲染、不复制；它只是占位关联下载结果。
- C015-B4：read-only 期间完成的下载不写入；summary 正在写笔记时到达的图片保持 blocked，等可编辑后用户再点 Load。
- C015-B5：外部 value 同步跳过“编辑器刚 emit 的同一字符串”，避免无谓 setContent；改同步逻辑前先理解 base64 图片的 markdown 往返。
- C015-B6：heading 内 hard break 必须用 `<br>`，否则尾反斜杠会在下次加载变成字面文本并逐次腐蚀；#5369 是这条规则的来源。
- C015-B7：resize 过或有宽高的图片走 HTML `<img>` 并转义属性；标准 markdown 图片路径依赖 `MARKDOWN_DATA_IMAGE` 白名单（gif/png/jpeg/webp）。
- C015-B8：blocked chip 复制时携带 `data-blocked-image-*` 属性，粘贴回来仍是同一图片；不要丢掉这些属性。
- C015-B9：`blockedImageView` 的 Load 按钮命名下载目标 host，而不是 alt 文本；alt 是笔记作者写的，可能诱导点击。
- C015-B10：图片 nodeView 在 src 变化时返回 false 强制重绘；否则 AI summary 改图后屏幕仍显示旧图。
- C015-B11：`meetingSummaryRevealBlocks` 只认最后一个 “summary” 的 H1–H3；不要把任意标题或大小写变体纳入。
- C015-B12：`imageSourcesFromHtml`/`htmlWithoutImages` 在无 DOM 时用正则回退；测试与 SSR 依赖这条分支，改 DOM 路径时不要删回退。

**风险与下一步**

- 真实 React/TipTap 渲染、剪贴板/拖拽事件、`tauriFetchWithDeadline` 图片下载、base64 大图、read-only 竞态与 summary 动画未运行；42 项直接测试与 5 项 helper 测试为静态核对，acceptance 仍 not-run。
- 保持单一会议笔记编辑器；若未来出现第二种笔记渲染器（只读分享页）、图片存储改成本地文件 URL，或粘贴策略需要独立服务，再以具体变化重定 seam；B1..B12 不在本项顺手修。
