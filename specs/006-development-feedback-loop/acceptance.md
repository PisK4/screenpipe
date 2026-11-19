# Acceptance: 浏览器开发反馈循环（006）

本文件按 [tasks.md](tasks.md) 在实施阶段创建并串行写入。未实际执行的检查不记通过。

## 环境与基线

| 项 | 值 |
|---|---|
| 日期 | 2026-11-19 |
| 平台 | macOS（Darwin 27.0.0，aarch64），shell zsh |
| worktree | `screenpipe-worktrees/dev-feedback-browser-mock` |
| 分支 | `feature/dev-feedback-browser-mock` |
| 实现基线 HEAD | `85855f3a34b48409532c4575decf88975a91f69e` |
| Spec Kit 复核基线 | `01e9093478ebdda5f04c244419788899e24b9e2e` |
| 祖先检查 | `git merge-base --is-ancestor 01e9093 HEAD` 退出 0 |
| 规格来源 | 本 worktree 五份修订（实施时未提交）；基于 `dev-feedback-evaluation` 的评估稿 |
| 规格 diff 指纹（实施前） | `git diff -U0 -- specs/006-development-feedback-loop/ \| shasum -a 256` = `95c8ce8fb0965bbd317c4a09ada5eb01791dea0620d18853b23ce4e3bbe87a39`（5 files, +187/−210，相对当时 HEAD） |
| 依赖 | `apps/screenpipe-app-tauri` 下 `bun install --frozen-lockfile` 退出 0 |
| 提交（rebase 后） | `8b2e4985a`（`feature/dev-feedback-browser-mock`，父提交 `b8eb8d0bf`） |

实施与浏览器验收在 `85855f3a3` 基线上完成；代码与规格已提交为 `8b2e4985a`，并 rebase 到 `Master-2`（`b8eb8d0bf`）。rebase 后复跑定向 Vitest 6 files / **91 tests passed**（1.85s）与 `bun run typecheck`（退出 0）。

## A-DOC

### T001 基线与调用方核对

- `git status --short --branch`：分支 `feature/dev-feedback-browser-mock`，工作区差异限 006 五份文档（实施前）。
- `git rev-parse HEAD`：`85855f3a34b48409532c4575decf88975a91f69e`；包含 001 T002 的隔离 launcher 交付（`822fbded2`）。
- `git merge-base --is-ancestor 01e9093478ebdda5f04c244419788899e24b9e2e HEAD`：退出 0。
- 基线到实际 HEAD 的源码差异只有 `fix/local-ai-launcher-delivery` 的 E2E launcher 与 006 规格文档，不触及 `lib/dev/`：
  - 模式门控与安装：`lib/dev/browser-runtime.ts:38-85`，`__SCREENPIPE_BROWSER_RUNTIME_INSTALLED__` 单次闸门。
  - store load 与默认兜底：`lib/dev/browser-tauri-mock.ts:757-814`（实施前；Map + `storePaths`，save/reload no-op）、`:1092-1100`（`plugin:` 前缀直接 `null`、未识别命令 `warn` 后 `null`）。
  - Settings 工厂与加载：`lib/hooks/use-settings.tsx:890-923`（`createDefaultSettingsObject`，原地修改模块级 `DEFAULT_SETTINGS`）、`:1003-1031`（`Store.load(baseDir/store.bin)` 单例）。
  - 选择解析：`lib/active-ai-preset.ts:66-99`（`ACTIVE_AI_PRESET_STORAGE_KEY`、失效显式 ID 返回 `null`）、`lib/ai/resolve-connection.ts:97-178`（`resolvePresetConnection` 逐项校验）。
  - 每日总结 cache：`components/rewind/timeline/daily-summary.tsx:48-80`（`dailySummaryCacheKey`，前缀 `screenpipe:timeline-daily-summary:pi-v2:`）。
