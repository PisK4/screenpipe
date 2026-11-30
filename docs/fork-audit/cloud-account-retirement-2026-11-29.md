# Screenpipe 产品账户清退完整性评估

**日期**：2026-11-29（后续状态增补见 [2026-11-30 台账](account-retirement-status-ledger-2026-11-30.md)）

**代码基线**：`ee4c766b3b37615989be8ef42a0ecc715906716a`（`Master-2`；取证时工作区干净）

**评估工作区**：`fix/cloud-account-retirement-audit`

**状态**：基线评估完成；本轮在隔离工作区实现了 Composio、助手、Pipe 和桌面/CLI 账户入口修复，指定本地回归通过；本地提交核验见 134 acceptance，未合并/发布。真实 OAuth/MCP 与完整产品运行未验收，U03/U06 等仍未关闭。§3–§9 保留基线问题和取证，当前处置见新增 §11，不能把历史行号当成修复后源码位置。

## 1. 结论

**用户指出的问题在固定基线真实存在，而且不止 Composio 一处。不能称为“Screenpipe 产品账户限制已完整清退”；本轮修复后的已关闭与剩余项见 §11。**

清退已覆盖普通录制、查询、BYOK Chat 等主要路径，但有三类遗漏：

1. **保留功能仍被旧账户或套餐规则阻断**：Composio 新装授权、工作流助手原生启动、Pipe 安装选型。
2. **本应退役的产品账户面仍可进入**：CLI 登录、桌面登录深链、默认非 local edition 构建的账户页，以及带账户语义的官方更新链。
3. **无活跃消费者的状态和陈旧说明**：engine cloud token 字段、未挂载的云聊天函数、旧套餐提示等。它们不是功能阻断，不能与第一类混为一谈。

**第三方自己的 OAuth、API key、SecretStore、OS 授权和本地 API 认证不是清退对象。** 普通 Connector 经官方 broker 交换/刷新第三方凭据，是 034 明确暂留的路径，不能只因为域名带 Screenpipe 就删除。

本轮确认了 5 个 Composio 红测和 2 个 Pipe 红测；随后为助手原生 runtime、桌面入口、CLI 和错误提示补充红→绿验证。基线与实现证据分开，详见 §11 与 [验收](../../specs/134-composio-account-decoupling/acceptance.md)。不能扩大为所有平台、发行包、真实 OAuth 均已验收。

## 2. 边界和证据等级

产品合同来自 `docs/fork-audit/README.md` §1、§3.1–3.6、007 和 026–037；以当前产品边界为准，不沿用旧报告中已经被否定的“删除内置 AI”方向。

| 标记 | 含义 |
|---|---|
| R | 本轮运行真实函数或组件的隔离测试复现；网络/原生边界有明确说明 |
| S | 沿当前生产代码确认可达性；未实际运行该用户场景 |
| C | 条件路径：依赖发行构建标志、旧配置或外部响应，不能宣称所有用户必现 |
| H | 历史验收记录，只用于解释清退遗漏，不算本轮通过证据 |

P1 表示阻断明确保留的功能或改写用户选择；P2 表示可达退役面/条件阻断；P3 表示死状态与误导说明。本报告不把“旧登录命令还在”夸大成系统级 Critical 或“本地录制必须登录”。

## 3. 已确认问题

### F01 / P1：Composio 新装授权仍强制 Screenpipe 云账户（R + S）

**触发**：用户无 `settings.user.token`，打开 Gmail、Zoom、Google Drive、Google Docs、Google Sheets 的 Composio 卡片。

**症状**：真实卡片仅显示 `Log in to your screenpipe account to connect …`，没有可完成的 Composio 授权入口。local edition 设置页又不提供产品账户分区。

证据：

- `apps/screenpipe-app-tauri/components/settings/composio-card.tsx:111-112,155-163,196-207,379-386`：取产品 token、无 token 不刷新/不发起授权、渲染登录要求。
- `apps/screenpipe-app-tauri/lib/composio.ts:8,93-124,127-141`：status、authorize 和注册 MCP header 都使用同一个 Screenpipe token，目的地是官方 `/api/composio`。
- `apps/screenpipe-app-tauri/app/(main)/settings/page.tsx:110,117-122`：local edition 不提供账户分区。
- `apps/screenpipe-app-tauri/next.config.mjs:13`、`scripts/install-local-macos.ts:79`（均在同一 App 下）：local install 脚本设置 `SCREENPIPE_LOCAL_EDITION=1`，前端据此编译为 local edition。**这是构建链事实，不是对当前已安装二进制做过取证。**

