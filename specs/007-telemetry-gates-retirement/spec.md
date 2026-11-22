# Feature Specification: 本地个人产品切割 — 统计/日志/门禁退役、企业托管与账号同步移除

**Feature Branch**: `feature/local-product-cut`（实施 worktree：`screenpipe-worktrees/local-product-cut`；规划曾在 `Master-2` 完成）
**Created**: 2026-11-19
**Status**: Implementing — 实施中，最终验收未完成；进度以 `tasks.md` 与 `acceptance.md` 的实际记录为准
**Input**: 用户接手 2026-11-19 交接文档后调用 `/speckit-plan`，并在复核中确认最终策略：**本项目是本地个人 AI Infra，不是企业托管产品，也不是账号同步产品。企业托管和账号同步都属于旧商业产品，代码删除；本地录制、历史、查询、BYOK、Connector 和本地 Agent 保留。** 因此本规格在原批次①（T01–T08、D01–D05、U01/U02/U04/U05）之上纳入 S07（企业 hosted/direct 上传、组织策略、心跳、企业日志/截图/恢复命令）与 S01–S08（账号内容/凭据/记忆/Pipe 同步、云搜索/Cloud MCP、旧云归档、SSH/SFTP 远端同步）的**直接删除**，并取消旧状态兼容、迁移与 tombstone 设计。编号 007；目录名沿用 `007-telemetry-gates-retirement` 仅为链接连续性，实际范围以本文件为准。

## Baseline & Scope

- **代码基线**：规划与源码核对基线为 `ae90fc63d19ea45a1c247cd04be1079a7f78d400`（规划时的 `Master-2` `HEAD`）。主报告的源码事实固定在 `14ea890dc43d45e0c4fb915ac1de60944f239783`（报告第 7 行）；两者不同，审计行号只能作线索，不能当作当前行为或当前行号证明。规划时主 checkout 存在 001 线程的在途改动（`.gitignore`、`docs/superpowers/plans/*`、`specs/001-*` 及未跟踪 fixtures），仅用于只读交集识别，**不作为本轮需求或交付输入**；不改动、不 stage。实施起点与后续快照保留在 `acceptance.md`，不覆盖历史基线。
- **所属阶段**：本地个人产品收尾批次。本轮把"旧商业产品"的两个大面——企业托管与账号同步——连同统计/日志/运营限制一起从代码中移除，使仓库只剩一条本地链路：采集 → 本地持久存储 → 类型化查询 → 用户自带 Provider 的本地 AI → HTTP/CLI/MCP 访问。
- **覆盖模块**（实施时按当时 `HEAD` 重新定位，用 `rg` 建立删除清单）：
  - 桌面 WebView：`apps/screenpipe-app-tauri/app/providers.tsx`、`app/overlay/page.tsx`（同步自动初始化）、`lib/analytics/`、`lib/analytics-id.ts`、`lib/telemetry-env.ts`、`lib/feature-flag-refresh.ts`、`lib/desktop-remote-control.ts`、`lib/app-entitlement.ts`、`lib/hooks/use-usage-status.tsx`、`components/app-entitlement-gate.tsx`、`components/cloud-ai-client-setup.tsx`、`lib/ai-tools-mcp.ts`、账号/同步/企业/托管设置与引导组件、referral/upgrade/paywall/trial 入口。
  - 桌面原生：`analytics.rs`、`acquisition_handoff.rs`、`remote_support_logs.rs`、`feedback_upload.rs`、`feedback_redact.rs`（云路径）、`startup_auth.rs`、`local_edition.rs`、`app_mode.rs`、`data_sync.rs`、`sync.rs`、`remote_sync_commands.rs`、`enterprise/`（全部模块：`sync.rs`、`upload.rs`、`policy.rs`、`host_identity.rs`、`install_metadata.rs`、`managed_settings.rs`、`runtime_policy.rs`、`device_config.rs`、`recording_events.rs`、`recording_coverage.rs`、`backfill.rs`、`frame_context.rs`、`export_filter.rs`、`screenshot_delivery.rs`、`sync_diagnostics.rs` 等）、`enterprise_{autostart,config_file,host_identity,install_metadata,persistence,policy,recording_access,sync}.rs`、`windows_enterprise_takeover.rs`，以及 `main.rs`、`commands.rs`、`commands/native_actions.rs`、`server_core.rs`、`store.rs`、`recording.rs`、`config.rs`、`activity_history.rs`、`health.rs`、`updates.rs`、`tray.rs`、`shortcuts.rs`、`window/`、`headless.rs`、`skills.rs`、`storage_migration.rs`、`disk_pressure_notifications.rs`、`log_files.rs`、`diagnostic_logs.rs`、`first_run_summary.rs`、`search_only.rs` 中的产品门禁/企业与同步分支。
  - 独立 engine/CLI：`crates/screenpipe-engine/src/` 的 `analytics.rs`、`telemetry_reporting.rs`、`telemetry_tasks.rs`、`telemetry_context.rs`、`resource_monitor.rs`（仅删除网络上报）、`sleep_monitor.rs`、`piggyback_telemetry.rs`、`server.rs`、`routes/internal_telemetry.rs`、`routes/data_sync_proxy.rs`、`routes/search.rs`、`routes/activity_summary.rs`、`semantic_worker.rs`、`meeting_watcher/`、`connections_api.rs`、`bin/screenpipe-engine.rs`、`cli/mod.rs`，以及 `/sync/*`、`/archive/*`、`/data-sync/*` 相关路由与状态（实施时以路由注册表为准）。
  - 共享 crate：`crates/screenpipe-config/src/recording.rs`（遥测/商业字段）、`crates/screenpipe-core` 的 sync 相关模块（`src/sync`、`connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs` 及 `enterprise-build` 特性使用）、`crates/screenpipe-connect/src/remote_sync.rs`（SSH/远端同步）。
  - JS 包：`packages/cli/screenpipe/lib/{telemetry.js,cli.js}`、`scripts/postinstall.js`；`packages/sdk/{session/telemetry*.js,tauri/index.js,tauri/rust/src/telemetry.rs}` 及桥接；`packages/screenpipe-mcp/src/{telemetry.ts,index.ts,http-server.ts}` 及同步相关工具（`search-synced-content`、`synced-devices` 等）。
  - 构建配置：`apps/screenpipe-app-tauri/src-tauri/Cargo.toml`（`enterprise-support`/`enterprise-build` 特性、`screenpipe-sync` optional 依赖与 `screenpipe-telemetry-wire` 直接依赖）、`crates/screenpipe-core/Cargo.toml`、`crates/screenpipe-config/Cargo.toml` 的对应特性。
