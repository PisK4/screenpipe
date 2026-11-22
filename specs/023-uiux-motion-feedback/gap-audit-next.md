<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# SDD 023 后续 motion 采用方案与缺口评估

**性质：积极采用参考动效的设计评估，不是实施授权或已完成验收。** 本轮仅维护本文，不修改产品代码、既有规格、任务勾选或 `acceptance.md`；不提交、推送、合并。

## 结论与用户补充方向

用户明确补充：**“我提供的那个 Motion 的网站里面的动效都挺好的，我希望能用就用上。”** 因此不能把目标缩成修三处缺陷，也不能用“已有基础动效”作为不再优化的理由。评估改为：**主动给参考效果找真实落点；能沿用就沿用，能适配就适配，没有落点或触碰安全/可访问性/性能边界才暂缓，并说明原因。**

上一版以“缺口优先、尽量不加”为默认，过于保守；§6 的采用清单和 §7 的新批次替代该默认。现有实现可以保留，也可以被更合适的手法替换，但同一表面不叠两层效果。采用的是运动关系、状态承接与节奏，不要求引入外部组件库或照搬颜色、字体和形状。

推荐按三层推进，不把全站效果压成一个巨大切片：

1. **控件内部状态切换**：优先采用 Copy button / Loading to success / Step progress，落到会议复制、连接按钮与 ACP 安装步骤；同时修 C0 reduced-motion，作为扩大采用的前置保障。
2. **选中与展开的连续性**：Tab pill / Segmented control / Smooth tab 正式进入采用设计，先在共享 Tabs 做一个局部形态，再覆盖实际调用方；Expand card / Stack panel 取内容归属关系，适配已有展开，不动原生宿主几何。
3. **内容与任务反馈**：文件拖放、提及、命令面板、首次加载、引用定位、通知与时间轴，逐个决定保留、增强或替换；已有动画不等于拒绝优化，也不自动叠加新动画。

023 现有补丁的浏览器 mock 验收仍需完成，可与采用方案的对照评估并行，不作为停止设计探索的理由。Pipes 的轮询与大列表要验证是否重挂载后重播，不能凭 rerender 推断缺陷。下文静态缺口证据继续有效；“不建议”只针对写明的具体变体，不再一概排除整个参考类别。

## 1. 基线、授权与事实来源

| 项 | 本轮核对结果 |
|---|---|
| 集成分支 | `Master-2`，`b9126e439fb1a189e0ec2c297eef4afa602931c8` |
| 审计代码 | `feature/uiux-motion-feedback`，`9d13d0a896f3deedbc4dad38b0737af982104b5b` |
| 审计 worktree | `screenpipe-worktrees/uiux-motion-feedback`；核对时工作区干净，随后仅新增本文 |
| 尚未进入集成分支的补丁 | `506e9cbb0`、`9d13d0a89`；未执行推送或合并 |
| 文档依据 | 本目录 `spec.md`、`acceptance.md`；`docs/DESIGN.md:230–255`；`docs/VISION.md:31–53`；`docs/sdd.md:88–100` |
| 外部参考 | 用户指定的 `https://designbookmark.com/motion`，本轮实际打开并读取；只借交互手法，不安装或复制组件 |

以下源码路径均相对 `apps/screenpipe-app-tauri/`，行号固定于上述审计 SHA，不是 Master-2 的当前行号。临时交接 `sdd023-motion-next-evaluation-handoff-20261121.md` 及前序三份 motion 交接只作历史输入，结论以实际渲染路径为准。

### 不变边界

- 标准时长 150ms；Accordion 的现有合同为 200ms。只解释必要状态变化，动效次于当前任务；Dialog 仍为 opacity-only。
- 不新增依赖、包装层或第二套组件库；项目已有 framer-motion、Radix 与 `tailwindcss-animate`。
- 不改业务状态源、数据请求语义、录制、音频回调、SQLite writer、授权、隐私和原生子窗口几何。
- 停止、取消、失败与关闭立即生效；不等待退场，不以透明度代替隐藏或无障碍状态，不改焦点归还与用户选择。
- 不碰 `sdd008-master2`、`uiux-interaction-states` 或主 checkout 的其他未提交工作。

### reduced-motion 证据边界

