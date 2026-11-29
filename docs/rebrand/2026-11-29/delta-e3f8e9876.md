# 合并后增量复核与补充任务

- 日期：2026-11-29。
- 用户指定复核基线：`Master-2@e3f8e98760ec34b727833001db59fec0e0117e34`。
- 对照：原评估固定于 `ee4c766b3b37615989be8ef42a0ecc715906716a`；原报告与统计作为历史保留，不把原结论改写成新版本已完成。
- 本轮目标：核实 134 已覆盖范围、并行承接边界，以及完整 rebrand 还需补充的任务；不重复实现商业清退。
- 本轮仅在评估 worktree 保存文档、固定 Git blob 统计和检查日志；不改产品代码、不提交、不推送、不安装。

## 0. 后续合并核对：9cbecd8f8（2026-11-29）

本节是最新状态；下文以 e3f8e9876 为基线的调查和“进行中”描述保留为历史，不代表当前实施状态。

- 合并：`9cbecd8f8d6171f4845871383885e1627dbb92ac`，父提交为 `648c0902e` 与 `c936969f5`。
- 核对时主分支：`Master-2@242c94a60ef241a55e56854287dc06d0ca3107e6`；另有 `85224f0eb` 同步现行审计状态。
- 实际范围：135／U03 手动更新脱离退役产品账户，15 个文件；并非 N1–N3 的合并。

| 交接事项 | 最新状态 | 证据与边界 |
|---|---|---|
| U03 产品 Bearer／登录恢复残余 | **已实现并合入** | 正常 updater 与指定版本回退移除产品 token/header 注入；删除 auth_required 和登录恢复；失败事件由 UI 消费，允许普通重试 |
| N1 旧 Pipe MCP 权限与退役配置迁移 | **136 独立切片实施中，尚未完成** | 已读取 `specs/136-pipe-mcp-legacy-permissions/spec.md`，基线 `242c94a60`，分支 `fix/pipe-mcp-legacy-permissions`，worktree `../screenpipe-worktrees/fix-pipe-mcp-legacy-permissions`；Agent 回报正在跑缺陷红测，未完成产品实现，无通过／合并结论；本轮未独立复跑 |
| N2 商店安装后配置失败可见化及幂等重试 | **已接单待实施，未开始** | 尚无独立切片；本合并不包含 pipe-store.tsx，不以更新重试替代安装配置重试 |
| N3 历史证据版本化、坏链接及现行状态同步 | **已接单待实施，未开始** | 尚无独立切片；本合并不包含 check_docs.py，不以局部 Markdown 检查替代历史 evidence 校验 |
| 更新服务独立化 | **未实施** | 官方 feed、签名／发布管道没有切换；移除本地产品 token 不代表旧服务允许匿名下载 |

N1–N3 的实施责任仍在已接单的 U03 Agent，顺序 N1、N2、N3，各自有界切片；本轮不重复开发、不新增其他模块授权。

### 本轮独立复核与复跑

1. 对比合并相对第一父提交的文件及 updates.rs diff：两处产品凭据注入已删除；两个 updater_builder 保留；401／403 不再转为产品登录；check_result? 传播检查失败；update-failed 的原生发送与前端消费者均存在。仅源码与调用合同核对，不是实际网络抓包。
2. 已读 `specs/135-update-account-decoupling/tasks.md`、`acceptance.md` 和 `docs/features/updates.md`，现行 REMAINING-WORK 已明确标记 U03 部分关闭及合并 SHA。
3. 本轮在 App 目录实际复跑：

```sh
CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run components/update-banner.test.tsx components/settings/__tests__/general-settings-update.test.tsx --reporter=dot
```

结果：**2 files / 13 tests passed，退出 0**；Vitest 1.6.1。原始输出另存 `updates-regression-9cbecd8f8.log`。核对复跑路径相对合并版本无变更后，才用于此合并的定向回归；不等于真实服务或完整产品验收。

135 原验收记录另载原生 updates 测试 50 passed、bindings generate/check passed、联合前端 28 files / 303 passed。本轮没有重跑这些原生／联合命令，不把原实施者结果冒充本轮独立复验。

### 仍未通过的真实环境边界

真实 feed／回退下载、完整 401／403 重试、header 抓包、签名安装、Windows／Linux、24 小时长跑仍 not-run；Composio SC-005 仍 blocked。插件自身显式 header 配置和签名／架构／重启安全门保留，不绕过服务器认证。

