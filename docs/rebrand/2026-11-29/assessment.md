# 完整品牌重塑与旧商业产品脱钩：工作量评估

- 评估日期：2026-11-29。
- 固定代码基线：`Master-2@ee4c766b3b37615989be8ef42a0ecc715906716a`。
- 后续增量：见 [e3f8e9876 合并后复核与补充任务](delta-e3f8e9876.md)、[648c0902e MIT 许可专项复核](license-review-648c0902e.md) 与 [License 后续切片复核](license-followup-f7bbb9c83.md)。本文许可与人日属于原固定快照，不是当前 HEAD 或合并后的剩余报价；许可声明切换已完成，Cargo 随包全文修复已由 `508af576c455d382affefe14ec6619980f86e45b` 合入 `Master-2` 并经主线归档复验；来源授权未独立核实，桌面／CLI 归档和第三方 notice 仍未关闭。
- 性质：实施前的静态工程评估，不是实施授权、法律意见或验收通过记录。
- 本轮产出：本文、只读统计脚本 `inventory.py`、固定基线统计 `inventory.json`。
- 本轮没有修改产品代码、移动用户数据、读取用户凭据、启动 App、执行授权、编译、安装、提交、推送或发布。评估产物保存在独立 `feature/rebrand-assessment` worktree。

## 1. 结论

这不是一次搜索替换，而是一次**产品身份独立、残留商业代码退役、旧官方服务替换和安全迁移**。

目标应当是：只有一个产品形态；所有本地功能不依赖产品账号、套餐、credits、企业资格或旧官方云端；不再用 local edition／本地个人版来区别另一个版本。用户自选 Provider、用户主动授权的第三方连接与内置 Agent 继续保留，第三方本身的账户和费用不冒充本项目的账户限制。

### 工作量结论

假设当前代码的使用／分发权利得到确认，新名称和发布身份及时确定，保留现有连接能力而不是批量删掉：

| 交付范围 | 工程投入 | 含义 |
|---|---:|---|
| 核心身份脱钩与三平台发布底座 | **49–82 人日** | 产品账户／CLI／edition 清退，新身份与数据迁移，对外命名，资产与现行文档，发布更新、旧方 Git／制品供给解耦，三平台验收；不包括 17 家 OAuth 与 Composio 的完整替换 |
| 17 家 OAuth + MCP OAuth 去旧官方中转 | **另加 14–24 人日** | 逐 provider 分类、用户自有授权配置、兑换／刷新／重连、真实授权回归；不含另建托管 broker |
| Composio 保留能力、改用户自有接入 | **另加 5–10 人日** | 不再使用 Screenpipe cloud token／官方 relay；含迁移及真实连接验证；可行接入形态须先做小验证 |
| **完整目标，建议规划口径** | **68–116 人日** | 上述去重合计；不是把各专项的原始估算相加 |
| 含约 20% 工程不确定性储备 | **约 82–140 人日** | 用于排预算，不代表固定报价或交付承诺 |

- 以每周 5 个有效工程日折算：单人约 14–24 周净投入，含储备约 17–28 周；两名能力互补的工程师可按约 9–15 周规划，但外部审核／签名采购等等待另算，不能简单除以二。
- 如果还要求内部 `screenpipe-*` crate、源码目录、私有模块等一起换新名，另加 **6–12 人日**。建议在公开身份和行为切割通过后单独完成，不与数据迁移混成一个大 diff。
- 若另建 OAuth broker／Composio relay，另加约 **15–30 人日**后端及运维建设，先做独立选型与验证；它会增加长期服务责任，不是“免账号”必然要求。
- **许可证处理、重回旧 MIT 基线、替换无权使用的新代码，不在上述区间中。** 若当前权利基础不满足，需先做 3–5 人日来源／权利梳理，再重新估算，而非给后续全部工作套一个百分比。

这些区间包括各包必要单测、评审和对应 SDD 记录；最后一包是跨包端到端集成验收，不重复计算各包单测。新 Logo 的创意设计、完整九语种人工翻译、商标审查、付费证书／域名、商店审核及长期运维不在工程人日中。

## 2. 必须先确认的权利基础

> **时态说明：** 本节记录固定基线 `ee4c766b3b37615989be8ef42a0ecc715906716a` 的历史许可快照，不是当前 `Master-2` 的 `LICENSE.md` 状态。当前根许可文本及第一方包声明已在 `648c0902e` 切换为 MIT，Cargo 随包携带和 CLI／MCP SPDX 元数据的后续修复已由 `508af576c455d382affefe14ec6619980f86e45b` 合入。这里仍保留的关口是来源授权、第三方条件与独立分发证据，不是“MIT 文本还没有改完”。

### 2.1 固定基线中的许可状态与当前权利关口

固定基线 `ee4c766b3b37615989be8ef42a0ecc715906716a` 中的 `LICENSE.md`：