`app/globals.css:1163–1174` 覆盖 `*` 及伪元素：CSS 动画/过渡压至 0.01ms，动画一次迭代，延迟归零，滚动恢复 auto。`components/__tests__/reduced-motion.test.ts:53–105` 有静态合同测试，不能替代浏览器最终样式或 JS 动画行为检查。

不能仅看到 `motion-reduce:animate-none` 就宣告验收通过，也不能仅凭动画名称不同就断言该 utility 无效；最终取决于生成 CSS 与级联。本轮未读取最终 computed style，不沿用历史交接对该 utility 的绝对判断。全局 CSS 也不能停止 JS 定时器逐次改 class 的视觉变化。

## 2. 确认缺口：一项合同修正，三项可选补足

### C0 — ScanGlyph 不响应 reduced-motion｜P0 合同修正

- **状态变化**：聊天执行期间，15 格图形以扫描方式表示仍在处理。
- **当前承接**：`components/chat/standalone/turn-status.tsx:40–89` 使用 `setInterval`，writing 为 200ms、其他 live 阶段为 100ms；改变 `tick` 后切换格子颜色。该路径没有读取 reduced-motion，不是 CSS animation。调用方 `chat-message-list.tsx:680–696` 直接渲染 `TurnStatus`；外层刻意 `initial={false}`，避免 WebKit 节流期间状态行不可见。
- **因果价值与建议**：保留普通模式扫描，不增加新动效。reduce 模式停止扫描专用 interval，直接画固定图形；运行中仍保留阶段文字、`role="status"` 与真实执行语义。不能只加 CSS 类，也不能让阶段推进等待动画。
- **静态终态**：运行时固定格子和阶段文字可见；done/offline/stalled 仍按现有真实状态切换，不把运行中伪装成完成。reduce 偏好在运行中改变也应生效。
- **成本/触达**：低到中，修改 `turn-status.tsx`，扩展已有 `turn-status.test.tsx`，复用 framer-motion 的 reduced-motion 能力及测试桩；调用方无需改接口。保留 `:159–163` 用于真实耗时文字的 1s timer，不把它与装饰扫描混为一谈。
- **必须证明**：reduce 时格子在推进 fake timers 后不变化、扫描 timer 不再创建或及时清理；普通模式扫描仍变化；偏好切换、终态和卸载清理；停止/失败文字不延迟。

### C1 — TurnStatus chevron 瞬切｜P2 同文件窄补丁

- **状态变化**：点击执行状态行展开/收起 trace。
- **当前承接**：`turn-status.tsx:213–220` 使用单个 `ChevronRight` 和 `rotate-90`，但只声明 `transition-colors duration-150`，transform 没有过渡。不要与 023 已修正的 `message-content.tsx` chevron 混淆，两者是不同组件。
- **因果价值与建议**：沿用现有图标，只把 transform 纳入 150ms 过渡；保留既有颜色过渡，不追加 trace 列表 stagger、折叠高度动画或退场等待。
- **静态终态**：reduce 下直接显示正确朝向；`aria-expanded` 和 trace 的挂载/卸载即时更新。
- **成本/触达**：低，仍是 `turn-status.tsx`、`turn-status.test.tsx`；消费入口不变。测试展开/收起朝向和无障碍属性，而非只搜索一个 class 字符串。

### C2 — 活动首次加载成功缺少内容承接｜P1 可选补足

- **状态变化**：首次读取/生成结束，骨架屏替换为可阅读的 activity history。
- **当前承接**：`components/activity-ledger.tsx:2162–2196,2311–2320` 为互斥分支；真实内容在 `:2196–2311` 的 section，条目用稳定业务 key。023 的 `:2350` 详情 aside 淡入已交付，不在本项重复。
- **因果价值与建议**：仅让首次加载成功的内容整体 opacity 0→1、150ms；直接移除骨架，不做两层交叉淡出，不逐条 stagger。已有内容保留时后台刷新不得重新隐藏内容；筛选、选择和错误呈现不为动画改变。
- **静态终态**：reduce 直接显示完整内容；不依赖 animationend 才允许阅读或操作。
- **成本/触达**：低到中，`activity-ledger.tsx` 与已有 `activity-ledger.test.tsx`；消费入口 `app/(main)/home/page.tsx:114` 不变。现有缓存命中、historyLoading、生成成功、保留旧 history 的错误分支均要覆盖；不为了动画改 loading 状态机。
- **为什么不是立即实施**：源码只能确认没有内容入场，尚不能证明肉眼存在值得修复的跳变。先在相同 fixture 下比较静态/150ms，再确定纳入下一规格。

