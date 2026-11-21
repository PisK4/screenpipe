# SDD 与 Provider Stage 1 对齐评审

**日期**：2026-11-18。**结论**：业务目标与主要设计成立。用户已选择“扩大为所有构建删 Cloud”，本轮据此同步修订规格、计划、数据模型、合同与验收指南；设计可进入任务拆解，尚未进入实施或连接存储迁移。

本文件记录评审发现与用户随后确认的范围决定。下方“评审时”描述的是修订前状态，最终合同以已同步的 spec/plan/contracts 为准。Stage 1 是候选实现，不是本规格的交付或验收证明；本次文档修订不批准其整支合并。

**历史快照说明**：下文保留来源 worktree 的评审和检查，包括当时“未生成 tasks”和候选代码“未实现”的状态。后续用户已授权在 `fix/local-ai-spec-analysis` 修正文档并生成 [tasks.md](tasks.md)，同时确认 Provider 方案会继续落地。当前责任、版本与实施前置以 [plan.md](plan.md) 为准，不将下方历史状态推断为后续交付事实。

**决定 A 后的适用限制（2026-11-18）**：用户随后选择采用已合入的 aiConnections/connectionId 与迁移，已同步 spec/data-model/contracts/plan/tasks。下文“不新增连接/凭据迁移”和“尚未进入连接迁移”仅为当时范围，已被 spec 的决定 A 与 research R11 替代；本历史评审不重写为当前代码或运行证据。当前基线和 T002 剩余 launcher 门槛见 acceptance。

## 版本与证据

| 对象 | 核对版本与状态 |
|---|---|
| 本工作树 | `fix/local-edition-pipes-e2e`，`7fba33e410c485832a846d5c37bd9a4234b1d9c1`；开始评审时干净 |
| SDD 原始研究 | 应用源码基线 `3adbad2b958e74407e0b5bd8ec4604877180246d`；原始行号仍绑定该版本 |
| Master-2 | 初查 `b9b7d69ddfb6906ce275df4968be29d36b691aab`；期间推进到 `bcba0b325587f70df4d6dbf73cb431a7ea52c4df`，新增 fork-audit 文档，没有本轮相关应用源码变更 |
| Provider Stage 1 | `worktree-provider-stage1-master2`，`90f16c8361b6363ab46b0b21093f412bead80592`；五个提交尚未合入上述 Master-2 |
| Stage 1 merge-base | `09db6086a45b557ec410dc78a176ca821d278fa3`；五提交共改 10 个文件 |

**后续漂移观察（同日）**：文档修订时 Master-2 已推进到 `e1c5249f3598670aa93dff0d2c6f6f683a6c1e78`。对照上表 `bcba0b325`，仅新增 `specs/002-macos-sharing-control-ax/` 的 8 份文档，无应用源码变更；本工作树和 Stage 1 tip 均未变化。这是 Git 差异核对，不是对新集成版本的运行验收。

交接文件、Stage 1 实施计划和早期 connections/schema 评审稿作为输入；实际行为通过固定提交的 diff 和调用方核对。Stage 1 实施计划仍在主 checkout 的 `docs/superpowers/plans/2026-11-17-provider-stage1-implementation.md`，不是本工作树已提交资产。另一会话的测试结果均标为转述，不能算本次重跑。

假设负载是单机持续采集、多窗口、Pi 会话与后台分析共享配置；没有评估服务器多租户规模。以下应用源码短路径相对 `apps/screenpipe-app-tauri/`，Stage 1 行号固定于 `90f16c836`。

## 保留的结论

- 保留内置 AI 与 HTTP/CLI/MCP；先完成桌面配置与 raw Pi 派发，不整体删除 Agent。
- 先复用现有 preset，不新增 aiConnections、模型目录或凭据迁移。保留非空未配置项和既有损坏恢复。
- 保留 unknown/missing Provider 的无损读取与保存设计；保存、执行、发现、连接测试及真实分析分别验证。
- 保留原生最终检查、检查早于复用和副作用、内部用途分流，以及 running-session/prompt/queue/steer/model-switch 检查。
- 保留共享 models/auth 的兼容、桌面 raw Pi 产品 token 隔离、每日总结独立选择与按次同意、错误脱敏。
- 保留真实 Pi、重启与持续 durable capture 的证据要求；不以静态断言或模拟结果代替实机验收。

## 评审发现与已写回的决定