本轮真实组件测试：5 个 toolkit，5/5 失败，单次总耗时 0.7 秒左右。没有调用真实 OAuth，也没有读取真实账户。

**不是只改文案就能修复**：去掉卡片 `if (!token)` 后，authorize、status、MCP 三条链仍向要求产品 token 的旧 relay 发请求；本仓没有 relay 服务端，不能承诺匿名放行。

**修复建议**：采用用户自己的 Composio consumer MCP 凭据，复用本地 MCP/SecretStore；保留 provider OAuth 与显式连接操作。详见本轮 [134 规格](../../specs/134-composio-account-decoupling/spec.md) 和 [计划](../../specs/134-composio-account-decoupling/plan.md)。不能把“暂不可用”当作功能修复完成。

### F02 / P1：工作流助手原生启动仍要求产品 token（S）

**触发**：已配置有效自带 Provider，无 Screenpipe cloud token，向 Workflows 助手提问。

生产链：

1. `apps/screenpipe-app-tauri/lib/workflows/assistant.ts` 调用 `runWorkflowAgent`。
2. `lib/workflows/agent-runner.ts:22` 生成 `__title:workflow-assistant-…` session。
3. `src-tauri/src/pi.rs:3973-3976` 对该 session 无条件执行 `assistant_agent_context(&app).await?`，与 Provider 无关。
4. `src-tauri/src/workflows_runtime.rs:178-185` 在取得本地 recorder 后，仍要求 `cloud_token()`，缺失就返回 `Sign in to Screenpipe to ask a question.`。
5. `pi.rs:4681` 还会消费这份 context 的本地 API 信息。因此不能用忽略错误/删掉整个 context 的办法修复，否则会丢失 companion recorder 的正确端口与本地 API key。

**判断**：这是与 Composio 同性质的去账户化遗漏。普通 BYOK Chat 无此硬门，不代表 Workflows 助手也没有。

**测试盲点**：本轮运行 `lib/workflows/assistant.test.ts`，14/14 通过，其中已有无 token 自带 Provider 场景；但 `commands.piStart` 被 mock 成成功，根本没有进入上述 Rust 入口。

**最小后续修复**：助手 context 只返回正确的 `LocalApiContext`；不再读取/覆盖 cloud token；保留 recorder 存在性、端口和 API key 校验。使用原生封装测试入口验证无 token 的真实启动边界，不只补前端 mock 测试。

### F03 / P1：Pipe 安装仍执行旧套餐模型替换，并可误选退役 agent（R + S）

**触发 A**：安装 Pipe，选中的自带 Provider 模型名命中旧 `FRONTIER_PIPE_MODELS`（例如任意 `customer-pro`）。

**症状 A**：`pickPipeAgent` 把明确模型静默改为 `auto`。这不是用户授权的费用保护，而是旧官方 gateway 的套餐策略继续改写用户自己的 Provider；该 Provider 未必支持 `auto`。

**触发 B**：迁移设置中有 `id=pipes, provider=screenpipe-cloud`，同时有有效的自带 Provider 默认 agent。

**症状 B**：优先选中已退役 cloud agent，而不是可执行的用户 agent。原生执行阶段 fail-closed 后任务无法运行。

证据：

- `apps/screenpipe-app-tauri/lib/utils/pick-pipe-agent.ts:28-38,48-56`：旧价格/套餐正则和 `model: "auto"` 替换；仅排除 ACP，不排除退役 hosted。
- `apps/screenpipe-app-tauri/components/pipe-store.tsx:738`：真实安装消费者。
- `apps/screenpipe-app-tauri/components/onboarding/final-setup-step.tsx:83-84`：相邻 onboarding 选型也仅排除 ACP 和空模型；会选中迁移保留的 hosted agent。
- `lib/ai/migrate-ai-connections.ts:39-42`：hosted 记录被保留用于修复，不被迁成有效连接；不能把“仍在设置中”当成“可执行”。

本轮调用真实 `pickPipeAgent`，两个精确断言均失败：`customer-pro → auto`；`own/custom → pipes/screenpipe-cloud`。

**最小后续修复**：删除依赖官方套餐的模型改写；使用现有统一可执行配置判定挑选 agent。onboarding 与安装端一起覆盖；用户原有 Pipe 不擅自批量改写。不因为“取消套餐”而绕过模型配置完整性或工具权限。