### C3 — Pipes 首次加载列表缺少内容承接｜P2 后续内容批次候选

- **状态变化**：首次拉取任务列表，骨架屏变为任务行。
- **当前承接**：`components/settings/pipes-section.tsx:2557–2606` 分开 loading/error/empty/list；`:2761–2794` 行已有键盘导航、稳定名称 key 与颜色过渡。`:1951` 每 10 秒轮询；`:1345–1429` 的请求逻辑包含 API 身份与过期请求保护。
- **因果价值与建议**：若 mock 证明需要，仅对首次成功显示的列表整体淡入一次，不逐行播放，不修改轮询和请求保护。纯 React re-render 不会必然重启 CSS animation；需要检查的是节点 remount、key 与 class 被移除后重加，不能把“10 秒一次闪烁”当作已观察缺陷。
- **静态终态**：reduce 立即可读、键盘立即可达；轮询不重播、选中项/焦点不丢失。
- **成本/触达**：中，`pipes-section.tsx`；入口 `components/pipe-store.tsx:64`。已有 `components/__tests__/pipes-toolbar.test.tsx`、`pipes-load-state.test.ts` 不是完整列表生命周期测试；实施时须补 Deferred 请求与轮询 rerender 的组件级 fixture，不可用静态合同测试冒充该证明。
- **暂不进推荐代码批次**：先验证首次挂载与持续刷新路径，再决定是否值得承担额外 fixture 成本。

## 3. 进入采用设计：确定形态与覆盖范围

用户已明确积极采用，不再反复询问“是否需要动效”；以下待定的是具体形态与适用面，不等于无限范围实施授权。

| 候选 | 状态与现有承接 | 建议形态与待定范围 | reduce 终态 | 成本、调用方与测试 |
|---|---|---|---|---|
| D1 Tabs 移动指示器 | `components/ui/tabs.tsx:25–38` 已有 150ms 颜色/底色过渡，无跨项移动；不是选中语义缺失 | 建议沿用当前选中表面的圆角/色彩，只让指示背景在 Tab 间连续移动；先在 agent-card 对照，再扩至共享 Tabs 的兼容调用方。不额外增加一条下划线或重复 pill | 立即呈现正确选中项，保留 Radix 键盘/ARIA | 中；生产调用方为 `chat-sidebar.tsx`、`settings/agent-card.tsx`、`settings/pipes-section.tsx`、`settings/capture-filters/content-filters-card.tsx`；另有 dev/ui-controls 和 `ui/shared-controls.test.tsx`。文案/宽度与窄视口必须验收 |
| D2 侧栏跨行指示器 | `sidebar-nav-list.tsx:99–112` 已有颜色过渡与 `before:` 左竖条；同文件 hover 图标也已有 opacity 过渡 | 纳入局部选中指示对照，保留左竖条语言；检查重排、隐藏与快速键盘切换，不把整个侧栏几何一起动画 | 选中、focus、disabled 彼此可区分，不依赖运动 | 中到高；`SidebarNavListProps` 接口不应为装饰改变；测试 `components/__tests__/sidebar-nav-list.test.tsx`，不动 `app-sidebar.tsx` 的宿主宽度/原生定位 |

会议 Tab 是独立实现，`meeting-notes/meeting-workspace.tsx:104–191` 自带键盘行为与静态选中表面，并非共享 `Tabs` 的调用方。修改共享 Tabs 不代表覆盖会议 Tab；可以纳入后续同语言适配，需单独列文件与测试，不靠全局 CSS 误伤。

## 4. 对上一版暂缓结论的重审

以下不是整类动效的否决；用户已明确希望积极采用。保留真正冲突的边界，其余转为找合适形态与实际落点。

