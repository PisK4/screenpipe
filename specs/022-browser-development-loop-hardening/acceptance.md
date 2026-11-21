<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: 浏览器开发循环加固

**日期**：2026-11-20 至 2026-11-21
**状态**：2026-11-20 用户调用 `/speckit-implement` 后实施；最终范围和结果见下方验收表。
**代码基线**：`042e4a9e9a663e1f880f6506ebb87485a9d9ba59`。
**工作树/分支**：`screenpipe-worktrees/browser-mock-feedback-followup` / `fix/browser-mock-feedback-followup`。

本文件分开记录前期反馈复核、方案质量检查和实现验收。不修改 SDD 006 的历史 acceptance，不把修复前的预期失败或方案自检当成修复验收。日志与配对截图保存在 `/tmp/screenpipe-sdd022-implementation.ko7jmI/`（下文文件名均相对于此目录）；如临时附件消失，以下仍保留复验命令、输入和观察结果。

## 反馈处置矩阵

A1–A7 对应第一份 Browser Mock 交接，B1–B10 对应 001 续作交接。内容与最小复现保留在[前期评估](../../docs/superpowers/plans/2026-11-20-browser-mock-feedback-followup.md)，不要求后续执行者持有原临时文件。

| ID | 已核实状态与依据 | 本轮处置 / 所属责任 |
|---|---|---|
| A1 页面端口固定 | `scripts/dev-web.ts:32,36` 固定 1420；前期观察 1420 已被其他进程占用 | **022 FR-001**；T002/T003/T009，默认/API/原生不变 |
| A2 cached 中文准备失败 | 集成基线退出 0；008 的 `ui(cond ? A : B)` 最小 fixture 失败，外移条件后两个分支可提取 | **008 调用点修正与中文复验**，不是泛化的扫描器缺陷；不弱化 GT，不在 022 修改组件 |
| A3 Linear/Slack 详情 | 不同调用链分别失败；最终均来自 `/connections` 缺 fields 等必填项 | **022 FR-002**；T004/T005/T009，完整合成形状，不修改生产必填合同 |
| A4 Next 浮标 | Next 15.5.21 支持关闭 indicator，但历史反馈仅为截图噪声 | **本规格不采纳为必做**；确实影响重复截图时另作 browser-only 门控，不隐藏错误/来源提示 |
| A5 Workflows 外观 | 桌面 `/home?mode=workflows` 已传 desktopAppearance；独立 `/preview` 默认 Web 正确 | **008 文档/截图夹具**：修正 020 的错误 section URL，截图声明 appearance 并断言标记；不新建入口 |
| A6 原生子 WebView 焦点 | 008 分支历史 WebDriver 丢失窗口句柄；本轮未重跑 | **008 T030 / 021 T001** 独立原生通道；不能用 Chromium 关闭 |
| A7 共享控件主题同步 | `3772fcaf0` 是 008 末端祖先，不是 Master-2 祖先；集成分支还没有陈列页 | **分支已修、待集成复验**；不重复实现，不在 022 判断产品验收通过 |
| B1 行为合同 | 006 FR-005/FR-007、T007/T013/T022–T025 与现有测试已覆盖主要行为 | **沿用并补明确缺口**：022 FR-003–FR-005；不建第二份协议框架 |
| B2 mock 证明边界 | README 层次表与 006 quickstart/acceptance 已说明 | **022 FR-006** 沿用；合同/浏览器/原生分别报告 |
| B3 并发测试 | 多会话/取消/重复启动已有覆盖；存储初始化与卸载交错缺失 | **022 FR-004/FR-005**，T006/T007 的可控顺序矩阵与历史回归 |
| B4 可观察性 | 可见场景/降级提示及脱敏命令诊断已有 | **不新增接口**；有实际定位痛点后再评估，不记录 token/endpoint/正文 |
| B5 fixture 隔离与清理 | 现有 afterEach 与精确恢复主要覆盖；B7 未闭合 | **022 FR-004/FR-005**，测试等待 ready 并 finally 清理，不留失败探针在自动测试目录 |
| B6 none 继承旧选择 | 预置旧键后 none 仍读回旧值，已用探针复现 | **022 FR-003**，T006/T007；原值/缺失、无关键、删除失败 |
| B7 ready/pagehide 竞争 | 普通卸载先于 ready，摘要迟到重写；BFCache 对照通过 | **022 FR-004**，T006/T007；结束后不写，BFCache 不结束 |
| B8 001/006 共享 fixture | 当前提交树没有正式 fixture；工作区未跟踪文件不是交付 | **006 T009 保持 blocked**；001 先正式交付，再固定源 commit/blob/sourceCaseId；不从 WIP 绑定 |
| B9 出站观察范围 | 006 acceptance:135–146 只观测页面 fetch/XHR 与拒绝 IPC，native-ollama preflight 未运行 | **证据校准**，022 FR-006；本轮没有新增网络观测，不能称全链路零请求，001 请求 ledger 归 001 |
| B10 HMR 6.5s | 来自两次工具观察间隔，脚本约 4ms 也非 HMR 延迟 | **证据校准**，不建 benchmark；有比较需求再记同一时钟保存/编译/DOM、多次冷暖样本 |

