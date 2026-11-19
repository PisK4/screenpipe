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