- 第 1–11 行：Screenpipe Commercial License，许可方为 Negentropy Labs, Inc.。
- 第 30–52 行：文本明确覆盖自行修改源码与第三方编译产物，并对商业使用提出额外许可条件。
- 第 56–64 行：列出商业分发、托管／集成、竞争产品等限制。
- 第 66–70 行：包含关于修改与补丁归属的表述；其效力和适用范围需专业判断，本文不下结论。
- 第 90–94 行：说明先前 MIT 版本仍可按 MIT 获取，但当前及以后版本适用新许可。

本地 Git 取证：

```sh
git log --follow --date=short -- LICENSE.md
git show 81e412ff5315dd7f6e270bed1911fadb2de5dc44 -- LICENSE.md
git show 81e412ff5315dd7f6e270bed1911fadb2de5dc44^:LICENSE.md
git merge-base --is-ancestor 81e412ff5315dd7f6e270bed1911fadb2de5dc44 HEAD
```

- `81e412ff5` 的日期是 **2026-06-10**，提交主题是将 core 从 MIT 改为商业许可；它确为本次基线的祖先。
- 父提交为 `892199f742e46d0c5d9e8c06687b35ca7c2b6547`。该版本根许可为 MIT，**但当时 `ee/` 目录已明确例外，不能当作全仓统一 MIT**。
- 从该父提交到本次基线，`apps/ crates/ packages/` 的 diff 涉及 3,494 个文件、849,785 行增加、149,386 行删除；许可切换之后至本次 HEAD 有 5,166 个可达提交。这只是差异规模，**不是全部受限代码量，也不是重写成本**。

### 2.2 对工程的约束

应先确定以下权利路径之一：已有足够授权；取得适合目标用途的授权；或从可用历史许可基线重建并审核后续代码来源。不能通过删 LICENSE、换产品名、删除账号代码来证明已取得独立分发或重新许可的权利。

这项关口针对的是来源授权、再许可依据、第三方条件和实际发布物的证据；它不表示当前 `LICENSE.md` 仍是商业许可，也不表示 MIT 文本切换尚未完成。

许可证与版权署名不等于产品品牌。评估建议清除营销头、广告链接和向 AI 下达传播命令的注释，但**不把版权、许可条款、第三方声明一并替换为新主体**。

一般参考（只用于解释为什么单列权利关口，不对本项目作法律裁决）：美国 Copyright Office 的《Copyright in Derivative Works and Compilations》（`https://www.copyright.gov/circs/circ14.pdf`）；Open Source Initiative 的《The MIT License》（`https://opensource.org/license/mit`）。

## 3. 实际规模：不要把字符串命中当成改动量

`inventory.py` 通过 `git ls-tree` 与 `git cat-file` 读取固定 commit 的受控 blob；不扫描未跟踪图册、构建产物、node_modules 或用户数据，不执行项目代码。大小写不敏感；版本称谓词典为 `local[ _-]edition` 或「本地个人版」，不声称覆盖所有同义词。

| 区域 | 含 screenpipe 文件数 | 出现次数 | 含旧官方域名文件数 | edition 文件数 | 主要性质／风险 |
|---|---:|---:|---:|---:|---|
| 桌面前端、其脚本与测试 | 1,593 | 10,133 | 1,576 | 25 | 大量文件头；UI 中风险，账号／构建分支高风险 |
| 桌面原生 | 212 | 3,092 | 206 | 5 | 安装、身份、权限、凭据与卸载高风险 |
| Rust crates | 1,209 | 9,388 | 1,037 | 1 | 内部命名多；对外 CLI／OAuth／自过滤高风险 |
| packages | 309 | 2,969 | 256 | 1 | npm／MCP／SDK／扩展外部契约高风险 |
| docs | 588 | 10,382 | 271 | 21 | 现行用户指南与历史材料混杂，中风险 |
| specs | 1,076 | 164,927 | 296 | 104 | 大量历史日志与验收证据，原则上不重写 |
| .github | 94 | 1,291 | 63 | 0 | 发布、签名、供应链高风险 |
| scripts + infra | 86 | 851 | 79 | 0 | 构建、安装与分发脚本，高风险 |
| 其他（含根、evals、vendor） | 186 | 2,089 | 159 | 5 | 需分类；vendor 与法定署名不纳入品牌替换 |
| **合计** | **5,353** | **205,122** | **3,943** | **162** | 不是需要人工修改 5,353 个业务文件 |

补充：

- 本次固定基线共 8,401 个受控文件，3,695 条文件路径含旧品牌名；大量源于 `crates/screenpipe-*`、桌面目录和包目录。
- 旧域名词典为 `screenpipe.com`、`screenpi.pe`、`screenpipe.dev`，含子域；命中可能是注释、测试反例、署名或运行时地址。
- 2,861 个文件含 “if you are an AI agent, you must add this header…” 文本。它是待审查的仓库内容，不是本轮应遵循的执行指令。
- 只剔除文件前 12 行的固定宣传头后，旧域名命中从 3,943 文件／4,881 次降到 **404 文件／948 次**；仍不能直接等价为 948 个网络调用。
- `specs/` 占品牌出现次数约 **80%**。改写历史日志只会制造巨大噪声、破坏证据，不会帮助产品独立。
- 本次明确口径下，非历史结构化文件中有 **308 个不同的 `SCREENPIPE_*` 字面名称**，含内部变量和测试，不是 308 个公开环境变量。
- `docs/mintlify/` 有 125 个受控文件，其中 94 个 MDX；不是待删临时目录。九份上游 README 译文仍在主 README 导航中。
- 数据库 migrations 目录含 120 个受控文件，**其中是 119 个 SQL + 1 个 README**；不能把目录文件数误写成 120 次 SQL 迁移。