| 候选 | 已核实路径 | 新取舍 |
|---|---|---|
| Skeleton→内容 | 活动/Pipes 为互斥分支，连接 `connections-section.tsx:4573–4597,4601–4620` 同样切换加载与内容 | **采用局部内容承接**，C2/C3 是起点；连接可加入后续批次。不先制造双层 DOM 或全局 crossfade 框架 |
| 空状态入场 | 活动 `:2174–2193,2321–2339`、Pipes `:2606` 起、连接 `:4619` | **可适配**为完成用户动作后的一次轻淡入；不因每次过滤输入重复播放，不用庆祝效果表达“没有结果” |
| 错误/重试 | Pipes `:2584–2604`；连接 `:1079–1111` 的持久错误，`:1238` 的 Connect/Connecting/Retry | **采用按钮内部真实状态切换**，错误正文保留静态可读；不采用循环 pulse、shake 或定时器制造成功 |
| 列表进入 | 活动 `:2220–2308`；任务行可键盘导航；会议有拖放与分页 | **采用首屏整体承接**；短小、非关键内容集合可另做有限 stagger 对照。长列表、轮询更新、逐 token 不逐项排队，焦点与交互不等动画 |
| Activity evidence | `activity-ledger.tsx:1211–1251` 是 tooltip + 跳转，`:1287` 起是详情证据 | **保留当前真实语义**。Expand card 另落到已有 trace/引用展开；不为套效果新造证据折叠或伪造定位成功 |
| 会议 transcript | `note-view.tsx:2377–2391` 使用 surface；`transcript-panel.tsx:994–1013` 的宽泛 transition 仅在非 surface 且非拖拽时生效 | **可参与后续 Tab 内容对照**，但不把主路径误当抽屉。旧 drawer 的 transition-all 单独收窄评估，不借此动画拖拽几何 |
| 录制设置表格 | `settings/recording-settings.tsx:850–913` 以 showInitialSkeleton 切换骨架、空行、数据行 | **留作设置批次的适配候选**，不逐行播放或动画业务进度；扩大之前读完刷新与交互路径 |
| 会议/时间轴现有动效 | `meeting-summary-transition.tsx:45–59` 已有 150ms，timeline 有 motion 元素 | **允许替换或精修，不重复叠加**。以相同 fixture 对照后保留较好方案，不把“已经有”当作拒绝理由 |


## 5. 验证而非新增：023 现有补丁先过关

### V1 文件查看器

`components/file-viewer.tsx:287–307` 已按 `content` 是否存在添加 150ms 淡入；`!content` 才渲染骨架，内容含 error/image/binary/text 分支。`content` 在路径加载时清空（`:175–189`），因此要在真实 DOM 中确认每次加载的 class 切换、快速切文件与错误路径。

消费入口：`components/file-preview-sidebar.tsx:13`、`app/viewer/page.tsx:15`。已有测试：`components/__tests__/file-viewer-html-render.test.tsx`、`file-viewer-preview-flow.test.tsx`。应检查骨架→内容中间帧无双层/空白闪烁、iframe 初始布局与滚动不改变、reduce 下终态直接可读。不能再列“文件查看器未做淡入”。

### V2 命令面板

`components/ui/command.tsx:37–48` 已恢复共享 Dialog；`components/command-palette.tsx:282–324` 是实际消费路径。测试 `components/__tests__/command-palette.test.tsx`、`dialog-motion.test.tsx`。先检查连续打开/关闭、输入 caret、方向键/Enter、Esc、列表滚动和焦点归还，不新增第二层内容动画。

浏览器 mock 能证明 Chromium 的交互和中间帧，不能替代 WebKit 焦点证据。历史禁用动画的提交原因仍未查明；若真实焦点/滚动回归，应定位 023 的 command 改动，不以更多动画修补。

### V3 已交付详情面板

Pipes/连接详情与活动 aside 已有入场。只复核正常/窄窗、快速开关、关闭后退出可访问树、焦点归还与选择不重置，不重新设计其几何。

## 6. DesignBookmark → 项目采用清单

本次用户补充后，重新读取页面全部卡片名称与外链标题，不按少量截图推断整站。这里的“采用”表示已找到合理方向，不表示站点 demo 的代码、许可、性能或 reduced-motion 已验收。每项均使用项目现有组件与依赖落地；若要引用示例代码，先查许可与安全性，不默认禁用参考源码，也不直接执行安装或生成提示。

### 6.1 已核实落点：优先推进

