# Acceptance: Composio 账户解耦与关联账户清退修复

**日期**：2026-11-29

**状态**：客户端/原生/CLI 修复已在隔离分支保存为五笔本地提交，指定回归通过；真实 Composio OAuth/MCP 验收 **blocked**。不是全产品去账户化完成声明。

**基线**：`ee4c766b3b37615989be8ef42a0ecc715906716a`。分支 `fix/cloud-account-retirement-audit`；不 merge、push、发布或替换用户 App。五笔产品提交核验见末节；审计/规格/证据另存文档提交。关联切片见 [related-fixes.md](related-fixes.md)。

## 1. 基线与红测

| 范围 | 修改前的实际结果 | 解释 |
|---|---|---|
| 原 Composio suite | 2 files / 9 passed | 全部预置产品 token，没覆盖新装 |
| 原助手前端 suite | 14 passed | piStart mock，未覆盖原生硬门 |
| 原消费者 suite | 4 files / 22 passed | 旧套餐模型改写反而被当预期 |
| 隔离原始复现 | 2 files / **7 failed** | Composio 空账户五卡 + Pipe 模型改写/旧 hosted 误选；见 [baseline-red.log](evidence/baseline-red.log) |
| 新 helper / Card | 11 红 / 8 红 | 新 consumer 合同未实现；此后补错误分类另有 3 红 |
| Pi / ACP | 8 failed / 12 passed | 新 consumer 与未知状态断言失败 |
| Pipe 新候选两批 | 7 failed / 31 passed；4 failed / 26 passed | 真实 helper/组件捕获模型改写、retired/空模型误选 |
| 原生 runtime | `processing_stays_available_with_byok_without_a_cloud_account` 退出 101 | false != true，原生生产 runtime 门禁 |
| 桌面账户入口 | 4 files / 10 failed / 30 passed | 全构建导航、显式 loadUser、旧深链与后台账户路径 |
| Workflows 本地 reason | 1 failed / 32 skipped | 旧 UI 仍提示连接产品账户 |
| Pi 日志错误 | 2 failed | 403 / model_not_allowed 被误报成升级套餐 |
| 邮件任务安装漏洞 | 2 failed | fixture 模拟真实后端保留 source enabled=true；旧代码仍安装邮件任务 |
| CLI 入口 | 1 failed | `retired product account command login still parses` |

除原始 [baseline-red.log](evidence/baseline-red.log) 外，上述分阶段红测为本会话工具/子代理运行记录，不伪造独立原始日志文件。初始配置/alias 启动错误不算产品红测。

## 2. 最终前端联合回归（主线程复跑）

工作目录：`apps/screenpipe-app-tauri`；已安装 Vitest **1.6.1**。测试 mock 网络/Tauri，不读取真实用户设置或凭据。

```sh
CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run \
  lib/composio.test.ts \
  components/settings/__tests__/composio-card.test.tsx \
  lib/pipe-connections.test.ts \
  src-tauri/assets/extensions/__tests__/connection-gate.test.ts \
  src-tauri/assets/mcp/__tests__/screenpipe-tools.test.ts \
  lib/utils/pick-pipe-agent.test.ts \
  lib/utils/gemini-agent.test.ts \
  components/onboarding/final-setup-step.test.tsx \
  components/settings/starter-skills-card.test.tsx \
  components/settings/__tests__/pipe-create-dialog.test.tsx \
  components/__tests__/pipe-store-error-state.test.tsx \
  components/__tests__/pipe-store-install-agent.test.tsx \
  app/onboarding/page.test.tsx \
  components/first-run/next-steps.test.tsx \
  components/post-install-connections-modal.test.tsx \
  lib/hooks/__tests__/settings-logout-persistence.test.tsx \
  lib/auth-guard.test.tsx \
  components/settings/__tests__/settings-navigation.test.tsx \
  components/deeplink-handler.test.tsx \
  lib/chat/__tests__/auth-errors.test.ts \
  components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx \
  lib/hooks/__tests__/settings-input-capture.test.tsx \
  lib/workflows/assistant.test.ts \
  lib/workflows/model-provider.test.ts \
  components/workflows/workflow-loading.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-log-listener.test.ts \
  --reporter=dot
./node_modules/.bin/tsc --noEmit
node --check ../../crates/screenpipe-core/assets/acp/screenpipe-tools.mjs
```

**结果**：26 files / **290 tests passed**，3.12s，退出 0；tsc 和 Node syntax check 退出 0。[保存输出](evidence/client-regression.log)。日志中的 401/403 是合成失败用例，不是真实官方账户请求。该结果包含邮件任务零安装、29 项首启（含明确延期说明）、真实商店安装点击链 2 项、33 项 Workflows loading 和 2 项 Pi 日志测试。CLI 注释/帮助收尾后，主线程以本页环境重跑 `cargo test -p screenpipe-engine --lib cli`：222 passed，退出0。