历史已修的存储读错误、取消后正文、重复 start busy、原样 sessionId 在 `f8629ab97` 进入集成基线。现有修复继续作为 022 的回归保护，不改其历史归因。

## 前期复核证据（不是本轮新运行）

这些是同一会话前期在上述基线、上述隔离 WorkTree 实际执行的结果；本次写方案没有再次执行源码测试。临时原始日志可丢失，下面保留最小输入和可移植断言，实施时先重新建立正式回归。

| 检查/精确命令 | 结果与证明范围 |
|---|---|
| 从 App 目录：`bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts` | **passed，退出 0**：2 files / 64 tests，1.92s；证明已有受检 JS 合同，不证明新增四类问题已修 |
| 从 App 目录：`SCREENPIPE_I18N_MODE=cached bun scripts/i18n/prepare.mjs` | **passed，退出 0**：zh-CN frontend 5799/5922、native 359/359；ja frontend 0/5922、native 0/359，有 English fallback；不是 008 中文验收 |
| 从 App 目录：`bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-feedback-review.probe.test.ts --reporter=json --outputFile=/tmp/screenpipe-mock-feedback-evidence.6lJF29/runtime-probe-results.json` | **failed，退出 1（预期复现）**：5 tests，4 failed/1 passed；none、普通早卸载、Linear、Slack 失败；BFCache 对照通过。临时测试已移出 lib/dev，不纳入默认自动测试 |
| `git merge-base --is-ancestor f8629ab97 Master-2` | 退出 0，历史 006 修复已集成 |
| `git merge-base --is-ancestor 3772fcaf0 Master-2`；`git merge-base --is-ancestor 3772fcaf0 a68789d34` | 分别退出 1 / 0；主题修复只在 008 分支 |
| `git ls-tree HEAD -- specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` | 退出 0、无输出；不表示 fixture 已存在或已绑定 |

### 可移植的四类最小复现

以下代码描述前期探针关键逻辑，不是新的运行结果或完整测试文件；完整实施需要 T002/T004/T006 的清理和反例。

```ts
// 旧选择泄漏：安装 none 后应为空，当前仍为 previous-selection。
localStorage.setItem(ACTIVE_AI_PRESET_STORAGE_KEY, "previous-selection");
const none = installProviderScenarioStorage("none", { now });
try {
  await none.ready;
  expect(localStorage.getItem(ACTIVE_AI_PRESET_STORAGE_KEY)).toBeNull();
} finally { none.restore(); }

// 普通早卸载：当前 ready 完成后又把原摘要改成合成摘要。
const key = dailySummaryCacheKey(now);
localStorage.setItem(key, "previous-summary");
const pending = installProviderScenarioStorage("valid-local", { now });
try {
  window.dispatchEvent(new Event("pagehide"));
  await pending.ready;
  expect(localStorage.getItem(key)).toBe("previous-summary");
} finally { pending.restore(); }

// 连接：两条独立路径，均因返回条目缺 fields 抛 TypeError。
const { data } = await mockLocalApiResponse(new URL("http://localhost:3030/connections"), undefined, "ready").json();
const linear = data.find((entry: IntegrationInfo) => entry.id === "linear");
const slack = data.find((entry: IntegrationInfo) => entry.id === "slack");
expect(() => linear.is_oauth || linear.fields.length > 0).not.toThrow();
expect(() => visibleConnectionCredentials(slack.fields, {})).not.toThrow();
```