### F04 / P2：桌面产品登录/深链/token 写入仍可进入（S + C）

- 默认非 local edition 构建仍显示账户分区；`LOCAL_EDITION` 是编译开关，默认值不是 true。
- `components/deeplink-handler.tsx:180-196`：`api_key=` 深链直接调用 `loadUser`，没有 local edition 限制。
- `lib/hooks/use-settings.tsx:1624-1731`：显式 `loadUser` 可以请求官方 `/api/user` 并 `setCloudToken`；local edition 的后台自动刷新被关闭，不等于这个显式路径已移除。
- `src-tauri/src/commands.rs:1088-1089,1230-1395`：原生登录实现和平台分支保留；`get_cloud_token`/`set_cloud_token` 也保留。
- `src-tauri/src/deep_link.rs:53`：auth/login/api_key 仍属于 AppEntry。

**判断**：产品账户“入口隐藏了一部分”，不是完整退役；不把它写成未登录无法采集。`LoginDialog` 虽挂在 overlay，但前端审计未找到能将其打开的调用，因此不能把该 dialog 算成已证实的可操作入口。

**后续边界**：退役产品登录的 URL/命令/回调/token 摄取；保留 Connector OAuth、MCP OAuth、本地 API key 与第三方回跳。对旧 token 先定义失效与恢复策略，不盲删真实用户凭据。

### F05 / P2：独立 CLI 仍保留完整产品账户链和官方默认出口（S）

证据集中于 `crates/screenpipe-engine/src/`：

- `cli/mod.rs:312,319-326`：默认安装源 `https://screenpipe.com/start.json`，以及 Login/Logout/Whoami。
- `bin/screenpipe-engine.rs:405-415`：命令分发。
- `cli/login.rs:77,92,143`：浏览器登录、轮询 `/api/cli-auth`、持久化 cloud token。
- `cli/pipe.rs:174-177,219,233,436`：官方 Pipe Store 发布/状态与产品 Bearer；无会话会要求 `screenpipe login`。
- `cli_reminder.rs:16-17,43,80,87-104`：运行中轮播登录/云额度/云同步/官方 start.json 等提醒；`bin/screenpipe-engine.rs:560` 启动该提醒。
- `cli/agents.rs:48,261` 和 `crates/screenpipe-core/src/pipes/mod.rs:2141-2182`：仍接受/生成 hosted 默认 agent，而 Pi 执行期会拒绝它们。

**判断**：这证明清退跨入口不完整；CLI 登录可达不等于所有 CLI 本地功能被账号卡住。官方服务是否仍接受这些请求未联网测试。

**后续切片**：单独处理 CLI 产品账户命令、默认引导和官方商店出口，保留本地 Pipe 管理、Agent 自带 Provider、HTTP/MCP 认证。不得顺手删除所有 CLI 连接能力。

### F06 / P2：手动更新仍可能走官方账户限制（S + C，已知 U03）

- `apps/screenpipe-app-tauri/src-tauri/src/updates.rs:37-68`：官方更新 endpoint，存在 token 时附加 Bearer。
- 同文件 `:1560-1590`：下载 401/403 可转为 `auth_required`，提示登录。
- `components/settings/general-settings.tsx:100-142,190-213,302-376`：更新/版本卡仍有官方账户语义，不由 local edition 隐藏。
- `components/update-banner.tsx:127-175`：Sign in 跳 `/home`，local edition 中不能因此取得产品会话。

**适用条件**：official-build 的手动更新/下载；source build 会跳过网络。后台更新轮询已移除，不能报告为“仍自动后台检查”。这是已登记 U03 未完成替换的部分，不是本轮新发现一条后台发送器。

### F07 / P2：Composio 旧条目与 Agent 连接视图未收敛（S，故障后果待运行验证）

- `src-tauri/assets/extensions/connection-gate.ts:141-163` 和 `crates/screenpipe-core/assets/acp/screenpipe-tools.mjs:183,233-246`：只要存在 enabled 的旧官方 relay MCP URL，就合成为 Composio 已连接，不验证各 toolkit 或凭据仍有效。
- `lib/pipe-connections.ts:56-99`：toolkit 状态依赖产品 token；拿不到状态时可以沿用 previous connected。
- `components/settings/connections-section.tsx:3878-3894`：状态查询失败时维持旧状态。

