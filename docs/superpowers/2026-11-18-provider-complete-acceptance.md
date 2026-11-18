# Provider 完整改造验收记录（阶段 2–5）

日期：2026-11-18
分支：`worktree-provider-stage1-master2`
Worktree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/provider-stage1-master2`
代码基线：`feec5e020`（`fix(provider-stage1): fail closed on invalidated selections and repair legacy Cloud entry points`）

## 基线与状态

- 本轮改动全部是工作树中的未提交修改，未 commit、未 push、未 merge、未开 PR、未打 tag、未发布。
- 切片 2 的 7 个 E2E 文件（`e2e/helpers/app-launcher.ts`、`e2e/specs/chat-local-ai-gateway.spec.ts`、`e2e/specs/first-run-ai-summary.spec.ts`、`e2e/specs/pipe-local-ai-gateway.spec.ts`、`e2e/wdio.conf.ts`、`e2e/helpers/app-launcher.test.ts`、`e2e/helpers/gateway-request-ledger.ts`）保持原样，未修改、未提交。
- 本记录只覆盖本轮实际执行过的命令；没有环境的项目如实记为 blocked / not-run。

## 本轮落地内容

### 阶段二：连接、模型与凭据持久化

- `src-tauri/src/store.rs`：新增 `AIConnection` / `AIConnectionProtocol` / `AIModelEntry` 结构、`aiConnections` 字段、store 读写与恢复；缺失集合的旧 store 读为空集合（`legacy_store_without_ai_connections_reads_empty_collections`），连接按预期 wire 形状往返（`ai_connection_roundtrips_with_expected_wire_shape`）。
- `lib/ai/migrate-ai-connections.ts` + `lib/hooks/use-settings.tsx`：幂等迁移，每个可执行旧 preset 得到 `conn:<preset.id>` 引用，凭据移入连接后清空 `AIPreset.apiKey`，旧 `provider/url/model` 保留。刻意不把 `maxTokens`/`maxContextChars` 复制进模型条目，避免旧值被当作“用户声明”屏蔽运行时已知模型元数据（代码内有中文注释说明）。
- 团队分享：payload 只携带 preset 的 connection/model 绑定，不含 apiKey（`ai-presets-team-share.test.tsx`）。
- 绑定的 TS 类型：`lib/utils/tauri.ts` 由 `bun run bindings:generate` 生成，包含 `AIConnection`、`AIModelEntry`、`connectionId`、`aiConnections`。

### 阶段三：唯一运行时 route 与共享 resolver

- `lib/ai/resolve-connection.ts`：`resolvePresetConnection` / `buildPiProviderConfigFromPreset` fail-closed（`missing_connection`、`missing_model`、`disabled_model`、`missing_endpoint`、`missing_credential`、`unsupported_protocol`），不回落默认 preset / Cloud / 其他连接。
- 调用点统一：`onboarding-live-view.ts`、`generate-title-with-preset.ts`、`summarize-with-ai.ts`、`model-provider.ts`、`daily-summary-pi.ts`、`generate-live-view-with-pi.ts`、`use-chat-conversations.ts`。ACP 分支保持原样。
- `src-tauri/src/pi.rs`：新增 `pi_connection_route` / `pi_connection_env_prefix`，按 `connectionId` 派生 `sp-oai-<hash8>`、`sp-codex-`、`sp-ant-`、`sp-gem-`、`sp-olm-` route 与每连接 `SP_CONN_<HASH8>_API_KEY/_TOKEN`；`build_models_json_with_api_url`、`pi_registry_provider`、`pi_set_model`、`pi_start_inner` 全部使用同一映射；缺 protocol/endpoint 或非 http(s) 一律失败。
- `src-tauri/src/activity_history.rs` / `chat_control.rs`：内置活动的 provider 配置在 `PiProviderConfig` 新增字段后，从连接的 endpoint/apiKey/protocol 取值，未迁移的旧 store 回退到 preset 旧字段。
- `src-tauri/src/workflows_runtime.rs`：只把新字段 `connection_id` / `protocol` 初始化为 `None`（Workflow 继续使用 core 旧结构），运行行为未变。
- 前端热切换比较包含 `connectionId`（`use-pi-session-lifecycle.ts`）。
- 每日总结：显式点击只授权当次运行，不写 `enhancedAI`、不调用托管开关、不改模型名、不携带产品账号 token，工作目录由 `getActiveDataDir()` 解析，不回落 homeDir。

### 阶段四：设置界面与模型发现

- `components/settings/ai-connections-panel.tsx`：连接列表（名称/协议/认证徽标/引用数）、新增/编辑对话框、厂商模板、Base URL、API key（本机保存）、模型目录（发现候选需逐一“添加”才落盘、手动添加、启用开关、Options 三态“未声明”）、被引用连接禁止删除。
- `components/settings/ai-presets.tsx`：preset 编辑器在有连接时切换为连接模式——选择连接与已启用模型；失效连接/停用模型显示修复提示并禁止保存，不自动换连接或模型。
- `lib/ai/discover-models.ts`：10s 超时、1MB 响应上限、仅 http(s)、拒绝重定向、错误脱敏；候选不声明推理/视觉/工具能力，不自动持久化。
- 厂商模板：`lib/ai/connection-templates.ts` 覆盖 10 个厂商，只映射到已有 wire protocol，无新增 adapter。

### 阶段五：厂商模板目录

- `lib/ai/connection-templates.ts` / `connection-templates.test.ts`：openai、anthropic、gemini、deepseek、openrouter、groq、xai、mistral、ollama、lmstudio 的默认 endpoint/protocol/认证方式与唯一 ID。

## 实际执行的验证

以下命令均在 `apps/screenpipe-app-tauri` 下执行；Rust 相关命令前设置
`export PATH="$(dirname "$(rustup which cargo)"):$PATH"`。

### Bindings 与类型

- `bun run bindings:generate` → exit 0。
- `bun run bindings:check` → 第一次 exit 101（`lib/utils/tauri.ts is out of date`）。重新 `bindings:generate` 后再运行 → exit 0。这是既有的 specta 常量导出顺序抖动（`MAX_SCREENSHOT_FRAME_RATE` 行序随机），不是内容差异：`lib/utils/tauri.ts` 的 diff 只有预期的 `AIConnection` / `aiConnections` / `connectionId` 变更。
- `bun run typecheck`（`bun x tsc --noEmit`）→ exit 0。

### 前端测试

- 聚焦清单（17 个新增/受影响测试文件）：

  ```
  bun run test:vitest --run lib/ai/resolve-connection.test.ts lib/ai/discover-models.test.ts \
    lib/ai/connection-templates.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts \
    lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx \
    lib/first-run/summarize-with-ai.session.test.ts lib/__tests__/generate-title-with-preset.test.ts \
    lib/live-views/__tests__/onboarding-live-view.test.ts \
    lib/live-views/__tests__/generate-live-view-proposal.test.ts \
    lib/workflows/model-provider.test.ts lib/workflows/assistant.test.ts \
    components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx \
    components/chat/standalone/hooks/__tests__/send-immediate-feedback.test.ts \
    components/settings/__tests__/ai-connections-panel.test.tsx \
    components/settings/__tests__/ai-presets-connection-binding.test.tsx \
    components/settings/__tests__/ai-presets-team-share.test.tsx
  ```

  → 17 files passed / 0 failed；168 tests passed / 0 failed。

- 全量套件（收尾修复后重跑，含新增用例）：`TZ=UTC bun run test` → 648 files passed / 1 skipped；
  7230 tests passed / 1 skipped；另有 418 个 bun 测试通过。
  - 已知预先存在问题：`components/workflows/workflow-run-progress.test.tsx` 的
    “shows actual reviewed coverage after reload…” 依赖本地时区（非 UTC 时失败，`TZ=UTC` 下通过），与本次改动无关。
- 每日总结提示词 eval：`bun run test:daily-summary-prompt-evals` → 3 files passed，28 tests passed。
  （该 eval 中原先引用“Turn on and summarize”同意流的 3 个用例已按新合同重写：显式点击即授权当次运行。）

### Rust / Tauri

- `bun run test:tauri connection` → 14 passed / 0 failed。包含：
  `pi::tests::connections_derive_independent_routes_from_their_ids`、
  `pi::tests::connection_protocols_map_to_distinct_route_prefixes`、
  `pi::tests::connection_without_protocol_or_endpoint_fails_closed`、
  `pi::tests::two_connections_write_separate_models_json_entries`、
  `pi::tests::connection_api_key_is_never_written_literally`、
  `store::tests::legacy_store_without_ai_connections_reads_empty_collections`、
  `store::tests::ai_connection_roundtrips_with_expected_wire_shape` 等。
- `bun run test:tauri preset` → 22 passed / 0 failed。包含 store 恢复与团队/企业 preset 持久化回归。
- `bun run test:tauri 'pi::tests'` → 97 passed / 1 failed / 4 ignored。
  - 失败项：`pi::tests::shared_pi_extensions_cover_every_pi_harness`（`tinfoil.ts must be seeded for every Pi harness`）。
    该失败在本轮改动前即存在于基线：`git show HEAD:.../pi.rs` 中 `SHARED_PI_EXTENSION_FILES` 仍列出 `tinfoil.ts`，
    而 `PiExecutor::ensure_tinfoil_extension` 只删除该文件；`crates/screenpipe-core` 本轮无改动。
  - 本轮修复：`pi::tests` 首跑发现 4 个 reasoning 元数据回归（legacy `openai`/`anthropic` 配置被我传入原始
    provider 名而不是 registry 映射名，导致 `model_supports_reasoning` 返回 false）。已改为 legacy 分支沿用
    `provider_name`（`openai-byok` / `anthropic-byok` 等），重跑后这 4 个用例全部通过。
- `bun run test:tauri` 会重写被跟踪的 `src-tauri/gen/schemas/`；已按 `AGENTS.md` 只还原这部分生成噪声
  （`git checkout -- apps/screenpipe-app-tauri/src-tauri/gen/schemas/`）。

### 空白与格式

- `git diff --check` → exit 0。

## 浏览器 mock 验证

命令（在 `apps/screenpipe-app-tauri` 下）：

```sh
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