- `research.md` 的历史行号与当前源码存在偏移（如 `:917` 实际为 `pi_pending` 分支、`:1092` 为默认兜底起始），本表以上述实际行号为准；结论与规格一致，不需修订规约。

### T002 001 fixture 只读核对

- `git ls-tree HEAD -- specs/001-local-ai-provider-defaults/fixtures/`：空。
- `git ls-tree 01e9093478ebdda5f04c244419788899e24b9e2e -- specs/001-local-ai-provider-defaults/fixtures/`：空。
- 结论：共同基线与实际 HEAD 的提交树都没有 `local-ai-provider-cases.json`；主 checkout 工作区里的未跟踪 `fixtures/` 不构成交付。**T009 保持 blocked**，未读取其他 worktree 的 WIP。
- 影响：T010–T015 使用 006 自有合成输入执行；共享 fixture 对照标 blocked。

### T018 README 与 001 责任核对

- README 新增 `### choosing a verification layer` 与 `### browser provider scenarios`，位于 `## fast browser UI development` 之后。
- 命令均已对照 `package.json` 核实存在：`dev:web`（:6）、`dev:web:live`（:7）、`test:watch`（:27）、`dev:tauri`（:8）、`build:tauri:e2e`（:79）、`test:tauri`（:81）。
- `git diff --check` 退出 0（无空白错误）。
- 001 责任表（`plan.md#001-责任归属`）逐项保留：T002/T003 fixture（缺失，blocked）、T011 launcher/Pi/重启持久、T014/T015 旧 Cloud 与失效选择、T017 前端证据、T024 每日总结同意/取消/重试、T033–T035 Pi/重启/真实录制。006 未修改这些产品或原生路径。
- 规格与实现差异（已记录，不需改 spec/plan）：
  - `BrowserIpcMockOptions` 新增 `providerScenario`、`onProviderScenarioNotice`、`syntheticTurnDelaysMs`，均为开发 mock 内部选项，不新增公共产品 API。
  - 合成轮次默认延迟 400/900/1400/1700ms，为浏览器观察与取消留窗口；测试注入 0/5/10/15ms。
  - 拒绝清单在上述任务列出的命令外补入 `pi_steer_queued` 与 `pi_queue_prompt`（同属实际会触发 AI 执行的未模拟操作）。
  - README 新小节沿用现有英文文档风格。
  - 未修改 `browser-engine-mock.ts`、`package.json`、`scripts/dev-web.ts`。

## A-UI

### T010 浏览器场景验收

环境：`SCREENPIPE_WEB_API_PORT=34306 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web`，`http://127.0.0.1:1420`。独立浏览器上下文，无真实引擎/Provider。

