# Tasks: 浏览器开发反馈循环

**Input**: `specs/006-development-feedback-loop/` 的 spec、plan、research、quickstart 与本轮评估报告。
**Prerequisites**: `spec.md`、`plan.md`；`research.md`、`quickstart.md` 仅在引用处需要。
**代码基线**: `fa8a724850616eb51128957b62a4896bc1d02eae`（当前 `Master-2`，与 `feature/dev-feedback-evaluation` HEAD 一致）。

## Format & Evidence

- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务。
- 共享文件所有权：`lib/dev/browser-runtime.ts`、`lib/dev/browser-tauri-mock.ts`、`lib/dev/browser-runtime.test.ts`、`lib/dev/browser-tauri-mock.test.ts`、`apps/screenpipe-app-tauri/README.md`、`specs/006-development-feedback-loop/acceptance.md` 各自在同一时间只有一个任务在改；因此这几条任务均不标 `[P]`。
- `browser-tauri-mock.ts` 所有权链为 T005→T006→T007→T011→T012：T005 除 `browser-runtime.ts` 外还要在该文件 `:30` 的 `BrowserIpcMockOptions` 增加字段（只加类型，不实现行为）。
- `acceptance.md` 按 A-UI、A-SCENARIO、A-IPC、A-MODE、A-DOC 分节追加；并行任务只追加自己那一节，不重写他人分节，汇总留给 T020。
- 任务勾选表示该项工作完成；功能验收必须另有实际检查结果，不能由勾选或 `Converged` 推断。
- 本轮**只生成任务**：不运行下列 vitest、不构建原生 App、不启动 Pi/capture、不提交或推送。

## Phase 1: 范围与前置条件

- [ ] T001 核对代码基线与调用方：确认 `git rev-parse HEAD` 等于 `fa8a724850616eb51128957b62a4896bc1d02eae`；确认 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts:24` 的 `parseScenario`、`lib/dev/browser-tauri-mock.ts:757` 的 `plugin:store|load`、同文件 `:1092` 的默认兜底、`lib/hooks/use-settings.tsx:886` 的 `createDefaultSettingsObject` 仍存在且语义未变。`research.md` 抬头记录的 `b4d1c5fa` 是历史基线，引用其行号前按当前 HEAD 复核；把差异写入本文件 `Blocked & Remaining Work` 或 `plan.md`。（FR-009）
- [ ] T002 [P] 审计 001 T003 fixture 的交付状态：在**主 checkout**执行 `git ls-files specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json`，并在本 worktree 执行 `git show HEAD:specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json`。只有文件已被提交且在本 worktree HEAD 中可读，才记为“已进入共同基线”，并记录 commit 与 blob SHA（`git rev-parse HEAD:path`）。未满足时把结论写入 `Blocked & Remaining Work`，令 T009 blocked；不得从主 checkout 复制未跟踪文件、不得从相邻 worktree 导入 WIP、不得自造“等价”输入。（FR-003；SC-001）
- [ ] T003 [P] 新建 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts`（三行源码 header，注释用中文），先写一个基于现有实现的 `plugin:store` 读写合同用例，并执行 `cd apps/screenpipe-app-tauri && bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts` 确认**匹配用例数大于 0 且通过**。该任务完成后，后续任何包含此路径的验证命令才可执行；`Cannot find module` 或 0 个匹配用例不得记为通过或失败。（FR-001；SC-001）

## Phase 2: User Story 1 - 修改页面后直接看到反馈 (Priority: P1)

**Goal**：mock-only 的有限 Provider 场景输入 + 完整 Settings 种子 + 同文档内可编辑状态，全程不构建、不签名、不安装 App。（FR-001–FR-003、FR-007；SC-001）
**Independent Test**：`bun run dev:web` 打开 `?mockProvider=none` 等场景，生产组件渲染并带“仅浏览器模拟”标识；同文档内设置可编辑、`store://change` 触发；运行 T008 的定向 Vitest；不启动 Rust/Pi/真实 Provider。
**Dependencies**：T001、T003；T009 额外依赖 T002 的核验结论。

