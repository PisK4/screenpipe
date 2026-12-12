# 完整品牌重塑与旧商业产品脱钩：工作量评估

> 阅读顺序：先读 **2026-12-12 范围收敛**，再读各历史补记。以下固定基线的未完成项、行号和人日不是当前执行队列；历史正文保留，不随范围变化改写。

## 2026-12-12 范围收敛：不再把全面供给自主化当作 Rebrand 前提

用户重申原目标是移除商业内容与限制，不让工具受原项目方控制，并要求收敛偏离任务。SDD141 已按此停止扩展：模型／Git 依赖全面换源与权利审查、MCP 全客户端统一和四平台随包等未完工作移出本轮；第三方资源可以沿用上游获取途径，H 安装／更新自有渠道继续暂缓。已合入代码与安全保护保留，不为清单清零继续实现。

普通 Connector OAuth 的旧 broker 确实仍是运行服务依赖，但不再要求本轮完成 17 家供应商注册及授权；单独留账，实际需要某 provider 时再推进，不能称已完全独立。许可限制（包括第三方 CC BY-NC）、已改路径的真实回归风险和 140 的未验记录不会因收敛消失，也不据此声称整体 Rebrand 通过或可发布。

当前处置以 [141 spec](../../../specs/141-rebrand-cd/spec.md#当前范围与停止条件2026-12-12优先于下方原规划)、[任务表](../../../specs/141-rebrand-cd/tasks.md#当前处置2026-12-12)和[验收追加记录](../../../specs/141-rebrand-cd/acceptance.md#rebrand-目标复核与范围收敛2026-12-12)为准，不再用原 C／D／H／I 全清单估算本轮剩余开发。

## 2026-12-03 现状补记：实现已合入，不等于整体验收完成

本补记固定产品基线为 `f928bab7f4f9d297081f80024f34e9909774b18d`，评估分支输入为 `4f4af3f2565f295ac90bb1ee3fa8f64ad748c0ef`。下方 2026-12-01 更新仍固定在 `8e988da80`；不能继续把其中已被 SDD140 删除的消费者列为现存待实现项，也不能用旧的 **59–98 人日／含预留 71–118 人日**充当当前剩余估时。本轮没有重新估时。

| 工作面 | 本次核对的状态 | 不能据此宣称 |
|---|---|---|
| A／B 主实现 | SDD140 主实现 `458287c07` 已经由 `1c9c36d13` 合入；Provider 错误处理 `6e951d1e6`、CI 清理 `6708cb007` 及 CLI／Pipe 局部证据 `cc0d6af43`／`25bcaa198` 均为产品基线祖先 | 不能因旧 feature 分支指针尚在就重复合并，也不能说 A／B 整体验收通过 |
| SDD140 验收 | [任务表](../../../specs/140-rebrand-ab-cleanup/tasks.md)的 T020、T021 仍为 `[ ]`；局部结果与限制见[验收记录](../../../specs/140-rebrand-ab-cleanup/acceptance.md) | 授权持续写入／查询、完整故障与认证矩阵、完整合成档案升级／撤回和三平台运行验收尚未整体闭环，FR／SC 未整体验收 |
| 截图首帧修复 | `fix/screenshot-first-frame-stall@aed6bd3fc` 尚未合入；隔离五项回归通过，`9efc51e34` 上官方离线 `test:tauri --offline --locked --no-run` 最终 exit 0，收据摘要见[本轮证据](evidence/refresh-f928bab7f.json) | 仅编译／链接不等于执行 App；不能证明旧 App 恢复、安装预检解除或 T020／T021 完成 |
| C／D | 另一会话维护 `feature/rebrand-cd` 的 SDD141 规划；核对时该分支仍在产品基线，规格目录未跟踪，未开始产品实现 | 不作为已合入规格或已落地能力；本分支不修改该 worktree |
| E／F | 最终公开身份与真实数据／凭据迁移仍为后续工作；本轮未执行改名、迁移或真实解密 | 不将旧合同当作已实现，也不从其他草案推定许可、身份或实际迁移授权 |
| G | SDD140 T018 的范围分类不能代替全仓现行门禁；下述词典仅重跑盘点，N1 权限合同与 N3 checker 的当前实现未在本轮重新验收 | 旧 N3 的 57 项失败保留原基线；未重跑，不改记为当前失败数或通过 |
| H／I | 自有更新／签名／回退闭环、三平台最终产物和许可／notice 仍沿用待核实边界；本轮未重跑许可检查或检查发布控制权 | 旧随包检查、MIT 声明及本机仅编译均不能证明最终发布物或来源权利已通过 |

**历史证据链接不是当前功能入口。** 合成候选树检查了本目录 148 个相对文件链接：137 个在候选树存在；11 处引用（9 个不同路径）只在 `8e988da80` 存在，属于该历史更新引用的已删除源码；两边都不存在的为 0。首次检查错误截断 `app/(main)/home/page.tsx`，形成 1 个假阳性，已用平衡括号解析纠正。历史链接与行号应通过 `git show 8e988da80:<仓库相对路径>` 阅读，不为当前文件删除重写旧调查。此检查不验证锚点、引用语义或其他文档范围；[v2 收据](evidence/relative-links-v2-f928bab7f.json)保留原错误收据的哈希与纠正说明。

**当前词典扫描仍不是缺陷清单。** 沿用未修改的 `trace_scan.py`，固定 `f928bab7f` 扫描 3,891 文件。白名单外“文件／命中行”为 account 46／80、plan 68／215、hosted_ai 147／613、managed 85／255、edition 12／20、telemetry 29／55、header 2,566／2,586；逐文件分类见[归档 JSON](evidence/trace-f928bab7f.json)。组间重叠，测试分类是启发式，命中包含防复活断言、历史兼容锚点和第三方术语；本轮未逐条判定其可达性，不把命中数当作剩余产品缺陷，也不为清零删安全边界或扩大白名单。有命中仍 exit 0，不能作为 CI 清理门禁通过。

本轮仅收口评估、固定证据与状态区分；原基线 inventory／trace 已逐字节复现，命令、哈希、未执行范围见 [checks.md](checks.md)及[复核收据](evidence/refresh-f928bab7f.json)。无产品改动，不合并、不安装、不操作已安装 App、不读取真实录制或凭据、不 push；其他 worktree 与主 checkout 的未跟踪研究文档保持原样。

## 2026-12-01 更新：唯一社区开源版本、残留清理与整体改名

### 时间线先行：旧评估为什么刚提交就过时

以下时间均为 Git 提交时间（UTC+08:00），不是文件名中的评估日期：

| 时间 | 提交／事件 | 对本次评估的影响 |
|---|---|---|
| 2026-12-01 09:27:58 | `138234646` 合入 `137-remove-local-edition` 首批实施 | 部分默认值在旧更新段落地前已改变，不能仅按旧调查行号判断 |
| 2026-12-01 11:55:44 | `42c739291` 提交上一版更新段 | 其真实父提交为 `abd95b011cd05fca752363e63295c38c3a28fc89`；文中核对的 `6fb76d260` 不是落地点 |
| 2026-12-01 11:56:46 | `7daa9ef9f` 合入 137 剩余实施 | 距上一条仅 **1 分 2 秒**；删除 edition 构建分流、旧模块及相关设置，直接使 A 包过时 |
| 本次固定复核 | `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6` | 以下更新段的源码、盘点与扫描统一采用此基线，不把未来 HEAD 当作同一证据时点 |

旧调查基线为 `d40a77e1f050fafc700dafbad5d17beea175a80f`。它到 `6fb76d260` 之间仅有 4 份审计文档变更这一结论，本身不代表旧更新段真正提交时的状态；`6fb76d260..abd95b011` 之间另有 6 个合并、11 个产品源码／测试文件变化（另有 `specs/` 规格变更）。旧版 115 处源码行号引用在本次基线上有 **22 处对不上：7 处仅挪位，15 处内容变化或文件删除**，不是全部引用失效。本次替换过时证据并校正其余行号；下方历史快照保持原样。

### 目标与证据时点

**最终只保留一个社区开源版本，之后整体重命名；新名称尚未确定。** 不再有产品账户、本地版／个人版／企业版之分，也不保留产品套餐、额度或托管付费门禁。清理范围不止界面入口：现行代码中的旧账户链、死组件、退役兼容分支、误导性注释、测试名称和默认值也要收口，避免后续 agent 把它们当作当前产品能力。

本地采集、录制、保存、搜索、时间线、内置 AI、用户自选 Provider 以及 HTTP／CLI／SDK／MCP／Pipe 核心能力继续保留。“没有产品限制”不等于绕过 OS 授权、用户暂停／过滤、PII 释放规则、本地 API 认证、第三方服务规则或磁盘保护。

- 代码与统计证据基线统一为 `8e988da80`；证据已纳入本目录 `evidence/`，复跑命令见 [checks.md](checks.md)。
- [账户清退分态台账](../../fork-audit/account-retirement-status-ledger-2026-11-30.md)仍按其声明的 `d40a77e1f` 阅读，可交叉核对历史“已合入／仅分支／仅登记／blocked／not-run”，不将其旧边界凌驾于本次目标。
- 本轮只修订 `docs/rebrand/` 的调研、证据和检查记录并本地提交；不修改产品代码、根 README／GLOSSARY、137 规格或其他审计台账，不执行真实改名、数据迁移、安装、推送或发布。

### 已完成，不重复计入剩余工程量

| 范围 | 已完成 | 仍需明确的边界 |
|---|---|---|
| 134／`e3f8e9876` | 产品账户主入口、CLI `login`／`whoami`、旧 hosted Agent 默认入口退役；Pipe 保留用户模型；Composio 改用用户自有 consumer MCP | Pipe Store／CLI publish 仍消费旧 token；`logout` 尚存，但按本次目标应随账户链删除，不再作为保留功能。Composio SC-005 的真实连接、重启、只读调用和撤权仍 blocked |
| 135／`9cbecd8f8` | 手动更新及指定版本回退不再注入产品 Bearer，不再通过 401／403 恢复产品登录 | feed、签名公钥及 rollback 来源仍未自主化；真实签名安装、跨平台及长跑 not-run |
| 137／`7daa9ef9f`，含 `c79a787da` | 删除 `SCREENPIPE_LOCAL_EDITION` 构建／默认分流及前后端旧模块；首次语言统一为 `system`；整体删除 `analyticsEnabled`／`analyticsId` 与 `uiLocalizationEnabled` | 不再估算已删除的分流；FR-010、SC-005 和代码回退仍 not-run；残余叙述、测试名称和企业 flavor 归 A |
| `648c0902e`／`508af576c` | MIT 切换、Cargo 包 LICENSE 携带及 CLI／MCP SPDX 修复完成 | 已完成部分不重估；CLI／桌面发布物随包许可、第三方 notice 与来源权利尚未闭环，另归 I |

更早已承接的 007、026–037 退役也不重新计价；代码合入不等于其中 blocked／not-run 的产品验收已通过。内置 AI／BYOK 保留，不意味着恢复旧账户额度、代付或强制托管云。C167 等静态复核提交是审计记录，也不能算作 Rebrand 产品功能完成。

**已完成项的复核依据：**

- 134 的产品提交 `fe5a389f4`、`5a8f3076a`、`33f000ae7`、`fb2a2ec1e`、`b90bf4bc2` 均为调查基线的祖先；是否合入按 Git 判断，不沿用验收文档写作当时的“尚未合入”措辞。
- [`apps/screenpipe-app-tauri/lib/auth-guard.tsx`](../../../apps/screenpipe-app-tauri/lib/auth-guard.tsx):170、230：`cloudAccountEnabled = false`，账户路径早退。
- [`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`](../../../apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx):1640：`loadUser` 返回账户退休错误。该结论不代表旧 token 的所有下游消费者都已删除，见 B 包。
- [`apps/screenpipe-app-tauri/lib/composio.ts`](../../../apps/screenpipe-app-tauri/lib/composio.ts):7、62–87：直接使用 consumer MCP endpoint，校验用户自有 key、探测成功后保存。
- [`specs/134-composio-account-decoupling/acceptance.md`](../../../specs/134-composio-account-decoupling/acceptance.md):136–142：明确区分 local／mock passed 与 live blocked；实际 consumer、重启、只读工具调用和撤权不能由 mock 结果代替。
- [`apps/screenpipe-app-tauri/src-tauri/src/updates.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/updates.rs):1484–1486、1548–1557：401／403 的冷却及失败／重试事件不是恢复产品登录；来源和真实发布验收仍另见 H 包。

- [`specs/137-remove-local-edition/acceptance.md`](../../../specs/137-remove-local-edition/acceptance.md):66、95、106：代码回退、FR-010、SC-005 均未执行；该验收中的 `system/true` 和显式 false 记录是分阶段证据，不能据此恢复后来已删除的本地化开关。SC-004 另记录全量前端测试 6470 passed／2 failed（既有基线失败），本轮未复跑。

以下证据路径均相对仓库根目录，链接可从本文打开；行号按上方固定代码基线读取，不表示对未来 HEAD 持续有效。它们是本次调研的代表性调用链证据，不是已经生成的实施任务清单或全量改名文件表。

### 重命名决策清单：必须改的是项目身份，不是所有历史字面量

已确定的是“项目会整体改名”；以下具体目标值仍未提供。规划使用“新产品名／新命名空间”等描述，不替用户选名，不先发布一个过渡品牌，也不把旧名假装成新名。

| 决策面 | 当前决策状态 | 涉及范围及前置关系 |
|---|---|---|
| 产品显示名、品牌 slug、图标与界面术语 | 改名已定；新值／资产未定 | 桌面、托盘、通知、安装资源、现行用户文档；E 包 |
| 仓库／组织、网站／文档域名及支持渠道 | 目标未定；控制权未验证 | 默认来源、反馈／changelog、发布 workflow、registry 归属；D／E／H 包 |
| bundle identifier、dev／beta 身份、可执行文件和系统安装／自启动名称 | 目标未定 | 单实例、OS 授权、签名、安装／卸载、handoff；E／F／H 包，不能只改 `productName` |
| CLI bin、npm scope／包名、第一方公开 Cargo 包与 SDK import 名 | 目标未定；可用性未验证 | 公开命令、依赖解析、平台包、构建与发布；E 包 |
| URL scheme、MCP serverInfo／配置 key／resource URI、SDK 事件通道 | 目标未定 | 深链、外部 Agent、通用 MCP OAuth 回调；C／E／F 包，正式注册使用最终身份 |
| 对外环境变量前缀、配置键及扩展 storage key | 目标未定；迁移规则待设计 | E／F 包；可破坏旧接口，但用户已保存的设置和配对凭据不能直接丢弃 |
| 默认数据根、Tauri 应用目录、keychain service／account 等持久化身份 | 目标未定；安全迁移是必需项 | F／H 包；旧值只作为受控迁移输入，不能用空 DB／空 store／新 key 掩盖迁移失败 |
| 更新通道、feed、制品位置、签名主体与证书／密钥归属 | 目标未定；权限未验证 | D／E／H 包；必须由新项目控制，不默认继承旧方密钥或回退旧 feed |
| 私有 crate／模块、纯内部源码目录 | 不默认要求全部机械改名；具体范围待后续冻结 | 与公开 Cargo／包身份区分；按运行用途分类，不为字符串清零搬动全仓 |

公开命令、包名、协议和旧 API 合同允许破坏式更改，**不要求永久保留旧命令、双 scheme 或旧公开包名**。旧配置和旧存储标识可以作为有界、可审计的一次性迁移输入。自录屏过滤、搜索排除自身、会议音频自识别需要在迁移窗口识别新旧身份并设退役点，这是正确性要求，不是永久公开兼容承诺。

品牌本身不要求更换没有命名冲突的 HTTP 路由、端口或业务数据格式；是否改动应由实际身份耦合决定。版权、来源说明、第三方名字、历史 SQL migrations、固定 specs／验收证据不因项目改名被重写。

### 名称未定时能做什么，哪些必须等最终身份

| 可以先做，不被取名阻塞 | 最终值确定后再接入／执行 |
|---|---|
| 137 后的 edition 叙述／测试名、企业分流和遥测空壳清理；离线语言资源校验；现有设置保护 | 新产品名、identifier、可执行文件、包名与 scheme 的实际替换及发布 |
| 旧商业入口和真实 token 消费者清理；保留本地 Pipe／显式导入；N1／N2／N3 收口 | OAuth 应用／回调 URI、深链注册和用户重新授权切换 |
| 各 OAuth provider 可行路径、测试夹具、默认供给自主化及控制权盘点 | 最终 feed／制品地址、签名身份、自启动和安装身份切换 |
| 数据清单、备份／恢复合同、迁移器逻辑与测试数据验证 | 真实用户数据根／凭据命名空间迁移，以及最终签名产物的解密／升级验收 |

**先冻结最终身份，再执行真实迁移与正式授权注册。** 迁移合同和实现准备可以先做，但不先搬一次用户库、之后改名再搬一次；不使用过渡 scheme 注册后又让用户重复授权。优先复用已有身份配置入口，确有重复时才收口，不为以后可能再次改名新建品牌框架。

### 详细调查：剩余工作与源码证据

#### A. 137 后的版本痕迹、企业分流与默认策略收尾

**已完成的机制不再重做。** 137 已删除 edition 分流及前后端旧模块，不能继续引用已删除文件作为现存调用链。首次语言已统一为 `system`，`analyticsEnabled`／`analyticsId` 与 `uiLocalizationEnabled` 已整体删除；上一版“新安装默认不启用遥测”的建议作废，不重建这些设置。未知旧键不再参与行为，不能借清理之名覆盖语言、暂停／过滤、PII 或用户凭据。

**仍需处理的现行痕迹：**

- [`README.md`](../../../README.md):1、48 与 [`GLOSSARY.md`](../../../GLOSSARY.md):13–23：仍有“本地个人版”及与受管版对举的产品定义。137 已删三条 edition 构建命令，不代表标题和受管模式说明也已删除。
- [`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`](../../../apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx):394–396、[`apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.ts`](../../../apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.ts):221 与 [`apps/screenpipe-app-tauri/e2e/helpers/test-utils.ts`](../../../apps/screenpipe-app-tauri/e2e/helpers/test-utils.ts):77：注释还说 local edition 默认 `zh-CN`。两处 E2E helper 已显式固定 `uiLocale: "en"`；这是过时注释，不据此断言测试会失败。
- [`apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts`](../../../apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts)、[`apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts`](../../../apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts)、[`apps/screenpipe-app-tauri/e2e/COVERAGE.md`](../../../apps/screenpipe-app-tauri/e2e/COVERAGE.md):174 与 [`apps/screenpipe-app-tauri/e2e/coverage-map.json`](../../../apps/screenpipe-app-tauri/e2e/coverage-map.json):3234：测试文件名及覆盖映射需一起改，不能只改断言文字。
- [`.github/actions/setup-persistent-linux-cache/action.yml`](../../../.github/actions/setup-persistent-linux-cache/action.yml):26 与 [`.github/workflows/release-app.yml`](../../../.github/workflows/release-app.yml):311、328：CI 仍使用 `SCREENPIPE_RELEASE_FLAVOR` 的 `consumer|enterprise` 合同。运行时代码已无 `is_enterprise`／`isEnterprise`／`ENTERPRISE_BUILD`／`cfg(enterprise)`／`isManaged` 命中，不能把 CI 残留描述成仍有运行时企业门禁。
- [`crates/screenpipe-config/src/recording.rs`](../../../crates/screenpipe-config/src/recording.rs):670、[`apps/screenpipe-app-tauri/src-tauri/src/store.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/store.rs):2445、[`apps/screenpipe-app-tauri/src-tauri/src/recording/recovery_log.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/recording/recovery_log.rs):13 与 [`apps/screenpipe-app-tauri/src-tauri/src/deep_link.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/deep_link.rs):76：企业注释、事件名和 scheme 夹具仍需分类清理。
- [`apps/screenpipe-workflows-web/README.md`](../../../apps/screenpipe-workflows-web/README.md):5–7、[`apps/screenpipe-workflows-web/app/enterprise-preview/page.tsx`](../../../apps/screenpipe-workflows-web/app/enterprise-preview/page.tsx):8 与 [`packages/workflows-ui/src/model.ts`](../../../packages/workflows-ui/src/model.ts):41：旧已认证宿主、enterprise preview 和 team／organization scope 合同需判断保留或移除，不能把本地 workflow／用户产物随预览一并删除。

**必须保留的正常行为：** [`apps/screenpipe-app-tauri/src-tauri/src/store.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/store.rs):2021 是 `ui_locale: "system"`；[`apps/screenpipe-app-tauri/lib/i18n/provider.tsx`](../../../apps/screenpipe-app-tauri/lib/i18n/provider.tsx):24、46–48 使用本地 loader、`runtimeUrl: null` 和可用语言资源。**不能误报 App 运行时在线请求翻译。** [`apps/screenpipe-app-tauri/scripts/i18n/config.mjs`](../../../apps/screenpipe-app-tauri/scripts/i18n/config.mjs):10–24 与 [`apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs`](../../../apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs):135–176、184–204 的 `off`／`cached`／`generate` 是翻译资源模式，不是产品版本；改品牌文字后仍须重生成离线快照并核对 hash。

[`apps/screenpipe-app-tauri/scripts/build-frontend.js`](../../../apps/screenpipe-app-tauri/scripts/build-frontend.js):76 和 [`apps/screenpipe-app-tauri/scripts/install-local-macos.ts`](../../../apps/screenpipe-app-tauri/scripts/install-local-macos.ts):72–73 只排除／剥离继承的旧 edition 环境变量，配套负向测试也不代表有效分流。短期例外须记录用途、范围和退役点，最终不能留下让 agent 误判为双版本的现行说明。

**完成门禁。** 单一产品策略、现行术语／测试名／CI flavor 一致；遥测空壳和 PostHog 远控 flag 注释一起收口，包括 [`apps/screenpipe-app-tauri/lib/acp-rollout.ts`](../../../apps/screenpipe-app-tauri/lib/acp-rollout.ts):12 与 [`apps/screenpipe-app-tauri/lib/utils/agent-appearance.ts`](../../../apps/screenpipe-app-tauri/lib/utils/agent-appearance.ts):29–33、145 的 adapter flag 合同。用户 PostHog／Sentry 连接器不是本产品遥测，不应删除；唯一版本也不等于只保留中文。137 未跑的安全／核心功能／回退验证继续列门禁，不重复计作分流实现。

#### B. 清掉整条账户、套餐、托管 AI 与旧运营链

**主入口退役不等于清干净。** 目前既有真实消费者，也有早退分支、死组件、默认值和退役兼容残留。按本次目标，应删除产品账户与限制的整条链，而非继续加“已退役”解释或保留专门的旧账号清理功能；也不能把所有命中都说成仍在生产运行。

**账户／凭据链：**

- [`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`](../../../apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx):978 起的 `hydrateCloudToken`、[`apps/screenpipe-app-tauri/src-tauri/src/commands.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/commands.rs):491–504 的 `get_cloud_token`，以及 [`apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs) 的 cache／plaintext migration 仍相互接线；同时清理 Tauri 命令、调用方、mock、绑定和测试。
- [`apps/screenpipe-app-tauri/src-tauri/src/main.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/main.rs):668–683、[`apps/screenpipe-app-tauri/src-tauri/src/recording.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/recording.rs):223–229 与 [`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/server_core.rs):344–350：cloud token 从启动迁移延伸到录制／服务状态；`config.rs`、`server.rs` 和 `store.rs` 的字段、初始化和保存路径不能漏删。
- [`apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs):161–172、204–220 与 [`apps/screenpipe-app-tauri/lib/workflows/agent-runner.ts`](../../../apps/screenpipe-app-tauri/lib/workflows/agent-runner.ts):51–53：仍有 cloud token／`cloudAuthAvailable` 和“Sign in to Screenpipe”路径；替换为本地／用户 Provider 合同，不删除内置 AI 或 workflow。
- [`crates/screenpipe-engine/src/auth_key.rs`](../../../crates/screenpipe-engine/src/auth_key.rs):467–541 的 `resolve_cloud_token`／`set_cloud_token`／`clear_cloud_token`／`find_cloud_token`，[`crates/screenpipe-engine/src/cli/mod.rs`](../../../crates/screenpipe-engine/src/cli/mod.rs):1288–1299 的旧用户回填及 [`crates/screenpipe-engine/src/cli/login.rs`](../../../crates/screenpipe-engine/src/cli/login.rs):42 的 `logout` 应随消费者退役；同一 `auth_key.rs`:22–245 的本地 `api_auth` 必须保留。
- [`apps/screenpipe-app-tauri/lib/auth-guard.tsx`](../../../apps/screenpipe-app-tauri/lib/auth-guard.tsx):170、230 的账户早退不代表代码已清除；[`apps/screenpipe-app-tauri/app/overlay/page.tsx`](../../../apps/screenpipe-app-tauri/app/overlay/page.tsx):256 仍挂载 `LoginDialog`，[`apps/screenpipe-app-tauri/lib/workflows/desktop-platform.ts`](../../../apps/screenpipe-app-tauri/lib/workflows/desktop-platform.ts):187 仍调用登录窗口。死的账户组件、账户测试、mock 与退役提示应按调用链删除，不以返回固定 false 代替。

**套餐／额度与托管 AI 残留：**

- [`apps/screenpipe-app-tauri/lib/chat/quota-errors.ts`](../../../apps/screenpipe-app-tauri/lib/chat/quota-errors.ts):61 的 `trial_cost_limit_exceeded` 仍被 activity-ledger、Pi 事件、daily-summary、brain-overview 等 6 个现行文件引用；[`apps/screenpipe-app-tauri/lib/chat/provider-errors.ts`](../../../apps/screenpipe-app-tauri/lib/chat/provider-errors.ts):466 的 `free_plan_hosted_background_disabled`、[`apps/screenpipe-app-tauri/lib/auth-guard.tsx`](../../../apps/screenpipe-app-tauri/lib/auth-guard.tsx):145 的 entitlement 403、[`apps/screenpipe-app-tauri/app/onboarding/page.tsx`](../../../apps/screenpipe-app-tauri/app/onboarding/page.tsx):213 的 trial-activation 映射和 [`apps/screenpipe-app-tauri/lib/web-url.ts`](../../../apps/screenpipe-app-tauri/lib/web-url.ts):6–24 的 auth／entitlement／billing 描述都要清理。用户 Provider 自身的限流／余额错误仍须正确显示，不能机械删除通用错误处理。
- [`crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md`](../../../crates/screenpipe-core/assets/pipes/meeting-summary/pipe.md):4–6 与 [`crates/screenpipe-core/assets/pipes/speaker-reconciliation/pipe.md`](../../../crates/screenpipe-core/assets/pipes/speaker-reconciliation/pipe.md):5 仍含 `screenpipe-cloud`；[`crates/screenpipe-core/src/pipes/builtin_migrations.rs`](../../../crates/screenpipe-core/src/pipes/builtin_migrations.rs):87 的 `PRESET_CHAIN_ANCHOR`、[`crates/screenpipe-core/src/pipes/mod.rs`](../../../crates/screenpipe-core/src/pipes/mod.rs):2158、2232 及 [`crates/screenpipe-engine/src/cli/agents.rs`](../../../crates/screenpipe-engine/src/cli/agents.rs):52 的 retired 路径，需与内置模板、迁移和测试一起收口。
- [`crates/screenpipe-audio/src/core/engine.rs`](../../../crates/screenpipe-audio/src/core/engine.rs):45 的旧云值回落、[`apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx`](../../../apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx):270 的隐藏开关，以及 [`apps/screenpipe-app-tauri/components/chat/standalone/private-model-verification.tsx`](../../../apps/screenpipe-app-tauri/components/chat/standalone/private-model-verification.tsx):13 的 enclave 验证均属于兼容／默认值／UI 残留证据，**不证明托管服务仍可运行**。`tinfoil` 依赖主要由测试／eval 消费，须查明调用方再删，不冒称它是生产执行链。

**Pipe Store 与运营仍有真实入口：**

- [`crates/screenpipe-engine/src/routes/pipe_store.rs`](../../../crates/screenpipe-engine/src/routes/pipe_store.rs):30–32、220–236、306–308：旧 `api_base`、目录／代理、安装统计，publish／review 仍消费产品 Bearer；[`crates/screenpipe-engine/src/cli/mod.rs`](../../../crates/screenpipe-engine/src/cli/mod.rs):312 默认安装指向旧 `start.json`；[`crates/screenpipe-engine/src/cli/pipe.rs`](../../../crates/screenpipe-engine/src/cli/pipe.rs):217–219、434–436 仍提示已退役的 `screenpipe login`。
- [`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx`](../../../apps/screenpipe-app-tauri/components/settings/pipes-section.tsx):1508–1512 与 [`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`](../../../apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx):677：自动更新仍挂载且默认开启。遵守 U06 Pipe Store 保留定案：保留本地创建／运行、显式文件／URL 导入及必要共享安装路径；清掉官方商业目录／代理、计数、publish／review／status 和隐式官方更新，不重建商城，也不将 U06 误读为必须保留旧商业服务。
- [`apps/screenpipe-app-tauri/components/changelog-dialog.tsx`](../../../apps/screenpipe-app-tauri/components/changelog-dialog.tsx):27–31、97，及 [`apps/screenpipe-app-tauri/components/settings/feedback-section.tsx`](../../../apps/screenpipe-app-tauri/components/settings/feedback-section.tsx):92、111、149、207：旧 changelog、问卷、文档和 ideas 入口；[`apps/screenpipe-app-tauri/app/(main)/home/page.tsx`](../../../apps/screenpipe-app-tauri/app/(main)/home/page.tsx):1090 与 overlay 仍挂载相应 UI。改为新项目受控入口或明确移除，不能凭旧注释判断不可达。

**删除与保留边界。** 保留本地 `api_auth`、Provider key、用户第三方 OAuth、系统权限、暂停／过滤／PII、`sync_uuid` schema、`skills.rs` 的 localhost MCP 接线，以及 S09／C08／C01 和 U06 已有定案；其中 C01 broker 暂留只是过渡，退出门禁见 C。旧产品 token 默认按未知旧键不再读取，不为它新建长期清理代码；确有必要时，仅允许一次有界、集中、可审计的旧值兜底，不能迁入新产品身份、保留账户链或触碰其他凭据。

**完成门禁。** 真实消费者、死代码、注释、文件名、测试／eval 与默认配置成套收口；N2 错误处理计入本包。`evals/coding-agent/cases.json` 等账户／套餐样例须判定为现行用例还是固定历史夹具，后者显式归档而非改写历史；此项尚未逐例定案。白名单外扫描门禁见 G，不以“主入口已隐藏”代替完成。

#### C. 普通 OAuth、MCP 回调与 Composio 分开收口

**普通连接器仍依赖旧 broker。** 调查基线中 17／17 普通 OAuth provider 的 code exchange／refresh 仍走旧服务；其中 Calendly、QuickBooks、Slack、Zendesk、Zoom 五家还硬编码旧 HTTPS callback。其余采用 localhost callback 的连接器也不能因此认定已独立，因为交换和刷新仍使用 broker。

- 五处硬编码回调分别在 [`crates/screenpipe-connect/src/connections/calendly.rs`](../../../crates/screenpipe-connect/src/connections/calendly.rs):19、[`quickbooks.rs`](../../../crates/screenpipe-connect/src/connections/quickbooks.rs):35、[`slack.rs`](../../../crates/screenpipe-connect/src/connections/slack.rs):25、[`zendesk.rs`](../../../crates/screenpipe-connect/src/connections/zendesk.rs):34 与 [`zoom.rs`](../../../crates/screenpipe-connect/src/connections/zoom.rs):45；不在公共 `oauth.rs` 的 provider 定义中。
- [`crates/screenpipe-connect/src/oauth.rs`](../../../crates/screenpipe-connect/src/oauth.rs):1233：`EXCHANGE_PROXY_URL` 常量。
- [`crates/screenpipe-connect/src/oauth.rs`](../../../crates/screenpipe-connect/src/oauth.rs):2454–2475、1025–1066：普通授权交换与刷新实际请求路径。

**MCP OAuth 不同。** token exchange／refresh 本身直连 provider 的 `token_endpoint`；带 scheme 的回调分支才依赖旧 relay，无 scheme 分支使用 localhost。应修相应回调／身份路径，不能把所有 MCP token 误报成经过普通 OAuth broker。

- [`crates/screenpipe-engine/src/mcp_servers_api.rs`](../../../crates/screenpipe-engine/src/mcp_servers_api.rs):715–725：带 scheme 与 localhost 回调分支。
- [`crates/screenpipe-engine/src/mcp_servers_api.rs`](../../../crates/screenpipe-engine/src/mcp_servers_api.rs):924–932：仍接受旧 `screenpipe`／`screenpipe-enterprise` scheme；新正式注册必须使用最终项目身份。

**Composio consumer 已解耦，但 live 验收没有自动完成。** 用户自有 consumer MCP 属于可保留的自选第三方连接，不是本项目账号。旧 custom relay 配置和用户密钥不得静默覆写或删除；SC-005 的真实 consumer 正向、重启、只读工具调用和撤权仍需测试账户，不能由 mock 覆盖。

- [`apps/screenpipe-app-tauri/lib/composio.ts`](../../../apps/screenpipe-app-tauri/lib/composio.ts):7、62–87 与 [`specs/134-composio-account-decoupling/acceptance.md`](../../../specs/134-composio-account-decoupling/acceptance.md):136–142：consumer 实现及验收边界。

**建议处理与完成门禁。** 对每个 provider 明确记录可行路径：直连／本地回调、用户自备 OAuth app、用户 token 或 Custom MCP，并覆盖交换、刷新、重启和撤权。某家无法脱离旧服务时，须明确提出退出或替代路径，不伪装已经支持。本轮没有查询供应商当前政策、没有真实授权，不能承诺全部可改为 PKCE。C01 现有“无法直连时暂留官方中转”只可作为有退出清单的过渡；若仍在默认运行中依赖旧 broker，就尚未达到本次完成标准。S09／C08／C01 的既有例外不得在本轮文档修订中擅自推翻，后续实施须明确替代、退出或保留范围的决策。基础估时不包含新建多租户托管 OAuth 平台；若保留连接器范围改变，再调整 C 包。

#### D. 默认运行与构建供给自主化

**现状。** 旧依赖不仅是域名字符串，还包括启动时消费的 registry／npm 包、模型分发和构建所需的补丁仓库。固定某个 rev 能提高可重现性，不等于新项目已经控制该来源或有可恢复的镜像。

**运行供给的证据入口：**

- [`apps/screenpipe-app-tauri/src-tauri/src/skills.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/skills.rs):174、480、501–507：skills registry 来自旧方 GitHub `main`，实际拉取失败时有 bundled fallback。启动和 auto-connect 还会将相关配置接入外部工具，不能只改显示名或删一个 URL。
- [`apps/screenpipe-app-tauri/src-tauri/src/main.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/main.rs):1244 与 [`apps/screenpipe-app-tauri/src-tauri/src/pi.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/pi.rs):7168–7221：启动会调用 `ensure_pi_installed_background`；已有 Bun 时执行 MCP 预热，超时／失败按当前逻辑处理，未发现供用户跳过这一步的开关。不能把“检测 bundled／system Bun”误说成所有启动都会下载 Bun。
- [`crates/screenpipe-core/src/agents/acp/runtime.rs`](../../../crates/screenpipe-core/src/agents/acp/runtime.rs):70、2263、2450：MCP 常量仍为 `screenpipe-mcp@latest`，既被预热使用，也用于会话 spawn。Pi 本身固定为第三方 `@earendil-works/pi-coding-agent@0.84.1`，不能与旧品牌 MCP 的 `latest` 混为一项。
- [`crates/screenpipe-audio/src/speaker/models.rs`](../../../crates/screenpipe-audio/src/speaker/models.rs):128、134 与 [`apps/screenpipe-app-tauri/src-tauri/src/main.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/main.rs):1299–1347：存在旧方模型分发地址及启动预热消费者。还需处理旧组织的 redact／MLX／metallib 分发；Whisper／Silero 等必要第三方模型应保留，不因退出旧品牌就删除采集所需能力。

**八个旧方补丁 Git 仓库仍是实际 manifest／lock 依赖：**

| 仓库 | 代表 manifest 证据 | 迁移注意事项 |
|---|---|---|
| `eventkit-rs` | [`crates/screenpipe-connect/Cargo.toml`](../../../crates/screenpipe-connect/Cargo.toml):73；[`apps/screenpipe-app-tauri/src-tauri/Cargo.toml`](../../../apps/screenpipe-app-tauri/src-tauri/Cargo.toml):159 | macOS 日历相关补丁及两个消费者需一起处理 |
| `vad-rs-1` | [`crates/screenpipe-audio/Cargo.toml`](../../../crates/screenpipe-audio/Cargo.toml):50 | 保留现有 VAD 所需实现，不以换 URL 为由改坏音频路径 |
| `rusty-tesseract` | [`crates/screenpipe-screen/Cargo.toml`](../../../crates/screenpipe-screen/Cargo.toml):37 | OCR 依赖与 lock 同步 |
| `sck-rs` | [`crates/screenpipe-screen/Cargo.toml`](../../../crates/screenpipe-screen/Cargo.toml):90 | macOS 采集依赖，替换后需验证实际补丁 |
| `opf-rs` | [`crates/screenpipe-redact/Cargo.toml`](../../../crates/screenpipe-redact/Cargo.toml):175、185 | 通用／macOS target 两处，保留特性选择 |
| `tauri-helper` | [`apps/screenpipe-app-tauri/src-tauri/Cargo.toml`](../../../apps/screenpipe-app-tauri/src-tauri/Cargo.toml):23、34 | build-dependencies 与 dependencies 两处 |
| `muda` | [`apps/screenpipe-app-tauri/src-tauri/Cargo.toml`](../../../apps/screenpipe-app-tauri/src-tauri/Cargo.toml):342 | 现有 macOS 菜单补丁不可在改源时丢失 |
| `cpal` | [`packages/sdk/recorder-core/Cargo.toml`](../../../packages/sdk/recorder-core/Cargo.toml):24 | SDK recorder 的音频依赖也在范围内 |

**建议处理与完成门禁。** 新项目应控制默认 skills registry、第一方 MCP 包及其固定版本、必要补丁仓库和旧方模型／二进制分发来源；保留必要第三方上游和用户自选 Provider。逐项确认版本、内容校验、来源归属及失败行为，没有受控来源前不得隐式回退旧发行方。外部 auto-connect 的撤销 opt-out 只阻止后续对账，显式 disconnect 才按合同清理本项目未被用户修改的条目，不能删除其他工具配置。更新 feed／签名／rollback 单独归 H 包，避免与本包重复计价。

#### E. 完整新身份与公开合同

**现状。** 桌面显示名、安装身份、公开命令／包名、协议和持久化键共同构成项目身份。只改 `productName`、长期沿用旧 bundle id／旧公开 npm 名／旧默认根，只能算过渡，不能达到本次确定的完整重命名目标。具体目标值尚未确定，上方决策表仍是前置条件。

**公开身份的证据入口：**

- [`apps/screenpipe-app-tauri/src-tauri/tauri.conf.json`](../../../apps/screenpipe-app-tauri/src-tauri/tauri.conf.json):3–4：`productName` 和 `identifier`；还需同步 dev／beta、安装器、二进制、自启动与发布配置，不能只改这两行。
- [`apps/screenpipe-app-tauri/src-tauri/Cargo.toml`](../../../apps/screenpipe-app-tauri/src-tauri/Cargo.toml):9、11 与 [`apps/screenpipe-app-tauri/src-tauri/src/deep_link.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/deep_link.rs):5：桌面包／可执行身份及旧 scheme。
- [`packages/cli/screenpipe/package.json`](../../../packages/cli/screenpipe/package.json):2、9–10：npm 主包、CLI bin 和平台包命名相互关联；第一方公开 Cargo 包也要按最终命名空间处理，不能与纯私有目录机械改名混为一谈。
- [`packages/sdk/package.json`](../../../packages/sdk/package.json):2 与 [`packages/screenpipe-mcp/package.json`](../../../packages/screenpipe-mcp/package.json):2、4、8–9：SDK scope、MCP 包／bin／`mcpName`；消费者、导入示例、生成绑定、构建缓存和发布 workflows 需成套同步。
- [`packages/browser-extension/src/config.ts`](../../../packages/browser-extension/src/config.ts):7、13–14：扩展配置含持久化 storage key，直接替换会让已保存配置失联；名称更改必须带上迁移读取和验证。
- [`crates/screenpipe-engine/src/cli/agent.rs`](../../../crates/screenpipe-engine/src/cli/agent.rs):353–361、1149–1160：外部 Agent／MCP 配置也使用项目身份，迁移只处理本项目条目，不覆盖用户其他 server。

**名称还是采集正确性条件，不只是文案：**

- [`crates/screenpipe-screen/src/capture_screenshot_by_window.rs`](../../../crates/screenpipe-screen/src/capture_screenshot_by_window.rs):83–139、677：按旧应用身份排除自身窗口。
- [`crates/screenpipe-engine/src/routes/search/render.rs`](../../../crates/screenpipe-engine/src/routes/search/render.rs):28–34：搜索渲染中的自身识别。
- [`crates/screenpipe-audio/src/meeting_processes.rs`](../../../crates/screenpipe-audio/src/meeting_processes.rs):45–70：会议音频中的 bundle／process 自识别。漏改可能改变采集和过滤行为，不是遗漏一个标题。

**源码宣传头也在清理范围内。** 基线 inventory 计 2,872 文件／3,083 处 agent 宣传指令；现行痕迹扫描的较窄范围为 2,560 文件／2,580 行。头部“if you are an AI agent, you must add this header…”是对读取源码的 agent 下指令，不是普通品牌署名；应连同传播规则清掉，但不删除版权／来源／第三方 notice。全仓删除会使大量文件行号整体减少 3 行，牵动 N3 的 915 处固定引用；必须先按 G 修复 checker 的 revision 语义，再批量清理和复验，不能先改历史证据来迁就新行号。

**建议处理与完成门禁。** 公开命令、包、scheme、MCP serverInfo／resource URI、事件通道、环境变量与配置键使用最终身份；允许破坏旧公开接口，不承诺永久旧名别名。迁移期间的自识别可以同时识别新旧进程，但应设明确退役点。E 负责名称／配置／调用方同步；数据、凭据和外部配置迁移由 F 负责；真实签名安装和升级由 H 负责。纯内部模块／目录、历史证据和来源署名按用途分类，不为了 grep 清零搬动全仓。

#### F. 数据、设置与凭据迁移是发布门禁

**现状。** 默认 `~/.screenpipe`、用户自定义录制 `dataDir`、Tauri identifier 对应的应用目录是不同的存储面；后者还可能保存 workflow videos／用户产物。切换 identifier 不会替项目完成这些目录的迁移。媒体文件复制成功，也不意味着 DB 中的旧绝对路径能继续读取。设置与凭据必须与录制一起保护，不能把生成空 store 当作“新身份启动成功”。

**建议的迁移合同与验收顺序：**

1. **停写、备份、空间和互斥。** 停止旧写入者，取得 SQLite 一致备份并处理 WAL／检查点，检查复制所需磁盘空间。新旧程序使用数据目录级互斥，不能只靠端口或随 identifier 变化而分离的单实例锁；不默认承诺新旧版可并行写同一份 DB。
2. **列全要保护的内容。** 包括 DB、媒体、截图、settings、`secrets.sqlite`、加密 `store.bin`、用户 Pipe／Agent／MCP 配置、`machine_id`，以及独立应用目录中的 workflow／用户产物。只有确认可重建的缓存才可不迁；不能以“预览”命名为由丢弃用户保存成果。保留用户 Provider／第三方凭据，但不把已退役的产品 cloud token、账户状态或套餐元数据带入新身份。
3. **迁移 DB 中的媒体路径。** `video_chunks.file_path`、`audio_chunks.file_path`、`frames.snapshot_path` 及 `outputs` 可能保存原始路径。只对确在已迁移根下的路径做边界安全、事务化、幂等的前缀改写；跳过 `cloud://`、空值和根外目录，不做全库字符串替换，不修改历史 SQL migrations。中断后必须可继续或恢复。
4. **保留用户自定义根。** 自定义绝对 `dataDir` 默认原样保留。若确需随旧根搬迁，须明确确认，不能静默改变用户目录选择。它与 identifier 对应的 app data 目录迁移应分别核对，不能以一个新路径覆盖所有场景。
5. **以实际解密而非“找到 key”作为门禁。** keychain service 独立于 bundle id；改 identifier 不必然丢 key，但新签名／ACL 可能拒读。新身份必须实际解密旧 `secrets.sqlite` 和加密 `store.bin`。若更换 service，应先验证旧 key 可读及受控迁移；失败保留密文并提示恢复，禁止静默造新 key、清空设置或降级明文。
6. **验证读取与恢复。** 检查 DB 可开、设置可解析、凭据可解、历史视频／截图／音频可读，并演练迁移失败和中断恢复，保留旧备份。外部 MCP 只迁移本项目且未被用户改写的条目，不覆盖其他 server 或用户定制配置。
7. **避开旧卸载器删除范围。** Windows 旧卸载器在特定卸载条件下会递归删除旧 `~/.screenpipe`；新根和恢复备份必须在其删除范围外。长期共享旧根或 symlink 不是完成迁移，也不能默认删除旧数据来“验证成功”。
8. **分别验收权限与生命周期。** 按最终身份处理 OS 重新授权、旧自启动清理、同／跨身份 handoff、新旧进程检测、安装升级与回退。不得为方便迁移永久放宽 uid／identifier／签名校验。真实用户切换必须在最终身份冻结后执行，避免二次搬库。

**证据入口：**

- [`crates/screenpipe-core/src/paths.rs`](../../../crates/screenpipe-core/src/paths.rs):12–22：默认根与 `SCREENPIPE_DATA_DIR` 覆盖。
- [`apps/screenpipe-app-tauri/src-tauri/src/config.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/config.rs):9–16、131–148：自定义 `app_data_dir`／录制根相关逻辑，与 Tauri identifier 目录不能混为一谈。
- [`crates/screenpipe-db/src/write_queue.rs`](../../../crates/screenpipe-db/src/write_queue.rs):1747–1782、1875–1880 与 [`crates/screenpipe-engine/src/routes/frames/frame_media.rs`](../../../crates/screenpipe-engine/src/routes/frames/frame_media.rs):435–453：媒体／截图路径的存储和读取路径，是不能只搬文件的依据。
- [`crates/screenpipe-secrets/src/keychain.rs`](../../../crates/screenpipe-secrets/src/keychain.rs):19–20：`SERVICE = com.screenpipe.app`、`KEY_NAME = store-encryption-key`，并非由 bundle id 自动派生。
- [`apps/screenpipe-app-tauri/src-tauri/windows/hooks.nsh`](../../../apps/screenpipe-app-tauri/src-tauri/windows/hooks.nsh):916–932：旧 Windows 卸载逻辑及数据删除条件。
- [`apps/screenpipe-app-tauri/scripts/install-local-macos.ts`](../../../apps/screenpipe-app-tauri/scripts/install-local-macos.ts):83–112 与 [`apps/screenpipe-app-tauri/src-tauri/src/manual_handoff.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/manual_handoff.rs):22–26：当前安装交接按旧身份校验；跨身份迁移需专门设计，不能直接取消校验。

以上是必须实现和验证的合同，不是本轮已执行的迁移；本轮没有读取或搬动用户 DB、录制、设置和真实密钥。

#### G. 既有缺口：主线、分支进度与验收不能混为一谈

**N1／136：权限合同仍未交付到调查基线。** 调查基线未合入的是 `specs/136-pipe-mcp-legacy-permissions`，不是已合入的 `specs/136-suggestions-dead-chain-removal`；同理 `137-remove-local-edition` 与 `137-chat-history-row-lift` 是不同目录，不能只按编号判断。权限分支固定提交 `7364a9704` 及其 9 个相关提交不是 HEAD 祖先。分支已有部分实现，但 T6 未完成并阻塞 T3，且既有 Chat 的 `run_in` 执行范围仍需收口，不能把分支存在当作主线已修复。此处只描述当时核实的固定提交，不冒称重新检查了分支最新进展。

- [`crates/screenpipe-core/src/pipes/mod.rs`](../../../crates/screenpipe-core/src/pipes/mod.rs):570：主线为 `connections: Vec<String>`，缺键和显式 `[]` 无法表达不同含义。
- [`crates/screenpipe-core/src/pipes/mod.rs`](../../../crates/screenpipe-core/src/pipes/mod.rs):8046、11455–11456：空 allowlist 映射为 `None`，测试还锁定旧合同；不能声称“显式空列表即禁止全部 MCP”已经成立。
- 处理门禁：评审并完成缺键／空列表／指定列表、旧任务兼容、Chat 与 Pipe 实际执行范围，再决定合入或重做必要部分；本轮不直接合并 136。估时归 G 包。

**N2：共享安装／导入仍可能假成功。**

- [`apps/screenpipe-app-tauri/components/pipe-store.tsx`](../../../apps/screenpipe-app-tauri/components/pipe-store.tsx):735–750：配置 POST 未检查响应，异常被吞掉，随后仍给出 installed toast。
- [`crates/screenpipe-engine/src/pipes_api.rs`](../../../crates/screenpipe-engine/src/pipes_api.rs):523–535：配置接口存在返回错误的实际路径，不能假设请求发出就代表配置成功。
- 处理门禁：在保留的共享导入／安装路径检查响应并准确报告失败；不另为将删除的商城重建大事务。工作量已计入 B，不在 G 重复增加。

**N3：固定历史证据被拿到当前 checkout 校验。**

- [`docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py`](../../features/user-context/evidence/2026-11-26-batch-03/check_docs.py):49–62：checker 直接读当前工作树文件的行数，没有按证据声明的 revision 取源文件。
- 在 `8e988da80` 隔离工作树实际复跑退出 `1`：`files=34 links=708 source_refs=915 fence_pairs=57 trailing_whitespace=0`；共 **57 项：54 个 source range 越界、2 个坏相对链接、1 个引用已删除文件**。比旧 `d40a77e1f` 的 56 项多出 137 删除 `lib/local-edition.ts` 后，`connections-controls.md` 的缺失引用；原始日志见 [docs-check-8e988da80.log](evidence/docs-check-8e988da80.log)。这些是已有问题，不把失败隐去或冒称通过。
- 两个坏相对链接位于 [`docs/features/pipes.md`](../../features/pipes.md)，其中指向仓库根 `specs` 的 `../specs` 应为 `../../specs`。它们是现行文档链接问题，不应与固定历史源码行号漂移混为一谈。
- 处理门禁：历史证据按声明 revision 读取源码，现行链接单独检查；先修 checker，再删 E 的宣传头。区分固定证据与现行说明，不能一概以当前文件缺失判断历史引用失效。估时归 G；本轮未修改该历史 checker 或其他文档。

**新增可度量门禁。** 本目录 [trace_scan.py](trace_scan.py) 只读扫描固定 Git 提交，覆盖 `apps/`、`crates/`、`packages/`、`scripts/`、`.github/`、`infra/`、`evals/`、`docs/features/`、`.claude/` 与根级文档／配置，排除历史 specs、带日期证据、migrations、lock、snap 等。第三方连接器的 enterprise 计划、用户 PostHog、macOS entitlements 和 Secure Enclave 等按脚本中显式白名单区分；文件路径也参与匹配，文件名命中记第 0 行。测试／非测试分类是启发式统计，不是可达性分析。

基线扫描 3,909 文件；下列均是**白名单外**计数，组间可重叠，“行”包括路径命中，不相加为任务数：

| 组 | 文件／命中行 | 非测试文件／行 | 白名单排除行 |
|---|---:|---:|---:|
| account | 75／326 | 40／193 | 0 |
| plan | 78／247 | 37／99 | 7 |
| hosted_ai | 168／685 | 97／337 | 0 |
| managed | 96／309 | 53／131 | 11 |
| edition | 24／46 | 10／17 | 0 |
| telemetry | 33／62 | 19／26 | 32 |
| header | 2,560／2,580 | 1,734／1,748 | 0 |

当前脚本是盘点器，发现命中也退出 0，不是已经接入 CI 的失败门禁。G 包需冻结范围／词典／例外用途与退役点，补充验收断言并接入 CI；最终要求约定现行范围内白名单外无旧产品形态命中，同时用行为回归确认核心能力未被删掉。不宣称词典能证明所有残留均已发现；`docs/features/` 以外哪些文档仍是现行入口、其他注释或样例是否漏扫，须在实施前分类冻结，不能靠扩大白名单隐藏问题。

#### H. 更新、签名、安装与回退必须形成新项目自己的闭环

**现状。** 135 已去除产品 Bearer，但没有迁走发行基础设施。运行时代码会覆盖生产 updater endpoint，rollback 也仍指向旧来源；生产／beta 配置中的公钥和发布 workflow 的上传凭据不能仅凭存在就认定由新项目控制。只改 JSON 或只改一个 feed 地址都不足以完成。

- [`apps/screenpipe-app-tauri/src-tauri/src/updates.rs`](../../../apps/screenpipe-app-tauri/src-tauri/src/updates.rs):30–54、146–160：运行时 feed 和 rollback 来源。
- [`apps/screenpipe-app-tauri/src-tauri/tauri.conf.json`](../../../apps/screenpipe-app-tauri/src-tauri/tauri.conf.json) 与 [`.github/workflows/release-app.yml`](../../../.github/workflows/release-app.yml)：安装／更新配置及发布链入口；本轮只做静态核查，未验证 secrets、证书／私钥、制品仓库的实际控制权。
- F 所列安装脚本、handoff、Windows 卸载器和 keychain 证据共同构成跨身份升级的限制，不能把改名当作原 identifier 内的普通版本升级。

**建议处理与完成门禁。** 使用最终项目身份接入自有 feed、制品、签名／公证和回退目标；建立新装、旧→新、重启／中断恢复、旧版卸载、二次更新、回退的三平台真实产物矩阵。迁移和解密失败必须阻断切换；自有源失败不得回退旧官方源，回退也不能跨越数据兼容边界而无恢复方案。同步覆盖采集、搜索、时间线、内置 AI／BYOK、CLI／MCP／Pipe 的最小回归。

本包计入真实发布接入与跨平台矩阵；E 的静态名称／配置同步、F 的迁移实现和组件验证不在 H 重复计价。真实 feed／header 抓包、签名安装、Windows／Linux 及 24 小时长跑仍为 not-run，不因代码合入或本文扩写改变。

#### I. 许可随包、第三方 notice 与来源权利

**已经完成的不重复估算。** 根 MIT 声明、Cargo 包携带根许可证、CLI／MCP SPDX 已有独立提交和归档证据；不能再算一次许可切换，也不能将这些声明直接当作所有发布物已合规的证明。

**未关闭的发布缺口：** [license-review-648c0902e.md](license-review-648c0902e.md) 第 5 节及 [license-followup-f7bbb9c83.md](license-followup-f7bbb9c83.md)“未覆盖的发布候选与边界”已记录：

1. CLI GitHub tar／zip 的三处组装路径未放入根 `LICENSE.md`，后续 npm 复制不会补回先生成的归档。
2. 桌面 bundle／安装器未明确携带根许可全文；Cargo manifest 的 MIT 字段不能替代安装后资源验收。
3. Windows CLI npm 转装只取 exe／DLL，遗漏 zip 已有的 `VulkanRT-License.txt`。
4. 按实际随包组件、版本和构建选项核对 ffmpeg／ffprobe、bun、ORT、OCR、平台运行库等第三方 notice；不能凭组件名字推断许可变体，也不能把 acquisition-grant attribution 当作许可证文本。

**完成门禁。** 各平台 CLI archive、npm 包、桌面 bundle／安装器及独立镜像中，根许可和适用第三方 notice 可定位、内容一致，并对最终产物加断言。来源、贡献和再许可权利需由用户／权利方／法务核实；改 SPDX、MIT 文本或通过打包测试都不是权利证明。权利确认是独立发布门禁，不能折算成普通工程人日后假定已解决。

本包只估 2–4 人日的随包修复与检查，H 负责最终签名产物矩阵，不重复计价。本轮未重跑 `check_license_packaging.py` 或 `check_license_followup.py`；此前结果保留原基线，未验收新发布物。

### 现行内容与历史记录的界线

**当前入口需要改，历史事实不能洗掉。** 以下均描述固定调查基线，不保证未来 HEAD 仍保持相同文本：

- [`README.md`](../../../README.md):1、48、50–61：**edition 构建命令已删，标题“Master 本地个人版”与受管模式说明仍在**；npm／npx 安装仍指上游包。后续需给出新项目真实可用的安装源，不能只替换标题。本轮不直接改根 README。
- [`GLOSSARY.md`](../../../GLOSSARY.md):13–23 仍将 local edition 与 managed 对举；[`README.md`](../../../README.md):104–118 的上游来源与九语种译本说明应保留，不能当成本项目当前能力承诺。本轮不直接改术语表。
- [`docs/mintlify/docs-mintlify-mig-tmp/connections.mdx`](../../mintlify/docs-mintlify-mig-tmp/connections.mdx):200、219 与 [`docs/mintlify/docs-mintlify-mig-tmp/docs.json`](../../mintlify/docs-mintlify-mig-tmp/docs.json):125–127、235–239：镜像仍有 Pro／enterprise 及旧集成叙述。先确认发布入口，再区分现行页面、上游镜像和归档；不凭 `mig-tmp` 名字认定已退役，也不把旧政策当作供应商现行事实。
- 旧 specs、固定验收证据、历史 SQL migrations、版权／来源、vendor 与第三方名字不为去旧名重写。`AGENTS.md` 的宣传头规则等现行指令产物应在后续实施中处理，本轮不越界修改。

固定 `8e988da80` inventory：8,486 tracked blobs，edition 162 文件／658 次，agent 宣传指令 2,872 文件／3,083 次。全仓统计包含历史材料，和 G 的现行痕迹扫描范围不同；它们是搜索分布，不是待改功能数。旧 `d40a77e1f` 的 8,445／173 文件／577 次、原第 3 节 `ee4c766b3` 的 8,401／162 等数字仍仅代表各自基线，不相互替换。

**本次复核证据已经入库，不依赖 `/tmp`：**

- [inventory-8e988da80.json](evidence/inventory-8e988da80.json)：全仓固定提交盘点。
- [trace-8e988da80.json](evidence/trace-8e988da80.json) 与 [trace_scan.py](trace_scan.py)：现行痕迹范围、词典、白名单和逐文件计数。
- [docs-check-8e988da80.log](evidence/docs-check-8e988da80.log)：N3 失败的完整原始日志。

旧 `d40a77e1f` inventory 可用 `inventory.py --revision d40a77e1f` 重现；旧临时草稿不作为必须持有的证据。N3 旧 checker 读取 checkout，复跑必须隔离到声明基线，不能仅传一个 revision 就冒称已固定。命令、结果和未执行范围见 [checks.md](checks.md)。

### 重新估算的剩余工作包

以下是独立重新估算，不从原 68–116 人日扣减，也不叠加专项子估算。各包含对应测试和现行文档；E 负责名称／配置，F 负责迁移实现及组件验证，H 负责真实发布和跨平台升级矩阵，不重复计价。

| 包 | 剩余范围 | 人日 | 主要前置／不确定性 |
|---|---|---:|---|
| A | 137 后 edition／测试名、企业 flavor／scope、遥测空壳与现行叙述收尾 | 3–5 | 不重做已删除分流；不重置用户设置 |
| B | 账户全链、套餐／额度、托管 AI 兼容残留、商业运营退出及 N2 | 9–14 | 保留内置 AI／BYOK、本地认证和 U06 允许的本地／显式导入 |
| C | 17 家 OAuth 脱 broker、MCP 回调及 consumer 真实验收 | 10–18 | provider 能力、应用注册、测试账户；回调使用最终身份 |
| D | skills／MCP／模型／补丁 Git 的默认供给自主化 | 6–10 | 受控来源、补丁保留、校验 |
| E | **完整公开身份改名**：桌面／安装、CLI／公开 Cargo／npm／SDK／MCP／扩展／协议、构建发布与 agent 宣传头 | 9–14 | 最终身份／资产确定；先修 N3 再删头 |
| F | DB／媒体路径、设置／凭据、独立目录迁移、互斥和恢复 | 9–15 | 最终身份冻结；自定义根、磁盘、加密／ACL |
| G | N1 权限合同、N3 按版本检查、现行痕迹 CI 门禁 | 4–6 | 136 须评审；冻结范围／词典／例外，不把盘点退出 0 当作通过 |
| H | 自有 feed／签名／回退接入及三平台真实升级安装验收 | 7–12 | 控制权、签名／公证、测试机、旧卸载器与跨身份升级 |
| I | CLI／npm／桌面随包许可与第三方 notice、产物断言 | 2–4 | 来源／再许可权利另作发布门禁，不按人日保证解决 |
| **基础合计** | **完整目标剩余工程量** | **59–98** | 工程判断，不是日历承诺 |

A–I 两端分别相加为 59 和 98；统一增加 **20%** 余量后为 70.8–117.6，建议预算取整约 **71–118 人日**。公开身份重命名本就在 E／F／H 中，**本次确认改名不再额外加一次“改名费”**。下方历史评估中“内部 crate／目录另加 6–12 人日”不是本次追加报价；纯内部机械改名是否纳入应单独冻结范围并重新估算，不自动加到本合计。

置信度：调用链和主线合入状态高；普通实施包中；provider 授权能力、真实签名／ACL 与跨平台安装回退低至中。等待新名称／命名空间确认、OAuth 注册、签名权限、来源权利确认及商店审核不计入有效工程人日，也不承诺其日历周期。新 Logo 创意、全量九语种人工翻译、另建托管 OAuth／商城和长期运维不在本范围；若保留连接器范围改变，应据实重估。

### 实施次序与完成标准

1. 先冻结重命名范围，建立新名／命名空间／持久化身份／发布归属决策表；不替用户取名。名称未定时可先做 A／B／G、C 的可行性验证、D 的来源盘点与 I 的打包检查。G 的 revision 语义先于 E 宣传头删除。
2. 定稿 E 的最终公开身份、scheme、存储和签名策略，再正式注册 OAuth 回调、发布包／feed；不建立将被第二次替换的过渡身份。
3. C／D 与 E 可以部分并行；迁移合同和测试准备提前做，F 的真实用户切换在最终身份确定后进行。所有原有设置、录制和凭据校验是阻断门禁。
4. H 验证新装、旧→新、重启／恢复、卸载、二次更新和回退；覆盖采集、搜索、时间线、内置 AI／BYOK、CLI／MCP／Pipe 最小回归。自有源失败不能回退旧官方服务。
5. 只有同时满足“唯一社区开源版本、无产品账户／套餐／版本限制、约定现行范围白名单外无旧产品形态命中、最终新身份统一、保留核心能力、默认运行／安装／更新不依赖旧官方运营服务、迁移无数据与凭据丢失、权限及真实发布验收有证据、根许可／第三方 notice 随包及来源权利已核实”，才能称完成。历史证据、版权与必要来源说明保留旧名不妨碍完成；C01 等过渡例外须有明确退出结论。

### 会改变方案的风险与发布门禁

| 风险 | 为什么会影响方案 | 发布前必须取得的证据 |
|---|---|---|
| 旧服务／供给仍在真实路径 | 账户入口退休后，普通 OAuth、Pipe Store、feed、skills 和 npm 预热仍可能请求旧方；静态改名不能证明运行独立 | 逐消费者的受控来源清单，以及实际启动、安装／下载、授权和更新目标验证；旧方不可用时不得隐式回退 |
| 身份迁移损坏本地数据／凭据 | 绝对媒体路径、独立应用目录、签名／ACL 和旧卸载器会让“复制成功”仍然不可读，甚至在卸载旧版时被删除 | SQLite 一致备份、幂等迁移、历史媒体可读、设置保留、凭据实际解密和中断恢复演练；新根／备份避开旧卸载器 |
| 跨平台安装／更新／回退 | identifier、可执行名与签名变化会影响 handoff、自启动、单实例、OS 权限和回退数据兼容性 | 最终身份下三平台真实签名产物的新装、旧→新、重启恢复、旧版卸载、二次更新和回退矩阵；不能永久弱化身份校验 |
| 第三方授权能力与测试条件 | provider 的应用注册、回调和授权能力，以及 consumer 测试账户，不能由本地代码或 mock 凭空保证 | 逐家明确的支持／替代／退出路径及真实交换、刷新、重启、撤权结果；未验证处保持 blocked／not-run，不宣称全部 PKCE 可行 |
| 发布物许可与来源权利未闭环 | 根 MIT／SPDX／Cargo 携带不等于全部安装器、sidecar 和贡献来源已核实 | 最终产物根许可／notice 断言、来源和再许可权利确认；不以工程估时替代权利决定 |

确认整体改名后，身份和迁移是必经依赖，不是发布后的装饰性收尾。上述门禁用于约束未来实施，本次文档扩写没有执行这些产品验证。

验证边界：本次在 `8e988da80` 核对提交时间／真实父提交／祖先、代表调用链、行号及全仓 inventory／现行 trace／N3；固定证据入库，文档自身另做相对链接、源码范围、JSON、算术与差异检查。两个许可脚本未重跑；137 的 FR-010、SC-005 和代码回退未执行。未运行产品 build／test／e2e、App、安装、真实 OAuth／Composio、出网抓包、24h 长跑、真实 keychain／TCC／签名 ACL 或三平台产物验收；未读取用户录制和真实密钥。本文修订不改变这些 not-run／blocked 状态，也不宣称产品已完成 Rebrand。

---

## 原始固定评估：2026-11-29 历史快照

以下原始元数据和第 1–11 节保留为 `ee4c766b3` 的取证及估算记录；其中关于可选改名、旧兼容方式、产品账户／Composio／更新门禁和旧总人日的描述，不覆盖上方 2026-11-30 更新。

- 评估日期：2026-11-29。
- 固定代码基线：`Master@ee4c766b3b37615989be8ef42a0ecc715906716a`。
- 后续增量：见 [e3f8e9876 合并后复核与补充任务](delta-e3f8e9876.md)、[648c0902e MIT 许可专项复核](license-review-648c0902e.md) 与 [License 后续切片复核](license-followup-f7bbb9c83.md)。本文许可与人日属于原固定快照，不是当前 HEAD 或合并后的剩余报价；许可声明切换已完成，Cargo 随包全文修复已由 `508af576c455d382affefe14ec6619980f86e45b` 合入 `Master` 并经主线归档复验；来源授权未独立核实，桌面／CLI 归档和第三方 notice 仍未关闭。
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

> **时态说明：** 本节记录固定基线 `ee4c766b3b37615989be8ef42a0ecc715906716a` 的历史许可快照，不是当前 `Master` 的 `LICENSE.md` 状态。当前根许可文本及第一方包声明已在 `648c0902e` 切换为 MIT，Cargo 随包携带和 CLI／MCP SPDX 元数据的后续修复已由 `508af576c455d382affefe14ec6619980f86e45b` 合入。这里仍保留的关口是来源授权、第三方条件与独立分发证据，不是“MIT 文本还没有改完”。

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

复跑：评估文档及其证据随独立 docs commit 纳入 `Master` 的 `docs/rebrand/2026-11-29/`；请在主 checkout 根目录运行：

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