- **来源与前序规格**：
  - `docs/fork-audit/TELEMETRY-EGRESS-INVENTORY.md` §0（R1–R5 边界）、§2（T01–T08、D01–D06）、§5.2（U01/U02/U04/U05）、§7（本地版保护边界）、§8/§8.1（批次与证据要求）、§9（不可删底座）、§10（未验证项）；`docs/fork-audit/LOCAL-INFRA-CUT-PLAN.md` §6 复评与批次建议；`docs/sdd.md`、`.specify/memory/constitution.md`、`AGENTS.md`。两份评估文档在本轮收敛中从主分支移除，按该提交取回。
  - 001（Local AI Provider Defaults）与 006（Browser Feedback Loop）的已提交规格只用于识别共享消费者；已对主 checkout 中 001 的在途 spec/tasks 做过只读关键词检索以识别交集，但这些文件不作为本规格的需求或交付输入，也不修改。
- **已确认决定**：
  - **产品定位**：本地个人 AI Infra。无产品登录、订阅、credits、企业 entitlement、企业托管、账号同步；全新安装即可完整使用本地能力（录制、历史、查询、BYOK 的 Chat/摘要、Connector、本地 Agent）。
  - **直接删除，不做旁路**：不保留 no-op 命令、`retired` 错误占位、deprecated 字段的读写、退休 tombstone、一次性迁移代码、兼容窗口。关闭的功能代码整段移除，获益是代码更简单、后续 Agent 分析负担更轻。
  - **不兼容旧产品状态**：旧 store/配置里属于已删功能的字段被解析器忽略，不导入、不重放、不生成迁移标记；旧键可能残留在动态字段容器（`#[serde(flatten)]`）或被原样回写，但不再有任何消费者，其是否消失不是验收目标，也不为此编写清理代码。用户不使用旧账号，旧企业/同步数据不需要处理。
  - **保留本机数据与身份**：不删除、不移动、不改写用户 `~/.screenpipe` 下的录制、SQLite、媒体、日志与凭据；bundle identifier 保持 `screenpi.pe`；TCC 权限与本地保护（PII 释放、暂停/过滤、API/LAN 认证、单 writer、低盘与完整性）不变。
  - **保留本地诊断与保留能力**：本地 health、诊断日志、panic/last-panic、资源采样（本地文件）、本地 `/notify`、BYOK/Connector/Composio、本地 Chat/报告/会议笔记、本地 HTTP/CLI/MCP。
  - 未验证的本地替代不属于本规格：删除外发链后不新建上传/云脱敏替代通道；本地能力不足的路径按 fail-closed 处理，不先拆坏再以云 fallback 补齐。
  - 规划不授权改代码；本轮只生成 spec/plan 等 SDD 产物，不提交、不推送、不发布。
- **待定事项（实施时必核，设计已定）**：
  - 001 实施中的 Provider/usage 代码是否触及 `startup_auth.rs`、`activity_history.rs`、`server_core.rs`；实施前按当时 `HEAD` 与工作树核对，冲突则列协调阻塞，不擅自改 001。
  - `screenpipe-sync` 与 `screenpipe-telemetry-wire` 仍被 `crates/screenpipe-gateway` 引用（网关属范围外服务端）；**保留这两个 crate**，只删除桌面 app 与 `screenpipe-core` 中的消费者与 optional 依赖。`enterprise-build` 特性同理：无消费者后再移除，网关如需另行核对。
  - `SCREENPIPE_LOCAL_EDITION` 与本地版默认 `uiLocale`（zh-CN）由何处提供（构建脚本还是代码）；删除 `local_edition.rs`/`app_mode.rs` 不得改变本地版默认语言、`bun run app:install:local` 流程与安装脚本行为。
  - 旧 store 解析器对未知字段的宽容度：确认现有反序列化不使用 `deny_unknown_fields`；若已存在拒绝语义，先恢复为宽读（旧文件必须能加载），再删除字段——不允许出现"删字段导致旧配置整份加载失败"。
  - Windows/Linux 发行路径只能静态核对；没有对应官方队列环境时标 blocked，不用源码推断替代实机验收。
- **非目标**：
  - 不处理 A01–A11（Agent 路由、云转写、云 Agent、`routes/cloud_proxy.rs`、`routes/cloud_agents.rs`、Workflow 推理等）；不处理 C 组其余项（分享、富预览等）；**Connector 与 Composio 的既有集成保留**，本轮不改其路由与授权。
  - 不处理 U03/U06–U10（更新通道、Pipe Store、skills、runtime/权重下载、i18n）；更新下载面维持现状，验收中标为范围外。
  - 不处理 S09（memory 外部文件同步，本地文件型，不是账号同步）；是否保留/调整留待后续评估。
  - 不删除 `packages/ai-gateway`、`crates/screenpipe-gateway`（网关/托管推理属服务端与其他批次）。
  - 不重写或回退 001/006 的规格、任务、fixture 和实现；不处理旧个人分支的 Intent Card/Cue 资产。
  - 不发布、不打 tag、不操作发布指针；不新增云分析、崩溃或同步替代通道。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 全新安装就是完整的本地产品（Priority: P1)