| 编号/参考 | 项目证据与采用形态 | 真实触发/失败取消 | reduce 与重播 | 成本与测试 |
|---|---|---|---|---|
| A1 Copy button + Loading to success | **首批采用**。`meeting-notes/past-meetings.tsx:326–345,435–449` 的 Copy→Loader2→Check 目前直接换图标；保持按钮尺寸，改成 150ms 图标淡入淡出。连接设置 `connections-section.tsx:1917,1955,2001` 与 `settings/agent-card.tsx:206,347,377` 的 Copy/Check 是后续复用候选 | 只在 await clipboard 成功后显示 copied；失败仍立即恢复 idle 并保留现有错误反馈。2s 复位是已有状态，不额外延长 | reduce 即时图标终态；组件首次挂载不假播 copied，重复点击按真实结果切换 | 首批低：`past-meetings.tsx`、`past-meetings.test.tsx`。复制失败/防重复/复位与行点击不被触发必须覆盖；其余调用方逐个扩展，不先造全局 AnimatedButton |
| A2 Loading to success + Command button | **首批采用**。`connections-section.tsx:1183–1195,1232–1251` 为 Connect→Connecting→Connected 或 Retry；`:1339,1417,1483` 是同类按钮候选。采用图标/标签的局部承接，不把整个卡片 morph | 状态仍由真实连接结果驱动，保留 partial failure/错误面板。连接成功会切到 Disconnect，文案与处理器必须在新状态同帧更新；不把旧 Connect 可点击地留在退场层 | reduce 直接显示当前正确按钮；仅真实状态变化触发，不因轮询或挂载重放成功 | 中：`connections-section.tsx` 与新增最窄组件行为测试。`connection-descriptions.test.tsx` 只覆盖 ListRow/OAuthPanel，不能充当此工具连接生命周期测试；用合成连接结果，不真实安装/授权 |
| A3 Step progress + Agent steps / Task list | **首批采用**。`settings/acp-setup-progress.tsx:77–86,102–106,123–160` 有真实 phase、步骤和连接线但步骤状态瞬切；适配短颜色/opacity/transform 过渡。调用方 `acp-install-gate.tsx:135`、`acp-preset-defaults.tsx:357,368` 不改接口 | phase 跨越时直接到最新事实，不排队播放漏过的步骤；禁止伪百分比、固定时间 ready；失败/取消仍立即由现有外层处理 | reduce 显示 current/complete/upcoming 的静态状态；初始已有进度不从零假跑 | 低到中：`acp-setup-progress.tsx`、`acp-setup-progress.test.tsx`，保留两步/三步 track 与真实阶段合同 |
| A4 Tab pill + Segmented control + Smooth tab | **进入采用设计，而非默认延后**。共享 `ui/tabs.tsx:25–38` 与四个生产调用方见 D1；先在 agent-card 的 MCP/Skill/Connect 区做局部指示器对照，再推广适配 | 点击/方向键改变选中值即更新 panel 与 ARIA；只有视觉指示器移动，不延迟选择、不动 panel 宿主几何 | reduce 指示器即时到位；初次挂载不从错误 Tab 飞入，动态 tab/文案重排可正确定位 | 中：共享 Tabs、实际调用方与 `ui/shared-controls.test.tsx`；先决定一版最小形态，不把已有 Radix 换成自制键盘系统 |
| A5 Expand card + Stack panel | **适配已有展开**。C1 `turn-status.tsx:213–228` 与 `chat/source-citation-footer.tsx` 既有引用展开是落点；详情入场见 V3。采用 chevron 连续性与局部内容 reveal，不在 evidence 上新造展开 | 用户真实展开；收起立即隐藏/归还焦点，不等 exit；定位强调只来自真实定位结果 | reduce 完整展开终态；不逐条回放历史步骤 | 低到中：优先 C1，引用部分先对照已交付动画，较好的保留而非叠加；测试 `turn-status.test.tsx`、`source-citation-footer.test.tsx` |

**确认已有采用基础，不重复造缺口：** `composer-controls-row.tsx:219–263` 已有固定槽内 Loader2/Square/ArrowUp 的 opacity 150ms 切换和 reduce 规则。A1/A2 借这类现有实现方式，不把发送按钮重新列为“尚未 crossfade”。

### 6.2 已有实现也可以精修：按表面做对照，不全盘重写