- [ ] T004 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` 定义并导出有限场景类型 `BrowserDevProviderScenario` 与纯函数 `parseProviderScenario(value: string | undefined)`。合法 ID 固定为 `none | legacy-cloud | stale-preset | valid-local | valid-local-auth-failure | valid-local-timeout | valid-local-unavailable`；未知值返回显式的 `{ kind: "unknown", id }` 状态，**不得回落 `ready`**；只解析白名单字符串，不读取 URL 中的任意 JSON 或 endpoint。保留既有 `parseScenario` 对 `ready/empty/backend-error` 的语义。（FR-002、FR-006；SC-003）
- [ ] T005 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` 接线：仅当 `mode === "mock"` 时从 `window.location.search` 读取 `mockProvider` 并传入 `createBrowserIpcMock`；`live` 不读取、不注入。同一任务在 `lib/dev/browser-tauri-mock.ts:30` 的 `BrowserIpcMockOptions` 增加可选 `providerScenario` 字段，只加类型、不在本任务实现行为。runtime 安装日志与 `document.documentElement.dataset.screenpipeWebDev` 行为不变，不新增 package script，不改 `scripts/dev-web.ts`。（FR-006；SC-003）
- [ ] T006 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 实现场景初始化：延迟 `await import("@/lib/hooks/use-settings")` 后调用 `createDefaultSettingsObject()`（`lib/hooks/use-settings.tsx:886`）取得完整设置基底，**只覆盖场景指定字段**，不提交部分对象；`plugin:store|load`（同文件 `:757`）对同一 path 共享同一个初始化 promise，避免并发创建多个 resource、避免在 runtime 安装前循环导入 Settings。未知场景 ID 不写入任何 store 键，由 T005 的状态显式呈现。场景种子由 006 自有合成输入提供，只覆盖当前 Settings 实际消费的字段，并在页面标注为开发合成数据；T009 接入 001 fixture 后改用其已提交 case，不把 006 合成值表述为 001 的产品语义。（FR-002、FR-003、FR-007；SC-001）
- [ ] T007 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 收窄存储边界：只写 active preset 键（`lib/active-ai-preset.ts` 实际使用的精确键）与本轮 summary cache 键；记录进入前值，页面卸载或显式退出场景时恢复；`localStorage` 抛错/不可用时降级为内存并在页面上可见标注；**不清空整个 origin**。`plugin:store|save|reload` 维持 no-op，并在场景说明中标明“刷新重新种子化，不代表跨重启持久化”。（FR-007；SC-001）
- [ ] T008 [US1] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` 与 `lib/dev/browser-tauri-mock.test.ts` 补测试：已知/未知/缺省 `mockProvider` 解析；默认基底包含 `use-settings` 消费的关键字段；fixture 仅覆盖指定字段；同文档 `plugin:store|set` 触发 `store://change`；刷新按 query 重新 seed；storage 不可用时内存预览仍可用。按 `plan.md` Validation Plan 的 FR-002/FR-003/FR-007 行执行 `bun x vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts lib/ai-preset-deletion.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts`，记录实际匹配用例数与该命令的 wall time；旧基线“46 tests / 3.11s”只作历史参照，不得当作本轮结果或稳定性能承诺。（FR-002、FR-007；SC-001）
- [ ] T009 [US1] （条件任务，依赖 T002）当 T002 结论为“fixture 已进入共同基线”时：从该提交读取 `specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json`，选取 UI 需要的 case，记录 commit、blob SHA、`sourceCaseId`，并映射到 T004 的枚举（不改变枚举 ID）；场景数据只来自该已提交版本。T002 未通过时本任务保持未完成并标 blocked，不复制、不自造等价输入。（FR-003；SC-001）
- [ ] T010 [US1] 执行浏览器验收（实施阶段创建 `specs/006-development-feedback-loop/acceptance.md` 并写 A-UI、A-SCENARIO）：`cd apps/screenpipe-app-tauri && SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web`，依次打开 `?mockProvider=none`、`legacy-cloud`、`stale-preset`、`valid-local`，确认“仅浏览器模拟”标识、生产组件渲染、无 App build；记录一次真实组件保存→DOM 更新的本轮 HMR 样本（文件 mtime 与页面 MutationObserver 时间戳），只作单次观测，不承诺 P95；截图须未被对话框/迁移提示/Next 开发工具遮挡。`legacy-cloud`、`stale-preset` 的最终业务提示依赖 `001 T014`，交付前如实记录当前回退行为并标 pending；T009 未完成时 `valid-local` 只验证 006 自有合成种子与当前代码行为，不冒充 001 case；写入环境、SHA、命令与结果，不预填通过。（FR-001、FR-002、FR-007；SC-001）

