# Implementation Plan: 聊天历史行身份稳定化

**Branch**: `feature/chat-history-row-lift` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)
**Input**: `specs/137-chat-history-row-lift/spec.md`
**状态**：已完成 — 2026-12-01 已完成 tasks/analyze、实施、本地测试和逐任务提交，按追加授权合入 Master-2 并完成集成复验；未推送。下文设计与环境说明保留规划时记录，实际执行结果见 [acceptance.md](acceptance.md)。
**代码基线**：`15687042cac103807721a52546581aa06b491ec3`。规划时 feature HEAD 与 `Master-2` 均为该提交；目标源码 blob 为 `c1d6584b90922711d3a6eb7b388c18189cab6be1`，相对规格基线无相关差异。

## Summary

将 `ChatHistoryView` 内部定义的私有 `Row` 提升到同文件模块级，保留 `key={c.id}`，把现有父级闭包依赖原样表达为私有 props。父级状态、加载、删除确认与批量操作继续留在原处；行内 `useGT()`、展示和异步事件处理不迁移、不重写。

唯一目标是同 ID 且持续留在渲染树中的行不因父级普通状态更新而重挂载，不承诺零重渲染或量化性能提升。依赖组织与测试取舍见 [research.md](research.md)。规格原文保留创建时状态说明；本节记录之后发生的“批准进入 plan”，不将其扩展为实施批准。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx`；将来新增同目录 `chat-history-view.test.tsx`。唯一产品 caller `apps/screenpipe-app-tauri/app/(main)/home/page.tsx` 不变。
- **语言与既有依赖**：`package.json` 声明 TypeScript `^5.9.3`、React/React DOM `^18.3.1`、`gt-react` `11.4.0`、Vitest `^1.6.1`、Testing Library React `^14.3.1`、jsdom `^24.1.3`。这是声明范围，不是本轮安装实测版本；不新增依赖，未安装的 `@testing-library/user-event` 不作为前提。
- **Interface**：保留 `ChatHistoryView` 的 `onBack`、`onNewChat`、`onSelectConversation` 三项公共输入。`RowProps` 仅为本文件私有 Interface，不导出 Row、类型或测试专用入口，不新增通用 Seam。
- **数据与部署**：沿用 `ConversationMeta`、store action 和 Tauri event 合同；无 schema、配置、持久化或部署迁移。所有未来自动检查仅用合成会话与 mock，不触及真实会话、设备、HTTP、模型或原生进程。
- **验证工具**：既有 Vitest/jsdom/Testing Library；`vitest.config.ts` 已包含 `**/*.test.{ts,tsx}` 与 `vitest.setup.ts`。后者提供离线英文 `GTProvider`、真实 `gt-react` 初始化及部分 DOM polyfill。不开 App、不跑全仓测试或原生检查。
- **环境限制**：规划时本 worktree 根及应用目录均无 `node_modules`。本轮不安装依赖；未来实施前须按项目流程准备锁定依赖，未经相应许可不联网安装，也不让 `bun x` 临时下载替代缺失的本地测试依赖。无法准备则记为 blocked。
- **资源约束**：不增加订阅、定时器、存储调用或持久化状态；不引入 `React.memo`、新缓存或 profiler 指标。挂载增量是生命周期断言，不是性能基准。

## Constitution Check

规划前已按 `.specify/memory/constitution.md`、`AGENTS.md` 与 `docs/sdd.md` 核对；设计后的结论如下。这里的“满足”仅指设计对规则的覆盖，不是产品验收通过。

| 原则 / 检查 | 规划前依据与设计后结论 |
|---|---|
| I：范围、基线与阶段明确 | 完整 SHA/blob 见页首；当前/目标合同见 spec；产品白名单仅视图与直接测试。用户仅批准进入 plan，后续阶段、提交、推送和集成均不自动获准。 |
| II：录制、持久化、单 writer、隐私与资源 | 本切片不触及录制、数据库 writer、权限、PII 或 migration；测试的存储/event 仅为内存 mock，不访问真实数据；不新增运行时资源。 |
| III：兼容、复用与恢复 | 公共 Interface、caller、metadata、事件 payload 和操作顺序不变；复用现有 Row、hook 与菜单，不新建共享协议。无数据迁移，恢复仅涉及本切片源码与测试。 |
| IV：本地验证及平台适配 | 明确红→绿判别、真实交互合同和相关回归，执行后才可留证；当前全部产品检查 not-run。纯 React 风险使用现有 Vitest，不触发 native；若范围扩展到 native，先停止修订计划，不旁路官方队列。 |
| V：单一事实源与验收对应 | 需求以获批 spec 为准；本计划给出 FR/SC 对应检查。无任务或验收文件冒充已完成；不碰 Session A 的 queue/README/HANDOFF，不重跑最终静态审计。 |
| AGENTS / SDD 工作方式 | 保持独立 worktree，不修改主 checkout 的并行改动。将来 tasks 明确后每个 Task 独立交付；commit/push 仍须用户明确要求，不能从规格批准推导 Git 授权。 |

**设计后门禁**：未发现需要偏离原则的设计项。若显式传递依赖仍要求改变 hook 调用、状态所有者或操作职责，立即停止，先修订规格/计划，不用 context、适配层或新协议绕过范围。

## Project Structure

### Documentation (this feature)

```text
specs/137-chat-history-row-lift/
├── spec.md                         # 获批进入 plan 的规格；本轮不改正文
├── checklists/requirements.md       # 原规格质量检查；不是产品验收
├── plan.md                         # 本计划草案
└── research.md                     # 三项设计决策及验证取舍
```

本切片无新数据实体、持久化状态机或外部 Interface，不创建 `data-model.md` 或 `contracts/`。验证入口和前提直接记在本计划，不再复制一份 `quickstart.md`。`tasks.md`、`acceptance.md` 均留待获准的后续阶段；本轮不创建。

### Source Code (repository root)

| 路径 | 未来操作 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx` | 修改 | 同文件提升私有 Row，补私有 props 声明及唯一内部调用点；公共导出、父级流程不变。 |
| `apps/screenpipe-app-tauri/components/chat/chat-history-view.test.tsx` | 新增 | 真实父视图下的身份、展示与操作合同检查；所有 fixture、mock、探针留在本测试文件内。 |

既有相关回归文件只运行不修改；caller、共享 store/storage、UI 控件、测试全局配置、原生代码及公共账本不在修改白名单。若新测试必须修改这些路径，先说明原因并重审范围。

## Implementation & Dependencies

### 1. 同文件私有 Interface

在模块级声明未导出的 `RowProps` 与 `Row`，保持现有行函数体及 `useGT()` 的归属。父级只删除嵌套声明，并在原 `list.map` 位置显式传入下列 16 项；`key={c.id}` 不算 props，也不改变。

| 私有输入 | 类型 / 来源与不变量 |
|---|---|
| `conv` | 既有 `ConversationMeta`，不复制、不新建 metadata 类型。 |
| `fmt` | `Intl.DateTimeFormat`；直接传父级原 `useMemo` 结果，保留挂载时解析 locale 的时机。 |
| `selectedIds` | 既有 `Set<string>`；行内原样计算 selected 与 selectionMode，只读、不克隆。 |
| `rowPendingIds` | 既有 `Set<string>`；保留展示与置顶回调中的 snapshot 检查，不改成新并发锁或 ref。 |
| `selectableExistingGroups` | 既有 `string[]`；行内当前组排除与大小写规则不变。 |
| `isMac` | 既有 `boolean`，仅沿用滚动条类名选择。 |
| `onSelectConversation` / `toggleSelected` | 各为 `(id: string) => void`；传现有引用，保留点击、键盘及选择回调参数。 |
| `openMenuId` / `setOpenMenuId` | `string \| null` 及对应 React state setter；继续由父级控制。 |
| `setRowPendingIds` | `React.Dispatch<React.SetStateAction<Set<string>>>`；原有函数式更新不变。 |
| `patchSidebarSession` | 沿用 `(id: string, patch: { pinned?: boolean; hidden?: boolean }, meta?: ConversationMeta) => void`。 |
| `load` | 沿用 `(mode?: "reset" \| "append") => Promise<void>`；原有 `void load()` 和调用位置不变。 |
| `handleMoveToGroup` | 沿用 `(id: string, group: string \| undefined) => Promise<boolean>`。 |
| `setNewGroupSessionId` / `setDeleteIds` | 分别传现有 nullable ID setter 和 `string[]` setter；对话框及实际删除仍在父级。 |

不为压缩参数创建 `controller` 大对象，不抽 hook/context，不合并事件处理，不把 Row 变成公共 Module。这个私有 Interface 的宽度来自现有闭包；本轮收益是身份修复，不宣称已完成更深层的职责重构。直接保留 Set 比拆多个派生布尔值更贴近原结构；没有 memo 时，布尔 props 本身也不构成减少行重渲染的保证。

### 2. 必须保持的操作合同

| 分支 | 保持的参数、顺序及现有失败语义 |
|---|---|
| 置顶 / 取消置顶 | pending snapshot 检查→设置 pending→更新 metadata→patch store→按原条件发通知→发起 load→finally 清 pending；隐藏会话置顶同时取消 hidden。更新失败保留原 toast。 |
| 归档 / 撤销 | 归档写 `{ hidden: true, pinned: false }` 后 patch、通知、发起 load，再提供 undo；undo 恢复原 wasPinned。通知失败仍忽略，不重排。 |
| 取消归档 | 写 `{ hidden: false }`→patch→通知→发起 load；不顺手补写 pinned。 |
| 移组 / 新组 | 当前组排除、pipe 不显示入口、规范化及校验沿用现有逻辑；仍调用父级 `handleMoveToGroup` 或设置新组待操作 ID。 |
| 删除入口与确认 | 行内只调用 `setDeleteIds([conv.id])`；确认后仍为 `deleteConversationFile`→尝试 store drop→尝试 `chat-deleted`（含原 deletionKey）；文件删除失败保留弹窗和选择以便重试。 |
| 加载与父级行为 | 保留 reset/append token、原始 offset、失败时清空/停止分页、批量操作与对话框位置；不改变事件订阅或错误边界。 |

保留上述异步块，不为测试增加产品 catch、await、错误上报或事件重放。归档、撤销及取消归档的 metadata rejection 当前没有统一兜底；本轮不修复，也不以全局忽略 unhandled rejection 使测试假绿。

### 3. 测试搭建与隔离

- 新文件从 `vitest` 导入 `vi/beforeEach/afterEach/describe/it/expect`，从 `@testing-library/react` 使用 `render/screen/within/fireEvent/waitFor/act/cleanup`，通过真实导出的 `ChatHistoryView` 进入，不单独导出或直接调用 Row。
- 使用 `vi.hoisted` 保存 mock 和调用轨迹。完整隔离 `@/lib/chat-storage` 的本视图五项运行时入口：`listConversations`、`searchConversations`、`migrateFromStoreBin`、`updateConversationFlags`、`deleteConversationFile`；使用合成 metadata 与可控 Promise，不访问磁盘。
- 隔离 `@tauri-apps/api/event` 的 `emit/listen`；listen 返回 cleanup 并保存回调供明确的事件场景触发。emit 默认只记录调用，不自动回放给 listener，避免测试私自引入重载竞态。
- 通过 `useChatStore.getState()` 的最小内存 Adapter 提供 `sessions` 及 `actions.upsert/patch/drop`，记录参数与顺序；不加载持久化 store。该检查证明视图调用合同，不证明真实 Zustand 或磁盘行为。
- mock `usePlatform` 为确定的 `isMac`；只隔离本地 locale provider 的 `useUiLocale` 为英文，避免拉入 settings/OS 初始化；继续使用 setup 中真实 `gt-react`、`useGT()` 和 `GTProvider`，不 mock 翻译 hook。
- toast 只记录参数，archive undo helper 捕获 `onUndo` 供明确调用；真实 undo helper 的行为由既有回归文件补充。与本切片无关的 `ImportChatsDialog` 设为不启动 I/O 的惰性替身，不覆盖其产品实现。
- 保留真实 DropdownMenu、Dialog 与 Checkbox。沿用邻近 sidebar 测试的 `PointerEvent` 兼容及 `fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false })`；只补测试文件所需的 `scrollTo` 等 DOM 缺项，结束时恢复，不改全局 setup。分页用例另提供可控 IntersectionObserver。

### 4. 身份探针：先红后绿

对 `@/components/ui/checkbox` 使用一次模块级稳定的测试包装：通过 `vi.importActual` 保留真实 Checkbox，以稳定的 `forwardRef` 包装透传全部 props/ref，额外使用测试侧 `useEffect` 记录 mount/cleanup。探针只统计 aria-label 为英文 `Select chat` / `Deselect chat` 的行 Checkbox，不统计批量栏等其他控件；不替换行、菜单或控件行为，不修改产品 JSX。

每行在基线源码中恒定渲染一个 Checkbox。测试加载两条不改变 ID/顺序的 fixture，确认两枚活跃行探针且初次加载及 effect 稳定后，记录两条行 DOM、探针 token、mount/cleanup 基线。用例分别触发选择、取消选择、菜单打开、菜单关闭；每次都重新按唯一标题找到行并断言 DOM 引用相同、探针 token 不变、mount 和 cleanup 增量均为 0，同时断言 checked/menu 状态和选择回调结果。

原始嵌套 Row 下，父级更新会替换 Row 类型，从而替换持续存在的行子树；稳定包装的 cleanup/token/DOM 可观察到这种替换。提升后应仅更新 props。探针必须在测试模块级只创建一次，不能在 render 内定义；不能只比较 render 次数。StrictMode 初始周期计入基线；测试整体 cleanup 在最终断言之后执行。身份场景不用会主动隐藏/移除列表的 load、tab 切换或归档来触发更新。

至少一条身份用例须先在未改产品的基线中因身份断言失败，再在提升后通过。若失败只是缺依赖、mock 崩溃、选择器找不到元素或 Radix 环境异常，不算有效红灯，先修测试基础设施。若现有结构不能被该测试区分，不进入产品改动，先校准探针设计。

### 5. 将来交付顺序与停止条件

依次完成：准备合成测试及有效身份红灯 → 同文件提升与身份绿灯 → 展示/操作合同及相关回归 → 审查范围并记录真实证据。这些是计划单元，不是本轮生成的实施任务；同一视图、fixture 与状态合同共享，不标为可并行。

计划审阅后才生成 tasks/analyze；产品实施须另获批准。届时每个 Task 按项目要求独立交付，只有用户明确要求 Git 提交时才提交，预期红灯若进入提交须明确标记为基线判别证据；不推送或集成。源码/blob 漂移、白名单扩大、依赖准备受阻、或必须重写 hook/职责，均先停并报告，不跳门禁。

## Migration & Recovery

无数据迁移、格式升级或兼容窗口；不需要启动/停止服务，不操作用户目录。将来恢复仅撤回本切片的视图与测试变更；若已形成且用户要求回退，可按依赖逆序使用非破坏性 revert，不 reset 共享分支，不撤销他人的提交。

本轮仅写计划与决策文档，未执行产品改动、恢复、安装、测试或构建。主 checkout 的并行改动和旧 worktree 均不接管。编号 137 仍只是创建时可见范围内的观测结果，集成前须复核冲突。

## Validation Plan

以下为将来获准后的操作，**当前全部产品检查 not-run**。命令在本独立 worktree 的 `apps/screenpipe-app-tauri` 目录执行；`test:vitest` 原文为 `bun x vitest run --config vitest.config.ts`。不使用聚合 `test`（会追加 Bun-native 测试），也不使用 `test:tauri`。

| 检查 / 需求 | 精确命令或操作 | fixture 与明确断言 | 未来证据位置 |
|---|---|---|---|
| V-01：基线 / 范围 | 在 worktree 根核 `git rev-parse HEAD`、目标文件 blob、`git diff --name-only` 及未跟踪文件 | 实施前复核基线；产品路径仅白名单二项，caller 与公共账本不变 | `acceptance.md`：baseline/scope |
| V-02：身份红灯，FR-001/002/006、SC-001 | 未改产品时：`bun run test:vitest components/chat/chat-history-view.test.tsx -t "row identity"` | 两条持续存在的 fixture，四类状态更新；至少一条因 DOM/token/cleanup 身份断言失败，不接受环境错误 | `acceptance.md`：before，完整命令/退出码/失败断言 |
| V-03：身份绿灯，同上 | 提升后执行同一 V-02 命令 | 四类更新均保留各行 DOM/token；每步新增 mount/cleanup=0，checked/menu 更新正确；原始红灯转绿 | `acceptance.md`：after-identity |
| V-04：展示与交互，FR-003、SC-002 | `bun run test:vitest components/chat/chat-history-view.test.tsx` | 普通/隐藏/pipe、无标题/注入标题/缺日期；选择/取消、Enter/Space/点击传正确 ID，Checkbox/菜单不冒泡打开会话；分组排除、pipe 隐藏入口、pending 禁用及最新 props 均正确 | `acceptance.md`：display/interaction |
| V-05：操作合同，FR-004、SC-002 | 同 V-04；用可控 Promise 与有序调用轨迹逐场景断言 | 置顶含隐藏恢复与写失败/pending 清理；归档/撤销恢复 wasPinned，取消归档不补写 pinned；通知失败仍按原流程继续；移组正常/校验失败及吞错后重载；删除先确认，成功按 file→drop→emit，文件失败不 drop/emit 且保留弹窗，drop/emit 错误按原语义处理 | `acceptance.md`：operation-contract；记录未覆盖的既有错误路径 |
| V-06：父级不变，FR-005/006、SC-003 | 同 V-04；deferred Promise、事件回调及可控 observer | 加载中/空态/reset 失败清空并停分页；旧 token 结果不覆盖新查询；满页后 append offset 沿用原值；真实移除允许卸载，不计为身份失败。不重写批量操作 | `acceptance.md`：parent-regression |
| V-07：相关回归，SC-003 | `bun run test:vitest components/__tests__/chat-sidebar-archive-all.test.tsx components/__tests__/chat-sidebar-grouping.test.ts components/chat/archive-undo-toast.test.tsx` | 复用既有 archive/undo 与分组覆盖，记录实际结果；这些不是直接视图测试的替代品，不修改既有测试来消除失败 | `acceptance.md`：related-regressions |
| V-08：收尾审查，FR-002–006、SC-003 | 审视差异，并在 worktree 根执行 `git diff --check`、核对所有 tracked/untracked 路径 | 行 JSX/handler 除依赖表达不变；父级 formatter 创建点、删除/加载/批量块及 caller 不变；没有新依赖、全局配置改动或测试专用产品入口 | `acceptance.md`：final-scope |

日期断言使用相同 fixture 时间与父级既有 formatter 语义，不把本机 locale 的某个硬编码日期字符串当跨环境保证。排序导致的 keyed 同 ID 移动可单独检查，但触发 `load("reset")` 会正常隐藏列表，不能拿这条路径声称全程连续挂载。相关失败覆盖以现有可观察且被捕获的错误路径为主；未捕获 metadata rejection 的历史行为只审查原块未变，不以抑制全局错误充当运行证明。

未来 `acceptance.md` 必须记录被测 SHA、当时相关未提交 diff、日期/环境、依赖可用性、命令与工作目录、退出码、红灯失败原因、各 FR/SC 结果及日志位置。failed、blocked、not-run 和既有未覆盖路径分别保留，不把静态规划校验、相关回归或 mock 成功写成原生/生产验收。

## 当前交付状态（2026-12-01）

- 已完成：本计划与 `research.md`、tasks/analyze、锁定依赖准备、Row 提升、34 项直接测试与 3 文件 65 项相关回归；任务及验收证据见 `tasks.md`、`acceptance.md`。
- 未执行：全仓测试、构建、浏览器/App、真实数据或原生检查；未推送、未合并。外部 I/O 使用 mock，不宣称生产验收。
- 授权与交付：用户后续已授权完整落地及逐任务本地提交；本切片实施结束，不自动扩展其他候选或执行合并。