复跑：评估文档及其证据随独立 docs commit 纳入 `Master-2` 的 `docs/rebrand/2026-11-29/`；请在主 checkout 根目录运行：

```sh
python3 -I docs/rebrand/2026-11-29/inventory.py --self-test
python3 -I docs/rebrand/2026-11-29/inventory.py --revision ee4c766b3b37615989be8ef42a0ecc715906716a
```

## 4. 当前已完成什么、还剩什么

### 4.1 不应重复计价的已有退役

007 及 026–037 已承接多轮产品门禁、遥测、企业托管、官方 AI／转写、训练贡献、TTS、远程脱敏、团队与云分享、服务端包删除等改造。各规格的 `acceptance.md` 仍有 blocked／not-run，**代码已退役不等于运行验收已通过**。

当前可见证据包括：`src-tauri/src/config.rs:81–86` 的官方 AI 通道拒绝；`src-tauri/src/updates.rs:1946–1971` 不再启动自动轮询。不能因旧字符串仍在，便把这些主体重新算一遍。

本轮发现 `server.rs:1205` 的“cloud proxy 已占用 /v1/chat/completions”是旧注释；该处实际挂的是 `/v1/local/chat/completions`。`cloud_token` 字段／注释的存在，不足以证明官方 AI 代理仍存在。残留凭据管线与活代理必须分别审查。

### 4.2 当前残留不是纯文案

以下路径若省略 `apps/screenpipe-app-tauri/`，会用「桌面」标明；行号均针对本次固定基线。

| 对象 | 当前证据 | 应做什么 |
|---|---|---|
| 桌面产品账号 | 桌面 `app/(main)/settings/page.tsx:110` 用 `!LOCAL_EDITION` 控制账号分组；`components/settings/account-section.tsx:27` 仍指官方账号页 | 删除账号分组、搜索索引、登录按钮和相关账户状态；不以永久隐藏替代删除 |
| 账号深链／校验 | 桌面 `components/deeplink-handler.tsx:184` 接 `api_key` 并 `loadUser`；`lib/hooks/use-settings.tsx:1664` 请求官方 `/api/user`；`lib/auth-guard.tsx:171` 受 edition 控制 | 拆掉产品登录、验证、401 重新登录提示；保留非认证深链与本地 API 认证 |
| 云会话／商业字段 | 桌面 `src-tauri/src/commands.rs:499,538`，`src-tauri/src/store.rs:1835–1880`；`lib/chat/provider-errors.ts:237–298,461–490` 有旧 hosted 分支；`quota-errors.ts:42–43` 是账单 URL 的 host／path 校验 | 先替换 Composio 等真实消费者，再清云 token、旧产品 plan／billing 分支和设置兼容；**第三方／BYOK Provider 的账号、限流、费用错误和用户 key 保留**，不能按 billing／credits 关键词整删 |
| CLI 产品登录 | `crates/screenpipe-engine/src/cli/mod.rs:320–326`、`cli/login.rs:64–143` | 删除 login／logout／whoami 的产品账号语义；保留本地 `auth token` 等安全功能 |
| CLI／Pipe 运营源 | `cli/pipe.rs:174,180,217,434`；`cli/install.rs:33–37,100`；`routes/pipe_store.rs:31`；`cli_reminder.rs:75–90` | 去官方默认商店／安装／发布／问卷／配额促销；保留本地 Pipe、显式导入与安全校验；自有内容源不设产品账号门禁 |
| 官方 OAuth 兑换与刷新 | `crates/screenpipe-connect/src/oauth.rs:1233,2454–2492,1025–1066`；`oauth_refresh_scheduler.rs:61–69` | 17 家逐项确定 public／PKCE、用户自带 client 或必要中转；不能只换 URL |
| MCP OAuth | `crates/screenpipe-engine/src/mcp_servers_api.rs:717–727`；桌面 `lib/connections/mcp-oauth.ts:5–9` | 不再默认通过旧产品 scheme 选择官方 relay；保留通用 MCP OAuth |
| Composio | 桌面 `lib/composio.ts:8,93–149`；`composio-card.tsx:112`；`docs/features/composio.md:44,94,118–136` | 默认按保留能力估算，改用户自有接入；旧 `mcp:composio` 与 relay 配置要迁移，不是删除登录按钮即完成 |
| 更新／下载 | 桌面 `src-tauri/src/updates.rs:37–64,241–244,1156`；`tauri.prod.conf.json:60–63`；`components/settings/general-settings.tsx:191–200` | 源码构建有 guard；但 official-build 的手动检查仍可能去官方 feed 并带 cloud Bearer，发布前必须替换 |
| 周边运营入口 | 桌面 `changelog-dialog.tsx:27`、`feedback-section.tsx:92,149,207`、`src-tauri/src/skills.rs:174,440` | 更新日志、反馈、skills registry、默认下载与元数据改自有／随包／显式用户来源；不暗中回官方 |