| 网站参考 | 项目落点/证据 | 采用方向与边界 |
|---|---|---|
| File drop | `chat/standalone/drop-overlay.tsx:18–34` 已有 150ms fade；调用于 chat-composer 与 split-chat-composer | 保留/增强投放目标反馈，拖离与取消立即撤销命中；不把失败的附件解析演成完成；reduce、键盘替代与已存在原生拖放路径需一起验收 |
| Mention picker / Tag input | `chat/standalone/mention-dropdown.tsx` 已有 AnimatePresence，`composer-input-box.tsx:98` 消费 | 优化菜单与已选项承接，保留方向键、输入和定位；不让每次按键重播菜单；不新增“建议内容”业务 |
| Command palette / Command button / Dynamic menu / Morph tooltip / Morph popover / Spring dropdown | 共享 command、Popover、Tooltip、Dropdown 已有动效 | 保留焦点与锚点，按相同 fixture 选择更清晰的一层 150ms 动效；Dialog 仍 opacity-only，取连续性而非弹簧/胶状变形。禁止双层套动画 |
| Prompt box / Streaming reply / Thinking text / Agent steps / Task list | composer 已有图标承接，TurnStatus 已有真实阶段与 trace；C0 是明确 reduce 缺口 | 采用容器/状态/工具完成的承接，不重播既有文本、不逐 token 延迟、不用预测阶段。外部示例的精确落点在实现前逐路径确认 |
| Undo button | `chat/archive-undo-toast.tsx` 已有撤销入口，消费者 chat-sidebar/chat-history-view | 用真实可撤销结果驱动按钮反馈；不能用装饰倒计时改变有效期或制造恢复成功。此处只确认入口，动画/业务细节需另读后定 |
| Toggle switch / Checkbox list / Range slider / Number stepper | 共享 switch/slider 与真实选择控件 | Switch 已有 thumb 150ms，先保留；复选与数值若适合可局部过渡。滑块拖动始终 1:1，值与 ARIA 即时，不能把硬件控制值做弹性延迟 |
| Notification stack / Bell button | 已有 notification-panel/notification-bell，不重新造通知系统 | 优化真实新通知出现与已读反馈；不把铃铛常驻摇动，不因初次载入历史通知全部播放；本轮未完成模块动态审计 |
| Scrubber / Read along / Marker text | Rewind 时间轴、已有来源定位、transcript cited shadow | 优先复用真实播放位置/引用定位来承接或一次强调；不改变媒体 seek、不让自动跟读抢夺手动滚动。原作者外链只读了标题，未验上游行为，需单项核对 |
| Sidebar collapse / Toolbar / Bottom bar | sidebar-nav-list 的静态竖条与既有 hover 动效；app-sidebar 宿主有宽度约束 | 可用局部选中指示与图标承接，侧栏折叠不照搬几何动画；结构性新导航不是本任务。独立侧栏指示器样式放入设计对照，不与原生窗口一起移动 |
| Storage meter / Letter limit / Step progress | 仅在项目有真实用量/限制/阶段时适配 | 如后续采用，需先找到权威数据源与现有 UI；不用伪比例/计数器。当前未确认具体用量控件落点，不把候选写成现成缺口，也不为示例新造统计面板 |
| Fan cards / Expand card / Profile card / Stat card | 已有详情/摘要/列表可以借层级承接 | 取有因果的 reveal，不复制商业资料卡、扇形长期遮挡或无业务意义的数字滚动。先在现有卡片做对照，不给所有卡片统一 hover 放大 |

### 6.3 目前没有合理落点或需改形的效果，不作为总量指标

已读到的其他卡片包括 Cookie bite、Invite people、Plan switch、Pull cord、Focus mode、Morph island、Goo menu、Jelly slider、Hold to publish、Swipe deck、Springy input、Rubber dock、Parallax ticket、Glass lens、Pull to refresh、Word roll、Weight wave、Goo morph、Scramble text、Roll links、Ghost suggestion、Goo thinking、Magnetic button、Like burst、Pagination dots、OTP code、Star rating、Password strength，以及外链 Detent dial、Siri orb、Hold button、Exposure slider、Boarding pass、Unlock Face ID、Slide to confirm、Wheel picker、Voice input、Cart button、Page flip、Signature pad、Card field、Typewriter、Glass player、Music toggle。

