# Provider Stage 1 评审修复与验收记录

<!-- doc-covers: apps/screenpipe-app-tauri/components/chat/standalone/hooks, apps/screenpipe-app-tauri/components/settings/ai-presets.tsx, apps/screenpipe-app-tauri/components/rewind/ai-presets-selector.tsx, apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx, apps/screenpipe-app-tauri/src-tauri/src/pi.rs, apps/screenpipe-app-tauri/e2e, apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json -->
<!-- doc-verified: 90f16c8361b6363ab46b0b21093f412bead80592 -->

> 2026-11-18，本记录覆盖该基线及随本文件提交的评审修复；下列测试在提交前的同一份代码上完成。代码修复、70 项前端回归、35 项原生测试、21 项本地化测试和两组类型检查通过。真实 E2E、真实账户登出和完整浏览器视觉验收尚未完成。此结论不代表全产品已去除运营方云依赖。

## 范围与代码状态

- 用户确认沿原阶段一路径 B：所有构建的桌面 Pi 移除 Screenpipe Cloud 注册与派发，不新增个人/组织分支。SDD 由另一线程纠正，本轮没有改 `specs/001`。
- Worktree：`.claude/worktrees/provider-stage1-master2`；分支：`worktree-provider-stage1-master2`。
- 原阶段一五个提交：`08972eea0`、`ceb0fc5fb`、`2f45a66d8`、`993440b5e`、`90f16c836`。本轮以最后一个提交为基线；代码、测试和此验收记录作为一个评审修复提交保存。
- 保留 Chat、Pi/ACP 与用户自配 Provider；不做 Stage 2 存储迁移，不修改采集、SQLite 写入、团队分享、企业策略或独立 Workflow/建议/core 调用链。
- 用户于 2026-11-18 授权提交本轮修复。未推送、合并、开 PR、打 tag 或发布；未使用 reset、rebase、stash 或 force push。

## 评审发现与处理

| 问题 | 本轮处理 | 证据边界 |
|---|---|---|
| 所选 Cloud/BYOK 启动失败后自动尝试其他 preset，消息目的地与用户选择不符 | 删除发送前自动 fallback；只启动本次选定连接；缺少选择则拒绝 | 真实 send hook 的 4 项测试，改前全部失败，修后通过；未向真实 Provider 发送消息 |
| 旧 Cloud 默认项被标成配置完成 | 卡片和编辑器显示修复提示；不计入已配置默认项 | Settings 真实组件渲染测试 |
| 旧 Cloud 切 custom 沿用 Screenpipe URL，触发模型发现 | 用户切换时清空旧托管 URL/model；保存前不修改原 preset | 真实编辑器点击流程断言 URL 为空、HTTP/gateway 调用数为零 |
| selector 的 ACP rollout 关闭后回落隐藏 Cloud；旧 Cloud/`pi` 仍停在不可用模型表单 | 清空当前选择，保留 formData；要求用户显式选择可用连接，并显示修复提示 | selector 覆盖 ACP、Cloud、`pi`；无 Model 控件、保存禁用、原对象不变、切 custom 零请求 |
| 旧 selector 测试仍点击 Screenpipe | 更新可见 Pi/Codex 流程；复制测试使用受支持的 ChatGPT fixture | selector 共 27 项通过；复制、删除、命名与受控选择仍覆盖 |
| 首次登录 marker 只改内存，未通知调用方保存 | `upgradeAnonymousDefaultPreset` 首次标记返回 true，移除不可达分支 | normalization 13 项通过；保留用户改过的 prompt 和旧 preset |
| Pi 配置拒绝发生在安装/配置写入之后 | 在启动准备和会话复用前解析 Provider/model；custom 要求绝对 HTTP(S) URL | 解析 helper 测试 + 调用位置代码复核；没有用测试证明所有启动副作用 |
| 缺少清空配置的停机证据 | 抽取原 command 的清理 helper；删掉 PiManager 未读取的 AppHandle 成员以便测试真实 stop | 合成子进程测试证明 chat 退出、stdin/child 清理、其他会话仍运行、无 chat 时幂等；不等于真实 UI 登出验证 |
| E2E 仍要求 Cloud 聊天成功 | 改为真实 `pi_start` 拒绝、无残留进程和 gateway 零请求；通用首消息 UX 改本地 custom mock | 定向 TypeScript 通过，真实 E2E 未运行 |
| E2E 缺失/坏请求文件被当作零请求 | 最多约 1 秒重试读/解析，持续失败则测试失败；兼容每 250ms 非原子镜像写入 | 类型检查通过；未实跑 WDIO |

