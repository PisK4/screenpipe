---
description: "Screenpipe UI/UX 现代化重构的分阶段实施任务"
---

# Tasks: Screenpipe UI/UX 现代化重构

**Input**: `specs/008-uiux-design-system-refresh/` 的 spec、plan 与设计合同。
**Prerequisites**: `spec.md`、`plan.md`、`contracts/`、`roadmap.md`、`quickstart.md`。
**代码基线**: `ae90fc63d19ea45a1c247cd04be1079a7f78d400`（规划基线；每个实施切片必须另定最新基线）。

## Format & Evidence

- 本清单是 F1–F9 的依赖总览，不替代每个实施切片单独的 `spec.md`、`plan.md`、`tasks.md` 和 `acceptance.md`。开始某个切片的代码工作前，先按 `roadmap.md` 建立独立 SDD 产物并核对当时的调用方。
- 当前任务文件只拆分规划中已决定的工作，不授权开始代码实施、提交或推送。
- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突、且没有未完成依赖的任务；`[US1]` 等标签对应 `spec.md` 中的用户故事。
- 本规格明确要求按 `quickstart.md` 做定向测试、键盘与视觉检查，因此把这些验证列入对应故事任务；各切片只运行与实际改动有关的检查。
- 任务勾选表示该项工作完成，不代表功能验收通过。每个实施切片须在自己的 `acceptance.md` 记录代码版本、实际命令、退出状态、视觉证据、限制和未执行项。

## Phase 1: Setup 与基线复核

- [ ] T001 核对实施切片的最新 `Master-2` 基线、`apps/screenpipe-app-tauri/` 中准确的源码调用方与 fixture，并把范围和受影响文件写入该切片的 `specs/<切片>/plan.md`；不得沿用规划 SHA 作为实现基线，对应 FR-001、FR-009、FR-010。

## Phase 2: Foundational - 设计系统与共享控件（F1）

**Goal**: 先建立所有页面共用的字体、颜色、几何、动效、焦点和控件行为合同。
**Independent Test**: 在真实共享组件和 mock 陈列页中检查 Button、Input、Select、Switch、Tabs、Dialog 的适用状态；验证亮暗主题、键盘焦点、减少动态效果和既有 API 行为。检查前端定向 Vitest、`bun run typecheck` 与 `quickstart.md` 中的浏览器走查，并将真实结果写入 F1 的 `acceptance.md`。
**Dependencies**: T001。

- [ ] T002 在 F1 的 `specs/<切片>/plan.md` 列出 `apps/screenpipe-app-tauri/components/ui/` 共享组件与相邻字体/焦点调用方，核对 `components/__tests__/` 和 `components/ui/` 中现有相关测试及 fixture；将确需补充的测试范围列入该切片计划，对应 FR-005、FR-010。
- [ ] T003 在 `docs/DESIGN.md` 和 `docs/VISION.md` 更新字体、语义颜色、4/6/8px 圆角、密度、表面、动效和内容规则；保留结构边缘可用直角的例外，并以更新后的规范为准同步 `apps/screenpipe-app-tauri/app/globals.css`、`apps/screenpipe-app-tauri/tailwind.config.ts` 和 `apps/screenpipe-app-tauri/app/layout.tsx`，对应 FR-004、FR-007、SC-002。
- [ ] T004 在 `apps/screenpipe-app-tauri/components/ui/{button,input,select,switch,tabs,dialog}.tsx` 完成共享控件视觉和无障碍状态；保留原有 props、ref、Radix 行为、受控/非受控用法及焦点规则，不引入新的通用业务状态 API，对应 FR-005、FR-008、SC-002。
- [ ] T005 检查并按必要范围修正 `apps/screenpipe-app-tauri/components/ui/{alert-dialog,textarea,label,checkbox,validated-input,validated-textarea,model-picker,popover,dropdown-menu,context-menu,tooltip,card}.tsx`、`apps/screenpipe-app-tauri/components/ui/codeblock.tsx`、`apps/screenpipe-app-tauri/components/markdown/code-block.tsx` 和 `apps/screenpipe-app-tauri/components/file-viewer.tsx`；保留业务错误语义、代码字体、平台原生 select 兼容与现有调用方，对应 FR-004、FR-005、FR-008。
- [ ] T006 在 `apps/screenpipe-app-tauri/app/dev/ui-controls/page.tsx` 增加仅开发 mock 可见的共享控件陈列，并在 `apps/screenpipe-app-tauri/components/__tests__/ui-controls-contract.test.tsx` 加入使用合成状态的合同检查；页面不得请求后端、保存状态或进入正式产品导航，对应 FR-005、FR-008、SC-002。
- [ ] T007 在 F1 的 `apps/screenpipe-app-tauri/components/__tests__/` 与 `components/ui/` 更新按 T002 确认需要的 token、控件状态和减少动态效果回归；执行定向 Vitest、`bun run typecheck` 和 `quickstart.md` 中的浏览器 mock 检查，保存同路由/视口/主题的改前后截图，并将命令、测试数、字体状态和限制写入 F1 的 `acceptance.md`，对应 FR-005、FR-010、SC-002、SC-005。

