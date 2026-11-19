<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 本地 AI Infra 精简评估

> **最新边界修订（2026-11-19）见[遥测与外发通道复评 §0](TELEMETRY-EGRESS-INVENTORY.md#0-新边界与处置总览)**：保留本地采集/存储/时间线和 Agent 的 Chat、日报/周报，允许用户自选远程 LLM/BYOK；保留授权 Data Connector 与 Composio 集成，Screenpipe 官方 Composio 中转单独评估、不预先判删。遥测、官方日志上传、训练贡献、内容/凭据同步、云分享和产品门禁仍移除，不因 BYOK/Composio 授权一并放行。下文及旧图解保留历史含义，相关去留以新报告为准；不据此改动 001/006 或生产代码。

<!-- doc-covers: apps/screenpipe-app-tauri, apps/screenpipe-workflows-web, crates/screenpipe-core, crates/screenpipe-engine, crates/screenpipe-db, crates/screenpipe-config, crates/screenpipe-audio, crates/screenpipe-connect, crates/screenpipe-semantic, crates/screenpipe-gateway, crates/screenpipe-sync, crates/screenpipe-telemetry-wire, packages/screenpipe-mcp, packages/ai-gateway, packages/ai-gateway-tail, packages/workflows-ui -->
<!-- doc-verified: ff559ab876887780724f7c2a149d3773b54d7952 -->

> **当前轻量化建议见 [§6](#6-轻量社区版复评)**：2026-11-19，以 `Master-2@b8eb8d0bf` 为基线，复评「采集、存储、时间线和一个 Agent 的 Chat、日报、周报」，并标明 001/006 的交接和未验收部分。§1–5 为 2026-11-17 调查及后续方向修订的历史正文，其源码基线仍为 `ff559ab876887780724f7c2a149d3773b54d7952`、相关增量至 `65a6717b7c313cb9be5b8d389b3dc1d015cd611e`；`09db6086a` 仅核对文件范围。`doc-verified` 保留历史含义，不能把全篇当作已在新基线复核。本文是删减评估与批次建议，未删除功能、修改运行时代码或发布；具体实现范围另定。路径相对于仓库根，行号按所属章节的固定基线。

**方向修订，2026-11-17：用户明确保留 Chat、摘要、建议等内置 AI 能力，继续通过自选 LLM Provider 开放这些功能，同时保留并完善对外接口。旧稿将内部生成、Pipe 调度和 Agent runtime 整体列为退出批次的建议撤回。** 本文后续按此方向评估；不依据旧建议删除 Agent 功能。

本 fork 同时提供两种使用方式：用户在应用内用自己的 Provider 对本机采集数据进行 Chat、摘要、建议和已有自动化；外部 Agent 经 HTTP / CLI / MCP 读取上下文、调用已授权的能力。两者共用本地数据、来源证据、隐私规则和持久化。Provider 可以运行在本机，也可以是用户明确配置的远端服务；核心采集与查询不依赖产品账号或模型可用性。

精简重点转向企业托管产品线、产品账号/计费、运营方托管依赖，以及重复配置、重复调用路径和退役兼容代码。保留有价值的内置 AI，不再以纯 headless 或最小查看器作为唯一终点。每批应保持录制、恢复、内置 AI 和对外接口中仍承诺的用户路径可用。**2026-11-18 已确认移除企业专属能力：受管设备、管理员策略与组织侧上传；实施另立规格。** 团队分享/邀请、商业托管及其他退出候选仍按评估建议处理，源码删除等待相应范围确认。

## 1. 基线、核验与目标范围

### 1.1 现有材料如何使用

| 材料 | 适用范围 | 本次处理 |
|---|---|---|
| `README.md` 的 F01–F12 | 旧个人分支 `8a290007e` 的历史增量 | 不把 Intent Card、Cue 路径或旧 Pi 定制当成本分支现状 |
| `FEATURE-INVENTORY.md`、`DECISION-MATRIX.md`、`INFRA-化评估.md` | 上游 `c16ac155a` 的功能地图及方向 | 用作候选索引；当前状态重新追调用者与配置 |
| 临时交接文档 | 团队分享、企业策略的初步调查 | §2 逐项纠正，尤其是企业运行模式和原生 watcher |
| `apps/screenpipe-app-tauri/README.md:212`、`docs/superpowers/2026-11-17-local-pipes-e2e-acceptance.md` | 中文本地个人版，以及 `9a5d72e80` 合入的 Pipe 开放与独立验收记录 | 本地模式和 Pipe 商业上限豁免已落地；区分该报告的实测、本轮静态复核与本轮执行结果 |
| `docs/superpowers/plans/2026-11-17-local-ai-connections.md`、`2026-11-17-local-ai-connections-schema-review.md` | 连接/角色/模型分离、多连接 route 与凭据迁移的设计输入 | 已读，方向与保留内置 AI 相符。旧稿中组织托管保留、团队/企业不可达等前提有过时或不准确之处，沿用 §2 源码复核；schema/凭据方案仍由 Provider 工作流确认 |
| `docs/superpowers/plans/2026-11-17-provider-stage1-reevaluation.md`、`2026-11-17-provider-stage1-implementation.md` | 当前独立进行的 Provider 阶段一，聚焦桌面交互式 Pi、双端默认 preset 和旧 Cloud 配置错误 | 已读，明确不覆盖 core PiExecutor、增强建议和 Workflow 独立路径；§3.2/§3.4 记录后续覆盖缺口。本文不改写该线程文件，也不将其中的批准记录扩展成本轮删码授权 |

当前 `SCREENPIPE_LOCAL_EDITION=1` 已有个人免账号路径，并保留组织模式。前端常量在 `lib/local-edition.ts:5`；原生 `src-tauri/src/local_edition.rs:8` 仅在非 managed 时放行，`:20` 关闭既有遥测发送方。当前工作同时推进产品依赖精简和 Provider 开放；内部 AI 已明确保留，Provider 工作有长期用途。连接模型和协议适配按真实多连接、模型选择及凭据需求逐阶段设计，不再因旧稿预设删除 Pi 而搁置。

本轮已核验团队分享与企业策略的前端入口、hook、持久化、原生后台、相关命令、CLI/MCP 和部分构建依赖；另外按云商业、内部生成两条独立线调查候选。静态存在、默认挂载、满足凭据后执行、实机通过分别记录，不能互相替代。

收尾增量核对到 `65a6717b7`：`9a5d72e80` 已取消本地个人版启动配置及 token 刷新路径的非模板 Pipe 商业数量上限，仍保留 managed/普通构建的策略；它新增相关测试、E2E 和 macOS 安装入口。`3adbad2b9` 保存连接设计草稿；`65a6717b7` 完成前者合并。已读取上述差异及验收记录，未重跑该线程的原生或实机测试。该记录证明无账号下 4 个 disabled Pipe 的恢复、49 小时合成历史经 HTTP/MCP/独占 DB 的 CLI 读取，以及已安装 App 的真实新帧持久化；隔离实例的真实暂停/恢复持久写入和音频仍有缺口。不要再把 Pipe 商业上限写成当前尚未开放，也不能据此称本次删减的采集验收已通过。

方向修订期间 HEAD 又前进到 `09db6086a45b557ec410dc78a176ca821d278fa3`，合入 macOS SCK 采集/权限修复。已核变更文件列表，不涉及本次读取的 Provider 配置实现；没有重新审计这些采集变更。本文保留原源码定位和 doc-verified，不将新 HEAD 冒充全量核验基线；后续实施重新定位并复用最新采集回归。

调查开始时 `lib/utils/tauri.ts` 和部分未跟踪材料有其他会话改动，收尾已随上述提交入库；当前剩余工作区另有 Provider 评估/实施文档。本文仅修改本评估和目录入口，不覆盖这些文件。后续实现及绑定生成均重新核对当时工作区，不沿用已过时的脏文件假设。

### 1.2 删减判据

| 档位 | 判据 | 推荐动作 |
|---|---|---|
| A：产品依赖的退出候选 | 企业治理（已确认移除方向）、团队分享（不在此列，另评）、产品账号/计费、运营方托管服务及产品运营；可以从本机 AI 和上下文接口中解除 | 企业托管评估删除专属实现与入口；团队分享等其余候选按各自范围确认；共享能力先保留/解耦，网络请求和目录名不构成整删依据 |
| B：保留并开放的内置能力 | Chat、摘要、建议、Pi/ACP/Pipe、Workflow/Brain 等已有 Agent 与展示能力 | Chat/摘要/建议按用户决定保留；其余现有 Agent 能力不作整域删除，逐项评估价值和具体实现。接入用户 Provider，收敛重复逻辑，保留用户调度控制 |
| C：共享的本地合同与能力 | 采集、持久写入、历史读取、确定性整理、必要控制、隐私、凭据保护、恢复和对外接口 | 内置 AI 与外部 Agent 共用；兼容和真实性能证据不足时不重写 |

A 表示与目标一致的退出候选，**不表示无消费者或低风险**。Pipe 团队分享、企业 native watcher 都有真实执行链。B 已从删除清单改为开放与维护清单；保留 Agent 功能也不自动承诺每一项商店、外部写入自动化或历史实验都长期维护。具体功能调整另行评估，不能以 Infra 名义默认整域退出。

最小控制面包含 OS 权限、录制启停/暂停、设备、过滤、数据目录、API 地址与认证、保留/删除、磁盘状态、迁移/备份/恢复、采集健康。本地免产品账号不改变这些控制，也不自动允许匿名 LAN 读写。

### 1.3 体量和收益如何判断

基于 `git ls-tree -r ff559ab876887780724f7c2a149d3773b54d7952` 枚举 `.rs/.ts/.tsx/.js/.jsx/.mjs/.swift/.py/.c/.cpp/.h`，用 `git cat-file --batch` 读取该提交 blob，统计物理行。包含注释、空行、内嵌测试、生成代码及所选后缀的 vendored 文件，未计 JSON、模型和二进制资源。数字反映调查范围，不能当作净可删行数或性能收益；不计调查期间新合入文件。

| 目录 | 基线源文件数 | 物理行 | 决策含义 |
|---|---:|---:|---|
| `apps/screenpipe-app-tauri` | 1,974 | 626,573 | 桌面产品与原生编排是主要维护面；不能整体视为可删 |
| `crates/screenpipe-engine` | 230 | 154,533 | 同时含采集/查询核心及业务路由，需要逐功能分离 |
| `crates/screenpipe-core` | 96 | 69,614 | 同时含执行器、skills 安装和共享机制，不能整 crate 删除 |
| `packages/ai-gateway` | 195 | 45,177 | 远端推理与商业服务候选，先解除客户端与 CI 引用 |
| `crates/screenpipe-gateway` | 24 | 15,180 | 企业独立部署组件，按已确认方向移除；不等于本地 engine API |
| `packages/workflows-ui` | 82 | 12,871 | 桌面 Workflow 的共享 UI，随保留能力维护，不作整包退出候选 |
| `crates/screenpipe-sync` | 12 | 2,817 | 通用同步原语，也被非企业路径使用 |
| `crates/screenpipe-telemetry-wire` | 5 | 1,289 | 企业数据协议；当前还有新安装 device ID 调用 |
| `apps/screenpipe-workflows-web` | 13 | 639 | Workflow Web host，独立用途/部署需另评，不随桌面 Workflow 自动删除 |
| `packages/ai-gateway-tail` | 2 | 390 | 远端审计 worker 候选 |

企业原生 `src-tauri/src/enterprise/` 有 20 个跟踪文件、21,674 行，目录外 `enterprise_sync.rs` 另有 4,635 行；都含大量测试。三个前端策略 hook 合计 1,496 行，`use-team.ts`、`team-crypto.ts`、`team-pipes.ts` 合计 982 行。目录外还有 recording、settings、tray、window、updates 等交叉调用。团队按钮适合做删除试点，不能承担整个项目显著瘦身的目标。

不预报删减百分比。每批完成后记录实际源码/测试/依赖删除量、启动任务数、默认外呼、安装包和构建变化；CPU/内存收益需单独测量。

## 2. 团队分享与企业策略复核

### 2.1 交接中成立与需要纠正的结论

| 交接结论 | 复核 | 当前证据与影响 |
|---|---|---|
| AI preset 分享受管理员及只读状态控制 | 成立 | `components/settings/ai-presets.tsx:2144` 的按钮，`:2197` 的管理员判定，`:2200` 的分享动作 |
| 分享调用 `pushConfig("ai_provider", preset.id, preset)` | 成立 | `ai-presets.tsx:2202`；`use-team.ts:503` AES 加密后 `PUT /api/team/configs`，带账号 token |
| `ai_provider` 没有消费方 | 在当前仓库的桌面应用内成立 | 生产代码搜索只发现上述写入。不能推导仓库外的服务或旧客户端没有消费方 |
| 团队配置只读回 Pipe | 当前桌面消费链成立 | `pipes-section.tsx:1505` 按 `config_type === "pipe"` 选择；`:1824` 起安装/更新本地文件，`:1863` 起对已取消分享的副本停用 |
| 团队分享都为 E2EE | 需要细分 | AI preset 经 `pushConfig` 加密；Pipe 经 `pushConfigPlain` 明文 JSON envelope（`use-team.ts:531`、`pipes-section.tsx:1740`）。团队密钥和普通 secrets/vault 不能混为一个功能 |
| `isEnterpriseBuildCmd` 只检查编译特性 | **不成立** | `commands.rs:429` → `updates.rs:260` → `app_mode.rs:80`。模式由 feature、部署配置、环境和组织账号共同决定 |
| 普通/本地构建不调用原生命令 | **不成立** | `use-is-enterprise-build.ts:65` 在非 E2E override 下调用 `commands.isEnterpriseBuildCmd()`，失败会重试；E2E 测试跳过 IPC 不能代表普通运行 |
| 普通非 managed 路径不发企业策略 HTTP 请求 | 有条件成立 | `use-enterprise-policy.ts:1080` 提前返回；确认非 managed 后暴露空策略。但部署文件/账号可能改变运行模式 |
| 策略每 5 分钟由 hook 拉取 | 只覆盖前端 | 前端间隔在 `use-enterprise-policy.ts:88`；native `enterprise_sync.rs:2231` 有独立 watcher，授权与设备副作用由原生负责 |
| 只在特定企业构建中带入策略能力 | **不成立** | `src-tauri/Cargo.toml:289` 默认包含 `enterprise-support`；`:311` 连带 `screenpipe-sync` 和 core 的企业 feature |
| v2 策略字段参与设置健康判定 | 成立，需扩大同步面 | Rust `store.rs:345/2891/2914`，前端 `use-settings.tsx:921`、`:945`；默认 preset 生成也参与恢复行为 |

`app_mode.rs:15` 读取部署 license / ingest / env，`:30` 识别部署文件标记；`:69` 还会根据组织账号进入 managed session，退出账号不自动降级。删除企业 feature flag 不能消除这套运行时分支。

### 2.2 团队功能的实际删除清单

应用内团队分享与企业团队查询使用不同凭据和端点，应分别清理。删除实现不发送离开团队、删除团队或删除远端配置的请求；也不清除用户已有密钥文件。

| 面 | 文件 / 接线 | 推荐处理与风险 |
|---|---|---|
| AI preset 分享 | `components/settings/ai-presets.tsx:2144/2197/2200/2505` | 删除分享属性、按钮、回调和该组件独有的 `useTeam()`；保留普通 preset 编辑/默认/复制和连接校验 |
| 通用团队状态与加密 | `lib/hooks/use-team.ts`、`lib/team-crypto.ts` | 完整团队退出时删除；只删 preset 分享时 `useTeam` 仍服务 Pipe，不能整文件删 |
| Pipe 分享与接收 | `components/settings/pipes-section.tsx:1499/1731/1824`、`lib/team-pipes.ts` | 删除发布/取消/接收/分叉与只读团队 UI；保留本地普通 Pipe。历史共享副本需要导出或停用处理，见 §4 |
| 同文件中的通用校验 | `team-pipes.ts:79` 的 `isSafePipeName` | 被 `lib/external-deeplink.ts:8`、`lib/chat/rich-results.ts:6`、`pipes-section.tsx:2330` 使用；共享调用仍存在时保留校验并迁到普通 Pipe 模块 |
| 导航与设置 | `use-team-summary.ts:19`、Home `page.tsx:351`、`sidebar-footer.tsx:55`、`team-invite-popover.tsx:35`、`settings/team-section.tsx:33` | 删除团队入口、网页管理、邀请和加 seat 门面；同步 settings 搜索索引及深链回退 |
| 团队 CLI | `crates/screenpipe-engine/src/cli/team.rs:60`、`team_pipes.rs`、`team_skills.rs`、`cli/mod.rs:255` | 单独移除 team 命令树、dispatch、帮助及测试；保留本地 `auth token`、service、search 和普通 pipe 命令 |
| 团队 MCP / skill | `packages/screenpipe-mcp/src/index.ts:964/1076/2339`、`src/team-config.ts`、`src/team-frame.ts`、`crates/screenpipe-core/assets/skills/screenpipe-team/SKILL.md` | 移除 4 个 `team-*` 工具、token/base 发现和专用说明；保留本机上下文工具与安全的 frame 读取 |
| 测试 | `lib/__tests__/team-api-contract.test.ts`、`team-crypto.test.ts`、`team-pipes.test.ts`、`use-team-summary.test.tsx`、`team-section.test.tsx`、`team-invite-popover.test.tsx` | 失去产品对象的测试随功能删；共享名称校验、非法路径及普通 Pipe 测试继续保留 |

端点清单：`use-team.ts:18` 的默认 origin 为 `https://screenpipe.com`，通过 `screenpipeWebUrl` 可覆盖。包含 `/api/team`、`/members`、`/configs`、`/create`、`/join`、`/invite`、`/key-claim/:token`；邀请 UI 另有 `/api/team/billing/add-seat` 和 `/api/team/billing/seat-invite`。企业查询 CLI/MCP 默认走 `https://screenpi.pe/api/enterprise/v1`，可显式配置客户 gateway。它与本机 `:3030` API 认证不同。

### 2.3 企业策略的实际删除清单

| 面 | 文件 / 接线 | 推荐处理与风险 |
|---|---|---|
| 前端模式与策略 | `use-is-enterprise-build.ts`、`use-enterprise-policy.ts`、`use-managed-policy.tsx`、`app/providers.tsx` 的 Provider | 在消费者改为读取普通设置后删除。不能留下大量恒为 false 的兼容 hook |
| 托管模型合同 | `enterprise-ai-preset-policy.ts`、`enterprise-ai-preset-contract.json`、`components/enterprise-locked-setting.tsx` | 同步改模型列表/会议摘要/Workflow selector。JSON 被原生 `enterprise/runtime_policy.rs:75` 以 `include_str!` 编译依赖，需一起解开 |
| 其他前端消费者 | entitlement gate、onboarding、home、overlay、settings、account、privacy、general、remote-support-logs、AI presets、rewind selector、meeting notes、standalone chat、card-ask、plan banners、workflow selector | 逐处移除组织隐藏/锁定/认证分支；保留普通设置、权限、Chat/摘要/建议及其他内置 AI UI |
| 原生模式与授权 | `app_mode.rs`、`enterprise_recording_access.rs`、`startup_auth.rs:264`、`recording.rs:127/182/212/1135` | 删除组织准入和撤销录制链；保留 OS 权限、用户 capture intent、暂停、生命周期和真实数据故障保护 |
| 原生策略 owner | `enterprise_sync.rs:2231/2425`、`enterprise/{policy,managed_settings,runtime_policy}.rs` | 删除 watcher、策略写入、托管 tasks/skills 下发与恢复。只删 WebView 逻辑仍会写本地文件 |
| 窗口与控制 | `enterprise_policy.rs` shim、main、window、tray、shortcuts、headless、autostart、updates | 删除组织隐藏/锁定/强制自启和更新策略；保留用户选择的无界面运行、正常自启、托盘暂停及服务停止能力 |
| 企业同步/设备 | `enterprise/{sync,upload,backfill,screenshot_delivery,device_config,recording_coverage,recording_events,host_identity,install_metadata,recovery,...}.rs`，目录外 enterprise shims | 企业产品线退出后分批删除；公共 device ID、日志和本地恢复调用要先转出 |
| 构建 | `src-tauri/Cargo.toml:289/311`、`build.rs:477`、enterprise config/脚本、相关测试与发布 workflow 引用 | 删除企业构建组合和依赖后，保留 macOS 签名/TCC、Windows 普通安装与平台能力。不修改发布指针、规则或发版 |

待移除命令及生成绑定：`is_enterprise_build_cmd` / `isEnterpriseBuildCmd`；`get_enterprise_license_key` / `getEnterpriseLicenseKey`；`save_enterprise_license_key` / `saveEnterpriseLicenseKey`；`set_enterprise_recording_authorized` / `setEnterpriseRecordingAuthorized`；`apply_enterprise_ui_visibility` / `applyEnterpriseUiVisibility`；`set_enterprise_policy` / `setEnterprisePolicy`；`set_sync_streams` / `setSyncStreams`；`set_activity_sync_enabled` / `setActivitySyncEnabled`；`get_enterprise_host_identity` / `getEnterpriseHostIdentity`；`get_enterprise_install_metadata` / `getEnterpriseInstallMetadata`。团队查询一并退出后，再删 `get_enterprise_team_api_token` / `getEnterpriseTeamApiToken`、`save_enterprise_team_config` / `saveEnterpriseTeamConfig`。`sync_managed_team_skills` 的实际导出路径应在实施时随原生 tasks/skills owner 再核对，避免删除用户自主导入技能的共享实现。

命令注册由 `tauri_helper` 扫描构建；`build.rs:501` 把 `is_enterprise_build_cmd` 和 `get_cloud_token` 当成必备哨兵。删除命令时必须同步哨兵，保留对启动与命令数量的完整性检查，不能直接移除验证。Specta 用 `specta_bindings.rs:38` 导出 TS。

策略和心跳默认 `/api/enterprise/policy`、`/api/enterprise/heartbeat`；前端 origin 由 `screenpipeWebUrl` 解析，原生还支持 `SCREENPIPE_ENTERPRISE_POLICY_URL`、`SCREENPIPE_ENTERPRISE_HEARTBEAT_URL` 及 ingest 推导，见 `enterprise_sync.rs:1322`。设备配置、上传/直传、企业 gateway 是相关产品线，不能只封一个域名就宣称没有企业外呼。

### 2.4 数据与兼容风险

**设置健康检查先于字段删除。** `store_json_has_presets` 用非空 `aiPresets` 或 v2 企业策略识别健康文件，并用于 `snapshot_last_good`、恢复和拒绝覆盖正常磁盘文件。若删策略标记却保留合法空数组，会把有效设置误判为退化，恢复旧快照覆盖较新设置。必须一并处理 `store.rs:345/2891/2914`、前端 `normalizeSettingsArrays:921` 和 `assertValidAiPresetUpdate:945`。

内置 AI 保留；当前最小兼容方案继续要求至少一条普通 preset，默认值可为明确未配置、无托管回退的 preset。前端 `makeDefaultPresets` 与 Rust `SettingsStore::default()`、旧数据修复同时验证。`backfill_default_ai_preset` 从 Rust 默认值回填；只改前端会继续补回旧 Cloud 默认值。该方案与 Provider 阶段一衔接。

未配置 Provider 是合法产品状态，不表示设置损坏，也不影响录制/查询。暂不为本次精简重写整个健康判断；未来若需要允许零 preset，再以明确初始化证据区分有意空集合与损坏，覆盖加密、last-good/prev 和恢复。不会以将删除内部推理为理由移除 preset。

**恢复个人配置，不把组织密钥转成个人密钥。** `enterprise/runtime_policy.rs:188` 合并 `aiPresets` 与 `enterpriseSuppressedAiPresets`，`:228` 保存允许集、受抑制集和策略。删除前先制定只恢复用户个人项的迁移，保留 ID/默认选择、处理同 ID 冲突；托管 preset 的 `apiKey` 不得自动复制为个人连接或显示在日志里。原文备份保留加密和权限。

**停下历史托管任务。** native `runtime_policy.rs:28` 可在启动时重放已保存的 `enterpriseRuntimePolicy`，不必等待新的 HTTP 策略。团队 Pipe 则由文件 marker 管理。完整退出时，应停止被移除 owner 的已调度任务，列出可导出的历史文件并保留内容；不能只删标签后让旧自动化变成普通启用任务继续执行。

**目录名不能代表专用依赖。** `store.rs:2942` 给普通新安装生成 device ID 也调用 `enterprise/host_identity.rs:18`，该实现使用 telemetry-wire。需先转成普通本地安装标识或保留必要 helper，再解除依赖；不得为已有安装重生成标识。

数据库历史 migration 不删除、不改写。删业务入口时默认保留旧表、会话、产物和文件；后续真要回收磁盘，另做有备份与导出入口的数据清理变更。本轮不访问、迁移或删除 `~/.screenpipe` / `~/.cue` 中的用户数据。

### 2.5 三种方案的取舍

| 方案 | 源码和维护量 | 本地路径 | 结论 |
|---|---|---|---|
| 在本 fork 完整删除企业托管产品线 | 调用、测试、依赖、构建分支可真实减少；上游合并时须主动处理相关变更 | 可去掉 runtime managed 判定和云策略 owner | **已确认方向（2026-11-18）**；实施另立规格、分批进行，保留历史数据兼容。团队分享/邀请不在此范围，仍另评 |
| 增加/强化构建开关隔离 | 可降低部分产物依赖，仍维护两套模式、前端/原生开关和测试矩阵 | 需要同时管编译特性与运行时组织配置；当前默认 enterprise-support 还要重设 | 只有继续维护企业版产品线时才合算 |
| 保留实现，只保证本地模式不触发 | 改动少，减量很小 | 现有 local-edition 已接近这种状态，仍存在 IPC、后台轮询和默认 provider 等残留 | 可作过渡，不满足这次减少代码的主要目标 |

企业托管移除后，本 fork 不再支持组织受管安装、管理员策略下发、设备配置和组织侧上传。Team API 查询、团队分享/托管共享是否随团队协作单独退出仍另评。它不要求修改上游远端服务或冒充企业授权。

## 3. 全项目候选与保留范围

### 3.1 A 档：退出企业托管、产品账号和运营方托管产品

下表包括 §2 的两项及其他高价值候选。第三方服务按职责拆分；本地运行仍可允许用户显式配置 BYOK、云 STT 或模型下载。存在网络请求不足以判定该删整个 Module。下列桌面短路径均相对于 `apps/screenpipe-app-tauri/`，core/engine 短路径分别相对于对应 crate 的 `src/`。

| 功能 | 当前基线事实与证据 | 推荐切断范围、共享依赖与验收 |
|---|---|---|
| A01 团队分享、邀请和组织查询 | preset 分享只有桌面写入，Pipe 有真实接收；CLI/MCP 另有企业团队查询，详见 §2.2 | **团队分享/邀请不在企业移除范围**，保留为可选能力并按需评估；企业团队查询随 A02 一并处理。保留普通 Pipe 和名称校验；不向服务端发删除请求 |
| A02 企业策略、受管部署和上传 | 默认 enterprise-support；native policy watcher、托管配置/tasks/skills、窗口/录制准入交叉，详见 §2.3 | 完整退出产品线；设置兼容、任务停用和公共安装标识先处理。验收不靠假造企业授权 |
| A03 产品账号、trial/entitlement、升级、referral | 本地个人版已旁路启动刷新/试用并隐藏入口，普通路径和显式登录仍在；`startup_auth.rs:262`、`app-entitlement-gate.tsx:137/282`、settings `page.tsx:148`、`settings/referral-card.tsx:54/142` | 删除产品账号、购买、推荐和商业资格状态机。保留 SettingsStore、正常录制启停和本地 API key；验收无账号启动、超过 24h 历史、零商业 allowance 不影响保留功能 |
| A04 默认托管 AI、额度与 Cloud proxy | 新装仍 seed `screenpipe-cloud`，`store.rs:2071/2158`；core `agents/pi.rs:1438/1484` 提供云 provider；`use-usage-status.tsx:246` 已在个人路径停止 usage 查询 | 保留 Chat/摘要/建议与执行器，删除托管默认、隐式 Cloud 回退及产品额度；将依赖代理的功能接入用户 Provider 后再清代理。前端/Rust 默认一致，现有 custom/Ollama/BYOK 继续；旧 token/旧 Cloud preset/空 URL 不自动请求托管服务。阶段一覆盖有限，见 §3.4 |
| A05 账户 data sync | `data_sync.rs:160/236/860`；默认关闭，但 `main.rs:2572` 仍注册后台；旧开启配置及账号/token/设备同意/服务端条件可触发 `/api/user/data-sync/ingest`，核验范围未见 local-edition 总开关 | 删除 uploader、状态/consent/账号设置接线及注册；保留本地历史分页和查询。带旧开启配置启动也不能上传；仅隐藏账户页不足以通过 |
| A06 连接凭据、Pipe、memory 跨设备同步 | engine `sync_api.rs:545/563/1417` 按需建运行时；core `sync/client.rs:20/248/299` 默认 `screenpi.pe/api/sync`，需要产品 token/SecretStore；独立于旧 Storage sync | 删除 push/pull handler、后台 runtime、旧开关、相关 CLI/MCP/UI；保留本地实体、SecretStore 和通用加密。解除全部消费者后再删 sync crate；旧配置不能触发 pull 覆盖或 push |
| A07 旧 Storage archive/sync 收尾 | engine `archive.rs:188/199/212/385`、`sync_api.rs:69/105` 的旧启用入口已返回 410；桌面 `sync.rs:420/426/468` 清理旧 enable 状态 | 删除失效配置 UI/启动残留和无消费者兼容层。已有远端备份的下载/恢复单独保留到导出路径明确；不将当前已退役上传当成仍活跃功能，也不删本地 retention/backup |
| A08 Composio 托管 MCP adapter | `lib/composio.ts:8/93/127/136` 通过产品 token 请求 `/api/composio/status/authorize/mcp`；`connections-section.tsx:3873` 状态 effect 看 token，未见 local-edition guard | 评估移除运营方专属 adapter、状态 effect 和授权入口；旧托管 MCP entry 需停用/迁移，避免继续调用。保留内置 Agent 的通用 MCP registry/第三方 MCP，以及外部 Agent 使用本机 MCP 的路径；用户自有第三方集成按 B06 判断 |
| A09 遥测、归因、公告及远端 flag | 个人版已跳过 PostHog，见 `providers.tsx:120/133`、`local_edition.rs:20`；普通路径仍有产品分析与 flag。`components/desktop-remote-control.tsx:125/129` 会持久化策略并按需重启采集；`store.rs:2453` 在 WebView 前仍应用已存 remoteControlPolicy | 删除运营方遥测和产品实验/远程控制接线；保留能力迁到明确本地设置与默认值，处理旧持久 forceDisabled/preference。只读本地诊断继续。验收停 SDK/公告/flag 刷新且旧策略不再钳制本地设置；不把停遥测当成所有功能已开放 |
| A10 支持反馈与远端日志上传 | `feedback_upload.rs:559/647/794` 手动 `/api/logs`→signed PUT→confirm；`feedback_redact.rs:246/265/283` 会尝试 Tinfoil。后台 `remote_support_logs.rs:332` 在 local edition 已停止 | 推荐删除运营方上传，保留本地诊断导出、regex 脱敏和文件校验。若继续提供显式云脱敏，需保留 attestation。普通 AI 反馈写本地 `/feedback`（`lib/ai-feedback.ts:59/105`），随对应生成产品决定，不能因同名整体删 |
| A11 上游更新 feed | 普通源码构建被 source-build 条件挡住，local edition 本身未总禁用；`updates.rs:39/252/1318/1553`、`main.rs:2322` 仍有官方构建更新路径；`auto_update=false` 不保证完全停止检查/下载 | 本 fork 推荐关闭上游 feed 与后台注册，选定自行发行方案后再接自有签名源。保留正常退出/重启及签名校验；不操作发布指针或削弱发布规则。验收不向上游检查或安装不匹配版本 |
| A12 远端服务与专属部署资产 | gateway 独立 Worker（`packages/ai-gateway/wrangler.toml:15/110`）；桌面 `package.json:113` 依赖 workflows-ui，`src-tauri/Cargo.toml:147` 开启 core cloud-sync | BYOK 接入完成且客户端/共享引用解除后，评估删除运营方 gateway/tail、企业 gateway 及专用部署/测试流水线。`packages/workflows-ui` 服务保留功能，继续保留；Workflow Web host 另评其独立用途，不能因同属 packages/apps 就整删。保留 FFmpeg/OCR/Bun 等本地运行资产和必要 CI |

**OAuth broker 另行决定。** `crates/screenpipe-connect/src/oauth.rs:1069/1236/2478` 的 exchange/refresh 默认经 `https://screenpi.pe/api/oauth/exchange`，依赖运营方 OAuth app secret，核验请求未以 Screenpipe 产品 Bearer 授权。若第三方连接也退出，可随连接子域删除；若要保留，使用已有手动凭据/直连路径，确有需要时再支持自有 OAuth app。无需为了删商业产品现造通用 broker。

**Cloud Agent 属于保留能力的评估范围。** core `agents/cloud.rs:7/29/639/675/822` 分别调用用户已认证 CLI 或 Cursor 自有 key；默认不把本地上下文 capsule 传出，但 prompt 仍进入外部执行器。它具备无 Screenpipe 产品账号路径。保留其用户选择与已有执行合同；后续优化按具体需求、成本和调用复用判断，不能因名称包含 cloud 或 Infra 定位直接删除。

### 3.2 B 档：保留内置 AI，开放模型接入

用户已明确保留 Chat、摘要和建议，并同时发展对外接口。下表撤回旧稿对整个 Agent 域的退出建议，转为 Provider 覆盖、运行控制和实现精简。Workflow、Brain/Live Views、学习与外部适配等现有功能先保留；它们的单项价值、默认启用和维护范围仍可另评，不因本次纠正而冻结所有实验实现。

| 功能 | 已核调用链与当前状态 | 保留与改造方向 |
|---|---|---|
| B01 日摘要、首启摘要、标题、Activity 叙述和会议摘要 | `daily-summary-pi.ts:209/224` 从 preset 构造 config；`activity_history.rs:570/627` 解析选定/默认 preset，供首启/其他后台生成复用。`first_run_summary.rs:530` 的 task 被 onboarding arm；新设置 activities 默认关闭。meeting-summary 按 meeting_ended 触发，router `server.rs:645` 另启 finalizer | 保留生成入口、状态、重试和结果保存，将所有入口纳入 Provider 验收。会议摘要经 Pipe 路径单独验证；无 Provider 时显示配置状态，录制和 onboarding 的基本设置不被模型任务阻塞。保留转写、人工 note 和来源引用，精简重复配置解析 |
| B02 Workflow 学习、交接、SOP/skill 草拟 | `lib/workflows/scheduled-discovery.ts:9/22/59/196` 安装四角色 disabled 模板，显式 opt-in 才启学习；旧五阶段兼容仍在。`workflows_runtime.rs:671/695` 经 model choice 选 provider；`lib/workflows/model-provider.ts:30` intelligent 强制 Cloud，而 preset 模式可用 custom | 保留已有 Workflow 能力；将 intelligent/缺省模型的托管绑定改为用户选择，前端/原生/定时任务一致。保护 opt-in 和生成文件的用户修改。旧五阶段兼容仅在迁移验证后清理；不因移除云绑定而删除整个学习链 |
| B03 Brain / Live Views / 画布 | `brain-section.tsx:66` 聚合 memories、outputs 和 Pipe 文件；`generate-live-view-with-pi.ts:499` 用 Pi 生成 proposal；`brain_views.rs:608/872/937` 安装模板，engine `routes/live_views.rs:58/107` 主要是 CRUD | 保留产品及其 Provider 引用，分别验证 proposal、刷新/调度和历史读取；outputs 搜索/backfill 保留。后续按用途精简重复模板、重复产物注册和无人使用的实验，不以业务展示为整删理由 |
| B04 Pipe 调度、执行、触发器和历史 | CLI `screenpipe-engine.rs:1596/1719/1729`、桌面 `server_core.rs:796/956` 均建 manager/调度。core `pipes/mod.rs:2010/2130/4873` 已读取 preset 并传 model/provider/url/key；`:2014` 在缺 store 时补 Cloud，`:4924` 的缺省/回退还需覆盖 | 保留本地 Pipe、scheduler、HTTP/WS、CLI/MCP 和历史。统一 preset/连接解析规则、旧 Cloud 迁移及显式 fallback 选择；按后台启用状态评估安装/预热成本。远端 Pipe Store 代理与本地调度分开评估，取消商店不能破坏本地安装/运行 |
| B05 Chat / Pi / ACP / Cloud Agent 和推理代理 | 桌面 `pi.rs:2894` 选 backend，Chat 为懒启动；core PiExecutor 供 Pipe。`chat_control.rs:41` 读取会话/默认 preset；`local_chat.rs:73` 依赖 preset resolver。ACP/Cloud Agent 调用户自己的外部 harness | 保留运行与会话能力，Provider 阶段一继续聚焦桌面交互路径，之后补 core PiExecutor/生成代理覆盖。复用模型解析、配置错误、取消/超时和凭据安全规则；Pi 与 ACP 保持不同执行方式，不强行合并。保留用户会话、配置和 provider automation 的外部任务所有权 |
| B06 第三方连接与日历等可选输入 | 已核 OAuth broker、Composio、WhatsApp 对 Bun finder 的共享调用；本地日历、ICS 和全部连接器未逐项核验 | 保留用户需要的输入与已有显式动作能力，运营方 adapter 与通用第三方接入分开处理。用户凭据和授权控制继续；不再默认退出连接设置或整删 connect crate。具体输入/动作、替代认证和成本另评 |
| B07 自改进、Agent profile、skill learning 和外部文件同步 | `agent_profile.rs:5`、默认 disabled 的 skill-learning 模板；`server_core.rs:777` 在 SecretStore 成功后启外部 memory scheduler。后者是静态 guidance/导出，无 LLM | 撤回整域退出建议，保留现有学习与显式同步合同；检查启用/停用、文件 owner、幂等和用户文件保护。模型学习复用用户 preset，静态导出不额外调用模型。不把外部配置写入作为采集准入，也不自动改删用户自有 skills |
| B08 桌面 AI 界面及查看器 | Chat、Workflow、Brain、Timeline/Search、会议等页面与窗口承担现有产品功能；托盘/设置承担录制控制 | 保留与现有功能对应的 UI；清理团队/商业入口和重复页面逻辑。最小控制面是必须覆盖的底线，纯 headless/仅查看器不再作为既定终点；按实际用途改进导航，避免同时维护冗余入口 |
| B09 自动建议及增强建议 | `main.rs:2503/2537` 恢复旧 enhanced 设置/token并启 scheduler；`suggestions.rs:166/183` 定时/会议刷新，search-only 跳过。`:1422/1448` 无 token 用模板，有 enabled+token 直接请求 hosted gateway，没有 preset 参数 | 保留建议产品和确定性模板，将增强建议接入用户的默认或明确选定 preset/连接；复用既有协议支持和启用控制，不另存一份 endpoint/key。保留结果解析、超时/取消与失败时模板兜底，绝不将失败回退到运营方 Cloud |

**Pipes 已有 BYOK 能力，仍有缺省残留。** `core/agents/pi.rs:1438` 只在 provider 缺省或显式选 Screenpipe 时注册 Cloud，显式 custom/Ollama/OpenAI 等走 `:1484` 的用户 provider 分支；不能把整个 Pipe 路径写成只能走 Cloud。后续要证明缺 store、旧 provider、失效 preset、重试/fallback 和定时/手动两种执行都遵循用户配置。stage 1 暂不修改它是分阶段范围，不是最终开放完成。

**CLI service 的常驻成本另行优化。** recorder/server 当前都启 PipeManager 和 Pi 安装任务，这在保留自动化的方向下属于需要衡量的实现选择。建议区分仅采集查询、启用自动化和交互会话的实际需求，复用既有启停/按需安装机制评估冷启动和任务成本；不因此删除 scheduler，也不先引入新的进程/插件框架。Workflow classifier 仍是 opt-in 云调用，应独立纳入 Provider/服务清单。

**共享实现是精简候选。** Chat、后台摘要、Workflow、Pipe 各有 provider config/resolver；优先收敛相同配置校验、preset/连接查找和错误语义，保留不同任务的 prompt/工具权限/运行限制。`core/agents` 的只读 Chat reader、Bun finder、进程清理和 starter skills 都有真实消费者，不能因体量大而整删。

### 3.3 C 档：保留的本地合同

本地采集与查询在无产品 token、无 LLM 密钥或 Agent runtime 尚未就绪/失败时仍必须可用；这要求运行职责解耦，不要求删除内置 Agent。STT/PII 等本地处理与对话执行分别管理；后台失败或积压继续持久录制，按既有安全方式延迟处理。内置 AI 与外部 Agent 共用来源/时间范围/隐私与数据合同，生成结果保留引用，区分原始事实与模型推断。下列为保留目标，不代表本轮完成动态验收。

| 保留能力 | 当前证据与 Interface | 不可随生成产品删除的内容 |
|---|---|---|
| C01 授权采集和最小控制 | capture/audio、`recording.rs`、CLI record/service、桌面设备/隐私/健康控制 | OS 权限、用户暂停与源过滤、音视频回调、durable writer、正常排空/退出；后台失败不能变成采集门禁 |
| C02 存储、恢复、历史和隐私释放 | screenpipe-db、sqlite-coordinator、SQLite/hybrid resolver、FTS、retention、protected reads | 单写者协调、原始记录、历史 migration、损坏恢复、备份/导出、撤销/删除和真正磁盘完整性保护；不为删生成表改写历史 migration |
| C03 本地 HTTP / CLI / MCP 取数 | HTTP search/frame/element、CLI `cli/search.rs:29/34/96`、MCP search-content/activity-summary/frame-context | 鉴权、路径/来源校验、有界分页与范围。CLI search 直接打开存储，尚无 parsed 类型；不能声称三端能力或并发 DB owner 完全等价 |
| C04 semantic parser 与投影 | `screenpipe-semantic/src/lib.rs:5` 是确定性 accessibility parser；`event_driven_capture.rs:4109/4117` 在 durable frame 后送 worker；`semantic_worker.rs:99` 有界处理；`routes/search.rs:1285` parsed 查询 | 保留 parser、normalized tables、frame 关联、索引和 cleanup；不依赖 LLM/embedding/PipeManager。后台只保留最新投影工作不等于丢原始采集。底层 config 默认 false、CLI/桌面新配置 true；桌面 `store.rs:2425` 还强制开启并由旧远程策略决定关闭，不能宣称当前所有路径均尊重本地关闭。A09 清理时统一为明确本地设置并覆盖原生首启 |
| C05 Activity Ledger 与 activity-summary | `activity_ledger.rs:21/26` deterministic-v1，GET 按需 reconcile；`routes/activity_summary.rs:322/344/877` 聚合 frame/audio/files 等证据，无 Pi 调用 | 来源就绪/撤销、确定性派生表、单写者写入和重建，有界 evidence bundle。名称为 summary 不代表调用生成模型；从 B01 narrative 中单独保留 |
| C06 会议、转写、speakers 和 note | `screenpipe-audio/.../meeting_streaming/controller.rs:286/540` 持久化并镜像可搜索转写；`meeting_live_notes.rs:164` 转发事件 | 保留 lifecycle、去重、speaker、人工 note/title、B01 的摘要/finalizer，以及 `meeting_summary/notes.rs:89` 的安全 merge。内部摘要与外部 Agent 写结果都不能覆盖用户 note；统一 Provider 时验证重试幂等 |
| C07 memories、会话和产物 | `routes/memories.rs:174/214` 直接 DB CRUD；`db/memories.rs:12/332` 维护 FTS。`routes/artifacts.rs:23/124` 对 outputs/文件取数，`:984` 可选扫描 Pipe 产物 | 保留 memories/tag 校验与搜索、outputs/chats/catalog、产物登记/查询及既有文件。B 档功能和外部接口继续使用；删除商业/同步实现不删除内容，也不让生成结果冒充原始证据 |
| C08 凭据、本机认证和诊断 | SecretStore/Vault、本地 API key、文件权限、PII、正常日志和健康状态 | 产品 token 与本机 Bearer 分开；删托管 OAuth/账号不关闭凭据加密。支持云上传退出后保留本地诊断与脱敏；不把免产品账号扩成匿名 LAN 访问 |
| C09 内部/外部 Agent 的公共 skills 与安装 | `cli/agent.rs:27/1357`、`starter_skills.rs:145/214/223`，MCP bundled-skills 只提供公共说明 | 保留 installer 幂等和用户文件保护，以及数据/Chat/Pipe/Workflow 等仍可用工具的说明。团队/托管入口退出时只清专属说明；公共 skills、用户自有 skills 和对外接口继续保留 |

原始录制链、存储/恢复和查询仍是高风险共享面。精简优先删除产品依赖和重复实现；内置功能与对外接口复用同一套可信数据，避免为减小目录重写这些已有能力。

### 3.4 Provider 工作衔接与覆盖限制

本轮完成跨全仓功能面规划、团队/企业和主要生成运行链的静态核验。§2 以主线程逐调用检查为主；§3 汇总主线程和两条独立扫描，关键启动接线、共享安装器、建议外呼及默认/后台 Pi 调用由主线程复核。方向修订后又读取四份 Provider 计划及 Chat/后台摘要/Pipe/Workflow/建议的配置路径。源码证据说明职责和改造点，不表示新 Provider 已接通或真实生成效果已通过。

**Provider 阶段一继续按其既定范围实施，不在此重复执行或扩范围。** 实施稿全局约束明确只处理桌面交互式 `src-tauri/src/pi.rs` 和默认 preset，暂不修改 core PiExecutor、独立建议与 Workflow 路径。旧总计划的阶段三已有 preset/route 解析方向；下表补齐整产品开放应纳入的接入清单，交由对应工作流逐阶段安排。一次改完所有功能不是阶段一的验收要求。

| 路径 | 当前基础与缺口 | 开放完成的证据 |
|---|---|---|
| Chat、每日摘要、标题、Activity/首启摘要 | 多数已显式传 provider config；桌面 Pi 注册/默认值由阶段一处理。Chat/Activity 的 provider 序列化错误仍回退到 Cloud 字符串；不同入口有选定/默认/首条的解析顺序 | 指定用户 preset 的 endpoint/model/凭据确实用于请求；显式失效选择给配置错误；只有约定的默认选择能继承默认 preset，不静默换到其他服务 |
| Pipe 与会议摘要 | 读取 settings.aiPresets，已有 custom 等 BYOK 分支。core 缺 store 会补 Cloud；缺 provider、模板自带 provider、fallback 列表、缓存 models.json 和手动/定时两条执行都要核对 | 无 Screenpipe 产品 token 时运行用户明确开启的 Pipe/会议摘要；只使用约定连接或显式 fallback，Cloud 旧项不意外复活。单独覆盖 core PiExecutor，不能用桌面交互通过代替 |
| 增强建议 | `EnhancedAIConfig` 目前保存 enabled/token，直接请求 hosted `/chat/completions`，不读用户 preset | 复用用户默认或选定的配置、协议及安全凭据路径；无配置/鉴权失败时有可理解状态和模板兜底，无产品 token/独立网关依赖 |
| Workflow、SOP/skill 及 Live View 生成 | Workflow preset 模式可 BYOK，intelligent 和缺配置默认走 Screenpipe；B02/B03 多种 UI/原生/定时入口 | 三端选择一致，用户连接/能力限制生效；不硬编码 cloud/auto；保留结果格式、工具权限、来源引用、任务取消和用户文件保护 |
| 邻接服务能力 | `workflow_video_cli.rs`、STT、TTS、网页搜索、classifier 等不等同于通用文本 LLM；有的仍依赖产品 token/专用服务 | 单列协议、凭据和保留实现，复用已有本地/BYOK 路径；缺失时只影响相应功能。更换聊天 endpoint 不代表这些服务自动可用 |

没有逐行审计全仓或重算工具数。以下继续作专项评估，暂不整域删除：

| 后续项 | 当前处理 | 后续需核验 |
|---|---|---|
| 第三方 connectors、日历、浏览器控制和外部 Agent 自动接入 | 保留能力，A 档运营方 adapter 分开评估 | 本地输入、凭据刷新、第三方写动作、配对/控制和外部配置写入的真实消费者与启用控制 |
| HD/星标、输入事件、声纹/diarization、STT/OCR/PII provider | 保留已有可配置能力和隐私默认，不要求全部开启 | 用户需要、平台资源成本、媒体/索引兼容；不按模型或 AI 命名删除 |
| SDK、浏览器扩展、`:11435`、OpenAPI/raw_sql | 保留取数、控制和采集集成，撤销已退出团队/商业专属接线 | schema/权限/分页与传输能力差异；避免重复维护数据逻辑 |
| 安装器、模型/Agent 资产、CI/发布流程 | 保留内置 Agent 和采集所需资源，仅删已证明专属退出产品线的资产 | macOS 签名/TCC、Windows/Linux 构建、离线资源、锁文件及发布保护没有被破坏 |

## 4. 批次、验收与回滚

### 4.1 并行工作与交付切片

采用两条并行工作：A 档移除不需要的产品依赖；B/C 档开放内置 AI 并稳定对外接口。Provider 阶段一已在其他线程进行，不等待企业托管全删完成，也不被本评估扩大。涉及同一 preset/store/pi 文件时先协调差异；其他退出候选在范围确认后各自实施。旧批次 4a/4b/5 的生成、Pipe 与 runtime 整体退出方案作废。

| 切片 | 独立交付 | 主要改动面 | 通过条件 |
|---|---|---|---|
| 0：共用基线 | 固定录制/取数和已有内置 AI 的当前状态 | local-edition、startup、recording/history、设置恢复；隔离 fixture 和 mock Provider，不碰真实数据 | 无产品账号录制/历史/重启与权限控制正确；记录哪些生成路径已有 BYOK、哪些仍需 token；不把 mock 结果写成真实质量验证 |
| P1：Provider 阶段一 | 桌面交互 Pi 不默认注册托管模型，双端 seed 未配置 preset | 沿用 `provider-stage1-implementation.md`；本线程只提供冲突/覆盖信息 | 该计划相关测试、连接错误和 UI 通过；不声称 core Pipe/建议/Workflow 独立服务已完成开放 |
| D1：preset 团队分享 | 模型设置不再挂载团队配置链或上传 preset | share 属性/按钮/handler/`useTeam`；共享 hook 按剩余消费者保留 | 普通 preset 编辑/复制/默认/校验及 Chat 使用继续，无团队端点请求；不改绑定或 schema |
| D2a：完整团队功能 | 团队分享/邀请/查询退出，个人 AI/本地 Pipe 继续 | §2.2 的团队 UI/hooks、Pipe 共享收发、CLI team、MCP team-*、专属 skill | 无团队请求；普通 Pipe 名称校验/安装/运行、Chat 和公共 MCP 保留；历史共享副本安全停用/导出 |
| D2b：企业策略与部署 | 普通本地设置成为唯一产品配置 owner | 先迁移 preset/托管任务，再拆 §2.3 的策略/授权/watcher/上传和专属构建 | 不再拉策略或重放托管文件；个人 Provider、Pipe/skills、UI 控制、数据恢复和旧 v2 配置兼容；不删除个人任务 |
| D3：身份与商业门禁 | 本地保留功能不再维护产品资格 | A03/A04 的产品登录/试用/paywall/额度/referral/历史窗口，按功能接好 BYOK 后移除托管调用 | 无产品账号可使用已配置 Provider 的保留功能；空配置是可修复状态；不把商业 quota 用于采集或查询 |
| D4：托管客户端 | 同步、Composio、遥测/远程控制、支持上传和上游更新逐项退出 | A05–A11 各自切片，持久开关、entry、后台注册与共享凭据分开 | 带旧配置/token 也不向退出服务外呼；本地诊断、备份/恢复、SecretStore、用户 Provider 与通用 MCP 不变 |
| P2：内置 AI 全路径开放 | Chat、全部摘要/建议、Pipe/会议、Workflow/Live View 使用用户配置 | §3.2/§3.4 的 config/resolver、core 默认/模板/fallback、建议 gateway、Workflow intelligent；连接/schema 由现有 Provider 工作流分阶段推进 | 每个入口验证实际 endpoint/model/凭据、无隐式 Cloud、失败/取消/重试；保留结果格式、来源引用、人工 note 和历史 |
| I：对外接口与数据共用 | 外部 Agent 与内置能力使用一致的来源、隐私和结果合同 | HTTP/CLI/MCP、公共 skills、源引用、memory/artifacts/会议等读写 | 三端按各自能力与安全模型验证；CLI 独占 DB 限制明确；API 版本/分页/鉴权可用，不因删除团队/商业漏掉公共能力 |
| R：有证据的实现精简 | 删除不再使用的商业实现、重复逻辑和退役分支 | 收敛现有 provider 解析，清 A12 专属资产/CI、旧兼容与无引用依赖；保留 AI runtime/workflows-ui | 保留功能和相关 eval 继续通过；实际净删量/后台任务/启动成本有记录，不削弱发布安全规则 |

**D2b 的兼容顺序保留。** 先识别 v2 空 preset、个人 suppressed presets、托管任务和设置锁；保护个人连接、加密备份、默认选择及任务所有权，再拆消费者和 native owner，最后清命令/绑定/构建依赖。任何过渡提交都不能让旧 watcher 覆写新配置。

**P2 是产品目标的覆盖要求，不是本轮追加给 P1 的工作。** 先沿现有 Provider 阶段边界交付，再逐项补齐；P2 的每个入口可独立评审。用户连接、多模型和多 endpoint 的需求支持继续设计连接模型；优先复用既有协议适配器和安全存储，避免两个线程分别造 resolver 或凭据迁移。

**R 按依赖安排在对应切片之后。** 远端 gateway 必须等仍需它的内置功能完成替代；Workflow UI/Agent 资源继续供保留功能使用。按实际消费者区分交互 Pi、PipeExecutor、ACP，先共享规则，实测确有价值时再合并重复实现，不预设全部改成同一种 runtime。

### 4.2 逐批验证

前端命令在 `apps/screenpipe-app-tauri` 运行。先按锁文件准备依赖，不能把临时拉下的 `vitest@latest` 当成仓库测试环境：

```sh
bun install --frozen-lockfile
bun run test:vitest lib/hooks/__tests__/use-is-enterprise-build.test.tsx lib/hooks/__tests__/use-enterprise-policy.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts lib/enterprise-ai-preset-policy.test.ts
bun test lib/__tests__/team-crypto.test.ts lib/__tests__/team-pipes.test.ts
```

这组是团队与企业相关改造前的合同基线。团队分享若继续保留，其分享/加密测试继续保留；只移除已退出产品独占的测试；普通设置、Pipe 路径校验、迁移和本地启动的有效断言继续保留。D1 还需给真实 `AIPresets` 界面加请求 spy：挂载且有旧 token 时不调用团队端点，普通 preset 操作与 Chat 使用仍可持久化。现有 team API mock 只覆盖部分 envelope，不能证明真实分享链可用。保留的 Agent、Pipe、Workflow 测试/eval 不因移除商业依赖而删除。

设置/原生批次使用官方队列，首次改命令前读取 `screenpipe-tauri` skill 和 `docs/macos-dev-builds.md`：

```sh
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri store_json_has_presets
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri organization_empty_presets_survive_recovery_and_boot_migrations
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri startup_auth
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri recording::recording_access_tests
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri recording::history_access_tests
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri store::tests
```

以上名称是当前现有过滤入口；实施后按已迁移测试的位置调整，要求过滤后确有测试执行。对空 preset 的用例应覆盖迁移后完整 settings 相等、加密备份及二次启动不触发旧快照恢复。队列/sccache 不可用就记录阻塞，禁止裸 Cargo 或本地编译回退。

**命令与绑定协调。** 本轮开始时 `lib/utils/tauri.ts` 的他人修改现已入库，但它仍是多会话共享生成物。生成前重查工作区，存在未提交差异时先用独立分支/工作树保全或协调合并；不自动提交、暂存、覆盖他人修改。审阅确认 Rust 命令/类型和当前调用者一致后再运行 `bun run bindings:generate`、`bun run bindings:check`（二者使用官方队列）。不要手改生成物模拟删除，也不要把生成结果的其他差异混入本批。

普通 React 页面用 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web`，按 app README 的 mock/empty/backend-error 测设置、导航、失效深链和无账号路径。mock 不能验 native watcher、磁盘设置、托盘、窗口、权限和重启；改这些行为须按 `docs/TESTING.md` 检查保留的窗口/托盘/设备项。Windows-native 验证使用 `develop-screenpipe-windows` 支持的环境，macOS 结果不能代表 Windows/Linux。

跨 engine/数据/工具批次在仓库根复用这些入口，按实际变更再选测试，而非每批跑完整 workspace：

```sh
cargo test -p screenpipe-engine --test cli_search_storage
cargo test -p screenpipe-db --test hybrid_recovery
cargo test -p screenpipe-db --test quarantine_self_heal_test
cargo test -p screenpipe-semantic
cargo test -p screenpipe-db --test semantic_storage_test
cargo test -p screenpipe-engine --lib activity_ledger
cargo test -p screenpipe-engine --lib activity_summary
bun run --cwd packages/screenpipe-mcp test
```

以上名称是现有模块/测试文件的过滤入口，尚未在本轮编译列举；实施时以实际选中用例为准，任何命令零用例均不算通过。只删除退出产品的独占测试；保留内置 AI 和数据合同的回归，改造后补对应覆盖，不能把缺测试或空跑当成成功。

Provider/生成/Pipe 改造复用现有 `bun run test:daily-summary-prompt-evals`、`bun run test:automation-pipe-evals`、`cargo test -p screenpipe-core pipes::tests`，以及 `bun run test:tauri pi`、`bun run test:tauri activity_history`、`bun run test:tauri workflows_runtime`；桌面命令仍从 app 目录走上述本地环境与官方队列。增加 mock Provider/fake server 断言实际 endpoint/model/认证、请求取消和失败；配置选择可检验，生成质量另用固定录制 fixture 和来源核对。未获授权不调用付费/真实供应商，不把模型发现或 mock 成功当成真实回答质量。

每个保留入口按以下情形验证：正常配置、未配置、失效 preset、鉴权失败、模型不支持工具/图像、超时/取消、重试及重启。用户明确配置 fallback 才能使用另一个连接；默认/继承关系需写清，不隐式跨 Provider 或回到产品网关。建议保留模板兜底；摘要/Workflow 失败显示状态并保留原始数据/旧结果。会议 note merge、memory/FTS、skills 保护、产物格式和工具权限继续回归。

采集验收在隔离目录覆盖无产品/LLM 凭据或 Agent 安装/启动失败时的 durable 落盘、暂停/恢复、源过滤、超过 24h 历史、重启和 SQLite/hybrid 读取；Provider/索引/脱敏故障不丢捕获。HTTP/MCP 使用在线服务，直接读库的 CLI search 在服务排空释放 DB owner 后读同一目录。启用内置 AI 后另测其按用户控制运行、停用后停止调度、错误不触发忙重试；不要求采集进程永远没有 Agent 子进程。真实用户数据不作破坏性测试；仅文档/UI 改动不扩大原生构建范围。

### 4.3 回滚与完成定义

每批单独提交/评审，用户未要求时不代为 commit。回滚以代码批次为单位，保留原始数据和一份权限受控的设置备份；设置迁移须幂等，说明旧版本是否还能读取。含配置格式变化时，只回退二进制不足以回退数据，必须同时验证旧版读新配置或提供受控恢复步骤。

一批完成至少记录实际删除文件/运行任务/依赖、保留的用户路径、执行命令和结果、遗留消费者及数据迁移说明。隐藏 UI、返回常量 false、增加更多 edition 分支不记为功能已删除。完成删除一个 Module 后，相关职责不应散落到多个新 helper；保留的 Module 仍通过小 Interface 提供查询或控制。

## 5. 当前建议与决策记录

### 5.1 已明确的方向与待确认删减

| 项目 | 当前方向 | 状态及后续 |
|---|---|---|
| 内置 AI | 保留 Chat、摘要、建议；用户接入自己的 LLM Provider，使用本机采集的上下文。其他现有 Agent/自动化能力先保留并逐项评估，撤回整域退出建议 | **用户于 2026-11-17 明确纠正。** 本文已改，不据此增加未经确认的新功能或默认开启所有后台任务 |
| 对外接口 | HTTP/CLI/MCP 与公共 skills 同时发展，内置功能和外部 Agent 共享可信数据/隐私规则 | **用户明确要求。** 继续稳定分页、来源、错误和权限；不同传输能力差异不被掩盖 |
| Provider 工作 | 当前阶段一继续按既定交互式范围；连接/模型/schema、core Pipe/建议/Workflow 等全路径开放逐阶段补齐 | **用户说明正在推进。** 本线程只核对计划、记录缺口，不覆盖 Provider 文件或重复实施；不能把 P1 当整产品验收 |
| 企业托管及商业托管 | 企业托管（受管设备、管理员策略、组织上传、企业部署适配）已确认为移除方向，实施另立规格；商业托管仍推荐 A 档按依赖退出，保留用户凭据和普通配置 | 团队分享/邀请不在企业移除范围，具体去留另评；其他线程的批准记录不扩展成本轮授权。退出 hosted provider 不等于退出生成产品 |
| 桌面与可选集成 | 保留内置 AI 对应界面、Timeline/Search 和录制控制；第三方输入/动作按用途、凭据和维护成本逐项评估 | 不预设纯 headless/最小查看器终点，也不承诺永久保留每个实验、商店或自动写入行为 |

先在已授权 Provider 工作流推进 P1，A 档和其他改造在相应范围确认后分切片实施。P2 补齐整产品 BYOK 与显式模型选择，I 稳定对外接口；R 在每个改造完成后清除无消费者的实现。精简的收益来自删除不需要的产品依赖、减少重复配置/执行逻辑和不必要后台工作，保留内置 AI 的价值。

本轮是方向修订和评估，不是逐行删码或 Provider 执行脚本。§3.4 的覆盖目标也不是对现有阶段一的范围追加；连接 schema、凭据存储与执行选择继续由对应计划评审。

### 5.2 已执行验证与修订检查

以下两组行为测试在方向修订前的评估中执行。此次修订只更新文档和静态核验，没有重跑行为测试，也没有把它们算成 Provider 改造的通过结果。

在仓库根执行：

```sh
bun test apps/screenpipe-app-tauri/lib/__tests__/team-crypto.test.ts apps/screenpipe-app-tauri/lib/__tests__/team-pipes.test.ts
```

结果 exit 0；Bun v1.4.4，**41 pass、0 fail、91 expect() calls，2 个文件**。这证明当前 helper 的相关数据合同，不证明真实分享、无账号采集或后续删除已通过。

另一实际命令：

```sh
bun run --cwd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/apps/screenpipe-app-tauri test:vitest lib/hooks/__tests__/use-is-enterprise-build.test.tsx lib/hooks/__tests__/use-enterprise-policy.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts lib/enterprise-ai-preset-policy.test.ts
```

结果 exit 1：脚本通过 `bun x` 拉起临时 `vitest@latest`，缺少 `vitest/config` 和 `@vitejs/plugin-react`，**配置未加载，测试断言未执行**。本轮没有安装完整前端依赖或把环境失败记为回归失败/通过。实施前按锁文件准备仓库依赖再运行相关测试。

本轮只修改本评估与 `docs/fork-audit/README.md` 的入口；未改运行时代码，未运行 native build/test、browser-mock、真实 App/服务/模型、音频或用户数据迁移。§1.1 的实机证据来自另一个已合入变更的验收记录，本轮已读报告和代码差异，未独立复测。

额外执行 `bun scripts/check-doc-freshness.ts --check`，exit 1。脚本只扫描 `docs/*.md` 顶层，不包含本文件；现有 `docs/STARRED_SESSIONS.md` 的 `5ccec2debee1a9d1e58739b328048a9a5d893be4` 与 `docs/pii-release-gate.md` 的 `c288183019` 在本地 Git 缺失，输出 no-base / 2 undeclared。未改这两份无关文档，也不把全仓检查写成通过。

方向修订前，文档格式及 11 项直接检查通过。此次修订重新检查 A/B/C 编号各 12/9/9 项、doc-covers 路径和固定基线、占位/代码围栏/标点/空白、保留内置 AI 的方向、旧删除批次撤销、Provider 阶段一范围、25 个完整路径引用与 README 入口，**13 项均通过**。`git diff --no-index --check -- /dev/null docs/fork-audit/LOCAL-INFRA-CUT-PLAN.md` 与 `git diff --check -- docs/fork-audit/README.md` 再次 exit 0。行为测试和全仓文档新鲜度未为此次文字修订重跑，前述失败/限制仍保留。

### 5.3 仍需在实施中消除的风险

最大的风险是设置恢复误判、退出企业后旧托管任务继续执行、共享实现被误删，以及只开放 Chat 却遗漏建议/Pipe/Workflow 等入口。改造需同时保护内置功能和对外合同，明确用户配置、本地数据范围和模型实际请求，防止隐式 Provider 回退。每批用隔离数据验证；保留真实目录及已有迁移。体量统计不代表净可删量，安装包、常驻任务、启动成本和跨平台结果在实际变更后测量。

## 6. 轻量社区版复评

> 2026-11-19；本节固定于 `Master-2@b8eb8d0bf18c5955153629f2a97c52ae3c78cceb`。上游比较用本地 `origin/main@c16ac155aab23368bd218529fcf95233da8321f6`，是评估基线的祖先，未联网刷新。§1–5 保留历史调查、讨论与实测记录；本节更新产品建议和批次顺序，不追认历史候选为删除授权。企业受管部署、管理员策略和组织侧上传已确认退出方向，实施仍需独立规格。

**结论：保留现有桌面采集和时间线，以一个用户可见的 Agent 承载 Chat、日报和周报，同时把可查证的本地上下文交给外部 Agent。** 最小主路径是「看见录制在工作 → 找到某段活动 → 打开原始来源 → 提问或生成报告」。没有产品账号、没有配置模型或模型故障时，前三步照常工作。商业产品代码和默认后台工作有明显的精简空间；重写录制、存储、桌面框架或 Agent runtime 的收益不足以抵消回归面。

### 6.1 核心能力与桌面形态

| 取舍 | 保留的价值与实现边界 |
|---|---|
| **必留：持续采集和持久存储** | 支持平台的无障碍树优先、OCR 兜底，音频/转写、会议与说话人证据继续入库。保留 OS 授权、录制状态、暂停/恢复、设备和应用/窗口过滤、真正低盘保护、保留与删除、备份与恢复。捕获经既有 SQLite 单写者持久化；索引、归档、脱敏或模型处理失败/积压时继续写入，按规则延后处理或阻止不安全释放。保留 FTS、语义投影、SQLite/Parquet Hybrid 的历史读取、迁移和恢复。 |
| **必留：时间线、搜索、来源回跳** | 现有时间线从带认证的 `/stream/frames` 取帧并可定位历史帧（[`use-timeline-store.tsx:442`](../../apps/screenpipe-app-tauri/lib/hooks/use-timeline-store.tsx)、[`timeline.tsx:624`](../../apps/screenpipe-app-tauri/components/rewind/timeline.tsx)）。保留时间、应用与内容检索，选区可回看并交给 Chat；来源、星标和人工会议笔记有独立价值。时间线的 Pipe 选区动作（`timeline.tsx:205,921`）是预填 prompt，不能用它推断帧流依赖 Pipe 调度。若退出某个 Pipe 入口，用既有「询问此选区」保留主路径，不默认发送原始上下文。 |
| **必留：本地上下文接口** | HTTP、CLI、MCP 和公开 skills 继续发展。共享来源标识、时间范围、PII 释放、保留策略和本地认证；各传输保留自己的能力、分页与错误。CLI `search --json` 直读活动存储（[`cli/search.rs`](../../crates/screenpipe-engine/src/cli/search.rs)），不能视为 HTTP 客户端；与运行中的 DB owner 不能争用，需在线时走已授权的 HTTP/MCP。文档、生成 OpenAPI 和实际路由/工具注册逐一核对，不预设三端同构。产品账号退出不改变 loopback/LAN 的独立认证选择。 |
| **合并：一个 Agent 入口和一套模型选择** | 复用桌面 raw Pi、现有流式事件与 Settings。给时间线保留 Chat 和报告入口；日报/周报是同一个 Agent 的任务，可使用各自的短会话与最小权限，无需长期常驻一个进程或复用 Chat 的全部工具。托盘、快捷键仍可召回同一能力，先减少重复状态和默认挂载，再用实测决定是否合并窗口。原先的建议价值可由按需行动项或确定性提示承接，独立建议入口和调度的去留另定。 |

**日报和周报可以共享同一条取数路径。** `/activity-summary` 与 Activity Ledger 整理确定性证据，与 Activity History 的模型叙述分开。[`activity_summary.rs:322,2475,2671`](../../crates/screenpipe-engine/src/routes/activity_summary.rs) 已提供有界区间取数，并有周级音频和文本覆盖测试；[`screenpipe-worklog`](../../crates/screenpipe-core/assets/skills/screenpipe-worklog/SKILL.md) 已定义 daily/weekly 的实践。定向查找未发现独立桌面周报入口。初版建议让现有 Agent 按用户的本地日历日期和时区取数，验证一周内较早与较晚的来源，报告给出可回跳的证据和覆盖缺口，区分已观察、推断与未完成事项；无需新增报告 daemon、调度器、存储系统或新 Provider 类型。

当前日报从时间线进入（[`timeline-controls.tsx:302`](../../apps/screenpipe-app-tauri/components/rewind/timeline/timeline-controls.tsx)），已复用 Pi，但仍优先查找 `pipes` preset（[`daily-summary-pi.ts:48,227`](../../apps/screenpipe-app-tauri/lib/daily-summary-pi.ts)）。其默认选择、配置快照、按次同意、取消和重试首先归 `001 T024`，周报复用已验收合同。报告 prompt 要求只读和证据（[`daily-summary-prompt.ts:14`](../../apps/screenpipe-app-tauri/lib/daily-summary-prompt.ts)），实际权限由原生工具 allowlist 与受保护的查询执行；[`pi.rs:2217`](../../apps/screenpipe-app-tauri/src-tauri/src/pi.rs) 的可选 allowlist 不能当作所有调用已有隔离的证明。报告读缓存或打开页面不得顺手发起新模型请求；写盘限于已有的结果保存合同，不给报告会话第三方写权限或不受限文件工具。

### 6.2 代码精简：先合并规则，再删除实现

Provider 接线沿 `Settings.aiConnections → AIPreset.connectionId → 已启用模型` 及 `migrateAiConnections()` 继续，不加第二套设置或密钥存储。[`resolve-connection.ts:97,186`](../../apps/screenpipe-app-tauri/lib/ai/resolve-connection.ts) 已有连接校验与 Pi 快照，[`pi.rs:2954`](../../apps/screenpipe-app-tauri/src-tauri/src/pi.rs) 已按绑定派生路由。001 负责补齐原生最终派发、会话复用、无损旧值和错误合同。已绑定后失效应明确报错，不能降级到 legacy 或托管默认；旧 Cloud 项可识别、可修复、不可执行。`store.rs:2150` 的未配置种子仍带历史 ID `screenpipe-cloud`，前端 `use-settings.tsx:660` 还维护不同的占位及账号重播种规则；应一致化，但 ID 不代表有模型请求。新安装、升级、恢复和两次重启都应验证不把旧账号或坏连接重新变成可执行默认。

三处改造能减少真实重复：① 模型连接选择、配置错误、请求取消沿现有解析与派发实现统一；② Chat 与报告复用证据查询和结果事件，留出会话与权限差异；③ 各端取数复用存储与隐私合同，消除旧商业门禁和重复投影，CLI/MCP 仍用各自的适配。桌面 Pi、core PiExecutor（Pipe/CLI）和外部 ACP Harness 有真实差异；core 的 `agents/pi.rs` 还供桌面复用 skills/extensions helper。先收敛重复规则和调用者，避免强制让三者套同一执行方式，或为清理大文件另造通用框架。

按 §1.3 的后缀与 Git blob 口径重数：桌面目录约 **63.3 万物理行**（2,000 个文件），engine 约 **15.5 万**，core 约 **7.0 万**，DB 约 **7.9 万**。本次圈定的企业原生目录、`enterprise_sync.rs` 与独立企业 gateway 合计约 **4.1 万行**，运营方 AI gateway 与 tail 约 **4.6 万行**。这些集合含测试、注释及选中后缀的生成物，仅说明维护面。共享启动/设置/Pi 文件还需接收上游改动。净删代码、依赖、包体与运行资源分开结算；不以行数预测 CPU、内存、功耗或合并冲突。

### 6.3 建议退出与暂不退出

| 建议 | 当前证据、删减条件与风险 |
|---|---|
| **已确认方向：企业托管** | [`src-tauri/Cargo.toml:289`](../../apps/screenpipe-app-tauri/src-tauri/Cargo.toml) 默认带 `enterprise-support`；[`enterprise_sync.rs:2234`](../../apps/screenpipe-app-tauri/src-tauri/src/enterprise_sync.rs) 在 managed 判断前尝试重放存盘策略。先做迁移及停止重放/下发，再拆策略、设备、组织上传、专用 CLI/MCP/gateway 与构建分支。注意 `store.rs:345,3009` 的 v2 空 preset 恢复例外、`enterprise/runtime_policy.rs:188` 的 suppressed 个人项、`store.rs:3060` 的普通新装标识共享调用。保全个人设置与任务；托管秘钥不复制到个人连接，托管任务不能脱去归属后继续运行。最后同步 Tauri 注册哨兵及 Specta 绑定，保留命令完整性检查。 |
| **优先退役候选：市场和产品附加链** | 上游 Pipe Store 代理（[`routes/pipe_store.rs:84`](../../crates/screenpipe-engine/src/routes/pipe_store.rs)）可独立于本地 Pipe 安装/运行/历史退出，适合作为小切片。付费资格、升级推荐、商业用量、远端 flag/公告、远端支持上传和上游更新源各自清理；旧远控策略会由 `store.rs:2574` 在启动应用，停用发送端不够。保留本地诊断、脱敏、签名与必要的安装/恢复手段。Workflow 托管视频等附加链可单独评估退出，保留已存 SOP、视频、截图和导出。 |
| **待解耦：产品账号、上传和托管模型** | `startup_auth.rs`、`recording.rs:127,418`、`app-entitlement-gate.tsx` 仍有商业准入/历史门禁；本地个人版的条件旁路不等于删掉代码。账户记录上传 (`main.rs:2572`) 与按需个人跨设备同步 (`sync_api.rs:545`) 分开，旧开启配置也须验。增强建议仍有 hosted 请求（`suggestions.rs:1420`），Workflow intelligent 仍映射 hosted（`lib/workflows/model-provider.ts:30`、`workflows_runtime.rs:673`）；Pipe、会议摘要和专用 STT/TTS 等也要查实际消费者。保留路径迁往用户 Provider、保留确定性替代或获准退役之后，才清共享产品 token、gateway 及专属 CI。保留本地 API key、SecretStore、用户凭据、自配连接及获准保留的账号集成。 |
| **暂不整域退出：Pipe、Workflow、ACP、建议及 Brain** | Pipe 还承载会议摘要 finalizer（[`server.rs:645`](../../crates/screenpipe-engine/src/server.rs)）、会议默认摘要和人工笔记合并（[`routes/meetings.rs:393`](../../crates/screenpipe-engine/src/routes/meetings.rs)）、已保存计划/产物及公开 HTTP/CLI/MCP 调用。Workflow 的既有手工用法与共享 `workflows-ui` 不等于自动学习或视频，自动发现模板默认 disabled。Brain/Live Views 的界面可单评，memories、outputs 和历史数据不能随入口移除。ACP 和用户自带外部 Harness 可待裁决；确认替代能力、列出旧数据恢复路径和对外弃用方案，再决定具体代码范围。 |
| **单独裁决：团队分享、个人同步及第三方连接** | 团队分享/邀请不随企业移除，个人同步不随组织上传自动退出，用户自配连接器不随运营方 adapter 退出。默认安装阶段不新增写外部文件或账号权限。WhatsApp 已有 session 的自动重连、第三方写动作、OAuth broker 与用户自持凭据分别定留退，按需连接、明确授权；不静默删除用户原有配置、凭据、导出或会话。 |

### 6.4 默认启动减负

只把数据库、采集、必要查询与健康/控制放进默认关键路径。静态接线显示，桌面 `server_core.rs:844,890,956,1060` 和 CLI `screenpipe-engine.rs:1658,1713,1719,1729` 还创建 PipeManager、装模板、启调度及后台准备 Pi；桌面 `main.rs:1694,2451,2452,2537` 还接 Pi/MCP 安装或预热、Activity/首启/建议任务。建立任务、周期扫描和实际模型请求是三种不同证据。用 [`server.rs:1373`](../../crates/screenpipe-engine/src/server.rs) 已有可选 PipeManager 接线评估按需启动；记得处理启用时的注册、旧用户已启用任务、关闭后的排空和未启用接口的清晰状态。Pi 会话已经按需启动，预热是否保留由首次 Chat 延迟和依赖缺失时的恢复成本决定。

先检查无需读屏、也不影响报告的常驻工作：[`skills.rs:28,181`](../../apps/screenpipe-app-tauri/src-tauri/src/skills.rs) 每分钟检测并配置外部 Agent，建议默认留显式安装，不触碰用户已有配置；[`external_memory_sync.rs:51,119,288`](../../crates/screenpipe-engine/src/external_memory_sync.rs) 会周期扫描、未启用目的地时跳过写入，建议有授权目的地时才启扫描；[`browser-pairing-dialog.tsx:34,75`](../../apps/screenpipe-app-tauri/components/browser-pairing-dialog.tsx) 对存活引擎发起本地待配对轮询，改按明确配对/使用流程激活时须保留拒绝、会话和 Cookie 保护。Owned Browser 启动时注册，但子 WebView 按有效尺寸创建，不能记作默认自动浏览。这些是待测的按需改造候选；无配置时减少工作，已显式启用的已有能力持续可用。

### 6.5 与 001、006 的交接和实施顺序

**001 继续交付桌面 raw Pi 合同。** Provider stages 2–5 由 `dee87bb40` 合入，隔离 launcher 切片 `822fbded2` 经 `85855f3a3` 合入。001 的工作区证据记录 T002 已解除，历史复验为 16 个 launcher 用例、39 个断言及有限类型检查通过，全量 E2E `tsc` 仍有既有诊断。T003 fixture v2 有自检但不在本基线提交树；T011 完整隔离、T024 产品交互及真实 Pi/重启/持续录制均不能用这些 helper 结果代替。桌面 raw Pi 的共享后台入口在 001 范围内；独立 core PipeExecutor、ACP、增强建议和独立专用服务仍另验。

**006 继续交付浏览器反馈。** `b8eb8d0bf` 合入的是 006 规划收敛。本基线不证明并行 worktree 已交付实现。006 可用自有合成设置与 `agent_event` 推进；只在 001 fixture 正式提交后绑定 T009，记录源提交、blob 和 case 映射，不复制 WIP。T024 交付前日报只预览 settings/cache；交付后用合成输入验同意、取消、重试，仍不代替 001 原生派发、重启、TCC 或实机录制。精简切片不改这两条规格、fixture 或生产编辑器/mock 的职责；触及 `store.rs`、`pi.rs`、Settings、报告或生成绑定时，先核双方实际 diff 和文件所有权。无需等 006 的全部工作才能做无交叉的小切片。

| 顺序 | 建议单独立项的改动 | 交付门槛 |
|---|---|---|
| 0. 固定当前基线 | 使用隔离数据建立无账号/无 Provider 的录制、时间线/搜索、对外接口、设置恢复和默认任务基线；沿用 001/006 交付边界。 | 记录真实代码/配置、预期用户路径和命令；已观察的、模拟的和未测的分列。 |
| 1. 独立小切片 | 优先评审运营方 Pipe Store 代理退役；单独评审外部 Agent 自动配置和无目的地 memory sync 的按需启动。 | 市场外呼与拥有的依赖实际消失，本地 Pipe/已保存计划正常；默认不写外部配置，明确启用后能力可用。 |
| 2. 企业退役 | 先保护旧设置与任务归属，再关闭托管重放、策略、上传和准入；最后清可证明无共享消费者的命令、依赖与专用构建。可与步骤 3 并行，但共享文件串行。 | 旧托管目录重启不下发、不上传、不复活任务；个人连接、数据和旧历史可用。旧版读新设置不成立时，留受控备份与恢复步骤；回滚不能静默恢复旧托管任务。 |
| 3. 主产品路径 | 在 001 合同稳定后，用一个 Agent 完成「选区 Chat → 日报 → 周报」；同一来源证据在时间线与外部查询均可验证。 | 无默认 Cloud、读缓存不发模型请求；范围、授权、来源、缺口、取消/重试和结果保存有测试。周报取数覆盖整周而非只看最近片段。 |
| 4. 清托管与可选功能 | 按实际消费者逐个解绑商业服务；再决定 Workflow 自动学习、Brain、ACP、Pipe 调度、增强建议等保留方式，删专属实现和无引用依赖。 | 将默认停用、源码和依赖删除、协议/旧数据兼容分别记录。保留接口和历史产物；真正清理历史数据另立项，经授权、导出及可回滚。 |

### 6.6 验收与风险

- **数据底线。** 同一隔离样本覆盖页面/进程重启、超过 24 小时的历史、迁移损坏恢复、应保留和应阻止释放的样本。以真实授权设备验证屏幕帧和音频在 Provider 故障、索引/脱敏积压及恢复过程中仍能持久写入；后台不得成为 capture 准入。暂停、过滤、低盘保护及受保护读回归。HTTP/MCP 在线查询，CLI 直读在隔离服务排空释放 DB owner 后验证，不操作用户生产 recorder。
- **可见路径与信任。** 用 006 或适用的窄测试核对设置、导航、Chat/报告可见错误及来源回跳；用 001/官方原生队列证明实际 endpoint/model、按次同意、取消、无隐式回退与重启。连接不合法在请求前失败，旧商业/企业配置无所承诺退出的外呼。录制在无模型时可用，与报告能否生成分开判定。
- **轻量化验收。** 同一机器、版本配置和数据集做前后对照：清洁启动和旧配置启动分别记录后台任务/子进程、默认出站尝试、达到可录制/查询的时间、首次 Chat 延迟及闲置 CPU/RSS；同时记录发布产物尺寸与实删源码、构建依赖和维护分支。报告真实执行数、环境、重复次数和分布，不以隐藏功能或静态行数计为运行收益。
- **交付边界。** 实施按 [SDD 流程](../sdd.md) 单独定范围、分 worktree，证据写入各自 `acceptance.md`；原生只走 `bun run test:tauri` 等正式队列入口，队列/sccache 不可用记 blocked；开 PR 前在本地跑全部相关 eval 并记录精确命令、用例数和结果。当前 [`LICENSE.md` §2、§4、§5](../../LICENSE.md) 为 Screenpipe Commercial License，不能把社区定位或移除商业代码视为获得重新许可、分发或托管权利；对外提供前单独确认。

本节只做静态源码、提交与既有验收记录核对，未运行产品测试、构建、模型、真实 App 或平台验收，未访问生产录制和凭据。运行收益、完整依赖图、外部客户端使用量、跨平台与数据迁移风险仍需在相应切片验证。未改 001/006、未提交或发布。

### 6.7 对外接口复核

桌面与 CLI engine 已复用 HTTP router（[`server_core.rs:1108`](../../apps/screenpipe-app-tauri/src-tauri/src/server_core.rs)、[`screenpipe-engine.rs:2072`](../../crates/screenpipe-engine/src/bin/screenpipe-engine.rs)）。不需要再建一个 context 服务。以下是定向源码复核发现的差异；先验证并修正会影响采集意图和隐私释放的行为，再对外承诺一致性。它们不追加到 001/006，也不阻塞没有共享改动的商业退役评估。

| 优先核对 | 源码结论与最小验收 |
|---|---|
| **离线 CLI 的隐私释放** | [`cli/search.rs:49`](../../crates/screenpipe-engine/src/cli/search.rs)、[`cli/export.rs:71`](../../crates/screenpipe-engine/src/cli/export.rs) 直接开库；HTTP 初始化受保护查询，并检查释放与撤销，未适配的媒体表面明确拒绝（[`server.rs:620`](../../crates/screenpipe-engine/src/server.rs)、[`privacy_release.rs:18`](../../crates/screenpipe-engine/src/routes/privacy_release.rs)）。不能承诺离线 CLI 已有同等保护；`export` 还有只认入口 `db.sqlite` 存在的前置判断。建议复用存储解析和受保护读取，覆盖仅有 Hybrid 活跃索引、待处理、已释放、撤销及 DB owner 冲突；未适配的媒体输出保持拒绝。用合成 fixture 验证，不绕过跨进程租约。 |
| **server 模式的采集意图** | [`cli/service.rs:26`](../../crates/screenpipe-engine/src/cli/service.rs) 的 server 参数只停音视频，`RecordingConfig` 仍启 UI 事件（[`recording_config.rs:479`](../../crates/screenpipe-engine/src/recording_config.rs)、[`screenpipe-engine.rs:2018`](../../crates/screenpipe-engine/src/bin/screenpipe-engine.rs)）。在有权限的环境仍可能走输入采集。显式 server 模式应不启动采集，不能把用户主动配置的输入专用录制一并关闭；单独验收 server 不启动采集 owner、recorder 保留其行为。 |
| **SDK 的源过滤** | 嵌入式录制 SDK 的 MP4 路径查看共享过滤状态，配对帧与树走另一循环（[`recorder.rs:628,947,1079`](../../packages/sdk/recorder-core/src/platform/recorder.rs)），未见复用相同窗口/URL 过滤配置。若保留该 SDK 对外合同，验证过滤及动态更新对 MP4、JPEG 和数据库均有效；不能以录制视频看起来已过滤推断所有派生数据已过滤。 |
| **MCP 的空结果与分页** | stdio 与 HTTP 的搜索参数、错误及格式分别处理（[`index.ts:1616`](../../packages/screenpipe-mcp/src/index.ts)、[`http-server.ts:241`](../../packages/screenpipe-mcp/src/http-server.ts)）。引擎会给出隐私完整性未知，空结果文案未保留这一语义。复用现有格式化逻辑收敛搜索处理，验收双传输的来源、分页、错误与完整性提示；保留各自的握手、认证和工具合同。 |
| **桌面退出后的历史模式与 OpenAPI** | [`search_only.rs:21`](../../crates/screenpipe-engine/src/search_only.rs) 的历史白名单包含 Ledger、不含隐私状态；Ledger GET 默认可重建并写派生表（[`routes/activity_ledger.rs:44,134`](../../crates/screenpipe-engine/src/routes/activity_ledger.rs)），仍经既有 writer。验证历史模式读取已存结果及已认证的隐私状态，不隐式刷新，也不全局更改普通模式默认值。运行时规范与签入快照分别校验；普通 Axum 路由不自动进生成规范，签入快照未跟上 `parsed` 与 `privacy`，按公共合同补覆盖，内部 diagnostics 不随之公开。 |

现有 HTTP 隐私释放 fixture、先关闭 DB owner 再读同样本的 [CLI 存储 fixture](../../crates/screenpipe-engine/tests/cli_search_storage.rs) 和 search-only 退出排空 fixture 可复用。这些是测试入口，未在本轮运行。启用保护时，`/stream/frames` 目前也是明确拒绝的媒体表面；若要承诺该配置下时间线可回看，需要验证受保护的媒体路径，不能通过关闭保护让它显示。