## Phase 3: User Story 2 - 模拟边界明确，不把空响应当成功 (Priority: P1)

**Goal**：opt-in 场景内未模拟的 AI/native HTTP 明确失败；合成成功与三类故障经现有 `agent_event` 会话合同投递，取消后不再投递旧结果。（FR-004–FR-006；SC-002、SC-003）
**Independent Test**：在 Provider 场景执行一次受支持路径、一次取消、一次未模拟操作；断言未模拟命令抛可见错误、合成事件 shape 正确、取消后旧事件为 0、无 Provider/网关分析请求。
**Dependencies**：T007（共享 `browser-tauri-mock.ts` 所有权）；T013 依赖 T012；T014 依赖 T005。

- [ ] T011 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 实现**局部** fail-closed：仅当 `providerScenario` 已启用时，对既有前端实际会调用、且未被 T012 接管的 `pi_*` 命令与 Tauri HTTP plugin 多阶段调用抛出含“此浏览器场景未模拟”的可见错误。首批已核实有调用点的命令：`pi_request_state`、`pi_info`、`pi_update_config`、`pi_steer`、`pi_set_model`、`pi_set_thinking_level`、`pi_list_extension_packages`、`pi_install_extension_package`、`pi_remove_extension_package`；HTTP 侧按 `node_modules/@tauri-apps/plugin-http` 的实际命令名逐一核对（如 `plugin:http|fetch`）。实施时以 `lib/utils/tauri.ts` 导出的 `pi*` 包装函数为全集、按 `components/chat/standalone/hooks/` 与 `lib/daily-summary-pi.ts` 的调用点复核，把最终清单写入 `acceptance.md` A-IPC，并在 T013 用例名中逐条对应。**`pi_start`、`pi_start_and_prompt`、`pi_prompt`、`pi_stop`、`pi_stop_if_idle` 及取消类会话命令由 T012 接管，不在本任务抛错范围。** 保留 `:1092` 的默认兜底与 `plugin:*` → `null` 的非目标行为，不引入全局 strict 模式，普通 mock 与 live 行为不变。（FR-004；SC-002）
- [ ] T012 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 实现合成会话：复用 `lib/events/types.ts:81` 的 session envelope 与 `agent_event` 结束顺序；**回显并维护调用方传入的 `sessionId`**（`pi_start` 收到 `null` 时只生成一次并保持；ledger 按 sessionId 索引，支持多 session 交错），接管 `pi_start`、`pi_start_and_prompt`、`pi_prompt`、`pi_stop`/`pi_stop_if_idle` 及取消类命令，提供 `valid-local` 成功及 `valid-local-auth-failure`、`valid-local-timeout`、`valid-local-unavailable` 三种固定失败结果；取消/停止后不再投递该 session 的迟到事件。合成事件与故障结果属 006 自有基础设施，不依赖 001 fixture，产品断言按 T009 状态标 pending；全部只落在内存 ledger，不启动真实 Pi、子进程、文件写入或 Provider 请求。（FR-005；SC-002）
- [ ] T013 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` 补测试：T011 清单内每条未模拟命令被拒绝而非返回 `null`；四种合成结果都用调用方传入的 `sessionId` 回显、事件 shape 正确；取消后旧事件计数为 0；多 session 交错使用不同 sessionId 且互不串扰；重复调用与刷新后按场景重新初始化。网络断言只覆盖“该操作未请求 Provider/model gateway”，排除 Next/HMR 静态资源，不外推到 `dev:web:live` 或 Pi 子进程；合成 token 不得触发账号刷新外呼。这些用例验证 006 自有合成基础设施，不因 T009 blocked 而跳过，也不记作 001 产品断言通过。（FR-004、FR-005；SC-002）
- [ ] T014 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` 补模式隔离回归：`mockProvider` 缺省、未知 ID、普通 `ready/empty/backend-error` 行为不变、`live` 不注入场景、非 mock 构建不读取 query。执行 `bun x vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts`，记录用例数与结果。（FR-006；SC-003）
- [ ] T015 [US2] 执行边界验收并写 `acceptance.md` A-IPC、A-MODE：在浏览器依次操作受支持合成路径、取消路径、未模拟 AI/native HTTP；操作前后记录浏览器网络请求并断言无 Provider/网关分析请求；核对 live/packaged 不因 query 启用场景。`lib/daily-summary-pi.test.ts` 与 `components/rewind/timeline/daily-summary.test.tsx` 仅在 `001 T024` 产品交互已交付时用于核对真实组件，否则只记单元逻辑证据、产品断言标 pending，不记 SC-002 产品通过。（FR-005、FR-006；SC-002、SC-003）