| 场景 | 实测 | 证据 |
|---|---|---|
| `none` | 提示“仅浏览器模拟（Provider 场景：none）”；完整设置页显示一个未配置 provider（`No Base URL`、`Models (0)`）与 preset `Not set` | `evidence/none-settings.png` |
| `valid-local` | 连接 `Browser dev local connection`、`https://provider.example.invalid/v1`、模型 `browser-dev-local-model`（Manual，已启用）、`Default preset configured` | `evidence/valid-local-settings.png` |
| `legacy-cloud` | 旧 Cloud preset `browser-dev-legacy-cloud`（`auto`），生产组件显示 “Screenpipe Cloud is no longer available…” | `evidence/legacy-cloud-settings.png` |
| `stale-preset` | 有效连接/模型可对照；active ID 为 `browser-dev-stale-preset`（生产 resolver 结果由 T008 单测确认为 `null`） | `evidence/stale-preset-settings.png` |
| 同文档导航 | 外观 → 模型与密钥后提示仍为 1 个，连接与 endpoint 保留 | 实测 DOM 计数 |
| 同文档编辑 | 屏幕设置“截图”开关 `true → false`，切到模型与密钥再返回仍为 `false`；验收后恢复 `true` | 实测 `aria-checked` |
| 完整刷新 | 每次 `goto` 按当前 query 重种子，提示与场景重建 | 实测 |
| HMR | 临时修改 `components/settings/ai-connections-panel.tsx` 文案，保存后下一次检查（约 6.5s，暖 Next dev）时同文档 DOM 已更新；还原后同样恢复。脚本内等待耗时 4ms，真实上限受工具调用间隔影响，属 observed upper bound | `evidence/hmr-after.png` |
| Chat 成功 | 发送后显示固定回复“这是浏览器模拟的合成回复：未调用真实 Pi、Provider 或本地数据。”，模型条显示 `browser-dev-local-model` | `evidence/valid-local-chat-success.png` |
| 取消与重试 | 发送后点 `Stop reply`：合成回复计数不变；再发送一次后计数 +1，同一会话可继续 | `evidence/valid-local-chat-cancel-retry.png` |
| `valid-local-auth-failure` | 生产 Chat 分类为 “The custom AI provider rejected the request…” + 重试入口 | `evidence/valid-local-auth-failure.png` |
| `valid-local-timeout` / `unavailable` | 生产 Chat 分类为 “Can't reach the AI provider…” + 重试入口 | `evidence/valid-local-timeout.png`、`evidence/valid-local-unavailable.png` |
| 未模拟路径 | AI Connections → Edit → Fetch models：console 输出 `[web dev] 此浏览器场景未模拟：plugin:http|fetch（参数键：clientConfig）`，表单显示 “Could not reach this Base URL.”，未伪造模型目录 | 见 A-IPC |
| 每日总结 | 仅验证设置与当日 cache 键（`dailySummaryCacheKey`）注入；未点击真实生成、未启动 Pi、未读取本地录制 | T008 单测 |

产品断言状态：旧 Cloud 最终修复交互、失效选择修复与 Chat 选择、每日总结 consent/cancel/retry 分别依赖 `001 T014`、`T014/T015`、`T024`，当前标 **pending**。本页记录的是当前生产组件在合成输入下的呈现，不构成 001 产品通过。

盲区：`none` 场景只注入完整默认 Settings，不写入也不清除浏览器已有的 active-preset 键；本次验收使用干净上下文。复用到已有配置的浏览器时，可能沿用旧选择，需先清理该键再判断 `none` 的呈现。

## A-SCENARIO

### T008 前端合同测试

命令：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  lib/dev/browser-runtime.test.ts \
  lib/dev/browser-tauri-mock.test.ts \
  lib/active-ai-preset.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts
```

结果：6 files / **91 tests passed**，退出 0，实测 **2.42s**（其中 `browser-tauri-mock.test.ts` 25 tests 720ms，`browser-runtime.test.ts` 22 tests 51ms）。rebase 到 `Master-2`（`b8eb8d0bf`）后用同一命令复跑：6 files / **91 tests passed**，1.85s，退出 0。

覆盖：

- 完整 Settings 种子（非 AI 字段存在）与 valid-local 连接/模型绑定；用生产 `resolvePresetConnection` 返回 `ok: true`。
- 同一 store path 并发 `plugin:store|load` 共享初始化 promise 与同一 resource ID；重复 load 同一 ID。
- 同文档 `plugin:store|set` 触发 `store://change`。
- `none` 未配置默认项且不写 active key；`legacy-cloud` 无凭据旧 Cloud；`stale-preset` 由生产 `resolveActiveAiPreset` 返回 `null`。
- 有效场景写入当日 `dailySummaryCacheKey` 精确键。
- `pagehide` 普通卸载恢复原值/移除原本缺失键；`persisted=true` 的 BFCache 文档保留场景状态。
- storage 写抛错时提示降级文案，不清空 origin。
- 场景种子不会写入 `workflows-entry.bin`。
- `bun run typecheck`（`tsc --noEmit`）退出 0。

限制：001 正式 fixture 缺失，共享 fixture 对照 **blocked**；日报只验证 cache 键与设置，不调用 `lib/daily-summary-pi.ts` 的执行路径。`none` 场景不写入也不清除已有 active-preset 键，本次用干净浏览器上下文验收；复用旧配置时需先清理该键。