新用户在一台干净机器上安装后，不需要任何 Screenpipe 账号、激活、试用或额度，直接进入权限引导并开始录制；历史、查询、BYOK 的 Chat 与报告全链可用；界面上不存在登录、升级、同步、企业/托管入口。

**Why this priority**：这是产品定位转换后最直接的可观察结果；只要仍有任一账号/激活/同步入口出现在首启路径上，本 fork 的定位就不成立。

**Independent Test**：在临时数据目录（不碰真实 `~/.screenpipe`）冷启动本地版，走完首启：权限引导 → 录制 → 时间线/搜索 → 配置 BYOK Provider → 发起一次本地 Chat。检查全程无产品登录页、无 trial/credits 提示、无邀请/升级入口、无企业/同步设置页。

**Acceptance Scenarios**：

1. **Given** 干净环境无任何旧配置，**When** 冷启动并完成首启引导，**Then** 不出现登录/激活/试用/额度流程；录制启动、时间线与本地查询正常。
2. **Given** 未配置任何凭据，**When** 打开设置，**Then** 可见的 Provider/AI 配置均为用户自带（BYOK）；不存在"登录以解锁""升级以继续"之类的产品入口或请求。
3. **Given** 用户配置了任一 BYOK Provider，**When** 使用 Chat/摘要，**Then** 请求只发往用户所选 Provider；无 Screenpipe 产品服务介入。

### User Story 2 - 不再产生统计、崩溃与官方日志外发（Priority: P1）

桌面 WebView、原生进程、独立 engine、CLI wrapper、SDK 宿主和 MCP 宿主都不再向统计/崩溃/官方日志/反馈接收方发送；本地诊断、health 与错误呈现保留。

**Why this priority**：这是"本地 Infra"承诺的信任基础，也是最接近用户敏感数据的外传链。

**Independent Test**：用合成残留（旧 `analyticsEnabled=true`、旧 analyticsId、旧 token）分别启动六类入口；在受控网络条件下记录请求目标与载荷；确认禁止接收方的请求尝试、后台注册和重放均为 0；本地 health/诊断可读。

**Acceptance Scenarios**：

1. **Given** 全新无旧配置，**When** 冷启动各入口并完成引导/设置/录制/查询，**Then** 无 PostHog/Sentry/attribution/官方日志/反馈上传请求；本地功能正常。
2. **Given** 旧 store 残留 `analyticsEnabled=true`、`analyticsId` 或旧 token，**When** 启动、聚焦、休眠恢复和退出，**Then** 解析器忽略这些字段，不发送、不重放待发队列。
3. **Given** 网络离线或接收方不可达，**When** 启动并录制，**Then** 采集持续、不因诊断/发送失败阻塞；恢复联网后也不补发。
4. **Given** SDK 宿主仍传 `telemetry` 类选项、MCP 由外部宿主另起进程，**When** 触发录制生命周期或工具失败，**Then** 不访问统计/Sentry 接收方；录制、权限状态与结构化错误保持原合同。

### User Story 3 - 本地能力不再受产品资格、远端策略与 flag 限制（Priority: P1）

无论旧 store 里有什么（旧 token、零 credits、过期试用、quota pause、远端 `remoteControlPolicy`、flag 缓存、公告），启动、录制、历史、查询和 Provider 路由都不受影响；暂停、过滤与 OS 授权仍按本地状态生效。

**Why this priority**：只要保留任一启动/录制/历史门禁或远端策略钳制，"本地底座可信"就不成立。

**Independent Test**：用合成 store 写入上述旧状态，启动并触发设置解析、录制、历史、快捷键/托盘；确认无 usage/credits/checkout/flag/公告请求，旧策略不覆盖用户设置，本地通知可用。

**Acceptance Scenarios**：

1. **Given** 无账号、零 credits、过期 token、旧 paywall/trial/pause 状态，**When** 冷启动并开始录制，**Then** 本地启动、录制、历史、查询、所选 Provider 路由不受限制。
2. **Given** 旧 store 含 `remoteControlPolicy`/`remoteControlPreferences`/flag 缓存，**When** 启动及从 last-good/prev 恢复，**Then** 这些字段被忽略，不覆盖任何本地设置；用户当前的本地设置保持可读可改。
3. **Given** 用户暂停采集、设置应用/窗口/URL 过滤或撤销 OS 授权，**When** 运行，**Then** 暂停、过滤与授权边界仍按本地状态生效（删除门禁不等于放宽保护）。

### User Story 4 - 企业托管与账号同步从代码中消失（Priority: P1）

`enterprise.json`、license/ingest 环境变量、组织策略、心跳、企业日志/截图、恢复命令、账号内容/凭据/记忆/Pipe 同步、云搜索/Cloud MCP、旧云归档、SSH/SFTP 远端同步——这些旧商业产品面不再存在于代码、界面、HTTP 路由、MCP 工具或 CLI 中；旧配置即使存在也被忽略。

**Why this priority**：用户已确认这两个产品面整体属于旧商业产品；留着它们既是安全面（出站与授权）也是理解负担。

**Independent Test**：在存在旧 `enterprise.json`、旧同步 token 与旧同步队列残留的合成环境中启动本地版；确认无企业/同步出站；确认对应设置页、Tauri 命令、HTTP 路由、MCP 工具已不存在；本地录制/历史/查询不受影响。

**Acceptance Scenarios**：