本轮只更新独立评估记录，未改产品代码、未提交、未推送、未运行真实更新或安装用户 App。原全量人日不能继续作为合并后的剩余工期，亦未在本轮重新报价。

## 1. 结论（e3f8e9876 历史基线）

**需要补充，但不需要再开一份“账户清退重做”。** 134 已合入主要账户入口、工作流助手门禁、Pipe 模型和安装接线，以及用户自有 Composio consumer MCP。剩余分成三组：

1. 原评估已经列出但未实施的任务，正式交给后续切片承接，不能当新增需求重复估算。
2. 134 明确保留的兼容／可靠性问题，补成有验收标准的小任务。
3. 已有 blocked 验收，继续原编号补证据，不重造功能或索取真实 key。

### 并行边界与后续交接

**2026-11-29 用户追加指令**：将 N1 旧 Pipe MCP 权限迁移、N2 商店安装后配置失败呈现与重试、N3 历史证据版本化，正式交给 U03 Agent 落地实现，由该 Agent 继续负责退化模块清理。完整目标、源码线索、验收与保护边界已通过跨会话消息交接；U03 Agent 已明确确认接收，执行顺序为当前 U03 收尾、N1 权限合同、N2 配置失败与幂等重试、N3 证据版本化。三项尚未回报实施结果，不视为已完成。

执行边界：保留当前 U03 有界切片，三项作为后续独立切片，遵循项目 SDD／独立 worktree／逐 Task 提交要求；不把四项塞进同一更新修复 diff。本指令不扩大推送、合并、安装、发布或读取真实凭据的授权。以下 U03 子项范围仍有效，但不再表示接收 Agent 的全部后续职责。

并行清退会话先确认没有新实现，随后通知已继续承接 **U03 手动更新的旧产品 Bearer／登录提示残余**：

- U03 这个子项标为进行中，不重复派工，不宣称已修完。
- **不包含更新源切换、签名／发布独立化**；这些继续归 W8。
- U06、U07、U08、完整 LOCAL_EDITION 收口、cloud token 全仓兼容状态清理未被该子项承接。
- 会话消息仅用于协作范围，不当成合并／测试／发布的证明；实现状态仍以 Git 与验收记录为准。

## 2. 已覆盖、进行中、未完成

| 事项 | e3f8e9876 的实际状态 | 后续动作／归属 |
|---|---|---|
| 桌面／原生产品账户入口、旧 api_key 深链、loadUser、后台校验 | 全构建关闭或明确拒绝；不是只依赖 LOCAL_EDITION 隐藏 | 不重复派工；兼容死状态另见下表 |
| CLI login／whoami／云额度提示 | 已移除；logout 留作用户显式本地旧凭据清理 | 不把 logout 再当产品登录删除；保留本地 auth |
| 工作流助手产品 token 硬门 | 已移除，保留 recorder／本地认证条件 | 不重复实现；原生完整流程纳入 W10 |
| Pipe 模型和 Agent 接线 | 保留用户模型，过滤退役 hosted，商店配置写 agent=pi 与 ai_agent | 不重做；失败呈现与旧任务权限另补 |
| Composio 自有接入 | helper 已用 connect.composio.dev/mcp 与 x-consumer-api-key；先 probe 再 PUT，旧 relay 不自动覆盖 | **原 C2 的主要开发已发生，不应再完整计 5–10 人日待开发** |
| SC-005 真实 Composio | blocked；配置不等于 Gmail／Zoom 等已授权 | 沿用 134 T5／SC-005 补安全测试环境下的实际授权、探测、保存、重启、只读调用、撤权；不新开相同功能规格 |
| U03 旧 Bearer／登录恢复提示 | e3f8e9876 尚未修；并行会话现已承接 | 标进行中；不同时改 updates.rs；源／签名独立化仍未完成 |
| U06 商店与 CLI 默认源 | 官方 Pipe Store、start.json、发布／状态产品账户依赖仍在 | 原 U06／W2／W8，需正式承接，不是新发现 |
| U07 skills registry | 仍默认取旧方 raw GitHub registry | 原 U07／W8，随包／显式来源、撤销与外部 Agent 配置边界验收 |
| U08 下载／预热 | 134 未处理受控运行时供给 | 原 U08；未启用不预热、完整性、失败呈现、冷／热缓存与离线 |
| LOCAL_EDITION | 账户判断已与 flag 脱钩；语言、本地化、analytics 默认、构建 cfg／注入仍在 | W3，固化唯一默认后删除旗标；不能把 !LOCAL_EDITION 变成默认 true |
| cloud token、商业字段与旧组件 | get/set、存量安全读取、engine 状态、死 UI／接口仍有保留 | W1 尾项；U03／U06 消费者移除后按调用链收口，不删本地 API key／Provider／OAuth 凭据 |
| 普通 Connector／MCP OAuth | exchange／refresh broker 与 scheme relay 未改 | C1；Composio consumer 改接不能代表 17 家 OAuth 已脱离官方 |
| 新应用与数据身份 | productName、identifier、scheme、数据根、自过滤仍是旧值 | W4／W6／W9；需新名与迁移决策，不全局替换 |
| CLI／npm／SDK／MCP／扩展公开身份 | 134 不承担 namespace 和外部配置迁移 | W5；不得假设有权修改旧 npm scope 或用户其他配置 |
| 文档／图标／安装资源／发布 | 部分功能文档已同步，但完整 rebrand 未做 | W6／W7／W8；现行文档和历史 evidence 分开维护 |
| 旧方 Git 与模型／制品来源 | 原 S1 的供给脱钩不在 134 内 | S1 与 U08 协作去重；冷缓存不依赖旧方 namespace，不重写无关依赖 |
| 三平台／迁移／出网／回退验收 | 134 有窄回归，无完整跨平台发布验收 | W10；只补未覆盖矩阵，不重复统计单测数量 |