原始症状复验：

```sh
CI=1 ./node_modules/.bin/vitest run --config ../../specs/134-composio-account-decoupling/vitest.red.config.ts
```

当前结果：2 files / **7 passed**，退出 0。保留修改前红日志，不把弱症状断言当完整 consumer 功能验收。

App `node_modules` 是指向主 checkout 已安装依赖的本地符号链接，不是产品依赖变更。Workflows UI 的 file: 副本原先过期；子代理执行 `bun install --frozen-lockfile` 刷新了该副本（exit 0，1 package），lockfile 无变更。最终联合回归在刷新之后运行。

## 3. 原生验证（子代理执行；主线程另复跑 bindings 检查）

目录 `apps/screenpipe-app-tauri`，每条命令使用 `PATH="/opt/homebrew/opt/rustup/bin:$PATH"` 前缀及项目机器级队列/sccache；没有裸 Cargo 回退。

| 精确命令 | 结果 | 限制 |
|---|---|---|
| `bun run test:tauri workflows_runtime::tests -- --nocapture` | 26 passed / 0 failed | runtime 生产函数和返回类型合同；不是真实 AppHandle 助手启动 |
| `bun run bindings:generate` | 1 passed | Specta 导出命令 doc 变化；公开参数和返回类型不变 |
| `bun run test:tauri retired_account_login_error_is_explicit_and_points_at_local_setup -- --nocapture` | 1 passed / 0 failed | 仅错误常量测试；命令函数体直接 Err，无外部调用 |
| `bun run bindings:check` | `tauri_bindings_are_current ... ok`，1 passed | 生成文件仅 openLoginWindow JSDoc 差异，无全文件重排 |

队列均正常释放；`src-tauri/gen/schemas` 无 tracked 变化。首次尝试用 MockRuntime 调固定 Wry 命令发生 E0308，已撤回不兼容测试；不能声称实际 IPC 调度覆盖。

## 4. CLI / core 验证（子代理执行）

仓库根、仅 workspace crate，**不适用于 src-tauri**。可复跑环境（无凭据）：

```sh
export PATH="$HOME/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
export RUSTC_WRAPPER=sccache
export CARGO_TARGET_DIR=/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/target
```

`RUSTUP_TOOLCHAIN` / `SCCACHE_DIR` 未设置；rustc/cargo 1.94.0；sccache 0.19.0。

| 精确命令 | 实际结果 |
|---|---|
| `cargo test -p screenpipe-engine --lib retired` | 2 passed |
| `cargo test -p screenpipe-engine --lib local_credential_cleanup` | 1 passed |
| `cargo test -p screenpipe-engine --lib provider_combos` | 1 passed |
| `cargo test -p screenpipe-engine --lib cli` | **222 passed**，0 failed |
| `cargo test -p screenpipe-core --lib missing_store_does_not_bootstrap_a_hosted_default_agent` | 1 passed |
| `cargo test -p screenpipe-core --lib explicit_acp_agents_resolve_without_changing_the_legacy_default` | 1 passed |
| `cargo test -p screenpipe-core --lib pipes::tests::scheduled_run_skips_stale_agent_and_falls_back_after_hosted_quota` | 1 passed |
| `cargo check -p screenpipe-engine --bin screenpipe` | 退出 0，既有 warning |
| `cargo check -q -p screenpipe-core` | 退出 0 |

这些过滤集合有重叠，不相加成唯一测试数量。无真实 store、登录、账号轮询或凭据清理操作。

## 5. Browser Mock 与 E2E 边界

启动命令：