### 1. 所有构建删除 Cloud 与原个人范围合同冲突

**评审时**：001 的 FR-010、research R1/R4、派发合同保留 managed 与独立后台行为。Stage 1 最终实施计划明确选择所有构建删除桌面 Pi Cloud；`pi.rs:2813` 无条件拒绝 Cloud，`use-pi-models.ts:18` 恒为空，两个编辑器无条件隐藏 Cloud。

**问题**：`pi_start_inner` 同时服务后台。`workflows_runtime.rs:671` 将已有 workflow provider 映射为 Cloud，`:888` 经 `activity_history::run_background_pi_with_config`，后者 `activity_history.rs:1140` 调用同一启动函数。全局拒绝会改变原先排除的路径；“没有修改 workflows_runtime.rs”不代表其行为不变。

**用户决定与修订**：2026-11-18，用户明确选择“扩大为所有构建删 Cloud”；该选项的说明已明确包含共用 `pi_start_inner` 的后台 Cloud、Workflow 默认、Activity、首启总结及 hosted E2E 的方案与验收。FR-010、非目标、research、数据模型、合同、计划和兼容验收现已统一为桌面 raw Pi 全 scope 拒绝，纳入 managed Chat、Activity、首启总结、Workflow 与定时 Pipe 到 Chat 的共享入口。后台保留选择/重试规则；独立 CLI、core PiExecutor、ACP 等仍按各自合同运行。原先“仅个人模式拒绝”的建议不再适用。

**不调整的后果**：任务会同时要求“全局删 Cloud”和“组织/后台原行为继续”。文档矛盾已消除，实现与运行验证仍待完成。

### 2. 登录重播种会覆盖限制和已有身份

**现状**：Stage 1 `use-settings.tsx:677` 的 `upgradeAnonymousDefaultPreset` 对默认 prompt、空 endpoint/model/key 的条目执行整体替换；`:659` 生成 chat/pipes。

**问题**：“未编辑”检查没有比较 maxContextChars、maxTokens、defaultPreset 等字段。合成输入 `id=screenpipe-cloud`、`maxContextChars=64000`、`maxTokens=7777`，调用后变为 chat/pipes、上下文限制 200000、maxTokens 缺失，原默认 prompt 也丢失。FR-006/SC-004 要求这些数据与引用保留。

**已写回合同**：桌面路径不按产品订阅重新播种。统一新装种子时保留已保存的旧占位项身份，不批量重命名。补限制被修改、旧 ID 被引用和未配置保存的行为测试；默认/登录修复列入 plan 第一交付组，实现尚未修改。

**不调整的后果**：一次登录就能重置设置并使旧引用失效。

### 3. 拒绝配置仍发生在共享文件副作用之后

**现状**：Stage 1 `pi.rs:2933` 先尝试 fast reuse；`:3030` 处理扩展，`:3033` 准备配置；`:3085` 才解析并拒绝 Provider。

**问题**：Cloud/无配置即使最终失败，也可能先重写 models/auth 或删除扩展。`ensure_pi_config` 在 `:2509` 有 token 时写 Screenpipe auth，在 `:2534` 无 token 时删除它；有效本地 Provider 在 `:3632` 仍能取得产品 SCREENPIPE_API_KEY。配置生成不请求 Cloud 不等于整个桌面准备链没有这些副作用。

**已写回合同**：保留 SDD 的检查顺序与内部用途设计；所有桌面 raw Pi 检查先于复用/目录/扩展/配置准备。桌面路径既不写也不删共享 Cloud auth，不设置并显式移除继承的产品 key；显式登出保留独立清理语义。plan 和 quickstart 已补副作用与环境断言，候选实现仍需修正。

**不调整的后果**：零模型目录请求的单测通过，失败路径仍会改变共享状态或持有无关产品凭据。

### 4. 计划缺少三个交界场景的明确合同

**评审时**：计划同时要求新装未配置、独立后台继续、保留 hosted E2E，并把普通空配置启动统一拒绝。

**问题**：新默认项也会被 Activity/首启总结读取。`activity_history.rs:612` 对空模型返回现有错误；`first_run_summary.rs:507` 将生成错误留在 writing 并延迟重试。另有 hosted E2E 通过公共 pi_start 发 Cloud（`e2e/helpers/pi-conversation-harness.ts:197`），新桌面合同会拒绝；`pi_update_config(None,None)` 又是已有登出/账户清理调用，与普通空配置启动不同。