**判断**：代码能保留并展示陈旧连接状态，且不能识别新的 consumer MCP URL。不能进一步断言所有旧 token 已失效；真实 relay 没有验证。修复卡片必须同步 Pi、ACP、Pipe 和状态读取，不能仅让一个按钮出现。

## 4. 不是同类阻断，或已经正确清退

| 区域 | 本轮结论与边界 |
|---|---|
| 普通录制/查询/时间线 | 未发现基于产品账号、套餐、credits 的当前门禁；未做完整实机验收 |
| 普通 BYOK Chat、日报、会议总结、Brain | 执行配置判定不以 cloud token 为许可；退役 hosted 有修复提示，不会自动转回云；工作流助手是单独遗漏 |
| 云推理/转写 | 桌面已拒绝官方 gateway；core Pi 对 hosted fail-closed；旧云转写值迁到本地；保留拒绝表中的域名不是外发 |
| OAuth broker | `crates/screenpipe-connect/src/oauth.rs` 的 exchange/refresh 用第三方 code/refresh token，不要求 Screenpipe 产品 token；034 暂留，不能误删 |
| 本地 HTTP/CLI/MCP auth | `sp-*` API key、pipe token、CORS、SecretStore 是应保留安全边界 |
| SDK / npm CLI wrapper / MCP client | 本轮审计未发现产品账户强制门；不等于完整运行验收 |
| 云同步/企业策略 | 未发现已删除路由复活；历史迁移、枚举/拒绝规则不能按关键词当作活功能 |
| 更新后台轮询 | 已停；只报告手动官方链和条件门禁 |

## 5. 清理项，不夸大为功能故障

- engine `AppState.cloud_token`、`with_cloud_token`、`cloud_token_handle` 目前未找到生产读取者；有声明/赋值/clone不等于仍有云代理。
- `pipe_stream::openai_chat_completions` 没有路由挂载；`/v1/local/chat/completions` 不是产品云账户接口。
- CLI 写入 `settings.user_id` 未找到下游消费者。
- `pi-log-listener.ts:39-45` 的通用 `403 → requires an upgrade` 文案会误导 BYOK 用户，是 P3 错误说明。
- `LoginDialog`、hosted auth 失效提示、Workflows `openAccount` 存在无消费者或依赖已拒绝 hosted 的分支，不能统一列成可达登录弹窗。
- 官方 Pipe Store、skills registry、运行时下载仍有 U06/U07/U08 待办。手动第三方/下载不自动等于产品门禁，分别处置，不扩大本轮删码授权。

## 6. 已运行验证

工作目录均为 `apps/screenpipe-app-tauri`；使用仓库已安装 Vitest 1.6.1。无真实 token、无真实 OAuth、无用户数据操作。

| 命令 | 结果 | 能证明什么 |
|---|---|---|
| `./node_modules/.bin/vitest run components/settings/__tests__/composio-card.test.tsx lib/composio.test.ts` | 2 files / 9 passed | 旧 token mock 路径通过，不覆盖新装无账户 |
| `./node_modules/.bin/vitest run lib/workflows/assistant.test.ts` | 1 file / 14 passed | 前端运输测试通过；原生启动被 mock，不能反证 F02 |
| `./node_modules/.bin/vitest run lib/utils/pick-pipe-agent.test.ts lib/pipe-connections.test.ts src-tauri/assets/extensions/__tests__/connection-gate.test.ts src-tauri/assets/mcp/__tests__/screenpipe-tools.test.ts` | 4 files / 22 passed | 既有消费者测试通过，旧套餐替换也被当成预期 |
| `CI=1 node_modules/.bin/vitest run lib/auth-guard.test.tsx components/onboarding/final-setup-step.test.tsx lib/hooks/__tests__/settings-logout-persistence.test.tsx lib/workflows/model-provider.test.ts --reporter=dot` | 子审计执行：4 files / 75 passed | local mode 不自动刷新；显式登录仍被测试保留 |
| 本轮隔离 red harness | 2 files / 7 failed | Composio 5 项、Pipe 2 项当前政策断言失败 |

本轮精确 red harness 调用（初始运行）：

```sh
./node_modules/.bin/vitest run --config /tmp/screenpipe-cloud-account-audit-20261129-qfHSDo/vitest.audit.config.ts
```

可搬迁的复现文件已落在 [134 evidence](../../specs/134-composio-account-decoupling/evidence/README.md)，不依赖 `/tmp` 唯一副本。