1. **Given** 磁盘上残留 `enterprise.json`、license/ingest 环境变量或旧企业设置，**When** 启动本地版，**Then** 应用以个人模式运行；不解析托管配置、不注册心跳/策略/上传任务、不请求企业端点。
2. **Given** 旧 store 含同步 token、设备列表或待同步队列，**When** 启动、联网或重启，**Then** 不发起同步/归档/SSH 请求；旧状态被忽略。
3. **Given** 已删除的 MCP 同步工具或 HTTP 同步路由被调用，**When** 请求到达，**Then** 返回"不存在"（工具/路由已移除），而不是被接受后静默失败。
4. **Given** 用户正常使用录制、历史、查询、BYOK、Connector，**When** 企业/同步代码删除后运行，**Then** 全部功能不依赖被删模块。

### User Story 5 - 本机资料与本地保护不受切割影响（Priority: P2）

升级到切割后的版本时，用户本机已有的录制、SQLite 数据库、媒体与日志完整保留且可继续使用；旧 store 中已被删除的字段被忽略而非导致加载失败；隐私与安全边界不因删除而放宽。

**Why this priority**：删除必须只删产品功能，不能误伤用户数据或本地安全约束。

**Independent Test**：在临时目录复制一份带旧字段（遥测/策略/商业/企业/同步残留）的数据目录 fixture，用新版本启动；检查录制可继续、历史可查询、既有记录与媒体未被删除或破坏（正常追加除外）；再检查 PII/暂停/过滤/API 认证/低盘保护。

**Acceptance Scenarios**：

1. **Given** 旧数据目录（含旧字段 store、已有 SQLite/媒体），**When** 用删除后的版本启动、录制、查询，**Then** 既有 SQLite 记录与媒体仍在原路径、未被删除或破坏（应用正常运行产生的追加写入除外）；旧字段被忽略且加载成功，历史仍可查询。
2. **Given** store 的 last-good/prev 快照含旧字段，**When** 发生恢复，**Then** 恢复成功且不复活任何已删功能。
3. **Given** 删除统计/同步/企业代码，**When** 检查隐私与安全路径，**Then** PII 释放、暂停/过滤、SecretStore、API/LAN 认证、单 writer SQLite、低盘与完整性保护全部保留且未放宽。

### Edge Cases