GT 最小 fixture（useGT 的 ui，在当前固定版本/config 下）：`ui(open ? "Hide connection details" : "Show connection details")` 提取失败；`open ? ui("Hide connection details") : ui("Show connection details")` 成功提取两个分支；直接写条件 aria-label 虽退出成功但提取 0，不能当作中文覆盖通过。该证据只支持 008 调用形式修正，不支持删除翻译校验。

## A-DOC：本轮方案修补检查

方案修补阶段只创建 022 的 spec/plan/tasks/acceptance/requirements 清单、追加 006 指针、标记前期评估被接管；当时未改源码、测试、README、lockfile、受管模板或旧 006 验收。

| 检查 | 状态/实际结果 |
|---|---|
| 基线/工作区 | 已核对实际分支 fix/browser-mock-feedback-followup，HEAD 与 Master-2 均为本页 SHA；主 checkout 既有修改保留 |
| 编号扫描 | 扫描所有本地分支已提交 specs，最高 021，022 未占用；不是仅查看主 checkout 推断 |
| 项目模板 | `resolve-template.sh spec-template --json`、`setup-plan.sh --json`、`setup-tasks.sh --json` 均使用绝对 `SPECIFY_FEATURE_DIRECTORY` 和 `SPECIFY_FEATURE_NO_PERSIST=1`，退出 0；实际 Git 分支未改变 |
| hooks/pointer | `.specify/extensions.yml` 不存在，无 hook；本 WorkTree `.specify/feature.json` 原本不存在且不持久化 |
| 需求质量 | 本规格 requirements 清单只核对需求质量，不代表实现通过 |
| 交叉产物分析 | **passed（方案自检）**：speckit-analyze 的前置检查退出 0；发起者只读核对 spec/plan/tasks/acceptance 和宪章，6 FR / 4 SC 全覆盖、10 任务均有映射，无宪章冲突。发现的 4 处执行说明已在分析结束后修正：安全导入与行为性 RED、改前采样时点、双实例验收、A-DOC/A-CLOSE 命名。不代表独立审核或功能通过 |
| 差异/链接/任务格式 | **passed（文档静态检查）**：从本 WorkTree 执行 `python3 -I -`（内联只读脚本，检查下述范围）与 `git diff --check`，均退出 0。输出 6 FR / 4 SC / 10 tasks / 10 unchecked / 17 feedback、每个 US 2 项故事任务、errors=[]；覆盖全部 5 个新文档及 006/前期评估指针，不只检查 tracked diff。写入本节后已复跑同一检查，仍 errors=[]；这是文档检查结果，不是实现验收 |

### 方案分析与静态检查边界

- 这是**同一发起者自检**，没有外部批准。需求质量清单的 `[x]` 仅表示文档质量检查；该检查时 T001–T010 尚未执行，实施证据见后续各节。
- 分析覆盖：FR-001 → T002/T003；FR-002 → T004/T005；FR-003/FR-004 → T006/T007；FR-005 → T001–T008；FR-006 → T003/T005/T007/T009/T010。SC-001–SC-004 均映射到实施任务与验收项；未映射任务 0、未覆盖需求 0，无未解决的实质矛盾或宪章冲突。
- 分析后的修正仅完善原范围的可执行性：T002 保留旧行为取得 1427 覆盖的行为性失败；T001 在改源码前留证、T009 采集同条件改后证据；SC-001 验证独立目录/独立 `.next` 的两个并存实例；方案记录 A-DOC 与未来实施收尾 A-CLOSE 分开。
- 内联静态脚本检查相对链接目标存在、围栏配对、尾随空白、未解决占位、FR/SC 引用、连续 T001–T010、全部未勾选、三故事分组、17 项反馈集合、验收命名和未创建共享 pointer。链接检查不验证 Markdown anchor；语义覆盖由上述只读分析判断，不能由字符串匹配代替。
- `git diff --check` 只覆盖 tracked 变更，因此不能单独证明新文档合格。已另检查 untracked 022 文档；006 的 tracked diff 只有末尾 4 行后续指针，旧勾选与历史验收不变。

