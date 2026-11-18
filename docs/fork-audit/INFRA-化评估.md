<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 上游增量与 infra 化评估

<!-- doc-covers: crates/screenpipe-db, crates/screenpipe-engine, crates/screenpipe-config, crates/screenpipe-core, crates/screenpipe-capture, crates/screenpipe-screen, packages/screenpipe-mcp, packages/sdk, apps/screenpipe-app-tauri -->
<!-- doc-verified: c16ac155aab23368bd218529fcf95233da8321f6 -->

> 上游增量区间是共同祖先 `0ee7328f51532007bdb60056c57b7b12faaca85e`（2026-08-19，v2.6.63）至 `c16ac155aab23368bd218529fcf95233da8321f6`（2026-11-15，v2.7.151），共 1761 个提交。本文记录静态代码审计和后续复核结论；完整现状见 [功能清单](FEATURE-INVENTORY.md)，模块去留见 [决策矩阵](DECISION-MATRIX.md)。它不代表已完成产品迁移或功能解锁。

## 1. 当前决定与可行性

项目具备做本地上下文基础设施的条件：采集库、本地持久化、类型化查询、MCP、CLI 和后台服务入口已经存在。应复用这些能力，再稳定外部契约和移出内部 Agent，避免从零建设同类链路。

用户已确定新版全功能开放和长期 Infra 方向。为区分两项工作，建议按以下阶段推进；具体实施顺序仍属于评估建议：

1. **新版全功能开放。** 取消 Screenpipe 产品登录、订阅、试用、额度、商业/企业功能授权和 24 小时历史限制。保留的功能均可使用；本阶段不因长期去 Agent 目标而提前删除上游 Chat、pipes 等功能。
2. **后续精简成 Agent Infra。** 保留采集、存储、确定性整理和外部查询，由外部 Harness 执行总结分析。Pi、Chat、pipes、workflows 等在独立变更中逐项裁剪。企业专属的受管设备、管理员策略、组织侧上传和企业部署适配已确认列入移除方向；团队分享/邀请不在此范围；个人同步和用户配置的连接器仍按需保留。

“功能开放”不等于自动启用所有采集源、上传、自动化和远程动作。OS 采集权限、用户暂停/过滤、数据完整性、PII 释放和调用方安全分别建模。商业额度的取消也不包含后台处理预算、防资源耗尽限流或第三方服务限额。云服务端的 JWT、OAuth、用户配置的连接器/同步授权和模型费用仍是实际依赖；已有本地/BYOK/自托管路径可复用，未实现的替代服务另行评估。缺少远端服务时应明确报告对应功能不可用，不阻断本地链路。移除企业能力前必须确认既有策略文件不再拦截本地启动或录制，并厘清已上传数据的归属及导出/删除责任；不改变 OS 权限、用户暂停、隐私释放、API 认证或数据完整性保护。该长期方向不授权当前删代码，实施须另立规格。

尚需解决的主要问题：

- HTTP 实际路由、运行时 OpenAPI 和签入快照存在漂移；
- HTTP、CLI、MCP 的 schema、筛选、错误状态与访问范围尚不完全一致；
- 桌面运行入口仍耦合账号、录制资格、历史与云配置，需在开放版解除；
- 现有 CLI service 可独立于 Tauri，仍需验证 OS 权限、后台启动、重启恢复和本地配置覆盖；
- 内部生成、自动化与外部取数混在同一工程和接口中，需要按职责划边界。

## 2. 上游新增重点与影响