**已写回合同**：新装未配置不承诺后台自动生成成功，不添加 Cloud fallback；保留首启 writing/延迟重试现状，安全错误可观察，替代体验另案。旧 hosted 公共命令成功用例改为拒绝负路径；成功与 UX 回归改用本地 custom/BYOK fixture。普通/managed 构建同样不能恢复 Cloud，前端 override 不能代替原生模式证据。空参清理命令明确为停止 chat 而不启动，与普通 None 启动报错分开；三类场景均列入验证矩阵。

**不调整的后果**：任务会把首启重试误判为已兼容，或让同一 E2E 同时要求拒绝与 Cloud 成功。

## 应补齐

### 5. 未实现与未验收必须留在任务中

**现状**：Stage 1 有删除目录请求、未配置种子与错误常量，但没有完成 001。

**问题**：`store.rs:2297` 仍持久化 unknown→custom；AIPreset.provider 仍为 enum，缺失字段可补 Cloud（`:1773`、`:1801`）。设置编辑器 `components/settings/ai-presets.tsx:383` 仍要求模型/连接测试，未配置不能保存。每日总结、Chat stale selection、错误脱敏、持久重启等文件不在 Stage 1 diff 中。旧 Cloud 编辑器测试只是源码字符串断言，不是渲染测试。

**已写回计划**：plan 引用下表并按可复用/需修正/未实现/未验收记录候选关系，后续 tasks 按剩余工作与行为测试拆解；保留 Option<String> 等已研究的设计。managed Chat、默认 Workflow、Activity、首启总结与 fresh pi-acp 的相关检查已纳入矩阵。pi-acp 的具体退化风险尚未实测，不能报为已确认故障。

**不调整的后果**：会把局部删除与此前测试数量误认为 FR/SC 已满足，漏掉用户真正可用的配置和分析路径。

| Stage 1 交付点 | 对齐状态 | 001 后续工作 |
|---|---|---|
| 配置生成不拉 Cloud 目录、registry 返回 Result、独立错误提示 | 可复用、需补齐 | 所有桌面 scope 一致；补 unsupported/model/URL/gateway 分类及先检查后准备 |
| 全局 Cloud 删除、恒空目录与隐藏卡片 | 方向可复用、未验收 | 用户已确认范围；补 managed/后台拒绝与独立执行链兼容，不能仅凭未触碰调用方文件宣称通过 |
| 非空未配置种子与共享 prompt JSON | 可复用、需修正 | JSON 只共享 prompt；SDD local-ai 与旧 screenpipe-cloud/screenpipe/chat/pipes 的新装和保留规则须统一 |
| 登录重播种 | 需修正 | 保留 ID/prompt/limits；桌面默认解除订阅耦合 |
| 空参停机 | 可复用、未验收 | 补清理合同与测试，不重启空配置进程 |
| unknown/missing 无损 wire、保存/执行分离 | 未实现 | 保留原值、官方 bindings、两个编辑入口行为测试 |
| 复用前检查、运行中路由、共享 auth 与环境隔离 | 未实现 | SDD 中的 native 调用方和队列检查仍须实施 |
| Chat stale ID、每日总结 Provider/consent、脱敏 | 未实现 | 保留现有 001 交付，不引入连接迁移 |
| 正常/异常重启、真实 Pi、持续 durable capture | 未验收 | 合成测试与实机证据分开记录 |

另有一个小保存缺口：Stage 1 `use-settings.tsx:677` 在返回 false 前已设置非 Pro 的 seed marker；调用块 `:1282` 随后检查 !marker，不能为此设置 needsUpdate。合成复现 marker 在内存为 true、该块未请求保存；若没有其他迁移写入，marker 不持久。桌面订阅重播种移除后无需为它单独保留迁移逻辑；若仍保留该 marker 写入，则修改必须触发保存，不能只单测内存值。

## 是否进入下一阶段

**设计已具备任务拆解条件。** 用户已经确认所有构建移除桌面 Cloud，范围冲突、登录数据保留、检查副作用顺序、后台未配置/hosted E2E/登出空参三个交界场景均已写回设计合同。下一步是 `/speckit-tasks` → `/speckit-analyze` → 按授权实施；任务阶段需用户明确启动，本轮仅完成评审与修订，没有生成 tasks/acceptance。

