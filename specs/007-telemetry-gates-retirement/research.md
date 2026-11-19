# Phase 0 Research: 本地个人产品切割（批次① + 企业托管 S07 + 账号同步 S01–S08）

**基线**: 规划与源码核对基线为 `ae90fc63d19ea45a1c247cd04be1079a7f78d400`（2026-11-19 `Master-2`）。主报告的源码事实固定于 `14ea890dc43d45e0c4fb915ac1de60944f239783`（报告第 7 行），与规划基线不同；报告行号只作线索，实施时重新定位。
**范围**: `specs/007-telemetry-gates-retirement/spec.md` 的 T01–T08、D01–D05、U01/U02/U04/U05 + S07 + S01–S08
**证据边界**: 本文件记录规划期静态核对与决策，不证明任何功能已在运行中移除；实施时按当时 `HEAD` 复核。

## R1. 切片划分：一次有界的"本地产品切割"

**Decision**: 把原批次①（遥测/日志/门禁）、S07（企业托管）与 S01–S08（账号同步）合并为 007 的一轮，拆成 U0–U10 十一个可独立验证的交付单元；每个单元有独立退出条件。

**Rationale**:
- 用户已确认最终策略：企业托管与账号同步属于旧商业产品，与统计/日志/门禁一起从代码中移除；本地录制、历史、查询、BYOK、Connector、本地 Agent 保留。
- 三个面共享同一批消费者与状态：`startup_auth` 同时被产品门禁与企业托管使用；`store.rs` 同时承载遥测偏好、策略、商业与企业字段；`main.rs`/`Cargo.toml`/设置 UI 被多条链路共用。分多轮会让"先删一半"的中间态依赖已删模块。
- 一轮规格保证删除顺序（接入 → 字段/类型 → 依赖）不被后续切片打断，且只做一次网络矩阵与本地版构建证据。

**Alternatives considered**:
- 只删批次①、S 组另立 008：中间态里 `startup_auth` 的 managed 分支、企业 seat/license 与同步客户端仍在，需要为它们保留测试与兼容说明，与"直接删除"冲突。
- 按每个 S 编号立一个规格：验收成本高，且多数 S 项共享同一批 store 字段、路由与前端入口。

**Status**: 规划决定；实施可按 U1→U10 分批提交/评审，但规格与验收覆盖整批。

## R2. 删除顺序与共享符号

**Decision**: 每个单元按"删接入 → 删字段/类型 → 删依赖"推进；跨单元顺序为 U1/U2（独立包与 engine）→ U3（桌面遥测）→ U4（前端遥测/商业）→ U5（客服/反馈）→ U6（acquisition/策略）→ U7（产品门禁）→ U8（企业托管）→ U9（账号同步）→ U10（收口）。

**Evidence（`ae90fc63d`）**:
- `crates/screenpipe-engine/src/analytics.rs` 的 `telemetry_disabled_by_env()` 被桌面 `main.rs`、`commands.rs`、`acquisition_handoff.rs`、`resource_monitor.rs`、桌面 `analytics.rs` 使用；`analytics_enabled` 同时驱动 engine 启动/Sentry/资源上报、桌面 analytics、acquisition。
- `TelemetryContext` 的最后消费者在桌面 `main.rs`（Sentry scope 注入）；S07 并入本轮后该文件随企业面一并删除。
- `enterprise_sync.rs`/`enterprise_policy.rs`/`enterprise_recording_access.rs` 依赖 `enterprise/` 各模块与 `screenpipe-sync`（含 `TicketedPipeline`）与 `screenpipe-telemetry-wire`。
- `app_mode.rs` 的托管解析同时被 `startup_auth.rs`、`recording.rs`、`health.rs`、`updates.rs` 读取；`local_edition::personal_access` 只是部分旁路。
- `sync.rs`/`data_sync.rs` 注册多个后台任务；engine 的 `/sync/*`、`/data-sync/*`、`/archive/*` 与 `routes/data_sync_proxy.rs` 为对应服务面；`screenpipe-core` 与 `screenpipe-connect` 提供底层模块。

**Rationale**:
- 先删接入可以让"字段还被谁读"由编译错误显式暴露；先删字段会让错误分散在类型定义处，难判断哪些是保留能力。
- 依赖最后删，避免中途失败无法区分"删除未完成"和"依赖仍被使用"。

**Alternatives considered**:
- 一次性大改所有调用点：编译错误集中但评审边界与回滚单元不可分。
- 先删字段：旧 store 宽读验证会被搅乱；且无法区分共享字段的保留消费者。