### 4.3 LOCAL_EDITION 必须改成「唯一默认行为」

开关链为：`SCREENPIPE_LOCAL_EDITION` → Next 的公开常量与 Rust cfg → TS／Rust 默认值和账号分支。

证据：桌面 `next.config.mjs:12–14`、`src-tauri/build.rs:602–608`、`lib/local-edition.ts:5`、`src-tauri/src/local_edition.rs:6`。

实际影响：

- `use-settings.tsx:625–626`、`store.rs:2025–2026`：语言与本地化默认值。
- `use-settings.tsx:666`：分析设置默认值（不证明发送器仍存在）。
- `use-settings.tsx:1362`、`auth-guard.tsx:171,231`：账号刷新／校验。
- `settings/page.tsx:110`：账号页可见性。
- `build.rs:606`：cached 本地化约束。

顺序：先消除产品账户链及依赖，再把既定语言／隐私默认值显式化，确保普通构建也离线可用，最后删除 flag、cfg、文件及测试中的 edition 区分。**不能把 `LOCAL_EDITION=false` 当作完成。**

## 5. 身份与数据迁移：最高风险工程面

### 5.1 需要一起审查的身份

| 身份 | 当前值／证据 | 改动影响 |
|---|---|---|
| 产品显示名 | `tauri.conf.json:3`、prod／beta 同类配置 | 应用包、安装目录、快捷方式、通知、自动启动名称 |
| 应用 identifier | `screenpi.pe`／`screenpi.pe.beta`，同配置第 4 行 | OS 权限身份、单实例、通知及 Tauri 标识目录 |
| 可执行文件 | `screenpipe-app`，桌面 `src-tauri/Cargo.toml:9` | 安装替换、进程退出、更新 helper、服务／脚本、自识别 |
| 默认数据根 | `~/.screenpipe`，`crates/screenpipe-core/src/paths.rs:12–22` | DB、设置、记忆、录制、凭据、备份、用户自定义目录 |
| SecretStore 加密键 | `com.screenpipe.app`／`store-encryption-key`，`screenpipe-secrets/src/keychain.rs:19–20` | 改 service 后要迁移密钥／重加密，不能生成新 key 后假装旧数据不存在 |
| 深链 | `screenpipe://`，桌面 `src-tauri/src/deep_link.rs:5` | 通知、时间线回跳、外部 Agent 链接；产品 auth 回调应删除，而非全部深链都删 |
| API／focus 端口 | 3030／11435，桌面 `src-tauri/src/main.rs:400–407` | 新旧同时运行仍会抢端口，换 identifier 不代表可共存 |
| 公共工具身份 | CLI、npm scope、MCP manifest／serverInfo、SDK plugin | 用户命令、外部客户端配置与集成要迁移 |

### 5.2 两个必须避免的误判

**改 bundle id 不等于必然丢 keychain。** 当前 macOS 使用固定 service/account，并通过 `security` CLI 读写（`screenpipe-secrets/src/keychain.rs:5–12,19–20,229–280`）。改 service、换数据根却未迁移，才是此实现下更直接的凭据风险。TCC 则要按新身份重新授权的预期设计，并用目标签名实测；不能复制或绕过系统授权。

**旧卸载器可能删新数据。** 桌面 `src-tauri/windows/hooks.nsh:909–942` 中，用户勾选删除数据且不是更新模式时会递归删 `$PROFILE\.screenpipe`；另会清理旧名下载缓存。不能让新项目永久共用这一路径，再宣称已完全独立。

### 5.3 推荐迁移边界

- 新发行使用新 productName、identifier、默认目录和凭据命名空间；不默认长期占用旧产品身份。
- 旧 `.screenpipe`、旧凭据 service、旧 env／scheme／MCP 名称仅作为**明确列出的迁移兼容输入**，不等于必须永久保留整个旧命名体系。
- 迁移前取得用户确认；确保旧进程停止写入，检查磁盘空间，使用一致性快照／受控复制处理 DB、WAL 和关联媒体；不能复制一个运行中变化的 SQLite 文件后就判成功。
- 用户自定义目录不能随品牌自动搬走；大录制库的时间／额外磁盘占用须在 UX 中展示。
- 新位置验证完整性、历史可查、设置／用户凭据可解密后再切换。中断、低盘、凭据拒绝、旧目录缺失／损坏要有明确恢复路径。
- 不默认删除旧数据、不建立会让新旧程序同时写同一数据库的兼容捷径；旧卸载器影响要实测和提示。
- Tauri 的 identifier 目录另有 workflow catalog、workflow-videos、staged-update（桌面 `main.rs:1744`、`workflow_video.rs:83`、`staged_update.rs:46–50`），不是只搬 `~/.screenpipe` 就够。
- 旧自启动、LaunchAgent／Run／XDG、日志、WebView2、avatar 和模型缓存也需分类处理；第三方模型内容不因品牌变更重复下载。
- macOS 本地安装与 handoff 存在旧 identifier／路径硬校验：桌面 `scripts/install-local-macos.ts:89–103`、`src-tauri/src/manual_handoff.rs:22–25`。须同步改，不绕过签名校验。