## Phase 3: User Story 1 - 在一套稳定工作区中完成日常任务 (Priority: P1)

**Goal**: 保持统一主工作区；仅在确实需要时显示可收起的局部上下文面板。
**Independent Test**: 走查主导航、Home、Settings 与适用的聊天、活动、会议、Pipes、连接页面。宽窗口收起后主内容扩展，再展开恢复相同对象和内容；900×720 窄窗可从页头打开浮层，关闭按钮与 Escape 均能关闭并把焦点还给触发按钮。面板开合不新增请求、API、布局设置或持久化。
**Dependencies**: T001–T007（F1 先稳定；本故事按 F2、F3–F6 顺序实现）。

- [ ] T008 [US1] 在 `apps/screenpipe-app-tauri/components/__tests__/sidebar-nav-list.test.tsx`、`apps/screenpipe-app-tauri/components/workflows/workspace-width.test.tsx` 和 `apps/screenpipe-app-tauri/components/app-sidebar.window-drag.test.tsx` 更新主外框与导航回归；验证 Home/Settings 仍各自拥有当前侧栏内容、既有宽度/顺序/隐藏/折叠偏好、拖拽区和 Workflows 切换，对应 FR-002、FR-003、FR-008、SC-001。
- [ ] T009 [US1] 在 `apps/screenpipe-app-tauri/app/(main)/{layout.tsx,home/page.tsx,settings/page.tsx}` 和 `apps/screenpipe-app-tauri/components/{app-sidebar.tsx,sidebar-nav-list.tsx,sidebar-footer.tsx,chat-sidebar.tsx}` 整理主外框与导航层级；保留单 portal 槽和 Home/Settings 现有内容所有权，不新增全局布局切换，对应 FR-002、FR-003、FR-008、SC-001。
- [ ] T010 [US1] 在 `apps/screenpipe-app-tauri/components/chat/` 及 `apps/screenpipe-app-tauri/components/standalone-chat.tsx` 为 Ask/聊天加入当前上下文面板的折叠/展开入口与呈现；保留草稿、流式会话、当前对话和引用，并复用页面已取得的数据，对应 FR-003、FR-008、FR-012、SC-006。
- [ ] T011 [P] [US1] 在 `apps/screenpipe-app-tauri/components/rewind/`、`apps/screenpipe-app-tauri/components/activity-ledger.tsx` 和对应的 `apps/screenpipe-app-tauri/components/rewind/**/__tests__/` 为所选活动详情实现可收起上下文；收起后保留选中记录，保留时间线、画布的结构直角和现有原生边界，对应 FR-003、FR-008、FR-012、SC-006。
- [ ] T012 [US1] 在 `apps/screenpipe-app-tauri/components/meeting-notes/` 为会议详情和相关转录/聊天实现可收起上下文；恢复同一会议和滚动位置，不改变录音、日历、转录或分享行为，对应 FR-003、FR-008、FR-012、SC-006。
- [ ] T013 [P] [US1] 在 `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` 与实际 Pipes 任务详情调用方加入可收起详情；保持当前选择、配置、运行/暂停/取消语义，不自动选择或执行任务，对应 FR-003、FR-008、FR-012、SC-006。
- [ ] T014 [P] [US1] 在 `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` 与相关连接详情调用方加入按需的可收起上下文；沿用当前连接数据，保持授权、断开、深链返回与失败恢复行为，对应 FR-003、FR-008、FR-012、SC-006。
- [ ] T015 [US1] 为 F3–F6 实际采用面板的页面增加组件级开合与焦点回归，测试放在对应页面现有 `__tests__/` 或 `components/__tests__/`；覆盖宽窗主栏扩展与选择保留、窄窗默认收起、按钮打开、关闭按钮/Escape 关闭和焦点归还，对应 FR-012、SC-006。
- [ ] T016 [US1] 按 `apps/screenpipe-app-tauri/README.md` 中的浏览器 mock 流程对 Ask、活动、会议、Pipes、连接逐页截取改前后证据；使用合成 fixture 验证 1440×900、1024×768、900×720 及 640×720 压力视口，结果和未检查平台记录在对应 `acceptance.md`，对应 FR-010、SC-005、SC-006。

