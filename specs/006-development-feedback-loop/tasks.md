# Tasks: 浏览器开发反馈循环

**Input**: [spec.md](spec.md)、[plan.md](plan.md)、[research.md](research.md)、[quickstart.md](quickstart.md) 与本轮评估报告。
**代码基线**：`01e9093478ebdda5f04c244419788899e24b9e2e`（本次复核时的 `Master-2`）。T001 核对实施时的源码与工作区状态。

## Format & Evidence

- `[P]` 只用于无未完成依赖、且文件与状态互不冲突的任务。
- `acceptance.md` 按 A-UI、A-SCENARIO、A-IPC、A-MODE、A-DOC 分节记录，写入串行。T020 完成适用验证后由 T021 汇总实测结果。
- 任务勾选表示该项工作完成。功能验收以实际检查结果为准。
- 下列命令供 006 实施阶段使用。本次文档修订只做静态核对，所有实施任务保持未勾选。

## Phase 1: 范围与前置条件

- [ ] T001 核对基线与调用方。从 006 worktree 运行 `git status --short --branch`、`git rev-parse HEAD` 和 `git merge-base --is-ancestor 01e9093478ebdda5f04c244419788899e24b9e2e HEAD`。对照基线到实际 HEAD 及当前工作区的相关源码 diff，核对 `apps/screenpipe-app-tauri/lib/dev/` 的模式门控、store load 和默认兜底，及 `use-settings.tsx`、preset/connection resolver、Chat/每日总结的实际调用。允许在基线之后实施。若祖先关系或接口不符，先对照正确的集成基线并同步修订规约。实施时创建 `specs/006-development-feedback-loop/acceptance.md`，在 A-DOC 记录实际 SHA、diff、祖先检查及影响。`research.md` 的历史行号不可当作当前版本证据。（FR-009）
- [ ] T002 [P] 只读核对 `001 T003` 的正式 fixture。在共同基线和 006 的实际 HEAD 用 `git ls-tree <版本> -- specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 核对。以提交树为准，工作区文件或索引状态不足以证明已交付。把可用版本或缺失状态交给 T009/T010 记录到 A-SCENARIO。缺失只阻塞共享 fixture 绑定，不读取或复制其他 worktree 的 WIP。（FR-003；SC-001）
- [ ] T003 [P] 新建 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts`，使用 `AGENTS.md` 规定的两行源码 header，新增注释用中文。先用现有实现验证同一路径重复 `plugin:store|load` 取得同一 resource ID，再验证读写。执行 `cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts`，确认匹配用例数大于 0 且通过。后续命令须在此文件创建后执行。依赖/文件未就绪和 0 个匹配用例均不能记录为功能通过。（FR-001；SC-001）

## Phase 2: User Story 1 - 修改页面后直接看到反馈 (Priority: P1)

**Goal** — 在浏览器以有限的 Provider 场景操作生产组件，验证完整 Settings 种子和同文档编辑。

**Independent Test** — 打开 `?mockProvider=none` 等场景，观察“仅浏览器模拟”提示，再检查读写、`store://change` 与 T008 的定向 Vitest。使用 [quickstart.md](quickstart.md) 的场景 URL，T010 可先验证 006 自有输入。