证据入口：`specs/134-composio-account-decoupling/tasks.md:9–30`、`acceptance.md:132–169`、`docs/fork-audit/REMAINING-WORK.md:81–89,131–136`。

### 当前源码复核点

- 新 Composio helper：`apps/screenpipe-app-tauri/lib/composio.ts:7–9,62–87`。消费者配置不再使用 Screenpipe cloud token，不能继续把旧 relay 当当前新连接流程。
- 账户关闭：`lib/auth-guard.tsx:170–173`、`lib/hooks/use-settings.tsx:1368–1371`；后者默认仍见 `631–632,672`。
- 更新残余：桌面 `src-tauri/src/updates.rs:37–61,184,1573`，构建分流 `241–244`；本轮只读，不与并行修改冲突。
- 普通 OAuth：`crates/screenpipe-connect/src/oauth.rs:1233,2475`；MCP relay `crates/screenpipe-engine/src/mcp_servers_api.rs:717–727`；前端 `lib/connections/mcp-oauth.ts:7` 的旧身份注释也应随 C1／W5 同步。
- 公开身份：桌面 `src-tauri/tauri.conf.json:3–4,58,120`、`crates/screenpipe-core/src/paths.rs:12–20`、`crates/screenpipe-secrets/src/keychain.rs:19–20`、`crates/screenpipe-engine/src/routes/search/render.rs:28–33`。

## 3. 建议明确补充的三个任务

以下 N1–N3 原为候选补充任务；2026-11-29 用户已明确交由 U03 Agent 实施，该 Agent 已确认接收与执行顺序，实施状态待回报。允许按有界切片落地，不伪造 SDD 勾选或验收通过；与既有对应包的工时不得重复叠加。

### N1. 旧 Pipe 的 MCP 权限与退役配置迁移合同（优先）

**发生什么**：新任务已经使用 mcp:<server-id>。旧任务若仍只声明 gmail 等裸连接 id，就不会生成 MCP 白名单；运行时会清掉 session 范围，继续旧的全 MCP 兼容行为。

证据：

- `crates/screenpipe-core/src/pipes/mod.rs:8038–8052` 只提取 MCP id，空结果转 None；`4588–4614` 在空名单时 clear_session。
- `crates/screenpipe-core/src/pipes/mcp_access.rs:9–12,35–48` 明确缺 session 或未登记 session 均不限制 server；`mod.rs:11451` 有旧行为测试。
- `crates/screenpipe-engine/src/mcp_servers_api.rs:647–669` 用 session header 检查 registry。

这不是本轮认定的新增漏洞，也不证明所有第三方工具被自动批准；它是**现有兼容规则与用户对连接选择含义之间的风险**。不能在 rebrand 时悄悄把所有旧任务改成 deny-all，也不能继续把裸 id 当已收窄授权。

最低任务与验收：