## Phase 4: User Story 2 - 一眼区分内容、操作与运行状态 (Priority: P1)

**Goal**: 让控件反馈、选中状态、等待、失败和减少动态效果保持清晰一致。
**Independent Test**: 对实际被修改的共享和页面自定义控件逐一检查 hover、pressed、focus-visible、disabled、selected、loading、error 及减少动态效果；状态同时有可见文字、形状或图标，不只靠颜色或动画。
**Dependencies**: T002–T007；US1 中共用源码变更先由同一实施者完成或明确文件所有权，避免并行编辑。

- [ ] T017 [US2] 在 `apps/screenpipe-app-tauri/components/__tests__/reduced-motion.test.ts`、`apps/screenpipe-app-tauri/components/__tests__/dialog-motion.test.tsx`、`apps/screenpipe-app-tauri/components/__tests__/sidebar-contrast.test.ts` 及本轮受影响页面测试中补足状态回归；检查 reduced-motion 下完成事件和等待/关闭流程仍结束，对应 FR-005、FR-008、SC-002。
- [ ] T018 [US2] 在 `apps/screenpipe-app-tauri/components/chat/` 与 `apps/screenpipe-app-tauri/components/meeting-notes/` 整理页面自定义操作、选中、等待和失败反馈；保留取消/恢复入口、部分结果、来源与真实错误，不为动效卸载会话或重建组件，对应 FR-005、FR-008、SC-002。
- [ ] T019 [P] [US2] 在 `apps/screenpipe-app-tauri/components/rewind/`、`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` 与 `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` 整理页面自定义控件的焦点、禁用、执行、失败和空数据反馈；保持录制暂停、OS 授权、Pipe 与连接的业务状态源不变，对应 FR-005、FR-008、SC-002。
- [ ] T020 [US2] 检查 `apps/screenpipe-app-tauri/components/` 中本轮触及的纯图标按钮、关闭入口与表单错误关联；补全真实调用方的 accessible name、`aria-expanded`/`aria-controls` 或 `aria-describedby`，并在对应组件测试中验证键盘顺序和弹层焦点归还，对应 FR-005、FR-008、SC-002。
- [ ] T021 [US2] 按 `specs/008-uiux-design-system-refresh/quickstart.md` 对本故事实际改动运行定向 Vitest、`bun run typecheck` 和浏览器 mock；验证亮暗主题、hover/pressed/focus/disabled/error、reduced-motion 与键盘场景，并将截图、命令和结果记入实施切片的 `acceptance.md`，对应 FR-010、SC-002、SC-005。

## Phase 5: User Story 3 - 长时间阅读和扫描数据 (Priority: P2)

**Goal**: 让正文、标题与技术数据采用清楚的字体角色，页面只保留帮助用户理解和行动的文字。
**Independent Test**: 以同一批真实组件/合成 fixture 检查聊天、活动、会议和设置中的长短文字、空状态、错误恢复、来源及技术标识；确认不重复标题已表达的信息，也未删去权限、隐私、后果或恢复说明。
**Dependencies**: T002–T007；若页面仍在 US1 或 US2 修改，先按文件所有权顺序合并其改动。

- [ ] T022 [US3] 在 `apps/screenpipe-app-tauri/components/chat/`、`apps/screenpipe-app-tauri/components/standalone-chat.tsx` 与 `apps/screenpipe-app-tauri/components/chat-sidebar.tsx` 按标题/正文/技术数据字体角色整理聊天层级与重复文案；保留来源、Provider 错误和必要恢复说明，对应 FR-007、FR-008、SC-002。
- [ ] T023 [US3] 在 `apps/screenpipe-app-tauri/components/activity-ledger.tsx`、`apps/screenpipe-app-tauri/components/rewind/` 与 `apps/screenpipe-app-tauri/components/meeting-notes/` 优化活动和会议长内容的层级、换行、截断及必要标签；保留时间、来源、隐私、权限和空/错/暂停状态差异，对应 FR-007、FR-008、SC-002。
- [ ] T024 [P] [US3] 在 `apps/screenpipe-app-tauri/app/(main)/settings/page.tsx` 与本轮实际纳入的 `apps/screenpipe-app-tauri/components/settings/` 分区中整理分组和说明文案；重复信息按合同删减，设置后果、平台差异、权限和保存错误必须仍能理解，对应 FR-007、FR-008、SC-002。
- [ ] T025 [US3] 在 `apps/screenpipe-app-tauri/components/__tests__/` 更新与所改页面匹配的长中文、长英文、URL、字号和空/错状态回归；用浏览器 mock 检查指定视口的换行、截断、阅读层级和横向溢出，并将证据写入对应 `acceptance.md`，对应 FR-007、FR-010、SC-002、SC-005。