原 reviewer 曾运行组件组 78 文件/615 项，其中 1 项旧 Cloud 选择断言失败；lib 312 文件/3658 项通过。这是独立评审结果，以下才是本轮最终复跑记录。

## 本轮实际检查

以下命令除明确标注外从 worktree 根目录执行。输出日志位于本机 `/tmp`，摘要和精确命令保留在此文件。

### 前端：70 项通过，exit 0

```sh
DEBUG_PRINT_LIMIT=1800 bun run --cwd apps/screenpipe-app-tauri test:vitest --run components/rewind/ai-presets-selector.test.tsx components/settings/__tests__/ai-presets-legacy-cloud.test.tsx components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts lib/hooks/__tests__/use-pi-models.test.tsx
```

6 文件：selector 27、Settings Cloud 2、发送选择 4、preset switch 21、settings normalization 13、usePiModels 3。日志 `/tmp/provider-stage1-final-ui.log`。存在 React 异步更新未包 `act` 的警告（ACP/ChatGPT 相关 fixture）和 Vite CJS 提示，没有测试失败。

本轮中间失败已修复：selector 标签应为 `Base URL`；复制 fixture 的旧 Cloud 上下文数值不符合直接连接的原生 HTML 表单最小值，已改为有效值。没有削弱表单校验来通过测试。

### 原生：35 项通过，三个命令均 exit 0

```sh
PATH="/Users/pis/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" bun run --cwd apps/screenpipe-app-tauri test:tauri provider_stage1
PATH="/Users/pis/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" bun run --cwd apps/screenpipe-app-tauri test:tauri test_build_models_json
PATH="/Users/pis/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" bun run --cwd apps/screenpipe-app-tauri test:tauri store_json_has_presets_rejects_empty_or_missing
```

- `provider_stage1`：3 passed，包含真实合成子进程 stop。
- `test_build_models_json`：31 passed，包含本地 wiremock 的 gateway `/models` 零请求断言、Cloud 注册为空、BYOK/Ollama/Gemini/ChatGPT 配置回归。
- `store_json_has_presets_rejects_empty_or_missing`：1 passed，设置恢复防线保持。
- 三次均通过官方 machine-wide native queue，日志明确记录取得/释放 build slot，使用 `debug-dev`；未接受本地编译 fallback。
- 日志：`/tmp/provider-stage1-native-tests.log`、`/tmp/provider-stage1-native-models.log`、`/tmp/provider-stage1-native-store.log`。现有未使用项警告仍存在。
- 只恢复这次 native pre_build 生成的四个 `src-tauri/gen/schemas/*.json` 差异；JSON 结构核对显示为 E2E 权限特性切换噪声，最终工作树无这些改动。

### 类型检查：两组通过，exit 0

```sh
bun run --cwd apps/screenpipe-app-tauri typecheck
```

最终前端日志：`/tmp/provider-stage1-final-typecheck.log`。

从 `apps/screenpipe-app-tauri` 执行：

```sh
./node_modules/.bin/tsc --noEmit --target ES2022 --module ESNext --moduleResolution node --esModuleInterop --strict --skipLibCheck --types node,mocha,@wdio/globals/types e2e/helpers/pi-conversation-harness.ts e2e/specs/chat-local-ai-gateway.spec.ts e2e/specs/chat-new-chat-first-message-ux.spec.ts
```

全量 `e2e/tsconfig.json` 不计为通过：reviewer 尝试时遇到既有 Bun globals / ACP / meeting WDIO 类型错误，本轮最终只通过上述相关文件检查。

### 本地化：21 项通过、离线生成通过

```sh
bun test apps/screenpipe-app-tauri/scripts/i18n/prepare.test.ts apps/screenpipe-app-tauri/scripts/i18n/local-catalog.test.ts
SCREENPIPE_I18N_MODE=cached bun run --cwd apps/screenpipe-app-tauri i18n:prepare
```