## T001：实施授权、基线与改前证据

- 用户于 2026-11-20 调用 `/speckit-implement`，只实施 022；没有提交、合并、推送或发布授权。HEAD 与本地 Master-2 均仍为 `042e4a9e9a663e1f880f6506ebb87485a9d9ba59`，实际分支 `fix/browser-mock-feedback-followup`，产品源码 diff 为空；既有文档变更保留，主 checkout 既有修改未动。
- 前置命令：从本 WorkTree 执行 `SPECIFY_FEATURE_DIRECTORY=/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/browser-mock-feedback-followup/specs/022-browser-development-loop-hardening SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`，退出 0；requirements 17/17，unchecked=0，门禁 PASS，没有改清单。`.specify/extensions.yml` 不存在，无前置 hook。
- 重新核对启动脚本、Mock 实现与生产消费者：Connections 的 `IntegrationInfo`/`fields.length`/`visibleConnectionCredentials`、post-install 与 Workflows 分享共用路径未变；存储仍用生产 active key 与 `dailySummaryCacheKey`。`git ls-tree HEAD -- specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 退出 0、无输出，006 T009 继续 blocked。
- 忽略配置已检查：App 现有 `.gitignore` 覆盖 node_modules、`.next`、out、build、coverage、`.localization`、generated.json、tsbuildinfo；本项目不发布 App npm 包，本次不涉及 Docker/Terraform/Helm/格式化产物，不扩大忽略范围。
- 从 App 目录执行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun scripts/i18n/prepare.mjs`，退出 0；zh-CN 5799/5922、native 359/359，存在明确英文 fallback，未改 off。
- 改前服务：`NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=ready NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT=34306 NEXT_PUBLIC_SCREENPIPE_WEB_API_KEY= SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached NEXT_TELEMETRY_DISABLED=1 bun x --no-install next dev -H 127.0.0.1 -p 1427`；先用 lsof 确认 1427 无 listener。这是**绕过固定旧 launcher 的基线采样**，不是页面变量已修。端口问题 ASCII：`dev:web → 固定 1420；SCREENPIPE_WEB_API_PORT → 仅 API；指定页面端口 → 无入口`（`scripts/dev-web.ts:17,32,36`）。
- Ego task space 51，仅自己的 Mock 页面。语言 zh-CN、实际截图 1917×957、dark、Memory workspace、ready engine；请求的 1440×1000/light CDP 覆盖未成为最终画面，因此不把请求值当实际值。改后配对沿用实际视口/主题。路由 `/home?section=connections&mockLocale=zh-CN&mockLocalization=true`；点击 Linear 报 `Cannot read properties of undefined (reading 'length')`，点击 Slack 独立报 `filter`。截图：`/tmp/screenpipe-sdd022-implementation.ko7jmI/before-linear.png`、`before-slack.png`。
- `/home?mockProvider=none&mockLocale=zh-CN&mockLocalization=true` 预置合成旧选择后仍为 `sdd022-previous-selection`；画面 `before-none-ready.png`。valid-local 对照 active=`browser-dev-local-preset`，模型可见，画面 `before-valid-local.png`。证据均在上述临时目录；原键/缺失状态已精确归还，未清 origin、未发真实 prompt、未触发连接。旧服务已停止；浏览器转 about:blank 等待改后验证。

## T002–T003：A-PORT 启动合同