## Phase 6: User Story 4 - 按语义识别图标和服务 (Priority: P2)

**Goal**: 通用动作图标与第三方品牌标志各自表达正确含义，并能通过辅助技术识别图标按钮。
**Independent Test**: 走查主要导航、核心操作和连接目录；确认通用动作使用 Lucide、品牌身份使用现有本地资产或逐项核验后的 Simple Icons 图形，品牌不代表连接状态，纯图标操作有可访问名称。
**Dependencies**: T003、T004；连接目录涉及的共享文件完成 US1/T014 后再修改。

- [ ] T026 [US4] 为 `apps/screenpipe-app-tauri/components/` 中本轮实际触及的通用导航和操作图标统一复用已有 `lucide-react` 语义；保留图标尺寸/描边一致性，并为纯图标控件提供可见焦点和可访问名称，对应 FR-006、FR-008、SC-002。
- [ ] T027 [US4] 在 `apps/screenpipe-app-tauri/components/settings/tool-logos.tsx`、`apps/screenpipe-app-tauri/components/connected-share-app-icon.tsx` 与 `apps/screenpipe-app-tauri/public/images/` 只为缺失的品牌身份补充素材；记录每个素材的固定来源版本、许可/品牌要求和回退，不新增整包 Simple Icons 运行依赖或 CDN 请求，对应 FR-006、FR-008、SC-002。
- [ ] T028 [US4] 在 `apps/screenpipe-app-tauri/components/settings/__tests__/integration-icon-keys.test.ts` 和连接目录现有测试中检查品牌身份与连接状态分离、缺失素材回退及纯图标操作名称；执行对应浏览器 mock 视觉检查，并将证据记入 F6b 的 `acceptance.md`，对应 FR-006、FR-010、SC-002、SC-005。

## Phase 7: 收尾与跨工作区验收（F8–F9）

- [ ] T029 在 `apps/screenpipe-app-tauri/components/workflows/`、`packages/workflows-ui/` 与 `apps/screenpipe-workflows-web/` 核对 F1 设计角色在桌面与独立 Web 消费者中的边界；需要修改共享实现时先验证所有相关消费者并记录到独立 F8 `specs/<切片>/acceptance.md`，不得借视觉改造改变执行、存储或来源协议，对应 FR-008、FR-009、FR-010。
- [ ] T030 在 `apps/screenpipe-app-tauri/app/notification-panel/layout.tsx`、`apps/screenpipe-app-tauri/app/shortcut-reminder/layout.tsx`、`apps/screenpipe-app-tauri/components/browser-sidebar.tsx` 和 `apps/screenpipe-app-tauri/components/shortcut-guide.tsx` 仅按实际差异完成独立窗口 F9 核对；若改动影响 WebView、原生焦点、透明背景、窗口尺寸或快捷键，按 `docs/TESTING.md` 与 `docs/macos-dev-builds.md` 使用官方原生入口验收并写入独立 acceptance，对应 FR-008、FR-010、SC-005。
- [ ] T031 对完成的实施切片逐项核对 `specs/008-uiux-design-system-refresh/spec.md`、各切片的 `plan.md`、`tasks.md`、`acceptance.md` 和 `quickstart.md`；保留每轮基线、调用方、实际测试数、亮暗主题/视口截图、未跑平台与剩余风险，不把 mock 或静态检查描述成真实 App 证据，对应 FR-009、FR-010、SC-003、SC-005。
- [ ] T032 检查全部改动仍保留现有路由、主题/字号/侧栏设置、功能、录制与用户控制、隐私、权限、数据完整性及本地 AI 合同；确认没有新的全局布局偏好、API、数据迁移、额外依赖或虚构统计，并把发现的问题回写相关规格后再结束，对应 FR-002、FR-008、FR-009、SC-001、SC-003、SC-004、SC-006。