- 旧 store 含已删字段（boolean/object/数组多形态）、字段类型损坏、last-good/prev 快照；解析器必须宽读，不得因删字段导致整份配置加载失败。
- 旧 CLI 脚本仍带 `--disable-telemetry` 或旧配置含 `analytics_enabled`：标志/字段已删除，属破坏性变更；行为需在帮助文本与发布说明中明确。
- SDK 宿主仍传 `telemetry` 选项与相关环境变量；MCP 启动器仍设 `SCREENPIPE_MCP_SENTRY_DISABLED`、`SENTRY_DISABLED` 等旧变量；删除后必须无副作用（不注册任何接收方）。
- 已删除的 MCP 工具（如同步/设备类）被旧客户端调用；已删除的 HTTP 同步路由收到请求；已删除的 Tauri 命令被旧缓存前端调用（同版本前端不存在此场景，但需确认无残留调用点）。
- 磁盘残留 `enterprise.json`、托管 settings 文件、企业 license 环境变量；应全部无效果。
- 旧同步队列中的在途任务：代码删除后不重放；旧 token 留在 store 中也无人读取。
- 启动早期（WebView 未加载、store 未就绪）发生 panic；本地 last-panic/health 仍可写。
- 多 WebView 并发启动、休眠恢复、时钟回拨；本地通知与 `store://change` 仍工作。
- 首次保存**不保证**丢弃已删字段：`SettingsStore` 的 `#[serde(flatten)] extra` 会接收未知键并在保存时回写；不得为此实现专用迁移、键过滤或清理代码，也不得删除整个 `extra`（它承载前端写入的合法字段）。
- Windows/Linux 与无官方构建队列的环境；source/dev 构建与签名安装包行为差异。
- 网络被阻断只得到连接错误，不能证明发送器已退役；loopback/代理第一跳不能代表最终目标。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001（T01）**：删除桌面 WebView 的 PostHog 初始化/Provider/capture/identify/alias、行为统计、身份属性、远端 flag 读取与自动曝光、SDK 残留缓存清理以外的任何统计逻辑；页面、设置、Chat、时间线、通知与本地错误呈现保持可用。
- **FR-002（T02）**：删除桌面原生的 `AnalyticsManager`、归因查询、邮箱 alias、周期/健康事件与资源属性上报；保留本地 health 与本地资源采样。
- **FR-003（T03、T04）**：删除独立 engine 与 CLI 的 PostHog capture/采样、API/MCP qualified-value 统计、周期上报、macOS 版本统计与 `/internal/telemetry` 路由；保留本地 panic 记录、资源采样文件、health 路由与结构化错误，不引入第二 DB writer 或热路径阻塞。
- **FR-004（T05、T06）**：删除 npm CLI wrapper 的开始/完成统计与 npm 安装期统计；保留命令转发、退出码、信号处理与安装行为（Windows/Unix 分支分别核对）。
- **FR-005（T07）**：删除 SDK 默认及选项开启的运营统计与 Sentry 接线（Node、Tauri、Swift/桥接、Electron 宿主）；保留录制、暂停/恢复、权限处理、本地错误与宿主可读状态。`telemetry` 选项与相关环境变量的**实现**删除；JS 运行时对多余选项天然忽略，Rust 桥接的签名变更记为本轮破坏性变更。
- **FR-006（D03）**：删除 MCP stdio/HTTP 的 Sentry 初始化与异常遥测；保留结构化工具错误、本地日志、访问认证、查询范围与 MCP 本身。
- **FR-007（D01、D02）**：删除桌面 Rust/WebView/插件与独立 engine 的 Sentry 初始化、重启恢复与 tracing layer；保留本地 crash log、last-panic.log 与错误呈现。缺失遥测同意不得被解释为允许外发。
- **FR-008（D04、D05）**：删除消费者客服日志轮询/请求受理/签名上传、反馈任务生命周期、签名 URL→PUT→confirm 链与 Tinfoil/云脱敏——整链删除，不保留命令名占位或 `retired` 错误。保留本地日志收集与既有本地诊断产物；保留既有的纯本地日志访问/导出入口（U0 核对是否已存在；若其实现依赖云脱敏或上传，只删除该依赖部分），**不新增**两阶段打包导出、脱敏托管或任何上传替代。
- **FR-009（T08）**：删除 acquisition handoff 模块（claim/bind/cancel/watch 与启动注册），不保留 tombstone、不自动 cancel、不做一次性远程解除；旧 pending 状态随字段删除被忽略。
- **FR-010（U01）**：删除远端 flag、公告、实验曝光与前台/周期刷新模块；保留本地 `/notify` 与本地通知。
- **FR-011（U02）**：删除 `remoteControlPolicy` 与 `remoteControlPreferences` 的解析、覆盖与消费代码；字段从类型中移除，旧值被忽略。不再有"迁移为本地默认"的专门逻辑——用户其余本地设置按原样保留，不做整体强开，不写入迁移标记。
- **FR-012（U04）**：删除 Screenpipe 产品登录、entitlement/paywall/trial、credits/allowance/usage、`activitiesQuotaPause` 及 onboarding trial/paywall 标记对本地启动、录制、历史、查询、快捷键/托盘与所选 Provider 的**全部**判定与代码路径（`startup_auth.rs` 删除；`recording_access_policy`/`server_access_policy` 精简为纯本地判断：OS 权限、暂停/过滤、用户设置、磁盘/完整性；`activity_history`、`first_run_summary`、`health`、首个窗口与引导去账号化）。保留数据源/Composio/Provider 认证与本地安全边界。删除商业额度检查**不等于**授权后台生成或向 Provider 发送内容：生成仍由用户显式选择与 001 的 consent 语义决定；清除 pause 不自动补生成，也不重放旧任务。
- **FR-013（U05）**：删除推荐奖励、营销邀请、checkout/升级状态查询与商业跳转的前后端代码；保留离线说明、权限引导与本地帮助。
- **FR-014（S07 企业托管）**：删除企业托管整体面：`app_mode.rs`（托管部署解析：`enterprise.json`、license/ingest 环境变量、账号标志）、`enterprise/` 全部模块（策略、心跳、同步、上传、host identity、install metadata、managed settings、runtime policy、device config、recording events/coverage、backfill、frame context、export filter、screenshot delivery、sync diagnostics、recovery）、`enterprise_{autostart,config_file,host_identity,install_metadata,persistence,policy,recording_access,sync}.rs`、`windows_enterprise_takeover.rs`，以及 `main.rs`/`commands.rs`/`health.rs`/`updates.rs`/`tray.rs`/`shortcuts.rs`/`window/`/`headless.rs`/`skills.rs`/`storage_migration.rs`/`disk_pressure_notifications.rs`/`recording.rs`/`activity_history.rs`/`store.rs`/`local_edition.rs`/`log_files.rs`/`diagnostic_logs.rs` 与设置 UI 中的企业分支（以调用面清单为准）；删除 `enterprise-support`/`enterprise-build` 特性与 `screenpipe-sync`/`screenpipe-telemetry-wire` 在 app/core 的接入依赖（`screenpipe-telemetry-wire` 在 app 中为直接依赖，等同步最后消费者删除后再移除；crate 本身因 `screenpipe-gateway` 消费者保留）。删除后无任何企业端点、策略轮询或上传任务注册。
- **FR-015（S01–S05 账号同步）**：删除账号内容同步、云搜索/Cloud MCP 接线、凭据同步、记忆同步与 Pipe 同步：桌面 `data_sync.rs`/`sync.rs` 及其启动注册、engine `/sync/*` 与 `/data-sync/*` 路由与 `routes/data_sync_proxy.rs`、`screenpipe-core` 的 sync 模块（含 `connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs`，以调用面清单为准）、前端同步设置/云 MCP 配置/overlay 自动初始化、MCP 同步工具（`search-synced-content`、`synced-devices` 等，以注册名为准）。本地 memories/pipes/connections 的存储与查询功能保留（只删除同步）。
- **FR-016（S06 旧云归档）**：删除旧云端归档的下载/取回路由与 UI；本地历史与媒体不受影响，不提供云副本导入。
- **FR-017（S08 远端同步）**：删除 SSH/SFTP remote sync：`screenpipe-connect/src/remote_sync.rs`、桌面 `remote_sync_commands.rs` 与相关 UI/设置。
- **FR-018（无兼容、无迁移）**：删除即删尽：不得保留 no-op 命令、`retired` 错误占位、deprecated 字段读写、退役兼容 tombstone、兼容窗口或**专用迁移代码**；旧 store/配置中的已删字段由解析器默认忽略（必须保持宽读，不得引入 `deny_unknown_fields` 使旧文件加载失败），旧键可残留但无任何消费者，不承诺保存后消失。删除的对外面（Tauri 命令/事件、CLI 标志、SDK 选项、MCP 工具/环境变量、HTTP 路由、设置页）是破坏性变更，绑定、类型、README、帮助文本与测试同步更新。
  **结构与语义完成标准**：本轮删除影响的保留代码，其接口、参数、类型、状态、注释与错误提示必须准确表达当前职责；处理因删除而失效的参数、重复状态、无消费者包装及仍指向旧流程的说明。沿真实调用链核对共享模块拆分后的启动、停止与失败处理；保留代码逐项有消费者和用途依据。审查限定于 007 改动及其直接调用面，不扩展为全仓命名或风格重构，也不撤销已经确认的 ACP、Workflows 本地化恒开决定。