## R3. 旧持久字段：删除字段、宽读旧文件，不做迁移

**Decision**: 遥测偏好/身份、`remoteControlPolicy`/`remoteControlPreferences`、`activitiesQuotaPause`、entitlement/credits/usage/trial/paywall 标记、客服/反馈任务状态、企业配置状态、同步 token/设备/队列字段**从类型中逐字段删除**（`user` 容器不整体删除：`token`/`id` 等仍被 `auth_token.rs`、更新通道、Workflow 读取；`data_sync.rs`/`sync.rs` 使用的字段保留到 U9 逐步判定）；解析保持宽读（无 `deny_unknown_fields`），旧文件中的对应键被忽略且无消费者；`SettingsStore.extra` 的 `#[serde(flatten)]` 会把未知键回写，故**不承诺保存后消失**。不写迁移函数、不写退休标记、不写 tombstone、不做一次性清理、不写键过滤代码。

**Evidence**:
- `crates/screenpipe-config/src/recording.rs` 定义 `analyticsEnabled`/`analyticsId`（默认 true）等字段；`store.rs` 承载策略与 last-good/prev 恢复；`activity_history.rs` 读写 `activitiesQuotaPause`；桌面原生与应用设置中存在 user/token/entitlement 相关字段。

**Rationale**:
- 用户明确要求"不需要兼容旧的数据、旧的账号"，且删除要彻底（非 bypass）。保留 deprecated 字段读写正是被否定的模式。
- "删除字段"与"不破坏本机"之间只需要一个边界：宽读。旧配置能加载、用户仍被使用的设置不丢，是必须保住的本地行为；其余旧字段无人读取即可。
- last-good/prev 快照同样按宽读加载；既有恢复机制不改，只是不再有人读取旧字段。

**Alternatives considered**:
- 保留字段读而不写（原计划）：产生"deprecated 字段仍在类型里"的长期残留，与本轮目标相悖。
- 迁移到 schema 版本并清理：引入迁移代码与状态，违反"直接删除"。
- 删除旧文件或整份重置：破坏用户本地数据，禁止。

## R4. 旧开关与旧选项：删除而非 no-op

**Decision**: CLI `--disable-telemetry` 与配置 `analytics_enabled`、SDK `telemetry` 选项与相关环境变量、MCP 遥测环境变量——**实现删除**，不保留 no-op 接受。JS 运行时对多余选项天然忽略；Rust 桥接签名变更、CLI 未知参数报错属**破坏性变更**，写入帮助文本与发布说明。

**Rationale**:
- "功能删除但参数仍被静默接受"是用户明确否定的 bypass 形态；保留它会持续误导调用方并增加阅读负担。
- 本 fork 与旧产品是两条产品线，旧脚本/旧宿主不是需要维护的兼容对象；破坏性变更可接受，但必须显式记录，而不是悄悄接受。

**Alternatives considered**:
- 保留参数为 no-op（原计划）：与"删彻底"冲突。
- 保留参数并重新接受 opt-in：违反退役目标。

## R5. 桌面 Sentry/统计的多入口

**Decision**: 覆盖全部入口：WebView 的 `Sentry.init/close`（设置组件）、`main.rs` 的原生 guard/plugin、`analytics.rs` 的 AnalyticsManager、engine 的 `bin/screenpipe-engine.rs` Sentry/tracing layer、MCP `telemetry.ts`、SDK 各语言桥接。删除后保留本地 crash log/last-panic、health 与错误呈现。

**Rationale**:
- Rust/WebView/插件/引擎/独立包有不同初始化路径；只停一个入口会留下 2–3 个发送方。
- 本地错误呈现必须保留，否则删除遥测会降低可诊断性。

**Alternatives considered**:
- 只设默认关闭：旧设置 true 仍发送，不满足验收；且默认值是隐藏的发送开关。

## R6. 客服日志与反馈：整链删除，本地最小可用

**Decision**: 删除客服日志轮询/上传与反馈签名 URL→PUT→confirm→任务状态整链，连同 Tinfoil/云脱敏；删除命令、事件与状态卡片。保留 `diagnostic_logs.rs` 本地收集与既有的本地日志访问方式（以 U0 核对为准，如打开目录/复制路径）；**不新增**两阶段打包导出、脱敏托管或任何上传替代。

**Evidence**:
- `remote_support_logs.rs` 含轮询/consent/上传/状态；`feedback_upload.rs` 申请签名 URL→PUT→confirm；`feedback_redact.rs` 可调 Tinfoil/enclave；`diagnostic_logs.rs` 提供本地收集。