## A-IPC

### T013 IPC 合同

`browser-tauri-mock.test.ts` 的合成会话用例（25 项中的 12 项）：

- 拒绝清单逐条抛 `此浏览器场景未模拟`：`pi_set_model`、`pi_set_thinking_level`、`pi_steer`、`pi_steer_queued`、`pi_update_config`、`pi_queue_prompt`、`plugin:http|fetch`、`fetch_send`、`fetch_read_body`、`fetch_cancel_body`、`fetch_cancel`。
- console 诊断只含命令名与参数键；不含 `secret message body`、`secret-token`；全局 `fetch` 未被调用。
- 合成成功顺序：`agent_start → message_update(text_delta) → message_end → agent_end`，最终 assistant 文本可由生产消费者读取。
- 三类故障顺序：`agent_start → error → message_end → agent_end`，错误文本分别匹配 401 / timed out / unavailable。
- `pi_info` 区分未启动、运行、忙；`pi_request_state` 返回 `null` 并发 `response/get_state`（`thinkingLevel: "off"`）。
- 活动轮 `pi_abort_active` 后旧结果计数 0，可重试；`pi_stop_if_idle` 保留 busy 会话，空闲后停止。
- 多 session 各自隔离；空 sessionId 落到 `chat` 默认键。
- 既有 `pi_pending` 与扩展包 list/install/remove 分支不受拒绝清单影响。

### T015 浏览器出站观察

方法：CDP `Page.addScriptToEvaluateOnNewDocument` 包装 `window.fetch` 与 `XMLHttpRequest.prototype.open`，先记录目的地再调用原实现；触发前排空记录。

| 操作 | 观察结果 |
|---|---|
| AI Connections → Fetch models（`plugin:http|fetch`） | 1 条 console 诊断（见上）；UI 显示通用失败；`__egressLog` 为空数组，无真实 HTTP |
| Chat `valid-local` 合成发送 | 合成回复出现；`__egressLog` 为空数组 |
| Provider/模型网关、11434、账号刷新目标 | 0 次尝试（记录器为空） |

盲区（据实记录，不推断为零）：

- Chat 的浏览器 `preflightChatProvider` 只在 `native-ollama` preset 时走 `fetch`；006 场景使用 `openai-completions`，该路径不经过，本场景的 preflight **not-run**。
- 记录器只能证明页面级 fetch/XHR 调用；被 CSP 或浏览器直接拒绝、绕过页面 API 的外呼不可见。
- 未启动真实 engine 或 Provider；`dev:web:live` 与 packaged 未在本次验收中运行。

## A-MODE

`bun x vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts`：2 files / **47 tests passed**，退出 0（runtime 22 + mock 25）。

- `parseProviderScenario`：缺省/空白 → `absent`；白名单 → `known`；其他 → `unknown`。
- 缺省 `mockProvider`：不传 `providerScenario`、无提示。
- 未知 ID：提示含“未知 Provider 场景”和值，`providerScenario` 为 undefined（不注入 store）。
- 有效 ID：提示含“仅浏览器模拟”与场景 ID，`providerScenario` 注入。
- live：query 被忽略，无提示。
- 非 browser dev 构建（env 未设）：不调用 `mockIPC`、无提示。
- 同一文档重复安装：提示元素始终 1 个。
- 通用 `ready`/`empty`/`backend-error` 场景语义保持不变（环境变量 `SCREENPIPE_WEB_SCENARIO`）。
- 浏览器实测提示与注入一致（见 A-UI）。

## 汇总状态（T021）