### 执行中纠正

- 最初在仓库根调用 `bun x vitest` 意外解析到 latest，配置未加载，**不是测试结果**；之后固定使用 App 已安装 1.6.1。
- 外置配置第一次 merge 拼接了 include，误启动无关全量；已停止，未把那些失败计入本报告。之后显式覆盖 include，仅运行 7 个目标断言。
- 外置测试的 Vitest import 最初与 hoist 冲突，修正后才获得上述 red 信号。

## 7. 为什么旧验收没有拦住

1. **“允许第三方 OAuth”被误等同于“允许依赖旧产品账户的官方 relay”**。034 记录了暂留 relay，却没有补上无产品账户的完整可用链验收。
2. **把 local edition 入口隐藏当成账户系统退役**。深链、原生命令、CLI 和持久 token 仍是不同消费者。
3. **测试条件绕过缺口**：Composio 预置 token；Workflows mock 原生成功；Pipe 测试反而要求按旧套餐改模型。
4. **新装与升级路径没形成双向验收**：空账户阻断与旧 cloud agent/旧 MCP 条目残留同时存在。
5. **“清单已交付”与“功能已验收”混淆**：007、034、035 等仍有 blocked/not-run；不能用 tasks 勾选证明零外发或所有功能无账户可用。

## 8. 建议修复顺序与完成标准

| 切片 | 顺序 | 完成条件 |
|---|---|---|
| 工作流助手去产品 token 门 | 1 | 无产品 token + 有本地 API key + 有效 BYOK 可真正启动；recorder 缺失仍拒绝 |
| Pipe 选型去旧套餐规则 | 1（独立可交付） | 保留用户确切模型；跳过退役 hosted；不改既有任务 |
| Composio 自带 consumer MCP | 2 | 新装可配置、探测、保存、重启、工具调用；五张卡/Pipe/Pi/ACP 一致；旧 relay 无隐式 fallback |
| 桌面/CLI 账户入口与默认构建 | 3 | 旧登录/深链/token 不再复活产品会话；第三方 OAuth 与本地 auth 正向回归 |
| 更新/商店/下载源 | 独立 U03/U06/U07/U08 | 按已有范围切换来源，不把本次 bug fix 扩成发布基础设施重写 |
| 死状态与文档清理 | 随各自切片 | 没有把活逻辑当死代码删；没有以删注释代替修功能 |

每个切片按 SDD 建 spec/plan/tasks/acceptance，红测先行；未获得真实 Composio 凭据时不得把 live OAuth/MCP 记作 passed，也不得要求用户把 key 发到聊天中。

## 9. Composio 外部合同核实

仅查询公开官方文档，没有发送仓库内容、用户信息或凭据：

- 来源：`https://docs.composio.dev/kb/guide/consumer-project-boundaries-and-auth-selection`
- 来源：`https://docs.composio.dev/kb/guide/dashboard-for-you-navigation`
- 核对日期：2026-11-29。
- consumer MCP endpoint 为 `https://connect.composio.dev/mcp`，header 为 `x-consumer-api-key`；consumer key 与 developer project key 不同，不可互换。
- 用户在 Composio For You 连接自己的应用，再按 Connect my agent / Sessions & API Key 配置客户端。这保留的是第三方服务账户，不是 Screenpipe 产品账户。
- 旧 Screenpipe relay 所属 developer project 的连接不会自动成为用户 consumer project 的连接；不能承诺无感搬迁旧 Gmail/Zoom 授权。
- 文档存在不等于本客户端已接通。本轮未用真实 consumer key 完成探测/调用。

## 10. 未查与风险

未打包安装或替换用户 App、未验收 Windows/Linux、真实 Composio OAuth、官方 relay、更新下载、出网抓包或长跑；未读取真实用户设置/SecretStore。本轮已做原生编译/指定测试与 Browser Mock，不能再写“完全未运行”，也不等于完整原生端到端验收。

修复不得自动删除旧连接/凭据、放宽 OAuth/本地 API auth/PII、擅改已有 Pipe，或把第三方工具默认当只读。真实部署前仍须 live 验证；当前 Master-2/已安装 App 不因隔离工作区改动自动修好。

## 11. 修复执行记录（2026-11-29）