- **没有当前业务落点**：邀请/套餐/支付/OTP/签名/购物/登机牌等不为套用动效复原本地版已删产品线或新增功能。Focus mode、Ghost suggestion、Voice input 若需新业务交互也不在 motion 范围硬造。
- **现有输入的手法可以改形**：Detent/Exposure/Wheel 仅在真实已有参数选择适配；不因参考存在就增加新旋钮/控件。Hold/Slide 不能替代停止、取消、权限确认或发布的人类动作边界。
- **视觉强度需降级而非机械照搬**：弹簧、胶状、磁吸、视差、玻璃、爆裂可取明确状态提示，但当前合同不允许 hover 缩放、布局乱动、常驻装饰或抢阅读注意力。改形后若仅剩重复现有反馈，就保留现状；需要突破合同的版本另作显式设计决定，不自行改 DESIGN.md。
- **阅读内容不做玩具效果**：Word roll/Weight wave/Scramble/Typewriter 等不能变形用户原文、逐 token 排队或损害可选择性；仅短状态标签可另作对照。长列表/媒体时间轴不能照搬 Swipe deck/Page flip。

这些名称是本次页面目录读取结果，不是逐组件行为验收。后续每个采用项都要补触发、成功/失败/取消、reduce、初次挂载与刷新是否重播的证据；不能以“网站演示好看”跳过产品内验证。

## 7. 后续验证矩阵与精确入口

本节是获准实施后的检查清单，**本轮均未执行**。

### 推荐采用批次（替代上一版仅三处缺口的范围）

| 批次 | 采用内容 | 涉及文件/fixture | 独立通过条件 |
|---|---|---|---|
| 前置保障 | C0 ScanGlyph 静态终态，可顺带 C1 chevron | `turn-status.tsx`、`turn-status.test.tsx`；reduce/普通/偏好切换 | 扫描 reduce 时停止，阶段/耗时/结束语义不变；chevron 即时正确、普通模式平顺 |
| 第一批：按钮与步骤 | A1 会议复制 + A2 连接状态 + A3 ACP 步骤，三项各自可评审 | `past-meetings.tsx` + `past-meetings.test.tsx`；`connections-section.tsx` + 新增工具连接生命周期测试；`acp-setup-progress.tsx` + 同名测试 | 150ms 固定槽状态承接；只表达真实结果；失败/取消即时；reduce 静态；挂载不假播成功 |
| 第二批：选中与展开 | A4 共享 Tabs 局部形态 + A5 现有展开；侧栏选中另作局部对照 | `ui/tabs.tsx`、四个生产调用方、`ui/shared-controls.test.tsx`；trace/引用已有测试 | 保留 Radix/ARIA/方向键、动态 Tab 与文案长度；不动画宿主几何或延迟隐藏 |
| 第三批：内容与反馈 | C2/C3 首次内容、File drop/Mention picker、通知/引用定位等 §6.2 候选按单表面推进 | 活动、Pipes、composer、通知等既有文件与 fixture；每项先补实际渲染路径 | 不重播旧内容/轮询、不逐 token 排队；交互即时；已有动画只保留一层 |

以上是采用规划，不是把第一批缩成前置修错，也不是一次性授权全部实施。每批落到相应有界 SDD、测试和视觉证据；**A1/A2/A3 是推荐最先看见成效的采用批次**。023 现有 V1/V2/V3 的 mock 验收并行保留。测试命令中现有文件作为回归，新增连接生命周期测试要在对应切片明确后加入，不能把下面命令描述成覆盖尚未写出的行为。

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  components/chat/standalone/turn-status.test.tsx \
  components/meeting-notes/past-meetings.test.tsx \
  components/settings/acp-setup-progress.test.tsx \
  components/ui/shared-controls.test.tsx \
  components/activity-ledger.test.tsx \
  components/__tests__/motion-feedback-contract.test.ts \
  components/__tests__/reduced-motion.test.ts \
  components/__tests__/dialog-motion.test.tsx \
  components/__tests__/command-palette.test.tsx \
  components/__tests__/file-viewer-html-render.test.tsx \
  components/__tests__/file-viewer-preview-flow.test.tsx \
  components/settings/__tests__/pipe-detail-viewport.test.tsx \
  components/settings/__tests__/connection-detail-viewport.test.tsx