打开 `http://127.0.0.1:1420/settings?section=ai`，使用 ego-browser 操作真实渲染的
`AIConnectionsPanel` / preset 编辑器。测试数据全部为合成数据：mock store 中已有的
`conn:screenpipe`（无模型），以及为验证发现流程在页面内伪造的
`plugin:http|fetch*` IPC 响应；没有向任何真实厂商发请求，也未读取生产凭据。

截图保存在 `docs/superpowers/evidence/2026-11-18-provider-ui/`：

| 文件 | 验证内容 |
|---|---|
| `01-connections-panel.png` | 连接面板：连接列表、协议、认证徽标、引用数、模型为空提示 |
| `02-add-connection-dialog.png` | 添加连接对话框：厂商模板、名称、协议、Base URL、API key、模型目录 |
| `03-discovered-models.png` | 发现候选：`qwen3-8b` / `qwen3-32b` / `llama-4-scout` 仅作为候选展示，需逐个“添加” |
| `04-connections-with-models.png` | 保存后的连接：模型已落盘、带 `Discovered` 标记、启用开关与 Options |
| `05-preset-binding.png` | preset 绑定：AI connection 选择 `Local LM Studio`，Enabled model 选择 `qwen3-8b` |
| `06-delete-guard.png` | 删除保护：被 preset 引用的 `screenpipe` 连接删除按钮为 disabled（title=`Used by 1 presets. Rebind them before deleting.`），未被引用的 `Local LM Studio` 可删 |