主规格 [134](../../specs/134-composio-account-decoupling/spec.md)，相邻独立切片 [R1–R4](../../specs/134-composio-account-decoupling/related-fixes.md)，精确命令和环境 [acceptance](../../specs/134-composio-account-decoupling/acceptance.md)。此前“已发现但停在计划”的状态已结束，产品代码实际修改，不靠隐藏按钮或标暂不可用代替功能出口。

| 基线发现 | 当前工作区处置 | 验证与剩余 |
|---|---|---|
| F01 Composio 产品 token 硬门 | 用户 consumer key → 本地 probe → PUT/SecretStore；五卡/首启/安装后同步，零自动 relay 回退 | helper/Card/组件本地通过；真实 OAuth/MCP、重启、撤权 blocked |
| F02 助手硬门 | helper只返回 recorder；pi 保留本地 context，不覆盖 cloud token；processingAvailable 不以产品账户判定，UI显示本地reason | 原生26 tests、loading33 tests；真AppHandle助手启动未跑 |
| F03 Pipe 套餐/误选 | 删除模型改auto；安装/首启/starter/create统一候选，排除retired/ACP/空模型；不生成CLI hosted默认 | 真实helper/组件及core窄测试；旧任务不批改，CLI显式旧默认保留 |
| F04 桌面/原生登录 | 全构建账户导航去除；旧api_key拒绝；loadUser无副作用明确失败；后台验证关闭；可达Chat引导自有Provider；原生open_login_window直接Err | 前端与bindings通过；真实Wry调度/跨平台E2E未跑；存量token和死组件保留 |
| F05 CLI登录/默认 | login/whoami删除、无浏览器/轮询；logout仅显式本地清理；移除云额度提醒；拒绝新建/更新hosted Agent | CLI222 tests/core检查；商店发布/状态和默认官方install源仍属U06 |
| F06 手动更新 | **未改，仍未关闭**；后台轮询已停不等于手动链无账户门 | U03签名/更新源待独立实施，不声称整体完成 |
| F07 连接假状态 | Pi/ACP consumer unknown + 实际id/needs_verification；不合成五个true；Pipe只提供实际mcp键，不继承旧Gmail缓存 | 本地消费者测试通过；旧裸id任务allowlist未运行，不自动迁移 |
| P3 通用403升级提示 | Pi日志分支改Provider/模型权限提示，固定安全文案不回显原始日志 | 真实注册事件回调2红→2绿；其他错误分类未顺带重写 |

**补充闭环**：真实后端 `install_pipe_from_store` 保留远端 `enabled`。仅“不调用enable”不能保证邮件任务不开启；新增 enabled=true 夹具先红后绿，首次运行整包现在完全不安装/启用未验证邮件任务，不改既有任务，也不阻断本地/日历步骤。

**安装接线闭环**：沿后端确认 `agent` 是执行器、`ai_agent` 才是用户 Agent 引用。商店安装从误写 `{agent: id}` 改为 `{agent: "pi", ai_agent: [id], cloud_agent: null}`；真实 DiscoverView 点击安装用例先红后绿，E2E 不再兼容错误字段。配置请求失败仍沿用原有静默 catch，不新增完整安装事务，属于保留风险。

### 最终本地结果

- 主线程最终联合前端：**26 files / 290 tests passed**（含商店安装实际 ai_agent 接线回归）；完整 App tsc、ACP Node syntax check 退出0。
- 原始基线复现：**7 failed → 7 passed**，旧红日志保留。
- 子代理原生：workflows_runtime 26 passed、retired login error 1 passed、bindings generate/check passed；遵守机器级队列和官方包装。
- 子代理CLI：cli过滤222 passed，core三个窄测试各1 passed；engine binary/core cargo check退出0。过滤集合有重叠，不相加为唯一总数。
- Browser Mock实际打开空账户Gmail卡，看到consumer输入/Connect，无产品登录；未填真实key，未授权。TaskSpace与自己的server已清理。
- 新E2E断言已同步但未运行；pipes suite原本describe.skip。

### 仍不能宣称的事项

产品修复已保存为五笔隔离分支本地提交，SHA 见 [134 acceptance](../../specs/134-composio-account-decoupling/acceptance.md)。不宣称真实 Composio 已接通、所有 OAuth 正向回归通过、全部账户面删除、所有源自有化、用户已装 App 已修或已合并/发布。U03、U06/U07/U08、普通第三方 OAuth broker 改造与兼容死状态继续在 [REMAINING-WORK](REMAINING-WORK.md) 单列。