- T002 先只将旧入口放入 `import.meta.main`、导出仍固定 1420 的 `webDevPageConfig`，未增加覆盖行为；`bun test scripts/dev-web.test.ts` 的正式 RED 退出 1，21 tests / 3 passed / 18 failed（`port-red-valid.log`）。1427 实际仍为 1420，非法值不抛错；默认、API 默认和无副作用导入通过。首次 preload 的 mock 工厂签名错误已修正，不作为行为 RED 证据；对应日志 `port-red.log` 仅为测试脚手架诊断。
- T003 首次完整运行 22 tests / 21 passed / 1 failed：真实 listener 冲突虽输出 EADDRINUSE，固定 Next 15.5.21 仍经 session-stop 返回 0。没有放宽断言，按 plan 更新为流式原样转发 stderr、有界跨 chunk 匹配标记，仅将 EADDRINUSE+0 校正为 1，不加预探测的竞态窗口。
- 校正后 `bun test scripts/dev-web.test.ts -t '自己占用'` 退出 0，1 passed / 23 filtered；完整 `bun test scripts/dev-web.test.ts` 退出 0，**24 passed / 0 failed / 43 assertions**。默认/覆盖/边界/非法值、无副作用导入、mock/live API 隔离、真实冲突、自有 listener 继续响应、跨 chunk stderr/普通成功退出全部通过；最终重跑见 T008。
- 该校正依赖当前 Next 行为。若其他 stderr 含 `EADDRINUSE` 且最终退出 0，也会报告失败；升级 Next 时应重跑真实占用测试。双实例另见 T009，不能用合同测试代替。

## T004–T005：A-CONNECTIONS 合成目录

- T004 从 App 目录执行 `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts`，退出 1，**26 tests / 23 passed / 3 failed**（`connections-red.log`）。Linear 独立复现 `length`、Slack 用真实 `visibleConnectionCredentials` 独立复现 `filter`，完整目录用例缺 icon 等字段失败；empty 与模式门控仍通过。
- T005 只补 Mock 的四条完整元数据，用 `import type` 与 `satisfies` 检查 `IntegrationInfo`，无 Settings 运行时依赖；字段/OAuth 能力来自本基线 Rust 定义，不含真实凭据或实际 vault。同一窄命令退出 0，**26 passed / 0 failed**，651ms（`connections-green.log`）。生产组件未改；实际点击见 T009。

## T006–T007：A-STORAGE 场景租期

- T006 从 App 目录执行 `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts`，退出 1，**55 tests / 47 passed / 8 failed**（`storage-red.log`）。预置旧值、失效值、空字符串的三例未清除；两例早 `pagehide` / `restore()` 后摘要仍被写入；旧续体覆盖新所有者；读/删故障两例未进入降级路径。原选择缺失、BFCache 继续初始化和已有 T022 保护是通过对照。
- T007 在 `installProviderScenarioStorage` 加入精确 null=remove、先成功读取再成功删/写才登记所有权、普通 restore 一次性 closed 状态；BFCache 在关闭前返回，普通 restore 后迟到的动态 import 续体无法写键。首次 GREEN 只剩一个测试误写的 legacy 合成 ID，按既有值 `browser-dev-legacy-cloud` 修正测试期望。同一窄命令最终退出 0，**55 passed / 0 failed**，1.82s（`storage-green.log`），包括 T022 既有故障和会话回归。

## T008：A-REGRESSION 修复后统一回归

在 macOS 27.0.1（arm64）、Bun 1.4.4 的隔离工作树，从 `apps/screenpipe-app-tauri/` 执行：

```sh
bun x --no-install vitest run --config vitest.config.ts \
  lib/dev/browser-runtime.test.ts \
  lib/dev/browser-tauri-mock.test.ts \
  lib/active-ai-preset.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  components/chat/standalone/hooks/__tests__/pi-event-handlers.test.ts \
  components/chat/standalone/hooks/use-chat-session-runtime.test.tsx
bun test lib/events/__tests__/bus.test.ts
bun test scripts/dev-web.test.ts
bun run typecheck
```

| 检查 | 实测结果 | 证据 |
|---|---|---|
| Vitest 1.6.1 | **退出 0，8 文件 / 142 项通过**，3.53s；含合成模式与存储、选用/解析、取消后无旧正文、重复启动保留 busy、显式 sessionId 原样等回归 | `regression-vitest.log` |
| Bun 事件总线 | **退出 0，21 项通过 / 31 assertions**，189ms；有既有 foreground handler replacement warning | `regression-bus.log` |
| Bun launcher 合同 | **退出 0，24 项通过 / 43 assertions**，4.08s；含真正的自有 loopback 端口冲突 | `port-green-final.log` |
| TypeScript | **退出 0**，`bun x tsc --noEmit` | `typecheck.log` |