说明：该功能为新增界面，改造前不存在“连接面板”；因此没有旧 UI 截图，面板本身即新能力的证据。
浏览器 mock 只证明前端交互与文案，不代表真实 Tauri 事件、真实 Pi 启动或真实 Provider 请求。

## 本轮收尾发现的真实回归与修复

`chat-new-chat-first-message-ux.spec.ts` 在真实 App 中复现出“No preset selected”：E2E
harness 通过原始 `plugin:store|set` 写入一个 legacy preset（绕过 `setSettingsStripped()`
的持久化迁移），应用先按默认 preset 完成首次选择，随后设置列表被整体替换成
`[screenpipe-e2e]`。旧代码在“已初始化后当前选择失效”的分支里只检查删除替代关系，
不回读 localStorage 里仍有效的保存选择，于是 `activePreset` 停在 `undefined`。

这是产品代码的 fail-closed 语义缺口，不是 harness 不兼容，按方向 A 修复：

- `components/chat/standalone/hooks/use-pi-session-lifecycle.ts`：新增
  `adoptSavedSelection()`。当当前选择从列表中消失、且没有明确的删除替代关系时，
  若 `chat-active-preset-id` 指向的 preset 仍在新列表中，则恢复它。保存值属于用户
  自己的显式选择，不是默认项回落；保存值已被删除时仍保持未选中（不回落默认/首项/其他连接）。
