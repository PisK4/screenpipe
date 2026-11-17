# 本地版 Pipe 开放与实机验收 Implementation Plan

> **For agentic workers:** 按下列任务逐项执行；用户已授权实施、本地 App 安装，并在后续明确要求审查未提交内容、提交及合并到 `Master-2`。

**Goal:** 本地个人版取消 Pipe 商业数量上限，并验证真实 App 的无账号录制和读取生命周期。

**Architecture:** 启动配置与运行中令牌更新复用 `SettingsStore::restricts_paid_local_features()`。只有编译为本地版且确认为个人模式时取消限制；保留组织、安全、隐私与 OS 权限边界。实机使用官方 E2E 构建和隔离数据、端口。

**Tech Stack:** Rust、Tauri、Bun、WebdriverIO、Screenpipe HTTP／CLI／MCP。

**Spec:** 用户本会话要求；`AGENTS.md`；`docs/macos-dev-builds.md`；`apps/screenpipe-app-tauri/e2e/README.md`。

## Global Constraints

- 功能实现仅在 `fix/local-edition-pipes-e2e` Worktree 修改；后续按用户授权审查其他工作区未提交内容，并将已验证改动合并到 `Master-2`。
- 初始隔离验收不停止现有用户录制、不覆盖已安装 App。用户后续明确要求重新构建并安装替换，允许通过既有主动交接路径短暂重启；保留原数据、设置与旧 App 备份，不强杀活动录制。
- 原生编译只用官方队列；队列／sccache 不可用即停止原生检查。
- 不伪造付费身份，不绕过 PII、API auth、用户暂停或系统权限。
- 用户已授权本地 commit 和合并到 `Master-2`；未授权 push 或公开 release。

---

### Task 1: 统一 Pipe 策略并回归

**Files:** 修改 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 与 `commands.rs`；测试放在 `store.rs` 现有 tests。

**Interfaces:** 消费 `local_edition::personal_access(&SettingsStore) -> bool` 与 `personal_access_for_app(&AppHandle) -> bool`，保持所有现有接口不变。

- [x] 增加本地版回归：空账号构建 config，实际 `PipeManager::install_pipe` 安装 4 个禁用的本地 Pipe，每次安装前刷新令牌策略；序列化／恢复 SettingsStore、重建 manager，确认 4 个全部加载且仍无上限。
- [x] 修复前用精确测试名运行官方原生入口，新回归确实因 `Some(2) != None` 失败。
- [x] 启动设置改为 `config.max_non_template_pipes = self.restricts_paid_local_features().then_some(2);`。
- [x] 共享 predicate 改为 `!crate::local_edition::personal_access(self) && self.is_free_or_unattributed_user()`。
- [x] `set_cloud_token` 无 settings 回退改为 `.unwrap_or_else(|| !crate::local_edition::personal_access_for_app(&app))`。
- [x] 旧 pipe 策略测试同时适配本地／普通构建；本地 `pipe` 40 passed，普通构建 39 passed，managed 部署矩阵 1 passed（11 个隔离场景）；`git diff --check` 通过。

### Task 2: 真实 App 验收

**Files:** `apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts`；跟踪验收报告为 `docs/superpowers/2026-11-17-local-pipes-e2e-acceptance.md`，原始阶段 JSON 与截图留在隔离结果目录 `apps/screenpipe-app-tauri/e2e/results/local-edition-yC8jWS/`。

**Interfaces:** Tauri `get_env`、`get_local_api_config`、`set_cloud_token`、`start_capture`／`stop_capture`；HTTP `/health`、`/search`、`/pipes`；CLI 与 MCP 连接同一隔离实例。

- [x] `bun run build:tauri:e2e` 在本地版／cached 输入下通过官方队列构建；验证端口 3171／11771／4471 空闲后启动独立签名 E2E App。签名包 WebDriver 监听成功；签名校验通过。
- [x] 隔离目录 `apps/screenpipe-app-tauri/e2e/results/local-edition-yC8jWS`；真实截图已保存并检查。无账号 `not_required`、`managed=false`、`historyRestricted=false`；权限实测 screen=granted、accessibility=denied、microphone=empty。
- [x] 真实 API 安装 4 个 disabled Pipe；`set_cloud_token(null)` 后再安装并经 `/pipes` 磁盘重载，正常启动、应用内重启、进程强制终止后同目录重启均保留 4 个。
- [x] 49 小时合成历史经现有 `/add` writer 写入；HTTP 和真实 MCP stdio 可查询。CLI 与 App 同时访问触发已知 unix-excl 单进程独占锁；先通过 E2E `stop-server` 有序停止测试后端并释放 DB owner 后，官方 CLI 从干净临时目录搜索成功并命中同一 marker。fixture 明确是合成数据。
- [x] 用户要求安装后，正式签名本地版已替换 `/Applications/screenpipe.app`：旧 PID 62278 主动排空并关闭 SQLite，新 PID 55769 沿用原目录、无账号启动；真实 `frames_db_written` 从 11 增至 89，切换前历史可读。
- [ ] 独立 E2E 包的真实 pause drain／resume 仍未完成：该测试包 Accessibility denied、持久帧为 0；不得套用到现已正常采集的安装包。音频未验收，生产实例沿用原 disabled 配置。
- [x] 同目录进行了 App 内正常重启（PID 58108 → 64281），新实例 capture intent/running=true；并在另一个阶段对测试 PID 54306 执行 SIGKILL 后同目录重启，HTTP/MCP/CLI、4 Pipe 和历史 fixture 均可重新读取。该结果证明手动重启后恢复，不等于自动 watchdog 恢复验证。
- [x] 验收命令、截图和逐阶段结果保存在 `apps/screenpipe-app-tauri/e2e/results/local-edition-yC8jWS/`；真实采集阻塞明确记录，未把权限未授予算通过。`git diff --check` 与 E2E 脚本语法检查通过。

### Task 3: 本地构建安装流程脚本化

用户后续要求总结安装经验，供之后的 Agent 复用。入口使用已有 Bun 工具链，避免另写一套 Makefile 构建步骤。

- [x] 新增 `scripts/install-local-macos.ts` 和 `bun run app:install:local`；调用官方签名构建队列，移除 E2E 环境污染，校验签名与版本，原子交换、保留备份并发送旧实例主动交接事件。
- [x] 检查当前 PID、启动时间、已注册 CDHash、数据目录和持久采集状态；安装后等待新 PID、标准端口和连续持久帧。失败保留现场，不强杀或自动回滚活动实例。
- [x] 5 项 Bun 测试通过（24 个断言），包括临时目录真实 `RENAME_SWAP`；TypeScript 检查通过；真实 `--check` 通过且未重启 App。
- [x] 在 `docs/macos-dev-builds.md` 记录使用方式、限制、失败处理与验证边界；README 指向同一说明。
- [x] 独立只读复核脚本与原生主动交接路径，未发现阻断问题；未重启 App。
- [ ] 该脚本的整条构建安装入口未再次对生产实例执行；本次实际安装已通过逐步手动执行验证，不重复中断用户录制。