| 能力 | 关键提交 | 影响与建议 |
|---|---|---|
| SQLite + Parquet 混合存储 | `8cb494491`、`31f3b97c2`，及后续迁移、压缩、恢复修复 | 大规模历史存储底座；建议保留现有实现并验证升级，不能让外部 Agent 绑定内部磁盘布局 |
| search-only 历史服务 | `fc6022bd6` | 桌面退出后保留历史查询；与已有 CLI recorder/server 模式分别验证，不预设新建 daemon |
| MCP 外部取数 | `a43b9757f`、`9c38b194f`、`336b419e7` 等 | 删除直读数据库后备路径，加强传输认证和来源证据；长期保留上下文工具，拆分业务执行工具 |
| CLI hybrid 搜索 | `35fbb0dcc` | 无 daemon 的 `search --json` 已支持活动存储；它和 HTTP 的历史/隐私策略不能假定一致 |
| 24 小时历史门 | `d950d9226` | 当前桌面下发的商业策略；新版取消该历史窗口，不让未登录被解释成只能读取最近一天 |
| PII 完成回执与安全释放 | `5ce7edfcd` | 部分接口等待处理，部分接口根本没有释放适配器；应保留隐私语义，不能写成一律重试后可用 |
| 无障碍树与 OCR | `97c0cdfc0`、`1ac1234c9`、`9fdb42102`、`110ee0470` | 改善上下文质量；保留，并按平台/负载验收 |
| 截图采样与全屏稳定性 | `9ad79ea3e`、`887fb7165` | 2fps 是可配置获取默认值；先整屏捕获后脱敏，scene 变化不应中断原生流 |
| 音频、转录、会议 | `cac3530ac`、`acf844b85`、`9d2214e34` | 采集/转录/说话人是上下文；会议摘要和后续自动化另属生成执行层 |
| Workflow、Cloud Agent、Team/Sync | 多组后续提交 | 开放版先区分本地门禁和真实远端依赖；Infra 阶段逐项决定，企业托管和组织上传按已确认方向移除，个人同步仍为可选插件 |

## 3. 存储变更与兼容风险

`crates/screenpipe-db/src/storage/mod.rs:51` 定义 `StorageMode` 和 `StorageDescriptor`。Hybrid 由 `storage.json`、generation、`index.sqlite` 和不可变 Parquet payload 共同组成。SQLite 保持元数据、FTS、可变状态和数据可见性，大字段由 Parquet 承载；无 descriptor 的传统 SQLite 库仍有兼容路径。

需要明确的边界：

- `~/.screenpipe/db.sqlite` 不再天然等于完整活动数据库；应通过 descriptor 解析；
- hybrid 模式限制 raw SQL 读取部分大字段，`frames_fts` 使用 contentless-delete；
- 类型化 search/frame API 会处理 payload，外部消费者应使用这些接口；
- migration、generation、校验、中断恢复、backup/export/restore 是数据兼容的一部分；
- 当前个人安装可能使用 `~/.cue`，改回上游默认值前要明确数据路径，不能把读取空目录误报为数据丢失。

单写者、故障隔离、可恢复持久写入和隐私边界是不可破坏合同；Hybrid、Vault、semantic、ledger、gateway 是存储/派生/部署实现，可逐项取舍。已有数据迁移和格式读取能力不能随功能删除而直接失效，任何更改都需要兼容、导出和恢复方案。

## 4. 已有的无桌面运行路径

### 桌面的 search-only

`crates/screenpipe-engine/src/search_only.rs:21` 维护历史请求白名单；桌面 Quit 后允许 `/search`、`/elements`、frames/meetings/speakers/memories、activity 和 OpenAPI 等历史请求，其他请求可能返回 `409 search_only`。

这个机制服务于“退出桌面但仍查询历史”，相应进程仍属于桌面生命周期。它不是所有无 UI 运行方式的总称；白名单之外的只读接口也不会自动可用。

### CLI service

`crates/screenpipe-engine/src/cli/service.rs:17` 已有：

- `Recorder`：本机屏幕/音频采集与本地 API；
- `Server`：`--disable-vision --disable-audio`，服务已有或同步历史；
- macOS LaunchAgent 和 Linux systemd user service；该安装入口当前不支持 Windows。

因此应先验证 `screenpipe record`、`service install`、status/doctor、配置与 token 获取，只有现有入口无法满足生命周期或资源隔离时才增加新进程。OS 权限、桌面会话和后台恢复仍需实机确认，源代码有入口不等于已验证无头采集可用。

### 采集 SDK

`crates/screenpipe-capture/src/lib.rs:5` 已将 paired-capture 从 engine 分离，SDK 与 engine 共用，触发器由调用方拥有。NAPI、Swift 和 Tauri wrapper 提供集成方式。

`packages/sdk/recorder-core/src/lib.rs:52` 仍把部分 microphone/system_audio 选项标为预留。SDK 是现成采集组件，不等于完整 audio/STT/meeting 引擎，也不是与 HTTP/MCP 等价的历史查询协议。