Stage 1 的实现在未通过 001 验收前仍是候选；后续任务必须保留上表的修正、未实现和未验收项目。无需为拆任务先做连接迁移，也无需先把 Stage 1 整支合入 Master-2。进入任务阶段与宣称产品可用是两道不同的门槛。

**历史范围（已由决定 A 替代）**：handoff 的 Stage 2 是新增 aiConnections 与存储迁移，属于另一项功能。001 的 FR-006 和非目标明确排除。早期 schema-review.md:24–25 把组织模式当作纯编译标记、普通构建不调用原生命令，与当前 `use-is-enterprise-build.ts:65`、`app_mode.rs` 不符；团队/企业移除也不能由评估稿当作已落地。进入该迁移前需另立规格并更新前提。

AGENTS.md 与通用 SDD 指针已由 `b9b7d69dd` 更新；本轮不重复修改。保留原始研究基线与历史检查记录，新评审版本单独记录，不能只换 SHA 冒充重新验收。

## 本次验证与限制

- 核对 Git merge-base、五提交、10 文件 diff、Master-2 期间更新、共享原生调用方与前端消费方。
- `git diff --check Master-2...worktree-provider-stage1-master2`：exit 0。
- 用 Bun 读取固定 tip 的两个实际纯函数，内存转译后以合成设置运行，复现登录重播种字段丢失与非 Pro marker 保存条件缺口；没有读取真实设置/凭据，没有网络请求。
- 未重跑 handoff 转述的 331 个前端测试或 6 个原生测试；未运行产品 Vitest/native suites、bindings、浏览器、E2E、真实模型、录制或重启。代码路径推断不冒充运行验收。
- 初次评审仅新增本记录；用户范围决定后已同步修订本规格的 9 份既有 Markdown。没有修改应用代码或 AGENTS.md，没有生成 tasks/acceptance，没有提交、合并、推送或发布。

**范围修订后的文档检查（2026-11-18）**：

- `bun test scripts/spec-kit.test.ts`：exit 0；3 passed、0 failed、32 次断言，Bun `1.4.4`。该流程测试只在临时目录运行，不生成 001 的 tasks。
- `git diff --check`：exit 0；另对未跟踪的本文件执行直接文本检查，不能只凭 Git diff 覆盖它。
- 本地 `bun -` 内存检查：10 份 Markdown、26 个相对链接、8 个 Bash 代码块通过；围栏闭合、无冲突/待澄清标记、FR-001–FR-010 与 SC-001–SC-006 映射、feature pointer 均通过；Bash 块只用 `bash -n` 检查语法，没有运行其中的产品验收命令。首次检查器不认识 `FR-002/003/004` 简写而失败；补简写/区间解析并自检后重跑通过，未改需求来绕过检查。
- 窄范围措辞扫描与人工复核已清除 managed/background 的 Cloud 回退、按模式播种和 hosted 成功豁免；“个人”剩余用法仅描述用户、历史基线或已否决方案。保留独立 CLI/core/ACP 的兼容边界，不把桌面零请求扩大为全 App 零外呼。
- 未重跑全仓 doc-freshness；原规划记录的既有失败仍保留。应用编译、产品测试、绑定、真实 Pi/录制/重启及平台检查仍为 not-run，留给实施阶段。

## 文档切片检查（2026-11-18；非产品验收）