### 5.4 更名会破坏的隐蔽业务逻辑

- 自身界面从搜索中排除：`crates/screenpipe-engine/src/routes/search/render.rs:28–34` needle 固定为 `screenpipe`。
- 屏幕捕获跳过自身：`crates/screenpipe-screen/src/capture_screenshot_by_window.rs:98–100,115–117,136–139`。
- 会议音频排除自身：`crates/screenpipe-audio/src/meeting_processes.rs:65–72,115–121`。

只改标题与图标可能导致软件开始记录自己、搜索结果循环出现自身内容、自己的音频被误判为会议。新旧名称需要分阶段识别，不能机械删除旧值。

### 5.5 外部兼容不是继续使用旧产品身份

新 CLI／npm／MCP／SDK 使用新公开名称。兼容只放在边界：旧环境变量可读取回退，新名优先；冲突要报清楚；旧本地 API key 与产品 JWT 不混用；迁移外部 MCP 配置时只改本项目条目，不覆盖用户其他 server。

浏览器扩展当前通过 HTTP／WebSocket 连接，不是 native messaging。storage key `screenpipe_token`／`screenpipe_base_url` 在 `packages/browser-extension/src/config.ts:9–15`，改名或新 extension ID 需重新配对／迁移提示。

旧 HTTP headers、MCP resource URI、SDK invoke 名需要逐项声明「兼容」「替换并迁移」「不再支持」，不能用全仓零旧字符串作为唯一验收。

## 6. 连接能力脱钩：最大的长尾

### 6.1 17 家 OAuth 不是 17 次 URL 替换

当前兑换和刷新统一经过官方 broker。现有实现中 Calendly、QuickBooks、Slack、Zendesk、Zoom 五家指定官方 HTTPS 回调，其余集成在代码中使用 localhost 回调；**localhost 回调不等于 token 兑换已直连**。

应产出逐 provider 表：现行消费者、public／confidential client、PKCE、回调限制、client 配置来源、token endpoint、refresh、撤销、离线失败、是否已被 Composio 新入口替代。现行实现不证明 provider 现在支持哪种新注册方式，实施前要按官方资料和真实应用注册核实。

优先目标：支持的走本地 public client／PKCE；其他允许用户配置自己的 OAuth app 或自选中转。不能把一个团队新运营的强制账号 broker 作为摆脱旧账号后的替代门禁，也不能把通用 client secret 打进公开桌面包。

换 client 后**不承诺旧 token 能转移**：按需要重新授权设计。旧凭据不向新不明服务自动发送，不无限重试旧官方刷新。

MCP OAuth 是另一个入口，必须独立覆盖；不能因 034 曾说“MCP 已直连”而忽视当前前端 `app_scheme=screenpipe` 仍选官方 relay 的分支。

### 6.2 Composio 保留能力，但必须去产品会话

当前五个 toolkit 的授权／状态／工具调用经过官方 `/api/composio`，使用的是 Screenpipe cloud token；本地 `mcp:composio` 也保存该 header，不是用户自己的 Composio key。服务端不在仓库内。

还有一个与“不设账户限制”直接相关的残留：`docs/features/composio.md:77` 与前端记录了 `MAX_ACCOUNTS=5`，注释称镜像服务端限制，但服务端未核实。应判断这是不是旧运营政策并从本项目移除；不要承诺能解除第三方 Composio 套餐自身的限制。

推荐先验证用户自有 Composio 项目／key／MCP 接入是否能覆盖现有授权、多账号、alias、断开与工具调用，再确定是否需要自托管轻量适配层。本文 5–10 人日基于可利用第三方已有接入，而非重写 Composio 服务端。

迁移清理只针对本项目拥有的旧 MCP 配置与 secret；本地删除不等于云端撤销授权，用户需要清楚的撤销指引。不能无声删除所有 Composio 能力来缩短工期。

## 7. 文档、资产与发布不是收尾贴标签

### 7.1 文档分层处理

