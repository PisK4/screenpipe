# Provider Stage 1 切片 1 验收记录（评审修复轮）

日期：2026-11-18
分支：`worktree-provider-stage1-master2`
Worktree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/provider-stage1-master2`

## 基线与状态

- 代码基线：`d57236221846cb890e6c350de2ba7d3aa6fbf53d`（`fix(provider-stage1): preserve selected connections and repair legacy Cloud presets`）。
- 本轮改动全部是工作树中的未提交修改（21 个已跟踪文件 + 7 个新增源文件/测试）。未 commit、未 push、未 merge、未开 PR、未发布。
- 范围仅为切片 1：失效选择 fail-closed、Chat/Meeting/Brain 可操作修复入口、旧 Cloud 不可执行。切片 2（隔离启动器）、切片 3（每日总结）、Stage 2 存储迁移均未开始。
- 本记录只覆盖本轮实际执行过的命令；不复用 `2026-11-18-provider-stage1-review-results.md` 中的旧数字。

## 本轮修复的评审发现

1. **生命周期区分“从未初始化”和“选择已失效”。** `use-pi-session-lifecycle.ts` 用 `selectionInitializedRef` 与 `invalidatedPresetIdRef` 记录状态；设置数组后续刷新不会再把失效选择重新初始化为默认项。失效 ID 若重新出现则恢复同一选择。
2. **删除成功后把明确替代关系交给当前 Chat/Meeting/Brain。** `lib/ai-preset-deletion.ts` 在 `saveWithPresetReassignment` 的保存与依赖重分配全部成功后写入同进程交接并发出 `ai-preset-selection-reassigned` 事件，携带 `{ removedPresetIds, replacementId }`；失败路径在写入前抛出，不广播。消费端只在自身当前选择（或尚未选择时的保存选择）属于 removed IDs 时采用替代项；无关选择保持。未新增选择存储，未轮询 localStorage，未假定同一窗口的 `storage` 事件。
3. **Brain 紧凑 composer 的修复优先级高于配额。** `live-view-ai-composer.tsx` 中旧 hosted provider 即使 `usage.remaining=0` 也保留可见、可点击的选择器与修复文案，不显示 Upgrade，不允许提交。
4. **Chat “Go to Settings” 打开真实 AI 设置。** 新增 `lib/chat/open-ai-settings.ts`，调用 `openSettingsWindow("ai")`（→ `showWindow({ Home: { page: "ai" } })`），不再使用 `page: null`。
5. **ACP “Switch to default” 不选旧 hosted Cloud、不重发到原 ACP。** 新增 `lib/chat/acp-fallback.ts`：只考虑非 ACP、非 hosted 且配置了 model 的 preset；优先 `defaultPreset`；无候选时保留待发文本、提示并打开 AI 设置，不重发。

## 改动文件

共享选择与删除合同：

- `apps/screenpipe-app-tauri/lib/active-ai-preset.ts`：非空 ID 精确匹配、失效返回 null；新增 `PRESET_REASSIGNMENT_EVENT`、`shouldAdoptPresetReassignment`、有界的同进程交接注册表。
- `apps/screenpipe-app-tauri/lib/ai-preset-deletion.ts`：成功后广播明确 removed→replacement；失败不广播。
- `apps/screenpipe-app-tauri/lib/active-ai-preset.test.ts`（新增）：resolver 语义 + 替代关系身份判断。
- `apps/screenpipe-app-tauri/lib/ai-preset-deletion.test.ts`：成功广播、失败不广播、编辑/重排不广播。

Chat：

- `components/chat/standalone/hooks/use-pi-session-lifecycle.ts`：失效选择生命周期与事件消费。
- `components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx`：跨刷新不重新初始化、成功删除后采用替代项、无关选择保持、失败不采用。
- `components/chat/standalone/chat-main-pane.tsx` / `.test.tsx`：修复态统一入口。
- `components/chat/standalone/composer-controls-row.tsx`：受控选择只反映真实 active preset，不再回落到默认项。
- `components/rewind/ai-presets-selector.tsx` / `.test.tsx`：旧 hosted 显示修复提示与“Select AI preset...”入口，移除登录 CTA。
- `components/standalone-chat.tsx`：ACP 切换计划、真实设置入口。
- `lib/chat/acp-fallback.ts` / `.test.ts`、`lib/chat/open-ai-settings.ts` / `.test.ts`（新增）。

Meeting / Brain：

- `components/meeting-notes/note-view.tsx`、`use-meeting-chat.ts`、`meeting-chat-panel.tsx` 及测试：修复提示、hosted preset 不发起请求、删除成功后采用替代项。
- `components/settings/brain-overview.tsx`、`live-view-ai-composer.tsx` 及测试：修复优先于配额/升级，删除成功后采用替代项。
- `lib/chat/use-preset-reassignment.ts` / `.test.tsx`（新增）：局部选择面板的事件消费。

本地化：

- `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`：新增 3 条修复相关文案。

## 实际执行的验证

在 `apps/screenpipe-app-tauri` 下：

- 聚焦 Vitest（12 文件）：
  `bun run test:vitest --run lib/active-ai-preset.test.ts lib/ai-preset-deletion.test.ts lib/chat/use-preset-reassignment.test.tsx lib/chat/acp-fallback.test.ts lib/chat/open-ai-settings.test.ts components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx components/chat/standalone/chat-main-pane.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/meeting-notes/use-meeting-chat.test.tsx components/settings/__tests__/brain-overview.test.tsx components/settings/__tests__/live-view-ai-composer.test.tsx components/rewind/ai-presets-selector.test.tsx`
  → 12 passed / 0 failed，208 tests passed。分文件：active-ai-preset 7、ai-preset-deletion 9、use-preset-reassignment 4、acp-fallback 6、open-ai-settings 1、pi-preset-switch 30、chat-main-pane 12、meeting-chat-panel 35、use-meeting-chat 4、brain-overview 64、live-view-ai-composer 6、ai-presets-selector 30。
- 计划列出的发送路径回归：`bun run test:vitest --run components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx` → 4 passed。
- 相邻回归：`bun run test:vitest --run components/chat/standalone/hooks/use-chat-window-events.test.tsx lib/__tests__/load-conversation-hydration.test.tsx components/meeting-notes/index.test.tsx` → 20 passed；`bun run test:vitest --run components/chat/standalone/acp-sign-in-dialog.test.tsx` → 3 passed。
- Reviewer 三个复现（使用 reviewer 的临时配置）：
  `bun x vitest --config /var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/provider-slice1-review.kg0JTu/vitest.review.config.ts --run`
  → 2 files / 3 tests passed（`selection-lifecycle.test.tsx` 2、`brain-repair.test.tsx` 1）。注：`bun run test:vitest --config ...` 会与默认 `vitest.config.ts` 冲突，因此改用 `bun x vitest`。
- 类型检查：`bun run typecheck`（`bun x tsc --noEmit`）→ exit 0。
- 本地化：`bun test scripts/i18n/local-catalog.test.ts` → 1 passed / 0 failed（6 assertions）。未执行 `i18n:prepare`；本轮只手工新增 catalog 条目，JSON 由该测试校验。
- `git diff --check` → exit 0。

## 浏览器 mock 验证

使用 `bun run dev:web`（未加计划中建议的 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached`；本轮观测不依赖这两项，但这是与计划命令的偏差）启动 Next.js `http://127.0.0.1:1420`，Tauri/store 为内存 mock。与 ego-browser 配合验证。seed 方式为在页面加载后通过 `plugin:store|set` 写入合成 preset（`legacy-cloud` = `screenpipe-cloud`，`local-byok` = 已配置 model 的 `custom`），不使用真实 Provider 或生产凭据。

