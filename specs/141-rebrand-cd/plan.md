# Implementation Plan: Rebrand C＋D 连接与供给自主化

**Branch**: `feature/rebrand-cd` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)
**Input**: `specs/141-rebrand-cd/spec.md`
**代码基线**: `f928bab7f4f9d297081f80024f34e9909774b18d`（当前 feature worktree 从该 SHA 创建；规划中的未提交内容仅在本规格目录。）

## 当前执行决定：停止扩展（2026-12-12）

按用户“移除商业内容与限制，不让工具受原项目方控制”的原目标收敛。此次只修正任务与验收范围，不继续产品实现，不构建、安装、访问真实凭据或发布；核对基线为 `fe14e2d04c8023e1836b86cb6d9a78014051c2cd`。

1. 保留已合入的商业门禁清理、OAuth 直连机制、MCP 固定版本／随包能力及配置、缓存、认证和隐私保护，不做自动回退或删除。
2. T003–T006 的旧 OAuth broker 是真实运行依赖，但 17 家迁移不再作为本轮收口前提；逐家已知状态保留，实际需要该 provider 时才单独恢复，不宣称 C 完全独立。
3. T009–T011／T025 的剩余 MCP 全入口／全客户端／新增 CLI 认证模式／四平台出包，T012–T014／T026 的剩余模型工程，以及 T015–T022 的依赖换源／完整权利审查，全部移出本轮；H 继续暂缓。第三方资源可沿用上游获取途径，不要求全部自己供给。
4. 原 20 个未完 Task 改为非复选框的 `deferred（移出本轮）` 记录，保留 ID、原条件和证据；不是勾选完成。当前新增产品实现队列为 0，后续阶段和依赖仅作历史设计，不再触发自动续做。
5. 本次文档检查只验证处置完整、链接可达、历史证据保留和零产品差异；不重跑产品 eval，不提升 FR／SC、140 T020／T021、真实客户端或分发状态。已改代码的真实回归／安全风险仍须处理，商业使用或分发前仍须遵守实际第三方许可。

