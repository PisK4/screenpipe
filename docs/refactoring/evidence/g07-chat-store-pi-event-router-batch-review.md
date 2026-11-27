<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G07 批次三十：聊天会话 store 与 Pi 事件路由器职责复核

基线：当前计划分支 HEAD `38d90b77603e278b32be1551ae375856523933c2`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C045/C046 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C045 / C046 reviewed + keep**。本次是静态结构复核，未运行 Vitest、React、Playwright、TypeScript、Tauri 或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/lib/stores/chat-store.ts` 1357 行；`apps/screenpipe-app-tauri/lib/stores/pi-event-router.ts` 1261 行。
- 核对测试：`apps/screenpipe-app-tauri/lib/__tests__/chat-store.test.ts` 1464 行、`apps/screenpipe-app-tauri/lib/__tests__/pi-event-router.test.ts` 1451 行。
- 测试按声明与展开项静态计数：chat-store 83 个 `it(` + 1 个 `it.each`（4 个 case）= 84 个声明、87 个执行项；router 53 个 `it(` + 1 个 `it.each`（4 个 case）= 54 个声明、57 个执行项。两者均无 `skip`/`todo`。未运行。
- 测试不是只 import 被测模块：chat-store 测试同时导入 `../chat-dedup` 与 `../chat/ephemeral-side-conversation`；router 测试同时导入 `../browser-state-cache`、`../events/types`、`../stores/acp-session-config`、`../stores/chat-store`、`@/lib/chat-storage`。它们是 store/事件总线/持久化联动的集成式测试，不能按“单函数单测”估计拆分成本。
- 逐个导出名核对非测试消费者（`rg -l <symbol>`，排除自身、`__tests__` 与 `*.test.*`）：C045 共 32 个导出，C046 共 6 个；结果写入各自小节。e2e spec 不计作生产 caller，单独标注。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Vitest、Playwright、事件总线或真实会话持久化。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C045 `apps/screenpipe-app-tauri/lib/stores/chat-store.ts` — reviewed + keep

**Interface 与调用方**

- 公共面 32 个导出：store hooks `useChatStore`（`:487`）与 `useChatActions`；类型 `ChatStore`（`:354`）、`SessionRecord`（`:75`）、`ChatSessionsState`/`ChatStoreState`（`:215`）、`SessionStatus`、`SessionDraft`、`SessionCodingWorkspace`、`SplitChatPosition`、`ChatSessionActivityPayload`、`StoredMessage`、`StoredContentBlock`、`StoredPastedImage`、`StoredAttachedDoc`、`StoredPendingDoc`；读模型与生命周期 helper `isEphemeralSideConversation`、`isEphemeralSideConversationId`、`isSessionForeground`、`selectDisplayedChatId`、`applyChatSessionActivity`、`getPersistedViewedAt`、`sessionRecordFromMeta`（`:972`）、`isReusableBlankChatSession`（`:1028`）、`ensureBlankChatSession`（`:1050`）、`getOrCreateEmptyChatId`（`:1075`）、`dedupeSessionRecords`（`:1206`）、`isEmptyChatShell`（`:1259`）、`selectOrderedSessions`（`:1266`）、`selectRecentSwitcherSessions`（`:1277`）、`selectVisibleOpenChatTabs`（`:1295`）、`fallbackOpenChatId`（`:1307`）、`nextOpenChatTabId`（`:1331`）、`useOrderedSessions`（`:1351`）。
- 生产消费者：`useChatStore` 被 32 个非测试文件导入（`app/(main)/home/page.tsx`、`components/standalone-chat.tsx`、`components/chat/chat-split-pane.tsx`、`components/chat-sidebar.tsx` 等）；`sessionRecordFromMeta` 7 个文件（含 `lib/chat-storage.ts`、`lib/stores/pi-event-router.ts`、`lib/events/pipe-run-recorder.ts`）；`isEphemeralSideConversation` 5 个组件；`useChatActions` 2 个；`fallbackOpenChatId` 2 个（`chat-sidebar.tsx`、`use-chat-conversations.ts`）；`getOrCreateEmptyChatId` 2 个生产文件（另有 1 个 e2e spec）；`SessionRecord` 10 个文件（`chat-storage.ts`、`chat-tab-strip.tsx`、`chat-sidebar-grouping.ts` 等）；`dedupeSessionRecords` 由 `lib/chat-dedup.ts` 调用；`getPersistedViewedAt`、`isSessionForeground`、`isEphemeralSideConversationId` 由 `pi-event-router.ts` 调用；`isEmptyChatShell` 由 `chat-sidebar.tsx` 调用；`selectDisplayedChatId` 由 `chat-sidebar.tsx` 调用；`ensureBlankChatSession` 由 `standalone-chat.tsx` 调用；`isReusableBlankChatSession` 由 home page 调用；`useOrderedSessions` 由 `chat-sidebar.tsx` 调用（另有 `chat-dedup.ts` 与 e2e spec）。
- 当前无外部生产 caller 的导出：`selectRecentSwitcherSessions`、`selectVisibleOpenChatTabs`、`nextOpenChatTabId`（只在文件内部或测试中使用）；`ChatStore`、`StoredAttachedDoc`、`StoredContentBlock`、`StoredPastedImage`、`StoredPendingDoc`、`SessionCodingWorkspace` 类型只在文件内部使用，或经 `SessionRecord` 结构消费，没有独立导入方。按既有先例记录为“当前无生产 caller”，不据此删除公开面，也不把测试专用读模型当作拆分理由。
- 测试：`chat-store.test.ts` 1464 行；83 个 `it(` + 1 个 `it.each`（4 个 case）= 84 个声明、87 个执行项；无 `skip`/`todo`。静态计数未运行。

**职责与关键不变量**

- 单一 job：以 Pi session id 为 key 的聊天会话 store，维护 sessions、open tabs、split、panel 当前会话与磁盘 hydration 状态，并提供 side conversation、空白会话复用、排序、去重、unread、快照等读模型和生命周期 helper。它不拥有 Pi 进程、不拥有事件总线、不写会话文件；这些分别由 `pi-event-router.ts` 与 `chat-storage.ts` 负责。
- `SessionRecord` 是共同词汇：actions、`hydrateFromDisk` 合并、全部 `select*` 与 `dedupeSessionRecords` 都围绕同一字段集合；`isUnread`/`restoreUnread` 与 `lastViewedAt=0` 的“从未查看”哨兵在 `patch`、`appendMessage`、hydrate merge 三处共同生效。拆 selectors 或 dedup 出去会迫使私有 unread 语义公开，或在两处复制同一规则。
- 排序合同：`sortKey = lastUserMessageAt ?? createdAt`；`updatedAt` 不参与排序（只在去重 tie-break 使用）；pinned 组整体先于 recents。测试 `does NOT reshuffle when updatedAt changes (Louis's complaint)` 固定了这个产品行为，不能把排序键改回 `updatedAt`。
- 快照合同：`snapshotSession` 是非破坏性的——store 消息更长时保留 store 版本，store 的 `isStreaming`/`isLoading=false` 胜出，且不 bump `updatedAt`。
- 时间戳合同：`setMessages`/`setStreaming` 不 bump `updatedAt`；`appendMessage`/`beginTurn`/`endTurn`/`patchMessage` 会 bump。拆分或重排必须保留“哪些动作推进会话排序”的区分。
- 空白会话合同：`draft` 布尔标记与 `isEmptyChatShell` 推导兜底是两套机制。`:1248-1258` 的注释明确 `draft` 是 bookkeeping，`isEmptyChatShell` 是 derived backstop，专门防止“忘记设 draft”的路径（事件路由对 prewarmed / auto-restarted Pi 进程的 lazy-create 曾如此）把空的 “untitled” 行泄漏到 RECENTS；`pipe-run`/`pipe-watch` 行被豁免，因为完成的 run 即使内存消息为空也是历史。`selectRecentSwitcherSessions` 同时检查 `!session.draft` 与 `!isEmptyChatShell`。
- 复用合同：`isReusableBlankChatSession` 要求 draft、内存 messages 是数组、kind 为 chat、非 loading/streaming、messageCount 为 0、且没有 user 消息；磁盘 hydration 出来的零消息行不能复用。测试中的三处 `#4719 regression` 分别固定“不复用 on-disk hydrated 零消息行”“不复用 pipe-run/pipe-watch 行”“重复新建不淹没空行”。
- hydration 合并合同：`hydrateFromDisk` 让磁盘 title/preview/messageCount 胜出，内存 kind/pipeContext/branchedFrom 优先，`updatedAt` 取两者最大，draft 由磁盘 `messageCount` 决定。
- 去重合同：`dedupeSessionRecords` 用首条 user message 的身份加 30 分钟窗口（`@/lib/chat-dedup` 的 `CONVERSATION_DEDUP_WINDOW_MS`）；pipe rows 与分支被豁免；空 draft 使用统一 sentinel；可见/pinned/已完成回复/消息更多者胜出。磁盘侧去重也使用同一窗口语义，因此去重规则不能只搬走 store 这一半。
- 读模型合同：`selectOrderedSessions` 每次返回新数组，不能直接作为 `useChatStore` selector 返回（会让 `useSyncExternalStore` 无限渲染）；`useOrderedSessions` 才用 `useMemo` 缓存。`import { useMemo } from "react"` 位于 `:1350`、紧贴 `:1351` 的 hook，属于合法但反常的历史遗留，不在本项修。
- 会话生命周期合同：`setPanelSession` 会清除未使用的空白占位 tab；`drop` 只从 store 移除，不删磁盘、不停 Pi，由调用方负责；`closeChat` 同时清理 split。拆 action 表时必须保留这些联动。

**Depth / deletion test**

- 删除该文件会让 30+ 个组件/hook 直接操作原始 zustand 状态，并各自复制 unread、空白会话、排序与去重规则；磁盘 hydration 与事件路由也会失去共同的 `SessionRecord` 合并入口。`useChatStore` 的 32 个生产导入和 87 个执行项证明这是真实 seam，不是假设的抽象。
- 文件内部确实可以按“actions / selectors / dedup”切分，但它们不是可独立替换的 Module：`isUnread`/`restoreUnread` 被 action 与 selectors 共享；`isEmptyChatShell` 同时服务选择器与回归测试；`dedupeSessionRecords` 依赖 store 的 `SessionRecord` 与 `@/lib/chat-dedup` 的窗口常量；`FallbackOpenChatId`/`nextOpenChatTabId` 共享 tab 生命周期。拆分会新增公开面或复制语义，违反 Locality，而不是增加 Depth。
- 中置 `useMemo` import 与 `draft`/`isEmptyChatShell` 双机制是历史遗留，不是拆分的理由；前者只做形式整理，后者是特意保留的 backstop。两者都不在 keep 决定中顺手修改。

**Behavior clues（不在本项修复）**

- C045-B1：83 个 `it(` + 1 个 `it.each`（4 个 case）= 84 个声明、87 个执行项，静态计数未运行；测试不是只 import 被测模块，还直接使用 `../chat-dedup` 与 `../chat/ephemeral-side-conversation`。
- C045-B2：32 个导出中，`selectRecentSwitcherSessions`、`selectVisibleOpenChatTabs`、`nextOpenChatTabId` 当前无外部生产 caller；`ChatStore`、`Stored*`、`SessionCodingWorkspace` 只在文件内部或经 `SessionRecord` 结构使用。记录为 clue，不据此删导出。
- C045-B3：`SessionRecord` 是 actions、hydration 合并、selectors、dedup 的共同词汇；`isUnread`/`restoreUnread`/`lastViewedAt=0` 在 patch、appendMessage、hydrate merge 三处共同生效。
- C045-B4：排序键是 `lastUserMessageAt ?? createdAt`，`updatedAt` 只做 dedup tie-break；`does NOT reshuffle when updatedAt changes (Louis's complaint)` 固定了该行为。
- C045-B5：`snapshotSession` 非破坏性；store 消息更长时保留 store 版本，`isStreaming`/`isLoading=false` 胜出，不 bump `updatedAt`。
- C045-B6：`setMessages`/`setStreaming` 不 bump `updatedAt`；`appendMessage`/`beginTurn`/`endTurn`/`patchMessage` 会 bump。
- C045-B7：`draft` 与 `isEmptyChatShell` 是两套机制，后者是 derived backstop；`pipe-run`/`pipe-watch` 被豁免。
- C045-B8：`isReusableBlankChatSession` 的六项条件；三处 `#4719 regression` 覆盖 on-disk hydrated、pipe 行与重复新建。
- C045-B9：`hydrateFromDisk` 的字段胜负与 `updatedAt` 取 max；draft 由磁盘 `messageCount` 决定。
- C045-B10：`dedupeSessionRecords` 使用首条 user message 身份 + 30 分钟窗口；pipe rows/branches 豁免；空 draft 用统一 sentinel；可见/pinned/完成回复/更多消息胜出。
- C045-B11：`selectOrderedSessions` 每次返回新数组，不能直接作为 zustand selector；`useOrderedSessions` 才 memoize；`useMemo` import 位于 `:1350`。
- C045-B12：`setPanelSession` 清理未使用空白 tab；`drop` 不删磁盘、不停 Pi；`closeChat` 清理 split。87 个执行项全部静态计数，Vitest/React 未运行。

**风险与下一步**

- 未运行 Vitest/React/Playwright/TypeScript；87 个执行项为静态计数，acceptance 仍 not-run。
- 若未来 selectors 出现第二个真实消费面（例如独立切换器组件需要 `selectRecentSwitcherSessions` 的稳定数组身份），再以具体变化重定 seam；本项不按行数拆，也不顺手删除当前无生产 caller 的导出。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称聊天 store 已验收。

## C046 `apps/screenpipe-app-tauri/lib/stores/pi-event-router.ts` — reviewed + keep

**Interface 与调用方**

- 公共面 6 个导出：`statusForEvent`（`:129`）、`handlePiEvent`（`:203`）、`handleSessionEvicted`（`:369`）、`handleTerminated`（`:389`）、`mountPiEventRouter`（`:457`）、`flushPendingSaves`（`:1012`）。私有实现包括 `hydrate`（`:435`）、`applyEventToSessionContent`（`:631`）、`saveQueue`（`:1006`）、`persistBackgroundSession`（`:1047`）。
- 生产消费者：`mountPiEventRouter` 由 `app/(main)/home/page.tsx` 调用；`statusForEvent` 由 `components/chat/standalone/hooks/use-pi-foreground-events.ts` 调用；`handlePiEvent` 由 `components/chat/standalone/hooks/use-chat-session-runtime.ts` 调用（另有 1 个 e2e spec）。`handleSessionEvicted`、`handleTerminated`、`flushPendingSaves` 当前无外部生产 caller：前两者由 `mountPiEventRouter` 内部的 agent-event 订阅注册（`:468-470`），后者由 mount 注册的 close hook 调用（`:488`）。它们是 router 生命周期的一部分，不是无人使用的公开面。
- 测试：`pi-event-router.test.ts` 1451 行；53 个 `it(` + 1 个 `it.each`（4 个 case）= 54 个声明、57 个执行项；无 `skip`/`todo`。测试同时导入 `../browser-state-cache`、`../events/types`、`../stores/acp-session-config`、`../stores/chat-store`、`@/lib/chat-storage`，覆盖 envelope、store 与持久化的联动。静态计数未运行。

**职责与关键不变量**

- 单一 job：进程级后台 Pi 会话路由器。它订阅统一的 agent-event 总线，把 Pi 事件镜像到 chat-store（status/preview/unread/content），把内容累积为 `MutableMessage`，并在 `agent_end`/terminated 时把后台会话持久化为与前台一致的 `ChatConversation`。它不拥有 Pi 进程生命周期，不拥有磁盘文件格式，也不负责 pipe 的历史写入。
- 生命周期合同：router 是进程级单例，`mountPiEventRouter` 幂等；mount 注册事件订阅与 close hook；close hook 先 flush pending saves、再 destroy。`unmountPiEventRouter` 清理订阅并复位模块状态。
- 状态镜像合同：`statusForEvent` 中 `agent_end` 的 `willRetry` → streaming；error stopReason → error；`tool_execution_end` → streaming；`message_end` 只有 assistant error 才 error。预览节流 250ms/会话，状态变更不被节流；250ms 内无意义 patch 跳过。
- 三道闸门合同：未知 Pi session 的 lazy-create 必须带 `draft: true` 并隐藏到有消息；pipe session 只有在 store 已有记录时才路由；`acp_*` 元数据事件不 lazy-create。三者共同防止“幽灵 untitled 行”，顺序不可调换。
- 来源合同：内容累积只在 `source=pi` 时发生；pipe 由 `pipe-watch-writer`/`pipe-run-recorder` 负责；`agent_end` 后台持久化跳过 pipe rows。
- 消息累积合同：`message_start` 的 user 分支处理 queued follow-up，优先 adopt optimistic placeholder，避免重复 user 气泡；assistant `message_start` 只有在没有 `streamingMessageId` 时才新建；`text_delta` 同时更新 `streamingText` 与 message content/contentBlocks；`tool_execution_update`/`progress` 截断 4000 字符，`tool_execution_end` result 截断 2000 字符并标记 truncated；connect card 去重。
- 结束合同：`agent_end` 完成 text phases、标记 incomplete error、调用 `persistBackgroundSession`，完成后 `piStopIfIdle` 释放后台进程；`willRetry` 不 `endTurn`、不持久化。`handleTerminated` 先快照 ACP resume id 再清空，非零退出写 status error，后台非 pipe session 持久化。
- 持久化合同：`persistBackgroundSession` 与 `components/hooks/use-chat-conversations.ts` 的前台 `saveConversation` 刻意保持字节一致的镜像实现——过滤 pending agent-action cards、把运行中 tool 标记 interrupted、thinking 的 `isThinking=false`、保留 acp/browserState/revision/kind/pipeContext/binding；`historyEnabled=false` 时不保存。不要据“重复”把它拆成共享抽象；任何改动必须同时核对前台保存路径。
- 模块文档合同：文件明确说明本阶段保留 `pi-event-router.ts` 文件名以避免大范围重命名，目标名 `lib/events/background-router.ts` 属于 Stage 5 cleanup；Stage 3 才把 panel 迁移到 `registerForeground` 并去掉 `currentId === sid` guard。这是已声明的分阶段计划，本批不改名、不迁 panel。

**Depth / deletion test**

- 删除该文件会让 home page、`use-chat-session-runtime` 与 foreground hook 各自订阅总线、解释事件、累积内容并写 transcript；`handlePiEvent` 的两个 caller（一个生产、一个 e2e）与 `statusForEvent` 的生产 caller 会立即断裂。事件订阅、状态镜像、内容累积、后台保存共享同一后台会话生命周期与同一 store 消息形状，是上下游而非不相关 job。
- 拆出 `persistBackgroundSession` 是唯一看起来像边界的切法：它确实有独立的字段过滤与磁盘合同，但它依赖 `MutableMessage`、`isPendingAgentActionMessage`、`getPersistedViewedAt`、browser state 与每次会话的 `saveQueue`，并与 `handleTerminated`/`agent_end` 串联。拆出会把 `MutableMessage` 与保存队列顺序跨文件暴露，公开面不变，收益只是导航；按 C042 与 C052 的 keep 先例，不做。
- 测试 57 个执行项覆盖 envelope、状态、browser state、后台内容累积、ACP 动作、terminated/evicted、tool output、ACP config/modes、subagent progress、中断、ACP session id、user bubble、pending cards、user echo、draft reveal、fixed agent binding；拆分风险是真实的回归面，不是假设。

**Behavior clues（不在本项修复）**

- C046-B1：53 个 `it(` + 1 个 `it.each`（4 个 case）= 54 个声明、57 个执行项，静态计数未运行；测试是事件 envelope + store + chat-storage 的集成式测试。
- C046-B2：6 个导出；`handleSessionEvicted`/`handleTerminated`/`flushPendingSaves` 只由 mount 内部订阅与 close hook 调用，无外部生产 caller；`handlePiEvent` 有生产 caller `use-chat-session-runtime.ts` 与 e2e spec。
- C046-B3：`statusForEvent` 的 willRetry/error/tool_execution_end/message_end 优先级如实现；预览节流 250ms/会话。
- C046-B4：未知 Pi session 的 lazy-create 必须 `draft: true` 且隐藏到有消息；pipe session 只在已有记录时路由；`acp_*` 元数据不 lazy-create。三道闸门顺序是 keep 的核心不变量。
- C046-B5：内容累积只在 `source=pi`；pipe 由专用 writer 负责；`agent_end` 跳过 pipe rows。
- C046-B6：`message_start` user 优先 adopt optimistic placeholder；assistant 只在没有 `streamingMessageId` 时新建。
- C046-B7：`text_delta` 同时更新 streamingText 与 content/contentBlocks；tool update/progress 截断 4000，tool end result 截断 2000 并标记 truncated；connect card 去重。
- C046-B8：`agent_end` finalize text phases、标记 incomplete error、persist；`willRetry` 不 endTurn/不 persist；完成后 `piStopIfIdle`。
- C046-B9：`persistBackgroundSession` 与前台 `saveConversation` 刻意保持字节一致；过滤 pending agent-action cards、运行中 tool 标 interrupted、thinking 的 isThinking=false；history disabled 不保存。
- C046-B10：`handleTerminated` 先快照 ACP resume id 再 clear；非零退出 status error；后台非 pipe session 持久化。
- C046-B11：模块文档声明目标名 `lib/events/background-router.ts` 属 Stage 5 cleanup；Stage 3 才迁 panel 到 `registerForeground` 并去掉 `currentId === sid` guard。本批不改名、不迁 panel。
- C046-B12：57 个执行项全部静态计数；Vitest/事件总线/真实会话持久化未运行。

**风险与下一步**

- 未运行 Vitest/React/Playwright/TypeScript；57 个执行项为静态计数，acceptance 仍 not-run。
- 若未来出现第二个真正的消费者（例如非 panel 的前台路由需要 `registerForeground`），应先按模块文档的 Stage 3 计划迁移，而不是在本批顺手改名或拆 `persistBackgroundSession`。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称 Pi 事件路由或后台持久化已验收。