- **FR-019（本机数据保护）**：不得删除、移动或破坏用户 `~/.screenpipe` 下既有的录制、SQLite 记录、媒体、日志与凭据；不引入清空、重置或搬迁用户数据的逻辑，也不做"整理/压缩"式改写；应用既有 writer 的正常追加与必要更新（新录制、索引、日志轮转）不受影响；不改 bundle identifier `screenpi.pe`；不为被删的同步/企业数据做本地导入或导出；不把"本机功能已删除"写成"云端数据已删除"。
- **FR-020（保留能力）**：保留 D06/§9 本地底座：health、诊断日志、panic/资源记录（本地）、本地 `/notify`、时间线、截图/录制回看、报告/会议笔记、SecretStore、PII 释放、API/LAN 认证、单 writer SQLite、低盘与完整性保护；保留 BYOK/远程 LLM、Connector/Composio、本地 Chat/摘要/建议/Workflow、本地 HTTP/CLI/MCP。不得借删除扩大日志正文收集或减少轮转/隐私约束。
- **FR-021（范围与并行）**：A/C/U03/U06–U10/S09、`packages/ai-gateway`、`crates/screenpipe-gateway` 不在本轮。001/006 的边界分两层：**不可动**——在途未提交工作不得被覆盖或回退，其 spec/tasks/fixtures 不得被修改，其既定行为不得改变；**可协调**——共享实现文件（如 `server_core.rs`、`activity_history.rs`、`providers.tsx`、`use-settings.tsx`、`first_run_summary.rs`）在本轮删除面内的有界修改允许进行，前提是记录协调结论并重跑相关回归。不得引入新的云分析、崩溃或同步替代通道；其他批次尚未处理的请求标为范围外。
- **FR-022（网络验收矩阵）**：验收按接收方分类：禁止=统计/崩溃/官方日志/反馈/归因/商业门禁/企业托管（策略、心跳、上传、截图、恢复）/账号同步（内容、凭据、记忆、Pipe、云搜索、归档、SSH）；允许=用户所选 LLM/BYOK、授权 Connector/Composio 的认证与任务请求、必要 OAuth/API 认证；范围外=更新通道与其他批次请求。退役链路必须证明请求尝试、后台任务注册和重放均为 0；被防火墙/离线阻断只记 blocked，不能作为退役通过。
- **FR-023（依赖与构建）**：只在调用点清除后移除不再使用的依赖（`posthog-js`、`@sentry/react`、`@sentry/node`、桌面 `sentry`/`tauri-plugin-sentry`、engine `sentry` 等）；`screenpipe-sync`/`screenpipe-telemetry-wire` crate 因网关消费者保留。JS/TS 用 Bun，Rust 用 Cargo；App 原生检查只走 `apps/screenpipe-app-tauri` 官方队列入口；队列/缓存不可用记 blocked，不用裸 Tauri/Cargo 回退。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 备注 |
|---|---|---|---|
| 桌面 Settings 持久字段 | `analyticsEnabled`/`analyticsId`、`remoteControlPolicy`/`remoteControlPreferences`、`activitiesQuotaPause`、user/entitlement/credits/trial 标记、同步/企业字段 | 逐字段从类型中删除（`user` 容器保留仍有消费者的字段）；旧值被忽略；无迁移代码与标记 | 解析保持宽读，旧 store/last-good/prev 必须能加载；旧值被忽略且无消费者，不承诺保存后删除 |
| 桌面原生命令与事件 | telemetry/consent/attribution/support/feedback/同步/企业相关命令与事件 | 整组删除；不保留 no-op 或 retired 占位 | 前端调用点、`lib/utils/tauri.ts` 生成绑定同步移除；typecheck 通过 |
| CLI 与配置 | `--disable-telemetry`、`analytics_enabled`、遥测横幅 | 标志与字段删除；帮助文本与横幅不再提及遥测 | 旧脚本带该标志会报未知参数（破坏性变更，写入发布说明） |
| SDK | 默认 ON 的统计/Sentry、`telemetry` 选项、多个关闭环境变量 | 实现删除；JS 多余选项天然忽略；Rust 桥接签名变更记录在案 | 录制/权限/错误合同不变 |
| MCP | Sentry 初始化；同步/设备类工具 | 不初始化 Sentry；同步/设备类工具删除 | 外部宿主无需新配置；工具表缩小属破坏性变更 |
| 远端 flag/公告 | PostHog flags、公告/实验消费 | 模块删除，无请求、无应用 | 本地 `/notify` 与本地通知保留 |
| 远控策略 | `remoteControlPolicy` 覆盖录音/智能录制/更新等 | 解析与消费代码删除；字段忽略 | 不整体强开；不做"迁移为本地默认"的专门逻辑 |
| 产品门禁 | `startup_auth.rs`、`recording.rs`、`activity_history.rs`、usage/entitlement/referral UI | 全部删除；本地访问只受 OS 权限、暂停/过滤、用户设置、磁盘/完整性约束 | 第三方认证与本地安全边界不变 |
| 企业托管（S07） | `enterprise/`、`enterprise_sync.rs`、`app_mode.rs`、`enterprise-support` 特性 | 整体删除；`enterprise.json`/license/ingest 残留无效果 | `screenpipe-sync`/`telemetry-wire` crate 保留给网关 |
| 账号同步（S01–S06、S08） | `data_sync.rs`/`sync.rs`、engine `/sync/*`、`/archive/*`、`/data-sync/*`、core sync 模块、`remote_sync.rs`、前端同步/云 MCP/overlay、MCP 同步工具 | 整体删除；旧 token/队列残留无效果 | 本地 memories/pipes/connections 的存储与查询保留 |
| 本地诊断 | panic/last-panic、诊断日志、资源采样文件、health | 保留；只删网络上报与云路径 | 大小/轮转/隐私约束不因删除放宽 |
| 本机数据与标识 | `~/.screenpipe`、`screenpi.pe`、SQLite/媒体/凭据 | 既有记录与媒体保留、可继续追加写入；不迁移、不清空、不搬迁 | 旧云端副本责任不在本机，不做书面承诺 |
| 网络目的地 | 统计/崩溃/归因/客服/反馈/claim/企业/同步多域名；BYOK/Connector/Composio 也可能出站 | 禁止类零请求；允许类按原合同 | 验收矩阵分类记录；不以全域封堵或零网络作为通过标准 |