1. 明确无连接、显式空集合、旧裸 id、显式 MCP id、缺失／退役目标这几种配置的不同合同；选择用户确认迁移或运行前提示／拒绝，不自动扩大权限。
2. 旧任务和已有 Agent 引用不自动改写；提供可见的迁移建议，保留原文件和回退路径。
3. 测试至少有两个启用的 MCP server，验证任务只能访问确认允许的 server；覆盖 Pi／ACP 和本地 API 读／调路径，保留本地认证及工具批准机制。
4. CLI 显式选中 retired Agent 的现有 fail-closed 不回退到 hosted；提示用户选自己的 Provider，不生成新产品登录。

归属：W1／C2 兼容收口和 W10 权限验收，需先定迁移策略。

### N2. Pipe 商店安装后配置失败必须可见、可重试

`apps/screenpipe-app-tauri/components/pipe-store.tsx:737–749` 在安装成功后写 Agent 配置：

- 网络异常被 catch {} 吞掉。
- 返回的 HTTP response 未检查 ok，4xx／5xx 也继续显示 installed。

因此不能保证“安装成功提示”同时表示 ai_agent 已绑定。134 修复了字段接线，但明确未新增安装事务恢复；这是保留风险，不冒称 134 新引入回归。

最低任务与验收：对网络失败、非 2xx、坏响应显示“已安装但配置未完成”，保留本地任务，提供重试；未验证配置不宣称可运行，也不自动启用未知任务。添加失败后重试、重复点击不重复安装的窄测试。不要求重建通用事务框架。

**排除误报**：`components/first-run/next-steps.tsx:575–577` 已设置可见 actionError，不属于本项静默 catch。

归属：U06／W2 的可靠性尾项，不能因商店未来换源而遗漏。

### N3. 历史证据按固定提交校验，恢复可信文档检查

本轮复跑：

```sh
python3 -I docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py
```

- 实际退出码：1。
- files=29，links=590，source_refs=767，fence_pairs=35，trailing_whitespace=0；51 项问题。
- 本轮日志：`docs-check-e3f8e9876.log`。
- 134 已登记的构成为 2 个既有坏链接、38 个既有历史行号漂移、11 个因代码精简新增的历史行号漂移；本轮独立复现总数，不声称另做了 51 项语义审计。

脚本 `check_docs.py:49–62` 把 evidence 的行号与当前 checkout 的文件长度比较，不读取该 evidence 标定的历史提交。因此**已经固定旧版本的取证也会在真实代码收缩后报错**。

最低任务与验收：给历史证据明确的 source revision，校验器按对应 Git blob 验证；缺 revision 的现行引用仍检查当前版本；修复 2 个真实坏链接，不能统一忽略 evidence 或重写旧行号来刷绿。缺历史对象应显示可操作的缺证据状态，不能悄悄略过。

另把当前功能文档的“未提交工作树／未合并”表述按交付版本更新，如 `docs/features/composio.md:13` 与 `REMAINING-WORK.md:81`；历史 acceptance 保持当时执行记录，另加集成记录，不改写当时事实。

归属：W7 文档可信性，不是 134 功能未实现的证据。

### 不另开实现包：旧 relay 的发现性提示

134 有意保留旧 relay／secret 是安全保留，不应自动删除。**现已有 Custom MCP 删除入口**：`components/settings/connections-section.tsx:3686–3687`；功能文档也说明本地删除与第三方撤权不同。

这里只补“识别旧 relay、提示不会自动迁移、跳转现有管理入口、确认停用／删除及验证无再请求”的 UX／验收；不再新建一套凭据清理工具，不声称已有入口不存在。归 W7／C2。

## 4. 本轮验证与统计变化

### 定向回归

在 `apps/screenpipe-app-tauri` 使用现有 Vitest 1.6.1：

```sh
CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run lib/composio.test.ts components/settings/__tests__/composio-card.test.tsx lib/pipe-connections.test.ts components/__tests__/pipe-store-install-agent.test.tsx --reporter=dot
```

结果：**4 files / 27 tests passed，退出 0**。这是 consumer／Pipe 接线回归，不是真实 OAuth、SecretStore、原生全流程、出网或跨平台证明。第一次误在仓库根执行同一相对命令退出 127，移到 App 目录后才取得该结果；没有下载 latest 测试依赖。

并行期间 HEAD 推进到 `648c0902e`；已核对上述测试和直接目标实现文件相对 e3f8e9876 无差异，不把固定基线统计冒充当前 HEAD 统计。