- `components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx`：新增
  “adopts a saved selection that appears after the implicit default”；既有
  “keeps a deleted saved selection unselected”“keeps an invalidated implicit selection
  unresolved across later settings updates”“does not adopt a replacement when deletion
  fails before persisting”等用例全部保持通过。
- `e2e/helpers/pi-conversation-harness.ts`：`configureAppPreset()` 在写 settings 时同时
  固定 `uiLocale: "en"`。Local edition 的产品默认是 `zh-CN`，宿主系统为中文时占位符会
  被本地化，而 E2E 断言基于英文原文；这是测试夹具的语言固定，不改变产品默认语言。
  这是既有 E2E 生态与 local edition 默认语言之间的系统性问题，不属于本阶段解决范围，
  后续统一处理前，跑真实 App E2E 时需要同样的固定。

## 真实构建与 E2E

构建（在 `apps/screenpipe-app-tauri` 下，先
`export PATH="$(dirname "$(rustup which cargo)"):$PATH"`）：

```sh
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
```

→ exit 0，`debug-dev` profile，native build queue 共 1m50s；产物
`src-tauri/target/debug-dev/screenpipe-app`（本会话重建于 2026-11-18T12:57Z）。

E2E 运行有三个环境前置（均为运行方式或测试夹具，不改仓库中的构建/启动逻辑）：

1. **必须用本地版构建**：非本地版会启用 `useUsageStatusQuery` 的 `/v1/usage` 轮询，
   触发 `chat-local-ai-gateway.spec.ts` 的“零网关请求”断言。
2. **ownership 顺序绕过**：`wdio.conf.ts` 的 `onPrepare` 先启动本地网关并写入
   `E2E_DATA_DIR`，随后 `startApp` 的 `prepareE2EDataRoot(..., 'fresh')` 会因目录“存在
   但没有本 run 的 marker”而拒绝。运行前固定 run id / data dir 并预置同 run 的
   `.e2e-run-owner.json` 即可；这 7 个 slice-2 文件本身未修改。这是**运行方式绕过**：
   E2E 真实启动 App、真实执行渲染与 IPC，不是跳过或伪造断言。该顺序缺陷属于
   slice-2 的未提交文件，由对应切片修复，不在本轮范围内。
3. **UI 语言固定为英文**：见上节 harness 说明。local edition 默认 `zh-CN`，不固定时
   英文文案断言会失败。

实际执行（工作目录 `apps/screenpipe-app-tauri`）：

| # | 命令核心 | 结果 |
|---|---|---|
| 1 | `SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true SCREENPIPE_E2E_SEED=onboarding,no-recording SCREENPIPE_E2E_RUN_ID=acceptance-new-chat SCREENPIPE_E2E_DATA_DIR=/tmp/screenpipe-e2e-acceptance-new-chat bun run test:e2e --spec e2e/specs/chat-new-chat-first-message-ux.spec.ts` | **1 passing / 0 failing**，13.8s，exit 0 |
| 2 | 同 seed 与网关前置，`SCREENPIPE_E2E_RUN_ID=acceptance-local-gateway SCREENPIPE_E2E_DATA_DIR=/tmp/screenpipe-e2e-acceptance-local-gateway`，`--spec e2e/specs/chat-local-ai-gateway.spec.ts` | **1 passing / 0 failing**，10.5s，exit 0 |
| 3 | 同上，另加 `SCREENPIPE_E2E_PRESERVE_DATA=true`（复用第 2 条的同一数据根与 run id） | **1 passing / 0 failing**，10.8s，exit 0 |

补充说明：

- 第 1 条首次运行时失败于占位符本地化（实际 `提问或描述任务`，期望英文）；固定
  `uiLocale` 后重跑通过。该失败证明“No preset selected”已被修复，否则占位符会被
  `disabledReason` 覆盖。