| 类别 | passed | failed | blocked | not-run / pending |
|---|---|---|---|---|
| 006 工具（Store/场景/会话/模式） | T003、T004–T008、T011–T014、T016–T019 | 无 | T009（001 fixture 缺失） | — |
| 浏览器验收 | T010、T015（自有输入） | 无 | 共享 fixture 对照 | live/packaged、真实 engine |
| 001 产品断言 | — | — | — | 旧 Cloud 修复（T014）、失效选择/Chat 选择（T014/T015）、每日总结 consent/cancel/retry（T024）、隔离 launcher/重启/capture（T011、T033–T035） |
| 原生构建/签名/Pi/录制 | — | — | — | 均属 001，本次未运行 |

该切片经用户授权提交（`8b2e4985a`）并以 `--no-ff` 合入 `Master-2`；推送与发布仍未执行。

## 证据文件

`specs/006-development-feedback-loop/evidence/`（**不纳入本轮提交**，按用户决定保留为本地未跟踪文件）：

- `none-settings.png`
- `valid-local-settings.png`
- `legacy-cloud-settings.png`
- `stale-preset-settings.png`
- `valid-local-chat-success.png`
- `valid-local-chat-cancel-retry.png`
- `valid-local-auth-failure.png`
- `valid-local-timeout.png`
- `valid-local-unavailable.png`
- `hmr-after.png`

## Phase 6 修复验收（2026-11-19，T022–T025）

本节追加本次修复证据，前文保留为原交付版本的历史记录。

- 基线：`14ea890dc43d45e0c4fb915ac1de60944f239783`（本次开始时的 `Master-2`，包含原合并 `08286a58e81548af019f8ffd01b9696dba984cc2`）。
- 工作区：`fix/sdd006-convergence`，位于独立的 `screenpipe-worktrees/sdd006-convergence`；带入本次 converge 追加的任务，不导入其他 worktree 的未提交实现。本节验收时修复尚未提交，实际文件与指纹见本节收尾记录。
- 前置检查：显式设置 `SPECIFY_FEATURE_DIRECTORY=specs/006-development-feedback-loop`、`SPECIFY_FEATURE_NO_PERSIST=1` 运行 `check-prerequisites.sh --json --require-tasks --include-tasks`，退出 0；006 无 `checklists/`，无 `.specify/extensions.yml`。
- 环境：复用主 checkout 已安装的 Bun/前端依赖；测试由本 worktree 的 Vitest 配置和源码执行。浏览器存储均为 jsdom 合成数据，不读取用户原生设置、Pi 配置或录制数据。
- 项目设置核对：现有 root/App ignore 已覆盖依赖、Next 产物、测试产物及本地环境文件；Docker 使用允许列表。此次不发布包，不新增依赖或修改构建、lint 配置。

### T022 / A-SCENARIO：存储读写失败后的恢复

改动：只有原状态成功读取、场景值成功写入的键才登记恢复；读取异常不再等同于键不存在。读取失败时不尝试覆盖，写入失败时不在卸载阶段写回或删除该键。

下列命令均从 `apps/screenpipe-app-tauri/` 执行：

| 阶段 | 精确命令 | 实际结果 |
|---|---|---|
| 修复前回归 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts -t '后存储恢复可用'` | **failed（预期复现）**：3 failed / 25 skipped，退出 1，1.20s；分别观察到误删、读取失败后仍覆盖、写入失败后仍执行恢复。 |
| 修复后 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts` | **passed**：1 file / 28 tests，退出 0，1.73s。 |

新增三类故障：读写均失败、读取失败但仍可写、只有写入失败。存储恢复可用后，active-preset、当日摘要与无关键的原值保持；失败占用的键不执行恢复写入/删除。原有缺失键清理、普通 pagehide、BFCache 与降级提示测试一并通过。

### T023 / A-IPC：取消、停止与事件总线暂存正文

改动：只对已经发出 `agent_start` 的活动轮，在取消/停止时补发既有 `agent_end`。该终止事件让生产总线在命令完成前送完暂存正文并结束轮次；取消完成后旧正文为 0，重试有独立的开始/结束。尚未开始的轮次仍直接失效，不额外产生空事件；正常完成的轮次不重复终止。生产事件总线、组件和命令绑定未修改。

