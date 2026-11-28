# 134 关联的账户清退修复切片

**日期**：2026-11-29

**基线 / 工作区**：`ee4c766b3b37615989be8ef42a0ecc715906716a` / `fix/cloud-account-retirement-audit`。

**状态**：本地实现和指定回归通过；按任务整理本地提交，未合并/发布，不是全产品实机验收。Composio 主规格见 [spec.md](spec.md)，命令见 [acceptance.md](acceptance.md)。

这些是本次完整审计发现并修复的独立缺陷，不是 Composio 的附带验收结论。它们不改第三方 OAuth、用户数据、录制/PII、本地认证和现有工具权限。

## R1：工作流助手去产品 token 硬门

**目标**：有效用户 Provider 不因缺少产品 token 被原生入口拒绝，同时正确使用当前 recorder 的端口与本地 API key。

**生产改动**：
- `apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs`：`assistant_agent_context` 只返回 `LocalApiContext`，`processingAvailable` 仅依赖 history/local auth，不把 cloud token 当许可。
- `src-tauri/src/pi.rs`：保留原来两个 session 分支，使用 recorder context，不再用 helper token 覆盖调用者。
- `packages/workflows-ui/src/workflows-app.tsx`：处理不可用时显示本地 runtime.reason 或本地 setup 提示，不要求连接产品账户。

**验收**：
- [x] 新原生无账户 runtime 断言先红（false != true），实现后 `workflows_runtime::tests` 26 passed。
- [x] 返回类型合同锁定只有 recorder；保留 companion/端口/key 校验。
- [x] `workflow-loading.test.tsx` 本地 reason 断言先红后绿，整文件 33 passed。
- [ ] 真 AppHandle → pi_start_inner → 用户 Provider 的原生 E2E 未跑；不靠 mock piStart 冒充通过。

## R2：Pipe 去套餐改写与新任务误选

**目标**：保留用户选中的具体模型，不把自有 `*-pro` / Opus 改 `auto`；新任务不优先选退役 hosted Agent。

**生产改动**：
- `lib/utils/pick-pipe-agent.ts` 删除价格正则/模型替换；`isPipeAgentSelectable` 排除 ACP、退役 hosted 和空模型。连接模式不要求兼容 url 字段有值。
- 安装/首启、starter skills、pipe-create 复用同一候选规则，保留各自既有优先顺序。
- 商店安装用 `agent: "pi"` 表示执行器、`ai_agent: [id]` 表示用户 Agent，清除旧 cloud_agent；不再把 Agent ID 写进执行器字段。
- `crates/screenpipe-core/src/pipes/mod.rs` 在 store 不存在时返回 None，不落盘 hosted 默认 Agent。

**验收**：
- [x] 基线模型改写/旧 hosted 误选两项红测已保存；原始复现现为 7/7 绿（另含 Composio 五卡）。
- [x] picker/create/starter/onboarding/pipe-store 窄回归；核心缺 store、ACP、stale fallback 各 1 passed。
- [x] E2E 源码断言不再禁止用户自有 Opus，改验实际选择；语法检查通过。
- [x] 真实 DiscoverView 点击安装测试先红后绿，2 passed；断言自有 Opus 写正确 ai_agent、仅退役候选不写覆盖。
- [ ] E2E suite 本来 describe.skip，未运行；只认实际 ai_agent，不兼容错误执行器字段。

**保留边界**：不批改已有任务、不删除已有 hosted Agent；CLI set-default 仍允许显式指定已有旧 Agent，运行时沿用既有 fail-closed。候选过滤不是完整凭据有效性保证。

## R3：桌面/原生退役登录入口

**目标**：任何当前构建都不再因产品登录恢复会话，不影响第三方回跳。

**生产改动**：
- Settings 删除 Account 分区、搜索与路由；旧 section 回落可见分区。
- deep-link 的 `api_key` 被拒绝；不调用 `/api/user`、loadUser、token 写入或 pi-reauth。
- loadUser 保留签名但显式失败、零副作用；产品后台验证/拦截器/会话监听不启动。
- 可达 standalone Chat 认证恢复引导到自有 Provider；403 日志提示不再误报需升级 Screenpipe 套餐。
- `commands.rs::open_login_window` 签名不变，函数体明确 Err；不打开浏览器/session/WebView、不 emit token。Specta 导出的变动仅该命令 JSDoc，bindings check 通过。

**验收**：
- [x] 桌面四文件先红 10 项；账户/设置/Chat 共 8 files、92 tests passed。
- [x] Pi 日志真实事件回调回归 2 红→2 绿，不泄漏原始日志/凭据。
- [x] native retired error 1 passed；bindings generate/check 通过。
- [ ] 真实 Wry IPC 调度未跑；窄 Rust 测试只是错误常量，生产函数无外部调用可静态核对。
- [ ] Windows/Linux 原生交互与旧深链 E2E 未跑。

**保留边界**：get/set_cloud_token 与存量读取/清洗兼容保留，不自动删除凭据。LoginDialog/AccountSection 无生产入口及未消费 openAccount 接口未重构；原生旧辅助函数可能产生 dead-code 警告。并不声称 token 字段全仓清零。

## R4：CLI 产品登录与默认引导

**目标**：CLI 不继续引导官方产品账户，也不创建已退役的 hosted Agent；保留本地管理与自有 Provider。

**生产改动**：
- `cli/mod.rs` / binary 分发移除 Login、Whoami；调用报 unknown subcommand 非零退出。
- login 模块只保留用户明确调用 logout 时的本地旧凭据清理，保留无关设置。
- cli_reminder 删除账户/云额度/云同步与 start.json 商店广告；不再执行旧 auth polling。
- agents create/update 显式拒绝 screenpipe-cloud，不出现创建成功运行必失败的假象。

**验收**：
- [x] clap 旧 login 可解析断言先红；CLI 222 tests passed。
- [x] 本地 cleanup、retired reminders、provider validation 有窄测试。
- [x] engine binary/core cargo check 通过；不启动真实登录、服务或用户 store。

**保留边界**：logout 只有明确用户动作才清旧本地 credentials；已有 Agent/录制设置保留。Pipe Store 发布/状态、CLI 官方默认安装源、自有源方向仍归 U06，不因删登录就冒称完整可用。

## 尚未关闭，不混入修复完成声明

- U03：官方构建手动更新/下载的 Bearer、401/403 → 登录映射仍在；后台轮询已停。签名/更新源方案另行实施，不偷偷禁用更新或换不受信任来源。
- U06/U07/U08：官方商店/默认源、skills registry、运行时受控供给；第三方 OAuth broker 的公开 client/redirect 改造。
- engine 死 cloud token 状态与未挂载云函数：技术清理，不当作当前保留功能故障。
- Composio 真实 OAuth/MCP、重启、撤权、SecretStore 故障、跨平台和出网抓包未验收。

本轮仅在隔离 worktree 实施并按任务保留本地提交；提交结果见 acceptance。此前未逐 Task 即时提交是流程偏差，收尾分片补交不冒充当时已提交。不 push、merge、发布或替换用户 App。