## 5. 对外接口目前能做什么

| 通道 | 当前实现边界 | 新版与长期方向 |
|---|---|---|
| HTTP search/frame/elements/meeting/activity | 服务运行；开启 API auth 时需本地 token；桌面下发历史策略，数据读取受 PII/Vault/storage 状态影响 | 移除账号和 24h 商业限制；稳定 schema、分页、时间与失败状态 |
| `POST /raw_sql` | 只读诊断接口；hybrid 列限制；受限历史可 403；protected reads 模式无安全释放适配器 | 不作为外部 Agent 主接口，不能承诺“开放版所有 raw SQL 都可读原始 payload” |
| CLI `search --json` | 直接通过存储 resolver 和 DatabaseManager 读取；输出 JSON Lines，每行是一个 `ContentItem`，不含 HTTP pagination 外壳 | 保留支持的本机取数入口；审查与 HTTP 的 privacy/scope 差异；不把 24h 商业限额加回 CLI |
| MCP stdio/HTTP | 34 个普通工具、配置 team token 后另加 4 个；HTTP 传输工具集更小 | 开放版保留现有本地能力；Infra 阶段分离查询、控制、pipe、workflow 和个人远端工具，并按已确认方向移除企业管理工具 |
| skills | API/CLI 等说明、starter 工作流、安装适配；不是数据通道本身 | 以独立安装/包保留外部 Agent 必需说明，不要求内部 Pi 存在 |
| `/data-sync`、Team、云代理 | 本地 API 与远端 JWT/OAuth、明确上传同意和服务端权限共同决定 | 移除本地商业门禁；企业托管策略和组织上传按已确认方向移除；个人同步、连接器及本地/BYOK/自托管入口仍按需保留，远端缺认证时报告对应不可用 |

`/activity-summary` 是较好的广域查询候选：提供必要的时间边界、include 开关、受限片段、`data_status`/`query_status` 和 guidance，见 `routes/activity_summary.rs:45`、`:104`、`:246`。Activity Ledger 是 `deterministic-v1` 派生，不经 Pi；桌面 Activity History 的叙述生成是另一条链路。

现有 API 足以作为基础，但还需固定公共契约。签入 OpenAPI 是策展子集，不能据路由数量承诺稳定度。建议长期优先稳定的路由族是 `/health`、`/search`、`/elements`、`/frames/:frame_id/*`、`/meetings`/transcript、`/speakers/*`、`/activity-ledger`、`/activity-summary`。这只是核心候选，开放版不据此删掉其他接口。

需要验证的合同包括：schema/version/capabilities、时间与来源 id、排序/分页、部分失败、隐私 readiness、capturing 与 serving 状态、跨 SQLite/hybrid 读取一致性。当前已有 offset/limit 分页；cursor 是否需要新增由持续增量读取需求决定，不能把建议写成已存在能力。

## 6. 商业门禁、系统授权和隐私释放分别处理

### 新版取消的门禁

- 产品登录、套餐、试用/升级墙、credits 和功能额度；
- enterprise license/seat 或 consumer entitlement 对本地功能的商业授权；
- `FREE_HISTORY_HOURS = 24` 等按用户档位裁切历史；
- 依赖账号/遥测灰度返回 true 才能打开本地能力的规则。

当前实现仍包含这些逻辑，例如 `src-tauri/src/recording.rs:127` 的 LoggedOut/试用准入以及 `:414` 的 history policy。后续应修改实际前后端调用链，而非仅隐藏登录按钮或假造“已认证 enterprise”状态。

### 与商业解锁无关的保护

系统 Screen Recording/Accessibility/Microphone 授权、用户暂停/过滤、低磁盘/数据完整性、Vault 和已配置 PII 都有独立语义。后续最小控制面还要提供数据目录、API 地址与安全配置、设备、模型下载/后台积压、保留/删除、迁移/恢复、采集新鲜度和错误诊断。

本地 API 的调用方安全不是产品角色/套餐。是否允许 loopback 无 token，以及 LAN 如何认证，需要单独记录部署决策；本轮用户没有明确指定匿名 LAN 访问，也不将其作为“全功能开放”的自动结果。