**Rationale**:
- "上报/求助"是商业产品功能；本地日志文件本身是 D06 底座。删除上传链后，用户仍可从日志目录取文件。
- 设计"删除后新增本地导出流程"（原计划 U5）是新增代码，与"切得更彻底、代码更简单"的目标相反；留待真正有需求时另行提出。

**Alternatives considered**:
- 保留本地 bundle 预览/保存流程：需要新的两阶段命令与脱敏管线，属功能开发而非删除。
- 连本地日志收集一起删除：会丢掉 D06/§9 底座，超出范围。

## R7. Acquisition 与远控策略：模块删除，无 tombstone

**Decision**: `acquisition_handoff.rs` 与启动注册整体删除；`remoteControlPolicy`/`remoteControlPreferences` 字段与消费代码删除；不保留 tombstone、不自动 cancel、不提供一次性远程解除。

**Evidence**:
- `acquisition_handoff.rs` 含 retire/wake/watch/run/send 与 claim/bind 逻辑；`store.rs` 有策略字段与 last-good/prev 处理；`lib/desktop-remote-control.ts` 消费策略。

**Rationale**:
- 旧 claim/grant 只对旧商业服务有意义；代码删除后不存在重放路径，tombstone 失去对象。
- 崩解式简化与"两个产品"定位一致：不为旧服务保留任何维护面。

**Alternatives considered**:
- 保留 tombstone 防同版本重放（原计划）：没有发送器时 tombstone 无意义。
- 启动时一次性 cancel：形成新的外发，且需要账号语义，禁止。

## R8. 网络验收方法

**Decision**: 三层证据：①代码级——删除发送器 + `rg` 清单 + 单元/集成测试断言无构造请求；②受控端点——可配置 base 的链指向本机 sink 断言 0 请求；③运行时——本地版/独立包在合成 fixture 下运行，用包捕获/DNS/出口日志按目的地分类，要求禁止目的地的请求尝试/后台注册/重放为 0。

**Rationale**:
- 区分"请求尝试"与"被防火墙拦截"；封域名得到的网络错误 ≠ 发送器退役。
- 硬编码 PostHog/Sentry/企业/同步端点无法全部通过 env 重定向；包捕获是必要的运行时补充。
- 允许的 BYOK/Connector/Composio 请求必须单独分类；更新通道与其他批次标范围外。

**Alternatives considered**:
- 宣称"全仓零网络"：不成立，BYOK/Connector 会出站。
- 只做单元测试：无法发现桌面启动早期、SDK 外部宿主或硬编码路径的运行时请求。

## R9. 001/006 与并行 worktree

**Decision**: 两层边界。不可动：不覆盖 001/006 的在途未提交工作、不修改其 spec/tasks/fixtures、不改变其既定行为；可协调：共享实现文件（`startup_auth.rs`、`activity_history.rs`、`server_core.rs`、`providers.tsx`、`use-settings.tsx`、`first_run_summary.rs`）在本轮删除面内的有界修改允许进行，须记录协调结论并重跑 001/006 相关回归。实施前按当时 `HEAD` 核对；未协调前有交集即列协调阻塞。

**Evidence**:
- 当前已提交 001 spec/tasks 未检索到 telemetry/usage/entitlement/feedback 关键词；主 checkout 的 001 在途文件只做过只读关键词检索。
- 006 的浏览器 mock 可能在 eval fixture 中 mock 过 `is_telemetry_disabled_by_env` 等命令；本轮删除该命令后，未被调用的 mock 自然失效，无需修改 006 的 fixture。实施时确认 mock 不会因命令缺失而报错（mock 定义本身不触发调用）。

**Rationale**:
- 并发线程可能在同一 checkout 工作；按本任务范围执行是 `AGENTS.md` 的要求。
- 共享 Provider/启动路径的冲突只能在实施时按实际代码判断。

**Alternatives considered**:
- 直接在主 checkout 修改 001/006 文件：越界且可能覆盖他人未提交工作。

## R10. 平台与构建覆盖

**Decision**: macOS 本地版作为主运行证据；Windows/Linux 与外部宿主只做静态/单测，缺少官方队列或平台环境时标 blocked/not-run。

**Rationale**:
- 当前环境是 macOS；AGENTS 规定原生检查只走 `test:tauri` 官方队列，裸 Cargo/Tauri 不可用。
- PostHog/Sentry/企业/同步路径在平台间不同；不能把 macOS 通过写成全平台通过。

## R11. 依赖删除策略