bun run typecheck
git diff --check
```

测试必须报告匹配文件/用例数与退出状态。源码类名断言仅作合同保护；timer、首次加载和刷新行为必须有组件/浏览器级证明，不能用静态测试替代。

### 浏览器 mock

本轮读到的 README 已支持 `SCREENPIPE_WEB_PORT`（`README.md:93–101`；`scripts/dev-web.ts:10–25`）。旧交接称 dev:web 写死 1420，已不适用于当前审计 SHA，不应继续绕过正式入口。

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_WEB_SCENARIO=ready bun run dev:web
```

1427 只是示例选择，实际使用未被占用的端口；占用时换自己的端口，不停止其他会话服务，不在同目录启动第二个 Next 实例。当前脚本自行准备 i18n，无需额外运行旧交接的准备命令。

- 任务入口：`/home?section=pipes&tab=my-pipes`；活动/连接从现有 Home 导航进入，具体地址以实际 UI 为准。
- 只用合成数据，不执行真实 Provider、OAuth、连接/断开、任务运行或真实采集。
- `ready`、`empty`、`backend-error` 与现有合成 Provider 失败场景按需要分别复核，保留同一场景的改前后证据。现有 ready 数据若太快，使用浏览器协议限速/定向延迟 mock 数据响应观察中间帧，不改生产时序或加入人为等待。
- 4 视口：1440×900、1024×768、900×720、640×720；每项 × 亮/暗 × no-preference/reduce，共 16 个组合。每项记录终态、关键动作、焦点、溢出与实际动画，不只截稳定帧。
- C0 另需在执行中动态切换 reduce，并观察至少数个原扫描周期；C1 展开/收起立即更新语义；C2 首次/缓存/后台刷新分开观察。
- C3 评估须跨过至少两个 10s poll，检查实际 DOM 是否重挂载和动画是否重播；不得仅根据 rerender 推断。
- V1/V2/V3 对同一 fixture 留改前后短录屏、检查中间帧；只有 Chromium 的检查不能填成 WebKit passed。

### 采用方向已确定，后续实施的默认建议

不再把“是否积极采用”或“Tabs 是否值得进入设计”交回用户重复确认；本次补充已明确方向。后续按以下建议形成可评审切片：

1. 023 现有补丁先做浏览器 mock 验收，再决定合并；用户未要求时不合并。
2. 第一批采用 A1/A2/A3，配套 C0 reduced-motion 保障；分别列调用方、行为测试和视觉对照，而不是仅修 C0 就宣布采用完成。
3. Tabs 先沿用当前选中背景的形状/颜色做移动指示，在 agent-card 先看效果，再适配共享 Tabs 调用方；侧栏另做局部选中指示对照，不碰宿主几何。若用户希望另一种指示器形态，可在对照时调整，不提前自改全站视觉合同。

本轮更新采用规划，不视为已经批准产品代码变更、提交、推送或合并。

## 8. 本轮证据与未验证

- 已做：前次核对两个分支 SHA 与 motion worktree 初始 clean 状态、读取源码与测试入口。本次按用户“能用就用上”重审，重新读取公共参考页全部卡片名称及外链标题，核对会议复制、工具连接、ACP 步骤、Tabs 与已有发送按钮/拖放动效。前次看过局部截图；本次没有逐项操作所有 demo，也未读取外链原作者正文或检验其许可证/性能。
- 本轮仅更新同一评估文档，不改变产品；已将旧的暂缓结论改为分层采用规划，没有把建议写成 023 已完成事实。既有 acceptance 中的 114 项通过只是前次记录，不是本次复跑结果。
- 未跑：Vitest、typecheck、产品浏览器 mock、真实 App、WebKit、录屏、性能 trace、耗电测试、全量页面/组件审计。不能声称实际观感、帧率或耗电改善。
- `memmy-memory` CLI 在当前 shell 不存在；已读技能说明，但未读取或写入该服务的历史记忆。Trace 工具未在本会话工具列表中找到，不声称已登记任务。
- 两次只读子代理启动未成功；本报告依据当前会话实际读到的源码与工具返回，不把未返回的子代理结果当作证据。部分 shell 搜索受工具超时影响，已用直接读取继续；未据缺失搜索输出宣告“全仓没有”。
- 不覆盖的风险：命令面板历史禁用原因、WebKit 输入焦点/滚动、所有 JS 动效的 reduced-motion 行为、原生 F9 焦点仍未验证。ScanGlyph 是已读路径中确认的一处，不代表已经完成 JS 动画全量审计。
