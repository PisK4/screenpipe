<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G07 批次三十三：聊天发送传输与 Pipe 触发器选择器职责复核

基线：当前计划分支 HEAD `2043e3efe4ac23d15ccc3ce1a4f1e15fb884593e`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C011/C032 的 queue `current.blob` 均等于工作树与 `Master-2`（C011 `f78f794412febf271a42ea3ba00045c2d987db45`，C032 `2cdb615dbb441f76827f700476a75d327b81d0d5`），`drift` 均为 `unchanged`。结论为 **C011 / C032 reviewed + keep**。本次是静态结构复核，未运行 Vitest、React、TypeScript、Playwright/e2e、Tauri 或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-send-transport.ts` 1103 行；`apps/screenpipe-app-tauri/components/settings/pipe-trigger-picker.tsx` 1078 行。
- 核对兄弟模块边界：`use-pi-message-queue-transport.ts` 117 行、`use-pi-live-send.ts` 147 行、`use-pi-steering-transport.ts` 612 行、`pi-message-preparation.ts` 117 行；`PiSendTransportOptions` 位于 `pi-types.ts:174-260`。
- 核对测试：C011 直接相关的 5 个测试文件、24 个声明/36 个执行项（详见下节归属说明）；C032 的 `components/settings/__tests__/pipe-trigger-picker.test.tsx` 7 个 `it`。按声明与 `it.each` 展开项静态计数，未运行。
- 核对消费者：C011 用 `rg` 搜索 10 个导出符号（排除自身与 `node_modules`），生产导入仅 `components/standalone-chat.tsx`；C032 精确搜索 `from "@/components/settings/pipe-trigger-picker"` 与相对导入。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Vitest、React、e2e、Tauri、Pi/ACP 进程、HTTP 或本地连接。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C011 `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-send-transport.ts` — reviewed + keep

**Interface 与调用方**

- 10 个导出：8 个函数 `hasAuthoritativeActivePiTurn`（`:44`）、`shouldInterruptActivePiTurn`（`:57`）、`awaitPendingPiAgentSwitch`（`:66`）、`isRecoverablePiPromptDispatchError`（`:78`）、`dispatchPiPromptWithRecovery`（`:93`）、`awaitPiStartInFlight`（`:114`）、`prepareCodingWorkspaceForSend`（`:124`）、`checkLivePiSession`（`:176`）；类型 `PendingSend`（`:212`）；hook `usePiSendTransport`（`:220`）。
- 外部生产 Interface 实际只有 `usePiSendTransport`：`standalone-chat.tsx:106` 导入、`:1316` 调用，并在 `:1917-1971`、`:2009`、`:2166`、`:2282-2283`、`:2417`、`:2503`、`:2525`、`:2602`、`:2701-2707` 消费它返回的全部 7 个成员（`flushPendingSteerBatch`、`handleStop`、`openConnectionSetup`、`pendingSend`、`sendMessage`、`steerMessage`、`steerQueuedPrompt`）。其余 8 个函数没有生产 caller，是测试直接跨过的 inner seam；`PendingSend` 类型也没有外部导入。不能把“10 个导出”写成“接口过大”。
- 测试归属（静态计数，未运行）：
  - `use-pi-send-transport-worktree.test.ts`：5 个 `it`，全部覆盖 `prepareCodingWorkspaceForSend`。
  - `__tests__/pi-agent-switch.test.tsx`：全文 24 个声明/33 个执行项（22 个 `it` + 2 组 `it.each`，分别 5 和 6 个 case）；其中只有 “prompt dispatch recovery”（`:236`，2 组 each + 2 个 `it` = 4 声明/13 执行项）与 “send-time agent switch guard”（`:291`，5 个 `it` = 5 声明/5 执行项）导入本文件的 5 个 helper，即 **9 声明/18 执行项与本文件直接相关**；“agent switch serialization”（3 项）测 `use-pi-session-lifecycle`，“fail-closed agent selection”（12 项）测 `@/lib/active-agent`，不能整份算给 C011。
  - `__tests__/pi-active-turn.test.ts`：3 个 `it` + 1 组 `it.each`（2 case）= 4 声明/5 执行项。
  - `__tests__/pi-provider-selection.test.tsx`：1 组 `it.each`（3 case）+ 1 个 `it` = 2 声明/4 执行项，直接 `renderHook` 本 hook 的 `sendMessage`。
  - `__tests__/send-immediate-feedback.test.ts`：全文 7 个 `it`，其中 4 个读本文件源码（`:65/:79/:94/:106`），另 3 个是 `chat-main-pane.tsx` 的 `showsSummaryCards` 门控移植，不计入本文件。
  - 合计与本文件直接相关：**24 声明/36 执行项**（5 + 9 + 4 + 2 + 4 声明；5 + 18 + 5 + 4 + 4 执行项）。
- e2e：`e2e/specs/chat-stuck-queue-guard.spec.ts:15-16` 与 `chat-prefill-duplicate.spec.ts:119-120` 只在注释里引用本文件路径与行为，不 import；计为 behavior clue，不计测试数。

**职责与关键不变量**

- 单一 job：Pi 聊天的一次发送传输——把用户提交从 UI 乐观反馈推进到持久化用户 turn 与 `piPrompt`。它编排 agent switch 等待、Pi 启动/就绪检查、活跃 turn 中断、用户 turn + assistant placeholder 落盘、prompt dispatch 恢复与错误呈现。它不拥有队列内容管理（`use-pi-message-queue-transport`）、停止按钮 UI（`use-pi-live-send`）或 steer 批处理内部（`use-pi-steering-transport`）；这三个已经拆成兄弟 hook，本文件是它们的组合点与发送生命周期 owner。
- 即时反馈合同：`sendPiMessage` 在首次 `await` 前同步 `setIsLoading(true)`、镜像 `useChatStore` 的 `setStreaming(attemptSessionId, { isLoading: true })`、设置 `pendingSend` 并清空输入；preflight 的每个 `return`/`throw` 必须先 `finishAttempt()`，否则 Home 卡片被隐藏且 loader 永挂。`send-immediate-feedback.test.ts` 用源码文本锚点固定这条合同。
- 发送归属合同：`attemptSessionId` 在发送开始时捕获；首个异步暂停后不再重读 `piSessionIdRef`（用户可能已新建聊天）。`isAttemptForeground()` 门控 React UI 写入（`setMessages`/`setPiInfo`/`setPiStarting`/`setPrefill*`/`setPastedImages`），但 `useChatStore` 与 `saveConversation` 始终写 attempt 会话，保证后台切换聊天时回复不丢。
- 预检顺序合同：先 `awaitPendingPiAgentSwitch`（ACP 认证取消/外链登录错误不重复 toast），再 `awaitPiStartInFlight`（ACP 进程 running ≠ initialize/auth 握手完成），最后 `checkLivePiSession`；自动启动后还要在变更聊天状态前二次检查。
- 存活判定合同：`checkLivePiSession` 只在查询成功且 `running === false` 时返回确定未运行；查询失败/抛错返回 `indeterminate: true`，调用方不得硬中止，交由后端命令给出真实错误。
- 启动合同：自动启动只用 attemptAgent 的 provider config，绝不回退到别的连接；`openai-chatgpt` 先做 5s 超时的 OAuth token 检查；本次发送启动的进程 `startedFreshPiSession = true`，不执行活跃 turn 中断（避免杀掉尚未收到 prompt 的新进程）。
- 中断合同：`hasAuthoritativeActivePiTurn` 只认 `isStreaming || assistantMessageId !== null`，故意忽略 `isLoading`（乐观加载不等于后端 turn）；`interruptActivePiTurn` 先 `piAbort` 与 1.5s 超时竞速，失败或超时才 `restartCurrentPiSession`，最后清空 streaming refs。
- 持久化顺序合同：先把 user + assistant placeholder 追加到 React 状态与 `useChatStore`（含 `lastUserMessageAt`、`draft:false`、streaming 字段），再 `saveConversation(..., idOverride: turnSessionId, refreshHistory:false)`；只有 durable 行落盘后才 `piPrompt`，避免立即退出丢消息，也避免 WebKit 文件系统工作被长 provider 请求饿死。
- Dispatch 恢复合同：`dispatchPiPromptWithRecovery` 只对 pre-acceptance 进程错误（启动超时、未初始化、进程死亡、命令队列关闭、stdin 写失败、准备 prompt 时重启）重试一次；provider/model/rate-limit 错误不重试，避免重复计费或掩盖上游失败。恢复时先 `piStop` 再 `piStart` 同一会话，然后重投一次。
- 错误呈现合同：已知 provider 错误走 `buildProviderErrorPresentation`；`already processing`、Broken pipe/not running/has died、not found 各有固定文案；未知失败固定 `PROVIDER_UNKNOWN_MESSAGE`，绝不回显 raw error。`retryPrompt` 只在可重试时挂到 assistant 消息上。
- Stop 与队列合同：`handleStop` 在非 pipe execution 下于 `finally` 清 `forceQueueModeRef` 与 `sendDispatchInFlightRef`，防止 Stop 后每条消息都卡在队列分支。`sendMessage` 仅在 `forceQueueMode || sendDispatchInFlight || piMessageId || isLoading || isStreaming` 时入队，否则置 `sendDispatchInFlight` 后走 `sendPiMessage`，并在 `finally` 复位。
- 附件/提及/prefill 合同：`resolveComposerMentions` 只改 wire payload，bubble 保留用户原句；附件折叠后 `displayContent` 保持干净 prompt；附件 chips 在发送抛错时恢复；大上下文 externalize 失败给出 toast 且不发送；prefill frame/context 只在前台清除。
- 测试锚点合同：`pi-active-turn.test.ts:32-41` 与 `send-immediate-feedback.test.ts:71-137` 读取源码文本，锚点是 `async function sendPiMessage`、`async function interruptActivePiTurn`、`setIsLoading(true)`、`setMessages((prev) => [...prev, newUserMessage`、`shouldInterruptActivePiTurn({` 等字面量。搬移、改名或拆出这些函数会让测试红，而红的原因不是行为变化。

**Depth / deletion test**

- 删除该文件会让 `standalone-chat.tsx` 独自重建整条发送生命周期：乐观确认、agent switch 等待、启动/就绪、活跃 turn 中断、durable 先写后发、dispatch 恢复、错误分类与队列分支。外部 Interface 很小（一个 hook、7 个返回值、一个 `PendingSend` 类型），内部行为很厚，是真实的 deep Module。
- 文件内部确实有“纯判定 helper / 预检 / 启停 / dispatch / 错误呈现”几段，但它们共享 `attemptSessionId`、`finishAttempt`、`isAttemptForeground`、约 60 个 refs/setters 与同一条线性控制流。按阶段拆文件会把这些状态跨文件传递，制造浅包装，并把源码锚点测试拆散；按“不按行数拆”的原则保持原位。
- 8 个 helper 导出是测试面而非产品 seam；没有第二个生产 Adapter，也没有可替换的传输后端。删除任一 helper 都会让 `pi-agent-switch`/`pi-active-turn`/worktree 测试失去直接的测试入口。

**Behavior clues（不在本项修复）**

- C011-B1：与本文件直接相关 24 声明/36 执行项；`pi-agent-switch.test.tsx` 全文 24/33 中只有 9/18 指向本文件，其余测 lifecycle 与 active-agent。
- C011-B2：`send-immediate-feedback.test.ts` 与 `pi-active-turn.test.ts` 读源码文本；锚点函数搬移/改名会先红测试，这是保持函数位置的现实约束。
- C011-B3：外部生产 Interface 只有 `usePiSendTransport`；`PendingSend` 类型无外部导入，8 个 helper 是测试 inner seam。
- C011-B4：`setIsLoading(true)`、store `isLoading:true`、`pendingSend`、清空输入都在首个 `await` 之前；每个 preflight 退出必须 `finishAttempt()`。
- C011-B5：`attemptSessionId` 捕获后不再重读 `piSessionIdRef`；前台 UI 由 `isAttemptForeground` 门控，store/durable save 不受门控。
- C011-B6：pending bubble 只在原会话可见；恢复 effect 只在会话仍在前台且 composer 为空时回填文本。
- C011-B7：预检顺序是 agent switch → start-in-flight → live check；ACP 进程 liveness 不等于握手就绪。
- C011-B8：`checkLivePiSession` 的 `indeterminate` 是“查询失败不判死”，只有确定未运行才中止。
- C011-B9：自动启动只用 attemptAgent 的配置；ChatGPT OAuth 预检 5s；`startedFreshPiSession` 抑制中断。
- C011-B10：活跃 turn 只由 `isStreaming || assistantMessageId` 判定；中断 1.5s 超时后重启同一会话。
- C011-B11：user turn 与 assistant placeholder 先 durable save 再 `piPrompt`；dispatch 恢复只对 pre-acceptance 错误重试一次。
- C011-B12：未知错误固定兜底不回显 raw；Stop 清 `forceQueueMode`/`sendDispatchInFlight`；队列分支条件与 `sendMessageRef` 每 render 同步不变。24 声明/36 执行项全部静态计数，Vitest/React/e2e 未运行。

**风险与下一步**

- 未运行 Vitest/React/TypeScript/Playwright/e2e/Tauri/Pi/ACP/HTTP；24 声明/36 执行项为静态计数，acceptance 仍 not-run。
- 若未来出现第二个发送入口（例如非聊天 surface 直接复用 preflight），再以具体调用面重定 seam；本项不拆 helper、不搬源码锚点函数，也不改任何预检/恢复/错误语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称聊天发送、恢复或队列行为已验收。

## C032 `apps/screenpipe-app-tauri/components/settings/pipe-trigger-picker.tsx` — reviewed + keep

**Interface 与调用方**

- 3 个导出：`TriggerSource`（`:22`）、`Trigger`（`:29`）、`PipeTriggerPicker`（`:185`）。
- 生产消费者：`components/settings/pipes-section.tsx:55` 导入、`:2806` 使用；`components/settings/pipe-create-dialog.tsx:20` 导入 `PipeTriggerPicker` 与 `Trigger`、`:272` 使用；`lib/pipes/create-task.ts:7` 只导入 `Trigger` 类型。测试文件 `components/settings/__tests__/pipe-trigger-picker.test.tsx:8` 导入组件与 `Trigger`。
- 测试：7 个 `it` 声明（`pipe-trigger-picker.test.tsx:71/91/100/120/148/170/198`），覆盖语音短语校验与保存、系统音频开关、目录可见性、Gmail sent mailbox、Google Calendar 账号、GitHub PR repository、Linear 状态变更与分页。全部走 `applyOptimistic`（已保存模式）；草稿模式 `onTriggerChange` 无直接测试。静态计数未运行。

**职责与关键不变量**

- 单一 job：Pipe 触发器选择 UI——渲染已选 trigger chips、打开分组目录弹窗、按 app 拉取连接资源并构造 `TriggerSource`。它不拥有 Pipe 表单、连接 OAuth 流程或调度计算；`PipeScheduleBuilder` 是独立子组件。
- 持久化合同：`persistTrigger` 跨 `events`/`custom`/`sources` 判空，空则 `undefined`；草稿模式只调 `onTriggerChange(cleaned)` 并 return，不写服务端；已保存模式先 `applyOptimistic(cleaned)`，再 `POST /pipes/${pipeName}/config`、body `{ trigger: cleaned ?? null }`，`then`/`catch` 都调用 `fetchPipes()`。
- 数据形状合同：`TriggerSource` 是 `{ app, kind?, instance?, path?, filter? }`；事件字符串包括 `meeting_started`、`meeting_ended`、`pipe_completed:<name>`；语音源是 `{ app:"audio", kind:"phrase", filter:{ phrases, device } }`。
- 语音校验合同：1–32 条短语，每条 ≤256 字符且必须含至少一个 Unicode 字母或数字；textarea `maxLength=32768`；`device` 默认 `input`，可选 `all`。测试固定 `!!!`、257 字符、33 行均禁用 Add。
- Mailbox 合同：`preferredMailbox` 对 `sent_message` 优先选择名称含 `sent` 的文件夹，否则 `inbox` 精确匹配，再否则首项；找不到 sent 文件夹时提示用户手动选择；测试固定 Gmail `[Gmail]/Sent Mail`。
- 账号合同：`accountsFor` 只在同一连接有 ≥2 个 instance 时返回账号列表；instance 值去掉 `app:` 前缀（按 `:` 分段后 `slice(1).join(":")`）；picker 用 `key={inst}` 在切换账号时重挂载。
- 连接合同：Obsidian 本地目录内联选择后 `PUT /connections/obsidian`、body `credentials.vault_path`，再 `notifyConnectionsUpdated()` 与 `refreshConnections()`；其他 OAuth app 先 `onClose()`，再派发 `open-settings` 事件（`section:"connections"`、`connectionId`、`scopeVariant`，当前只有 slack=`read_write`）。
- 资源拉取合同：Slack `/connections/slack/conversations?limit=200`，过滤空名、按名称排序；Notion `POST /connections/<id>/proxy/v1/search`（database filter、`page_size:100`），默认“任意 page”；GitHub `/connections/github/proxy/user/repos?per_page=100&sort=updated&direction=desc`，过滤 `id`+`full_name`；Linear GraphQL 最多 5 页 ×100，GraphQL `errors` 或非法 `data.teams.nodes` 直接抛错。
- 目录合同：`OPTIONS` 18 条、`GROUP_ORDER` 12 组顺序固定；标签用 `msg()` + `localizeDefinitions(OPTIONS, uiMessages)`；搜索匹配已本地化的 `label`/`group`/`sub`；过滤为空时保留 `OPTIONS[0]` 作为 active。
- Chip 标签合同：`eventLabel` 对 `pipe_completed:` 用 `slice(15)` 取名；`sourceLabel` 按 app/kind/filter 组合文案；`voice_phrase` 的 device=`all` 与 `input` 文案不同。

**Depth / deletion test**

- 删除该文件会让 `pipes-section.tsx:2806` 与 `pipe-create-dialog.tsx:272` 各自重建 18 条目录、9 个 app picker、每个 picker 的 `/connections/*` 取数与两条持久化路径（草稿回调 vs 乐观 + POST）。这是真实的 seam，不是按行数保留。
- 内部是“目录 + 弹窗骨架 + 每个 app 的 picker”三段，但所有 picker 只由本文件的 `SourceDetail` 挂载，共享 `Trigger`/`TriggerSource`、样式常量、`PrimaryAdd` 与 `accountsFor`；按 app 拆成 8 个文件只会制造单一消费者的浅 Module，并新增一个共享部件模块，Locality 收益小于跨文件成本。
- `OPTIONS`、`eventLabel`、`sourceLabel`、`detailTitle` 只被本文件使用；拆出去是把一个 import 换成另一个，不增加 Depth。

**Behavior clues（不在本项修复）**

- C032-B1：7 个测试全部走 `applyOptimistic`（已保存模式）；`onTriggerChange` 草稿分支由 `pipe-create-dialog` 生产使用，但无直接测试，不能写成“两条路径都有测试”。
- C032-B2：`persistTrigger` 的 `then(fetchPipes).catch(() => fetchPipes())` 会静默吞掉保存失败；`applyOptimistic` 已先改 UI，失败时没有回滚或 toast。
- C032-B3：OAuth picker 的错误文案（如 `couldn't reach Slack.`、`no channels found`）是硬编码英文，不走 `ui()`；部分标签/加载文案也未本地化。
- C032-B4：`TriggerModal` 的 `useMemo` 依赖是 `[query, uiLanguage]`，但 body 用 `uiMessages` 调 `localizeDefinitions`，`uiLanguage` 本身未引用；记录为依赖遗漏 clue，不在本项修。
- C032-B5：`Trigger` 类型被 `lib/pipes/create-task.ts:7` 跨层只读导入；任何搬移必须保留该导出路径，否则 create-task 断裂。
- C032-B6：目录过滤匹配本地化后的 `label`/`group`/`sub`；新增语言或标签会改变搜索结果，属于产品/i18n 合同。
- C032-B7：语音校验边界是 1–32 条、每条 ≤256、必须含字母/数字；测试用 `!!!`、257 字符与 33 行固定禁用态。
- C032-B8：`preferredMailbox` 的 sent→inbox→首项顺序由 Gmail 测试固定；找不到 sent 文件夹时仍保留用户选择并提示。
- C032-B9：账号 instance 值去掉 `app:` 前缀，且只有 ≥2 instances 才渲染账号下拉；Google Calendar 测试固定 `work@example.com`。
- C032-B10：Linear 分页抓两页、第二次 `variables.after = "page-2"`，query 必须含 `teams(first: 100, after: $after)`；测试同时固定两次请求与 payload。
- C032-B11：`SourceDetail` 的本地 `conns` 会随 `availableConnections` prop 更新，但 `instance` 的 `useState` 初值只在首挂载时计算；连接稍后到达时不会自动选中第一个账号。
- C032-B12：7 个 `it` 全部静态计数，未运行 Vitest/React/Tauri dialog/HTTP；测试把 `PipeScheduleBuilder`、Dialog、IntegrationIcon 与 `localFetch` 都 mock 掉，覆盖的是选择与保存合同，不是真实连接流程。

**风险与下一步**

- 未运行 Vitest/React/TypeScript/Tauri dialog/本地 HTTP/真实连接；7 个 `it` 为静态计数，acceptance 仍 not-run。
- 若未来出现第二个触发编辑器（例如独立 onboarding surface 复用目录/picker），再以具体调用面重定 seam；本项不按 app 拆 picker、不抽 catalog/labels、不改持久化或连接语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称触发选择器或连接流程已验收。