- [ ] T004 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` 定义 `BrowserDevProviderScenario` 与纯函数 `parseProviderScenario(value: string | undefined)`。合法 ID 保持 `none | legacy-cloud | stale-preset | valid-local | valid-local-auth-failure | valid-local-timeout | valid-local-unavailable`。缺省表示无覆盖，未知值产生明确的未知场景状态。只接收白名单 ID，保留 `parseScenario` 对 `ready/empty/backend-error` 的语义。（FR-002、FR-006；SC-003）
- [ ] T005 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` 接线。仅在 mock 模式读取 `mockProvider`，仅有效 ID 经 `lib/dev/browser-tauri-mock.ts` 的 `BrowserIpcMockOptions.providerScenario` 启用覆盖。沿现有 runtime 入口提供最小可见提示，显示“仅浏览器模拟”与当前场景，未知 ID 显示未知状态且无覆盖。保留现有 `screenpipeWebDev` dataset 和日志，复用同一提示显示 T007 的存储降级。提示随当前文档只安装一次，live 或 packaged 均不显示。（FR-006、FR-007；SC-001、SC-003）
- [ ] T006 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 延迟加载 `createDefaultSettingsObject()` 取得完整 Settings，按场景覆盖指定字段。同一 store path 共享初始化 promise 与 resource ID，种子只应用一次。`none` 使用当前组件可消费的未配置项。`legacy-cloud` 使用无真实凭据的旧 Cloud 输入，`stale-preset` 使用确实查不到的 active ID，保留可对照的其他 preset。`valid-local` 使用虚构 `aiConnections`、`openai-completions`、文档保留域名 `https://provider.example.invalid/v1`、空 key、显式启用的模型，并让 preset 的 `connectionId`、`model` 对应该连接与模型。三种故障复用有效绑定，只改合成执行结果。调用生产 `resolvePresetConnection` / `resolveActiveAiPreset` 验证输入形状，不复制产品规则。每日总结在 `001 T024` 交付前只验收 memory settings/cache UI；交付后另按 T010/T015 在虚构数据目录与合成 Pi IPC/事件上复验生产组件。（FR-002、FR-003、FR-007；SC-001）
- [ ] T007 [US1] [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 约束场景存储。仅临时写入 `ACTIVE_AI_PRESET_STORAGE_KEY` 及当前场景日期经 `dailySummaryCacheKey` 得到的精确摘要键，首次改写前区分已有值与缺失。同文档导航、保留文档的返回和 HMR 不重装或覆盖编辑；完整刷新按当前 query 新建内存。捕获 `pagehide`：文档不进入 BFCache 时恢复原值/缺失状态，`persisted` 为 true 时保留当前文档。storage 读、写或恢复抛错时保留内存预览并经 T005 提示，不清空整个 origin；不承诺浏览器异常终止后的恢复。`plugin:store|save`、`plugin:store|reload` 继续 no-op。（FR-007；SC-001）
- [ ] T008 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` 与 `lib/dev/browser-tauri-mock.test.ts` 验证完整种子、并发 load 共享同一初始化、重复 load 返回同一 resource ID、同文档读写/`store://change`、刷新按 query 重种子、`pagehide` 普通关闭精确恢复且 BFCache 保留、storage 缺失/抛错降级、提示可见。测试有效 local 和故障变体通过生产 `resolvePresetConnection`、无效 active ID 通过当前 resolver 结果。总结预览只检查缓存键/UI，不调用实际 Pi/data-dir 运行路径；001 T024 交付后，合成浏览器复验另列于 T010/T015。按 [quickstart.md](quickstart.md#前端合同测试) 运行定向 Vitest，记录匹配数、耗时和结果于 A-SCENARIO。旧样本留在评估报告。（FR-002、FR-003、FR-007；SC-001）
- [ ] T009 [US1] 条件绑定 001 fixture。T002 确认可用后，以该提交的 `specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 为输入，在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 仅绑定当前场景所需的 case。A-SCENARIO 记录 fixture 源提交、`git rev-parse <版本>:<path>` 得到的 blob SHA、每个 `sourceCaseId → mockProvider ID` 及映射理由。若有效本地与 BYOK-compatible 为不同 case，逐一说明选用或延后，避免无说明合并。沿用 T004 的场景 ID，生产规则由生产代码执行。缺正式 fixture 时保持本任务 blocked，保留 T006 自有合成输入。变更绑定后复跑受影响检查。（FR-003；SC-001）
- [ ] T010 [US1] 按 [quickstart.md](quickstart.md) 用 `dev:web` 验收 `none`、`legacy-cloud`、`stale-preset`、`valid-local`；检查 Settings 和 Chat。`001 T024` 交付前每日总结限 cache/settings 预览；交付后另用虚构数据目录、合成 Pi IPC 与事件复验生产组件的按次同意、取消和重试，禁止启动真实 Pi 或读取录制数据。记录输入来源、可见提示、同文档路由/编辑/刷新、未遮挡的改前改后截图，以及一次真实组件保存到同文档 DOM 更新的 HMR 样本。旧 Cloud 修复、失效项修复/Chat 选择及总结产品合同分别按 `001 T014`、`T014/T015`、`T024` 的交付验收。T009 未就绪时仅共享 fixture 对照受阻。（FR-001–FR-003、FR-007；SC-001）

## Phase 3: User Story 2 - 模拟边界明确，不把空响应当成功 (Priority: P1)

**Goal** — 对 opt-in 场景中实际依赖但未模拟的操作明确报错。使用现有 `agent_event` 合同模拟成功、故障与取消，受检操作的真实分析请求数为 0。

**Independent Test** — 用 006 自有输入验证状态读取、成功、三类故障、取消和未模拟操作。核对原事件消费者可读取合成结果，并对受检操作同时观察 IPC 调用边界和浏览器出站。每日总结在 `001 T024` 交付后，用 browser mock 的虚构数据目录和合成 Pi IPC/事件复验生产组件；不启动真实 Pi 或读取录制数据。

- [ ] T011 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 为有效 Provider mock 场景实现局部显式拒绝。按 `lib/utils/tauri.ts`、Chat hooks/`components/standalone-chat.tsx`、每日总结、Settings/entitlement 调用点核对未支持操作，例如 `pi_update_config`、`pi_steer`、`pi_set_model`、`pi_set_thinking_level`，以及 `@tauri-apps/plugin-http` 实际使用的各阶段命令（包括 `plugin:http|fetch`）。在调用边界记录命令与非敏感参数摘要、抛出明确的“此浏览器场景未模拟”错误，并用开发者可见的控制台提示说明失败操作；不得记录 endpoint 凭据、消息正文或 token。排除 T012 支持的命令及已有 `pi_pending`、Pi 扩展包 list/install/remove 等内存分支。A-IPC 记录最终拒绝清单及调用方，T013 逐条覆盖。其余能力维持普通 mock/live 和默认 IPC 兜底。（FR-004；SC-002）
- [ ] T012 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 实现页面内、按 sessionId 隔离的合成会话。按生成绑定返回 `PiInfo`（`pi_start`、`pi_info`、`pi_stop`、`pi_stop_if_idle`）及请求 ID 字符串（`pi_start_and_prompt`、`pi_prompt`），不返回误导性 accepted/成功值。`pi_info` 区分未启动、运行/忙和停止；成功 start/prompt 提供生产 Chat 需要的运行标志。`pi_request_state` 返回无负载成功，并按生产消费者使用的 `response/get_state` 形状另发状态事件。成功结果通过 `agent_start`、assistant `message_update/text_delta`、`message_end`、`agent_end` 顺序呈现，最终 assistant 内容可由 Chat 和每日总结读取；故障使用现有 error 字段和终止事件。显式 sessionId 原样使用，支持可空 ID 的命令沿用原生 `"chat"` 默认。`pi_abort_active` 只取消当前轮次、保留可用会话，`pi_abort` 覆盖调用方的会话中止，`pi_stop` 停止会话，`pi_stop_if_idle` 保留 busy 会话。按轮次使取消、重试或停止前的待投递结果失效，保留最小合成调用记录。无需真实 Pi、文件或 Provider 执行。（FR-005；SC-002）
- [ ] T013 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` 逐条验证 T011 拒绝清单，检查既有内存分支仍工作。覆盖四种合成结果及事件顺序、显式和默认 sessionId、typed 状态、`get_state` 事件、活动轮取消后可再发起、busy/idle 停止、多 session 交错、重复调用与新文档重建。取消或停止后旧结果计数为 0，且不能污染重试。验证 mock IPC 未委托真实 native HTTP，若路径会调用浏览器原生 fetch，则以测试替身观测并拦截直连尝试。IPC 测试记录于 A-IPC，浏览器出站证据另由 T015 提供。无需等待 T009。（FR-004、FR-005；SC-002）
- [ ] T014 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` 覆盖 `mockProvider` 缺省、未知 ID 和有效 ID 下的可见提示及注入行为。确认未知 ID 不改 store，普通 `ready/empty/backend-error` 行为照旧，同一文档重复安装只有一个提示，live 与非 browser dev 构建均不读取该参数。运行 `bun x vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts`，记录实际用例数与结果于 A-MODE。（FR-006；SC-003）
- [ ] T015 [US2] 按 [quickstart.md](quickstart.md#局部显式失败与出站请求) 验收浏览器。先验证网络观察可用，再走合成 Chat、取消与未模拟路径；另在 AI Settings 的 AI Connections 发现模型操作检查 Tauri HTTP fail-closed。A-IPC 记录运行时拒绝清单、调用方与非敏感命令摘要，敏感 token/endpoint/key/message 一律不记。A-IPC/A-MODE 分别记录模拟 engine 处理和浏览器出站。零请求断言由调用边界与浏览器出站双观测确认，涵盖真实 engine 分析端点、Provider/gateway、账号刷新请求和被拦截尝试；排除 Next/HMR 静态资源。仅 DevTools 空记录或 IPC ledger 不足以证明为零，观测失效或覆盖不全时记 `not-run`。不启动真实 engine 或 Provider。核对 live/packaged 门控。`001 T024` 对应实现交付后，用虚构数据目录、合成 Pi IPC/事件复验总结组件；不启动真实 Pi、不读取录制数据。其余产品断言未交付时标 pending，006 合成会话验收照常执行。（FR-004–FR-006；SC-002、SC-003）

## Phase 4: User Story 3 - 为改动选择合适的验证层 (Priority: P2)

**Goal** — README 给出按改动选择入口的命令梯度，标明每层证据和 001 责任归属。

- [ ] T016 [US3] 在 `apps/screenpipe-app-tauri/README.md` 的 `## fast browser UI development` 段后补命令梯度。UI 用 `dev:web`，React 合同用 `test:watch`/定向 Vitest，真实引擎 HTTP/WS 页面用 `dev:web:live`，Rust 用官方 `test:tauri`/`dev:tauri`，Pi E2E 用本地版 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` 后复用同版本 binary，TCC/capture 走签名 App。记录 binary 对应的源码、前端产物和构建设置，相关改动后重新构建。原生入口使用官方队列并遵守生产 recorder 边界。
- [ ] T017 [US3] 在 `apps/screenpipe-app-tauri/README.md` 补 `mockProvider` 场景表，列出 ID、可观察状态、输入出处及产品依赖。写明未知提示、同文档保留、刷新重建和 live/packaged 门控；每日总结在 `001 T024` 交付前仅预览 cache/settings，交付后可用虚构数据目录和合成 Pi IPC/事件复验按次同意、取消与重试，不调用真实执行路径。说明 `dev:web:live` 仍 mock Tauri IPC/store，当前默认 launcher 的目录/端口清理不足以证明重启持久性；隔离与保留数据重启能力见 `001 T011`。
- [ ] T018 [US3] 按 [plan.md](plan.md#001-责任归属) 核对 `001 T002/T003`、`T011`、`T014/T015`、`T017`、`T024`、`T033–T035` 的独立验收范围。静态核对 README 命令与 Quickstart 路径，执行 `git diff --check` 并写 A-DOC。

## Phase 5: 收尾与交付

- [ ] T019 核对 `spec.md`、`plan.md`、`tasks.md`、`quickstart.md` 与实际实现。范围变化要同步规格并保留决策理由，在 `acceptance.md` A-DOC 登记差异。（FR-009；SC-004）
- [ ] T020 运行 [plan.md](plan.md#validation-plan) 的全部适用检查和差异核对。只复用版本、相关 diff 与环境相符的本轮真实结果，否则重跑对应命令。若另有授权开 PR，按仓库要求先运行相关本地 eval，将精确命令与结果写入 PR 正文。原生构建、签名、Pi/WDIO、TCC 与真实 capture 由所属规格执行。（SC-001–SC-004；A-UI/A-SCENARIO/A-IPC/A-MODE/A-DOC）
- [ ] T021 在 T020 后汇总 `specs/006-development-feedback-loop/acceptance.md`。按分节记录环境、代码 SHA、相关未提交 diff、精确命令、匹配用例数、退出状态、截图位置和证据限制。分别列出工具、共享 fixture 与产品断言的 passed / failed / blocked / not-run。提交与推送按用户后续授权执行。（FR-009；SC-001–SC-004）

## Dependencies & Execution Order

```text
T001 → T003 → T004 → T005 → T006 → T007 → T008 → T010 → T011 → T012 → T013 → T014 → T015
T001 → T002 →（若已交付）T009；T008 → T010（先验收 006 自有输入；T009 就绪后增加共享 fixture 对照）
T004 → T016 → T017                       （README 可与核心实现并行起草）
T015 + T017 → T018 → T019 → T020 → T021
```

- T002 与 T003 在 T001 后可以并行。T008 后若 fixture 已就绪，按同一文件所有权先完成 T009 与受影响检查。若未就绪，T010–T015 仍执行自有输入路径。后续 fixture 交付时复核 T002，再在相关文件空闲时执行 T009 并补共享证据。
- `browser-runtime.ts` 由 T004→T005 串行修改。`browser-tauri-mock.ts` 由 T005→T006→T007→T011→T012 串行修改，T009 按上述条件插入。测试文件 `browser-tauri-mock.test.ts` 为 T003→T008→T013，`browser-runtime.test.ts` 为 T008→T014。
- README 由 T016→T017 串行编写，T018 在实现和说明均就绪后核对。`acceptance.md` 同一时间只有一个任务写入。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T003、T010 | T010 → A-UI |
| FR-002 | T004、T006、T017 | T008、T010 → A-SCENARIO / A-UI |
| FR-003 | T006、T009 | T008、T009（条件）、T010 → A-SCENARIO |
| FR-004 | T011、T012 | T013、T015 → A-IPC |
| FR-005 | T012 | T013、T015 → A-IPC |
| FR-006 | T004、T005、T017 | T014、T015 → A-MODE |
| FR-007 | T006、T007、T017 | T008、T010 → A-SCENARIO / A-UI |
| FR-008 | T016、T017 | T018 → A-DOC |
| FR-009 | T001、T019、T020 | T018–T021 → A-DOC 与各证据分节 |
| SC-001 | T003–T010 | T008、T010 → A-UI / A-SCENARIO |
| SC-002 | T011–T013 | T013、T015 → A-IPC；出站观察不足时记 `not-run`，被拦截尝试计入，调用边界与浏览器出站均须观测 |
| SC-003 | T004、T005、T014 | T014、T015 → A-MODE |
| SC-004 | T016–T021 | T018、T020、T021 → A-DOC |
| US1（P1） | T004–T010 | T008、T010 |
| US2（P1） | T011–T015 | T013、T014、T015 |
| US3（P2） | T016–T018 | T018 |

## Blocked & Remaining Work

1. **共享 fixture 绑定待交付**。设计复核基线的提交树没有 `001 T003` fixture。实施时按 T002 重查。未交付期间，文档列出的 006 自有设置与合成会话场景均可验收，T009 与共享 fixture 对照保持 blocked。
2. **001 产品证据按交付验收**。旧 Cloud、失效选择修复和每日总结的最终交互按相应 001 任务确认。浏览器预览当前实现的结果单列；完整责任映射见 [plan.md](plan.md#001-责任归属)。
3. **原生、Pi、真实 capture 保留在 001**。原生耗时随原本需要的检查记录。006 应用尚未实施，`acceptance.md` 随实施创建。