| 阶段 | 精确命令（App 目录） | 实际结果 |
|---|---|---|
| 修复前回归 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts -t 'browser provider consumer cancellation'` | **failed（预期复现）**：3 failed / 28 skipped，退出 1，1.03s；三种命令完成后均收到旧正文。 |
| 修复后 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts` | **passed**：1 file / 31 tests，退出 0，1.86s。 |

三项回归分别调用生成绑定 `commands.piAbortActive`、`piAbort`、`piStop`，经 Tauri event mock、`mountAgentEventBus` 与 foreground 注册接收事件。用假时钟推进到默认 910ms（900ms 正文已进入总线，950ms 才批量投递），执行取消/停止并重试，跨过批处理窗口断言无旧事件；断言取消轮有终止事件、状态正确，重试和第二会话均按四事件顺序正常结束。此为真实 JS 命令/事件消费路径的合成合同证据，不是浏览器画面或原生 Pi 证据。

### T024 / A-IPC：重复启动复用与配置变化重建

改动：两种启动入口共享页面内的启动配置比较。相同目录、令牌与 Provider 配置保留当前轮次及 busy 状态；需要重建时先结束旧轮次并清除待投递工作。按原生 `pi_launch_fingerprint` 的时钟行规则忽略系统提示中的 `Current time:` / `User's local time:` 行，配置对象的键顺序也不导致重建。只比较内存中的合成配置，不新增原生进程、队列、日志或持久化。

| 阶段 | 精确命令（App 目录） | 实际结果 |
|---|---|---|
| 修复前回归 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts -t '重复相同 pi_start\|改变时重新启动\|系统提示时间变化'` | **failed（预期复现）**：6 failed / 31 skipped，退出 1，1.09s；重复启动丢失 busy，配置变化后旧轮次仍完成。 |
| 修复后 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts` | **passed**：1 file / 37 tests，退出 0，1.51s。 |

新增六项回归：`pi_start` 与 `pi_start_and_prompt` 启动后重复 start；目录、令牌、Provider 配置分别变化；键顺序和系统提示时间行变化。覆盖忙时 idle-stop 保留、正常结束后 idle-stop 生效、重建后旧轮次不再投递、新轮次仍能完成。原多会话与取消集成测试一并通过。

### T025 / A-IPC：显式 sessionId 与默认会话隔离

改动：显式字符串 ID 原样作为会话键，包括空字符串、纯空白和带首尾空格的字符串。只有可空命令的 `null` / 未提供 ID 使用 `chat`；非字符串且非 null 的 ID 明确报错，必填字符串的 `pi_start_and_prompt` 拒绝 null / 未提供。非 `pi_` 命令先返回未处理，保留其他 IPC 路径。

| 阶段 | 精确命令（App 目录） | 实际结果 |
|---|---|---|
| 修复前 ID 回归 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts -t '显式.*ID\|显式 sessionId\|必填 sessionId'` | **failed（预期复现）**：4 failed / 37 skipped，退出 1，768ms；显式 ID 合并、必填 ID 缺失未拒绝。 |
| 修复前非法类型回归 | `bun x vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts -t '可空 sessionId'` | **failed（预期复现）**：1 failed / 41 skipped，退出 1，853ms；非法类型落到默认会话。 |
| 修复后 | 见下方最终定向回归的完整命令 | **passed**：该文件 42 tests，整组 8 files / 125 tests，退出 0。 |

新增五项测试，覆盖原始 ID 的状态、取消与停止隔离，必填 ID 的 null / undefined 两例，非法类型拒绝，以及经生产事件总线按原 ID 路由。原有默认 ID 用例增加 null 断言。历史 A-IPC 所记“空 sessionId 落到 `chat`”仅描述旧实现；修复后显式空字符串保留，null / 缺省才使用默认键。

### 最终定向回归与收尾

环境：Bun `1.4.4 (38afee6c8)`、Vitest `1.6.1`。以下测试与类型检查均在本 worktree 的 `apps/screenpipe-app-tauri/` 运行，源码在最终检查后未再修改。

```bash
bun x vitest run --config vitest.config.ts \
  lib/dev/browser-runtime.test.ts \
  lib/dev/browser-tauri-mock.test.ts \
  lib/active-ai-preset.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  components/chat/standalone/hooks/__tests__/pi-event-handlers.test.ts \
  components/chat/standalone/hooks/use-chat-session-runtime.test.tsx

