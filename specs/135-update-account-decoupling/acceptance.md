# 135 验收：手动更新脱离退役产品账户

日期：2026-11-29。

基线：`648c0902e4322c5e11f77920ebcf334a8938fcb2`；分支 `fix/u03-update-account-gate`。T1 产品、生成绑定、测试与当前功能文档已保存为 `d2defc4045233a343deca58b4a9bf5e8b1147fac`。以下检查针对本分支，不代表 Master-2 或已安装应用已更新。未 push、合并、发布、安装，也未读取真实用户凭据。

## 1. 先红后绿

App 目录、锁定 Vitest 1.6.1，mock 原生事件/命令，不调用官方源。

| 实际命令 | 修改前结果 | 实现后结果 |
|---|---|---|
| `CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run components/update-banner.test.tsx --reporter=dot` | 首批 6 项中 4 failed：无 update-failed 消费者、旧 snapshot 复活 Sign in；非启动错误 | 后续补侧栏/竞态/重复点击/清理用例，整文件 10 passed |
| `CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run components/settings/__tests__/general-settings-update.test.tsx --reporter=dot` | 3 项中 2 failed：旧账户状态阻断及原始错误回显 | 3 passed；首项随后收窄为旧 snapshot 不恢复登录，不声称覆盖旧原生版本的完整重试 |
| `CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run components/update-banner.test.tsx components/settings/__tests__/general-settings-update.test.tsx --reporter=dot` | 见上述分批红测 | 最后一次 2 files / 13 passed，1.29s，退出0 |
| `./node_modules/.bin/tsc --noEmit` | 未单列基线 | 绑定生成后退出0 |

红测来自本会话真实工具运行；未另保存独立原始红日志，不重建或伪造日志。测试中的合成错误串只用于断言不回显，不是真实凭据。

## 2. 原生与绑定

App 目录，每条命令均使用 `PATH="/opt/homebrew/opt/rustup/bin:$PATH"` 前缀，走项目机器级构建队列/sccache，没有裸 Cargo 回退。

| 精确命令 | 实际结果与边界 |
|---|---|
| `bun run test:tauri updates::tests -- --nocapture` | 50 passed / 0 failed；debug-dev 编译3m52s，测试1.01s，队列3m57s释放。保留 401/403 长冷却与既有签名/暂存/重启状态机测试；不是真实 Wry IPC 或官方服务下载 |
| `bun run bindings:generate` | `export_typescript_bindings ... ok`，1 passed，退出0；编译1m13s，队列1m17s释放 |
| `bun run bindings:check` | `tauri_bindings_are_current ... ok`，1 passed，退出0；队列4s释放 |

生成差异仅移除 `PendingUpdateSnapshot.auth_required` 与其旧登录注释；命令参数和返回外形除该字段外不变。没有 tracked schemas 变化。原生测试后仅补充/整理注释，随后绑定生成重新编译当前原生代码。

## 3. 行为与证据范围

- FR-001：正常 updater 与指定版本回退的两处产品 token 读取/header 注入均删除；`app.updater_builder()` 自身配置保留。源码检查不冒充真实网络 header 抓包。
- FR-002：401/403 仍短路自动重试突发并保留长冷却，但不再产生账户 snapshot、登录事件、通知或菜单。失败沿既有分支清除 `update_available` / `pending_update`，返回 Err，托盘与用户主动 force 可重试。
- FR-003：真实 banner/listener 用例覆盖普通、compact、sidebar，失败显示固定安全消息，不呈现 reason；点击重试调用 check 而非 restart，抑制重复点击，拒绝仍可重试；成功 ready 仍走原设置写入/重启交接。覆盖迟到 snapshot 不覆盖新事件、dismiss 和 unmount 清理。
- 检查清单错误过去被 `if let Ok(Some(...))` 吞为“无更新”，现在通过 `check_result?` 传播。该行为变化用于让手动失败可见；托盘调用点现有 Err 分支仍记录失败，未重启已停用的后台巡检。
- FR-004：由官方工具生成并校验绑定；更新源、签名/架构校验、E2E endpoint 特例、下载重试间隔和重启安全门均未改。

## 4. T2 最终联合回归

以下命令在 T1 提交 `d2defc4045233a343deca58b4a9bf5e8b1147fac` 上运行；工作目录 `apps/screenpipe-app-tauri`。采用已锁定的 Vitest 1.6.1，网络/Tauri 均为测试替身，不调用真实账户或更新源。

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
  components/update-banner.test.tsx \
  components/settings/__tests__/general-settings-update.test.tsx \
  --reporter=dot
CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run --config ../../specs/134-composio-account-decoupling/vitest.red.config.ts
./node_modules/.bin/tsc --noEmit
node --check ../../crates/screenpipe-core/assets/acp/screenpipe-tools.mjs
```

结果依次为：**28 files / 303 tests passed**（3.41s）、原始症状 **2 files / 7 passed**（467ms）、tsc 退出0、ACP Node syntax check 退出0；整个串联命令退出0。包含 134 原有 26 文件 / 290 项与本轮 13 项，不与更早 9 文件 / 111 项的重叠试跑相加。输出中的 401/403、Provider 错误来自合成用例。完整原始输出保留在会话工具记录，未另伪造日志文件。

仓库根目录另以 `python3 -I` 执行局部 Markdown 检查：4 个既有文档只检查新增行，另检查 `docs/features/updates.md` 和 135 的 4 个规格文档全文；共 **9 files / 11 local links / 0 errors**，包括新文档围栏、空白和相对链接存在性。此为局部检查，不代表历史 evidence 全量 checker 通过；后者本轮未重跑。

仓库根目录的 `python3 -I` 静态断言确认：`updates.rs` 不含产品 token/Bearer/header 注入、旧 snapshot/登录事件或文案；两个前端生产文件不再消费旧账户状态；生成 snapshot 无 `auth_required`；`update-failed` 两端存在、检查错误使用 `check_result?`，两处 `updater_builder()` 保留。**仅源码合同，不是 header 抓包或真实 IPC。** T1 暂存后 `git diff --cached --check` 通过；T1 提交后 `git diff --check` 与空暂存区检查通过。

## 5. 未关闭与交付

- 真实官方 feed、回退下载、401/403 完整端到端重试、header 抓包、签名安装、Windows/Linux、24h 长跑：**not-run**。未启动真实更新或替换用户应用。
- 官方 feed 和发行/签名独立化仍依赖 035 的方案评审；移除产品 token 不代表服务器会允许匿名下载，不绕过远端认证。
- 真实 Composio SC-005 仍 blocked；U06/U07/U08 和三个后续独立任务不并入本 diff。
- 当前文档同步现行合并事实；035/134 历史 acceptance 不重写。历史证据 checker 的修复另立切片，不通过改历史行号刷绿。
- T1 产品提交为 `d2defc4045233a343deca58b4a9bf5e8b1147fac`；T2 联合回归、静态残余检查与文档局部检查结果已在本页登记，审计状态与验收记录单独本地提交。完成前复核不扩大为合并、安装或真实更新验收。