### PII 不可用状态的修正

`crates/screenpipe-engine/src/routes/privacy_release.rs:23` 在 protected reads 启用时，对 `/raw_sql`、`/export`、`/chats/search`、部分 preview/artifact/backup/stream 返回 `privacy_surface_unavailable`、`retryable:false`，因为缺少对应 release adapter。它们不会单纯等待后台处理后就自动开放。另一类已支持安全释放的查询可报告 `privacy_pending` 或 `privacy_processing`。

新版应保留或补齐这些隐私合同，不能把不支持释放的接口放行来实现功能解锁。PII 处理积压只推迟发布/处理，不能拒绝或丢弃已授权捕获。

## 7. 采集和派生默认值的复核

- **截图**：2fps 是可配置获取默认值，不是事件落盘上限；macOS 先持续整屏捕获，再按 scene 脱敏，之后才供 OCR、预览和持久化。场景或脱敏处理错误不能退化成停止整屏录制。
- **semantic**：`RecordingSettings::default()` 为 false，CLI `record` 和桌面新配置显式开启；已保存选择继续生效。它是本地确定性 parser，不能因去 Pi 而删除。
- **PII**：结构默认受构建影响；桌面 `SettingsStore` 新配置显式 `use_pii_removal:true`。不能笼统写成消费者默认关闭。
- **Activity Ledger 与 Summary**：确定性整理可以留在数据层；Pi 生成的 Activity History、每日总结、标题和会议摘要独立裁剪。
- **磁盘/资源**：engine disk-pressure 发布事件；桌面 `stopRecordingOnLowDisk` 默认开启但可关闭。后台治理、归档/压缩/索引和 PII 积压均不能作为拒绝捕获的理由。真正 OS 拒绝、用户暂停、磁盘或数据完整性保护仍有效。

## 8. 建议实施顺序

1. **采用新 main 基线并保留旧 fork。** 不合并旧分支全部改动，不迁移 Intent Card、Cue 品牌、默认 `~/.cue` 和个人 Pi runtime 定制。具体实现时核对新的 main 和工作区，不覆盖并行修改。
2. **先交付无登录、全功能开放版。** 移除产品登录、订阅、额度、24h 历史和商业授权；保留当前功能和安全/系统边界。中文沿用上游 i18n，默认关闭非必要遥测。旧 `local-learning` 只作需求参考，不要求复刻两套 edition 开关。
3. **验收无云账号的完整路径。** OS 授权→采集→落盘→HTTP/MCP/CLI→重启恢复；本地/BYOK provider 正常，无法使用的远端服务只影响对应功能。
4. **同步稳定接口和最小控制面。** 查询 API、privacy/status、配置、设备、数据目录、恢复和服务状态一同验收。优先复用 CLI recorder/server，不预设进程拆分。
5. **再按矩阵裁剪内部生成与业务面。** 移除 Pi/Chat/Pipe/Workflow/Cloud Agent 和对应 UI 时，检查路由、技能、后台任务、DB 数据与配置调用者，不删掉 STT、PII、semantic、deterministic ledger 或外部取数适配。
6. **最后依据证据决定运行形态。** 可先是 CLI engine+MCP+可选 Tauri 控制面；只有生命周期/隔离/资源/版本约束要求时再拆多个 daemon。

## 9. 文档关系与验证限制

- [README.md](README.md)：个人分支 12 个改动包、当前决定和目录索引；
- [FEATURE-INVENTORY.md](FEATURE-INVENTORY.md)：完整产品各面、数据与调用入口，以及 C1–C7 复核；
- [DECISION-MATRIX.md](DECISION-MATRIX.md)：模块职责、开放版策略、后续 Infra 建议、依赖和风险；
- [files.tsv](files.tsv)、[commits.tsv](commits.tsv)、[merge-conflicts.txt](merge-conflicts.txt)、[inventory.json](inventory.json)：旧个人分支的原始统计，不随当前 main 重新计算。

未运行应用、构建、迁移或本地服务测试，也未访问真实用户数据库。CLI service/SDK 能力、完整 schema 兼容、无登录全功能和恢复行为仍须在实现阶段验证。本文评估可行性，不表示以上功能已解锁或运行通过。