- 检查时文档 worktree 为 `fix/local-ai-spec-analysis`，提交前 HEAD 为 `ae436cf3635b295ff687e28e0595b09641a5f9da`。本节只记录 001 规格与任务文档检查，不是应用行为、Provider 交付或 FR/SC 通过证据。
- 新版 `tasks.md` 共 38 项：共享/基础及收尾 21 项，US1 6 项、US2 5 项、US3 6 项；任务 ID 连续、故事标签和路径格式通过。标记为可并行的 T003、T016、T020 分属不同文件或只读依赖。
- FR-001–FR-010 与 SC-001–SC-006 共 16 项均有任务映射（100%，无未映射任务）；依赖关系 40 条，无环。绑定顺序、Q1-US1 与 Q1-FULL 时序、后台验收门槛，以及 capture lane 接线和实机录制分开均通过检查。
- 11 份 Markdown 的 31 个相对链接可达；围栏闭合，无空白错误、占位符或冲突标记；11 个 Bash 代码块通过 `bash -n`（含下方分析前置命令），只作语法检查，未执行产品验收命令；本次最终检查覆盖任务与 quickstart 的 E2E 启用条件修订。`git diff --check` 通过。所需 8 个 Bun package scripts 均在 app `package.json` 中找到；`wdio` 来自已声明的 `@wdio/cli`。提交前检查器曾把它误作 package script 而失败，按本地二进制入口重新分类后通过；本 worktree 未安装 WDIO 二进制，应用命令仍为 not-run，未安装依赖。
- `bun test scripts/spec-kit.test.ts`：Bun `1.4.4`，exit 0，3 passed、0 failed、32 次断言。`.specify/extensions.yml` 不存在，没有 before/after task/analyze hooks。
- `fixtures/local-ai-provider-cases.json` 与实施阶段 `acceptance.md` 均未创建；`.specify/feature.json` 未写入。未运行应用编译、产品 Vitest、原生构建/绑定、E2E、Pi 模型请求、真实 BYOK、采集或重启。所有任务仍未勾选。
- 本次另行核验并写入任务的验收细节：旧 hosted specs 改写时引入专用启用约定，显式验收不允许静默 skip，保留非目标 opt-in；普通构建 E2E 与 managed 原生矩阵分开；真实 capture 前重建 local-edition；fresh ACP 初始化回归明确归 T008；Provider 失败在原生日志/事件出口先脱敏，不能只由 UI 隐藏原文。上述都是待实施要求，不是测试通过声明。
- 最终一致性检查在任务生成后按已加载的 `speckit-analyze` 步骤执行：显式前置检查、只读需求/故事/任务/宪章建模，以及重复、歧义、覆盖和依赖核对；没有再次调用 Skill 或运行产品测试。分析阶段没有写文件，以下记录在分析结束后按既有文档修订授权保存。

### 任务生成后的只读分析

前置命令在仓库根目录执行，exit 0，解析出的目录为本规格目录；必需的 spec、plan、tasks 均存在，未写 feature pointer：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/001-local-ai-provider-defaults SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
```

| 项目 | 分析结果 |
|---|---|
| 需求与任务覆盖 | 16/16（100%）；38 项任务全部有需求、故事或验收依据，无未映射任务 |
| 顺序与并行 | 40 条依赖无环；原生类型/调用方先于绑定、US1 子集先于完整 Q1、capture 接线先于实机验收 |
| 宪章 I–V | 范围/基线、录制与隐私、兼容复用、真实证据、流程单一来源均有对应要求，无冲突 |
| 重复与歧义 | 无需处理的重复需求或未决歧义；Provider 在途与实际交付通过 T001/T002 分开 |
| 发现与修正 | I1（LOW）：plan 的“不合并分支”缺阶段限定，与收尾授权易混淆；分析后已限定为文档准备阶段 |
| 收尾状态 | 无剩余 CRITICAL/HIGH/MEDIUM/LOW 产物问题；不构成功能验收，T001–T038 均未完成 |

### 下一步评估与集成限制

- 用户于 2026-11-18 授权将本次 11 份规格文档提交并以 `--no-ff` 合入 `Master-2`，未授权本轮实施应用任务、合入 Provider、推送或发布。检查时本地 `Master-2` 仍为 `ae436cf36`，`git merge-base --is-ancestor Master-2 HEAD` 为 exit 0。本会话的隔离规则已拒绝对其他 checkout 的 Git 访问；`Master-2` 检出在主 checkout，合并必须由有权访问该 checkout 的环境完成，不能绕过。此前主 checkout 存在同路径旧 43 项未跟踪清单，集成前必须重新检查并保留它及其他 WIP，不能覆盖。
- **历史观察（2026-11-18，已被后续交付核验取代）**：当时 Provider 已提交观察点为 `d57236221846cb890e6c350de2ba7d3aa6fbf53d`，选择/隔离/每日总结仍按计划推进。该轮静态观察到 resolver `default/first`、每日总结 `pickPipePreset`、产品 token/建议开关及 `homeDir` 依赖；不得据此推断后续交付状态。当前代码状态以 `acceptance.md` §3 的本轮核验为准。
- 下一轮先从最新 `Master-2` 建立实施切片：T001 记录实际版本与交付差异，随后 T003 合成 fixture 可与 T002 只读接收核对并行；Provider 最终交付已接入后再进入 T004–T010 原生类型、派发边界、绑定与 TS 适配，首个评审增量止于 T017。本轮不创建实施证据骨架或 fixture。来源 worktree 的同批未提交文档后续接入时须与本版对齐，不能覆盖其 WIP。