受测版本为本页基线加未提交 TypeScript 变更：从仓库根执行 `git diff --binary HEAD -- apps/screenpipe-app-tauri/scripts/dev-web.ts apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts`，得到 `verified-tracked-ts.patch`，SHA-256 `b8d2ac48d23c096985dbe394fa0d5741b8d1a372bddbf45a07257794019d5ec9`；新增 `apps/screenpipe-app-tauri/scripts/dev-web.test.ts` 的 SHA-256 为 `67c1eb79a9ad6160f26a1d51cd220545540cbaff551cd91c0161c87e7baf6630`。T009 使用相同的运行时代码；T010 仅调整说明与验收记录。

## T009：真实 Chromium 与双实例

### A-PORT：独立启动、同时可访问

首实例在本工作树的 App 目录启动，第二实例在 `/tmp/screenpipe-sdd022-dual.yLn4X5/repo/apps/screenpipe-app-tauri` 启动。确认各自端口空闲，只以 Mock API 和 cached 本地化运行：

```sh
SCREENPIPE_WEB_PORT=1427 SCREENPIPE_WEB_API_PORT=34306 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached NEXT_TELEMETRY_DISABLED=1 bun run dev:web

env -u SCREENPIPE_I18N_SNAPSHOT -u SCREENPIPE_LOCAL_API_KEY SCREENPIPE_WEB_PORT=1428 SCREENPIPE_WEB_API_PORT=34306 SCREENPIPE_WEB_SCENARIO=ready SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached NEXT_TELEMETRY_DISABLED=1 bun run dev:web
```

- 副本用 `git archive` 从本页 SHA 展开 `apps/screenpipe-app-tauri`、`packages/workflows-ui`，应用 `git diff --binary HEAD` 限定 `scripts/dev-web.ts`、`lib/dev/browser-engine-mock.ts`、`lib/dev/browser-tauri-mock.ts` 的补丁（`dual-runtime.patch`，SHA-256 `6e0edc6b8a9383349f4f6c963dc5af7731de941a80e270ede7a9c24d48a740e6`）。`bun install --cwd /tmp/screenpipe-sdd022-dual.yLn4X5/repo/apps/screenpipe-app-tauri --offline --frozen-lockfile --ignore-scripts` 退出 0、1668 个包；`cmp` 确认三份运行时文件及锁文件一致。副本首次 `/home` 返回 500，原因是局部归档漏带 `crates/screenpipe-core/assets/acp/agents.json`（`dev-web-1428-missing-catalog.log`）。从同一 SHA 补归档该已提交资源、用 `cmp` 确认一致后只重启副本，未改变实现、首实例或本地化模式。
- 两份日志 `dev-web-1427-startup.log`、`dev-web-1428-startup.log` 均打印 `[web dev] open` 和对应 Next `Local:`。启动后执行 `curl --noproxy 127.0.0.1 --fail --silent --show-error --max-time 100 -o /dev/null -w 'url=%{url_effective} status=%{http_code} bound_to=%{remote_ip}:%{remote_port}\n' http://127.0.0.1:1427/home http://127.0.0.1:1428/home -o /dev/null`，退出 0，两地址均 HTTP 200（`dual-http.log`）。这是入口可访问性检查，不替代下方实际交互。
- `lsof -nP -iTCP:1427 -iTCP:1428 -sTCP:LISTEN` 记录两个 loopback 监听；1427 为原 PID 18579，1428 为 PID 70756。`lsof -a -p 18579,70756 -d cwd` 与 `stat -f 'cache inode=%i path=%N'` 分别核对不同 App 目录及 `.next` inode 69561490 / 69933379（`dual-listeners.log`、`dual-cwd.log`、`dual-cache.log`）。两实例均 `ready`、API 配置 34306；未接入该端口的真实 engine。采样后停止自己的两项服务并核对端口不再监听；临时源码副本已清理。

### A-CONNECTIONS / A-STORAGE：同条件改前与改后

在自己的 Ego Chromium task space（改前 51、改后 3）的 `p1`，打开首实例 `http://127.0.0.1:1427` 下表路由。改前、改后均为 `ready` Mock / Memory workspace、`zh-CN`、实际 `1917×957`、dark；只关闭合成迁移提示，不开始迁移。下表给出操作及可复验的断言，截图不是唯一证据。