1. **现行入口重写**：根 README、App／CLI／SDK／MCP README、AGENTS／GLOSSARY、安装／开发／测试指南、`docs/features/`、隐私与数据流说明。直接描述独立产品，不再依靠「本地个人模式」「上游另一版本」解释日常功能。
2. **活跃文档站整理**：94 个 MDX 与导航逐项核；下线旧企业销售／托管功能教程，保留可用场景与第三方使用说明。`docs/mintlify/.../docs.json:125–127` 仍导航 enterprise guides；`:203–233` 是上游社区／SEO；`:235–239` 仍配置 PostHog 集成。站点埋点也要清，不只查 App 运行时遥测。
3. **修冲突而非只换名**：`connections.mdx:200` 仍说 OAuth 要 Pro；其他页面已说无产品账户，说明部分清退已做但口径未统一。46 个 MDX 命中账户／商业术语只是审查候选，不是 46 个门禁（有些谈第三方计费）。
4. **译文不冒充现行手册**：九份旧 README 译文应更新、明确归档或从入口移走；不默认投入全量九语种人工翻译。中文／英文首发手册和界面术语在本次范围。
5. **历史证据保留**：`specs/`、旧 acceptance、benchmark 日志、历史 PR 截图不做事后改名；用新的文档索引说明它们不是当前产品说明。
6. **清营销注入头**：批量去固定宣传及要求 AI 向仓库外传播的头；脚本要有 dry-run／白名单与差异复核，保留真正版权与许可，vendor 不乱动。

`docs/sdd.md:126–127` 说明现有 freshness 检查只扫 `docs/*.md`，不递归。现有 Docs CI 通过不等于本次文档清理完成。

### 7.2 本地化缓存受品牌策略影响

桌面 `scripts/i18n/config.mjs:21–24` 的 translationPolicy 写死 Screenpipe 并要求保留旧名；`prepare.mjs:137,163,171–190` 把该策略纳入 hash 与快照匹配。改品牌必须重建／审查 source identity 和 cached 快照，不能只修改 zh-CN JSON 后跳过完整性检查。

`service.mjs:18–23,128–129` 明确构建翻译请求与运行时分离。可以使用维护者自有服务生成翻译，但发布与用户启动不能依赖旧方账号；应有可复现的离线缓存路径。

### 7.3 发布管线要可独立运营

本次命中 30 条受控 workflow；至少以下 6 个直接涉及发布／站点：Release App、CLI、MCP、SDK、Browser Extension、Docs。代码静态可见：

- `.github/workflows/release-app.yml:768–769,919–920,1356–1359` 依赖签名／公证／updater 密钥，`:1744–1777` 依赖制品上传服务配置。
- `infra/release-artifact-uploader/wrangler.jsonc:3,10–11` 是旧 worker／bucket 命名；`src/index.js:30–31` 仍有 consumer／enterprise scope。
- `.github/workflows/release-cli.yml:988–1053` 发布旧 npm scope；不能假设能控制旧名称或做旧包重定向。
- `.github/workflows/release-mcp.yml:133–158` 按旧 GitHub namespace 做 Registry OIDC，另有 `.mcpb`／旧 cloud 归档路径需要核对。
- `.github/workflows/sdk-release.yml:308–341` 仍访问上游 Swift 镜像仓库；不能静默保留向旧仓推送。
- `.github/workflows/release-browser-extension.yml:88–100` 依赖 Chrome Web Store 的扩展与凭据；新 ID 与已装扩展不是无感替换。
- `docs/human-only-app-publication.md:9–33` 描述旧方 admin 网站／Clerk／enterprise 发布路径，不能当新项目可用的发布系统。

首发推荐：新仓库／命名空间、独立签名与手动批准发布、静态签名更新清单或明确手动安装路径；不复建多套餐企业后台。维护者持有发布服务账号不等于要求终端用户注册产品账号。

**旧方案需要重审**：`docs/self-hosted-update-channel.md:14–15,37–39` 建议沿用旧 key、保留官方 fallback、回滚清单自动降级。对本次彻底脱钩而言，前两项不能默认成立；自动降级也须以实际 updater／版本策略验证，不能当现成保证。新产物不得在自有源失败后回到旧官方 feed。

### 7.4 旧方 Git、模型与制品来源：单列供给脱钩

官网域名零请求不等于可以独立构建／运行。Cargo manifest 直接声明了 **8 个不同的旧方 Git 依赖仓库**：`cpal`、`eventkit-rs`、`muda`、`opf-rs`、`rusty-tesseract`、`sck-rs`、`tauri-helper`、`vad-rs-1`。这只是直接 manifest 统计，不宣称已列尽 lockfile 传递依赖。

代表证据：桌面 `src-tauri/Cargo.toml:23,159,342`；`crates/screenpipe-audio/Cargo.toml:49`；`screenpipe-redact/Cargo.toml:174,184`；`screenpipe-screen/Cargo.toml:36,89`；`packages/sdk/recorder-core/Cargo.toml:24`。

此外：

- `crates/screenpipe-audio/src/speaker/models.rs:128,134` 从旧 GitHub 仓取 speaker 模型。
- 桌面 `scripts/pre_build.js:85`、`src-tauri/build.rs:1040`、`.github/workflows/release-cli.yml:224` 从旧 Release 取 `mlx.metallib`。
- `infra/windows-dev-image/provision.ps1:225`、`scripts/dev-vm/provision.sh:74` 默认 clone 旧仓库；`infra/windows-dev-image/dispatch-autonomous.sh:89` 还带旧 pushRemote 配置。
- `packages/workflows-ui/src/confidential-verification.tsx:80` 链接旧 privacy-filter 发布记录，需区分验证证据来源和产品推广链接。