### 固定提交统计

同一只读 inventory.py 扫描 Git blob，输出另存 `inventory-e3f8e9876.json`，不覆盖旧 JSON。

| 口径 | ee4c766b3 | e3f8e9876 | 变化 |
|---|---:|---:|---:|
| 受控 blob 文件 | 8,401 | 8,417 | +16 |
| 品牌命中文件／次数 | 5,353 / 205,122 | 5,368 / 205,250 | +15 / +128 |
| 旧域名命中文件／次数 | 3,943 / 4,881 | 3,952 / 4,875 | +9 / -6 |
| edition 命中文件／次数 | 162 / 513 | 166 / 539 | +4 / +26 |
| 去宣传头后旧域名文件／次数 | 404 / 948 | 404 / 935 | 0 / -13 |

edition 净增 26 次来自 docs +12、specs +15、桌面应用 -1；主要是新增说明和历史证据，不是多出 26 个新开关。关键构建 flag 定义文件在该合并未改。

**这些数字只说明文本分布，不表示功能清退进度倒退，也不能按字符串差值换算节省人日。**

## 5. 评估期间又发生的许可证合并

本轮起点是 e3f8e9876；检查期间主分支新增：

- `c0174e55c license: 全仓许可证切换为 MIT`。
- `648c0902e merge(license): 全仓许可证切换为 MIT`。

已读当前根 LICENSE.md，实际现在是 MIT 文本，不能继续向用户描述为“当前根许可仍是商业许可”。原报告的商业许可判断仅适用于原固定快照。

以上是增量检查时的临时结论；随后按用户指定提交完成了[MIT 许可专项复核](license-review-648c0902e.md)。根文本、第一方 Rust 声明及 SDK／MCP npm 元数据已切为 MIT，**不再把许可声明迁移列为未实施**。

专项发现 1 项本次引入的问题：移除 Cargo 的 license-file 后，独立源码包不再携带根许可证全文；Cargo 1.94／1.98 的父版本、本版本及最小修复夹具均已实测。修复应保留 MIT 标识，同时恢复文件路径／继承，归 W8 窄尾项；未改产品代码。SDK／MCP 规范发布流程已有复制步骤，本轮离线 npm dry-run 确认 LICENSE.md 收录，不误报缺失。

Cargo follow-up 的 `4edad0274`／`f7bbb9c83` 已通过 `508af576c455d382affefe14ec6619980f86e45b` 合入 `Master-2`。Cargo 1.94.0／1.98.0 对两个 workspace crate 的固定提交打包对照均显示只新增与对应根文件一致的 `LICENSE.md`；合入后又对主线真实 `screenpipe-cpu-features` crate 归档复验，确认 LICENSE 内容及 `license-file` 路径正确。历史 `648c0902e` 专项仍保留对其固定提交实际漏带许可证的结论。完整结果、静态 MCP 检查边界与桌面可发布候选见 [License 后续切片复核](license-followup-f7bbb9c83.md)。桌面／CLI 独立归档及第三方 notice 属既有 W8／W10；来源／再许可授权仍未独立核实，不把文本切换当成权利凭证，也不据此断言 MIT 无效。历史全量人日不当成当前剩余报价。

## 6. 剩余工作量怎样使用

- 原报告 49–82 核心、68–116 完整是 ee4c766b3 上的**历史全量规划**，不是 e3f8e9876 之后的剩余报价；不可继续把 134 已交付部分算一遍。
- W1／W2 的入口退役、C2 的 consumer 主体已部分完成；C2 应收缩为真实验收、兼容策略及发现性，不再从头研究或开发官方 relay 替代。
- U03 当前子项另有会话实施，不能重复计价；完整更新源／签名未关闭。
- N1–N3 按既有对应包收口；需要扩展合同的先建有界规格，不把“小尾项”默认为已经实施。
- 本轮不提供简单相减的全量剩余总数：需等 U03 切片固定、新名／共存／数据迁移边界明确后，按剩余 tasks 重估；没有根据就声称原数字完全不变或精确省下若干天都不可靠。

优先顺序：先确认 N1 兼容权限规则与 N2 安装可靠性，配合完成 U03；同时明确 C1 接入可行性与 SC-005 安全验收条件；随后 U06／U07／U08、唯一形态、身份迁移和发布，N3 文档证据与功能文档同步贯穿各切片。不做全局替换，不自动删除用户旧数据／连接。