### 数据与旧状态边界（无迁移）

- **忽略而非迁移**：不实现任何旧状态处理逻辑。字段删除后，旧文件中的对应键由解析器忽略；`last-good`/`prev`/损坏回退路径仍按既有 `store.rs` 机制运行，只是不再有人读取旧字段。旧键可能残留在 `extra`（`#[serde(flatten)]`）或被原样回写，但无人读取；键是否消失不是验收目标，也不为此写过滤或清理代码。
- **保留而非删除**：用户本机数据目录与其中既有内容（录制、DB 记录、媒体、日志、凭据、配置中仍被使用的字段）保留在原路径；不执行清空、归档或"整理"式改写。应用正常运行对 DB、索引与日志的追加写入属于既有行为，不受删除面影响。
- **回滚说明**：代码回滚到旧版本会恢复旧功能（含发送器），本轮不做任何保护或标记；需要回滚时由操作者自行评估，不在代码中留兼容钩子。
- **云端责任**：旧云端副本的删除与旧 claim 的解除不在本机职责内；不写入"云端已删除"的表述，也不为达成该效果保留任何自动外发。
- **安全边界**：OS 授权、用户暂停/过滤、PII 释放、API/LAN 认证、SecretStore、单 writer SQLite、低盘/完整性保护全部保留；删除外发与门禁不得放宽这些边界，也不得默认开启任何采集/上传。

### Key Entities *(include if feature involves data)*

- **被删除的对象**（按来源归类，实施时以调用面清单为准）：遥测偏好与身份（`analyticsEnabled`/`analyticsId`/SDK 缓存）；远控策略与偏好（`remoteControlPolicy`/`remoteControlPreferences`/flag 缓存/公告状态）；商业状态（产品 token、entitlement、credits/usage/allowance、`activitiesQuotaPause`、trial/paywall 标记、referral/checkout 状态）；客服/反馈任务（请求状态、反馈 job、签名 URL 生命周期）；acquisition pending（request_id/verifier/grant）；企业托管状态（`enterprise.json`、host identity、install metadata、策略、托管设置、设备配置、上传/覆盖/心跳、截图交付、恢复）；同步状态（设备列表、内容/凭据/记忆/Pipe 同步队列、云搜索会话、归档状态、SSH 目标；共享凭据字段按消费者保留）。
- **保留的本地实体**：录制与帧数据、音频、SQLite 数据库与媒体文件；本地日志/诊断/health/panic 记录；仍被使用的 Settings 字段；SecretStore 中的用户 Provider 密钥与数据源授权；本地 memories/pipes/connections 存储；本地通知状态。本地数据目录 `~/.screenpipe`，bundle identifier `screenpi.pe`，不改变。
- **网络目的地分类**：禁止（统计/崩溃/官方日志/反馈/归因/商业/企业/同步）、允许（BYOK、Connector/Composio、认证/下载）、范围外（更新通道等），用于验收矩阵而非产品配置。

## Success Criteria *(mandatory)*

- **SC-001**：在桌面本地版、独立 engine、npm CLI wrapper、SDK Node/Tauri 宿主、MCP stdio/HTTP 六类入口上，使用全新、旧残留（`analyticsEnabled=true`/旧 token/旧策略）、离线重启三类 fixture，禁止接收方的请求尝试数、后台任务注册数与待重放队列均为 0；被阻断的尝试记 blocked，不作为退役证明。（FR-001–FR-007、FR-022）
- **SC-002**：全新安装无账号即可完成 权限引导→录制→历史→查询→配置 BYOK→本地 Chat 全链；产品登录/usage/credits/checkout/referral 的请求尝试与后台注册为 0；界面上不存在登录/激活/试用/升级/同步/企业入口。（FR-012、FR-013、US1）
- **SC-003**：企业托管与账号同步面从**本地产品及其交付依赖链**消失（范围外服务端残留单列说明，不宣称全仓已无相关代码）：`enterprise.json`、license/ingest 变量、旧同步 token 与残留队列存在时无任何企业/同步出站；已删 MCP 工具、HTTP 路由、Tauri 命令返回"不存在"；`rg` 清单中本地产品侧无残留消费者。（FR-014–FR-017、FR-018）
- **SC-004**：在带旧字段的数据目录 fixture（含 last-good/prev）上启动新版本：配置加载成功、旧字段被忽略且无消费者（不检查键是否被删除）；录制可继续、既有历史记录仍可查询；既有媒体与日志未被删除或破坏（正常追加写入除外），SQLite 完整性检查通过。（FR-018、FR-019、US5）
- **SC-005**：本地保护与底座可用且未放宽：OS 权限、暂停/过滤、PII 释放、API/LAN 认证、单 writer、低盘与完整性保护、本地通知、本地诊断可用；BYOK/Connector/Composio 未被删除或改路由。（FR-020、FR-022）
- **SC-006**：破坏性面同步更新完成：`bun run typecheck`、各包测试与构建通过；无 no-op/retired/deprecated 占位残留；MCP 工具表、CLI 帮助、SDK 文档与实际一致；生成的 Tauri 绑定与前端调用一致。完成 FR-018 的结构与语义审查，每项发现记录文件/行号、影响、关联要求、处理结论与验证证据；范围内未解决问题保持未完成。修复后重跑受影响检查，最终验收证据对应修复后的版本。（FR-018、FR-020、FR-023）
- **SC-007**：依赖清理正确：已无消费者的依赖/特性被移除；`screenpipe-sync`/`screenpipe-telemetry-wire` 与网关消费者保留；`cargo test`/`cargo check` 对受影响 crate 通过。（FR-014、FR-023）
- **SC-008**：未覆盖、改写或回退 001/006 的在途未提交工作，未修改其 spec/tasks/fixtures，也未改变其既定行为；共享实现文件（如 `store.rs`、`first_run_summary.rs`、`use-settings.tsx`）在协调后所做的改动只包含本轮删除面，并已重跑 001/006 的相关回归；未引入新的云分析、崩溃或同步通道。（FR-021）