范围定义与处置表分别见 [spec.md](spec.md#当前范围与停止条件2026-12-12优先于下方原规划)、[tasks.md](tasks.md#当前处置2026-12-12)。

## 原实施规划（以下为历史设计，非当前执行队列）

按 provider 与供给资源拆成可独立验收的小 Task，复用现有 OAuth/token/SecretStore、MCP server、skills 安装、模型下载和 Cargo lock 机制。不建通用供给框架，不碰真实用户凭据，不创建或发布远端资源。原计划以外部注册、无法固定的 D3 内容、无等价上游的 D4 依赖及未验证平台为 blocked；2026-12-12 起相关新增工作按上节移出本轮，不再据此扩展实现。

用户决策记录（2026-12-03）：
1. **C**：逐家混合迁移；能用直连 public client/PKCE 的评估直连，其余评估用户自带 OAuth app；获准暂留 broker 的项目需要退出清单，默认仍调用旧 broker 则 C 不完成。旧 token 保留；需要更换 client 时提示重新授权。
2. **D2**：本轮目标是固定来源、版本/内容可追溯与失败不回退；本地随包 MCP 供给是可选实现之一（优先由仓内 `packages/screenpipe-mcp` 构建/打包并让 prewarm/spawn 共用），不再是所有入口的硬要求。2026-12-11 用户决定：接受向用户提供上游官方获取途径、H 暂缓；随包已实现能力保留，不撤回。新 npm 源与重新发布仍排除在本 spec 之外。
3. **D3/D4**：用户确认我方有权并要求按 MIT 路线推进。此为用户提供的业务/权利确认，不是源码事实或独立法律评审。实现/文档必须继续如实保留上游 LICENSE、NOTICE 和许可字段，不得把第三方原文改写为我方 MIT；无法确认权利链或目标内容时，对外分发仍 blocked。
4. **D4**：授权按 MIT 路线核实/补足依赖来源，但未指定远端目标；本轮可查上游、比较补丁并补本地第三方归属材料。创建/上传镜像、仓库名与组织目标须单独具体确认，不在本计划中自行发明。

## Technical Context

- **模块与路径**：普通 OAuth `crates/screenpipe-connect/src/oauth.rs`、`src/connections/*.rs` 与 Tauri 调用方；MCP OAuth `crates/screenpipe-engine/src/mcp_servers_api.rs` 及 deep-link 消费者；Composio `apps/screenpipe-app-tauri/lib/composio.ts`；D1 `src-tauri/src/skills.rs`/registry；D2 `crates/screenpipe-core/src/agents/acp/runtime.rs`、桌面 `src-tauri/src/pi.rs`/`main.rs`、`packages/screenpipe-mcp` 及其 manifest/lock；D3 `screenpipe-audio`、`screenpipe-redact`、desktop build/pre-build 与模型消费者；D4 各 manifest 和根/桌面/必要时 SDK lock。
- **语言与依赖**：Rust、TypeScript、Bun、现有 Cargo/Bun 工具链；不新增通用供给依赖。D2 本地产物的构建方式必须复用仓内 package scripts，plan/tasks 先核实本地 package 与 desktop runtime 兼容性。
- **接口与调用方**：保持 OAuth REST 与 instance API、MCP OAuth start/callback、Composio consumer MCP、registry 安装配置、Pi/ACP MCP spawn 现有调用合同。修改共享常量或启动路径时逐一搜索 CLI、desktop UI、ACP、skills/MCP 文档及所有 spawn/prewarm 调用者。
- **数据与部署**：不新增用户数据表或 migration；仅可能变更应用随包资源、下载来源、锁文件与已有 SecretStore/MCP 配置读取。不得读取真实 HOME/keychain/录制内容。Windows/Linux 验证不能从 macOS 结果推断通过。
- **验证工具**：连接和 core crate 用收窄 `cargo test -p ... <filter>`；前端用 App 官方 `bun run test` 的定向过滤入口；涉及 `src-tauri` 仅 `bun run test:tauri <filter>` 或项目包装构建入口，绝不裸 Cargo/Tauri。机器级队列/安装时段须先与 AB 负责人协调；当前 queue idle 不构成取得时段。
- **性能与资源约束**：录制写入不等待 OAuth/registry/包预热/下载；网络操作需有界超时与可诊断失败；下载校验和原子替换沿用现有保护；SQLite 单 writer 不变。无依据不新增性能阈值。

## Constitution Check

| 检查 | 规划前与设计后证据 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 指明 `f928bab7f`、C/D 范围；新 npm 源、外部镜像创建/上传、E/F/H 与整体改名为非目标。需要目标仓库/供应商注册的事项标 blocked。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | OAuth 实例/SecretStore、MCP config、registry install atomic rename、模型 cache 和现有 locks；不清空旧 token/config，不改写 migration。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | FR-011/012/014；后台供给不阻塞录制；隔离 HOME 与合成凭据，不打印秘密；AB T020/T021 保持未完成。 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | 各 Task 对应局部 Rust/Bun tests；src-tauri 使用官方封装并先与 AB 负责人约时，队列不可用则 blocked；平台矩阵按已测结果记录。 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | task id 对应 FR/SC 与 acceptance 行；provider、资源、OS 分开记录 passed/failed/blocked/not-run；真实 OAuth/Composio 与分发权不由 mock 代替。 |

## Project Structure

### Documentation (this feature)

```text
specs/141-rebrand-cd/
├── spec.md
├── research.md
├── plan.md
├── data-model.md
├── contracts/
├── quickstart.md
├── tasks.md
└── acceptance.md
```

### Source Code (repository root)

| 路径 | 预期改动 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-connect/src/oauth.rs`、`src/connections/*.rs`、相关 Tauri OAuth 消费者 | C1/C2 provider 路线及红测，按决定分批 | 不同 provider client/callback 不统一假设；高共享文件由单一整合者串行修改 |
| `crates/screenpipe-engine/src/mcp_servers_api.rs`、MCP deep-link/UI tests | C3 路由/state 合同及测试 | localhost 与旧 scheme relay 分开；新正式 scheme 不在本轮生成 |
| `apps/screenpipe-app-tauri/lib/composio.ts` 与现有测试 | C3 仅补消费合同缺口 | 不重做 134 既有逻辑，不接真实账户 |
| `apps/screenpipe-app-tauri/src-tauri/src/skills.rs`、`skills-registry.json` 及外部工具消费者 | D1 bundle/远程策略、失败和用户配置保真测试 | 来源/许可未确定项保持 blocked，不覆盖用户修改 |
| `crates/screenpipe-core/src/agents/acp/runtime.rs`、桌面 `src-tauri/src/pi.rs`/`main.rs`、`crates/screenpipe-engine/src/cli/agent.rs`、`apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts`、`apps/screenpipe-app-tauri/lib/hooks/use-hardcoded-tiles.ts`、`packages/screenpipe-mcp/**` | D2 本地固定 MCP 资源/同源版本与无阻塞预热，覆盖 desktop ACP、CLI 与 UI 配置生成 | 先复用 `SCREENPIPE_MCP_PKG` 作为唯一来源标识并扩展其引用面；改成由随包本地入口运行（`bun <本地入口>`），不保留 `bun x`/`npx` registry 回退。`runtime.rs`、CLI/UI 与 `pi.rs/main.rs` 分阶段验证，任何遗漏都不计 D2 完成。
| `crates/screenpipe-audio/src/speaker/**`、`crates/screenpipe-redact/src/**`、桌面 build/pre-build | D3 来源/固定内容/许可证据及故障行为 | 许可权利由用户确认；保留原上游许可；无固定内容/权利链的资源 blocked |
| D4 涉及的 crate manifests、`Cargo.toml`/`Cargo.lock` 与桌面 lock | 按依赖组比对和替换 | lockfiles 单一整合者串行；保留 target/features/license 与实际补丁，不能全量升级 |
| `docs/features/data-connector.md`、`docs/features/composio.md`、其他实际受影响 feature 文档及索引 | 行为变更同 Task 更新 | 只更新现行事实与用户合同，历史规格/验收记录不改写 |

## Implementation & Dependencies

按 `tasks.md` 的单 Task 提交规则执行。预计组序如下，D 项间仅当共享宿主文件/lock 时串行：

1. **P1（本规划）**：完成 spec/research/contracts/design/tasks/acceptance 骨架；跑模板结构、`specify check`/项目规定的 SDD 一致性检查后单独提交。此提交不代表产品能力通过。
2. **C1/C2**：先做不依赖供应商注册的 state/error/token 保真测试和可共享逻辑；provider 逐家完成路线确认后实现获批集合。凡需新增 vendor client、用户注册或安全账号的 provider，退出条件未满足前保持 blocked；不得以其他 provider 的通过代替。
   **T004 四家机制切片（2026-12-05）**：复用 T003 的独立 app／绑定及 owner-only 接口，按固定 provider 策略分化 HubSpot body secret、Supabase Basic + S256、Cal.com public PKCE／confidential secret 和 Vercel installation_id → client_credentials 双请求。旧五家指纹不变；新绑定 Vercel 以 installation 区分实例，过期后按需续签，同一进程／同一 SecretStore 的槽位锁仅协调本对象，前后重读保护 token，不宣称跨进程或原子 CAS。共享 OAuth 77 项、配置路由 10 项合成通过，精确命令与身份另记 acceptance；不改 Tauri 命令、callback 或后台保活，不占用原生队列。真实 client／后台配置／重新授权仍逐家 blocked，T004 与 FR／SC 不提升，默认旧 broker 未退出。
   **T005 三家机制切片（2026-12-05）**：沿用同一固定策略与请求器，扩展 Notion JSON + Basic + 版本头、Jira JSON body secret、GitHub form + S256 + JSON Accept（交换不发 grant_type），保留授权参数、不扩大 scope，按白名单投影 metadata。三家精确槽位刷新在同进程同一 SecretStore 内协调，锁内重读并复用已更新有效 token、写前校验 app／槽位；仅 invalid_grant 且同绑定同步到不同 refresh token 时重试一次，禁止断开／重连／换 app 期间覆盖，不宣称跨进程锁或原子 CAS。保留长期 GitHub token、具名实例、旧九家指纹和无绑定旧 token 原路线；无 refresh 的长期 token 不制造后台刷新。15 支三家回归、完整共享 OAuth 92 项与配置路由 11 项合成通过；两支测试共享高水位键的问题仅修测试隔离，生产代次机制不变。精确命令和身份另记 acceptance；不改 Tauri 签名、callback、内容代理版本或后台调度，不占原生队列。真实注册／后台 redirect／用户重新授权仍逐家 blocked，T005 保持 `[ ]`，C 与 FR／SC 不提升。
   **T005 本地边界补测（2026-12-05）**：在机制提交 `de4acf023` 上仅补三支测试，锁定三家坏绑定的生产入口前置拒绝、secret 原地轮换后新凭据的 mock 刷新及有效缓存读取、锁对象精确身份；不改产品接口或增加 endpoint 注入。三支与完整共享 OAuth 分别先列举再运行，3 项及 95 项通过（后者含 18 支三家测试），新身份另记 acceptance；原 15／92／11 记录不改绑，engine 本轮未重跑。成功生产直连刷新、scheduler 整链与真实授权仍未覆盖，T005 与 FR／SC 不提升。
   **T006 Slack 机制切片（2026-12-05）**：按逐家协议取证只扩展 Slack public app／S256／user_scope，拒绝 secret，固定 oauth.v2.access 并检查 HTTP 200 下的逻辑失败。白名单用户令牌在顶层与 authed_user 同步，按精确槽位协调刷新、校验用户与 workspace、写前保护和同绑定同步轮换的一次有界重试；test／send／read 在请求前校验或按需刷新，旧无绑定 token／webhook 原样读取。桌面新 app 优先 localhost 并在 pending／浏览器前检查 3030，旧 relay 与另外四家 callback 不改，不改命令签名。入口 14 支红、消费读取 1 passed／5 failed 后修复；最终先列举再实跑 Slack 20 项、完整共享 OAuth 115 项（已含这 20 项）、连接测试 3 项、engine 配置路由 12 项、Slack 接口 5 项，历史字节及去重前 14 项配置结果不改绑。Tauri 两支源码测试未获官方队列排期、未运行，不能以 crate 合成结果替代。Zoom 数字 loopback／监听、Calendly 生产 HTTPS、Zendesk 子域 endpoint／指纹、QuickBooks 生产 HTTPS／环境凭据各自 blocked；Slack 的新 app／后台配置／真实重新授权也 blocked，T006 保持 `[ ]`，FR／SC 与默认 broker 状态不提升；精确身份与命令见 [Slack 验收](acceptance.md#t006-slack-用户令牌切片2026-12-05)。
   **T006 Zoom 机制切片（2026-12-05）**：在 Slack 提交 `d2dbcb6c2` 后增加第十四家可选自带 public app；固定 Zoom token endpoint、S256、无 secret／Basic 的 form 交换与刷新，严格投影 access／refresh／bearer／实际 TTL。按官方原页要求单独绑定一次性 `127.0.0.1:0`，不复用可开启 LAN 的常驻引擎；本次完整 redirect_uri 进入 flow 而非持久指纹，换码精确同值。回调只有一次 accept，有界 HTTP／state／Host 校验、立即关闭监听和取消／drop／timeout 清理；Tauri 新 Zoom app 不登记共享 pending、不过 3030 守卫，无 app 的旧 relay、无绑定 token、12h keep_alive 与其他十三家不变。缓存前校验与同进程精确槽位刷新协调保留最后有效字节，Zoom 不新增同步轮换重试。七支入口行为红后实现，最终先列举再实跑 Zoom 16 项、共享 OAuth 131 项（包含 16 项）、engine 配置 13 项；共享首次旧 Slack 拒绝集失败如实保留，只修非法别名断言。精确命令、十二项身份和边界见 [Zoom 验收](acceptance.md#t006-zoom-public-client-切片2026-12-05)。Tauri t006_ 四支源码测试仍未获排期、未编译／执行，真实 app／后台配置／重新授权及 scheduler 整链未验；Calendly／Zendesk／QuickBooks 路线各自 blocked，T006 不勾选，FR／SC 与默认 broker 状态不提升。
   **T006 Zendesk 机制切片（2026-12-05）**：在 Zoom 提交 `6f9f9ce64` 后增加第十五家可选自带 app，沿用 client_id／可选 secret 的配置形状；严格子域在授权 flow 绑定一次，静态 endpoint 模板与可执行地址分离，token 复合绑定 app 指纹＋完整租户 endpoint，旧十四家指纹不变。JSON＋S256＋既有 read write、无 Basic，TTL 缺失／null 清旧期限；刷新端点只来自已存子域，在同进程同一 SecretStore 精确槽位协调、写前保护，仅精确 invalid_grant 且同绑定／租户同步轮换时重试一次。Test／proxy 共用完整快照，冲突／歧义／存储失败不降级 Basic；Tauri 先绑定再经 3030 守卫登记 callback，保存槽＝子域，metadata 只核对不改绑。八支入口红、消费红 11／2 与编译失败另存身份，check2 17／148／15／14／5／22 保留历史。独立审查补两支手工连接回归，1 passed／1 failed 后最小修复为 2 passed：仅未选中 OAuth 且非空手工子域不匹配绑定槽／token 子域时交回原 Basic，匹配、缺失／空值及存储错误仍拒绝；已选中 token 的冲突校验不变。最终 review3 先列举再执行 Zendesk 19／共享 OAuth 150（含 Zendesk 19、Zoom 16、Slack 20）／scheduler 15／engine 配置 14／proxy 5／解析 22 项均通过，各组不相加；仅 loader／测试两项身份变化。二十项身份与精确命令见 [Zendesk 验收](acceptance.md#t006-zendesk-租户绑定切片2026-12-05)。Tauri 六支 t006_ 源码测试未获官方排期、未编译／执行；真实 app／后台 callback／重新授权、固定生产端点和 scheduler 生产整链未验。Calendly／QuickBooks 路线仍 blocked，T006、C／FR／SC 与默认 broker 状态不提升。
3. **C3**：MCP localhost 与 scheme 回调测试、Composio consumer 合同测试；需新 scheme/真实第三方连接时保持后续身份/真实验收阻塞。MCP 和 D2 共用 `runtime.rs` 时单 writer。
4. **D1**：registry 失败/用户修改/缓存保真；选择已批准来源后才切换，缺许可/固定来源项不计 D1 完成。
5. **D2-local**：本轮目标是固定来源与版本可追溯；**随包是可选实现**。若采用随包路径：把 `packages/screenpipe-mcp` 的本地构建产物打进应用资源，prewarm、ACP stdio/HTTP、CLI 及 UI 生成的 MCP 配置都通过 `bun <本地入口>` 启动该产物；不再使用 `bun x`/`npx` 查包。确切 bundle resource 路径先通过现有 Tauri resource/build 机制核实，不能在没有打包验证时写死。仓内 package 为 `0.20.4`，当时 npm `@latest` 为 `0.22.0`；切到本地产物存在版本行为差异，必须在 acceptance 明列，不静默当作等价。若选择上游获取路径：必须固定具体版本（不得 `@latest`/`main`）、记录来源与许可、保留显式本地认证与失败行为；T025 的四平台随包扩展可延后，但 T010 两条 CLI 入口仍须去掉浮动来源。新 npm registry、上传/发布、远端包部署不做。
   **CLI 前置修订（2026-12-03）**：只改 `agent.rs` 的原四处入口不能交付：standalone CLI 归档／npm 平台包无 MCP 和 Bun，engine 没有编译身份；另有 `cli/mcp.rs` 的 GitHub `main` + uv 浮动供给。T025 先承接本地 stage、CLI 编译期身份、由自身二进制确定的资源路径，以及本地 staging／归档／npm 包的 MCP+Bun 必需清单与许可证据，不触发发布；普通无 MCP 开发构建与正式含 MCP 出包区分，后者必须验证身份和完整 payload。随后 T010 将两条 CLI 入口统一为验证后的固定来源 launch（随包或经确认的上游固定版本），在任何写入前失败，local-only 只使用显式本地 key，保留配置／技能／解绑合同。T011 同时覆盖前端和 Rust desktop 自动连接，不能遗漏 `desktop_launch_config()`。事实与边界详见 research §2.2；T025 engine 可选编译身份／相邻资源根切片已有合成验证，其余真实供给、出包与消费者切换未完成。不把 `from_env()` 当 standalone CLI 信任根，不为消除字符串而让所有真实 setup 必然失败。
   **T025 本地出包校验切片（2026-12-04）**：本轮不改 release workflow，也不引入 CI install 或 Bun 下载。新增 `npm-e2e/lib/mcp-payload.ts`，复用 T009 的 `verifyMcpBundle()` 完整校验，不复制一套 manifest／hash 算法；补必需文件非空和通知中唯一 `Distribution blocked` 段的明确无缺项声明，缺段、重复段或非标准无缺项内容均拒绝。`validateStage()` 对四个平台已提供的 `bin/mcp/` 统一校验，未提供的普通开发包仍可用；`stage` 在清理旧本地 stage 前预检源 binary 相邻 MCP，验证通过才复制到 host 包的 `bin/mcp/`；模板里的旧 MCP 不复制，不为其他平台生成假 MCP。两条 Linux prepare／validate 命令同样在有供给时检查；prepare 在源验证并拒绝目标 bin 符号链接及 canonical 源／目标重叠后，只清理目标旧 MCP 再复制，源无 MCP 时也不残留；其他 sidecar 保持原复制合同，不宣称复制失败具备完整事务回滚。新增显式 `validate-mcp-package --package-root <dir>` 命令要求存在 MCP，用临时 fixture 和本地 npm pack／解包验证门禁。此切片只验证供给内容及已收集许可的缺项状态，不验证 CLI 的编译身份、随包 Bun 或完整再分发权；T025、FR／SC 状态不提升，当前真实 T009 bundle 应因许可缺项被拒绝。
   **T025 正式出包目标（待接线）**：四平台共用一次验证的 MCP 输入，编译时显式 required，部署归档与 npm 平台包保留相同 `bin/mcp/` 字节及目标平台 `bin/bun[.exe]` 和原始许可；发布前检查真实归档与实际待发布 tarball，不用发布后可获取检查代替。具体输入、路径、身份一致性与失败条件见 [供给资源合同的发布供给待接线合同](contracts/supply-resources.md#发布供给待接线合同t025-未完成)。现有 Windows baseline 下载已有归档 SHA-256 校验，不代表随包 Bun 或缓存完整性已验证；四平台实体、CPU／许可与 T010 本地 launch 仍待实现。**2026-12-11 决策后，该随包扩展工作随 D2 选择而定：选择上游获取路径时可延后，不阻塞 D 收口，但不得据此勾选 T025。** 本次只定合同，不改 workflow、不新增 CI install／下载或上传动作，不提升 Task／FR／SC。
   **T025 调用方预期身份校验切片（2026-12-04）**：现有内容门禁不比较调用方持有的身份；本切片为 `validate-mcp-package` 新增成对的 `--expect-mcp-manifest-sha256`／`--expect-mcp-version`，比较 manifest 原始字节摘要与已验证版本，缺一项、格式无效或不匹配即失败；无参数时保留原内容校验，不从二进制字符串或资源自身推导可信期望值。本地 `stage` 另须在清理前拒绝与仓内 MCP package 版本不一致的相邻供给。先以错误摘要／版本、原始字节变化和旧版本 stage 红测验证缺口，再最小实现。调用方期望不等于已读取宿主编译身份；release 接线、固定 Bun、真实分发与平台验收仍缺，本切片不改 workflow、不下载／安装、不触碰原生队列，T025 保持未完成。
   **T011 Rust 后台配置切片（2026-12-05）**：`desktop_launch_config()` 改用宿主校验后的本地入口并设置 local-only；`auto_connect.rs` 在后台校验一次，轮询只传递结果，缺供给时配置／skills 零写入。六格式归属预检与写入器实际快照复检保护自定义／禁用条目，独立计为 `preserved`，不计已连接；OpenClaw 同时检查旧根键与原生位置。Hermes 只认历史默认或当前可信入口，缺供给仍可删历史默认，本地条目缺可信依据则提示手动处理。专项 8 项、含这 8 项的 Agent 57 项先列举再执行均通过，精确身份见 [T011 验收](acceptance.md#t011-rust-桌面后台配置切片2026-12-05)。engine 新增 workspace `toml = "0.8"` 直接依赖；根 lock 的 `toml 0.8.23` 经 `--locked` 测试验证，独立 Tauri lock 仅手工补其已锁定的 `toml 0.8.2` 引用、未由其 Cargo 验证。未请求原生队列时段，Tauri 源码／测试未编译执行；TS 生成面、CLI 消费与真实制品验收仍开放，T011 保持 `[ ]`，不提升 FR／SC。
   **T011 保留条目诊断增补（2026-12-05）**：端口不匹配不足以证明旧条目可被覆盖，不放宽归属、不自动改 URL。报告增加固定工具名和检查提示的 `preserved_entries`，不含配置值；两条保留分支都记录且不计成功／失败。Tauri 源码按上一轮报告去重逐条告警，未编译／执行。六格式旧端口、零写入、不泄密、重复报告及 opt-out／缺供给分流已纳入专项 9 项／含这 9 项的 Agent 58 项；历史 8／57 保留，见 [诊断增补验收](acceptance.md#t011-保留条目诊断增补2026-12-05)。TS／CLI 与原生仍开放，T011 不勾选。
   **T011 UI 配置生成前置（2026-12-05）**：前端尚无可信本地 launch 接口；新增宿主 command 必须连同官方生成绑定一起交付，`bindings:generate`／`bindings:check` 均进入 `native-build-queue.ts test`。机器级时段未确认，切换实现保持 **blocked**，不提交缺绑定的半成品。既定 D2-local 不为未被调用的 `forceNpx` 增加 registry 回退例外；保留四条历史默认识别与用户修改守卫。接口、调用面及解除条件集中见 [UI 消费合同](contracts/supply-resources.md#t011-ui-可信启动接口待实现)，本次仅补前置，不提升 Task／FR／SC。
6. **D3**：逐资源确定固定源、校验、MIT 权利证据和失败回归。用户已确认权利；若盘点仍找不到可核验的具体固定内容/来源或授权链，任务 blocked，不删除 PII 功能作捷径。
   **T026 Silero 独立切片（2026-12-05）**：固定公开 v6.3 模型及同提交 MIT 原文，沿用旧缓存名，复用同一共享下载器实例保留校验失败态。首次缓存校验异步，因此 AudioManager 不等待 `SileroVad::new()`，先使用 WebRTC；后台最多等待模型就绪 120 秒，再在 blocking 线程构建 ORT session。包装器只在整块开始接入就绪引擎，`prepare_segments` 整块持锁防止 480／512 与输出阈值跨设备串扰；设置由 Silero 翻转到 WebRTC／禁用时替换旧包装器、取消交付。加载失败不自动重建，不能将超时或取消等待说成取消底层下载／原生线程。合成回归和显式临时模型路径的推理接口探测分别记录，真实语音精度、持续录制、TESTING §4、manager 层释放及平台／分发缺证仍保留，T026 不勾选；不改 vad-rs、manifest／lock，不触真实模型缓存或 Tauri 原生队列。
   **T027 音频构建工具副作用（2026-12-06）**：基线 `80751be89c71588ba3257636342a492c00b06501`。audio crate 无 Bun 功能消费者，仓内已声明的 Bun 调用链另有显式准备；只移除其 build.rs 的 Bun 探测与全局安装，不把 Bun 缺失变成 audio 构建错误。新增独占子进程夹具，以临时 HOME／PATH、成功假 Bun 和拦截安装的假工具运行真实 build script；先证实旧实现触碰工具，再删除并转绿。父测试不修改进程环境。Windows ORT 下载体、`which` 依赖及 manifest／lock 不变，其无摘要、版本兼容与平台门禁仍归 T014。验证限本机 build-script 合同和定向音频回归，不关闭 T025／T026 或完整 D3。
7. **D4**：逐仓库比对旧 rev 与候选上游 tree/patch、manifest feature、许可材料；优先采用已存在可验证的上游正式版。新镜像/上传没有具体目标前不操作；未证明补丁等价或缺平台测试则 blocked。
8. **V1**：映射 FR/SC→Task→测试与真实验收前提；记录所有未解决 provider、来源、许可/平台项；不代 AB 完成 140 T020/T021。

可并行范围：P1 完成后，不共享文件的 provider 逻辑与 D1 研究可分开；`oauth.rs`/OAuth 调用方、`runtime.rs`、desktop `main.rs`、Cargo lock、文档索引与 acceptance 使用单一整合者串行。禁止为了并行让多个 Task 同时修改同一共享入口。

## Migration & Recovery

不触碰数据库 schema、已执行 migration、用户目录、SecretStore 或用户 MCP/外部工具配置。OAuth 切换保留旧凭据和 instance；旧 client 不可刷新时显示需重新授权，不静默删改。D1/D2/D3 供给调整先保留旧可用本地内容/缓存，在新固定内容验证成功后再切换；更新失败不得覆盖可用文件。D4 逐项调整 manifest 与对应 lock，失败恢复本 Task 的 manifest/lock 改动，不动其他依赖。用户回退依赖旧路径时应通过代码版本回滚，而不是重写用户配置；若某变更无法保证这些边界则暂停该 Task。

**平台与构建协调**：所有 `src-tauri` 测试、构建和 App 安装均先与 AB 负责人确认机器级队列/安装槽时段。已知队列 idle 仅是观测，不是授权占用。不得绕过官方 queue/sccache；无法排期时 acceptance 标 blocked。未获用户独立授权不安装/替换本机 App。

## Validation Plan

| 需求/场景 | 精确命令或操作（实现时按真实测试名收窄） | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001–004 / US1 | `cargo test -p screenpipe-connect <实际过滤器>`；先 `-- --list` 确认非零匹配 | 合成 HTTP server + 临时 SecretStore；不访问 HOME/keychain/真实 provider | state 失败、refresh 失败与换 client 保留原 token；获批 provider 请求目标明确；无 secret 日志 | `acceptance.md` C1/C2 表 |
| FR-005 / US1 | `cargo test -p screenpipe-engine <实际过滤器>`；相关 App 前端测试由 Bun 官方入口 | MCP callback/token fixture | localhost 与 scheme 目的地分离，token endpoint 直连 provider；未知 scheme 拒绝 | `acceptance.md` C3-MCP 表 |
| FR-006 / US1 | App Vitest 测试入口及 `bun run test` 相关用例 | fetch mock、无真实 consumer key | Composio consumer 保存合同与旧项保真通过；真实连接/重启/撤权另标 not-run/blocked | `acceptance.md` C3-Composio 表 |
| FR-007 / US2 | `bun run test:tauri <registry 实际过滤器>`（先 list/确认测试映射）；共享纯逻辑优先用非原生测试 | 隔离配置/临时文件系统/假 registry | 断网、坏 JSON、路径越界不破坏既有内容；用户改动不被覆盖 | `acceptance.md` D1 表 |
| FR-008 / US2 | `cargo test -p screenpipe-core <runtime 实际过滤器>` + `bun run test:tauri <prewarm 实际过滤器>` | 临时 package fixture/假 Bun；src-tauri 需协调官方队列 | prewarm 与 spawn 使用同一固定本地资源；失败不阻塞录制且不请求旧 `@latest` | `acceptance.md` D2 表 |
| FR-009 / US2–3 | 收窄受影响 crate tests；`bun run test:tauri <build/resource 实际过滤器>` | 临时下载源、checksum fixture、隔离缓存；T026 另用已取证的公开固定模型副本与显式路径探测推理接口，不访问真实用户缓存 | 错 checksum/部分下载保留已用缓存；恢复不阻塞录制启动；固定来源及权利未确认的真实分发标 blocked，合成／隔离推理不替代真机音频与平台 | `acceptance.md` D3 逐资源表及 T026 新节 |
| FR-010 / US3 | manifest/lock 一致性、`git diff --check` 与受影响 crate `cargo test -p <crate>`；桌面构建走队列 | 固定 rev 内容核验；平台矩阵分别记录 | lock 对应 manifest；补丁/feature/许可不丢；未测平台 blocked | `acceptance.md` D4 逐仓表 |
| FR-011–014 / US2 | 按 AB 140 T020/T021 实际缺口追加针对性验证；不得复用 mock 声称真实持续采集 | 隔离档案；需真实 App/设备的项单列 | 用户配置与历史保真；录制关键路径不等待供给；AB 未关闭事项继续显式显示 | `acceptance.md` V1 表 |

产品 eval 在正式实现 Task 完成时才运行并记录精确命令、退出码与被测 SHA；上述命令中含占位符的过滤器必须先由源码/测试清单替换为实际存在的非零匹配项。禁止裸 `cargo test` 测 `src-tauri` 或绕队列构建。

## Complexity Tracking

无新增通用框架或数据模型。一个 spec 共用验收文件是为避免 C/D 两条独立路线重复治理与证据格式；未决路线用 Task 级 blocked 表达，不增加产品配置层。