- 计划 §7 中“普通 run”和“固定 run id run”因 ownership 绕过都使用固定 id，合并为第 2 条；
  第 3 条为 preserve 重启验证。
- 本轮新增用例后，前端全量重跑为：648 files passed / 1 skipped，7230 tests passed /
  1 skipped；另有 418 个 bun 测试通过。全量首跑出现过一次
  `components/workflows/workflow-access.test.tsx` 的单用例失败（满载并行下的时序问题），
  该文件单独连跑 5 次全部通过，且不引用本轮改动的代码；随后全量重跑 exit 0，未复现。
- `bun run typecheck` → exit 0；`git diff --check` → exit 0。
- E2E 构建/运行会重写 `src-tauri/gen/schemas/`，已按 `AGENTS.md` 还原，未纳入改动。

## 本地安装

`app:install:local --check` 通过（PID 30668、原数据目录、主动交接能力、签名身份 `Fenri Local`）。
随后执行：

```sh
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run app:install:local
```

结果与偏差（如实记录）：

- 构建、签名、替换本身成功：旧 CDHash `9fb7453c…` → 新 CDHash `7c31a285…`，
  旧包备份在 `/Applications/.screenpipe-local-install.XmXNMS/screenpipe.app`。
- 第一次尝试在替换前的 requirement 校验失败：本 worktree 基线上的
  `install-local-macos.ts` 用 `-R <requirement>` 传内联表达式，`codesign` 会把它当成
  requirement 文件路径并报 `No such file or directory / invalid requirement specification`。
  该文件在 Master-2 上已被后续提交替换为 `requirementVerifyArgs()`（`-r`，并带
  LaunchServices 重启 helper），因此本地补丁在 rebase 时丢弃，以 Master-2 版本为准。
- 第二次尝试通过了校验并完成替换，但旧脚本的“交接 + 连续写帧”验证在 120 秒窗口内超时
  （receipt `stage=waiting_for_capture`，脚本按设计不强杀、不回滚）。随后确认 App 未在运行，
  用 `open -a /Applications/screenpipe.app` 启动：3030/11435 正常监听，`/health`
  返回 `status=healthy`、`frame_status=ok`，`frames_db_written` 持续增长。
  `time_to_first_frame_ms=73812.9` 说明该机首帧耗时约 74 秒，是 120 秒窗口不足的直接原因；
  Master-2 上已有的重启 helper 修复也会消除这次“替换后未自动拉起”的问题。
- 结论：安装已实际生效且采集已恢复；但**验收记录不声称脚本自带验证通过**。之后在
  Master-2 基线上重跑安装脚本属于独立事项。

## 未运行 / 阻塞

- 真实厂商 Provider 请求、真实凭据、真实登录：未运行（按要求只用合成设置与本地 mock）。
- 真实 Tauri 原生 App 手动验证（TCC 身份、真实 Pi 二进制启动）：未运行；由 E2E 构建覆盖的部分见上节。
- 切片 2 的隔离启动器 E2E 文件：保持未提交、本轮不触碰。
- Workflow / enterprise / 团队策略 / `crates/screenpipe-core` 运行时行为：未修改，按计划留给后续规格。
- `e2e/specs/first-run-ai-summary.spec.ts`、`e2e/specs/pipe-local-ai-gateway.spec.ts`：本轮未运行；
  它们是 slice-2 的未提交文件，验收由各自切片负责。

## 与计划 / 旧文档的偏差

1. `pi::tests::shared_pi_extensions_cover_every_pi_harness` 为基线自带失败，非本轮引入，未修复（超出本计划范围）。
2. `bindings:check` 存在既有的 specta 常量导出顺序抖动，需重跑一次 `bindings:generate` 才能稳定通过。
3. 迁移不复制 `maxTokens`/`maxContextChars` 到模型条目（与计划伪代码不同），原因见上。
4. E2E 在本地版构建上运行，需固定 run id / data dir 并预置同 run 的 ownership marker
   （绕过 `wdio.conf.ts` 的 onPrepare 顺序缺陷），并在 harness 中固定 `uiLocale: "en"`；
   这些都不修改 slice-2 的 7 个未提交文件。
5. `components/workflows/workflow-access.test.tsx` 在全量首跑出现过一次时序 flake
   （单独连跑 5 次通过，随后全量重跑通过），与本次改动无关，未修改该测试。