## Acceptance Evidence

- **证据记录**：`acceptance.md` 已由 T001 创建，逐任务追加实际结果；历史失败和阻塞保留，后续复验另记版本与结论。
- **对应关系**：US1→SC-002；US2→SC-001；US3→SC-001（策略/flag 部分）+SC-005；US4→SC-003+SC-007；US5→SC-004；FR-018/FR-023→SC-006/SC-007；FR-021→SC-008。精确命令在 plan.md 中确定，结果写入 acceptance.md。
- **环境要求**：
  - 桌面本地版使用官方 native 队列与既有本地版构建方式；纯前端行为可用浏览器 mock，但不能替代原生发送方、store 宽读与删除面的证据。
  - 独立 engine/CLI、SDK 宿主、MCP stdio/HTTP 分别启动，记录进程、环境变量与最终目标；外部宿主不能假定继承桌面环境。
  - 所有 fixture 在临时目录构造（含"旧数据目录副本"场景）；不读取真实用户录制/凭据；不访问生产服务。
  - 平台：macOS 本地版为可执行主证据；Windows/Linux 无官方队列环境时标 blocked/not-run，不把静态核对写成运行通过。
  - 持久写入与热路径：按宪章 II 验证后台处理失败、积压与重启期间的持续持久写入，并按受影响路径记录 CPU/内存/写入量的测量方法与结果；无法注入的场景记 blocked，不得以"保护不变"的声明代替验证。
  - 并行协作：001/006 共享文件的改动记录协调结论、保留的既有行为与重跑的回归；在途未提交工作不得被覆盖。
- **完成条件**：适用检查实际通过并记录代码 SHA、相关未提交 diff、命令、退出状态、fixture 与证据位置；failed/blocked/not-run 必须保留，不能由任务勾选、analyze 或 Converged 替代。规划完成不等于产品验收通过。

## Assumptions

- 主报告 52 项源码事实固定于 `14ea890dc43d45e0c4fb915ac1de60944f239783`；本规格只列入口与合同，实施时按当时基线重新定位，不把审计行号当作当前行为证明。
- 用户明确接受破坏性变更：删除的功能没有兼容层，旧调用方（旧脚本标志、旧 SDK 参数、旧 MCP 客户端）将遇到参数/工具不存在，而不是 no-op；这是"两个产品"定位的代价，写入发布说明。
- 旧 store 解析保持宽读（无 `deny_unknown_fields`）；若现状不符，先恢复宽读再删字段。这是"不兼容旧状态"与"不破坏本机数据"之间的必要边界。`SettingsStore.extra` 是 `#[serde(flatten)]`，保存时整体序列化，因此已删键可能残留在 `extra` 或被重新写出——验收只要求"无消费者"，不要求键消失。
- 宪章 III 要求的过渡与恢复方案（不是"偏离"，而是本轮的具体做法）：**过渡**——退休功能的数据不转换、不导入，既有录制/SQLite/媒体/凭据原样保留，旧配置文件保持宽读，外部调用方按破坏性变更说明逐项调整（旧标志、选项、工具、路由将不存在）；**恢复**——回退代码版本即恢复旧功能，旧发送器随之恢复，操作者需自行评估出站风险；因此代码中不保留兼容钩子或迁移开关。该决定、不可逆边界与恢复步骤写入 `acceptance.md`。
- `screenpipe-sync`/`screenpipe-telemetry-wire` 因 `screenpipe-gateway` 保留；`enterprise-build` 特性在无消费者后移除。若网关后续也被删除，属其他批次决定。
- 本地版默认语言与安装流程依赖的 `SCREENPIPE_LOCAL_EDITION`/`SCREENPIPE_I18N_MODE` 语义不受删除影响；具体实现位置在 U0 核对，若有冲突以保住本地版行为为准。
- 001/006 的已提交规格与本批无显式交集；其在途实现可能触及共享设置/Provider 路径，实施前按当时 `HEAD` 和工作树核对。约束分两层：不得覆盖在途未提交改动、不得修改其 spec/tasks/fixtures、不得改变其既定行为；共享实现文件在协调后可改，但只做本轮删除面并重跑相关回归，未协调前列协调阻塞。
- 删除外发后不新建替代通道；本地能力不足的路径（如需要人工取日志）按最小本地动作处理，不新增上传或云端处理。
- 本轮删除面覆盖"本地产品及其交付依赖链"；`crates/screenpipe-gateway`、`packages/ai-gateway` 等范围外服务端保留的代码逐项记录在 `acceptance.md`，不据此宣称全仓已无企业/同步代码。
- 本规格不授权代码修改、提交、推送、发布或更改 001/006；实施需用户另行启动。