bun test lib/events/__tests__/bus.test.ts

bun run typecheck
```

| 检查 | 结果 |
|---|---|
| Vitest 定向回归 | **passed**：8 files / 125 tests，退出 0，3.31s。其中 mock 文件 42 tests，较基线新增 17 项；新增用例均已在对应修复前验证失败。 |
| Bun 事件总线回归 | **passed**：21 pass / 0 fail / 31 expect calls，退出 0，191ms。该文件使用 `bun:test`，由 Bun 单独执行。 |
| App 类型检查 | **passed**：`tsc --noEmit`，退出 0。首次检查曾报告 `asRecord` 的参数类型不接受 `unknown`；已补对象类型判断并修正私有辅助函数签名，随后类型检查及上述回归通过。 |
| 差异格式检查 | `git diff --check`，从 worktree 根目录执行，退出 0。 |

本轮只修改 `browser-tauri-mock.ts`、`browser-tauri-mock.test.ts`、本规格的 `tasks.md` 与 `acceptance.md`。基线 SHA 仅代表修复前版本，下列指纹对应本节验收时 worktree 的未提交差异：

| 内容 | SHA-256 |
|---|---|
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` | `7da54ec91afcaeac2882da4d71264749fbd076647760ddba7a0ef7d48c4ddeeb` |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` | `e21583f2fae6e897f44af9b5bb9c755aab9ff688bc96ffdce892aca2aa060a28` |
| 上述源码与测试的 `git diff` | `4d73368ec1ae885d28ab22bf750d0a91db895a261b921b7b6376bc5b5eaa6765` |

状态与证据限制：

- T022–T025 本轮 **4/4 完成**，已在任务表勾选。
- T009 仍为 **blocked**：本次基线提交树运行 `git ls-tree HEAD -- specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 无输出，正式共享 fixture 未交付；未导入其他 checkout 的未跟踪 fixture。
- `.specify/extensions.yml` 不存在，无需执行 `after_implement` hooks。
- 本轮证据来自 jsdom、生成命令绑定、Tauri event mock 和生产 JS 事件消费路径；未重新运行浏览器画面、浏览器出站观察、原生构建、真实 Pi、Provider 或录制。原交付截图与行为记录保留为历史证据，不作为本轮实测。
- 本节验收结束时尚未提交、合并或推送；没有修改主 checkout 和其他 worktree 的代码。

### 提交前复验（2026-11-19）

用户随后授权将本轮四个文件提交并合入 `Master-2`。提交前核对本地 `Master-2` 仍为 `14ea890dc43d45e0c4fb915ac1de60944f239783`，与修复分支基线一致；源码及测试指纹未变。再次从同一 App 目录执行“最终定向回归与收尾”中的三条完整命令：

| 检查 | 本次结果 |
|---|---|
| Vitest 定向回归 | **passed**：8 files / 125 tests，退出 0，3.39s。 |
| Bun 事件总线回归 | **passed**：21 pass / 0 fail / 31 expect calls，退出 0，188ms。 |
| App 类型检查 | **passed**：`tsc --noEmit`，退出 0。 |

本次采用 `--no-ff` 保留修复切片的合并边界；主 checkout 既有 006 待办副本只更新为本轮已完成状态，其他未提交内容不纳入提交。实际提交与合并结果以 Git 历史为准，本节保留提交前证据。此次授权不含推送。