## Dependencies & Execution Order

```text
T001 → T002–T007 (F1)
       ├─→ T008–T009 (F2 shell)
       │   ├─→ T010 (F3 Chat/Ask)
       │   ├─→ T011 (F4 Activity/Rewind)
       │   ├─→ T012 (F5 Meetings)
       │   └─→ T013–T014 (F6a Pipes, F6b Connections)
       ├─→ T017–T021 (US2 states and interaction)
       ├─→ T022–T025 (US3 reading and content)
       └─→ T026–T028 (US4 icons)
F3–F6 panel tasks → T015–T016 (panel behavior and visual verification)
F1 + F2 → T029 (F8 Workflows); affected native edges → T030 (F9 windows)
All completed slices → T031–T032
```

只有不同源码目录且无共享组件所有权冲突的页面切片，才可在各自的独立 SDD 与实现分支中并行。F2 的 `app-sidebar`/portal 和 F1 的共享控件需先稳定；连接品牌图标须等待连接页面布局稳定；会议和聊天共用组件时须明确代码所有权。执行前分别完成该切片规格并记录新基线。

### Parallel execution examples per story

- **US1**：完成 T008–T009 后，T010、T011、T012、T013、T014 可在各自独立 SDD/worktree 中并行；若实际调用方显示共用组件或 fixture，先拆分写入集合再启动并行工作。T015–T016 在各面板实现后验证。
- **US2**：先完成 T017 的回归范围，再可并行 T018 与 T019；T020 涉及的纯图标控件或表单若与前两项共享文件，则排在相关改动之后。T021 最后验收。
- **US3**：完成 T025 中需新增的回归 fixture 后，T022、T023、T024 可在聊天/活动会议/设置目录分离且各自规格已建立时并行；T025 的最终浏览器检查在实现后完成。
- **US4**：通用操作图标与连接品牌素材可能改到同一组件或页面，默认顺序执行 T026–T028；只有路径经基线复核证明互不相交时才拆分并行。

## Implementation Strategy

建议先做 F1，再以 **F2 + F3（Ask/聊天）** 作为最小可评审交付：先确认共享规范和主骨架，再验证右侧上下文面板的折叠、恢复、窄窗浮层、键盘关闭与焦点归还。该 MVP 不包含全站视觉改造，也不把 A/B/C 变成用户切换项。完成并评审后，再按 US1 中其他页面、US2、US3、US4 以及 F8–F9 逐步推进；每个实施切片单独建 SDD 和 acceptance。

## Requirement Coverage

| 需求/验收项 | 主要任务 | 验证证据 |
|---|---|---|
| FR-001、FR-009、FR-010 | T001、T031 | 每个实施切片自己的 `plan.md` 与 `acceptance.md` |
| FR-002、FR-003、SC-001 | T008–T009 | 导航与布局回归、Home/Settings/Workflows 浏览器走查 |
| FR-012、SC-006 | T010–T016 | 组件级面板状态测试、宽窄窗口焦点与内容保留截图 |
| FR-004、FR-005、SC-002 | T002–T007、T017–T021 | 定向 Vitest、类型检查、键盘/主题/reduced-motion 浏览器证据 |
| FR-006 | T026–T028 | 图标来源与许可记录、连接目录测试和视觉证据 |
| FR-007 | T003、T022–T025 | 字体/长文/文案层级走查及合成 fixture 证据 |
| FR-008 | T004–T005、T009–T014、T018–T020、T022–T024、T029–T032 | 受影响调用方与原有行为定向回归 |
| SC-003、SC-005 | T007、T016、T021、T025、T028–T031 | 分切片规格及实际 acceptance 证据 |
| SC-004 | T003–T006、T029–T032 | diff 与依赖审查；确认不引入计划外运行行为 |

## Blocked & Remaining Work

- 当前没有产品实现任务已执行；本清单不表示 UI/UX 验收通过，也不授权开始实现。
- 每个 F1–F9 切片在执行前仍需选择、缩小范围，按其所述单独创建 SDD 产物并核对最新基线。按本路线图顺序，F1 是后续首个建议切片；F1 完成并评审后，再推进 F2 和具体页面切片。
- 每个实施切片的测试数量、跨平台结果、原生结果、视觉证据与尚未处理的问题，均待实际运行后填入各自 `acceptance.md`；当前状态为 not-run。