| 路由与操作 | 改前 | 改后 |
|---|---|---|
| `/home?section=connections&mockLocale=zh-CN&mockLocalization=true`，点击 Linear 卡片 | 详情因缺 `fields` 抛出 `length` 异常（`before-linear.png`） | Linear 对话框可打开，显示 API Key、`lin_api_...` 输入及 OAuth 入口（`after-linear.png`） |
| 同一路由，独立点击 Slack 卡片 | 凭据筛选因缺 `fields` 抛出 `filter` 异常（`before-slack.png`） | Slack 对话框可打开，显示“仅发送”与“发送 + 读取”（`after-slack.png`） |
| `/home?mockProvider=none&mockLocale=zh-CN&mockLocalization=true`，预置旧选择、进入、离开 | 场景仍读回 `sdd022-previous-selection`（`before-none-ready.png`） | 场景提示 `none`，可见“未选择模型”，active-preset 为 `null`、预置摘要不变；实际离开后恢复旧选择（`after-none.png`） |
| `/home?mockProvider=valid-local&mockLocale=zh-CN&mockLocalization=true`，等待场景就绪再离开 | 合成预设 `browser-dev-local-preset` 与模型可见（`before-valid-local.png`） | 同一合成预设及可见模型 `browser-dev-local-model`，精确摘要键有合成摘要；离开后预置选择与摘要均归还（`after-valid-local.png`） |

运行时存储操作：从同源静态 `/next.svg` 备份精确 active-preset 和当前日期摘要键的原值/缺失至本 tab 的临时 sessionStorage 键，分别预置 `sdd022-previous-selection`、`sdd022-previous-summary`。进入上述场景时等可见场景提示与对应存储断言，再用 `page.goto` 导航回 `/next.svg` 验证归还；两次 `pagehide` 均实测 `isTrusted=true`、`persisted=false`，未用合成事件冒充浏览器导航。最后还原两键的测试前状态并删除临时备份，实测 `restoredOriginalSlots=true`、`removedBackup=true`。未清 origin；关闭自己的浏览器空间。早于 `ready`、模拟 `persisted=true`、精确缺失/失败和幂等矩阵来自 T006/T007，不声称在 Chromium 实测 BFCache 命中。

## 修复实施验收

| 条目 | 对应任务/需求 | 状态 | 完成证据 |
|---|---|---|---|
| A-PORT | T002/T003/T009；FR-001、SC-001 | **passed** | 24 项启动合同，真实占用端口失败；1427 与 1428 独立并存，真实打印 URL 均 200 |
| A-CONNECTIONS | T004/T005/T009；FR-002、SC-002 | **passed** | 两条旧失败路径转绿，完整四条目录和 empty；两详情实际打开 |
| A-STORAGE | T006/T007/T009；FR-003–FR-005、SC-003 | **passed** | 55 项存储和会话合同；Chromium 实测 none/valid-local 进入和普通离开、测试前状态精确归还 |
| A-REGRESSION | T008；FR-005、SC-004 | **passed** | 八文件 Vitest、Bun 事件总线、启动合同和 typecheck 如上 |
| A-CLOSE | T010；FR-006、SC-004 | **passed** | 规格、README、006 指针和最终差异核对通过；A-DOC 只是历史方案自检 |

### T010：差异、产物一致性与后置钩子

- 从工作树根执行 `git diff --check`，退出 0；同时用 `git status --porcelain=v1 --untracked-files=all` 与本轮临时检查 `python3 -I /tmp/screenpipe-sdd022-implementation.ko7jmI/check-close.py 9` 核对完整范围，退出 0：7 个跟踪文件修改 / 7 个新增文件、6 FR、4 SC、17 项反馈；当时 9 项已勾选，T010 正在收尾。该检查还覆盖新增文件的空白、文件头、相对链接目标、代码围栏、截图、测试指纹及 006 仅末尾增加指针。没有依赖、缓存、本地化生成物、临时测试或其他工作树的输入混入交付。
- `git diff --cached --quiet` 退出 0，无暂存；当前 `HEAD` 与本地 `Master-2` 仍是本页基线。当前 TypeScript 补丁与 T008/T009 受测版本相同，T010 未改源码。README、spec/plan/tasks 已按实际行为和证据更新，006 历史任务和验收不变。
- `.specify/extensions.yml` 不存在，跳过 `after_implement`；未生成 `.specify/feature.json`。