- Chat：截图 `/tmp/provider-stage1-chat-repair.png` 显示 “Setup Required”、修复文案、“Go to Settings” 按钮、修复占位符与可见 selector。点击 “Go to Settings” 后 URL 为 `http://127.0.0.1:1420/settings?section=ai&from=home:<id>`，截图 `/tmp/provider-stage1-settings-ai.png` 显示 AI → Models & keys 与两条 preset；评审发现 4 在真实浏览器路径下成立。
- Brain：截图 `/tmp/provider-stage1-brain-repair.png` 显示紧凑 composer 的修复提示、可见 selector（`auto`）且无 Upgrade CTA；评审发现 3 在真实浏览器路径下成立。
- Meeting：打开 “sample meeting” 的 “Ask about this meeting” 面板后，向应用经 `get_screenpipe_base_dir` 解析出的 mock store 键（mock 内的 `/Users/screenpipe/...` 路径字符串，不是真实文件或生产设置）写入同一组合成 preset，面板出现修复提示且 selector 可见：截图 `/tmp/provider-stage1-meeting-repair.png`；展开 selector 显示两条 preset：`/tmp/provider-stage1-meeting-repair-menu.png`；选择 `local-byok` 后占位符恢复为 “ask about this meeting”、输入框可编辑、选择器显示 `llama3.1`、`chat-active-preset-id` 更新为 `local-byok`：`/tmp/provider-stage1-meeting-repaired.png`。
- 浏览器 mock 的限制：mock store 在 reload/路由切换后可能重置为默认 `screenpipe` preset，因此每次导航后都重新 seed；应用读取的是 mock 内由 `get_screenpipe_base_dir` 解析出的 store 键，而不是任意 path 的 store。上述结果只证明前端交互与修复入口，不代表真实 Tauri 事件跨窗口或真实 Provider 请求。

## 未运行 / 阻塞

- 原生构建与 `bun run test:tauri`：未运行（本轮无 Rust/Tauri 改动；按项目规则纯 React 验证不构建 Tauri）。
- 真实 E2E / 隔离启动器：未运行（属于切片 2）。
- 真实 Provider 请求、真实登录、真实跨窗口 Tauri 事件：未运行。
- `i18n:prepare`：未运行（仅手工新增 catalog 条目，未重新生成其他产物）。
- 切片 2、切片 3、Stage 2 迁移：未开始。
- 本记录不宣称“整个产品已去云”：Workflow、建议、每日总结、CLI 等独立执行链不在切片 1 范围。