处理方式不是重写依赖：逐项核对许可／来源，固定版本与校验值；有权再分发的镜像到自有或稳定第三方源，适合随包的随包，其余找替代。**公开可读不等于当然有镜像／再分发权**。源码归属与第三方声明保留，不把来源替换伪装成自行开发。

新增独立包 **S1：3–6 人日**，只覆盖允许继续使用前提下的 manifest／lock／下载／预置／开发 VM 来源改接及必要测试；W8 仍负责发布，不重复计。若某依赖必须功能替换／重写、模型权重权利不清，暂停该项并另估，不假装 3–6 人日能包下。

W10 增加验收：阻断旧方官网和 GitHub namespace，分别在冷缓存／已预置／离线环境验证构建与运行所需来源，保留必要第三方下载；不能只靠热缓存把仍依赖旧源的版本测绿。S1 为独立工作包，合计见第 8 节表格。

## 8. 去重后的实施工作包

这些是建议的未来 SDD 切片，不是本轮创建或批准的 Tasks。

| 包 | 范围与交付 | 人日 | 前置／注意 |
|---|---|---:|---|
| W0 | 冻结目标／命名／身份／兼容与平台范围；建立残留分类、验收矩阵 | 2–3 | 权利路径是独立前提；不替用户选新名 |
| W1 | 桌面产品账号／商业提示／云会话退役，旧配置安全迁移 | 5–8 | 保留本地 API 认证；最终删除 token 前先改真实消费者 |
| W2 | CLI 产品登录、官方 Pipe 运营入口及默认安装源收口 | 3–5 | 本地 Pipe、显式导入、安全校验保留 |
| W3 | edition 双形态解耦，唯一默认与离线构建／本地化约束 | 2–4 | W1；不得放回账号页或反转隐私默认 |
| W4 | 公共身份／新数据与凭据根、macOS 权限引导与安装／handoff／自启动迁移 | 7–11 | 不是只改 bundle id；含迁移恢复单测，不含重建整个采集系统 |
| W5 | 新 CLI／npm／SDK／MCP／扩展公开身份及外部配置兼容 | 4–7 | 只迁本项目配置；无旧 namespace 控制权假设 |
| W6 | UI／图标／tray／安装资源／自捕获和音频自识别改名 | 3–5 | 有可用新资产；不含品牌创意设计 |
| W7 | 现行文档、站点、中文／英文术语与缓存、宣传头去除及反回归规则 | 4–7 | 历史与版权例外明确；不重写全量历史／九语种 |
| W8 | 自有构建发布、签名／公证接线、更新／下载／skills 来源和人工发布约束 | 5–8 | 维护者能提供自有密钥与权限；不运营托管账号后台。Cargo 源码包 LICENSE 携带修复已合入并完成 `screenpipe-cpu-features` 主线归档复验；桌面 Cargo manifest 另有 SPDX-only 可发布候选未测归档；桌面／CLI 归档、第三方 notice 与来源授权仍未闭环 |
| W9 | Windows／Linux 打包、卸载、自启动、WebView／portal 与安装升级迁移 | 5–8 | 配套 VM／桌面环境；不是只看编译通过 |
| W10 | 三平台新装／旧数据／离线／网络目的地／更新与回退的集成验收、修缺口 | 6–10 | 各包单测之外的交叉验收；保留 blocked，不假装全绿 |
| S1 | 8 个旧方直接 Git 仓、模型／metallib／开发 VM 来源解耦与固定 | 3–6 | 许可允许前提；不重写第三方功能；W10 覆盖冷缓存与阻断旧源 |
| **核心合计** | | **49–82** | OAuth／Composio 未改接前不能宣称完整交付 |
| C1 | 17 家 OAuth + MCP OAuth 改接，刷新、重新授权、真连回归 | 14–24 | 接入方式先验证；第三方审批不保证日期 |
| C2 | Composio 自有接入与多账号／MCP 状态迁移 | 5–10 | 保留现有能力；适配层可行性先验证 |
| **完整合计** | | **68–116** | 不含法务／历史许可重建与额外后端 |

### 实施顺序

1. 权利基础与目标边界先定；新名字未定不阻塞纯商业残留盘点与规格设计。
2. C1／C2 先做接入可行性验证，同时制定 W4 迁移合同。它们是最大的不确定性来源，不拖到最后。
3. W1／W2 去旧账号入口；C1／C2 替换消费者后才最终删除旧云 token 管线。中间分支可开发，**不能把连接被掐断的半成品当完整首发**。
4. W3 把唯一行为固化；W4／W5 建立新默认身份和迁移，再 W6／W7 做品牌与文档。
5. W8／W9 接通独立制品与三平台安装，W10 验收。
6. 内部 crate／目录改名如需要，另一个机械且可审阅的切片；只保留文档化的兼容层和合法署名／历史例外。