```sh
SCREENPIPE_WEB_PORT=1438 SCREENPIPE_WEB_API_PORT=34338 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

ego-browser TaskSpace 3 / p1，在 `/home?section=connections` 搜 Gmail 并打开卡片。实际可见 consumer key 输入、Connect Composio、Manage apps in Composio 和 No Screenpipe account is required；没有填写 key、打开外部账户或执行真实授权。仅 transcript snapshot，无截图产物。浏览器任务已 finish，自己的 dev server `bxdg6dec8` 已停止。

- Mock 只能证明实际 UI 入口，不证明真实 MCP/SecretStore/OAuth。
- 新文案当前存在英文 fallback，未做全量翻译校对。
- `e2e/specs/pipes.spec.ts` 更新模型保留断言并做语法检查；该 suite 本来 describe.skip，**未运行**。
- onboarding-redirect 的旧产品登录描述已同步；原生 E2E **未运行**。

## 6. 134 验收标准

| 标准 | 状态 | 证据 / 未关闭项 |
|---|---|---|
| SC-001 空账户五卡有配置出口 | 本地合同 passed | 真实 Card + helper 路径，非仅删文案；Mock 入口可见 |
| SC-002 准确探测/保存与零隐式 relay | mock 合同 passed | 精确 endpoint/header、probe先于PUT、阶段错误脱敏；真实 SecretStore 写故障未注入 |
| SC-003 Pi/ACP/Pipe 状态一致 | 本地测试 passed | 实际 server id、unknown/needs_verification、native 权威、picker mcp:键；真实任务工具执行/allowlist 未跑 |
| SC-004 旧配置安全 | mock 合同 passed | 旧 relay/secret不自动覆盖或DELETE、同名保护；删除沿用既有 Custom MCP，不新增替换事务 |
| SC-005 真实 consumer 连接/重启/只读调用/撤权 | **blocked** | 无安全测试账户；不读取用户现有 SecretStore、不在聊天索取 key、不用 mock 代替 |

T1–T4 的实现与指定本地测试已完成；T5 本地文档/复核完成，live 子项仍 blocked。未验收真实第三方 OAuth、官方 relay/更新下载、Windows/Linux、原生完整产品流程、出网抓包或长跑。普通 Connector broker 的第三方授权与本地 auth 未被删除，但本轮没有重做所有 provider live 正向回归。

## 7. 未关闭与交付状态

- U03 手动官方更新的旧 Bearer/auth_required；U06 官方商店/CLI 默认源及发布/状态旧登录依赖；U07/U08 仍独立待办。
- get/set_cloud_token、存量安全读取、无生产入口旧组件和死状态未全仓清理；旧已有 Agent/Pipe 不自动迁移。CLI set-default 显式旧引用仍可保存，执行沿用既有 fail-closed。
- 主 checkout 并行推进的 C171 文档提交未混入本 worktree；验收以本页登记的隔离分支提交及证据为准，不冒称 Master-2 或已装 App 已修。

## 8. 收尾检查与本地提交

- 相对基线新增/修改 **16 份 Markdown**，检查 160 个相对链接及围栏：新增问题 **0**；保留 `pipes.md` 的 2 个既有缺失链接。该局部检查退出0，不代表全量文档 checker 通过。
- 追加 batch-04 兼容说明后复跑 `python3 -I docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py`：files=29、links=590、source_refs=767、fence_pairs=35、trailing_whitespace=0，**退出1**，不是通过。51项包括2个原有坏链接、38个原有历史行号越界，以及本轮精简Composio源码导致的11个新增历史行号漂移。batch-04 明确固定旧版本，故保留原证据，不伪改历史行号为新实现。当前文档已另述134合同。
- `git diff --check` 退出0；无 tracked schemas 噪声；凭据样字符串检查未发现非fixture的ck_/ak_字面值；不等于全仓secret审计。
- 本轮曾未遵循逐Task即时提交，收尾仅按有界切片补齐本地提交，不伪称当时已提交。原生、CLI、Pipe、Composio与验收分别留提交边界，未push/merge/安装。
- 完成前 advisor 已返回。逐条复核：旧 Composio helper 在 apps/packages 无残留；Pipe 生产调用全部为两个参数；卡片已展示固定安全的格式/探测/保存分类消息（11项测试），不是统一错误。文档 checker 的精确数字来自真实脚本运行，退出1明确保留；下表仅登记已由工具确认成功的产品提交。
- 主线程独立运行 `PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run bindings:check`：`tauri_bindings_are_current ... ok`，1 passed、退出0，debug-dev 编译1m30s，队列1m34s释放；get/set_cloud_token 保留。batch-04仅追加固定旧版本/134说明，不改原取证或行号。

| 本地提交 | 有界交付 |
|---|---|
| `fe5a389f4` | Pipe 保留用户模型、候选过滤、商店 `agent` / `ai_agent` 正确接线，以及 CLI 缺 store 不生成 hosted 默认 |
| `5a8f3076a` | Composio consumer MCP、五卡及首启/安装后入口、Connections/Pi/ACP 消费者与功能文档 |
| `33f000ae7` | Workflows 助手去产品 token 门禁及本地不可用原因 |
| `fb2a2ec1e` | 桌面/原生产品账户入口、深链/会话恢复与误导错误提示退役 |
| `b90bf4bc2` | CLI login/whoami、云额度提醒及新 hosted Agent 入口退役 |

五笔提交均位于 `fix/cloud-account-retirement-audit`，提交署名已核对；未修改主 checkout 分支。审计/规格/红绿证据由独立文档提交保存，其最终 SHA 以实际提交结果为准，不在文件中猜测自身 SHA。

安装配置失败仍沿用原有静默catch，真实安装事务恢复未新增；E2E未运行。