## Phase 4: User Story 3 - 为改动选择合适的验证层 (Priority: P2)

**Goal**：README 给出按改动类型选择验证入口的命令梯度，并写清各层证据边界与 001 责任归属。（FR-008、FR-009；SC-004）
**Independent Test**：静态核对 README 中每条命令在 `apps/screenpipe-app-tauri/package.json` 中存在；`git diff --check` 通过；确认 `001 T011/T033–T035` 文档仍独立。
**Dependencies**：T004（场景 ID 稳定）；T016 → T017 → T018。README 在 T004 完成后可与 Phase 2/3 的实现任务并行，但自身文件必须串行编辑。

- [ ] T016 [US3] 在 `apps/screenpipe-app-tauri/README.md` 的 `## fast browser UI development` 段后补命令梯度：UI/组件 → `dev:web`；React 合同 → `test:watch`/定向 Vitest；真实 HTTP 页面 → `dev:web:live`；Rust → 官方 `test:tauri`/`dev:tauri`；Pi → 一次 `build:tauri:e2e` 后复用同版本 binary；TCC/capture → 签名 App。逐条写明该层能证明与不能证明什么，并说明同版本 E2E binary 需与被测源码对应、前端静态构建变化要重新 build，原生构建只走官方队列且不得干扰生产 recorder；不新增 package script，不改 `scripts/dev-web.ts`。（FR-008；SC-004）
- [ ] T017 [US3] 在 `apps/screenpipe-app-tauri/README.md` 补 `mockProvider` 场景表：ID（并把 `legacy-cloud`、`stale-preset` 对应到规格中的“旧 Cloud”“失效引用”表述）、可观察状态、依赖的 `001 T014`/`001 T024`、未交付时应标的 pending；说明未知 ID 的显式未知状态、刷新重新种子化、live 与 packaged 均不生效；同时注明 `dev:web:live` 仍 mock Tauri IPC，默认 E2E launcher 会清理目录/端口、不能证明重启持久化，这些能力归 `001 T011`。（FR-002、FR-006、FR-008；SC-004）
- [ ] T018 [US3] 核对 `apps/screenpipe-app-tauri/README.md` 每条命令在 `package.json` 中存在、执行 `git diff --check`、确认 `001 T011/T033–T035` 仍保留原所有权与验收门槛，把结果写入 `acceptance.md` A-DOC 分节（并行时只追加本节，不重写 A-IPC/A-MODE）。发现文档与实际命令不符时修正 README，而不是改脚本迎合文档。（FR-008、FR-009；SC-004）

## Phase 5: 收尾与交付

- [ ] T019 核对 `spec.md`、`plan.md`、`tasks.md` 与实际实现一致；范围变化在同轮修订三份文档并保留决策理由，不以缩小规格迁就现状。
- [ ] T020 补全 `specs/006-development-feedback-loop/acceptance.md`：按 A-UI、A-SCENARIO、A-IPC、A-MODE、A-DOC 记录环境、代码 SHA、相关未提交 diff、精确命令、匹配用例数、退出状态与截图位置；passed / failed / blocked / not-run 分开，未测与阻塞不因任务勾选而通过。
- [ ] T021 运行 `plan.md` Validation Plan 的全部适用命令与差异检查；如准备 PR，把精确命令与结果写入 PR 正文。原生构建、签名安装、Pi/WDIO、TCC、真实 capture 不在本轮执行；提交与推送按用户后续授权单独进行。