## 未覆盖和交付状态

- Workflows 的 Slack 分享入口及 post-install 连接组件仅核对共同数据来源，未实际点击（**not-run**）；未执行真实 OAuth、连接/断开或发送 prompt。
- 原生 App、WebKit/多 WebView 焦点、Windows/Linux 实机、真实 engine/Pi/Provider、OS 权限和录制均 **not-run**。未记录全链路网络流量，未测 HMR 延迟。
- 001 正式 fixture 与 006 T009 继续 **blocked**；008 未集成问题、主题修复以及 008 T030 / 021 T001 原生验收各留在原切片。
- 实施收尾时交付为隔离工作树中的未提交变更；当时没有提交、合并、推送、安装或发布。后续 Git 操作的授权与结果另记如下。

## 2026-11-21：合并授权与合并前复验

用户要求“合并到 master 分支”。本仓库没有 `master`；按 `AGENTS.md` 将 fork 切片合入集成分支 `Master-2`，不改上游 `main`、不推送。此请求授权先提交本轮已验收变更，再以 `--no-ff` 合并；不包含安装或发布。

合并前从 App 目录重新执行 T008 列出的完整八文件 Vitest、`bun test lib/events/__tests__/bus.test.ts`、`bun test scripts/dev-web.test.ts` 与 `bun run typecheck`：全部退出 0，分别为 **8 文件 / 142 项通过（3.96s）**、**21 项 / 31 assertions 通过（198ms）**、**24 项 / 43 assertions 通过（8.50s）**及类型检查通过。`git diff --check` 退出 0；当前切片与 `Master-2` 的提交基线仍同为本页 SHA，复验未引入生成物或额外文件。已有真实 Chromium 及双实例证据未重跑，源码未变。

目标 `Master-2` 由主 checkout 占用；当前会话的 worktree 隔离保护拒绝跨目录检查，尚未核实目标工作树的未提交改动。不得以移动分支指针、覆盖工作区或跨会话代执行绕过该保护；实际合并须先在获准的目标工作树检查状态。

### 同步并行集成更新后的复验

- 本轮切片先提交为 `ede199cd684fcf1d2e32d198123989a69cf69438`。随后发现 `Master-2` 已推进到 `950a19b9139470612c9df667534c772eaed30109`（SDD 007 集成），因此在自己的切片中执行 `git merge --no-commit Master-2`；自动合并成功、无未解决冲突。保留新基线的 enterprise mock/测试删除、本地化说明及依赖移除，同时保留 022 的端口、完整 Connections fixture 和存储租期改动。
- 从 App 目录执行 `bun install --offline --frozen-lockfile --ignore-scripts`，退出 0，按新锁文件调整依赖；再运行上文 T008 的完整八文件 Vitest、`bun test lib/events/__tests__/bus.test.ts`、`bun test scripts/dev-web.test.ts` 与 `bun run typecheck`，均退出 0。结果分别为 **8 文件 / 140 项通过（3.34s）**、**21 项 / 31 assertions 通过（189ms）**、**24 项 / 43 assertions 通过（3.17s）**和类型检查通过。140 与旧 142 的差异来自新基线删除的 enterprise fixture 与 organization-policy 两项测试，非本轮跳过或丢失用例。
- `git diff --cached Master-2 --check` 退出 0，相对新集成基线的切片仍为上述 14 个文件。整体同步差异的 `git diff --cached --check` 报告新基线带入的四处既有尾随空白（privacy-section.tsx、recording-settings.tsx、tray.rs、semantic_worker.rs），未为本轮合并改动无关文件。
- 本次同步仅更新自己的 `fix/browser-mock-feedback-followup`；没有推进 `Master-2`。旧 Chromium 和双实例证据保持原基线历史，不声称已经在 `950a19b91` 重跑；本次真实端口占用检查包含在 24 项启动合同中。实际向集成分支合并仍受上述工作树隔离保护阻塞。