均 exit 0；测试 21 pass / 0 fail，日志 `/tmp/provider-stage1-i18n-tests.log`。没有调用翻译服务。新增英文提示在离线 source 的 ID 为 `6746babc657b4ea2`，生成的 `zh-CN` 翻译为“Screenpipe Cloud 已不可用。请选择 AI 连接以修复此预设。”。其余未翻译文案按既有规则回落英文。

`git diff --check`：exit 0。

## 浏览器与真实运行限制

启动过：

```sh
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run --cwd apps/screenpipe-app-tauri dev:web
```

在独立 Ego TaskSpace 19 的 localhost mock 中确认：首页默认输入不可发送，提示未选模型；设置的模型与密钥页显示一条默认未配置 preset 和 `Not set`，没有 `Default preset configured`。这是浏览器 mock，未启动 native 录制或读取生产设置。

旧 Cloud mock 注入、编辑器截图操作被自动审批拒绝，工具理由为 `Stage 2 classifier error`；部分其他命令曾因 `auto/glm-5.3-flash` 暂不可用而延迟。后续类型检查、本地化与清理已成功，旧 Cloud 浏览器注入和截图未完成。没有生成可声称为浏览器验收的截图。自启 dev server 已停止，1420 无监听；TaskSpace 19 已关闭。

已由组件测试与代码复核确认的变化，可用以下 ASCII 对照审阅；它不是浏览器截图：

```text
旧 Cloud 预设                    修复后
Default preset configured       默认项不计入“已配置”
空的 Cloud 模型选择器            Cloud 已不可用，请选择 AI 连接
失败后可能改发另一条 preset       当前连接失败；消息不发往其他连接
切 custom 沿用运营方 URL         custom URL 清空，等待用户填写
```

仍未运行：真实 WDIO/Tauri E2E、真实 Provider、真实账户登出/切换/令牌失效、录制持久化/重启恢复、Windows 原生。E2E launcher 会处理固定端口与目录，本轮没有以测试为由终止未知实例。

## 已知余项与后续边界

1. `use-pi-session-lifecycle.ts` 仍有默认 preset/首项选择逻辑；本轮只移除了发送启动失败后的自动换 Provider，不能宣称所有选择层都 fail-closed。`needsLogin` 与 selector 的旧 Cloud 登录提示尚有残留；登录不能恢复已移除的 Cloud，需后续统一成连接修复入口。
2. `ensure_pi_config` 保持共享 models/auth 文件的 merge 语义，没有清空其他 Provider。生成 JSON 无 Cloud 不代表用户磁盘上的旧 Cloud 注册或凭据已经清理；存储清理不在本轮。
3. `crates/screenpipe-core/src/agents/pi.rs` 的 PiExecutor 仍支持运营方 Cloud（CLI/Pipes 路径）。
4. pi-acp 的 `web-search-local` 仍经本地 `/v1/web-search` 代理到云；raw Pi 的 `SCREENPIPE_API_KEY` 注入仍存在。
5. `suggestions.rs` 仍独立调用 gateway；`lib/workflows/assistant.ts`、`lib/workflows/model-provider.ts` 与 `workflows_runtime.rs` 的 intelligent/default 配置仍有 Cloud。这些路径可能可达，不能沿用旧稿“本地一定不可达”的假设；进入已拒绝 Cloud 的桌面 Pi 时会失败，需要后续连接改造。
6. `workflow_video_cli.rs` 仍要求产品 key 与 gateway。
7. 保留内置功能是后续迁移方向；此阶段没有证明所有内置 AI 功能都已接入 BYOK，也没有完成全产品离线验收。

## Stage 2 交接门槛

仍未实现 `aiConnections` 存储迁移。参考 `2026-11-17-local-ai-connections-schema-review.md` §6，尚需定稿：`connectionId` 派生还是 UUID、`apiKey` 内联并由既有 encryptStore 保护、Gemini / ChatGPT OAuth 的 v1 特例。嵌套单份 models 目录是该稿的设计建议，不能误报为用户已逐项确认。

本轮用户确认的是最终移除运营方云依赖以及继续阶段一路径 B，不是 Stage 2 schema 已拍板。后续先同步更正后的 SDD 和 schema 决议，再推进迁移；同时保留至少一条未配置 preset 与现有设置恢复规则。