## Dependencies & Execution Order

```text
T001 ──┬─> T004 ─> T005 ─> T006 ─> T007 ─┬─> T008 ─> T010
       │                                └─> T011 ─> T012 ─> T013 ─> T015
       │                                                      └─> T014 ─> T015
T002 ──┴─> T009 ─────────────────────────────────────────────> T010（绑定未达成则 blocked）
T003 ───────────────────────────────────────────────────────> T008

T004 ─> T016 ─> T017 ─> T018        （与 T006–T015 并行，README 单文件串行）
T019 ─> T020 ─> T021                （所有实施任务之后）
```

- **必须串行**：`browser-runtime.ts`（T004→T005）、`browser-tauri-mock.ts`（T005 加类型→T006→T007→T011→T012）、`browser-tauri-mock.test.ts`（T003→T008→T013）、`browser-runtime.test.ts`（T008→T014）、`README.md`（T016→T017→T018）、`acceptance.md`（分节追加，同一时间只有一个任务在写）。
- **可并行**：T002 与 T003（Phase 1 只读/新建文件，互不冲突）；T016–T018 在 T004 后可与其他实现任务并行。
- **禁止并行**：场景解析与 Settings 初始化（T004/T005 与 T006/T007）共享 `BrowserIpcMockOptions` 合同；合成事件与 fail-closed（T011/T012）共享同一 mock 文件。
- **条件阻塞**：T009 只有 T002 判定 fixture 已进入共同基线时才可执行；否则保持未完成。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T003、T010 | T010 → `acceptance.md` A-UI |
| FR-002 | T004、T006、T008、T017 | T008、T010 → A-SCENARIO / A-UI |
| FR-003 | T006、T009、T010 | T009（或 blocked）、T010 → A-SCENARIO |
| FR-004 | T011 | T013、T015 → A-IPC |
| FR-005 | T012 | T013、T015 → A-IPC |
| FR-006 | T004、T005、T014、T017 | T014、T015 → A-MODE |
| FR-007 | T006、T007、T008、T010 | T008、T010 → A-SCENARIO |
| FR-008 | T016、T017 | T018 → A-DOC |
| FR-009 | T001、T018、T019 | T018 → A-DOC；T019 一致性核对 |
| SC-001 | T004–T010 | A-UI / A-SCENARIO |
| SC-002 | T011–T013 | A-IPC |
| SC-003 | T004、T005、T014 | A-MODE |
| SC-004 | T016–T018 | A-DOC |
| US1（P1） | T004–T010 | T008、T010 |
| US2（P1） | T011–T015 | T013、T014、T015 |
| US3（P2） | T016–T018 | T018 |

## Blocked & Remaining Work

1. **T009（001 fixture 绑定）— blocked/pending**：`specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 目前仍是主 checkout 的未跟踪文件，未进入本 worktree 或共同基线。T002 未判定通过前，T009 不得执行，T010 中依赖 fixture 的场景只能用 `none` 等自有输入，相关产品断言标 pending。下一步：等 001 T003 正式提交后重新核验并固定 commit/blob SHA。
2. **001 产品行为 — blocked**：`legacy-cloud`、`stale-preset` 的最终修复提示依赖 `001 T014`；每日总结 consent/取消/重试依赖 `001 T024`。未交付时只验证 006 的场景初始化、完整种子、未模拟边界与合成事件基础设施，不记产品验收通过；合成事件与故障结果不因这些产品交付缺失而阻塞。
3. **原生、Pi、capture — not-run**：006 不运行 `test:tauri`、`build:tauri:e2e`、WDIO、TCC 或真实 capture；`001 T011`（隔离 launcher）、`001 T033–T035`（E2E 与 capture）保留原所有权与验收门槛，browser mock 不能替代。原生耗时随原本需要的检查记录，不新增冷构建。
4. **基线记录差异**：`research.md` 抬头为 `b4d1c5fa`，其余设计文档为 `fa8a72485`。引用研究结论中的行号前按当前 HEAD 复核；不得把旧抬头当作当前 HEAD。
5. **尚未实施**：本文件生成时无任何 006 代码改动，`acceptance.md` 尚未创建，所有任务保持未勾选。