**Decision**: 先删调用点再删依赖；`posthog-js`、`@sentry/react`、`@sentry/node`、桌面 `sentry`/`tauri-plugin-sentry`、engine `sentry` 在调用点清除后移除。**不改动** `screenpipe-sync`/`screenpipe-telemetry-wire` crate：`crates/screenpipe-gateway` 仍依赖它们；只删除桌面 app `src-tauri/Cargo.toml` 与 `crates/screenpipe-core` 的 optional 依赖与 `enterprise-support`/`enterprise-build` 特性（无消费者后）。`packages/ai-gateway` 的 Sentry 与网关代码不在本轮。保留与否按各 crate/模块的**真实消费者**逐项判定（`rg`/`cargo tree`），不按名称推断用途；`screenpipe-core` sync 模块的保留同此规则——只允许有范围外消费者的通用能力保留，旧产品专属逻辑不得保留。

**Evidence**:
- `apps/screenpipe-app-tauri/src-tauri/Cargo.toml` 默认特性含 `enterprise-support`，并依赖 `screenpipe-sync`（optional）与 `screenpipe-telemetry-wire`；`crates/screenpipe-core/Cargo.toml` 有 `screenpipe-sync` optional 依赖与 `enterprise-build` 特性；`crates/screenpipe-config/Cargo.toml` 有 `enterprise-build` 特性；`crates/screenpipe-gateway/Cargo.toml` 依赖 `screenpipe-telemetry-wire` 与 `screenpipe-sync`。
- `apps/screenpipe-app-tauri/package.json` 有 `@sentry/react`、`posthog-js`；`packages/screenpipe-mcp/package.json` 有 `@sentry/node`。

**Rationale**:
- 网关是范围外消费者；删 crate 会破坏范围外构建。
- 依赖清理放在各单元末尾与 U10 收口，便于评审看到净删除。

**Alternatives considered**:
- 连同 crate 一起删除：越界到网关/服务端批次。
- 保留依赖不用：增加安装体积与供应链面，且容易误接回。

## R12. 产品资格：全面删除，无 S07 例外

**Decision**: 删除所有 Screenpipe 产品资格检查：consumer 登录/trial/paywall/credits/usage 与 enterprise seat/license 对启动、录制、历史、查询、Provider 的判定全部移除。原计划"enterprise 授权保留给 S07 专属功能"作废——S07 本身在本轮删除。`recording_access_policy`/`server_access_policy` 精简为纯本地判断（OS 权限、暂停/过滤、用户设置、磁盘/完整性）。删除额度检查不等于授权生成或外发：生成仍由用户显式选择与 001 consent 决定，不自动补生成。

**Rationale**:
- 用户确认企业托管不是本产品的一部分；保留其授权代码只剩维护负担与出站面。
- 产品资格从来不是本地安全控制；OS/API/PII 才是，二者继续保留。

**Alternatives considered**:
- 保留 enterprise 授权作为本地底座门禁（更早的计划）：违反新定位。
- 只在 personal_access 旁路：报告已指出旁路不覆盖所有路径。

## R13. 企业托管（S07）的识别与删除面

**Decision**: 删除整条托管链：托管判定（`app_mode.rs`：`enterprise.json`、license/ingest 环境变量、账号标志）→ 企业模块（`enterprise/`：host identity、install metadata、policy、sync、upload、managed settings、runtime policy、device config、recording events/coverage、backfill、frame context、export filter、screenshot delivery、sync diagnostics、recovery）→ 桌面胶水（`enterprise_sync.rs`、`enterprise_policy.rs`、`enterprise_recording_access.rs`）→ 启动注册与 UI（`main.rs` spawn、设置页、`health`/`updates` 分支）→ 构建面（`enterprise-support`/`enterprise-build` 特性与 optional 依赖）。

**Rationale**:
- 这些模块共同构成"企业托管产品"：没有本地个人用户会使用；删除后个人模式成为唯一模式，`startup_auth` 等判定随之消失。
- 删除面以调用面清单为准：被保留功能共用的工具函数（如通用 IO/校验）先核对再删，避免连带破坏。

**Alternatives considered**:
- 只删出站（上传/心跳）保留策略层：策略层无发送方也无人配置，属残留。
- 保留但默认关闭：即 bypass，被用户否定。

## R14. 账号同步（S01–S08）的识别与删除面