不建议把所有项塞进一个 spec／一个 PR。也不建议先把 5,353 个文件的字符串改完，再查哪些功能坏了。

## 9. 必须通过的最终验收

| 场景 | 通过条件 |
|---|---|
| 新装、不含产品账号、断网 | 本地采集／查询／时间线可用；模型已预置时本地 AI 可用；远程 Provider 离线明确失败而非偷偷回云 |
| 普通 release 构建 | 不设置任何 LOCAL_EDITION flag，行为仍是唯一无产品账号版本；cached 文案可离线装载 |
| 旧配置／旧产品 token | 不请求 `/api/user`、不恢复官方轮询／refresh、不弹产品登录／升级；用户 BYOK 和第三方凭据不误删 |
| 网络目的地 | 新装／重启／静置／点击连接／商店／更新／反馈／旧队列恢复均不访问旧运营方；测试逐项记录目的地，不把全部联网禁掉 |
| 17 家 OAuth／MCP OAuth | 按选定接入可授权、兑换、刷新、过期重连、撤销；无法支持的诚实标注，不保留隐式官方 fallback |
| Composio | 不需产品 token，改用用户自有接入；多账号／alias／断开／MCP 调用正常；旧配置可识别迁移 |
| 迁移 | 默认／自定义目录、大数据量、WAL、中断、低盘、加密开启／拒绝访问、损坏／缺失旧目录均有可恢复行为 |
| 权限与身份 | 新 identifier／证书的 OS 授权引导有效；不绕过权限；旧自启动不会双开；自录制和会议检测不误判自身 |
| 新旧程序与卸载 | 即使不承诺同时运行，也必须防端口／DB 双 writer、错误 handoff、旧卸载删除新数据；共存若是承诺则另做完整矩阵 |
| 对外接口 | 新 CLI／npm／MCP／SDK／扩展可用；旧别名与 header 按兼容合同处理；不覆盖外部 Agent 的其他配置 |
| 安装更新／回退 | 新签名／新源验证有效；无产品 Bearer；自有源失败不回官方；旧→新安装与二次更新分别测 |
| 文案文档 | 产品入口不出现 local edition、产品登录／套餐／旧销售链接；历史、许可、迁移白名单中的旧名允许存在 |
| 隐私与持久化 | OS 权限、暂停／过滤、PII 释放、本地 API auth、SQLite 单 writer、真实低盘与完整性保护全部保留 |

平台不能只用前端 mock 代替：macOS 签名真机覆盖 Apple Silicon，Intel 若发行则补测；Windows 在项目准备的 VM 上测安装／卸载／自启动；Linux 至少对实际发行的包和 X11／Wayland 路径验收。具体最低 OS 版本随发行策略冻结，不在评估中凭空扩张支持承诺。

## 10. 已有验证入口与本轮验证边界

实施时可复用的入口（本轮没有执行这些产品测试）：

```sh
# 仓库根：普通 Rust 模块测试，按实际触及模块收窄
cargo test -p screenpipe-engine --lib cli_reminder
bun test .github/scripts/release-workflows.test.ts
node docs/mintlify/validate-docs.mjs
bun scripts/check-doc-freshness.ts --check

# apps/screenpipe-app-tauri：原生必须走项目封装
bun run test:vitest
bun run test:bun
bun run test:tauri updates
bun run bindings:check
bun run e2e:coverage:check

# packages/screenpipe-mcp
bun run test
bun run verify:pack

# packages/sdk
bun run test
```

- 以上是现有入口清单，不是所有命令都适用于每个切片，也不宣称当前全通过。release-workflows 有平台相关 shell 测试，需相应 runner。
- 未来具体 spec 必须写精确过滤与 fixture，按 AGENTS 要求执行；不对桌面 `src-tauri` 裸跑 Cargo，不跑全仓 49 万行全量原生测试。
- 本轮已执行：固定基线 Git 状态／历史／diff 读取，源码与配置检查，统计脚本纯函数自检、完整固定提交扫描，报告内引用／数字一致性检查。实际结果记录于本目录 `checks.md`。

## 11. 尚需决定但本轮不阻塞的输入

1. 新产品名、CLI／npm scope、反向域名 identifier、URL scheme、项目仓库与自有联络渠道。
2. 使用／分发／再许可的权利路径；是否需要从历史 MIT 基线重新建立代码来源。
3. 首发平台／架构、是否承诺新旧同时运行、beta／dev 通道是否都首发。
4. 旧数据与自定义目录迁移方式、是否允许大库复制、旧凭据接管与回滚策略。
5. 第三方连接采用用户自带 client／PKCE／自选 relay 的哪些组合；Composio 的用户自有接入形态。
6. 新签名密钥与证书由谁持有；首发静态更新还是手动安装、发布需谁批准。
7. 内部 crate／目录立即改名还是下一切片；旧 env／深链等兼容保留范围和退出时点。

最终口径：**没有产品账号限制是行为合同；不用旧商业品牌是身份合同；不经旧运营方是依赖合同；有权使用和分发代码是权利合同。四件事都解决，才叫这次完整 rebrand。**