**Decision**: 删除账号同步整链：桌面（`data_sync.rs`、`sync.rs`、`remote_sync_commands.rs`、启动注册、前端同步设置/云 MCP 配置/overlay 自动初始化）→ engine（`/sync/*`、`/data-sync/*`、`/archive/*` 路由、`routes/data_sync_proxy.rs` 及状态）→ 共享 crate（`screenpipe-core` 仅服务同步的模块与 optional 依赖；`screenpipe-connect/src/remote_sync.rs`）→ MCP（同步/设备类工具）。保留本地 memories/pipes/connections 的存储与查询、OAuth 数据源授权与 Composio。

**Rationale**:
- 本 fork 没有账号体系，同步没有对象与凭据来源；留着它意味着保留 token 字段、路由与后台任务。
- 云搜索/Cloud MCP 依赖同步数据与账号，一并删除；本地搜索与本地 MCP 不受影响。

**Alternatives considered**:
- 只取消注册后台任务、保留代码：即 bypass。
- 保留归档下载作为"一次性取回"：需要账号与云端语义，且属旧产品数据，删除。

## R15. 本机数据与标识边界

**Decision**: 保留 `~/.screenpipe` 数据目录与 bundle identifier `screenpi.pe`；不删除、不移动、不破坏录制、SQLite 记录、媒体、日志与凭据；不为被删功能做导入/导出；旧字段宽读、可残留但无消费者。应用既有 writer 的正常追加写入（新录制、索引、日志）不受影响；验收口径是既有记录与媒体未被删除或破坏，而不是目录字节不变。

**Rationale**:
- 用户明确选择保留本地数据目录：录制数据是用户资产，跨产品线也应保留。
- 不改 identifier 可避免 macOS TCC 权限重置与数据目录漂移；改动它超出本轮删除目标。

**Alternatives considered**:
- 改成新 identifier/新目录：会造成"看起来全新但用户历史丢失"的体验，且与本轮目标无关。

## R16. 保留能力清单（删除的对照面）

**Decision**: 删除后必须仍然可用：本地采集（屏幕/音频/无障碍）、本地 SQLite 与媒体、时间线/搜索/历史、本地 health 与诊断日志、panic/last-panic、本地资源采样文件、本地 `/notify`、SecretStore、PII 释放、用户暂停/过滤、API/LAN 认证、单 writer、低盘与完整性保护、BYOK Provider 配置与调用、Connector/Composio、本地 Chat/摘要/报告/会议笔记/Workflow、本地 HTTP/CLI/MCP。

**Rationale**:
- 这些是 `AGENTS.md` 与报告 §9 的底座；本轮的每个删除单元都要以"对照面不受影响"作为退出条件。

## 实施时核验项与预定处理（设计已定，证据未齐不得标 passed）

1. **范围外消费者**：`screenpipe-gateway` 对 `screenpipe-sync`/`screenpipe-telemetry-wire`/`screenpipe-core` sync 模块的依赖必须在 U0 用 `rg` 核实；有消费者则保留模块并只删本地接入，写入 `acceptance.md`。
2. **宽读确认**：确认 store/Settings 反序列化无 `deny_unknown_fields`；若存在拒绝语义，先改宽读（属删除的前置修复），并记录该修改属必要修复而非兼容层。
3. **本地版行为**：`SCREENPIPE_LOCAL_EDITION`/`SCREENPIPE_I18N_MODE` 与默认 `uiLocale: zh-CN` 的实现位置；删除 `local_edition.rs`/`app_mode.rs` 后，`bun run app:install:local`、E2E 构建与默认语言必须保持不变。
4. **前端/绑定闭环**：删除 Tauri 命令必须与 `lib/utils/tauri.ts` 生成绑定、前端调用、测试 mock 同步；同版本内不存在旧客户端兼容需求。
5. **MCP 工具表**：删除同步/设备工具后，README 与测试同步；旧客户端调用得到"工具不存在"，不静默失败。
6. **SDK 破坏性变更**：Rust 桥接删除 telemetry 模块后，外部宿主若仍引用会编译失败；写入发布说明。
7. **网络验收工具**：包捕获需权限时记 not-run/blocked；至少保留代码级与受控端点证据。
8. **Windows/Linux**：无官方队列环境时保留 blocked/not-run；不把静态核对写成运行通过。
9. **反馈/客服删除后的本地可用性**：U0 核对是否已有纯本地日志访问/导出入口；有则保留（若其实现依赖云脱敏/上传，只删该依赖部分），无则不做新功能，只保证日志文件可被用户访问；不得新增上传或云处理。
10. **共享代码例外**：任何"保留实现"的决定都要在 `acceptance.md` 列出消费者与新用途；旧产品专属协议/任务/端点不适用该例外。
