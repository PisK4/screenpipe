# Acceptance: 本地 AI 默认配置与托管回退解除

<!-- T001 建立的实施证据骨架；T002 于 Provider 接入后复核。任务勾选不等于 FR/SC 验收通过；failed、blocked、not-run 保持原状。 -->

**创建日期**: 2026-11-18
**本轮范围**: 接入 Provider 交付并按决定 A 完成 SDD 001 实施、局部回归和可执行验收；按 2026-11-21 用户决定，本轮只保证 macOS，Windows/Linux 原生验证移出验收范围。完整启动零副作用、真实桌面 E2E 和独立设备录制仍未验收通过。
**实施 checkout**: 主 checkout 保留既有规格 WIP。T002 交付在 `screenpipe-worktrees/local-ai-launcher-delivery` 完成。T004 起在 `screenpipe-worktrees/local-ai-provider-foundation`（`fix/local-ai-provider-foundation`）实施，基线 `08286a58e81548af019f8ffd01b9696dba984cc2`。
**决定 A 修订基线**: `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e`；Provider merge `dee87bb405f9e14409c6613a8901bc33d33904e9` 为祖先。此前 T002 静态观察点为 `a7c2174a142a92fc9a2c6c0ac7be563e0addf5f0`，历史快照和行号不静默改成新观察。
**规格输入**: `specs/001-local-ai-provider-defaults/`；原始研究基线 `3adbad2b958e74407e0b5bd8ec4604877180246d`，不以研究 SHA 代替验收。
**最新结论（2026-11-21）**：T028–T032 已完成并记录于 §9.28–§9.32。T014 连接模式 ACP 编辑入口已补齐，组件回归、20 文件 Q1 与 typecheck 通过，见 §9.33；T014 仍因 T006 前置门槛保持未勾选。T033 的 local-edition 与普通 edition E2E 二进制构建已通过，但两份真实 App spec 未运行；T034 specs 未运行；T035 因缺少获准的独立录制设备而阻塞。T036 按用户决定仅要求 macOS，复用既有原生矩阵与独立合同证据，Windows/Linux 原生验证移出本轮验收范围，见 §9.40。T037 的 A-* 状态汇总已完成；T038 的文档和格式核对见 §9.35–§9.36；启动守卫、重启 companion 与真实运行阻塞见 §9.37–§9.38；接手后 Q1、合成 fixture、E2E helper 和两种 edition 构建复跑见 §9.42；桌面验收命令的启动前拦截见 §9.43。以上不等于所有 FR/SC 通过，T006–T014、T033–T035 仍有未闭合项。

**收尾状态修订（2026-11-21）**：T028–T032、T036–T038 已完成并勾选。用户随后改用本机签名安装和 Codex Computer Use，安装、无密钥 Chat、旧 Cloud 聊天禁发、401/503/504 错误及同一聊天恢复的实测见 §9.45–§9.46；真实 MacPi 模型回复通过，见 §9.47。这不再是“完全未运行真实 App”。T033 的两种 macOS edition E2E 二进制已构建，但桌面 specs 未运行；T034 有手工场景证据，自动化 specs 仍为 not-run；T035 尚缺记录 ID、认证持久查询和重启后回查。每日总结的原生控件无法通过本轮 Computer Use 可靠读取。T036 的 macOS 原生验证已用既有证据完成；Windows/Linux 按用户决定移出本轮验收范围，未验证且不宣称通过。上述手工结果不替代 T006 的完整启动副作用、T033 重启矩阵或 T035 的完整持久 capture 证明。

**合并记录与遗留事项（2026-11-21，用户决定）**：本规格分支 `fix/local-ai-provider-foundation@1e5f9d64f` 已以 `--no-ff` 合入 `Master-2`，合并提交 `9b2058903`，第一父提交为当时的 `Master-2@3b333587e`，第二父提交为规格分支。按用户决定，本轮合并不重新执行验收；T006、T007–T014、T033、T034、T035 仍未勾选，具体缺口见 §9.48。既有本机手工记录（§9.45–§9.47）不因合并变成自动化验收通过。

## 1. 本轮环境、checkout 与未提交差异

### 1.1 初始 T001/T002 复核的工具与平台（历史，后续原生版本见 §9.4–§9.6）

| 项目 | 实际值 | 说明 |
|---|---|---|
| Bun | `1.4.4` | `package.json` 声明 `packageManager` 为 `1.3.10`；按规划记录实际版本，未升级依赖 |
| Git | `2.55.0` | |
| macOS | `27.0.1`（Darwin `27.0.0`） | 文档/fixture 与隔离 E2E helper 单测；未运行真实 App |
| Cargo / Rustc | 当前 PATH 中不可用 | 未尝试原生构建；任何原生检查需走官方队列入口，本轮不运行 |

### 1.2 决定 A 前的 T002 复核快照（历史）

```text
branch: Master-2
HEAD:   a7c2174a142a92fc9a2c6c0ac7be563e0addf5f0

 M docs/superpowers/plans/2026-11-17-provider-stage1-reevaluation.md
 M specs/001-local-ai-provider-defaults/plan.md
 M specs/001-local-ai-provider-defaults/quickstart.md
 M specs/001-local-ai-provider-defaults/review-stage1.md
 M specs/001-local-ai-provider-defaults/tasks.md
?? docs/superpowers/plans/2026-11-17-provider-stage1-implementation.md
?? specs/001-local-ai-provider-defaults/acceptance.md
?? specs/001-local-ai-provider-defaults/fixtures/
```

两份 `docs/superpowers/plans/2026-11-17-provider-stage1-*` 属其他工作线程，本轮未修改。原有 001 规格文档、fixture 与验收记录均为主 checkout 的未提交/未跟踪输入；本轮更新 `acceptance.md`、`tasks.md`、`plan.md` 与 `review-stage1.md` 的状态/历史说明，未改 Provider 实现或其他会话文件。复核期间 HEAD 从启动时的 `dee87bb40` 前进至 `a7c2174a1`；`git diff --stat dee87bb40 HEAD` 仅有 `AGENTS.md`（2 insertions、2 deletions）。上方状态清单为复核完成时快照，不代表启动时状态。

### 1.3 决定 A 前的文件来源与修改范围（历史）

| 文件 | 性质 |
|---|---|
| `specs/001-local-ai-provider-defaults/acceptance.md` | T001 新建的未跟踪证据骨架；本轮更新 T002 复核、当前基线和验证记录 |
| `specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` | T003 准备的未跟踪共享合成 fixture；本轮仅复跑自检 |
| `specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs` | T003 准备的未跟踪 fixture 结构与合同自检；本轮未修改 |
| `specs/001-local-ai-provider-defaults/tasks.md` | T001/T003 沿用已勾选状态；本轮更新执行前提、T029 状态与后续验收指针 |
| `specs/001-local-ai-provider-defaults/plan.md` | 前序轮次的未提交输入；本轮仅更正规划时态和当前验收指针 |
| `specs/001-local-ai-provider-defaults/review-stage1.md` | 前序轮次的未提交历史评审；本轮仅将 Provider 旧观察标记为历史，并指向当前验收 |
| `specs/001-local-ai-provider-defaults/quickstart.md` | 前序轮次的未提交输入；本轮未修改 |

### 1.4 决定 A 的修订范围与增量基线

`git log -5 --oneline` / `git diff --stat a7c2174a142a92fc9a2c6c0ac7be563e0addf5f0..HEAD` 确认新增 tinfoil 测试修正与设置 Provider/preset 分区；共 7 个 App 文件 `+70/-46`，没有 launcher 交付。此前 §3.4 行号只证明 a7c2174a1 的静态观察，本次未全面复验最新所有调用面。

本次修改限定本规格：`spec.md`、`data-model.md`、`research.md`、`plan.md`、`tasks.md`、`quickstart.md`、三份 `contracts/*.md`、`review-stage1.md` 的历史提示、本文件，以及 `fixtures/local-ai-provider-cases.json`、`validate-local-ai-provider-cases.mjs` 与新增校验器反例测试 `validate-local-ai-provider-cases.test.mjs`。旧文档未提交输入沿用；两份其他线程的 `docs/superpowers/plans/2026-11-17-provider-stage1-*` 未修改。fixture/acceptance 仍未提交，不构成共同交付。

## 2. 本轮任务状态

| 任务 | 状态 | 依据 |
|---|---|---|
| T001 | 已完成 | 本文件记录 checkout、交付边界、责任/证据位置、在途依赖与 A-* 骨架 |
| T002 | **已完成（交付门槛解除）** | Provider merge `dee87bb40` 与 launcher 提交 `822fbded2` 均在共同基线 `85855f3a3`；合入后单测和有限类型检查已复验，完整命令/边界见 §9.3。不是 T011 或 FR/SC 产品验收通过 |
| T003 | 已完成（A 修订） | version 2：36 个操作 case + 9 个迁移 case；1867 项合同断言与校验器 11 个正/反例测试通过（§8.1）；仍未跟踪，未进入共同提交基线，不代表产品 migration/resolver 通过 |
| T004 | 实施树完成，未交付 | provider 无损 wire 与 typed/plugin 保存回归，16 项原生回归通过；见 §9.4 |
| T005 | 实施树完成，未交付 | 内部用途参数成组接线，默认 17 项 / e2e feature 1 项通过；不代表运行期身份校验，见 §9.5 |
| T006 | **代码与局部验证完成；运行验收 blocked，保持 `[ ]`** | 启动准入与连接快照补差已落盘；默认 local-edition、local-edition+e2e feature、非 local-edition 默认 feature 各 61 项回归及两个模式 probe 通过，两个 edition 的 E2E 二进制也已编译。尚缺完整 `pi_start_inner` 零前置副作用的隔离 App 运行证据；当前交接不允许启动真实 App，见 §9.6、§9.34.1 |
| T007 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | 运行期 scope/config 记录与准入、热切身份更新；本任务 6 项 + T009 归一化 1 项同批 7 passed，见 §9.7 |
| T008 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | raw Pi/pi-acp auth 与产品环境隔离；`local_ai_fresh_pi_acp_config_preserves_auth_route` 通过，见 §9.8 |
| T009 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | 官方生成器更新 `lib/utils/tauri.ts`，`bindings:check` 1 passed，见 §9.9 |
| T010 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | `bun run typecheck` 0 error；10 个前端测试文件 106 项通过，见 §9.10 |
| T011 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | PID OS 身份校验、悬空/文件链接约束、Windows taskkill 身份门控、harness 显式项目目录校验；launcher/harness 24 项通过，typecheck 与 E2E bun-tests tsc 均为 0，见 §9.11 |
| T012 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | Rust 与前端新装/缺项统一为 `local-ai` 未配置项，移除订阅重播种；迁移只处理有数据的旧项，新装种子保持未绑定；Rust 4 项、前端 12/52/54 项与修复后 43 项通过，typecheck 0，见 §9.12 |
| T013 | 实现与局部验证完成，未勾选（前置 T006 未闭合） | 未配置 `local-ai` 仅豁免保存与连接测试；已绑定项、hosted alias 与 ACP 先失败且只探测连接快照；发现/连接拒绝 unsupported、缺凭据、非法 URL、托管 origin（含 loopback 覆盖）与重定向；定向 91 项、相关 142 项、UI 导入 114 项通过，typecheck 0，见 §9.13 |
| T014 | ACP 编辑入口已补齐，局部验证完成；保持未勾选（前置 T006 未闭合） | 两个 preset 编辑器在连接模式下都可选择 ACP agent 和自定义命令；使用真实 `AcpAgentPicker` 覆盖创建/切换，清空连接绑定、保留角色字段且不发模型发现请求；三文件 70 tests、Q1 20 文件 350 tests、typecheck 0，见 §9.33；设置页自定义命令表单另有 browser mock 截图。原连接绑定/保真/窄屏证据仍见 §9.14 |
| T015 | 实现与局部验证完成，已勾选 | 唯一明确默认语义：精确 ID 优先、失效 ID 保持未选中；零/多默认均不回落首项；删除重分配改用独立 `pickPresetReplacement`（唯一默认 → 仅剩一项 → 拒绝猜测）；定向 53 项、相邻消费者 68 项通过，全量 vitest 7359 passed（1 项与本次无关的既有日期断言失败），typecheck 0，见 §9.15 |
| T016 | 已完成，已勾选 | 稳定空目录与所有构建零 Cloud catalog 核验；2 文件 46 项通过，见 §9.16 |
| T017 | 已完成，已勾选 | Q1-US1 精确子集 13 files / 209 tests passed、typecheck 退出 0；browser mock 记录新装、未配置保存、旧 Cloud 修复、失效引用的操作前后，以及两个编辑入口、375/320px 与键盘焦点；见 §9.17 |
| T018 | 已完成，已勾选 | 交互 broker 不再回落到首个 preset/任一默认项：显式 ID 精确匹配，失效 ID 与零/多默认返回修复错误；完整有效绑定在旧 provider 缺失/null/未知时通过，未绑定 unknown/Cloud 与坏协议启动前失败，ACP 保持 backend 合同；原生定向 5 项、模块 6 项通过，见 §9.18 |
| T019 | 已完成，已勾选 | 迁移保真、`conn:<id>` 碰撞保护与含凭据未知协议连接保护；前端 3 文件 48 项、typecheck 0、`local_ai_` 原生 28 项与 store 模块 115 项（1 项既有无关失败）通过；写失败回滚、磁盘重建与迁移前后快照恢复补测通过，见 §9.19 |
| T020 | 已完成，已勾选 | Provider 失败受控投影覆盖全部失败出口；前端 10 文件 265 项、typecheck 0、原生 `pi::tests` 116 项与三个 eval grader 通过，见 §9.20 |
| T021 | 已完成，已勾选（场景） | 生命周期 E2E 场景与 harness 账本/设置/拒绝启动 API 落盘；helper 25 项通过、e2e 定向 tsc 无新增（全量 40 条既有诊断）；真实 App suite 留给 T033/T034，见 §9.21 |
| T022 | 已完成，已勾选 | local/普通两种构建清单 1633/1632 个条目、`local_ai_` 各 29 项；local `local_ai_` 28 passed + 1 ignored（隔离探针两次 1 passed），4 个 store 恢复用例、`app_mode`、`local_edition` 均通过，见 §9.22 |
| T023 | 已完成，已勾选（场景与原生接线） | 补齐无 key 连接的原生 env 占位（`screenpipe-local-no-key`）；真实 Chat 无 key/BYOK 两条 lane 的 model 与 Auth 头精确断言；auth/timeout/unavailable/unknown 四类失败后原 Chat 重试、字段保真、raw marker 不入 UI；新增原生 1 项、`local_ai_` 28 passed + 1 ignored、helper 25 项、e2e tsc 无新增；真实 App suite 留给 T033，见 §9.23 |
| T024 | 已完成，已勾选 | 每日总结默认项收敛为 `pipes` → `selectUniqueDefaultPreset`（多默认报修复，不凭顺序挑选）；失效绑定不回读旧字段；工作目录固定 `<activeDataDir>/pi-daily-summary`，无回退；日志只记受控分类；两份总结单测 30 项、prompt evals 34 项、typecheck 0，见 §9.24 |
| T025 | 场景完成；App 未运行 | 每日总结按次确认、唯一默认及原生 limits 保真；补两条本地端点场景，与 T023 构成四格；验证与边界见 §9.25 |
| T026 | 场景完成；App 未运行 | 两份桌面 Chat 场景改用合成本地模型与独立托管请求记录器，原首条消息交互断言保留；见 §9.26 |
| T027 | 已完成，已勾选；真实后台请求未运行 | Activity、首启总结、Workflow、定时 Pipe 统一在入口前执行后台准入；有效连接从 connection 快照读取并丢弃产品 token，首启失败保持 writing 并延迟重试；见 §9.27 |
| T028 | 已完成，已勾选；真实 capture 未运行 | lifecycle spec 增加显式 capture lane、macOS/TCC/设备/实例/端口/认证 fail-closed 前置、authenticated `/health` 与 OCR 持久记录读取；默认 lane 仍 `no-recording`，四类真实故障留给 T035；见 §9.28 |
| T029 | **已完成，已勾选；真实 App 每日总结交互未运行** | `zh-CN.json` 增加 26 条接入后配置、修复、连接校验、错误和每日总结文案；`i18n:prepare` exit 0；复用 T017 的英文/窄屏/键盘证据并补中文每日总结错误截图，见 §9.29 |
| T030 | **已完成，已勾选；真实 App 与 Provider 执行未运行** | Q1-FULL 的 19 文件 / 340 项 Vitest、每日总结 prompt eval 3 文件 / 34 项、typecheck 均 exit 0；见 §9.30 |
| T031 | **已完成，已勾选；真实 App 与 Provider 执行未运行** | 两种构建各列出 1638 项、`local_ai_` 各 33 passed / 1 ignored，managed/personal 隔离 probe 各 1 passed；后台入口、store 恢复和独立 ACP 路由通过；见 §9.31 |
| T032 | **已完成，已勾选；真实 App 与跨平台执行未运行** | Q5 独立 CLI/core/store 合同测试通过；Q1 组织策略/Pipe picker 与 Q2 fresh ACP 结果按记录复用；A-006 仍需 T033/T034/T036 的真实运行证据，见 §9.32 |
| T033 | **部分执行；spec not-run，未勾选** | `SCREENPIPE_LOCAL_EDITION=1` 与 `=0` 的官方 E2E 二进制构建均通过；未启动真实 App、未运行两份 spec，因此没有 E2E 用例结果，详见 §9.34.1 |
| T034 | **not-run，未勾选** | 两个桌面 Chat E2E spec 未运行；需真实 App、显式本地 fixture 与执行用例数，详见 §9.34.2 |
| T035 | **blocked，未勾选** | 没有获准的独立测试 App/设备与 TCC 条件；不停止生产录制、不用模拟数据替代，详见 §9.34.3 |
| T036 | **macOS 范围内已完成，已勾选** | 按 2026-11-21 用户决定仅要求 macOS；原生矩阵、managed/personal probe 与 Q5 独立合同见 §9.31–§9.32，两种 edition E2E 二进制构建见 §9.34.1。Windows/Linux 未验证且移出本轮验收，不声称通过；T006/T033–T035 仍是独立未闭合项，见 §9.40 |
| T037 | **已完成，已勾选** | A-001–A-006、A-BIND、A-UI、A-BG、A-FIRST、A-E2E、A-STOP 已逐项标注通过范围、部分证据、blocked/not-run 与复查位置，见 §7、§9.35 |
| T038 | **已完成，已勾选** | spec/plan/tasks/quickstart/contracts 与实际证据已核对；改动文档链接、格式和差异检查记录于 §9.36 |

## 3. Provider 历史复核与决定 A（最新 launcher 交付见 §9.3）

本节 §3.1–§3.6 保留接管前的交付核验和阻塞事实，时态固定于当时观察点；2026-11-19 接管提交、合入和共同基线复验已替代其中的 launcher 未交付结论。产品差额不因交付门槛解除而通过。

### 3.1 交付通道与 SHA

| 项目 | 实际值 |
|---|---|
| 实施 checkout / HEAD | `Master-2` / `a7c2174a142a92fc9a2c6c0ac7be563e0addf5f0`；Provider 合并提交 `dee87bb40` 仍为祖先，之后仅改 `AGENTS.md` |
| Provider 来源 worktree | `.claude/worktrees/provider-stage1-master2`，分支 `worktree-provider-stage1-master2`，HEAD `7dfde6a959b8f7c934e8b7a5565c40f394d66404` |
| 已接入交付 | `dee87bb405f9e14409c6613a8901bc33d33904e9`（merge `ce144f1d0` + `7dfde6a95`）；Provider stages 2–5 已提交进入当前集成分支 |
| 祖先核验 | `git merge-base --is-ancestor 7dfde6a95 HEAD` exit 0；当前分支包含最终已提交 Provider stages 2–5 |
| Provider 集成差异 | `git diff --stat ce144f1d0 dee87bb40 -- apps/screenpipe-app-tauri`：76 files changed，`+6590 / -1340` |
| 主要来源验收 | `docs/superpowers/2026-11-18-provider-complete-acceptance.md`；仅作 Provider 自身交付记录，不抵扣 001 验收 |

初始交接中的 Provider 状态已被本节记录的 Git/源码核验取代。Provider 已提交代码现在在 `Master-2` 中；这不代表 001 FR/SC 已验收，也不自动改变其合同。

### 3.2 已接入代码与可复用范围（静态核验，非 001 通过）

| 交付面 | 当前代码事实 | 可复用范围与限制 |
|---|---|---|
| AI connections schema 与凭据迁移 | `src-tauri/src/store.rs:1517`、`:1757`、`:1850`；`lib/ai/migrate-ai-connections.ts:45-55`、`:56-114` | 已持久化 `aiConnections`/`connectionId`，旧 key 迁入连接并清空 preset 字段；决定 A 已采用；保真与碰撞差额仍待 T019，见 §3.7 |
| 连接解析与派发配置 | `lib/ai/resolve-connection.ts:97-210`；`src-tauri/src/pi.rs:2918-2953`、`:2334-2408` | 共享 fail-closed resolver 与 connection route 已接入；仍缺 001 原生 scope、session 同准入与最终 origin 统一检查 |
| 前端默认/模型列表 | `lib/hooks/use-settings.tsx:653-675`；`lib/hooks/use-pi-models.ts`；设置连接面板 | Provider UI 和空目录已交付；默认 ID 与唯一明确默认合同仍须 001 补差 |
| 每日总结 | `lib/daily-summary-pi.ts:34-71`、`:270`；`components/rewind/timeline/daily-summary.tsx:152-161`、`:217-227` | 用户 connection 和 `getActiveDataDir()` 已接入；仍优先选 `pipes`，需核验唯一默认、取消/重试和错误脱敏 |
| 原生设置和绑定 | `store.rs:1850-1873`、`lib/utils/tauri.ts` | `AIConnection`、`connectionId` 与生成绑定已提交；Provider 类型仍为枚举，001 wire 保真需求未满足 |
| 桌面 Cloud 基线 | `pi.rs:2329-2335`、`:2844-2865` | Cloud models 注册已移除、旧 hosted preset fail closed；不证明所有用途/session/origin 安全合同通过 |

Provider acceptance 所记的测试、build、E2E 数字是其来源分支结果，本轮未复跑，不用作 001 通过证据。

### 3.3 未提交 WIP（不可复用、不可复制）

Provider 来源 worktree `git status --short` 仍有 5 个已跟踪修改、2 个未跟踪文件，属于隔离 E2E launcher/request-ledger 切片：

- 已跟踪：`e2e/helpers/app-launcher.ts`、`e2e/specs/chat-local-ai-gateway.spec.ts`、`e2e/specs/first-run-ai-summary.spec.ts`、`e2e/specs/pipe-local-ai-gateway.spec.ts`、`e2e/wdio.conf.ts`。
- 未跟踪：`e2e/helpers/app-launcher.test.ts`、`e2e/helpers/gateway-request-ledger.ts`。
- 当前集成基线 `app-launcher.ts:39-68` 仍定义 `killPort()`，`:294-296` 在启动时调用；没有 `SCREENPIPE_E2E_PRESERVE_DATA` 或 `.migrated-from-global` 接入。
- 这些文件未提交/合入。本轮未复制、未修改；不可据此勾选 T011、T021、T026 或 T033–T035。

### 3.4 T002 合同差异基线

以下行号统一按 Provider 合并后的当前源码静态核对（HEAD `a7c2174a1`；应用源码相对 `dee87bb40` 无差异）。此表是差额定位，不代表运行验收通过；凡标注“调用面须逐项核验”的项目，不应视为调用链结论已定案。

| 001 合同 | 当前集成代码核验 | 状态/任务 |
|---|---|---|
| `AIPreset.provider: Option<String>`；missing/unknown 原样往返 | `store.rs:1850-1854` 仍为 `AIProviderType`；`:2402-2421` 将未知值改写为 `custom` | 未满足；T004/T010 按决定 A 保留 `connectionId`/`aiConnections`，无损类型及兼容边界见更新后的合同 |
| 唯一新装 ID `local-ai` | 前端 `use-settings.tsx:660-675` 使用 `screenpipe` 或 `chat`/`pipes`；Rust `store.rs:2156-2176` 使用 `screenpipe-cloud` | 未满足；T012，需统一未配置种子并保留旧 ID 引用 |
| 内部 `PiStartScope` | `pi.rs:3053-3067` 的 `pi_start_inner` 解析配置但没有 scope 参数 | 未满足；T005，涵盖调用方、fingerprint 与 session scope |
| 最终 endpoint origin 统一检查 | `pi.rs:2906-2912` 仅要求 endpoint 是带 host 的 HTTP(S) URL；该检查未拒绝已知 Screenpipe gateway origin | 未满足；T006，需对实际派发 endpoint 做统一 origin 比较 |
| running session prompt/queue/steer/`pi_set_model` 同准入 | `pi.rs:4638-4685`、`:4693-4703`、`:4837-4878`、`:5112-5155` 操作现有 session/queue；没有 001 所要求的统一 scope/当前策略复核。`chat_control.rs:47-59` 先按 request `presetId` 查找，未命中后会选 default，再回退 first | 未满足；T007/T018，失效 ID 必须在投递前报错，不能替换选择 |
| 不注入产品 `SCREENPIPE_API_KEY`；auth/models 与其他 Provider 合同 | `pi.rs:3782-3785` 在非 ACP 且收到 `user_token` 时把 token 注入子进程环境。`:2557-2586` 的普通 `ensure_pi_config` 调用在无 token 时从 Screenpipe 隔离目录的 `auth.json` 移除 `screenpipe` 项；`:1111-1144` 显示其保留其他 Provider credential。调用方检索显示多个 Chat/Activity/summary 路径可提供 token；完整调用面及运行时到达范围尚未逐项核验 | 静态发现缺口；T008/T027 逐调用面确认 token 来源与派发边界、是否应保留隔离 auth 项及其他 Provider 后定案；不能表述为删除全部用户凭据 |
| preserve-data launcher / PID / 端口 / migration marker | 当前集成 HEAD 未包含 §3.3 所列 7 个 WIP 文件改动 | T011 仍 blocked；先等 launcher/harness 正式交付 |
| 每日总结唯一默认、按次同意、活动目录与脱敏 | `daily-summary.tsx:152-161` 仍优先 `pipes`；`:297-298` 显式点击直接调用 `generate()`。合同 `contracts/preset-settings-and-selection.md:49-51` 要求未获持久同意时复用说明所选 Provider/上下文目标的现有对话框，因此缺的是该确认载体/目标说明，不是“完全没有按次授权”。`:259-270` 仍记录原异常并把 message 截断后送入事件；`daily-summary-pi.ts:270` 已使用 `getActiveDataDir()` | 部分；T020/T024/T025 补唯一默认、合同要求的确认交互与错误脱敏；活动目录已接入，不回退工作目录 |
| `local_ai_` 与 fixture 消费 | 001 T003 fixture 在当前工作区未跟踪且不在 HEAD；006 T009 还要求 fixture 进入共同基线后固定来源 | T003 自检不等于共同交付；006 T009 blocked，不能从 WIP 绑定或据此声称产品场景通过 |

### 3.5 接管前 T002 复核结论（历史，已由 §9.3 解除）

T002 是**部分解除但仍 blocked，保持 `[ ]`**：

1. Provider stages 2–5 已提交交付在当前 `Master-2` 可用，SHA `dee87bb405f9e14409c6613a8901bc33d33904e9`；祖先核验 exit 0。
2. tasks.md T002 明确要求 launcher/harness 交付后才进行重叠修改；隔离 launcher/request ledger 仍为 5 tracked + 2 untracked WIP，尚未交付。
3. Provider 已提交代码可静态复用，但 scope、origin、provider wire、默认 ID、token 清理与错误脱敏等仍有 001 补差，见 §3.4。
4. §3.7 的范围决定已完成：用户选择 A，本次规格同步不再阻塞 T002；源码仍等待 launcher 正式交付，后续在独立 worktree 按新合同补差。

### 3.6 Provider 来源验收记录

`docs/superpowers/2026-11-18-provider-complete-acceptance.md` 的 Vitest/native/build/E2E 数据是 Provider 自身范围记录，未在本轮当前 checkout 重跑，不作为 001 的 A-*、FR 或 SC 通过证据。

### 3.7 决定 A：采用已合入连接模型（范围冲突已解除）

2026-11-18 用户明确指示“选 A，按当前连接模型更新规格”。原 FR-006/data-model 的“不新增连接/不迁移 key 位置”与已合入实现的冲突由本次修订替代，不再要求 A/B 裁决。

- 采用 `Settings.aiConnections`、`AIPreset.connectionId` 与唯一既有 `migrateAiConnections()`；preset 保留身份/角色/选择，connection 保存协议/endpoint/key/模型目录。已绑定配置以 connection 为源，失效不回退旧字段；完整有效图不因旧 provider 缺失/null/未知而失败，执行 provider 由协议派生，旧值无损保留；未绑定旧项缺失/未知及显式 Cloud/hosted alias 仍待修复。有效 ACP 先分流。
- FR-006/SC-004、数据模型、三份合同、plan/tasks/research/quickstart 和 fixture 已同步。T004 保留连接图做无损 provider，T010 覆盖 migration/resolver 的消费类型，T019 验证幂等/碰撞/保存失败/恢复，T024 使用同一连接与模型快照及有效 limits。
- 接受迁移不等于接受数据丢失：本次静态重读确认，现实现会在 `conn:<id>` 已存在时直接绑定并清空旧 key，未检查现有连接与旧 key 是否一致。此差额保留到 T019；规范要求冲突时保留原 key/连接/未绑定状态，不能把现实现复制成预期。
- 旧 provider 优先级已明确且有 fixture：`bound-missing-provider` / `bound-null-provider` / `bound-unknown-provider` 使用完整有效图执行且不改旧值，`bound-cloud-provider` 保留显式 hosted 拒绝。`connection-protocol-unsupported` 标为 resolver-only，不作为合法 typed 持久图。
- 本次重核另见 `store.rs:2424-2445` 的 sanitize 会丢弃缺失/未知 protocol 连接；这可能删除其中 key，不因采纳 A 而被接受。T019 要证明原文件/完整快照保留并安全失败或恢复，不要求新增协议；unsupported resolver fixture 不代表未知协议可 typed 存储。
- 旧版只读 preset key 时不保证迁移后凭据可用；不自动反向搬 key，不把 JSON 可读宣称为功能/安全兼容。迁移前后 fixture 与同批提交计数分离，产品结果仍 not-run。

实施位置：主 checkout 含其他会话未提交文档和本规格未提交输入；应用源码实施须在从最新 `Master-2` 建立的独立 worktree 进行。本轮未创建分支/worktree，也未复制规格 WIP。

## 4. 三类前置交付的责任与证据位置

交付状态以 §3 的当前 Git/源码核对为准；下表保留责任与来源证据。Provider 的运行结果只证明其记录所列版本与范围，不直接计入 001。

| 交付面 | 责任线程/切片 | 本轮接收状态 | 证据位置 |
|---|---|---|---|
| 默认与选择修复 | Provider 默认/选择修复、共享 resolver 切片 | 已提交接入；001 默认 ID、唯一明确默认及 wire 保真仍需补差 | 当前代码见 §3.2/§3.4；来源验收 `docs/superpowers/2026-11-18-provider-complete-acceptance.md` 的运行时 resolver、Chat 修复与测试段 |
| 隔离启动 | Provider 切片 2，现由本会话明确授权接管 | 已交付 `822fbded2` / merge `85855f3a3`；16 测试通过，真实 App 尚未运行 | §9.3；来源 ownership 绕过保留历史，不抵扣新切片实际 E2E |
| 每日总结 | Provider 每日总结切片 | connection、显式点击的当次授权与活动目录已提交接入；001 唯一默认、合同要求的未持久同意确认载体/目标说明及错误脱敏仍需补差 | 当前代码见 §3.2/§3.4；来源验收“阶段三”与每日总结提示词 eval；001 自身尚无运行结果 |

001 侧的责任：在 T002 准入后核验合同、复用已满足实现、只补差异（T004–T028），并由 T030–T036 产生独立证据。

## 5. 依赖接收与后续责任

plan“与 Provider 工作线程衔接”是规划时的在途观察；本轮实际接收以 §3 为准。保留研究与来源 SHA，不把规划中的“待交付”当作当前代码事实。

| 交付面 | 001 状态标记 | 001 责任与下一步 |
|---|---|---|
| 桌面 Cloud registry/目录/默认项与修复入口 | **已接入 + 需补差 + 待验收** | T012–T014 核验共用 `local-ai` 种子、各构建与旧配置修复；原生/后台边界按 T005–T008 检查 |
| Chat 失效选择与共享 resolver | **已接入 + 需补差 + 待验收** | T015/T018 复用已交付解析与失效选择处理，补唯一明确默认、stale ID 和主动删除重分配合同 |
| 隔离 launcher、Pi harness、真实 IPC/重启 | **已交付 + helper 合同已验 + 待真实运行** | T002 已解除；T011 的 PID OS 身份、符号链接越界、显式项目目录与 `.migrated-from-global` 合同已有 helper 测试（§9.11），T033/T034 真实运行仍待验，详见 §9.3 |
| 每日总结选择、同意与项目目录 | **已接入 + 需补差 + 待验收** | T024–T025 复用 connection 与 `getActiveDataDir()`，核对唯一默认、取消/retry 和脱敏；不重新实现已交付链路 |
| 无损 wire、原生运行期路由、错误脱敏与全范围验收 | **需补差 + 待验收** | 按 §3.7 已确认的 A 范围完成 T004–T010、T019–T020 等；T029–T036 运行独立验收 |

Provider 已提交交付可用与 001 验收通过是两个状态。决定 A 与 launcher 正式交付已解除 T002；产品差额仍需逐项实施/验收。

## 6. 需求与成功标准跟踪

下表汇总截至 2026-11-20 的实际证据。标为“部分”的项目只代表列出的测试边界通过，不代表整条产品行为已验收。

| 需求 | 目标摘要 | 当前证据状态 | 主要核验/运行任务 |
|---|---|---|---|
| FR-001 | 所有构建新装为可保存的未配置状态 | 部分：T030 前端合同和 T031 两构建 store 恢复通过；真实 App 创建/编辑与正常、异常重启未运行（A-001） | T012–T017、T031、T033 |
| FR-002 | 桌面 raw Pi 链零托管目录/推理请求 | 部分：T031 两构建原生准入和后台入口使用合成 fixture；桌面 E2E ledger 未运行（A-002/A-E2E） | T005–T008、T013、T016、T018、T021、T026–T027；T022、T030–T034 |
| FR-003 | 旧 Cloud 可识别、可修复、不可执行 | 部分：T017/T030 UI 与 T031 原生拒绝合同通过；真实 App 修复路径未运行（A-002） | T004、T006、T013–T014、T019–T021 |
| FR-004 | 无效配置/引用在调用模型前失败 | 部分：Vitest 与 T031 原生准入合同通过；真实 App 端零请求结果未运行（A-002/A-STOP） | T004、T006–T007、T013、T015、T018、T020–T021、T024 |
| FR-005 | 保留各 Provider endpoint/key 规则 | 部分：T030 prompt tests、T031 原生配置与 T032 独立合同使用合成配置通过；本地模型四格真实 Pi 执行未运行（A-003/A-006） | T006、T008、T013、T023–T025 |
| FR-006 | 身份与非目标字段保留 | 部分：T030 前端、T031 原生 store 恢复和 T032 隔离 CLI store 读取通过；真实 App 重启对照未运行（A-004/A-BIND） | T004、T010、T012、T014–T015、T019 |
| FR-007 | Chat/总结按选择执行且失败不换连接 | 部分：T030 组件/prompt 合同通过；Chat/总结真实 Pi 请求、同意/取消/retry 未运行（A-003） | T005、T015、T018、T023–T026 |
| FR-008 | 重启/损坏恢复 | 部分：T031 store 恢复合同与 T019 迁移/last-good 局部回归通过；桌面真实重启未运行（A-001/A-004） | T004、T011–T013、T019、T021 |
| FR-009 | 安全错误与持续录制 | 部分：T030 错误脱敏合同和 T031 首启失败状态回归通过；capture lane blocked，不能判定持续录制（A-005/A-FIRST） | T007–T008、T011、T020、T023–T025、T027–T028 |
| FR-010 | 全桌面 raw Pi 与独立合同 | 部分：macOS T031 两构建、后台入口与 T032 CLI/core/ACP 合同有证据；真实桌面 E2E 未验证（A-006）。Windows/Linux 按用户决定移出本轮验收范围，未验证且不推断通过。 | T004–T010、T015–T016、T018、T026–T027 |
| SC-001 | 新装/回填/正常与异常重启 | 部分：合成设置/store 恢复通过；真实 App 正常/异常重启 not-run（A-001） | T031、T033 → A-001 |
| SC-002 | 配置错误零请求且可修复 | 部分：原生合成准入与 UI 合同通过；真实 App 请求 ledger not-run（A-002） | T022、T030–T031、T033–T034 → A-002 |
| SC-003 | Chat × 总结 × 本地/BYOK 四格 | not-run：真实 Pi/本地兼容端点请求矩阵未执行（A-003） | T030、T033 → A-003 |
| SC-004 | 升级/修复/恢复保真 | 部分：绑定、迁移、store 和 CLI 合同通过；重启前后 App 状态比对 not-run（A-004/A-BIND） | T009、T022、T031–T033 → A-004/A-BIND |
| SC-005 | 故障期间持续持久录制与脱敏 | blocked：没有获准的独立测试 App/设备与 TCC 条件（A-005） | T030、T035 → A-005 |
| SC-006 | 各构建/后台/独立合同 | 部分：macOS 构建、managed fixture、后台、CLI/core/ACP 证据通过；真实桌面 E2E not-run（A-006）。Windows/Linux 按用户决定移出本轮验收范围，未验证且不推断通过。 | T031–T032、T034、T036 → A-006/A-BG/A-FIRST/A-E2E/A-STOP |

## 7. A-* 证据状态汇总（T037）

| 证据项 | 覆盖 | 对应任务 | 状态 |
|---|---|---|---|
| A-001 | 新装、回填、保存、正常/异常重启 | T031、T033 | 部分：T017 browser mock 新装/保存（§9.17），T031 store 回填/恢复合同（§9.31）；真实桌面保存和两种重启 not-run（§9.34.1） |
| A-002 | 旧配置修复、零托管请求、可操作错误 | T022、T030–T031、T033–T034 | 部分：T017/T030 UI 与 T031 原生拒绝合同；真实桌面请求账本和修复流程 not-run（§9.34.1–§9.34.2） |
| A-003 | Chat/总结 × 本地/BYOK 执行矩阵 | T030、T033 | not-run：组件/prompt 测试不是真实 Pi 请求；四格矩阵留待桌面 E2E（§9.34.1） |
| A-004 | 多 preset 修复/恢复保真 | T022、T031、T033 | 部分：T019 migration/last-good、T031 store 合同通过；App 重启前后状态比对 not-run（§9.34.1） |
| A-005 | 真实 capture 在故障期间持久写入/查询/恢复 | T035 | blocked：无获准独立测试 App/设备与 TCC；生产录制不受影响（§9.34.3） |
| A-006 | 构建模式、组织/managed、独立 CLI/core/ACP 兼容 | T031–T032、T036 | 部分：macOS local/普通 native 矩阵、两种 edition E2E 二进制编译、managed fixture、CLI/core/ACP 合同通过（§9.31–§9.32、§9.34.1）；真实 App 尚未验证（§9.34.2）。Windows/Linux 按用户决定移出本轮验收范围，未验证且不推断通过（§9.40） |
| A-BIND | `bindings:generate` → `bindings:check` → `typecheck` | T009、T010 | 通过：官方 generate/check exit 0、binding test 1 passed；typecheck exit 0，命令和版本见 §9.9–§9.10 |
| A-UI | 两处编辑器、Chat、每日总结的中英文/窄屏/键盘证据 | T017、T029、T014 | 部分：英文编辑入口、旧 Cloud/失效引用、375/320px 与键盘、中文每日总结错误状态，以及 T014 ACP 自定义命令表单有 browser mock 证据（§9.17、§9.29、§9.33）；真实每日总结 consent/Cancel 仍未由 browser mock 证明 |
| A-BG | Activity/首启/Workflow/定时 Pipe 后台拒绝与有效路由 | T027、T031 | 原生合成调用链测试通过：各入口经过门禁，scope/连接路由有 `local_ai_` 证据；不代表真实 Provider 请求（§9.27、§9.31） |
| A-FIRST | 首启 writing/延迟重试，不承诺未配置自动生成 | T027、T031 | 原生状态与重试期限合同通过；实际生成未配置摘要未执行（§9.27、§9.31） |
| A-E2E | 改写后的桌面 E2E specs 与请求 ledger | T034 | not-run：T033/T034 均未启动真实 App，0 个 E2E 用例执行（§9.34.1–§9.34.2） |
| A-STOP | `pi_update_config(None,None)` 只停 chat、不 spawn | T031 | 原生定向合同通过；普通空配置启动仍单独拒绝（§9.31） |

每项最终填写要求：实际代码 SHA/相关 diff、精确命令、工具版本、fixture、退出状态、用例数、环境与证据位置；failed/blocked/not-run 保持原状。

## 8. 决定 A 前实际执行的命令与结果（历史）

| 命令/操作 | 结果 |
|---|---|
| `SPECIFY_FEATURE_DIRECTORY=specs/001-local-ai-provider-defaults SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` | exit 0；`FEATURE_DIR` 与 `AVAILABLE_DOCS` 正常返回 |
| 检查 `.specify/extensions.yml` | 文件不存在；无 before/after implement hook |
| `checklists/requirements.md` 扫描 | 16/16 已勾选，0 未勾选；仅为需求质量门，不代表实现验收 |
| `git merge-base --is-ancestor 7dfde6a95 HEAD` | exit 0；Provider stages 2–5 已提交交付仍是当前 `Master-2` 的祖先 |
| `git diff --stat ce144f1d0 dee87bb40 -- apps/screenpipe-app-tauri` | exit 0；76 files changed，`+6590 / -1340` |
| `git diff --stat dee87bb40 HEAD` | exit 0；仅 `AGENTS.md`，2 insertions、2 deletions；Provider 应用代码未在其后变化 |
| `git -C .claude/worktrees/provider-stage1-master2 status --short` | 5 个已跟踪修改、2 个未跟踪文件，均属 launcher/request-ledger WIP；未复制、未修改 |
| `bun specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs` | exit 0；24 个 case、767 项断言、0 错误；needs_repair 17 / unconfigured 1 / executable 6；必需 case、计数器、网关 origin 对照、默认 endpoint 对照及合成数据检查通过 |
| 从 app 目录执行 `bun x vitest run --config vitest.config.ts lib/ai/resolve-connection.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts lib/active-ai-preset.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts lib/hooks/__tests__/use-pi-models.test.tsx lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx` | blocked；无本地依赖时 `bun x` 取得临时最新版 Vitest，配置加载因无法解析 `vitest/config` 与 `@vitejs/plugin-react` 失败；没有测试断言执行 |
| 从仓库根执行 `bun run test:vitest --run lib/ai/resolve-connection.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts lib/active-ai-preset.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts lib/hooks/__tests__/use-pi-models.test.tsx lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx` | blocked；仓库根没有 `test:vitest` script（`Script not found`） |
| 从 `apps/screenpipe-app-tauri` 执行 `bun run test:vitest --run lib/ai/resolve-connection.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts lib/active-ai-preset.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts lib/hooks/__tests__/use-pi-models.test.tsx lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx` | blocked；该 app checkout 缺少 `node_modules`，脚本使用临时 runner 后同样因无法解析 `vitest/config` 与 `@vitejs/plugin-react` 失败；没有测试断言执行 |
| `git diff -- apps/screenpipe-app-tauri/bun.lock` | 无输出；lockfile 未变化，临时 runner 下载没有改写仓库锁文件 |
| `git diff --check` | exit 0；当前已跟踪差异无空白错误 |

> fixture 校验的默认 endpoint 对照限定 `openai` / `anthropic` / `native-ollama`；`custom` 无默认值，`openai-chatgpt` 仅作参考。校验脚本按 Provider 显式映射 case，避免遍历时因缺 case 静默跳过；结果以 767 项断言为准。

本轮 Vitest 处于 blocked/not-run，不是断言失败，也不是通过。应用构建、原生测试、绑定生成、模型请求、真实录制/重启和 E2E 均未运行。

### 8.1 决定 A 修订检查（2026-11-18 至 2026-11-19）

| 精确命令/操作 | 结果与边界 |
|---|---|
| `git rev-parse HEAD`；`git log -5 --oneline`；`git diff --stat a7c2174a142a92fc9a2c6c0ac7be563e0addf5f0..HEAD` | HEAD `01e9093478ebdda5f04c244419788899e24b9e2e`；7 个 App 文件 `+70/-46`，为 tinfoil 测试修正和设置分区；不把旧行号视为全量新基线验收 |
| `git -C .claude/worktrees/provider-stage1-master2 status --short`；`rg -n 'killPort\|PRESERVE_DATA\|migrated-from-global' apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts` | 来源仍 5 tracked + 2 untracked；集成有 killPort，无 preserve-data/marker；launcher 未交付，T002 保持 `[ ]` |
| `bun specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs` | exit 0；version 2，36 操作 case + 9 迁移 case，1867 断言、0 错误；needs_repair 25 / unconfigured 1 / executable 7 / compatibility_control 3。仅合同数据自检，不执行产品 migration/resolver |
| `bun test specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.test.mjs` | exit 0；11 pass / 0 fail / 21 expect；包含有效副本、断链、丢 key、冲突覆盖、失败清 key、legacy 错获执行许可、resolver 输入错配、旧 provider 被改写、resolver-only 被误当持久图、计数混淆、错误 key 来源。测试仅创建并清理自己拥有的临时合成目录 |
| `bun /tmp/screenpipe-001-decision-a-doc-check.mjs` | exit 0；12 份 Markdown、32 个相对链接、11 个 bash/sh 示例语法通过，围栏完整。一次性本地检查脚本不作为唯一验收资产；可按 quickstart 重跑持久 fixture 校验/测试 |
| `git diff --check` | exit 0；已跟踪改动无空白错误 |
| `git diff --no-index --check /dev/null specs/001-local-ai-provider-defaults/acceptance.md` | exit 1；stdout/stderr 为空：新文件与空文件不同，无空白诊断；另以直接文本检查确认 |
| `git diff --no-index --check /dev/null specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` | exit 1；stdout/stderr 为空：新文件差异，不是空白错误 |
| `git diff --no-index --check /dev/null specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs` | exit 1；stdout/stderr 为空：新文件差异，不是空白错误 |
| `git diff --no-index --check /dev/null specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.test.mjs` | exit 1；stdout/stderr 为空：新文件差异，不是空白错误 |
| Bun 直接读取上述四个新文件，检查末尾换行、行尾空白和冲突标记 | exit 0；4 files / 0 whitespace errors；首轮发现 acceptance 缺末尾换行，补齐后复验通过 |
| `git diff --quiet -- apps/screenpipe-app-tauri specs/006-development-feedback-loop` | exit 0；App/006 无本轮 diff，未安装依赖或改 lockfile |
| `git diff --numstat -- apps/screenpipe-app-tauri specs/006-development-feedback-loop` | 无输出；本次没有 App/006 改动，未安装依赖或改 lockfile |
| 检查 `.specify/extensions.yml` | 不存在；无 after_implement hook；本次不重跑一次性初始化 |

初次 fixture 转换用裸 `bun` 加 stdin 只输出 usage，未执行脚本；随后读取 JSON 确认仍为 version 1，再用已检查的临时脚本完成转换。一次脚本执行因自动审批模型暂不可用被拦下，之后重试成功。以上都不是产品测试失败或通过。所有 A-* 仍 not-run。

## 9. 当前剩余工作（2026-11-19 T002 交付后）

- **T002 已完成**：Provider 与 launcher 均进入共同基线 `85855f3a3`，合入后复验见 §9.3；不再等待来源 7 文件 WIP。来源 worktree 原样保留，不删除。
- 当时 T004–T010 尚未开始（现 T004 已完成，见 §9.4）；T011 交付基础已具备、完整 PID 身份/路径与后续 harness 合同仍待核验。T033–T035 真实 App/重启/capture not-run，产品 A-* 保持原状。
- 当前 checkout 已有依赖；§8 的产品 Vitest 缺依赖失败是历史事实，本次没有安装依赖或重跑产品 Vitest。后续在最新 Master-2 的独立工作树中只补合同差额，不以 launcher 单测替代产品验收。
- T019 必须证明连接 ID 冲突/已有绑定/同批写失败/恢复不丢 key；未知协议连接删除风险仍待补差。fixture 仍未提交，006 T009 等待共同交付，不能绑定本地 WIP。
- 本次用户授权仅覆盖 launcher 九文件提交和合入；既有 001 规格/fixture、其他会话文档未提交，无推送或发布，006 仍仅只读评估。

### 9.1 `specs/006-development-feedback-loop/` 并行边界（历史只读评估）

本节固定于并行任务下发前，不代表 006 当前状态。006 底座已进入本实施树基线 `08286a58e`；后续 storage/Ollama guard 评审修复与验收记录位于 `screenpipe-worktrees/browser-mock-scenario-guards/specs/006-development-feedback-loop/`，不在此重复其测试证据或据此宣称已提交/合入。006 T009 仍等待 001 fixture 的共同交付。

**结论**：006 的浏览器 mock 工具切片可与 001 产品补差在独立 worktree 中有边界地并行；这不代表 006 已获本轮实施授权，也不解除 001 的 T002、T009 或产品验收门槛。本节只记录评估，不修改 006 文档或代码。

| 范围 | 判断 | 边界 |
|---|---|---|
| 006 mock 工具底座 | 可独立实施 | 更新 006 自身基线与调用方后，可在 `lib/dev/browser-runtime.ts`、`lib/dev/browser-tauri-mock.ts`、对应测试和 App README 内实施有限场景解析、合成 Settings、局部 fail-closed 与内存会话。006 的 Settings 种子必须包含当前 schema 的 `aiConnections`、preset `connectionId`、对应连接及 `enabled: true` 的模型；不得改生产 Settings/Chat/summary 语义，不得把合成输入称为 001 产品验收。 |
| 006 T009 绑定 001 fixture | **blocked（仅待共同交付）** | fixture version 2 已明确 `inputState`；post-migration case 有完整 `presets/connections` 图、绑定和启用模型，key 在 connection，迁移预期独立列于 `migrationCases`。数据形状分歧已解决；文件仍未跟踪、不在当前 HEAD，未成为共同提交输入。正式交付后由 006 固定 commit/blob SHA 与 `sourceCaseId`，明确把 `presets/connections` 映射为 Settings 字段；不直接绑定本地 WIP、不把兼容 endpoint 对照当作可执行配置。 |
| 001 产品语义验收 | **pending，仍归 001** | `legacy-cloud` / `stale-preset` 最终产品提示依赖 001 T014；每日总结产品交互依赖 T024。006 在这些任务交付前可测 mock 初始化和 IPC 合同，但将产品断言标为 pending，不以合成事件通过替代。 |
| 001 隔离启动与真实验收 | **不由 006 接管** | launcher T011、真实 Pi/重启 E2E T033–T034、真实 capture T035 保留 001 所有权。006 browser mock 不证明数据持久化、Pi 真实执行或录制恢复。 |

006 规格基线 `fa8a72485` 已过时；后续实施应以当时最新集成基线重核 T001 与文件锚点，不得回退代码迎合旧 SHA。其任务依赖仍需按文件单写者串行，例如 mock 文件的 T005→T006→T007→T011→T012、测试文件的 T003→T008→T013；README 可在场景 ID 稳定后按 006 自身依赖推进。原评估时 checkout 缺少 `node_modules`；本轮接管核验发现依赖已存在，但未运行 006 Vitest 或浏览器验收。

静态依据：006 原评估使用其 `tasks.md:19-21,31-35,43-47,53-63,78-81,104-110`；本次重读 `lib/ai/resolve-connection.ts:97-177` 确认它要求连接存在、endpoint 非空、模型存在且启用（URL 格式/网关另查），`lib/ai/migrate-ai-connections.ts:56-114` 确认迁移生成连接并移动 key。fixture 现以 version 2 的稳定 case ID 定位：`valid-local-no-key`、`valid-byok-compatible`、`connection-source-of-truth` 及 `migrationCases`；不再引用旧行号。006 本次未重新全面评审或运行测试，以上仅为依赖/写集边界，不是实施授权。

### 9.2 T002 launcher 交付收敛（2026-11-19 接管前历史）

> 下文保留接管前的来源状态、失败复现及当时待授权事实；用户随后明确选择“接管并交付（推荐）”，授权和已完成交付见 §9.3。

用户本轮要求先解决 T002。集成仍为 `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e`；来源仍为 `worktree-provider-stage1-master2@7dfde6a959b8f7c934e8b7a5565c40f394d66404`。以下是本会话实际核验，不采用其他会话的测试转述。

**交付对象**：`apps/screenpipe-app-tauri/e2e/` 下 7 文件：`helpers/app-launcher.ts`、`helpers/app-launcher.test.ts`、`helpers/gateway-request-ledger.ts`、`wdio.conf.ts`、`specs/chat-local-ai-gateway.spec.ts`、`specs/first-run-ai-summary.spec.ts`、`specs/pipe-local-ai-gateway.spec.ts`。`git log --all --oneline --` 两个新 helper 没有输出；它们未出现在本地可见提交历史。5 tracked diff 为 `+337/-166`，另有两个 untracked helper。不能将来源分支已合入视为未提交文件也已交付。

| 核验/精确命令 | 实际结果 |
|---|---|
| `bun test /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/provider-stage1-master2/apps/screenpipe-app-tauri/e2e/helpers/app-launcher.test.ts` | exit 0；9 pass / 0 fail / 19 expect；只写自行创建的临时目录、绑定临时测试监听端口，不启动 App |
| 来源 `git diff --check` | exit 0；不证明未跟踪 helper 或运行合同已通过 |
| 合成目录复现：先写 `gateway-requests.json`，再调用来源 `prepareE2EDataRoot(root, "synthetic-t002-run", "fresh")` | 稳定触发 ownership marker 拒绝，账本原样保留；没有 App spawn。对应 `wdio.conf.ts:238-246` 先起网关写文件、`app-launcher.ts:425-429` 后认领的真实顺序，原单测未覆盖 |
| `bun .claude/worktrees/provider-stage1-master2/apps/screenpipe-app-tauri/node_modules/typescript/bin/tsc --project .claude/worktrees/provider-stage1-master2/apps/screenpipe-app-tauri/e2e/tsconfig.json --noEmit --incremental false` | exit 2；48 行诊断，其中交付文件命中 `app-launcher.test.ts:5` 缺 `bun:test` 声明，其余为现有 E2E 图错误。不能写成通过 |
| 在来源 app 目录用已安装 TypeScript compiler API、相同 E2E 配置、7 文件为 root、显式 `types: ["node", "mocha", "@wdio/globals/types", "bun"]`、`noEmit=true/incremental=false` | 7 root files / 0 diagnostics；仅证明显式 Bun 类型下的有限依赖图，不等于默认 E2E 配置或全量 typecheck 通过。第一次 compiler API 调用未切正确 cwd，类型查找失败；修正工作目录后取得此结果，未修改任何 tsconfig |
| 检查两 checkout 的本地依赖 | 当前均有 node_modules/TypeScript/WDIO，早前“缺依赖”只描述 §8 当时状态；本轮没有安装或升级依赖，也没有重跑产品 Vitest |

**修复范围与验收门槛**：接管后在从最新 Master-2 建立的 `fix/local-ai-launcher-delivery` 独立 worktree 中承接这 7 个文件，保留来源原样；先认领测试根和执行端口前置，再启动网关/写账本，后续 App 启动只复验归属并复用已认领根，不重复 fresh 清理账本。固定同一 run 身份传到 worker，失败清理仅覆盖本次资源；增加初次运行无预置 marker、固定 runId、新鲜账本和 preserve 重启哨兵的回归。使用已有 Bun 类型声明收敛定向 E2E 类型检查，不靠 App typecheck（其 tsconfig 排除了 e2e）代替。

**尚未授权的交付动作**：此前明确“不复制其他 worktree WIP、不提交/合并”，本次尚未将“解决阻塞”解释为对这 7 个归属不明文件的接管和 Git 写入许可。已联系清理评估会话确认继续保留来源 worktree；对方明确不是维护者，没有授予接管。当前未改来源文件、未新建工作树、未提交/推送/合并。需要用户对上述具体接管范围及验证通过后的 commit/`--no-ff` 合入 Master-2 作一次明确授权；不包含推送、发布、其他文档 WIP、T004 或 006 实施。

T002 保持 `[ ]`，不能用通过的 9 个 helper 测试覆盖已复现的首次启动缺陷。正式交付后在共同基线复验并记录 SHA，才可勾选；完整 T011 与真实重启/录制验收仍保留各自任务。

### 9.3 T002 已交付并在共同基线复验（2026-11-19）

**明确授权**：用户在本会话选择“接管并交付（推荐）”，允许从最新 Master-2 建立 `fix/local-ai-launcher-delivery`，承接来源 7 文件、保留来源原样，修复和验证后只提交该切片并 `--no-ff` 合入 Master-2；不推送、不发布。两份类型配置为避免 Bun 声明污染 WDIO 必需的最小配套，共 9 个 E2E 文件，不包含主 checkout 既有规格/fixture 或其他会话 WIP。

| 交付项 | 实际值 |
|---|---|
| 新 worktree | `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/local-ai-launcher-delivery` |
| 起点 | `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e` |
| 切片提交 | `822fbded2e3dd6be67fe6920f4c6fac0b742632b`，`fix(e2e): 交付隔离 launcher 并修复首次启动账本顺序` |
| `--no-ff` 合并 / 共同基线 | `85855f3a34b48409532c4575decf88975a91f69e`，父提交 `01e909347` + `822fbded2` |
| 提交边界 | 9 files `+771/-180`：来源 7 文件 + `e2e/tsconfig.json`、`e2e/tsconfig.bun-tests.json`；无产品 Rust/React、lockfile、006 或其他文档 |
| 来源保留 | 来源 7 文件 hash 与接管前完全一致，仍在原 worktree；没有删除、重命名或改写来源 |

**修复内容**：WDIO 先检查端口、以 fresh/preserve 认领测试根及准备 Pi migration marker，再启动网关并写 ledger；App 明确 `preserveData:true` 只复验，不再次 fresh 删除账本。run ID/data/Pi 路径传给 worker，Pi override 限测试根内；占用端口或查询工具失败即拒绝、不 kill 未知 PID。PID 文件随 run 数据根定位，停止只操作已有 ChildProcess；完整活进程身份与异常重启仍在 T011/T033。账本以原子 rename 写入、包含 runId/seq/时间戳；读取拒绝其他 run、坏文件、缺失时间戳，调用方要求序号推进，不能把 recorder 失效算零请求。启动失败清理本次网关/代理/计时器并恢复环境，保留测试根供诊断。

**实际验证**（从仓库根执行；配置命令在 app 内通过 Bun.spawn 的 cwd 调用，未安装依赖）：

| 精确命令/方法 | 结果 |
|---|---|
| 新 worktree：`bun test /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/local-ai-launcher-delivery/apps/screenpipe-app-tauri/e2e/helpers/app-launcher.test.ts` | exit 0；16 pass / 0 fail / 39 expect；临时根/临时监听器、子进程和受控 hook mock，无真实 App/网关服务 |
| 合入后：`bun test ./apps/screenpipe-app-tauri/e2e/helpers/app-launcher.test.ts` | exit 0；16 pass / 0 fail / 39 expect，直接验证 Master-2 共同基线 |
| 合入后：`bun apps/screenpipe-app-tauri/node_modules/typescript/bin/tsc --project apps/screenpipe-app-tauri/e2e/tsconfig.bun-tests.json --noEmit --incremental false` | exit 0；0 diagnostics；Bun 测试独立图包含 launcher/ledger |
| TypeScript compiler API：读取 `e2e/tsconfig.json` 原选项、rootFiles 为 launcher/ledger/wdio 与 Chat/first-run/Pipe 三个 specs，`noEmit=true/incremental=false` | 合入后 6 root files / 0 diagnostics；未注入 Bun globals 到 WDIO；不以 App typecheck（排除 e2e）代替 |
| 原 Master-2 与切片分别：`bun <app>/node_modules/typescript/bin/tsc --project <app>/e2e/tsconfig.json --noEmit --incremental false` | 两边均 exit 2、47 行既有诊断；按文件/错误内容比较无新增。全量 E2E 类型检查**未通过**，不是 pass |
| `git diff --check` / 切片 `git diff --cached --check` | exit 0 |
| `git diff --quiet -- apps/screenpipe-app-tauri`；`git merge-base --is-ancestor 822fbded2 HEAD` | 合入后均 exit 0：App 无未提交 diff，切片在共同基线 |
| `rg -n 'prepareE2ERun\|PRESERVE_DATA\|migrated-from-global\|killPort' apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts` | 有 prepare/preserve/marker，无 killPort |
| `git diff HEAD^1 HEAD --stat` 与 `git status --short` | 合并仅九文件；主 checkout 原有规格/fixture 与其他会话文档 WIP 均保持未提交 |

**验证中纠正的失败**：新增测试先因未实现的导出而失败，随后实现；一次回归误要求失败启动删除测试根、另一次误要求固定包装错误，改为保留诊断根/检查拒绝行为后通过。曾给测试注入 Bun reference 导致全量 WDIO `fetch.preconnect` 新诊断，已移除，改成独立 Bun 测试 tsconfig 后回到原基线 47 行。曾从仓库根运行 app 相对测试/配置路径而未匹配，改用明确绝对路径；这些没有计为产品通过。

**当时状态（后续 T004 见 §9.4）**：T002 已勾选，只代表前置交付已接入并完成有限验证。T011 仍 `[ ]`，T004–T010 在该交付时尚未开始，T033–T035 真实 IPC/正常异常重启/持久 capture、所有产品 A-* 保持 not-run。主 checkout 的 quickstart 已将 Pi 路径收进测试 data root，首跑 fresh/同 runId 重启 preserve 明确区分；此文档 WIP 未包含于合并。未推送、未发布、未启动/停止生产录制。

### 9.4 T004 原生设置保真（2026-11-19）

实施树 `fix/local-ai-provider-foundation` 基线 `08286a58e81548af019f8ffd01b9696dba984cc2`。T004 修改 `store.rs`、`activity_history.rs`、`chat_control.rs`、`pi.rs` 和 `workflows_runtime.rs`。`e2e/commands.rs` 使用原有 `PiProviderConfig`，本任务无需修改其字段或签名。工具为 Bun 1.4.4、Cargo/Rustc 1.94.0。

从 `apps/screenpipe-app-tauri` 运行：

```bash
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- \
  local_ai_ provider_stage1_ \
  orphaned_acp_preset_gets_its_provider_back deliberate_non_acp_presets_are_left_alone \
  test_sanitize_legacy_fields_does_not_panic enterprise_managed_preset_survives_settings_persistence \
  acp_cloud_billing_route_survives_preset_persistence legacy_store_without_ai_connections_reads_empty_collections \
  processing_preserves_the_configured_provider_and_scopes_tools --nocapture
```

退出 0，16 项通过、1581 项未匹配。`debug-dev` 构建 1m31s，系统队列占用 1m36s，测试 0.03s。原生日志 `/tmp/screenpipe-006-qa.zM0KxGH9/t004-native.log`。四份 schema 生成差异已单独还原，`git diff --check` 退出 0。

- `AIPreset.provider` 的旧字符串原样往返，缺失/null 保存时省略，非字符串坏值仍失败。孤立旧 ACP 修复、既有 managed preset 和 ACP auth 路由回归通过。
- `tauri-plugin-store` 的临时 `store.bin` 经正常权限修复式保存后重读，比较了 preset 引用、模型与预算、连接 endpoint/protocol、凭据原位置和无关设置。使用 T003 fixture v2，SHA-256 `bc22a93e8c9ff78e47e44b1b862cf96db3720135466d1b594919e52f1d2d49aa`。
- 默认 Cargo feature 的原生单测已跑，`e2e` feature 编译留到涉及该模块签名的 T005。真实 App/Keychain/加密/重启、全构建矩阵和绑定生成仍由各自任务验收。
- 源码和 fixture 仍在实施树。T004 测试通过 `include_str!` 读取共享 fixture，交付时须把 JSON 与测试放入同一提交树。006 T009 仍等待共同基线上的源提交和 blob SHA。

### 9.5 T005 内部用途参数接线（2026-11-19）

实施树与工具版本同 §9.4。`pi.rs` 新增仅 Rust 可见的 `PiStartScope::{UserPreset, LegacyBackground}`；start、prompt、queue、tracked queue、steer 的全部内部调用均显式传入，无默认值，不从 session 前缀推导，不进入 IPC 或持久化。公开入口与交互 Chat broker 固定 UserPreset，Activity wrapper、scheduled Pipe 与 E2E 启动错误 helper 固定 LegacyBackground。首启总结和 Workflow 间接经过 Activity wrapper，无需为接线额外改动。

`pi_set_model` 已加入 Tauri 注入的 `_app: AppHandle`，本任务仅完成注入，尚未读取设置或实施实际会话准入；这部分归 T006/T007。`pi_start_inner` 收窄为 `pub(crate)`，与内部 scope 可见性一致；全仓 Rust 扫描没有外部 crate 调用，该模块只由 App 二进制的私有 `mod pi` 引用。

新增 `local_ai_start_scopes_share_provider_admission` 后先运行官方队列：

```bash
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- \
  local_ai_start_scopes_share_provider_admission --nocapture
```

退出 101：缺少 `PiStartScope` 和解析器第二参数，5 条预期编译错误；队列占用 1m04s 后正常释放。修复后以 §9.4 的同一命令执行完整定向集合，退出 0：**17 passed / 0 failed / 1581 filtered out**，构建 1m22s，队列占用 1m27s，测试 0.06s。日志分别为 `/tmp/screenpipe-006-qa.zM0KxGH9/t005-red.log`、`t005-native-default.log`。

再显式编译 feature-gated 的 E2E 模块并执行非零匹配回归：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app --features e2e -- \
  local_ai_start_scopes_share_provider_admission --nocapture
```

退出 0：**1 passed / 0 failed / 1599 filtered out**，构建 3m42s，队列占用 3m46s，测试 0.00s；日志 `/tmp/screenpipe-006-qa.zM0KxGH9/t005-native-e2e.log`。这证明 `e2e/commands.rs` 的新签名在该 feature 下编译闭合，不是实际 App/Pi E2E。两次成功构建均经官方队列及 debug-dev，无本地回退；已有 unused/dead-code 警告未改。

限制：目前解析器的 `_scope` 不分支，两种用途沿用同一既有 legacy Provider 检查；测试不证明新增 scope 策略、最终 origin、绑定快照或运行期会话身份已受保护。prompt/queue/steer 的 `_scope` 尚未用于检查，fingerprint 和 `PiManager` 尚未纳入 scope；这些仍由 T006/T007 完成。显式 bound-Cloud 的既有绕过仍待 T006。本次未运行 bindings:check，T004 的 wire 变更及后续原生接口须在 T009 统一正式生成/校验，不提前宣称绑定完成。

全仓 `.rs` 调用扫描覆盖 `pi_start_inner`、`pi_prompt_inner`、`pi_queue_prompt_inner`、`pi_queue_prompt_tracked_inner`、`pi_steer_inner` 与 `pi_set_model`，只发现已接线的四个模块。构建重写的四份 schema 已检查并仅还原各自生成噪声；没有改动生产 App、凭据或录制。

### 9.6 T006 启动准入与连接快照（2026-11-19，尚未完成验收）

**状态**：实现及有限原生回归已落盘，T006 保持 `[ ]`。本节更新 §9.5 的 bound-Cloud、最终 origin 与绑定快照缺口；该节的运行期会话身份限制仍然有效，不用本节结果追溯改写历史测试结论。

实施树仍为 `screenpipe-worktrees/local-ai-provider-foundation`，分支 `fix/local-ai-provider-foundation`，HEAD `08286a58e81548af019f8ffd01b9696dba984cc2`；工具沿用 §9.4 的 Bun 1.4.4、Cargo/Rustc 1.94.0。T006 增量修改 `src-tauri/src/pi.rs`、`store.rs`、`activity_history.rs`、`chat_control.rs`，并同步本文件与 `tasks.md`。工作树里的 `e2e/commands.rs` 仅有 T005 的 scope 实参接线；`workflows_runtime.rs` 是前序 T004 的合成 Provider 测试构造及断言，不是本次 T006 新增实现。所有 App 相对路径均在 `apps/screenpipe-app-tauri/` 下。

#### 9.6.1 实际实现与行为变化

- `pi_registry_provider` 在连接 route 派生前拒绝显式旧 Cloud/hosted alias；未绑定 unknown 改报 `unsupported_provider`，空白/missing 仍报未配置。不在错误中插入未受信任 protocol 原值。完整有效绑定不因旧 provider missing/null/unknown 单独失败，旧字段不回写。
- `resolved_pi_endpoint` 供准入与 `models.json` 共用，复用 core 既有 custom Provider 兼容处理，不新建默认值表。只有真正未绑定的 legacy 入口可用既有默认 endpoint；空 connection endpoint 仍失败。禁止集合同时包括默认 gateway 与既有配置解析出的 gateway，以 `Url::origin()` 比较规范化 scheme/host/effective port，合法 API path 不被一概拒绝。
- `pi_config_for_preset` 统一 Chat/Activity 的绑定快照：连接 endpoint/protocol/key、连接内启用模型以及 model→preset 的有效 limits。已绑定失效直接失败，不使用旧 URL/key 或其他连接。有效 ACP 先走既有独立 backend，不套 raw Pi 的连接路由。
- 原生准入再与设置核对：连接/模型存在且启用；protocol 精确匹配；完整规范化 URL 相等，不只是同 origin；key 精确匹配、不 trim，`None` 与空字符串同为无 key；limits 匹配同 connection/model 的有效 preset 快照。Anthropic/Gemini 绑定要求显式 key，OpenAI-compatible/Ollama 可无 key。`PiProviderConfig` 尚无 presetId，本检查不证明前端选中的精确 preset 身份；严格 presetId/default 选择仍属 T018。
- `pi_start_inner` 在 fast reuse、目录创建、配置/扩展准备及 spawn 前读取快照并验证。**fast reuse 现在同样必须先通过准入**，不是复用命中就免检。此处是已核对的代码顺序，完整启动的运行期副作用证据仍缺失。
- **绑定 Activity 的 limits 不再走旧 `clamp(2048,8192)`**，改为 model→preset。新增回归明确 model.maxTokens=9000 生效、模型未设值时 preset.maxTokens=1024 生效；真正未绑定的 legacy Activity 分支保留原 clamp。此行为变化是落实连接快照合同，不是放宽全部后台预算。

#### 9.6.2 设置读取生命周期与限制

`SettingsStore::get()` 可能将 sanitize 结果 set/save/reencrypt；`get_store()` 冷缓存也可能恢复、解密或写盘，因此准入不调用这两条路径。新增 `for_ai_admission()` 只克隆启动时已初始化的 `STORE_CACHE`，从插件内存中的 settings 复用既有 sanitize 后反序列化，不持久化结果；缓存缺失/锁异常以固定设置错误安全失败，不在准入重建，不输出原始设置或 key。Chat 构造、Activity 启动和 `pi_start_inner` 使用该读取。

源码核对表明 `main.rs` 启动先调用 `init_store()`，后者通过 `get_store()` 填充缓存，无需新建初始化流程。tray 遇到 stale resource 会清缓存，下一次正常 tray tick 经原路径重建；其间 AI 准入安全失败。这是代码与生命周期核对，**不是实际 App 中缓存失效/恢复 UX 的运行证据**。

临时插件 store 测试证明：内存 sanitize 可修复 orphan ACP，但调用准入快照 helper 后 plugin raw settings 与磁盘 bytes 不变；结构坏值或缺 settings 时也不写盘。测试使用泛型 helper，不等于静态 Wry 缓存 wrapper 或 App 启动端到端验收。unknown protocol 连接仍会被既有 sanitize 从内存解释中移除；本次不回写，**不代表 T019 的普通设置保存/凭据保护问题已经解决**。

#### 9.6.3 精确命令与结果

以下命令均从实施树 `apps/screenpipe-app-tauri/` 执行，经官方 `test:tauri` 入口、机器级队列、`pre_build.js` 及 `debug-dev`，未使用裸 src-tauri Cargo 或编译回退。仅使用合成设置、临时 store 与本地 wiremock，不读取生产凭据。

先加入两项行为红测：

```bash
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- local_ai_t006_ --nocapture
```

退出 **101**：**0 passed / 2 failed / 1598 filtered out**。bound Cloud 反而返回成功 route；unknown Provider 的错误未包含 unsupported。两项均为预期行为断言失败，不是编译、队列或空匹配错误。构建 1m24s、队列 1m27s，日志 `/tmp/screenpipe-006-qa.zM0KxGH9/t006-red.log`。

修复后首次定向回归：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- \
  local_ai_ provider_stage1_ test_build_models_json \
  connections_derive_independent_routes connection_protocols_map \
  connection_without_protocol two_connections_write connection_api_key \
  known_providers_still_map acp_provider_never_falls_back custom_without_url \
  --nocapture
```

退出 **0**：**55 passed / 0 failed / 1549 filtered out**；构建 1m20s、队列 1m24s、测试 0.02s，日志 `/tmp/screenpipe-006-qa.zM0KxGH9/t006-native-first.log`。这是中间版本证据，早于后续 Chat/Activity、模式 probe 与 endpoint 兼容调整，不能替代最新代码回归。

最新定向回归：

```bash
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- \
  local_ai_ provider_stage1_ test_build_models_json \
  connections_derive_independent_routes connection_protocols_map \
  connection_without_protocol two_connections_write connection_api_key \
  known_providers_still_map acp_provider_never_falls_back custom_without_url \
  activity_history::tests::a_model_preset_keeps_running_raw_pi_attended \
  activity_history::tests::the_selected_agent_preset_wins_over_the_default_preset \
  processing_preserves_the_configured_provider_and_scopes_tools \
  --nocapture
```

退出 **0**：主进程 **61 passed / 0 failed / 1 ignored / 1546 filtered out**；构建 1m25s、队列 1m32s、主测试 0.08s。模式 driver 另起两个隔离原生子进程，各 **1 passed / 0 failed / 1607 filtered out**，均耗时 0.01s，分别打印 `native managed=false; provider admission enforced for both scopes` 与 `native managed=true; provider admission enforced for both scopes`。列表中 ignored 的 `local_ai_t006_isolated_admission_probe` 已被 driver 显式执行，不是漏跑；子进程结果与主进程数字分开记录，不累加冒充独立用例数。日志 `/tmp/screenpipe-006-qa.zM0KxGH9/t006-native-latest.log`。既有 unused/dead-code 警告仍在，未运行 `cargo fix`。

在同一源码上补跑两种构建/feature 组合，过滤集合与上一命令完全一致；以下定义 `filters` 后可原样复验：

```bash
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
filters=(
  local_ai_ provider_stage1_ test_build_models_json
  connections_derive_independent_routes connection_protocols_map
  connection_without_protocol two_connections_write connection_api_key
  known_providers_still_map acp_provider_never_falls_back custom_without_url
  activity_history::tests::a_model_preset_keeps_running_raw_pi_attended
  activity_history::tests::the_selected_agent_preset_wins_over_the_default_preset
  processing_preserves_the_configured_provider_and_scopes_tools
)
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app --features e2e -- "${filters[@]}" --nocapture
SCREENPIPE_LOCAL_EDITION=0 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- "${filters[@]}" --nocapture
```

实际执行使用展开后的同一参数序列，各命令退出 **0**：

| 编译环境 / feature | 主测试结果 | 隔离模式 probe | 构建 / 队列 / 主测试 | 日志 |
|---|---|---|---|---|
| `SCREENPIPE_LOCAL_EDITION=1` / 默认 | 61 passed / 0 failed / 1 ignored / 1546 filtered | personal、managed 各 1 passed / 1607 filtered | 1m25s / 1m32s / 0.08s | `t006-native-latest.log` |
| `SCREENPIPE_LOCAL_EDITION=1` / `e2e` | 61 passed / 0 failed / 1 ignored / 1548 filtered | personal、managed 各 1 passed / 1609 filtered | 1m34s / 1m39s / 0.09s | `t006-native-e2e.log` |
| `SCREENPIPE_LOCAL_EDITION=0` / 默认 | 61 passed / 0 failed / 1 ignored / 1545 filtered | personal、managed 各 1 passed / 1606 filtered | 1m38s / 1m43s / 0.09s | `t006-native-consumer.log` |

日志均位于 `/tmp/screenpipe-006-qa.zM0KxGH9/`。每组两个隔离 probe 均实际执行，各耗时 0.01s，并打印原生 `managed=false/true`；不是 UI override，也不是因主列表 ignored 而跳过。编译环境改变触发了 App 重新编译。`e2e` feature 结果证明当前 feature-gated 模块编译闭合，**不是运行真实 E2E App**；尚未覆盖 `SCREENPIPE_LOCAL_EDITION=0` + `e2e` 的组合，也不证明 Windows/enterprise-build 或完整 App 矩阵通过。

新增测试覆盖：

- `local_ai_t006_bound_cloud_cannot_bypass_provider_admission`、`local_ai_t006_unbound_unknown_is_not_mislabeled_cloud`：拒绝分类与绑定绕过回归。
- `local_ai_t006_connection_fixture_uses_one_snapshot`、`local_ai_t006_connection_failure_never_uses_legacy_fields`：编译消费 T003 fixture v2 的 missing/null/unknown、连接真值源与 BYOK 合成案例；失效引用、禁用模型及 endpoint/protocol/key/limits 漂移失败，不回退旧字段。fixture JSON 本轮未修改，SHA-256 沿用 §9.4。
- `local_ai_t006_endpoint_defaults_and_origins_match_dispatch`：共享 fixture 的 origin 等价形式、legacy 与绑定配置、两个 scope、openai/anthropic/native-ollama/custom 覆盖、默认值与空绑定 endpoint 对照，以及相似域名、不同 scheme/port、IPv6 与合法 API path。wiremock `received_requests` 为空，仅证明此 helper 测试没有请求。
- `local_ai_t006_native_modes_apply_same_admission` / `local_ai_t006_isolated_admission_probe`：复用原生静态模式 seam，在独立子进程验证 personal/managed 均无 Cloud 豁免、两种 scope 均检查。它们仍调用准入 helper，不是运行中的 App/start 验证。
- `local_ai_t006_admission_snapshot_never_persists_sanitize`：临时插件 store 的不回写与错误分支。
- `local_ai_t006_activity_uses_connection_model_limits_without_legacy_key`、`local_ai_t006_chat_uses_connection_snapshot_without_legacy_key`：绑定构造不取旧 key/URL，模型 limits 与失效绑定回归。

既有 `test_build_models_json_repairs_ai_genesis_custom_url` 在最新集合通过，但本轮拟追加的 endpoint/models.json 成对断言及全部 legacy 坏 URL 增强写入被权限明确拒绝、**未应用**；未重试或通过其他工具绕过，不能把拟议覆盖记作已通过。

#### 9.6.4 生成噪声与未覆盖项

官方构建重写四份 `src-tauri/gen/schemas/{acl-manifests.json,capabilities.json,desktop-schema.json,macOS-schema.json}`。已检查 diff 和空暂存区，保存 `/tmp/screenpipe-006-qa.zM0KxGH9/t006-generated-schema.diff`，仅对上述四条路径执行 `git restore --worktree`；随后 `git diff --exit-code -- apps/screenpipe-app-tauri/src-tauri/gen/schemas` 退出 0。不还原其他 WIP，不使用 reset；schema 还原不是产品功能变化。

矩阵补跑再次产生同组生成差异：结构化检查仅见 e2e/webdriver ACL、e2e-harness capability 与 Identifier 列表随 feature 改变；完整 diff 保存为 `/tmp/screenpipe-006-qa.zM0KxGH9/t006-generated-schema-matrix.diff`。随后再次只还原上述四条路径并确认 schema 零 diff，暂存区仍为空。

T006 仍未完成：

1. 尚未直接穿过完整 `pi_start_inner` 观测无效配置的目录/文件/扩展/spawn 与 fast reuse 副作用，不能把纯 helper 或空 wiremock 请求冒充完整启动零副作用证据。2026-11-19 可行性核查：`pi_start_inner` 的参数是具体 `tauri::AppHandle`（Wry），`tauri::test::mock_builder()` 只产生 `MockRuntime` handle；调用链上的 `workflows_runtime::assistant_agent_context`、`workflow_recorder_context` 等也固定 `&AppHandle`。要在单测中直接调用完整函数，只能把启动链大范围泛型化（为测试扩大生产改动）或启动真实 App（需用户明确授权）。因此该项保持 blocked；可执行的下一步是用授权的隔离 App 运行断言：非法配置下既有会话不变、项目目录未创建、合成 auth/扩展文件内容不变、本地请求账本为零，且拒绝发生在 fast reuse、目录创建与 spawn 之前。
2. 原生定向测试已覆盖 local-edition 默认、local-edition+e2e feature 与普通 edition 默认组合；§9.34.1 又补齐 macOS 上两个 edition 的 E2E 二进制编译。仍未启动真实 E2E App、未验证运行时会话与拒绝副作用，也未覆盖 Windows/enterprise-build；不能据编译结果勾选完整运行矩阵。
3. running prompt/queue/tracked queue/steer、`pi_steer_queued`、`pi_set_model`、broker 早返回的实际 session 准入、scope/策略/config 与 fingerprint 仍待 T007；start 前置检查不替代它们。
4. T008 的 raw Pi/ACP auth/env 与真实无 key adapter、T009 官方绑定生成、T010 TS 适配、T011 完整隔离和 T018/T019 均未由本节完成。前端连接测试路径未在本轮修改或对齐，不以 Rust endpoint helper 证明全前端一致。
5. 真实 App/Pi/收费 Provider/Keychain/加密/正常异常重启/录制及跨平台矩阵均 not-run。没有安装、替换或停止生产 App/录制，没有新增 commit/merge/push/PR/发布。本地临时日志不是共同交付，源码与编译期 fixture 仍须同树交付。

#### 9.6.5 2026-11-21 补跑：T006 准入层定向回归

运行前已核对实施树 `screenpipe-worktrees/local-ai-provider-foundation`、分支 `fix/local-ai-provider-foundation`、HEAD `044ef53626ead7bb369c20ceb50b969f032011a5`。运行命令如下，工作目录为 `apps/screenpipe-app-tauri/`：

```bash
cd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/local-ai-provider-foundation/apps/screenpipe-app-tauri
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 \
  bun run test:tauri --bin screenpipe-app -- "pi::tests::local_ai_t006" --nocapture
```

命令经官方 `test:tauri`、机器级原生构建队列、`pre_build.js` 与 `debug-dev` 流程执行，退出 **0**。主进程结果为 **6 passed / 0 failed / 1 ignored / 1631 filtered out**；`local_ai_t006_isolated_admission_probe` 在主进程列表中标为 ignored，由模式驱动器分别启动 managed=false 与 managed=true 的隔离子进程，两边各 **1 passed / 0 failed**，均打印 `provider admission enforced for both scopes`。既有 dead-code/unused-variable warnings 不影响结果。

更早一次官方队列尝试在 Cargo 启动前因 `$PATH` 中找不到 `cargo` 而失败；该次没有编译或执行测试，是启动环境失败，不是测试失败。补入上述 Rust 1.94 工具链目录后，才取得本条记录的成功结果。

本次仅补证既有准入层/连接快照层测试；不调用完整 `pi_start_inner`，不证明该函数运行期的 fast reuse、项目目录、配置/扩展文件或 spawn 零副作用。故 T006 仍为 `[ ]`；完整 `pi_start_inner` 零副作用与真实 App 构建矩阵仍缺证据，其承接方尚未确定，见下段。T033/T034/T035/T036 状态不因本次运行改变。

构建可能重写四份 `src-tauri/gen/schemas/`；这些路径在本次运行前的工作树状态中已是 modified，当前差异无法可靠区分既有 WIP 与本次生成内容，故未还原。保留原样，不将这些 schema 差异归因于本次功能变更。

**待澄清的门槛归属**：2026-11-19 的 T006 门槛修订将完整 `pi_start_inner` 零副作用与真实 App 构建矩阵指向 T031 收尾门；但 T031 当前为 `[x]`，其任务说明及既有验收证据明确排除完整 `pi_start_inner` App 运行零副作用证明。因此，T031 的已勾选状态不能作为 T006 该项门槛已满足的证据，T006 继续保持 `[ ]`。在不改写既有 T031 完成记录的前提下，剩余验收需由用户授权的隔离 App 运行承接，或另行明确指定承接任务/责任范围；本轮不启动宿主真实 App、不自行改门槛，也不抽取纯 helper 冒充完整启动覆盖。

### 9.7 T007 运行期身份与热切准入（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

实现（`apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`chat_control.rs`）：

- `PiManager` 记录 `start_scope`（`PiStartScope`）、`provider_snapshot`（通过准入的实际配置）和 `token_digest`（启动 token 摘要）；`stop()` 清除三项，不把内部用途写入持久化设置或 IPC。
- `pi_launch_fingerprint(project_dir, token_digest, provider_config, scope)` 把目录、token 摘要、scope 及归一化配置一起哈希；相同启动输入仍复用同一指纹，不同 scope 必须不同。
- `acquire_pi_conversation_lease` 在同一 pool 锁内、捕获命令队列前调用 `validate_running_session_admission`：
  - 交互 `UserPreset` 命中无记录或 `LegacyBackground` 的 runtime 时返回 `AI_SESSION_RESTART_REQUIRED`；可信后台可继续向有效 `UserPreset` 会话投递；ACP 保留原运行期语义。
  - 再用当前设置执行与启动相同的快照准入，遗留 Cloud、已删除/漂移的连接、禁用模型在附加提示上下文或 enqueue 前失败，不回退旧字段。
- `pi_prompt_inner`、`pi_queue_prompt_inner`、`pi_queue_prompt_tracked_inner` 携带调用方 scope；`pi_steer_inner` 在附加上下文前核验；`pi_steer_queued` 对已入队项只做配置再检，不重新解释来源。`chat_control.rs` 的交互路径固定 `UserPreset`，通知后台固定 `LegacyBackground`。
- `pi_set_model` 入队前执行同一准入与 `pi_spawn_time_fields_equal`（忽略 provider/model 及时间行，其余 spawn-time 字段变化要求完整重启）；同一 session 的热切请求经 `set_model_guard` 串行，命令完成顺序与身份更新顺序一致。命令成功后 `record_set_model_success` 先核对 `runtime_id`（启动时分配、停止清零），身份一致才用保留的 token 摘要重算指纹并更新 `provider_snapshot`；停止或重建后到达的旧请求被丢弃，失败路径在更新前返回。
- `pi_update_config(None, None)` 继续只停 chat、不 spawn，清理合同未改（既有 `stop_chat_session_for_clear` 回归仍通过）。

实际命令与结果（官方队列，`debug-dev`）：

```bash
cd apps/screenpipe-app-tauri
PATH="$(dirname "$(rustup which cargo)"):$PATH" \
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached \
  bun run test:tauri --bin screenpipe-app -- \
  "local_ai_t007_" local_ai_fresh_pi_acp_config_preserves_auth_route \
  normalize_exported_bindings_sorts_constants_in_place --nocapture
```

退出 **0**：本任务 6 项（`local_ai_t007_running_scope_rules_match_dispatch_contract`、`local_ai_t007_set_model_rejects_spawn_time_field_changes`、`local_ai_t007_set_model_success_updates_reuse_identity`、`local_ai_t007_stale_set_model_cannot_pollute_new_runtime`、`local_ai_t007_running_snapshot_readmission_rejects_stale_and_cloud`、`local_ai_fresh_pi_acp_config_preserves_auth_route`）与 1 项 T009 归一化测试合计 **7 passed / 0 failed / 1608 filtered out / 0.01s**；队列释放 1m 级构建槽后才运行测试。日志 `/tmp/screenpipe-001-t007/t007-t008-final4.log`（此前两次失败均为归一化测试自身的 header 断言写错，实现未改语义，见 §9.9）。

覆盖边界：

- 同一 session 的热切请求由 `set_model_guard` 完全串行，`runtime_id` 阻断停止/重建后的旧请求写入；单测覆盖成功更新与旧 runtime 拒绝。本轮没有真实双命令竞态回放，串行锁本身未做并发压力测试。
- 失败命令保留原身份由“命令成功后才调用更新”保证；另有准入单测覆盖 spawn-time 字段变化拒绝，无真实失败命令回放。
- ACP 只沿用既有运行期语义；新增单测不替代真实 ACP adapter。

### 9.8 T008 raw Pi / pi-acp auth 与环境隔离（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

实现：

- `ensure_pi_config(user_token, provider_config, preserve_screenpipe_auth)` 按 backend 分流：桌面 raw Pi 传 `true`，pi-acp 传 `false`。
- `merge_pi_auth_file` 在 preserve 模式只升级其他 Provider 的凭据形状；不新增、不删除、不改写既有 `screenpipe` 条目，文件不存在时不创建，存在时仅在内容变化后写入并 `harden_secret_file` 保持 0600。pi-acp 保留既有合并写入合同（有 token 写入、无 token 删除）。
- 桌面 raw Pi spawn 前移除继承的 `SCREENPIPE_API_KEY`；本地 API 认证上下文由 `SCREENPIPE_LOCAL_API_KEY` 单独提供，不要求用户填写或持久化假 key；pi-acp 环境不受该分支影响。

证据：`local_ai_fresh_pi_acp_config_preserves_auth_route` 在本节上一命令中通过，使用隔离临时目录验证：带/不带产品 token 时旧 `screenpipe` 条目原样保留（含裸字符串形状），openai/anthropic 路由不变；pi-acp 合并与 fresh 初始化只含所选凭据；raw Pi fresh 初始化不创建托管凭据文件；`auth.json` 模式为 0600。边界：未运行真实 adapter、Keychain、真实 App 或无 key 外部服务；“合并函数单测通过”不等于端到端认证链路通过。

### 9.9 T009 官方绑定生成与检查（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

命令与结果：

```bash
cd apps/screenpipe-app-tauri
PATH="$(dirname "$(rustup which cargo)"):$PATH" \
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run bindings:generate
PATH="$(dirname "$(rustup which cargo)"):$PATH" \
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run bindings:check
```

生成与检查均退出 **0**；检查输出 `specta_bindings::tests::tauri_bindings_are_current ... ok`，**1 passed / 0 failed / 1611 filtered out / 0.01s**。T007 身份更新重构后再复跑同一检查（新增私有 helper，不改变命令面），仍 `ok`、**1 passed / 1612 filtered out**；归一化实现收紧后再次复跑，`ok`、**1 passed / 1614 filtered out**。日志 `/tmp/screenpipe-001-t007/t009-generate.log`、`/tmp/screenpipe-001-t007/t009-check-final.log`、`t009-check-after-t007.log`、`t009-check-final2.log`。非交互 shell 的 PATH 原本不含 `cargo`，按 `rustup which cargo` 的同一工具链目录前置 PATH；仍走官方脚本、机器级队列与 sccache，未改用裸 cargo，也未设置临时 profile。

实际生成差异：`lib/utils/tauri.ts` 仅由生成器更新（1 insertion / 2 deletions），`AIPreset.provider` 变为 `provider?: string | null`，`AIProviderType` 不再从绑定导出；未手改该文件。

确定性修复：tauri-specta 2.0.0-rc.20 用 `HashMap` 保存 constants，导出顺序随进程变化，导致 `bindings:check` 在内容等价时随机失败。`src-tauri/src/specta_bindings.rs` 的 `normalize_exported_bindings` 去掉行尾空白后，只对每段**连续的** `export const` 行按名称排序；注释、空行和多行声明的后续行保持原位，不会被丢弃。新增 `normalize_exported_bindings_sorts_constants_in_place` 覆盖排序、注释保留与重复归一化稳定性，并在 §9.7 的 7 项原生回归中通过。构建重写的四份 `src-tauri/gen/schemas/*` 已检查 diff 后仅还原这四条路径，`git status` 在该目录为零；未还原或改动其他 WIP。

### 9.10 T010 TypeScript 无损适配（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

从 T009 绑定出发，`bun run typecheck` 基线 **58 个 TS error**（`/tmp/screenpipe-001-t007/t010-typecheck-baseline.log`），逐个消费点适配后为 **0**；收尾变更后再跑一次仍为 **0**（`/tmp/screenpipe-001-t007/t010-typecheck-final.log`、`t010-typecheck-5.log`，均退出 0）。

适配原则与落点：

- `lib/model-metadata.ts`：`resolveModelLimits` / `applyResolvedModelLimits` 接受 `string | null | undefined`；未知字符串不获得托管 limits。
- `lib/utils/validation.ts`：删除已不存在的生成 `AIProviderType` 导入；URL/模型/API key 校验接受缺失、null 与任意字符串，仅对已知 provider 施加附加规则（未知值走通用校验）。
- `lib/ai/migrate-ai-connections.ts`：无 provider 字符串的 preset 不生成连接（无法映射 wire protocol），原 provider/url/model 原样保留；已绑定 preset 仍不重写。
- `lib/ai/resolve-connection.ts` 消费侧：已绑定 preset 的解析只看 `connectionId` 与连接协议，缺失/null/未知旧 provider 不影响解析，也不回退旧 url/key。
- 结构类型放宽：`filterAcpPresets`、`filterEphemeralSideConversationPresets`、`SummaryPresetLike`、`summaryPresetModelLabel`、`PresetLike`、`ParseOpenAiModelListOptions`、`Message`、`ChatMessage` 的 provider 均可为 null；ACP 专用分支使用该分支不变量 `"acp"` 字面量。
- 会议聊天（`use-meeting-chat.ts`）：非 ACP preset 改走 `buildPiProviderConfigFromPreset(effective, connections)`，`note-view` 传入 `settings.aiConnections`；失效绑定抛错、不启动、不回退旧 url/key/credential。ACP 分支保持 adapter 语义。
- `lib/workflows/model-provider.ts`：已绑定连接按连接协议接受，旧 provider 缺失/null/未知不再被旧列表提前拒绝；未绑定项仍按已知列表，退役 hosted 模型继续拒绝。`components/workflows/workflow-access.tsx` 同样把已绑定非 ACP preset 视为自定义 Provider；`note-view` 的菜单标签只拼接非空部分。
- 未使用 `as` 强转掩盖错误、未删除字段、未用 Cloud 占位补齐；连接图与唯一迁移未改。

测试（Bun 1.4.4 / vitest 1.6.1）：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  lib/ai/resolve-connection.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts \
  lib/utils/validation.test.ts lib/utils/ai-model-list.test.ts \
  lib/utils/pick-pipe-preset.test.ts lib/utils/preset-appearance.test.ts \
  components/meeting-notes/meeting-summary-presets.test.ts \
  components/meeting-notes/use-meeting-chat.test.tsx lib/chat/external-chat-storage.test.ts \
  lib/workflows/model-provider.test.ts
```

结果 **10 files / 106 tests passed**。新增覆盖：`resolve-connection.test.ts` 的“provider 缺失/null/未知时，已绑定连接仍按协议解析且不回退旧字段”；迁移测试的“provider 缺失/null/未知时不迁移，旧字段原样保留”；`use-meeting-chat.test.tsx` 的“失效绑定 fail closed、不使用旧 preset 字段”；`model-provider.test.ts` 的“已绑定 preset 在 provider 缺失/null/未知时仍可用”。边界：本节只有类型与单元测试证据，浏览器 UI/视觉验证（T017/T029）和真实 App 未运行；未知 provider 的执行拒绝由 T006/T007 的原生准入负责，不由 TS 类型层证明。

### 9.11 T011 launcher/harness PID 身份与目录隔离补差（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

在 §9.3 已交付的 preserve-data/所有权标记、端口 fail-closed、`.migrated-from-global` 基础上，只补 T011 尚未闭合的身份与路径约束：

- `e2e/helpers/app-launcher.ts`：新增 `app-owner.json`，记录本轮 `runId`、`pid` 与 OS 进程身份；`getAppPid()` 跨进程读取时必须同时满足 runId 匹配、pid 文件一致、OS 身份一致，任何一项缺失或不符返回 `null`。`getProcessIdentity()` 在 POSIX 用单次 `ps -p <pid> -o lstart=,comm=`（`LC_ALL=C`）读取创建时间与可执行名，Windows 用单次 PowerShell `Get-Process` 的 `StartTime` 与 `Path`；不读取或持久化命令行参数，查询失败一律 fail closed。`startApp` 在拿不到 PID 或 OS 身份时终止刚启动的进程并拒绝继续；退出事件只清理身份仍匹配的记录；`stopApp` 仍只对本次持有的 `ChildProcess` 发信号，从不按 pid 文件 kill，且不清理其他 run 的有效记录；Windows `taskkill` 也只接收 `ChildProcess` 句柄的 PID，不接收 owner 文件中的 PID。
- `assertInsideRunDataRoot()`：词法检查位于本轮测试根内，再用 `lstat` 解析已存在祖先（包括悬空链接）的链接目标，拒绝根内链接指向根外；悬空链接不再被误判为缺项。`preparePiAgentDir()` 对目录及 `settings/models/auth.json`、`.migrated-from-global` 逐个文件执行同一检查，任何一个文件本身是越界链接都在写入前拒绝；`prepareE2ERun` 仍在 spawn 前写入空的 synthetic 文件与迁移标记，不导入全局 auth。
- `e2e/helpers/pi-conversation-harness.ts`：`piHarnessProjectDir()` 复用同一约束；`restartPi()` 在使用显式 `projectDir` 前再次校验，避免绕过默认参数直达 `pi_start`。
- `e2e/helpers/pi-conversation-harness.test.ts` 新增；`e2e/tsconfig.bun-tests.json` 纳入该文件与 `@wdio/globals/types`。`e2e/specs/screenshot-frame-rate-windows.spec.ts` 改用 `getAppPid()`，不再直接解析 pid 文件。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun test e2e/helpers/app-launcher.test.ts e2e/helpers/pi-conversation-harness.test.ts
bun run typecheck
bun x tsc -p e2e/tsconfig.bun-tests.json --noEmit
bun x tsc -p e2e/tsconfig.json --noEmit
```

- launcher/harness 测试 **24 pass / 0 fail / 67 expect**（日志 `/tmp/screenpipe-001-t011/t011-launcher-tests-9.log`）；覆盖本 run 有效身份、OS 身份不符、其他 run、pid 不一致、缺 owner、已退出进程，`stopApp` 不向未知 PID 发信号，Pi 目录越界、目录链接越界，`auth.json` / `.migrated-from-global` 本身为越界链接时拒绝且根外目标内容不变，以及悬空链接指向根外时拒绝且根外目标未被创建。
- `bun run typecheck` 退出 0、0 error（`t011-typecheck-8.log`）。
- `e2e/tsconfig.bun-tests.json` 定向检查退出 0、0 行（`t011-e2e-bun-typecheck-7.log`）。
- 全量 `e2e/tsconfig.json` 仍为退出 2、47 行 / 40 个既有 `Bun` 类型诊断（`t011-e2e-full-typecheck-2.log`），与 T002 记录的既有基线一致，改动文件无新增诊断。

边界：未启动真实 App、TCC、真实 Pi/窗口/录制或 Windows 运行；Windows 的 PowerShell 身份路径与 `taskkill` 身份门控只经代码路径/类型检查，未在 Windows 实机执行。本节证明 helper 合同与 fail-closed 分支，不证明 T033/T034 的真实重启/捕获验收，也不解除 T006 前置。

### 9.12 T012 新装 `local-ai` 种子与去订阅重播种（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

- Rust `SettingsStore::default()`：新装种子改为 `id=local-ai`、`provider=custom`、`connectionId=None`、`url/model=""`、`apiKey=None`、`defaultPreset=true`、`enterpriseManaged=false`，`aiConnections` 为空；prompt 继续读取前后端共享的 `lib/default-ai-preset.json`，limits 保持 128000/4096。`backfill_default_ai_preset` 继续复用同一构造，组织策略 v2 的空列表例外不变。
- 前端 `makeDefaultPresets()` 收敛为同一条未配置 `local-ai`（`apiKey=null`、`connectionId=null`、`enterpriseManaged=false`、共享 prompt、128000/4096）；`DEFAULT_SETTINGS`、`normalizeSettingsArrays` 与 onboarding 的空列表回填都调用它，不再按订阅状态生成 `chat`/`pipes`/`screenpipe`。
- 删除 `upgradeAnonymousDefaultPreset` 及登录时的替换调用：登录、订阅变化、normalize 与跨窗口读取都不再重播种或替换已保存的 ID、模型、prompt、limits。
- 为承载未配置形态，`lib/hooks/use-settings.tsx` 的本地 `AIPreset` 类型补 `enterpriseManaged`、`connectionId` 与 custom `apiKey: string | null`；未使用 cast 或删除字段。
- 既有历史读取迁移（`pi`→`screenpipe-cloud` provider、`pi-agent`→`screenpipe-cloud` id、退役 Claude 模型 lane）本次未改动，仍由 T019 的迁移保真范围统一处理；本节只保证新种子/登录/normalize 路径不再新增改写。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-collection-normalization.test.ts
bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-collection-normalization.test.ts components/onboarding/engine-startup.test.tsx lib/acp-rollout.test.ts
bun x vitest run --config vitest.config.ts <default-settings/logout/legacy-cloud/selector/use-pi-models 共 10 文件>
bun run typecheck
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- default_preset_is_unconfigured persisted_preset_ids_are_not_renamed valid_settings_without_presets organization_empty_presets --nocapture
```

- 归一化测试 **12 passed**（`t012-normalization-1.log`）；连同 `engine-startup`、`acp-rollout` 共 **3 files / 52 tests passed**（`t012-frontend-tests-1.log`）。
- 默认设置、登出持久化、旧 Cloud 修复、preset 选择器与 `use-pi-models` 共 **10 files / 54 tests passed**（`t012-frontend-tests-2.log`）。
- `bun run typecheck` 退出 0、0 error（`t012-typecheck-2.log`）。
- 原生定向回归经官方队列、`debug-dev`、`pre_build.js`：**4 passed / 0 failed / 1612 filtered out**，构建 1m22s（`t012-store-native-1.log`）；覆盖默认种子字段、旧 ID/prompt/limits 不被 backfill 改写、空列表回填与组织策略 v2 例外。构建重写的四份 `src-tauri/gen/schemas/*` 已仅按该四路径还原，`git diff --exit-code` 退出 0。

**本轮补差（2026-11-19，browser mock 新装核验时发现）**：读取路径的 `migrateAiConnections()` 对所有未绑定、provider 受支持的 preset 无条件生成 `conn:<id>`，把新装未配置的 `local-ai` 种子绑定成空 endpoint、无模型的连接；随后 `isUnconfiguredLocalAiPreset()` 因 `connectionId` 非空返回 false，设置编辑器 “Update preset” 持续禁用，无法保存。这违反“新装 `connectionId=null`、空连接集合；不得因初始化迁移自动选连接/模型”。修复：`lib/ai/migrate-ai-connections.ts` 新增 `hasConnectionDataToMigrate()`，url/model/apiKey 全空时跳过迁移（保留未绑定形态与 prompt/limits），有数据才生成连接；`lib/hooks/__tests__/ai-connections-migration.test.ts` 新增两条回归（新装种子保持未绑定且不生成连接；空项与有数据旧项并存时只迁移后者）。修复后 browser mock `mockProvider=none` 场景为：空连接列表 + 未绑定 `local-ai`，编辑器可保存并出现 “Preset updated”。

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts lib/hooks/__tests__/ai-connections-migration.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts lib/ai/resolve-connection.test.ts
SCREENPIPE_LOCAL_EDITION=1 bun run typecheck
```

- 修复后定向 **3 files / 43 tests passed**（`ai-connections-migration` 12、`settings-collection-normalization` 12、`resolve-connection` 19），退出 0。
- `SCREENPIPE_LOCAL_EDITION=1 bun run typecheck` 退出 **0**、0 error（`/tmp/screenpipe-001-t017/typecheck-after-migration-fix.log`）。
- 该补差属 T012 范围，不解除 T012 的 `[ ]`（T006 门槛仍在）；“有数据才迁移”的完整迁移保真、碰撞与恢复仍由 T019 覆盖。

边界：未运行浏览器 UI/视觉（T017/T029）、reset/listen 的真实运行期路径或真实 App；旧历史迁移的保留/移除由 T019 决定，本节不把“未改动”表述为已验收。

### 9.13 T013 保存/执行分离、连接检查与发现前置边界（2026-11-19，实现与局部验证完成；前置 T006 未闭合，保持 `[ ]`）

- `lib/utils/validation.ts` 新增 `isUnconfiguredLocalAiPreset()`：仅当 `id=local-ai`、`provider=custom`、`connectionId` 为空、`url/model/apiKey` 均为空白时成立。只有该形态豁免 `validateAiPresetConnectionFields` 的 endpoint/model/key 校验，并让 `shouldRequireAiPresetConnectionTest` / `requiresAiPresetConnectionTest(provider, preset)` 跳过连接检查；普通空 custom、`local-ai` 的其他字段偏离仍按原规则。已绑定项（`connectionId` 非空）也跳过旧字段校验，改由连接图决定保存与探测。
- 两个保存入口接入同一判定：设置页 `isFormValid` 允许保存该未配置种子；rewind selector 的提交按钮不再因空 model 禁用，且 test-section 对该形态隐藏。设置页 `runDiagnostics` 在 `connectionMode` 或未配置种子时直接返回，diagnostics 区块同样隐藏，避免用旧 `url/apiKey` 发起探测。
- `lib/utils/ai-preset-connection.ts`：未配置种子在任何请求前拒绝；显式 `screenpipe-cloud` / `pi` alias 始终拒绝，即使携带有效 `connectionId`；ACP 也在此入口拒绝，保持其独立 sign-in/backend 合同。已绑定项先走 `resolvePresetConnection()`，六类错误原样以 `PresetConnectionError.code` 抛出且 `fetch` 零调用，随后只用连接快照（协议派生 provider、`connection.endpoint`、启用模型 id、`connection.apiKey`）构造探测；未提供连接图按 `missing_connection` fail closed；未知/null provider 的完整绑定仍按连接探测。未绑定兼容路径先要求非空 model，并按既有 Provider 规则要求 key（OpenAI/Anthropic/Gemini custom；本地无 key custom 与 Ollama 不受影响），custom 在请求前执行 `validateAiProviderUrl`（http(s)、Gemini 精确入口）。两条路径都对最终 endpoint 执行 http(s)+host 校验（`assertHttpEndpoint`），与 Rust 连接 endpoint 校验对齐。
- 连接测试与发现都拒绝托管网关 origin：`lib/ai/hosted-gateway.ts` 每次都解析原生 `getAiGatewayBaseUrl()`，并同时比较固定默认网关 `https://api.screenpipe.com/v1` 与原生解析出的运行期网关（e2e 构建可覆盖为 loopback）；按规范化 origin 比较，大小写/默认端口/路径不改变判定，相似域名不误伤。解析失败时不发请求；测试通过模块注入固定网关地址，不构成生产绕过。
- `lib/ai/discover-models.ts`：不支持的协议在构造 URL/发请求前抛 `unsupported_protocol`；Gemini 缺凭据抛 `missing_credential`；无法解析的 Base URL 与托管网关 origin 抛 `invalid_endpoint`。发现请求设置 `redirect: "manual"` 与原生 `maxRedirections: 0`，3xx/opaque-redirect 在读取正文前拒绝；既有 1 MB 正文上限、非 2xx 状态码脱敏与超时映射保持不变。
- 连接测试新增 `redirect: "manual"` 与 `maxRedirections: 0`，3xx/opaque-redirect 在读取正文前拒绝，凭据不会随跳转发出。resolver 的入参收窄为 `PresetConnectionSelection`（`connectionId` + `model`），行为不变，使连接检查复用同一解析入口。
- `resolve-connection.test.ts` 固化该未配置种子不可执行（`missing_connection`），并以表驱动覆盖已绑定项的六类 resolver 错误先失败、旧 `url/apiKey` 不参与快照。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts lib/utils/validation.test.ts lib/ai/resolve-connection.test.ts lib/utils/ai-preset-connection.test.ts lib/ai/discover-models.test.ts
bun x vitest run --config vitest.config.ts lib/utils/validation.test.ts lib/ai/resolve-connection.test.ts lib/utils/ai-preset-connection.test.ts lib/ai/discover-models.test.ts lib/utils/gemini-preset.test.ts lib/dev/browser-tauri-mock.test.ts components/settings/__tests__/ai-connections-panel.test.tsx
bun x vitest run --config vitest.config.ts components/rewind/ai-presets-selector.test.tsx components/settings/__tests__/brain-overview.test.tsx lib/acp-rollout.test.ts
bun run typecheck
```

- 定向四文件 **91 passed / 0 failed**（`t013-focused-8.log`）。
- 连同 Gemini preset、browser mock 与连接面板的既有测试 **7 files / 142 tests passed**（`t013-related-8.log`）。
- 导入两个编辑器的既有组件回归 `ai-presets-selector.test.tsx`、`brain-overview.test.tsx`、`acp-rollout.test.ts` 共 **3 files / 114 tests passed**，其中 selector 30 项（`t013-ui-imports-5.log`）。
- `bun run typecheck` 退出 0、0 error（`t013-typecheck-10.log`）。
- 以上为最终代码上的复跑；日志位于 `/tmp/screenpipe-001-t013/`。
- 额外运行完整 `bun run test:vitest`：**648 files passed / 1 failed**、**7314 tests passed / 1 failed**（`t013-full-vitest-1.log`）。唯一失败为 `components/workflows/workflow-run-progress.test.tsx` 的日期文案断言（依赖宿主时区；`TZ=UTC` 下 9/9 通过，见 `t013-unrelated-workflow-1.log`）。该测试导入 `@screenpipe/workflows-ui`，不经过本节改动的 validation/resolver/probe/discovery 文件；如实记为环境相关失败，不并入 T013 通过数，完整套件基线由 T030 统一验收。

边界：未运行浏览器 UI/交互视觉（T014 的渲染/键盘/窄屏回归、T017/T029），未启动真实 App、真实 Provider 或原生构建；T020 仍拥有完整的错误分类/脱敏与 UI/日志出口范围，本节只新增“请求前拒绝”与既有错误透传，不把 Provider 原文脱敏表述为已完成。托管 origin 检查是前端防线，Rust 派发准入仍是最终边界；未配置种子只是可保存状态，未证明任何实际会话可启动。

### 9.14 T014 两个 preset 入口的连接绑定、保真与窄屏回归（2026-11-19，部分实现与局部验证；编辑器内新建/切换 ACP 入口待补；前置 T006 未闭合，保持 `[ ]`）

- 设置页（`components/settings/ai-presets.tsx`）：完整有效绑定即使旧 provider 缺失/null/未知也可保存，`isFormValid` 只要求连接存在且模型在该连接的启用目录内；保存保留原 provider（含缺失/null/未知）、connectionId、ID、prompt、apiKey 与 limits，未编辑绑定的完整保存结果逐字段等于原项。hosted alias 即使带有效连接也禁止保存，必须先显式选择连接完成修复。切换连接时仅新项或 hosted 修复采用协议派生 provider；已有缺失/null/未知/已知旧值原样保留，也不再清空旧 `url`/`apiKey`，共享 `aiConnections` 保持原样。空 prompt 不再被 `DEFAULT_PROMPT` 覆盖（校验允许空值，仅对 1–9 字符报错）；连接模式跳过已知模型的 limits 自动改写、模型目录拉取与 Ollama `/api/show`，避免打开即重写未编辑字段或发请求。
- rewind 入口（`components/rewind/ai-presets-selector.tsx`）：`AIPresetDialog` 此前在重建 `defaultPreset` 与提交时丢掉 `connectionId`，现两处显式传递；编辑已绑定项时保留缺失/null/未知 provider 与 null apiKey，不再用 `openai`/空串预填，空 prompt 同样保留。`AIProviderConfig` 新增连接模式表单：只展示连接列表与启用模型，重绑改 `connectionId`/首个启用模型并按上述规则处理 provider，不动旧 `url`/`apiKey`；未配置 `local-ai` 种子在连接列表为空或有连接时都可保存，连接失效/模型停用/hosted alias 未修复时显示提示并禁止提交，`handleSubmit` 对 `fireEvent.submit` 绕过 disabled 的直接提交执行同一组校验，不自动换连接或模型。连接模式下跳过 OpenAI/Ollama 模型发现、ChatGPT 目录、Ollama `/api/show` 与 limits 自动改写，不向旧 `url`/key 发请求，也不显示连接测试；测试仍由连接面板负责。
- 绑定 preset 的 endpoint/key 不在编辑器出现，显式连接编辑仍只在 `ai-connections-panel.tsx`，本轮该文件无逻辑修改。未绑定旧项沿用既有 BYOK 兼容表单，这是 `ai-presets-legacy-cloud.test.tsx` 已要求的修复路径（“Use an API key”后出现空 URL 且不联网），本任务未删除该入口；连接模式按 provider 分流，ACP preset 不受连接模式接管：新增回归证明 `aiConnections` 非空时已有 ACP preset 仍渲染 ACP 分支、保存保留 `provider: "acp"` 与 `acpAgent`、不发发现请求（该测试把 `AcpAgentPicker` 固定为 stub，只证明路由与保存，不证明真实选择器可用）。连接存在时设置编辑器内“新建 ACP preset/切换现有项到 ACP”的入口不可见，这是 Provider 已交付（HEAD `65401868e` 已存在）的连接模式表单形态；本任务未补该入口，列为 T014 未闭合项，不能据此宣称 ACP 完整保留。另有 `lib/chat/imported-chat-preset.ts` 的导入聊天路径可创建 ACP preset（`lib/chat/imported-chat-preset.test.ts` 覆盖，受 rollout 与 managed 策略门控，非本编辑器路径，未运行其 UI），不构成等价编辑入口。
- 窄屏：rewind 弹出层的 `min-w-[500px]` 改为 `min-w-[min(500px,calc(100vw-2rem))]`，避免 500px 最小宽在窄屏溢出；最终视觉证据仍由 T017 的 browser mock 提供。
- 新增 `components/settings/ai-presets.test.tsx` 覆盖设置页的 ID/prompt/limits 保真（含空 prompt）、null/缺失/未知 provider 有效绑定保存、重绑保留 legacy 字段、hosted alias 修复门控、打开绑定项（OpenAI 与 Ollama）零发现请求与零 limits 改写、取消零写入、禁用保存点击零写入、连接存在时 ACP preset 保持 ACP 分支且保存不自动选 Cloud、无连接种子（有/无 `aiConnections`）可保存且零请求、无连接时 provider 卡键盘可达与 320px 视口下控件可达；`components/rewind/ai-presets-selector.test.tsx` 新增 “AIPresetDialog connection binding” 一组，覆盖完整 `AIPresetDialog` 的绑定展示、启用模型过滤、重绑保留 legacy 字段、取消、焦点落入对话框、零连接探测、hosted 修复门控、未知 provider 保留、null provider 保存、绕过 disabled 的直接 `fireEvent.submit` 被同一组校验拒绝（连接缺失/模型停用/hosted alias），以及种子在有/无连接时均可保存、绑定 Ollama 零 `/api/show`。既有 `ai-presets-connection-binding.test.tsx`、`ai-presets-legacy-cloud.test.tsx`、`ai-connections-panel.test.tsx` 继续通过。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts components/settings/ai-presets.test.tsx components/rewind/ai-presets-selector.test.tsx
bun x vitest run --config vitest.config.ts components/settings/ai-presets.test.tsx components/rewind/ai-presets-selector.test.tsx components/settings/__tests__/ai-presets-connection-binding.test.tsx components/settings/__tests__/ai-presets-legacy-cloud.test.tsx components/settings/__tests__/ai-connections-panel.test.tsx components/settings/ai-provider-choices.test.tsx components/settings/__tests__/connection-credential-forms.test.tsx components/activity-ledger.test.tsx components/chat/standalone/composer-controls-row.effort.test.tsx components/chat/standalone/composer-controls-row.test.tsx components/meeting-notes/meeting-chat-panel.test.tsx components/settings/__tests__/brain-overview.test.tsx components/settings/__tests__/live-view-ai-composer.test.tsx components/settings/pipe-preset-chain.test.tsx components/workflows/workflow-model-selector.test.tsx lib/acp-rollout.test.ts
bun run typecheck
```

- 两个 T014 直接测试文件 **60 passed / 0 failed**（`t014-ui-tests-6.log`）。
- 连同导入两个编辑器的既有 UI 回归 **16 files / 284 tests passed**（`t014-related-5.log`）；该数字与 §9.13 的套件有重叠，不相加。
- `bun run typecheck` 退出 0、0 error（`t014-typecheck-6.log`）。
- 日志位于 `/tmp/screenpipe-001-t014/`。

边界：jsdom 不计算布局，窄屏只证明控件存在与可访问，不证明实际视觉；T017 的 browser mock 仍需补设置页、rewind 与窄屏截图。未运行真实 App、ACP 登录、真实 Provider 或原生构建；连接面板的模型发现/删除引用规则沿用既有测试，本节未新增运行期派发证据。零连接旧 BYOK 表单沿用既有兼容路径；已有 ACP preset 的连接存在回归只覆盖路由与保存（picker 为 stub），连接存在时编辑器内新建/切换 ACP 入口不可见是 T014 未闭合项，导入聊天创建 ACP 的路径仅有既有单测、未跑 UI。

### 9.15 T015 唯一明确默认与失效选择语义（2026-11-19，实现与局部验证完成）

- `lib/active-ai-preset.ts`：新增 `selectUniqueDefaultPreset()`，仅在列表存在**恰好一个** `defaultPreset` 时返回该项。`resolveActiveAiPreset()` 的 null 分支改为调用它：零个默认、多个默认都返回 `null`，不再取首项或第一个默认项；非空 `preferredPresetId` 仍只做精确匹配，失效 ID 继续返回 `null`（保留原值供用户修复），不回落。ACP 与显式切换不受该函数影响。
- 删除重分配与“从未选择”语义分离：新增 `pickPresetReplacement()`，顺序为「唯一明确默认 → 新列表恰好剩一项 → 否则拒绝」。`lib/ai-preset-deletion.ts` 改用它，失败时抛出可操作错误「Set one default preset first」，避免删除后在多个候选中凭顺序挑选。既有 `saveWithPresetReassignment` 的依赖重分配、活动项、会话与 localStorage 交接合同不变。
- `components/chat/standalone/hooks/use-pi-session-lifecycle.ts`：首次无历史选择时改用 `selectUniqueDefaultPreset()`；零/多默认保持未选中（`selectionInitializedRef` 不置位）并交由配置界面修复，不自动启动请求；已保存/活动 ID 的精确查找、失效 ID 保留、删除替代关系与 ACP 分支均未改动。
- 测试：`lib/active-ai-preset.test.ts` 把“无默认回落到首项”改为断言 `null`，新增多默认返回 `null` 与 `pickPresetReplacement` 的四类边界；`components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx` 把隐式默认失效用例的前提改为唯一默认项，并新增“零默认保持未选中”用例。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts lib/active-ai-preset.test.ts lib/ai-preset-deletion.test.ts components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx
bun x vitest run --config vitest.config.ts lib/chat/use-preset-reassignment.test.tsx components/settings/__tests__/brain-overview.test.tsx
bun x vitest run --config vitest.config.ts   # 全量
bun run typecheck
```

- 定向三个文件 **53 passed / 0 failed**（`/tmp/screenpipe-001-t015/` 下定向日志）。
- 相邻消费者（删除重分配、brain-overview）**68 passed / 0 failed**。
- 全量 Vitest **649/650 文件通过、7359 passed**；唯一失败 `components/workflows/workflow-run-progress.test.tsx` 断言硬编码日期 `Sep 16`，实际渲染 `Through Sep 17, 5:08 AM`，该测试只导入 `@screenpipe/workflows-ui`，不经过本次修改的模块，属既有日期相关失败，未修复。
- `bun run typecheck` 退出 **0**（`/tmp/screenpipe-001-t015/typecheck.log`）。

边界：本节只证明前端选择解析与删除重分配的单元行为；`use-pi-session-lifecycle` 的浏览器 mock 渲染不证明真实 App 的会话启动、ACP 登录或原生派发。`components/meeting-notes/meeting-summary-presets.ts` 与 `components/activity-ledger.tsx` 仍保留各自的 `defaultPreset` 回落逻辑，不在 T015 范围，留给 T018 的后台/投递规则统一核对。

### 9.16 T016 稳定空目录与零 Cloud catalog 核验（2026-11-19，核验完成）

- `lib/hooks/use-pi-models.ts` 当前实现为无条件返回 `{ piModels: [], isLoading: false, upgradeEligible: null }`，没有构建分支、没有 `fetch`、没有 managed/local-edition 分流，符合“所有构建零 Cloud catalog”；本轮未修改实现，保留 Provider 交付版本。
- `lib/hooks/__tests__/use-pi-models.test.tsx` 已覆盖三点：残留合成 `user.token` 时不调用 `fetch`；hydration 后目录稳定为空且重复渲染不变形；hydration 前形状一致且零请求。该测试同时 stub 了 `lib/ai-gateway-url`，若未来重新引入网关调用会暴露。
- 消费者核验：`components/rewind/ai-presets-selector.tsx` 对 `piModels` 只做 `find`/`map`，空数组安全；连接模式下的 provider/模型来源由连接与 `openaiModels` 分支提供，不依赖该目录。未发现需要修复的缺口，未恢复 managed 或非 local-edition 托管分支。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts lib/hooks/__tests__/use-pi-models.test.tsx components/rewind/ai-presets-selector.test.tsx
```

- **2 files / 46 tests passed**，含 T014 已落盘的 rewind 连接绑定回归。

边界：本节是代码与单元测试层面的零请求证据，不是网络捕获；真实 App 的全构建矩阵仍由 T031 提供，托管目录请求的运行时归零由 T034/T062 口径继续验证。

### 9.17 T017 Q1-US1 子集与 browser mock 视觉证据（2026-11-19，已完成）

环境与边界：

- 证据采集时 checkout 为 `fix/local-ai-provider-foundation`，HEAD `14b32fbac`（T012 迁移补差提交）；本节文档提交在其后。
- 1420 端口被另一 worktree 的 `next-server`（PID 71047）占用，未干扰。本 worktree 以备用端口 1438 启动：`NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=ready NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT=3030 NEXT_PUBLIC_SCREENPIPE_WEB_API_KEY= bun x next dev -H 127.0.0.1 -p 1438`（日志 `dev-web-1438.log`）。启动前先运行 `SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`；`lib/i18n/generated.json` 是未跟踪生成物，未提交。
- 用户授权的本地 OpenAI 兼容端点 `http://127.0.0.1:3425`：`curl /v1/models` 返回 200，模型含 `auto/deepseek-v4.1-flash` 等；全程未调用收费 Provider，未读取生产凭据。
- browser mock 场景来自 `lib/dev/browser-tauri-mock.ts`（`none`、`legacy-cloud`、`stale-preset`、`valid-local`）。页面设置存于内存 mock store，刷新按 query 重新播种；本节“改前/改后”指同一场景内的操作前/后，不是不同代码版本的对比。
- browser mock 不证明真实 App、原生派发、真实 Provider 请求、磁盘持久化、重启或 capture。

Q1-US1 精确子集与 typecheck：

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/hooks/__tests__/ai-connections-migration.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/hooks/__tests__/use-pi-models.test.tsx \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  components/settings/ai-presets.test.tsx \
  components/settings/__tests__/ai-connections-panel.test.tsx \
  components/settings/__tests__/ai-presets-connection-binding.test.tsx \
  components/settings/__tests__/ai-presets-legacy-cloud.test.tsx \
  components/rewind/ai-presets-selector.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx
SCREENPIPE_LOCAL_EDITION=1 bun run typecheck
```

- Vitest：**13 files / 209 tests passed**，退出 **0**（`q1-us1-vitest-postfix.log`）。
- `SCREENPIPE_LOCAL_EDITION=1 bun run typecheck`：退出 **0**、0 error（`typecheck-after-migration-fix.log`），运行于 T012 迁移补差之后。

视觉与交互证据（均在 `/tmp/screenpipe-001-t017/`）：

1. 新装 `mockProvider=none`：
   - `none-new-install-settings-fixed.png`：LLM providers 显示 “No LLM providers yet…”，Presets 只有 `local-ai`、状态 `Not set`（未绑定）。修复前的 `none-new-install-settings.png` 已被取代，不作为本节证据。
   - `none-editor-unconfigured-before-save-fixed.png`、`none-editor-unconfigured-save-button.png`：URL/Key/Model 为空时 “Update preset” 可用（DOM 检查 `disabled=false`）。
   - `none-editor-unconfigured-after-save-fixed.png`：保存后 toast “Preset updated / Changes have been saved successfully”。
   - `none-chat-config-prompt.png`：Chat 显示 “No Model Selected / No preset selected / Go to Settings”，`localStorage["chat-active-preset-id"]` 为空。
2. 旧 Cloud 修复 `mockProvider=legacy-cloud`：
   - 改前 `legacy-cloud-editor-before.png`：无连接时 alert “Screenpipe Cloud is no longer available. Add an LLM provider first, then create a preset.”；prompt `keep my prompt` 原样保留，模型 `auto` 不可执行。
   - 修复过程 `legacy-cloud-add-provider-filled.png`、`legacy-cloud-after-add-provider.png`：连接面板新增 provider `Local 3425`（OpenAI-compatible、`http://127.0.0.1:3425/v1`、无 key），并手工添加、启用模型 `auto/deepseek-v4.1-flash`。browser mock 未模拟 `plugin:http` 的模型发现，故使用 “Add manually”；这是 mock 限制，不是产品缺陷。
   - 连接存在后 `legacy-cloud-editor-connection-mode.png`：alert 变为 “Screenpipe Cloud is no longer available. Select an AI connection to repair this preset.”，出现 LLM provider 与 Enabled model 下拉。
   - 改后 `legacy-cloud-editor-selected-connection.png`、`legacy-cloud-after-repaired.png`：选择连接与启用模型后保存成功，provider 显示 “Used by 1 presets”，preset 显示 `auto/deepseek-v4.1-flash`，toast “Preset updated”。
3. 失效引用 `mockProvider=stale-preset`：
   - 改前 `stale-preset-home-before.png`：Chat 显示 “No Model Selected / No preset selected”，`localStorage["chat-active-preset-id"]=browser-dev-stale-preset`；`stale-preset-selector-open-before.png` 中选择器只列出有效的 `browser-dev-local-preset`，失效 ID 不在列表。截图只证明 UI 行为与失效引用合同一致，不证明 resolver 的内部返回值。
   - 改后 `stale-preset-after-reselected.png`：重新选择 `browser-dev-local-preset` 后，`localStorage["chat-active-preset-id"]=browser-dev-local-preset`，Chat 回到可输入状态并在 composer 显示选中项。
4. 两个编辑入口、窄屏与键盘：
   - 设置页入口：上述步骤 1/2 的 preset 编辑器与连接面板；rewind 入口：步骤 3 的 Chat composer 选择器与弹层。
   - `valid-local-settings-375.png`、`valid-local-editor-375.png`、`valid-local-editor-320.png`：设置页与编辑器在 375/320px 下 `scrollWidth === clientWidth`（375/375、320/320），无页面横向溢出；设置页固定侧栏仍存在，窄屏证据只证明无溢出与控件存在，不替代完整视觉验收。
   - `stale-preset-selector-keyboard-375.png`、`stale-preset-selector-keyboard-320.png`：从 body 连续 Tab（第 45 次）可达 “Select AI preset...”，Enter 打开弹层且焦点进入 “Search presets...” 搜索框；两宽度均 `scrollWidth === clientWidth`。

A-001/A-UI 阶段结论：

- A-001：新装未配置显示、可保存与 Chat 配置提示的 browser mock 阶段证据就位；正常/异常重启仍 not-run（T033）。
- A-UI：设置页/连接面板与 rewind 两个编辑入口、旧 Cloud 与失效引用的操作前后、375/320px 与键盘焦点已有阶段证据；中文文案、每日总结与最终中英文视觉仍由 T029 补。

边界：本节不运行完整 Q1（T030）、每日总结 consent/retry（T024/T025/T029）、原生派发或真实 capture；新增/未覆盖的错误分类、日志脱敏与重启持久性保持 not-run。T017 勾选只表示本任务范围内的 Q1-US1 子集与 browser mock 证据完成，不表示 FR-001–FR-004/FR-006/FR-008 或 SC-001/SC-002/SC-004 整体通过。

### 9.18 T018 交互 broker 的 preset 选择与准入（2026-11-19）

- `chat_control.rs` 的 `provider_config_for_chat_settings` 原先按「精确 `presetId` → 任一默认项 → 首个 preset」回落。现改为 `select_chat_preset()`：
  - 有显式 `presetId` 时只做精确匹配；失效 ID 返回可操作错误（`AI preset '<id>' was not found; choose a valid preset in Chat settings.`），不回落默认项或首项。
  - 无 `presetId` 时只接受恰好一个 `defaultPreset`；零个或多个都返回修复错误，不选首个默认或首项。
  - 与 T015 的前端语义一致；交互 Chat 与 `run_pipe_in_existing_chat` 的 scheduled Pipe 共用同一选择函数，目标 chat 与 Queue/Steer 投递规则未改动。
- 启动/投递前准入复用 `pi::validate_desktop_pi_provider`（提升为 `pub(crate)`，便于同 crate 的 broker 测试核验同一准入）：未绑定 unsupported provider、显式 `screenpipe-cloud`、缺失或不支持的连接协议在 start 前失败；完整有效绑定即使旧 provider 缺失/null/未知仍通过，执行 provider 由连接协议派生，旧字段不参与。运行中投递的再准入沿用 T007 的 `validate_running_session_admission`（既有 `local_ai_t007_running_snapshot_readmission_rejects_stale_and_cloud`），本节未重复实现。ACP preset 保持 backend 合同，不套 raw Pi 的 model/Cloud 规则。
- 代码变更：`src-tauri/src/chat_control.rs` 与 `src-tauri/src/pi.rs`；后者只调整 `validate_desktop_pi_provider` 的可见性与注释。

```bash
cd apps/screenpipe-app-tauri
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- local_ai_t018 --nocapture
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- chat_control::tests --nocapture
```

- T018 过滤：**5 passed / 0 failed / 1616 filtered out**，构建 1m24s（`/tmp/screenpipe-001-t018/t018-native.log`）。
- `chat_control::tests` 全模块：**6 passed / 0 failed / 1615 filtered out**（含既有 T006 chat 回归，`t018-chat-control-module.log`）。
- 构建重写的四份 `src-tauri/gen/schemas/*` 已仅按该四路径还原，`git diff --exit-code` 退出 0。
- 覆盖：显式 ID 精确匹配与失效 ID 不回落；无引用时零/多默认拒绝、唯一默认通过；完整绑定在 provider 缺失/null/未知下可解析且通过准入；未绑定 unsupported provider/Cloud 与缺失/不支持协议在准入前失败；ACP 保持 backend 合同。

边界：未执行真实 App、窗口/事件投递或 E2E；运行中投递的端到端行为由 T033/T034 验证；scheduled Pipe 的 chat 选择与 Queue/Steer 语义未改，仍由后续矩阵覆盖。本节勾选不代表 SC-002/SC-006 或 US2 整体通过。

### 9.19 T019 迁移保真、碰撞与含凭据连接保护（2026-11-20，已完成）

- `lib/ai/migrate-ai-connections.ts`：
  - 迁移仍按 `conn:<preset.id>` 生成连接、不自动合并、不复制 preset limits、跳过空项与旧 hosted/ACP。新增碰撞判定 `connectionMatchesLegacyPreset`：同 ID 连接只在 endpoint、protocol、凭据与模型都与旧字段一致时复用；不一致时保留用户连接与旧 `preset.apiKey`，不写入 `connectionId`，通过 `issues` 报告 `connection_collision_mismatch`。诊断只含 `presetId`/`connectionId`/`reason`，不含 endpoint 或凭据值。
  - 迁移成功时连接生成、`preset.connectionId` 绑定与旧 `preset.apiKey` 清空发生在同一个返回对象内，由调用方一次设置写入持久化。
- `lib/hooks/use-settings.tsx`：迁移返回的 `connectionMigrationIssues` 以 `console.warn` 输出（仅定位信息与原因，不含端点/密钥）。
- `src-tauri/src/store.rs`：
  - `sanitize_legacy_fields` 不再丢弃全部缺失/未知协议连接：无凭据的仍丢弃（前端显示修复入口），含凭据的保留原记录，使 typed 读取安全失败而不是静默删除后写盘。已知协议列表未新增任何协议。
  - 新增 `parse_store_settings`：先 sanitize 再反序列化，只有反序列化成功才返回「可写回的 sanitize 值」；`SettingsStore::get` 只在成功时持久化 sanitize 结果。含凭据未知协议连接存在时 typed 读取返回固定 `AI_SETTINGS_INVALID: Repair Settings before starting AI.`（不再回显 serde 原文、未知协议字符串或凭据），`get` 的 `error!` 只记录分类；不写内存、不写盘，原文件与 last-good 快照保持可恢复。
  - 新增 `persist_settings_with_rollback`：`save` 先记下旧值，持久化失败时回滚内存 `settings`，避免迁移批次（连接+绑定+旧 key 清空）写盘失败后，后续任何一次成功保存把已清空 key 的脏内存状态落盘。
  - 写入路径 `save` 直接序列化 typed 结构，不经 sanitize，不会删除连接。
- 测试：前端新增 5 项（碰撞不一致/一致、不自动合并、limits 不复制、组织/prompt/默认值保真），迁移文件共 17 项；Rust 新增/补强 4 项：
  - `typed_settings_read_failure_uses_fixed_identifier_without_raw_serde_text`：断言固定文案，且不含未知协议串、`unknown variant` 与 URL/凭据 marker。
  - `failed_settings_save_rolls_back_memory_and_preserves_credential_on_disk`：只读文件下保存失败后内存回滚、磁盘字节不变；恢复可写后连接/绑定/旧 key 清空同批落盘。
  - `credential_connection_and_binding_survive_store_reopen_from_disk`：两次从磁盘重建 store（重启语义），连接、`connectionId` 绑定与凭据保持，第二次重开不再产生迁移。
  - `sanitize_migration_snapshot_is_recoverable_and_second_read_is_noop`：迁移前快照可恢复且恢复后仍可 typed 读取；一次写回后二次读取 no-op；迁移后快照可恢复。
- T006 的 `local_ai_t006_admission_snapshot_never_persists_sanitize` fixture 由「含凭据的未知协议连接」改为「无凭据」，测试注释说明分工：该测试继续守护「准入快照永不持久化 sanitize」，含凭据的保真与安全失败由本节新增 Rust 测试覆盖。两者语义在 T019 要求下不能同时成立（含凭据即不能 typed 读取），因此按任务范围调整 fixture 而非弱化实现。

```bash
cd apps/screenpipe-app-tauri
bun run typecheck
bun x vitest run lib/ai/resolve-connection.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts
export PATH="$(dirname "$(rustup which cargo)"):$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- "local_ai_" --nocapture
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- "local_ai_t006_admission_snapshot_never_persists_sanitize" --nocapture
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- "store::tests"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app -- "store::tests::" --nocapture   # 2026-11-20 故障侧补测复跑
```

- `bun run typecheck`：exit 0（`/tmp/screenpipe-001-t019/t019-typecheck.log`）。
- 前端 3 文件：**3 passed / 48 tests passed**，exit 0（`t019-frontend.log`）。
- `local_ai_` 原生全量：**28 passed / 0 failed / 1 ignored / 1593 filtered out**，exit 0（`t019-local-ai-suite.log`）。
- t006 重跑：**1 passed / 0 failed**（`t019-t006-rerun.log`）。
- `store::tests` 模块（2026-11-20 补测复跑）：**115 passed / 1 failed / 0 ignored / 1511 filtered out**，exit 101（仅剩既有失败；`/tmp/screenpipe-001-t019-faults/store-module-rerun.log`）。本节新增 4 项全部通过：`typed_settings_read_failure_uses_fixed_identifier_without_raw_serde_text`、`failed_settings_save_rolls_back_memory_and_preserves_credential_on_disk`、`credential_connection_and_binding_survive_store_reopen_from_disk`、`sanitize_migration_snapshot_is_recoverable_and_second_read_is_noop`（命令同上）。
- 既有失败项 `new_store_marks_remote_control_preferences_as_inherited` 是 HEAD 上既有问题——上游 `47504dff7 fix(app): enable structured app context for everyone` 把默认 `remoteControlPreferences.semanticContext` 改为 `true`，未同步该测试的 `Null` 断言（`git blame` 指向 47504dff7 / 57d0334d2，本任务 diff 不触及该段）。未修改该测试，留给上游或单独修复。
- 该次运行同时覆盖 `snapshot_last_good_*`、`restore_snapshot_over_replaces_locked_blob`、`unreadable_store_defaults_to_unknown_and_locks_the_engine_out` 等快照/恢复用例（均通过）。
- 构建重写的四份 `src-tauri/gen/schemas/*` 已仅按该四路径还原，工作区只剩本节 4 个源文件改动。

覆盖：二次迁移 no-op、已有绑定不覆盖、每 preset 独立连接、不自动合并、limits 不复制、组织/prompt/默认项/旧 provider 字段保真；碰撞一致复用与不一致保留并报告；含凭据未知/缺失协议连接保留且 typed 读取安全失败、不写盘；无凭据未知协议丢弃；已知协议凭据经 sanitize 与 typed 读取不变；设置解析失败只回固定标识；写失败回滚内存且不动磁盘旧 key；连接+绑定+旧 key 清空同批落盘；从磁盘重建后连接/绑定/凭据保持且无二次迁移；迁移前/后快照均可恢复。

边界：未执行真实 App 或真实进程重启；写失败注入在 store 助手层完成（只读文件 + mock Runtime store），重启语义通过 mock app 从磁盘重建 store 验证，不是端到端 App 重启；浏览器 mock 视觉验收仍以 §9.17 为准。本节勾选不表示 FR-003/FR-006/FR-008 或 SC-001/SC-004 整体通过，T006 的证据门槛仍按 `tasks.md` 2026-11-19 修订分流至 T031。

### 9.20 T020 Provider 失败受控分类与出口脱敏（2026-11-20，已完成）

- `src-tauri/src/pi.rs` 新增单一同步投影，所有失败出口共用：
  - `agent_event_payload(session_id, event)` 成为 `emit_agent_event` 的唯一信封构造；stdout/stderr 解析出的失败事件先经 `project_failure_event`，同一份投影后的 JSON 再进入 `agent_event`、`pi_output`、RPC `error` 返回与内部广播。投影后不再额外发送原始行。
  - `project_failure_event` 只改写已确认失败的事件：`error`、`auto_retry_start`/`auto_retry_end`、`message_start`/`message_end`（`stopReason == "error"`）、`message_update`（`assistantMessageEvent.type == "error"`）、`agent_end` 中 `stopReason == "error"` 的消息条目，以及 `response`（`success == false` 或含 `error`）；成功事件、文本流、工具结果与队列生命周期字段不变。投影幂等，重复投影不改变文本。
  - `project_provider_failure` 只依据受控本地错误码、HTTP 状态与已知运行时信号分类，输出固定 `<marker>: <copy>`；分类顺序为 already processing → ACP 认证取消/一次性登录（受控原文保留）→ context overflow（保留 token 计数）→ hosted 配额码（仅白名单重建 `resets_at`/`required_plan`/`upgrade_url`/`tier`/`reset_in`）→ `priced_request_in_flight` → `model_not_allowed`（保留 `required_plan`/`upgrade_url` 与有界模型名）→ `account_not_in_good_standing` → safety refusal → first-call/start-timeout/transport/chatgpt account/ollama tools → ACP billing/permission/credential（ACP 保留 `agent_*` 语义；非 ACP 的 usage 归 `provider_usage_limit`、其余归 `provider_billing_required`）→ usage limit → model missing → auth → rate（保留 `reset_in`/等待秒数）→ timeout → 5xx（保留状态码为 `provider_unavailable: HTTP {status} service unavailable`）→ unavailable 词 → 400/404/422 config → connection → unknown。未知错误整体替换为固定文案，不截取原文前缀。
  - stdout 非 JSON 行不转发原文（本地日志只记录字节数）；stderr 非 JSON 只记录字节数并发送固定 `pi_log` 诊断；`install_hint`、`stderr_hint` 与 "Pi not found after install attempt" 不再拼接安装错误原文。
  - 刻意不投影的边界：`acp_fatal`（e2e 依赖 "custom exited (17)" / "Re-select the agent in Settings" 精确文案）与 ACP 认证取消、一次性登录的受控运行时原文保持原样；真实 safety refusal、ACP billing/permission/credential 语义保留。
- 前端：
  - `lib/chat/provider-errors.ts`：分类顺序改为 safety refusal → `provider_context_overflow`（保留 token 数，用 `buildContextOverflowMessage` 生成恢复文案）→ 受控标识（`provider_auth_failed`/`provider_account_blocked`/`provider_rate_limited`/`provider_timeout`/`provider_unavailable`/`provider_config_error`/`provider_usage_limit`/`provider_billing_required`）→ account standing → ACP billing/refusal → 既有 generic 分支；受控标识优先于正文中的 401/timeout 等词；未知失败返回固定 `PROVIDER_UNKNOWN_MESSAGE`，不再返回 null 或截取原文。
  - `lib/chat/auth-errors.ts`：hosted 预设下 `provider_auth_failed` 视为会话失效。
  - `components/chat/standalone/hooks/use-pi-foreground-events.ts`：会话活动 `lastError`、错误日志与聊天气泡只写受控分类文案；`already processing` 在分类前保留既有静默重试语义。
- `components/chat/standalone/hooks/use-pi-send-transport.ts`：发送失败时未知错误落 `PROVIDER_UNKNOWN_MESSAGE`，不再写 `Error: ${rawError}`。
  - `components/rewind/timeline/daily-summary.tsx`：先 quota、后受控标识（auth/timeout）；`timeline_daily_summary_failed` 不再发送 `reason: message.slice(0, 120)`。
  - `components/chat/standalone/hooks/pi-log-listener.ts`：`not found`/连接拒绝 toast 使用固定恢复提示，不回显该行。
  - `lib/utils/ai-preset-connection.ts`：传输层异常只映射固定文案（AbortError 原样抛出、TimeoutError → `provider_timeout`、其余 → `provider_unavailable`）；HTTP 状态继续由 `buildAiConnectionHttpErrorMessage` 固定映射。
  - `components/settings/ai-presets.tsx`、`components/rewind/ai-presets-selector.tsx`：console 只保留操作类别，OAuth toast 不再截断回显原始消息。
  - `evals/coding-agent/graders/certificate-error.test.ts`：同步「未知文本固定兜底」合同（原断言 `null`）。
- 新增原生测试 5 项，均用合成 marker（API key、URL userinfo/query、上游 body、上下文）放于各失败 payload，断言投影文本与事件信封不含任一 marker：
  - `provider_failure_projection_classifies_without_raw_text`：13 类受控分类 + safety refusal + 带 token 计数的 context overflow。
  - `hosted_quota_and_model_rejections_keep_only_whitelisted_fields`：白名单字段保留，恶意 `upgrade_url` 丢弃，模型名保留，key/context 不透出。
  - `failure_projection_preserves_success_paths_and_event_shape`：失败条目被替换时 `stopReason`/`willRetry`/`sessionId` 与成功消息内容不变；`text_delta` 与成功 `agent_end` 原样；投影幂等。
  - `acp_billing_and_credential_semantics_keep_controlled_markers`：ACP/非 ACP 的 billing、usage、permission、credential 分流。
  - `failure_exit_topics_share_one_projected_event`（tokio）：同一失败事件在 `agent_event` 信封、`pi_output`、RPC `error` 与内部总线四处的文本一致，且均不含 key/userinfo/query/body marker。
- 前端新增/补强：`provider-errors.test.ts` 的受控标识、上下文溢出 token 数与未知兜底；`ai-preset-connection.test.ts` 的传输错误固定文案；`pi-terminal-error.test.tsx`、`daily-summary.test.tsx` 的 UI/telemetry 断言。

```bash
cd apps/screenpipe-app-tauri
bun run typecheck
bun x vitest run components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx components/chat/standalone/hooks/__tests__/pi-event-handlers.test.ts components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx lib/chat/__tests__/provider-errors.test.ts lib/chat/agent-refusal.test.ts lib/chat/__tests__/auth-errors.test.ts lib/chat/__tests__/quota-errors.test.ts lib/utils/ai-preset-connection.test.ts components/rewind/timeline/daily-summary.test.tsx
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
bun run test:tauri --bin screenpipe-app -- "pi::tests" --nocapture
cd ../..
bun test evals/coding-agent/graders/certificate-error.test.ts
bun test evals/coding-agent/graders/app-provider-outage-vs-limit.test.ts
# app-terminal-quota.test.ts 在仓库根运行时装不上 react，在 app 根 vitest 又超出 include 范围：
cd apps/screenpipe-app-tauri && mkdir -p .tmp-t020-grader && cp ../../evals/coding-agent/graders/app-terminal-quota.test.ts .tmp-t020-grader/ && bun x vitest run .tmp-t020-grader/app-terminal-quota.test.ts; rm -rf .tmp-t020-grader
```

- `bun run typecheck`：exit 0（`/tmp/t020-typecheck4.log`）。
- 前端 10 文件：**10 passed / 265 tests passed**，exit 0（`/tmp/t020-fe-final2.log`）。
- 原生 `pi::tests`：**116 passed / 0 failed / 5 ignored / 1510 filtered out**，exit 0（`/tmp/t020-native-pi.log`），含本节 5 项新增测试。
- 构建重写四份 `src-tauri/gen/schemas/*` 后按路径还原，工作区只留本节源文件改动。
- `certificate-error.test.ts`：**11 pass / 0 fail / 41 expect**，exit 0（`/tmp/t020-eval-cert.log`）。
- `app-provider-outage-vs-limit.test.ts`：**10 pass / 0 fail / 37 expect**，exit 0（`/tmp/t020-eval-outage.log`）。
- `app-terminal-quota.test.ts`：仓库根 `bun test` 报 `Cannot find package 'react'`（该 grader import 了 React 组件），app 根 vitest 因文件在 include 之外报无测试文件；临时复制到 `apps/screenpipe-app-tauri/.tmp-t020-grader/` 后 vitest **7 passed / 1 file**，exit 0（`/tmp/t020-terminal-quota2.log`），随后删除临时目录。该运行方式依赖复制，不是原位 harness。

覆盖：受控分类不依赖正文关键词；未知错误不截取前缀；受控标识优先；hosted 配额只保留白名单字段；`model_not_allowed` 只保留模型名；ACP 与非 ACP 的 billing/usage/credential 分流；context overflow 保留计数；成功事件与队列字段不变；UI、日志、`agent_event`、`pi_output`、RPC 与内部广播均不出现合成 key/URL/body/context marker。

边界：本节只覆盖单元与模块级原生/前端验证，未启动真实 App、未执行 TCC 验收、未向真实 Provider 或收费端点发送请求；`acp_fatal` 等 ACP 受控文案按上文刻意保留；`app-terminal-quota` 的临时目录运行已如实记录。T020 勾选不等于 FR-003/FR-004/FR-009/FR-010 或 SC-002/SC-005/SC-006 整体通过，真实进程/e2e 证据仍由 T023–T028/T031–T035 负责。

### 9.21 T021 本地 AI preset 生命周期 E2E 场景（2026-11-20，场景完成；真实 App suite 由 T033/T034 运行）

- `e2e/helpers/pi-conversation-harness.ts`：
  - run 隔离：`piHarnessLedgerPath(sessionId)` 把每个会话的请求账本放进 `E2E_DATA_DIR`，项目目录与账本都经 `assertInsideRunDataRoot`；越界路径在启动 Pi 前失败。
  - 账本沿用 launcher 合同 `{runId, seq, writtenAt, requests}`，用临时文件 + rename 原子替换；`readGatewayLedger` 对缺失、损坏、非法 seq、缺时间戳与跨 run 快照全部抛错，`waitForGatewayLedger` 只接受满足条件的新鲜快照，不把过期/缺失解释成零请求。
  - 账本条目只保留 `source:"local-model"`、`kind:"chat"|"catalog"`、`path`、`model`、`result:"responded"|"retry_failure"|"gateway_error"`；请求 body、prompt 与认证头不落盘。`GET /models` 作为 `catalog` 计入零请求断言。
  - `requestLedgerBaseline()` 先写首份快照，再向本地端点发 `GET /__e2e_ledger_probe`：该请求经过同一 server 回调推进 seq（不计为模型请求），随后才取基线；`assertNoModelRequestsSince` 同样先写快照、再探针、再比较请求数，证明观测期间监听器仍在写账本。
  - 设置：`readSettings`/`writeSettings`/`updateSettings` 走 App 已加载的 Tauri store；`seedPresetScenario` 同时写 `chat-active-preset-id`（App 真实的选择持久化键）、显式 `aiConnections` 数组（迁移只在字段缺失时执行，空数组表示「已迁移且无连接」）与 `uiLocale:"en"`。
  - 启动：`expectPiStartRejection` 调真实 `pi_start`，要求拒绝且 `pi_info` 无残留进程；旧 Cloud 的有/无 token 两个变体共用该入口。
- `e2e/specs/local-ai-preset-lifecycle.spec.ts` 新增 7 个场景：
  1. 账本身份与新鲜度：本轮 `runId`、seq 前进、探针后零请求。
  2. 旧 Cloud：合成旧 token 与无 token 都拒绝并返回托管文案；Chat 显示修复状态与 placeholder；零模型请求；preset/连接逐字段不变。
  3. 未绑定旧项：真正删除 `provider` 键的 missing 项（Chat 在发送前显示 missing_connection 修复）与 unknown provider（原生 `unsupported_provider`）均失败；空串 provider 的原生准入返回 `NO_PRESET_CONFIGURED`；零模型请求；缺失键状态保留。
  4. 坏 URL / 空模型 / 失效连接：全部在 spawn 前失败；零模型请求；preset/连接不变。
  5. 托管 origin 覆盖（独立测试）：只有在 `get_screenpipe_ai_gateway_url` 返回 loopback 且本 lane 配置了独立网关账本时才执行；先用无副作用请求证明代理确实接收并记账，再断言覆盖输入被拒绝、模型请求为 0、网关入站数不增。默认 lane 是构建默认（非 loopback）地址，该测试以 `skip` 结束并记为 **not-run**，绝不把生产地址传给 `pi_start`。
  6. 绑定有效图：三个 preset 分别省略/显式 null/未知 `provider`，共享同一连接与启用模型；每项新开聊天，经 composer 的受控预设选择器真实切换，发送后断言修复文案消失、收到本轮独立回复、请求 body 的 `model` 精确等于 `local-model`，并逐项核对旧 provider/url/model/limits/connectionId 键存在性与值不变。
  7. 取消/保存修复：取消编辑不写 settings；保存仅改 model，prompt/limits/provider/connectionId/defaultPreset 与连接数组不变；回到原 Chat（不新开聊天）后修复状态消失，重试请求精确使用 `model-b` 并收到本地回复。

```bash
cd apps/screenpipe-app-tauri
bun test e2e/helpers/pi-conversation-harness.test.ts e2e/helpers/app-launcher.test.ts
bun x tsc -p e2e/tsconfig.json --noEmit
```

- helper 单测：**25 pass / 0 fail / 74 expect**，exit 0（`/tmp/t021-helper.log`）。
- e2e 类型检查：exit 2，**40 条既有诊断**；新 spec 与 harness 0 条（`/tmp/t021b-tsc.log`），与修改前基线同为 40 条，无新增。
- 真实 App E2E suite：**not-run**。按 T021 任务边界，场景在 T033/T034 的 Q3 运行；本节未启动 App、未执行 TCC、未向真实/收费 Provider 发请求。

边界与限制：
- 探针证明本地模型端点监听器在观测时活着。默认 lane 未启用独立 loopback 托管网关，托管 origin 覆盖测试直接 skip（not-run），不会把构建默认/生产地址传给 `pi_start`；该证据只能由 `SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true` 的专门 lane（如 T033/T034 的 Q3 配置）提供，且必须先通过无副作用探针证明网关在记账。
- 账本「零请求」只由模型端点与（启用时的）独立网关账本共同证明；默认 lane 不把网关侧未运行写成通过。
- 预设切换通过 composer 触发器的 `active-model-provider-icon` 结构定位，并等待 `chat-active-preset-id` 变成目标项；选项本身用已有的 `ai-preset-option-<id>`。真实 App 布局/无障碍改动可能影响该定位，suite 失败时应先检查选择器，而不是放宽断言。
- 绑定图每个变体使用独立回复文本，证明看到的是本轮派发；三个变体的旧 `provider` 字段本就不参与执行，模型同名是预期结果。
- T021 勾选只表示场景与 harness 合同落盘并通过单测/类型检查，不代表生命周期行为已在真实 App 验证，也不代表 FR-002–FR-006/FR-008 或 SC-002/SC-004 整体通过；真实运行证据仍由 T033/T034 提供。

### 9.22 T022 本阶段原生 store/Pi/Chat 配置与恢复用例（2026-11-20，已完成）

- 环境：macOS，Rust 工具链 `1.94.0-aarch64-apple-darwin`，Bun 1.4.4；全部经 `apps/screenpipe-app-tauri` 的官方 `bun run test:tauri` 与机器级 native build queue/sccache 执行。local edition 构建额外要求 `SCREENPIPE_I18N_MODE=cached`（`build.rs` 在非 cached 模式直接 panic）。

```bash
cd apps/screenpipe-app-tauri
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- -- --list
SCREENPIPE_LOCAL_EDITION=0 bun run test:tauri -- -- --list
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- local_ai_ -- --nocapture
for t in valid_settings_without_presets_restore_one_default_and_preserve_other_fields \
         organization_empty_presets_survive_recovery_and_boot_migrations \
         enterprise_managed_preset_survives_settings_persistence \
         acp_cloud_billing_route_survives_preset_persistence; do
  SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- "store::tests::$t" -- --exact --nocapture
done
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- app_mode::tests -- --nocapture
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- local_edition::tests -- --nocapture
SCREENPIPE_LOCAL_EDITION=0 bun run test:tauri -- local_ai_ -- --nocapture
```

- 阶段证据归属：A-002（无托管请求）由两种构建的 `local_ai_` 准入/legacy Cloud/unknown/missing/URL 用例覆盖；A-004（旧 Cloud 可修复且不执行）由 `local_ai_legacy_cloud_and_hosted_aliases_are_rejected_with_actionable_error` 等覆盖；A-STOP（无效配置先失败）由坏 URL、空模型、失效引用、未绑定 unknown/missing 的启动前拒绝用例覆盖。三者在本节只记原生阶段结果，完整矩阵仍待 T031。
- 两种构建的测试清单：
  - `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- -- --list`：**1633** 个测试条目，其中 `local_ai_` **29** 个；4 个指定 store 恢复用例、`app_mode::tests` 5 个、`local_edition::tests` 1 个均在列。exit 0（`/tmp/t022-list-local.log`）。
  - `SCREENPIPE_LOCAL_EDITION=0 bun run test:tauri -- -- --list`：**1632** 个测试条目，其中 `local_ai_` **29** 个；4 个指定 store 用例均在列。exit 0（`/tmp/t022-list-ordinary.log`）。
- 实际运行结果：
  - local `local_ai_`：**28 passed / 0 failed / 1 ignored**，exit 0；被忽略的 `local_ai_t006_isolated_admission_probe` 由父测试启动两次隔离子进程，`managed=false` 与 `managed=true` 各 **1 passed**。合计 29 个发现项全部有结论（`/tmp/t022-native-local-local_ai.log`）。
  - 普通 `local_ai_`：**28 passed / 0 failed / 1 ignored**，exit 0；隔离探针同样 `managed=false/true` 各 1 passed（`/tmp/t022-native-ordinary-local_ai.log`）。
  - `store::tests::valid_settings_without_presets_restore_one_default_and_preserve_other_fields`、`organization_empty_presets_survive_recovery_and_boot_migrations`、`enterprise_managed_preset_survives_settings_persistence`、`acp_cloud_billing_route_survives_preset_persistence`：各 **1 passed / 0 failed**，exit 0（`/tmp/t022-native-local-store-*.log`）。
  - `app_mode::tests`：**4 passed / 0 failed / 1 ignored**，exit 0；被忽略的 `isolated_mode_probe` 由 `deployment_sources_are_resolved_in_isolated_processes` 驱动（`/tmp/t022-native-local-app_mode.log`）。
  - `local_edition::tests`：**1 passed / 0 failed**，exit 0（`/tmp/t022-native-local-local_edition.log`）。
- 构建期间重写的四份 `src-tauri/gen/schemas/*` 已按路径还原，工作区未留下生成噪声。
- 边界：本节只覆盖 T022 要求的本阶段 store/Pi/Chat 配置与恢复用例。完整后台调用矩阵在 T027 后由 T031 运行；真实 App 构建矩阵、managed fixture 与 TCC/采集验收仍为 not-run，不能由本节结果推断 SC-002/SC-004/SC-006 整体通过，也未向真实或收费 Provider 发请求。

### 9.23 T023 无 key/BYOK 路由与四类 Provider 失败重试（2026-11-20，场景与原生接线完成；真实 App suite 由 T033 运行）

- 发现并补齐一处原生接线缺口：`build_models_json_with_api_url` 对所有连接型 provider 写 `apiKey: "$SP_CONN_<hash>_API_KEY"`，但 spawn 侧原先只在 key 非空时才设置该 env。Pi 的 `provider-composer` 对无法解析的 `$VAR` 抛 `Failed to resolve API key for provider ...`，允许无 key 的本地连接因此连一次请求都发不出。修复：新增 `LOCAL_NO_KEY_PLACEHOLDER = "screenpipe-local-no-key"` 与 `pi_connection_api_key_env`，spawn 对非 ollama、非 codex-oauth 的连接始终设置 env——真实 BYOK key 原样优先，缺失/空白 key 用非秘密占位。未改 store、`auth.json`、OAuth、其他协议，也未改变准入判定（无 key 的 `anthropic-messages`/`gemini` 仍在启动前拒绝）。
- E2E 场景（`apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts`）：
  - 两条真实 Chat 路由：无 key 连接（`local-no-key-model`）Auth 头精确为 `Bearer screenpipe-local-no-key`；合成 BYOK 连接（`local-byok-model`，key `synthetic-lifecycle-byok-key`）Auth 头精确为 `Bearer <合成 key>`。每条 lane 都经 composer 选择器、真实发送和回复，断言目标 model 精确、选中项未变、preset/连接字段未被改写。Authorization 只留在 harness 进程内存，不写入 run-owned 账本。
  - 四类失败后重试（同一 Chat）：auth `401 + invalid api key`、timeout `504 + upstream request timed out`、unavailable `503 + service unavailable`、unknown `418 + 无信号正文`。每类先等 Pi 自动重试结束（主按钮回到 Send）与错误卡片固定文案出现，断言 raw body marker 不进入消息区；随后恢复 fixture、清除捕获、点击最后一张错误卡片的 `Try again`，断言重试请求 model 精确、成功回复、选中项与 preset/连接字段不变、无 Screenpipe Cloud 修复文案，并在有独立网关账本的 lane 断言零网关请求。
  - harness 支撑（`e2e/helpers/pi-conversation-harness.ts`）：`setGatewayErrorResponse(body, status)` 可指定状态码；`requestAuthorization(index)` 暴露内存中的第 N 个 chat 请求 Auth 头；`clearCaptures` 一并清空认证观测。
- 验证命令与结果（全部在 `apps/screenpipe-app-tauri` 下执行）：

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- local_no_key_connection -- --nocapture
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- local_ai_ -- --nocapture
bun x tsc -p e2e/tsconfig.json --noEmit
bun test e2e/helpers/pi-conversation-harness.test.ts e2e/helpers/app-launcher.test.ts
```

  - 新增原生 `pi::tests::local_no_key_connection_uses_non_secret_env_placeholder`：**1 passed / 0 failed**，exit 0（`/tmp/t023-native-nokey.log`）。
  - `local_ai_` 回归：主运行 **28 passed / 0 failed / 1 ignored**（ignored 的隔离探针由父测试以 `managed=false/true` 各跑 **1 passed**），exit 0（`/tmp/t023-native-local-ai.log`）。
  - e2e tsc：exit 2，全量 **47** 条诊断，全部为既有 Bun types/implicit-any 诊断；与 T021 基线逐条一致，`local-ai-preset-lifecycle.spec.ts` 与 harness 无新增诊断（`/tmp/t023-tsc2.log`、`/tmp/t021b-tsc.log`）。
  - helper 单测：**25 passed / 0 failed / 74 expect**，exit 0（`/tmp/t023-helper.log`）。
- 构建期间重写的四份 `src-tauri/gen/schemas/*` 已按路径还原。
- 边界：真实 App E2E 未运行（T033/T034），本节的场景代码与局部测试不构成实机通过。504 响应只证明受控分类落到 timeout 文案，不证明客户端真的等到自身超时；timeout 分类来源是 Pi 错误正文字符串，不是客户端计时。默认 lane 没有独立托管网关账本，因此只能断言账本内的零本地模型请求与无 Cloud 修复文案，不能证明网关请求数为零；该断言只在启用 `SCREENPIPE_E2E_LOCAL_AI_GATEWAY=true` 的 lane 生效。未向任何真实或收费 Provider 发请求。

### 9.24 T024 每日总结的 Provider 交付补差（2026-11-20，已完成；真实 App 生成由 T033 运行）

- 默认项语义：`components/rewind/timeline/daily-summary.tsx` 的每日总结 preset 解析改为 `pipes` → `selectUniqueDefaultPreset`（`lib/active-ai-preset.ts`）。零个或多个默认都不再回落到列表首项；无 `pipes` 且默认项多于一个时，生成入口显示固定修复文案 `More than one AI preset is marked as default. Set exactly one default preset before generating a daily summary.`，且不调用生成。ACP preset 继续被排除。未调用 `pickPipePreset`，未把模型改写为 `auto`，未要求产品 token（`userToken: null`）。
- 连接与 limits：`lib/daily-summary-pi.ts` 仍经 `buildPiProviderConfigFromPreset` 从 preset→connection→启用模型解析 protocol/endpoint/key；失效绑定（含仍残留旧 url/apiKey 的 preset）只报连接错误，不回读旧字段；limits 继续按 model→preset→base 解析，并保留每日总结 2K–8K 输出上限。
- 工作目录：`dailySummaryProjectDir()` 只用 `commands.getActiveDataDir()` + `pi-daily-summary`。数据目录不可用直接抛错，不启动 Pi，不回退 home/设置目录；自定义录制目录（如外接盘）同样落在该目录下，既有 localStorage 缓存与产物不迁移。
- 受控错误：`console.error` 只记录 `presentGenerationError` 的受控 `kind`，raw Provider 正文/endpoint 不进入日志；UI 与 posthog 只使用固定文案与 `error_kind`。生成仍由用户显式点击触发，不写 `enhancedAI`，不启用建议。
- 验证命令与结果（在 `apps/screenpipe-app-tauri` 下执行）：

```bash
bun x vitest run --config vitest.config.ts lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx
bun run test:daily-summary-prompt-evals
bun run typecheck
```

  - 两份总结单测：**2 files / 30 tests passed**（`daily-summary-pi.test.ts` 14 项、`daily-summary.test.tsx` 16 项），exit 0（`/tmp/t024-targeted.log`）。
  - `test:daily-summary-prompt-evals`：**3 files / 34 tests passed**，exit 0（`/tmp/t024-prompt-evals.log`）。
  - `bun run typecheck`：exit 0，无输出（`/tmp/t024-typecheck2.log`）。
- 新增覆盖：唯一默认项被采用；多默认报修复且零生成；auth 失败显示受控文案、raw marker 不入 UI/log、点 `Try again` 重试同一天；失效连接不读旧 url/apiKey；自定义录制目录；数据目录不可用不回退。
- 边界：本节是单元/组件证据，真实 App 的每日总结生成、同意/取消/重试与四格矩阵由 T025（场景）与 T033（运行）提供。全量 `bun run test` 另有一项与本改动无关的既有日期断言失败（`components/workflows/workflow-run-progress.test.tsx`，期望 `Sep 16`），不计入本节结果。

### 9.25 T025 每日总结确认与四格请求场景（2026-11-20）

在 `60b23d095` 上核对 T024 时发现三个实际缺口：点击即发送而不显示目标；非默认 `pipes` 可覆盖默认项；摘要单独夹限/改写模型上限，已绑定项可能被原生快照检查以 `AI_CONNECTION_CHANGED` 拒绝。现使用唯一默认项和已保存的连接/预设上限；未有持久同意时，复用确认框显示连接名、模型和目标站点。取消不派发，失败后重试仍须确认；同意不写 `enhancedAI`。认证失败指向连接密钥设置，不提示产品登录。

| 入口 | 无 key 本地连接 | 本地兼容端点 + 合成 BYOK key |
|---|---|---|
| Chat | T023 lifecycle 场景 | T023 lifecycle 场景 |
| 每日总结 | 新增 `summary-local-no-key` | 新增 `summary-local-byok`，含 401、脱敏及同一模型重试 |

在 `apps/screenpipe-app-tauri` 下，以相关源码/夹具未提交 diff 执行：

```bash
bun x vitest run --config vitest.config.ts lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx
bun run test:daily-summary-prompt-evals
bun run typecheck
bun test e2e/helpers/pi-conversation-harness.test.ts e2e/helpers/app-launcher.test.ts
bun x tsc -p e2e/tsconfig.json --noEmit
```

分别为 30 项通过、34 项通过、类型检查通过、25 项通过 / 74 expect（均 exit 0），以及 E2E 全量类型检查 40 条既有诊断、改动文件 0 条（exit 2）。四格真实 App 场景均保留 **not-run**，不将上述结果当作模型请求或录制证据。

### 9.26 T026 桌面 Chat 端到端场景改写（2026-11-20）

基线 `047cae4dc`，验证本任务未提交 diff。显式通过 `--spec` 选择桌面 Chat 测试而未设置 `SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true` 时，启动器在运行 App 前失败；默认全量套件仍按需启用。专用运行使用独立 loopback 记录器替代托管 Worker，探针推进本轮账本序号，只记录方法和路径，不落盘请求正文与凭据。旧 Cloud 通过真实 IPC 拒绝，检查 Pi PID、项目目录、设置与请求；成功场景使用合成 BYOK 或无 key 的本地连接。原先的首消息观察和布局断言保留。旧 macOS gateway 命令只启动独立 Pipe 场景。

在 `apps/screenpipe-app-tauri` 下执行：

```bash
bun test e2e/helpers/desktop-local-ai.test.ts e2e/helpers/pi-conversation-harness.test.ts e2e/helpers/app-launcher.test.ts
bun x tsc -p e2e/tsconfig.json --noEmit
```

启动器、账本及助手 **26 项通过、75 expect，exit 0**。E2E 全量类型检查 **exit 2，40 条既有诊断、改动文件 0 条**。两份 App 场景未运行（**not-run**）；实际请求、窗口与布局结果归 T034。

### 9.27 T027 后台 AI 入口准入与连接绑定（2026-11-20，代码和定向原生回归完成）

- `activity_history.rs` 将 preset 解析、连接配置和启动准入汇入 `prepare_background_pi`；本地 raw Pi 不再接收用户或缓存的 Screenpipe 产品 token。`first_run_summary.rs` 在首启总结开始前准备并校验同一配置；失败时保持 `writing`，保存安全错误并按至少 60 秒间隔重试。
- `workflows_runtime.rs` 读取持久化的精确 `preset:<id>` 选择并从设置连接图构造配置；无效/托管旧选择、缺失 preset 与 ACP 在派发前失败，不回退到别的默认项。`chat_control.rs` 的定时 Pipe 入口重读设置、精确解析会话选择并执行后台准入。两者只把连接快照交给 raw Pi，不附加产品 token。共享准入函数位于 `pi.rs`；Workflow 持久化 mode 读取在 `screenpipe-core/src/workflows/model_choice.rs`。
- 新增 `local_ai_` 回归覆盖未配置、旧 Cloud、未知旧 provider、完整绑定下旧 provider 缺失/null/unknown、失效引用、协议错误、连接 endpoint/model/limits、产品 token 不进入本地请求配置，以及首启失败状态和重试期限。

在 `apps/screenpipe-app-tauri` 下执行官方原生测试入口：

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri -- local_ai_ -- --nocapture
```

匹配 **34** 项：**33 passed / 0 failed / 1 ignored**，exit 0。ignored 项是隔离 admission probe 的子进程入口；父测试分别启动 `managed=false` 与 `managed=true` 子进程，两种模式各 **1 passed**。构建改写的四份 `src-tauri/gen/schemas/{acl-manifests,capabilities,desktop-schema,macOS-schema}.json` 已按指定路径还原；`git diff --check` 通过。

边界：测试使用合成 Settings 与 loopback 连接数据，没有启动 Pi adapter，也没有向本地模型 fixture 发请求；不证明真实后台请求、托管请求计数、完整 `pi_start_inner` 零前置副作用或两种构建矩阵。后续完整 Q2 证据归 T031；首启总结实际生成仍须由 T031/T033 的相应验收提供。

### 9.28 T028 capture lane 接线与持久 OCR 读取（2026-11-20，接线完成；实机故障验收由 T035 执行）

`apps/screenpipe-app-tauri/e2e/specs/local-ai-preset-lifecycle.spec.ts` 增加由 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` 显式启用的 capture lane。普通生命周期测试继续使用 `no-recording`；capture lane 只接受 macOS、`onboarding,no-audio` 种子，并在读取数据前检查当前 launcher PID、独立非 3030 API 端口、启用认证、当前实例 API key、屏幕录制权限、健康状态和至少一个 active vision device。所有 API 读取带本轮认证头。

持久读取 helper 认证查询 `/health`、`/vision/device/status` 和 `/search?content_type=ocr`；验证 `frames_db_written`、`frame_status`、设备 ID、正整数 `frame_id` 与合法时间戳，并以 `frame_id:timestamp_milliseconds` 识别 OCR 记录。基线和重复读取断言记录身份稳定；同文件已提供等待新持久 OCR 记录的 helper，供 T035 在故障期间比较基线与新增记录。本任务未插入合成数据，也未触发或伪造真实采集故障。

在 `apps/screenpipe-app-tauri` 下完成前置检查：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/001-local-ai-provider-defaults \
SPECIFY_FEATURE_NO_PERSIST=1 \
.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks
bun x tsc -p e2e/tsconfig.json --noEmit
git diff --check
```

- Spec Kit prerequisites：exit 0；requirements checklist 为 **16/16**。
- E2E 全量类型检查：exit 2，报告 **47 条既有诊断**；本次修改的 lifecycle spec 为 **0 条新增诊断**，与既有基线一致。
- `git diff --check`：exit 0。
- capture lane 真实运行、TCC/设备采集、故障注入与恢复：**not-run**，由 T035 在独立测试 App/设备上验收。

边界：本节证明 lane 前置与持久记录读取逻辑已接入，不证明真实帧在故障期间继续写入、重启后可读或 Provider 修复后重试成功；因此不构成 SC-005 通过。实际命令运行前再次确认 47 条诊断来自基线且本文件没有新增诊断；capture lane 由于依赖授权设备和独立 App，本轮没有启用。

### 9.29 T029 中文目录与每日总结 browser mock 证据（2026-11-20，已完成）

本任务只修改 `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`，新增 **26 条**中文文案，覆盖配置入口、连接/模型校验、旧 Cloud 修复、未配置与多默认修复、每日总结按次确认和认证失败。没有外发翻译，也没有修改英文目录或生成文件。

执行命令：

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_I18N_MODE=cached bun run i18n:prepare
```

结果：**exit 0**；`ja: frontend 0/5848; native 0/358`，`zh-CN: frontend 1188/5848; native 356/358`。既有英文回退警告仍存在；本任务没有把回退警告改写成通过。`lib/i18n/generated.json` 与 `.localization/` 是生成/缓存目录，按 `.gitignore` 保持未提交。目录 JSON 的变更通过 `git diff --check`。

browser mock 证据：

- 复用 T017 的英文设置/连接/rewind 两个编辑入口、旧 Cloud/失效引用操作前后、375/320px 无横向溢出和键盘焦点证据：见 `/tmp/screenpipe-001-t017/` 与 §9.17。对应截图已包含英文界面、375/320px viewport 和 Enter 打开选择器后的焦点位置。
- 在 1439 端口的本 worktree 开发服务上观察 `http://127.0.0.1:1439/home?section=timeline&mockProvider=valid-local&mockLocale=en`：英文每日总结入口打开已缓存的 `Daily summary / Today` 预览，页面显示 `Generated on demand. Saved on this device.` 和 browser mock 摘要正文。该场景用于确认英文文案/缓存状态在当前页面可见，不代表真实 Pi 或 Provider 执行。
- 中文错误状态截图：`/tmp/screenpipe-001-t029/zh-summary-error.png`，PNG **1917×957**。截图显示中文每日总结错误与修复提示，证明中文目录已被当前 browser mock 页面加载。`/tmp/screenpipe-001-t029/recovered.png` 是开发服务加载期间的空白截图，不作为证据。
- browser mock 的 `valid-local`、`valid-local-auth-failure`、`valid-local-timeout` 与 `valid-local-unavailable` 都会在场景初始化时预置当天摘要缓存；因此本任务没有把缓存打开误写成首次按次确认通过。首次 consent、Cancel、Enter/Escape、真实认证失败重试和目标/model 请求仍由 T025 场景与 T033 真实 App 运行提供，当前均未由本节证明。

A-UI 结论：中文目录和中文每日总结错误状态已补齐；英文页面、窄屏和键盘证据沿用 §9.17；每日总结缓存预览已观察。真实 App、真实 Pi、真实 Provider、磁盘持久化、重启、真实录制和真实请求账本均未由 browser mock 证明，分别留给 T030–T035。A-UI 不因此把 A-001–A-006 或 SC-001–SC-005 标为通过。

### 9.30 T030 Q1-FULL 完整 Vitest、每日总结 prompt eval 与类型检查（2026-11-20，已完成）

在 `apps/screenpipe-app-tauri` 下按 `quickstart.md` 的 Q1-FULL 文件组运行：

```bash
bun x vitest run --config vitest.config.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/hooks/__tests__/ai-connections-migration.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/hooks/__tests__/use-is-enterprise-build.test.tsx \
  lib/hooks/__tests__/use-pi-models.test.tsx \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts \
  lib/chat/__tests__/provider-errors.test.ts \
  lib/utils/pick-pipe-preset.test.ts \
  lib/ai-preset-deletion.test.ts \
  components/settings/ai-presets.test.tsx \
  components/settings/__tests__/ai-connections-panel.test.tsx \
  components/settings/__tests__/ai-presets-connection-binding.test.tsx \
  components/settings/__tests__/ai-presets-legacy-cloud.test.tsx \
  components/rewind/ai-presets-selector.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx \
  lib/daily-summary-pi.test.ts \
  components/rewind/timeline/daily-summary.test.tsx \
  lib/enterprise-ai-preset-policy.test.ts
bun run test:daily-summary-prompt-evals
bun run typecheck
```

实际结果：

- Q1-FULL：**19 files passed / 340 tests passed，exit 0**。
- `bun run test:daily-summary-prompt-evals`：**3 files passed / 34 tests passed，exit 0**。运行时有一条既有 `daily summary generation failed daily` stderr，但没有失败用例。
- `bun run typecheck`：**exit 0**；实际执行 `bun x tsc --noEmit`。
- 工具版本：Bun **1.4.4**、Vitest **1.6.1**、Node **24.19.0**、Darwin arm64。

这些结果覆盖 Q1 的前端设置、连接、错误、Chat preset、每日总结和组织策略合同，并为 A-001–A-004/A-UI 提供单元测试证据。它们不证明真实 App 窗口、真实 Pi adapter、真实 Provider 请求、磁盘持久化、重启、TCC 或持续录制；真实 App 运行仍归 T033/T034，capture 归 T035。没有向收费 Provider 发送请求，也没有读取真实凭据。

### 9.31 T031 Q2 原生矩阵与后台调用收尾（2026-11-20，已完成）

被测提交为 `fc391685d`，原生测试均从 `apps/screenpipe-app-tauri/` 通过官方 `bun run test:tauri` 入口运行，并预置 Rust 1.94.0 工具链路径。测试没有读取真实凭据、启动真实 Provider、打开真实 App 窗口或启动真实录制。

两种构建均先运行测试清单：

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- -- --list
SCREENPIPE_LOCAL_EDITION=0 SCREENPIPE_I18N_MODE=cached bun run test:tauri -- -- --list
```

两次清单都列出 **1638 个测试条目**（主测试二进制 1637 项，`shutdown_tasks` 1 项），退出码均为 **0**。随后两种构建都运行 `local_ai_` 过滤器：各 **33 passed、0 failed、1 ignored，退出码 0**。被忽略的隔离 admission probe 由父测试显式启动并完成：`managed=false` **1 passed**、`managed=true` **1 passed**。这证明 personal 与 managed fixture 均经过原生模式判断，不用 UI 开关伪造托管状态。

本轮实际通过的原生合同包括：

- raw Pi start scope、Provider admission、running dispatch、`set_model` 成功/失败/过期 runtime，以及 `local_ai_fresh_pi_acp_config_preserves_auth_route`；
- Activity、首启总结、Workflow、scheduled Pipe 的真实后台函数入口；
- `valid_settings_without_presets_restore_one_default_and_preserve_other_fields`、`organization_empty_presets_survive_recovery_and_boot_migrations`、`enterprise_managed_preset_survives_settings_persistence`、`acp_cloud_billing_route_survives_preset_persistence` 四个 store 恢复用例；
- `app_mode::tests` **4 passed、1 ignored、退出码 0**，`local_edition::tests` **1 passed、退出码 0**；
- `pi_update_config(None, None)` 只停止 Chat 且不启动新 Pi 的合同，复用已有 T007 定向测试证据。

这些测试覆盖未配置、旧 Cloud/旧 token、unknown/missing provider、有效绑定、失败分类、默认选择、重试和后台独立门禁；有效绑定使用连接派生的 endpoint/protocol/model，未向托管地址发请求。证据位置为本节命令输出、`apps/screenpipe-app-tauri/src-tauri/src/pi.rs` 的 `local_ai_` 测试及 T027 对应后台模块测试。原生测试使用合成 Settings、隔离配置目录和 loopback fixture，因此不把合成请求升级为真实 Provider 证据；真实 App、真实窗口、真实 Provider、真实 capture、TCC 与跨平台运行仍由 T033–T036 分别记录。

### 9.32 T032 Q5 独立合同测试（2026-11-20，已完成；真实 App 与跨平台执行未运行）

T032 复用 T030 的 Q1-FULL 结果，不重复运行组织设置策略和 Pipe picker；复用 T031 中已实际匹配且通过的 `local_ai_fresh_pi_acp_config_preserves_auth_route`，不重复启动 ACP。独立 CLI/core 测试只处理合成配置，store 测试使用临时目录和注入测试密钥，不读取用户 home、真实凭据或生产 store。

在 `apps/screenpipe-app-tauri/` 下执行：

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
cargo test --manifest-path ../../Cargo.toml -p screenpipe-engine --lib \
  cli::presets::tests::provider_combos -- --exact --nocapture
cargo test --manifest-path ../../Cargo.toml -p screenpipe-core --lib \
  agents::pi::tests::test_ensure_pi_config_adds_ollama_provider \
  -- --exact --nocapture --test-threads=1
cargo test --manifest-path ../../Cargo.toml -p screenpipe-core --lib \
  agents::pi::tests::custom_provider_compat_ -- --nocapture
cargo test --manifest-path ../../Cargo.toml -p screenpipe-engine --lib \
  cli::store_file::tests -- --nocapture
```

实际结果：

- `provider_combos`：**1 passed / 0 failed / 1811 filtered，exit 0**。
- `test_ensure_pi_config_adds_ollama_provider`：**1 passed / 0 failed / 751 filtered，exit 0**。
- `custom_provider_compat_`：**3 passed / 0 failed / 749 filtered，exit 0**；覆盖通用 URL 和 User-Agent、AI Genesis endpoint 修复、Gemini/OpenAI endpoint 的 store 禁用。
- `cli::store_file::tests`：**13 passed / 0 failed / 1799 filtered，exit 0**。新增 `reads_synthetic_ai_settings_without_rewriting_fields` 写入并读取隔离加密 store，确认 `settings.aiPresets`、`connectionId`、`settings.aiConnections`、合成 `apiKey` 和无关设置字段保持原值。

早先使用带 `--bin screenpipe` 的过滤命令时实际匹配 **0** 项，该结果不计入通过；以上四条命令均显式使用实际包含目标测试的 lib target。测试期间没有修改独立 CLI/core/ACP 执行合同，没有向真实或收费 Provider 发请求，也没有比较真实 auth 内容或哈希。

A-006 现有 Q1/Q2/CLI/core/store 合同证据已补齐，但仍不是整体通过：真实桌面 E2E 由 T033/T034 运行；macOS 平台结论见 T036/§9.40。Windows/Linux 未验证且已移出本轮验收范围。

### 9.33 T014 连接模式 ACP 编辑入口补齐与 Q1 定向验证（2026-11-20）

实施基线为 `75ccb43c2ba0bee5b94ffce7e394aca0c64b9d86`；ACP 编辑入口实现已提交为 `044ef53626ead7bb369c20ceb50b969f032011a5`，仅涉及六个组件源码与测试文件。调用面限定为设置页 preset 编辑器、rewind preset 编辑器、共享 `AIProviderChoices`、真实 `AcpAgentPicker` 与三份对应组件测试；不改 ACP rollout 门控、不改连接面板，也不调整 007 交集策略。

- 设置页连接模式中增加 ACP agent 与自定义命令入口；选择后从连接编辑态转到 ACP 配置态，清空 `connectionId`，`acpAgentForSelection()` 负责完整 ACP 对象与默认值。Rewind 的 `AIProviderConfig` 使用相同选择器入口；选择 agent 后 `AcpAgentPicker` 显示配置和自定义 command/args 字段。`AIProviderChoices.acpOnly` 将该模式限制为 ACP 选择，不显示 Cloud、直接模型或 Advanced 区域。
- 两条真实交互测试覆盖连接绑定 preset 切换到 Codex、设置页新建自定义命令 preset、rewind 新建自定义命令 preset；保存断言 ACP provider/agent/model、清除 connectionId，设置页同时断言原 preset ID、prompt 与 limits 保留。选择器键盘 Enter/Space 测试确认调用自定义 agent 选择回调且焦点仍在控件上。以上用例没有 stub `AcpAgentPicker`。
- 设置页新增 T014 用例的 ACP 标准化对象以 `toMatchObject({id})` 检查已选择 agent，不假定保存对象只有一个字段；自定义命令的 label 以包含必填标记的正则定位。
- 新 ACP 入口的 browser mock 截图：[t014-acp-editor-browser-mock.png](evidence/t014-acp-editor-browser-mock.png)，1917×957。截图显示设置页的自定义 Agent command 输入框、启动选项及 ACP 说明；左下角标明页面仅为浏览器模拟。该截图补足入口的视觉证据，不证明真实 App 布局或 ACP 进程启动。

实际命令与结果（工作目录均为 `apps/screenpipe-app-tauri/`）：

```bash
bun x vitest run --config vitest.config.ts components/settings/ai-presets.test.tsx components/settings/ai-provider-choices.test.tsx components/rewind/ai-presets-selector.test.tsx --reporter dot --silent
bun x vitest run --config vitest.config.ts lib/hooks/__tests__/settings-collection-normalization.test.ts lib/hooks/__tests__/ai-connections-migration.test.ts lib/ai/resolve-connection.test.ts lib/hooks/__tests__/use-is-enterprise-build.test.tsx lib/hooks/__tests__/use-pi-models.test.tsx lib/utils/validation.test.ts lib/utils/ai-preset-connection.test.ts lib/chat/__tests__/provider-errors.test.ts lib/utils/pick-pipe-preset.test.ts lib/ai-preset-deletion.test.ts components/settings/ai-presets.test.tsx components/settings/ai-provider-choices.test.tsx components/settings/__tests__/ai-connections-panel.test.tsx components/settings/__tests__/ai-presets-connection-binding.test.tsx components/settings/__tests__/ai-presets-legacy-cloud.test.tsx components/rewind/ai-presets-selector.test.tsx components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx lib/daily-summary-pi.test.ts components/rewind/timeline/daily-summary.test.tsx lib/enterprise-ai-preset-policy.test.ts --reporter dot --silent
bun run typecheck
```

- 三个 ACP/UI 定向测试文件：**3 files / 70 tests passed / 0 failed，exit 0**。
- quickstart Q1-FULL 指定文件组：**20 files / 350 tests passed / 0 failed，exit 0**。该命令在新增 keyboard 回归前运行了一次为 19 files / 344 tests；以上 20/350 是当前代码之后的完整复跑。
- `bun run typecheck`：exit 0。运行版本：Bun **1.4.4**；Vitest **1.6.1**（配置启动日志显示版本；`bun x vitest --version` 解析到 5.1.1，因此不以该命令报告项目 runner 版本）。
- `git diff --check`：exit 0。测试有 React testing-library `act(...)` 警告，未影响断言退出状态。

T014 的 ACP 入口缺口在代码和本地表单回归层面已修复。但 T014 仍保持 `[ ]`：tasks.md 依赖门槛要求 T006 的完整 `pi_start_inner` 零前置副作用/真实构建矩阵证据先关闭；T006 §9.6 明确说明该项尚无真实 App 证据。本次没有启动真实 App、真实 ACP agent、Provider 或录制，jsdom 不证明实际布局，ACP 门控关闭时仍按既有门控隐藏入口；本节不将局部测试升级为 FR/SC 或完整产品验收。

### 9.34 T033–T036 真实运行与平台验证状态（2026-11-20）

#### 9.34.1 T033 桌面本地 Provider 与重启 E2E：构建通过，真实 App spec not-run

被测 checkout 为 `fix/local-ai-provider-foundation@044ef53626ead7bb369c20ceb50b969f032011a5`。Bun **1.4.4**、Rust/Cargo **1.94.0**、Tauri **2.11.2**。按官方队列分别构建 local-edition 与普通 edition 的 E2E 二进制，没有启动产物：

```bash
cd apps/screenpipe-app-tauri
PATH="$(dirname "$(rustup which cargo)"):$PATH" \
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
PATH="$(dirname "$(rustup which cargo)"):$PATH" \
SCREENPIPE_LOCAL_EDITION=0 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
```

两条命令均 **exit 0**，在 macOS Darwin arm64 下完成；分别生成 `src-tauri/target/debug-dev/screenpipe-app`，启用 `e2e` feature 且未打包。前端 Next 静态构建和原生编译通过；输出有既有 i18n fallback、workflows-ui 动态依赖及 Rust unused/dead-code warnings，无编译错误。第一次未补 Rust PATH 的尝试在 `cargo metadata` 阶段 exit 1，未进入编译；补上 rustup 工具链后两次成功。

没有运行 `local-ai-preset-lifecycle.spec.ts` 或 `daily-summary-local-provider.spec.ts`。当前任务交接不允许启动真实 App，因此没有 App PID、运行数据目录、请求账本或 E2E 执行用例（0 executed），也没有四格 Chat/summary 的真实 Pi 请求或重启证据。构建结果只证明两个 macOS edition 的 E2E 二进制可编译，不替代真实 App 场景、完整 `pi_start_inner` 零副作用或 T033 通过。T033 保持未勾选；其 spec 运行状态为 **not-run**。

#### 9.34.2 T034 两份桌面 Chat E2E：not-run

没有设置 `SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true`，没有启动本地模型 fixture，也没有运行 `chat-local-ai-gateway.spec.ts` 或 `chat-new-chat-first-message-ux.spec.ts`。本轮未启动真实 App，所以两个 spec 的实际执行数为 **0**；未生成构建版本、请求账本或 UX 结果。T031 的 managed 原生 fixture 不等于 managed 桌面 E2E。状态为 **not-run**，不勾选 T034。

#### 9.34.3 T035 真实 capture 故障矩阵：blocked

本轮没有一台获准用于本规格的独立测试 App/设备及可核验的 TCC 屏幕录制条件。没有构建或运行 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` lane，也没有注入未配置、认证失败、超时或服务不可用故障；没有新 capture ID、writer 持久提交、重启后读取或恢复后重试数据。为避免影响生产录制，没有暂停/停止生产 recorder，也没有用 no-recording、health flag、mock 或合成数据冒充证据。T028 只证明 capture lane 接线，不证明录制。状态为 **blocked**，A-005/SC-005 不通过，T035 不勾选。

### 9.34.4 T036 历史平台证据（2026-11-20；范围修订见 §9.40）

- **macOS**：复用 §9.31 的实际官方 `bun run test:tauri` 矩阵（被测提交 `fc391685d`）：`SCREENPIPE_LOCAL_EDITION=1` 与 `=0` 各列出 1638 条测试，`local_ai_` 各 33 passed、1 ignored，两个构建都通过 managed/personal 子进程 probe；Q5 独立合同见 §9.32。§9.34.1 补充 `SCREENPIPE_LOCAL_EDITION=1/0` 两种 `e2e` feature 二进制均经官方构建队列编译通过，但没有启动。命令、Rust 1.94.0 和测试范围均在对应章节记录。本证据是本机 macOS 原生合同与编译结果；不等同于 Windows/Linux 或真实 E2E。
- **Windows**：没有派发 VM。当前主机为 Darwin arm64；`az` 和 PowerShell 不可用。仓库存在 `infra/windows-dev-image/dispatch-autonomous.sh`，但该脚本依赖 Azure CLI、不可变的已验证 Azure Windows 镜像 ID 与 worker managed identity；本轮没有这些可用运行条件。技能规定 VM 接管原生验证、证据和交付；本轮没有创建云资源、没有交叉编译，也没有 Windows 测试结果。需恢复 Azure 派发能力并确认 validated image 后再安排验证。
- **Linux**：本轮只有 macOS 主机，没有受支持的 Linux 原生验证环境或实际 Linux 构建结果；未以 macOS、TypeScript 或交叉编译推断 Linux 通过。需在项目支持的 Linux 环境运行对应官方、限定原生合同后补记。

因此，在当时要求覆盖 Windows/Linux 的范围下，A-006 有 macOS 部分证据；T036 当时保持未勾选。该平台范围后来于 2026-11-21 按用户决定收窄为 macOS-only，当前验收结论及任务状态见 §9.40。环境观察：`uname -a` 为 Darwin 27.0.0 arm64；`command -v az` 与 `command -v pwsh` 均无可执行文件；Docker 29.7.2 可用，但未将临时容器当作项目支持的 Linux 原生验收环境。

### 9.35 T037 验收状态汇总完成（2026-11-20）

§6 按 FR/SC 汇总了当前证据边界，§7 逐项填写 A-001–A-006、A-BIND、A-UI、A-BG、A-FIRST、A-E2E、A-STOP；§2 对 T001–T038 标记完成、部分、blocked 或 not-run。主要实现提交与证据位置如下；具体命令、工具版本、fixture、退出状态和用例数以各节记录为准。

| 范围 | 实现/被测代码 SHA | 证据 |
|---|---|---|
| Provider 与隔离 launcher 复用交付 | Provider `dee87bb405f9e14409c6613a8901bc33d33904e9`；launcher merge `85855f3a34b48409532c4575decf88975a91f69e` | §3.1、§9.3；不自动抵扣 001 验收 |
| T004–T014 原生/设置基础 | `6d5d563ec`；门槛与 T014 入口任务修订 `0b509c2fe` | §9.4–§9.14；当前 T014 ACP 入口补差见下行 |
| T015–T018 默认、目录与 broker | `bcc43a7da`、`2bf014a00`、`dcee8c069`、`b4743dcef`；T012 种子修复 `14b32fbac` | §9.12、§9.15–§9.18 |
| T019–T023 保真、错误、E2E 场景与原生配置 | `8e242f65d`、`5cffcd787`、`d6012b8ac`、`a7b2a96be`、`df70cf42e`、`2b474e68e`、`2c09dd94c` | §9.19–§9.23 |
| T024–T028 每日总结、Chat、后台与 capture lane | `60b23d095`、`047cae4dc`、`7bb229134`、`a6a9afefa`、`bd1a6a94f` | §9.24–§9.28；E2E/capture 实机结果仍按 T033–T035 区分 |
| T029–T032 i18n、Q1/Q2/Q5 验收修订 | `8ab83a3df`、`fc391685d`、`b57f195ee`、`75ccb43c2` | §9.29–§9.32 |
| T014 ACP 编辑入口补差 | 实现提交 `044ef53626ead7bb369c20ceb50b969f032011a5`；六个组件源码/测试文件，`+266/-23`；代码 diff SHA-256 `343d7f491ab26753ba1df702263836673037920451b7c859082e8ef4be33065e` | §9.33：3 files/70 tests、Q1 20 files/350 tests、typecheck exit 0；另有 ACP 自定义命令表单 browser mock 截图，非真实 App 验收 |
| T033–T036 | T033/T034 macOS E2E checkout `044ef53626ead7bb369c20ceb50b969f032011a5`；T036 macOS 原生测试提交 `fc391685d`；真实 App 运行无通过代码 SHA | §9.34.1：两种 macOS edition E2E 二进制编译通过、spec not-run；§9.34.2 not-run；§9.34.3 blocked；T036 当前 macOS 范围状态见 §9.40，Windows/Linux 历史未验证见 §9.34.4 |

模拟 fixture、loopback 原生测试、真实 App E2E 和真实 capture 分开记录。独立 core/CLI/PiExecutor 的 Q5 测试只证明合成配置兼容，不证明实际推理；桌面 ACP fresh-config 测试证明隔离初始化/认证路由，不证明真实 agent 启动；Pipe picker 与 scheduled Pipe 的现有合同仍独立保留。建议功能及其他云链不由本规格变更或整体验收；本规格不声称整个 App 没有外部请求。T037 的含义是验收表已完整填写，不表示所有 FR/SC 通过。

### 9.36 T038 文档一致性与格式核对（2026-11-20）

复核 `spec.md`、`plan.md`、`tasks.md`、`quickstart.md`、`contracts/` 与本文件：FR-001–FR-010/SC-001–SC-006 范围及验收边界一致；`plan.md` 描述验证方案并指向本验收记录，`quickstart.md` 明确区分已完成的 Q1/Q2/Q5 合同和 T033–T036 未完成的真实运行项目；tasks 的勾选只标完成的测试/汇总，T033–T036 保持空框。（本节为 2026-11-20 时点记录；T036 的勾选状态于 2026-11-21 由 §9.40 更新，其余结论不变。）未运行与失败项目不会因文档核对变成通过。

检查结果：

- `git diff --check`：exit 0，无空白错误。
- Python Markdown 完整性检查（读取 `specs/001-local-ai-provider-defaults/**/*.md`）：**12 个文件、34 个相对文件链接、0 错误**；同时检查末尾换行、行尾空白和代码围栏成对。
- `SPECIFY_FEATURE_DIRECTORY=specs/001-local-ai-provider-defaults SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`：exit 0，返回当前 feature 路径；`requirements.md` 为 **16/16** 已勾选，`.specify/extensions.yml` 不存在。
- `bun specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs`：Bun **1.4.4**，exit 0；36 个操作 case、9 个迁移 case、1867 项断言、0 错误。
- 补记两种 edition 的 E2E 编译结果后，重跑 `git diff --check`：exit 0；Markdown 检查为 **12 个文件、34 个相对链接、0 错误**；Spec Kit prerequisites exit 0，requirements checklist **16/16**，`.specify/extensions.yml` 不存在；fixture 自检为 **36 个操作 case、9 个迁移 case、1867 项断言、0 错误**。T033 build 通过但真实 spec 未运行，未把 build 结果计作桌面 E2E 通过。
- 后续补充 T014 ACP 自定义命令表单 browser mock 截图 `evidence/t014-acp-editor-browser-mock.png`，并更新 A-UI 与 T037 证据索引；截图标注了模拟环境，不作为真实 App/ACP 启动证明。随本次文档更新重跑的格式与 fixture 检查结果见本节末尾。
- 截图补档后的最终复核：`git diff --check` exit 0；Markdown 检查 **12 个文件、35 个相对文件链接、0 错误**；Spec Kit prerequisites exit 0，requirements checklist **16/16**；fixture 自检 **36 个操作 case、9 个迁移 case、1867 项断言、0 错误**。`.specify/extensions.yml` 不存在，因此没有实现后扩展钩子。T033/T034 的 not-run、T035 的 blocked 与 T036 的跨平台阻塞状态均未改变。
- T014 源码提交为 `044ef53626ead7bb369c20ceb50b969f032011a5`；本文件后续验收文档改动尚未提交。真实运行项没有虚报为已执行。

### 9.37 本轮 E2E 守卫、重启 companion 与真实运行阻塞（2026-11-21）

本节只记录本轮增量检查；没有把脚本接线或类型检查升级为真实 App 验收。

#### 启动守卫与定向回归

- `assertDesktopLocalAiLaunchAllowed()` 同时位于 `e2e/wdio.conf.ts:onPrepare` 和 `e2e/helpers/app-launcher.ts:startApp`，并且在 `assertAppPortsAvailable()` 之前执行。它要求桌面 lane 使用 `SCREENPIPE_E2E_ISOLATED_HOST=true`、禁止 hosted Worker；no-recording lane 只接受 `onboarding`（可选 `search-fixture`），capture lane 只接受 macOS 的 `onboarding,no-audio`。另由 `assertOwnedAppPort()`、`waitForOwnedAppPort()` 核对本 run owner marker、PID/OS 启动身份及唯一监听者；`prepareE2EDataRoot()` 对根目录和 owner marker 的类型做 fail-closed 检查。
- `cd apps/screenpipe-app-tauri && bun test e2e/helpers/app-launcher.test.ts e2e/helpers/desktop-local-ai.test.ts e2e/helpers/pi-conversation-harness.test.ts`：Bun 1.4.4，**27 pass / 78 expect，exit 0**。新增桌面 lane 守卫测试验证缺少隔离客户机、错误 seed 和 capture/desktop 不匹配时在真实 App 启动前失败；该回归不会启动 App。
- `cd apps/screenpipe-app-tauri && bun x tsc -p e2e/tsconfig.json --noEmit --incremental false`：**exit 2 / 40 条既有诊断**；`e2e-tsc-before.log`（2026-11-20 21:59:54）与最终 `e2e-tsc-final.log`（2026-11-21 00:17:38）比较，改动文件 `local-ai-restart.e2e.ts`、`app-launcher.ts`、两份 desktop helper、相关 specs 和 `wdio.conf.ts` 均无新增诊断。一个既有 ACP union 诊断的类型成员排序发生文本漂移，但诊断数量、所属既有文件和本轮改动文件均未增加。进程级 companion 的代码已接入但从未执行。
- `local-ai-restart.e2e.ts` 只作为 T033 future-run companion：它先 fresh 认领全新根，再在同一 run ID/root/Pi dir 中通过 `restartOwnedApp('normal'|'abnormal')` preserve，核对两个目录、三个端口、API 认证、preset/connection/无关字段和 frame ID+timestamp。未配置、有效、多 preset/connection 及缺列表回填矩阵尚无真实 PID、请求账本或重启结果。

#### 误启动事故与清理

在本轮新增启动守卫之前，一次 `desktop-local-ai.test.ts` 回归调用了未被 mock 的 `config.onPrepare()`，错误地启动了实施树的 E2E App（PID **17455**，子进程 Bun PID **18625**）。由于启动在守卫落盘前发生，无法排除该进程执行过 `main.rs:1022` 的宿主钥匙串读取，也不能把它当成隔离安全证明。之后只用完整可执行路径和 `ps lstart` 核对身份，才向 17455 和 18625 发送 SIGTERM；生产 App PID **1437**（`/Applications/screenpipe.app/Contents/MacOS/screenpipe-app`）未收到任何信号。该启动和其所有观察结果**不计入任何 T033/T034/T035/T036 或其他验收**，并且**不排除已接触宿主凭据**。本轮没有读取或记录钥匙串内容，也没有向收费 Provider 发请求。

#### 环境阻塞

本段记录的是 2026-11-21 平台范围修订前的环境状态：真实 App 与进程级重启矩阵因独立 macOS guest 不可用而未执行，T033/T034 保持 not-run；capture 故障注入因缺少获准环境未执行，T035 保持 blocked。T036 当时因 Windows/Linux 未验证而仅有部分证据；其后用户将本轮范围收窄为 macOS，当前 T036 结论见 §9.40。

- `main.rs:1022` 无条件调用 `auth_token::migrate_plaintext_token(app_data_dir())`；`auth_token.rs:188` 无条件调用 `screenpipe_secrets::keychain::get_key_for_read()`。因此独立 `SCREENPIPE_DATA_DIR`/Pi 根和 `.migrated-from-global` marker 不能单独证明宿主钥匙串不可达。
- `main.rs:601` 调用 `fix_path_env::fix()`；该库在 macOS 通过登录 shell `zsh -ilc 'env'` 重写 `PATH`。因此向父进程 prepend `security` stub 不能作为阻断系统钥匙串的证据；没有修改系统钥匙串、TCC 或登录项。
- `command -v tart`、`command -v az`、`command -v pwsh` 均无输出；本机为 Darwin 27.0.0 arm64。仓库支持的可弃置 macOS 流程需要 `scripts/dev-vm/` 的 Tart 镜像，Windows 需要已验证 Azure 镜像派发。两者均未就绪，本轮没有创建 VM 或云资源。
- 因此 T033、T034 仍为 **not-run**；T035 仍为 **blocked**（没有获准独立测试设备/TCC）。T036 的 macOS 范围结论见 §9.40；Windows/Linux 未验证且已移出本轮验收范围，不作为当前阻塞。误启动、browser mock、原生编译、类型检查或合成 fixture 均不能替代真实 App/capture 证据。

### 9.38 T038 本轮验收文档复核（2026-11-21）

- `git diff --check`：exit 0。
- `apps/screenpipe-app-tauri` 的 helper 单测：`bun test apps/screenpipe-app-tauri/e2e/helpers/app-launcher.test.ts apps/screenpipe-app-tauri/e2e/helpers/desktop-local-ai.test.ts apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.test.ts`：Bun 1.4.4，**27 pass / 78 expect / exit 0**。
- E2E TypeScript：`cd apps/screenpipe-app-tauri && bun x tsc -p e2e/tsconfig.json --noEmit --incremental false`：采用 §9.37 记录的代表性结果（`e2e-tsc-final.log`，2026-11-21 00:17:38），**exit 2 / 40 条既有诊断**，改动文件 **0 条新增诊断**；本次仅改 Markdown，未重跑该检查。
- Python Markdown 链接/围栏/空白检查：**12 个规格文件、35 个相对链接、0 错误**。
- Spec Kit prerequisite：exit 0，返回 `specs/001-local-ai-provider-defaults`；`requirements.md` 为 **16/16**。fixture 自检：Bun 1.4.4，36 operation cases、9 migration cases、1867 assertions、0 errors。`.specify/extensions.yml` 不存在。
- `bun scripts/check-doc-freshness.ts` 未作为本轮规格验收通过：此实施 worktree 缺少其所需基础对象 `5ccec2debee1a9d1e58739b328048a9a5d893be4`、`c288183019`，并报告仓库中多个既有 doc stale/drifting/no-base；没有改 doc freshness header。
- 已有 T014 ACP browser mock 截图仍是唯一新增视觉证据 `evidence/t014-acp-editor-browser-mock.png`。本轮没有运行新的 App/UI 截图、PID、model ledger 或 capture，不得把该截图当成本轮真实 App 证据。

### 9.39 静态序列化与 E2E 合同核对（2026-11-21；静态证据，不替代真实运行）

- `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 的 `AIPreset.acp_agent`（serde 名 `acpAgent`）未设置 `skip_serializing_if`，`None` 序列化为 `null`；`enterprise_managed`（serde 名 `enterpriseManaged`）未跳过默认值，`false` 序列化为 `false`。因此 `e2e/local-ai-restart.e2e.ts` 的快照字段符合 Rust serde 静态合同；这不证明真实 App 磁盘往返。
- 每日总结存在两条渲染路径：React `TimelineControls` 直接挂载 `TimelineDailySummary`，默认 `hideTrigger=false`，因此渲染 `timeline-daily-summary-trigger`；原生时间线附着后由 `NativeTimelineBridge` 通过 `timeline-open-daily-summary`/`openRequest` 打开组件并传 `hideTrigger`，trigger 不渲染。Home timeline 的 `NativeTimeline` 在 `available !== true`、API 尚未就绪或附着失败（`attached === false`）时回退 React `Timeline`；原生可用且附着状态仍为 `null` 时会先渲染承载原生窗口的 host，附着成功后由原生窗口显示。现有静态代码不能证明 `daily-summary-local-provider.spec.ts` 的 guest 在其等待窗口内实际处于哪条路径。该 E2E 直接等待并点击 trigger，需在独立 guest 真实运行中确认；若实际附着原生窗口，应改为驱动原生 action/event，而不是改变 `hideTrigger` 产品语义。此为待核验风险，不是已确认失败。
- `/frames/:frame_id/metadata` 的 `FrameMetadataResponse` 直接序列化 `frame_id` 与 `timestamp`，与 `local-ai-restart.e2e.ts` 的读取一致；`/search` 返回 `SearchResponse.data: Vec<StarredSearchHit>`，其中 `item` 通过 `#[serde(flatten)]` 展开，`ContentItem` 以 `type`/`content` 标记，OCR 项的 `content` 含 `frame_id`、`text`、`timestamp`。`search.rs` 的现有序列化测试也读取 `content.text`，支持 companion 的静态 shape 断言；上述均不替代真实 API/guest 运行。


### 9.40 macOS-only 平台范围修订与 T036 状态（2026-11-21，用户决定）

用户明确决定 SDD 001 只需保证 macOS，Windows/Linux 原生验证不属于当前范围。本修订只改变平台验收范围，不新增测试证据、不宣称 Windows/Linux 通过；历史平台检查与当时的未验证结论完整保留于 §9.34.4。

T036 的 macOS 平台结论依据既有、可定位的证据：§9.31 记录 local-edition 与普通 edition 的官方原生队列矩阵（各列出 1638 项，`local_ai_` 各 33 passed / 1 ignored，managed/personal 隔离 probe 各 1 passed）以及 store 恢复和后台调用合同；§9.32 记录 Q5 独立 CLI/core/store 合同；§9.34.1 记录两种 edition 的 macOS E2E 二进制构建 exit 0。原生矩阵被测提交为 `fc391685d`，早于当前工作树中的 E2E 隔离守卫修改，因此这些历史证据**不覆盖**下述守卫。当前未提交原生差异涉及 `pi.rs`（E2E 跳过机器级 Pi orphan 清理）、`main.rs`（E2E 跳过系统 autostart 注册）和 `enterprise_autostart.rs`（E2E 跳过 reconciler 启动）；三处守卫已按 §9.41 经 macOS 官方原生队列定向回归：`pi.rs` 与 `enterprise_autostart.rs` 有运行级用例，`main.rs` 仅有 e2e feature 编译级证据。本段只记录 T036 按用户收窄后的平台范围及所复用证据，不据此改变 T006、T033/T034 或 T035 的状态。Windows/Linux 未验证且移出本轮验收要求，不宣称通过。

本机支持的隔离 macOS guest 运行环境仍缺：`command -v tart`、`command -v az`、`command -v pwsh` 均未找到可执行文件；SSH 配置仅有 `Host github.com`，没有预置 guest 主机；故 T033/T034 仍 not-run、T035 仍 blocked。T036 移出 Windows/Linux 要求不会解除上述独立验收门槛，也不改变 T006 与 T031 证据归属尚待澄清的问题。

### 9.41 E2E 隔离守卫定向原生回归（2026-11-21）

为覆盖当前工作树相对 `fc391685d` 新增的三处 E2E 隔离守卫，从 `apps/screenpipe-app-tauri` 经官方入口 `bun run test:tauri` 执行；工具为 Bun 1.4.4、Rust 1.94.0、`debug-dev` profile，系统构建队列正常占用并释放。

| 命令 | 结果 |
|---|---|
| `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app --features e2e -- enterprise_autostart::tests --nocapture` | exit 0；9 passed / 0 failed / 1631 filtered；构建 2m56s，队列 3m00s。覆盖 `should_spawn_reconciler(true, false) == false`，并在 e2e feature 下编译 `main.rs`、`pi.rs` 守卫。 |
| `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app --features e2e -- test_kill_orphan_noop_when_none --ignored --nocapture` | exit 0；1 passed / 0 failed / 1639 filtered；构建 1m11s，队列 1m15s。该用例在 e2e feature 下实际进入 `kill_orphan_pi_processes(false)` 并提前返回，不执行 `pkill`。 |
| `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_ENCRYPT_STORE=0 bun run test:tauri --bin screenpipe-app --features e2e -- local_ai_t006 --nocapture` | exit 0；9 passed / 1 ignored / 1630 filtered；managed=false/true 子进程 probe 各 1 passed。仅复验准入层/连接快照层，仍不证明完整 `pi_start_inner` 运行期零副作用。 |

边界：`main.rs` 的 autostart 守卫没有独立运行级 seam，本轮只证明 e2e feature 下编译并通过整个测试二进制；没有修改系统登录项，也没有启动真实 E2E App。`pi.rs` 的运行级归因可确认：`dev_isolation::is_active()` 在 `apply()` 前返回 `false`，而 `apply()` 只在 `main.rs` 启动路径调用，单测二进制不执行该路径；同时 `apply_inner()` 在 e2e feature 下直接返回 `false`。因此 `test_kill_orphan_noop_when_none` 的提前返回来自 `cfg!(feature = "e2e")`，不是旧 dev isolation 分支偶然命中。**该用例只能在 e2e feature 下运行；默认构建会执行机器级 `pkill -f "pi --mode rpc"`，可能终止生产 App 的 Pi，不得作为补证运行。**

E2E helper 合同复验：`bun test e2e/helpers/app-launcher.test.ts e2e/helpers/desktop-local-ai.test.ts e2e/helpers/pi-conversation-harness.test.ts`，Bun 1.4.4，**27 pass / 0 fail / 78 expect，exit 0**；未启动 App。测试重写的四个 `src-tauri/gen/schemas/*.json` 已还原为 HEAD（`git status` 无残留），`git diff --check` exit 0。该回归不改变 T006、T033/T034、T035 的状态。

同日为 T033 的真实运行修正 `local-ai-preset-lifecycle.spec.ts` 的 `expectPresetArrays`：不再对完整 preset 对象做 `toStrictEqual`，改为先比较 id 数量/顺序，再用既有 `expectPresetFieldsPreserved()` 逐字段核对身份与非目标字段，以容忍 Rust 读回补入的 `acpAgent: null`、`enterpriseManaged: false` 等 serde 默认值。`bun x tsc -p e2e/tsconfig.json --noEmit --incremental false` 为 exit 2、40 条既有诊断，改动文件 0 条新增；该修改尚未经真实 E2E 运行，不能据此宣称 T033 通过。

### 9.42 接手后的验收复跑（2026-11-21）

被测基线为 `fix/local-ai-provider-foundation@ea3bf32987bcebcc7bfb868b14bf1a5ca36b6bff`，接手时工作树干净。环境为 macOS 27.0.1（26A434）arm64、Bun 1.4.4、Vitest 1.6.1。首次 Q1 失败后，未提交差异为一处 Chat 测试替身修复、Q3 命令修正和本记录。

| 检查 | 命令及实测结果 |
|---|---|
| 合成配置合同 | 从仓库根运行 `bun specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs`，36 个场景、9 个迁移场景、1,867 项断言、0 错误，退出 0。`bun test specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.test.mjs`，11 通过、0 失败，退出 0。 |
| 桌面测试辅助代码 | 从 App 目录运行 `bun test e2e/helpers/{app-launcher,desktop-local-ai,pi-conversation-harness}.test.ts`，27 通过、0 失败、78 项断言，退出 0。 |
| Q1-FULL 前端合同 | 从 App 目录按 [Q1-FULL](quickstart.md#q1-full--us3-完成后的完整合同) 的 19 文件列表执行 `bun x --no-install vitest run --config vitest.config.ts …`。首次 343 通过、1 失败，退出 1。ACP 切换的测试替身缺 `getScreenpipeBaseDir`，导致还没走到 `piStart` 模拟的取消认证就抛错。补上隔离目录返回值并移除旧 `homeDir` 替身后，以同一命令复跑 344 通过、0 失败，退出 0。 |
| 每日总结与类型 | 从 App 目录运行 `bun run test:daily-summary-prompt-evals`，3 个文件、34 项通过，退出 0（其中 30 项与 Q1-FULL 重合）。测试替身修复后 `bun run typecheck` 退出 0。 |
| 两种 macOS E2E 二进制 | 按 quickstart Q3 的官方 `bun run build:tauri:e2e`，经系统原生构建队列、`SCREENPIPE_LOCAL_EDITION=1` 与 `=0` 各运行一次，均退出 0；被测 SHA 为 `ea3bf3298`，Rust 1.94.0、macOS arm64。无 bundle 产物 SHA-256：local-edition `13207d24d47c1a111af8d3416857a88814802cebebb18a3baf97120b0503cb1e`，普通 edition `fe3e22858f48222cddcb594726ab58dd3d722ded4bac31f3c2bd02ae0fb989fb`。这只证明可构建，不证明真实 App spec、Pi 请求或重启。 |

Q3 的 Chat 回归命令原先复用 T033 首轮的 run ID 与数据根。launcher 在 `fresh` 模式下会清空相同 run ID 已认领的根，包括请求账本。已改用为 T034 新建的测试根与 run ID，保留两轮证据。

接手时 T006 的桌面 E2E helper 先停止目标会话，再用新项目目录调用 `pi_start`。该路径可检查拒绝之后无存活的 Pi、无新项目目录，但当时的断言无法观察已运行会话的复用，也没有比对拒绝前后的 Pi 共享配置与扩展文件。验收代码已在 §9.44 补差；真实运行仍未执行。

本机未发现 Tart 或已配置的独立 macOS 客户机。仓库 `scripts/dev-vm/` 流程首次需下载约 30 GB 镜像，`setup.sh` 列出的宿主空闲磁盘建议值约 80 GB。本轮开始时宿主预检约 54–56 GiB，同日复核约 40 GiB。真实 App、进程级重启与采集用例执行数仍为 0。T006 未闭合，T033/T034 仍为 `not-run`，T035 仍为 `blocked`。

### 9.43 桌面验收命令的启动前拦截（2026-11-21）

在 `ea3bf3298` 的实施工作树上，从 App 目录执行 `bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/local-ai-preset-lifecycle.spec.ts`。使用 Q3 的桌面开关和临时数据根，显式设 `SCREENPIPE_E2E_ISOLATED_HOST=false`。首次退出 1，App 启动和数据根创建均被拦截，但 WebdriverIO 9.26.1 记录 `onPrepare` 的普通错误后仍启动测试进程，向本机 WebDriver 端口发送了会话请求。没有创建会话或执行 spec 用例。

修改 `e2e/wdio.conf.ts`，用 WebdriverIO 命令行自身识别的 `SevereServiceError` 中止启动，并只清理本次已认领的数据根和启动资源。复验使用临时环回监听服务和不存在的 App 路径，均退出 1，未启动测试进程，监听端收到 0 个请求，数据根均未创建。前两项使用同一 lifecycle spec，分别设置桌面开关为 `true`（宿主未隔离）与 `false`（显式选中却没有开关）。第三项使用 `--spec e2e/specs/settings-sections.spec.ts`，验证普通测试遇到被占用的端口也立即停止。原始日志位于 `/private/tmp/sdd001-wdio-guard-tjsnuovi/`。

从 App 目录运行 `bun test e2e/helpers/{app-launcher,desktop-local-ai,pi-conversation-harness}.test.ts`，27 通过、0 失败、78 项断言，退出 0。`bun x --no-install tsc -p e2e/tsconfig.json --noEmit --incremental false` 退出 2，仍为 40 条既有诊断，`wdio.conf.ts` 无诊断。上述结果只覆盖测试命令的启动前行为，T006 未闭合，T033/T034 的真实桌面用例仍未执行，T035 仍待获准录制环境。

### 9.44 恢复验收后补齐 T006 场景断言（2026-11-21；真实运行未执行）

工作树仍以 `ea3bf32987bcebcc7bfb868b14bf1a5ca36b6bff` 为基线；新增差异限于测试辅助代码、lifecycle spec、Q3 命令说明与本轮任务/证据记录，没有修改原生产品实现或绑定。规格质量清单 `requirements.md` 的 16 项均已勾选；无 `.specify/extensions.yml`。

`expectPiStartRejection` 的冷启动路径新增 Pi 共享配置和项目文件前后快照比较，覆盖 models/auth/settings/trust、迁移标记、共享 skills/extensions 和项目目录；比较哈希、权限、修改时间及 inode，不保存正文，不遍历 runtime 安装包或会话日志。文件路径在本轮根内核验，越界或非常规文件直接失败。已有会话路径不先停机，检查拒绝后运行状态、PID、操作系统进程身份、项目路径和上述文件均保留。

lifecycle spec 新增真实运行场景：用本地 fixture 连接启动 Pi，以相同参数确认复用同一 PID，再只把 store 中模型置为禁用，以原封不动的启动参数调用 `pi_start`；要求 `disabled_model` 拒绝、原进程/文件保留、本地模型与托管请求均无增加。该场景尚未在客户机执行。合同测试使用合成 IPC 结果与临时文件，证明断言可以检测重写、扩展修改、越界及运行进程丢失；不替代真实 Pi。

从 App 目录运行 `bun test e2e/helpers/pi-conversation-harness.test.ts`，5 通过、0 失败、16 项断言，退出 0；随后完整运行 `bun test e2e/helpers/{app-launcher,desktop-local-ai,pi-conversation-harness}.test.ts`，29 通过、0 失败、80 项断言，退出 0。`bun x --no-install tsc -p e2e/tsconfig.bun-tests.json --noEmit --incremental false` 退出 0；`bun x --no-install tsc -p e2e/tsconfig.json --noEmit --incremental false` 退出 2，仍有 40 条既有诊断，harness、lifecycle spec 和 WDIO 配置均无诊断。调用前后状态无法单独排除短暂 spawn；完整 T006 运行仍需补充原生启动阶段或进程观测证据。

环境复核出现变化：宿主可用空间约 256 GiB，已不再受约 80 GB 的磁盘预留条件限制；但 Tart 尚未安装、SSH 仍只有 GitHub 配置，没有独立客户机。创建虚拟机的确认尚未收到，未因恢复目标而视为已授权。T006 未闭合，T033/T034 真实用例仍为 0，T035 仍待独立设备及 TCC。

### 9.45 本机签名安装与真实桌面聊天（2026-11-21）

用户改用本机安装和 Codex Computer Use 验收，不再创建虚拟机。被测包从 `fix/local-ai-provider-foundation@ea3bf32987bcebcc7bfb868b14bf1a5ca36b6bff` 构建。这轮已有未提交差异仅涉及测试及文档，不改变 App 运行代码。测试的是已签名、安装到 `/Applications/screenpipe.app` 的 macOS 本地个人版 `2.7.151`，使用原有用户设置与数据目录。

- **安装与录制交接通过。** 从 App 目录执行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run app:install:local --check`。旧实例 `/health` 为 `degraded` 时预检拒绝；状态恢复 `healthy` 后预检通过。执行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run app:install:local`，官方队列签名构建成功，安装退出 0。安装凭证 `stage=verified`，旧 PID `1437`，新 PID `30410`，新安装签名哈希 `4b5629ae5f445c38e94b8a0f2aa7ff42bb67a0dd`。同一新进程的持久帧计数从 2 增至 4；聊天完成后复核 `/health` 为 `healthy`、`frame_status=ok`、`startup.phase=ready`，持久帧计数 312。安装日志 `/private/tmp/sdd001-local-install.XaRQmnQ0`，安装凭证和旧包在 `/Applications/.screenpipe-local-install.mPo5qe/`。另对安装路径运行 `codesign --verify --deep --strict`，退出 0。
- **旧托管预设的设置界面提示已观察到。** 新 App 打开「模型与密钥」，旧 `Default Preset` 仍保留，界面显示「Screenpipe Cloud 已不可用。请先添加 LLM 提供商，再创建预设。」本步骤未向该预设发送消息，不能证明原生启动拒绝或托管请求计数为零。
- **无密钥回环模型的桌面 Chat 正向场景通过。** 用 Computer Use 从 `http://127.0.0.1:52039/v1` 拉取模型，新建无密钥连接并创建绑定 `sdd001-local-smoke` 的 `SDD 001 Smoke` 预设。在新聊天中显式选择它，发送一条不附带附件、未请求工具或历史的合成消息，界面显示 `SDD001_LOCAL_FIXTURE_OK`。请求账本 `/private/tmp/sdd001-native-smoke.d1SZ29tp/requests.jsonl` 区分早期自检与 App 操作：App 拉取模型目录一次，发送后记录两条命中指定模型的流式请求，两条均返回 200；未为这两条请求分别归因。测试服务只监听回环地址，账本不记录提示词或认证头。完成后切回原 `Pis` 预设（`auto/glm-5.3-flash`），停止测试服务。合成测试连接、预设和聊天记录保留，原 `3425` 连接未改动，本轮未向其发聊天请求。

这为 T034 补充一个已安装本地个人版的真实 Chat 正向场景，并为 A-005 补充正常安装交接后的实际持久化证据。T034 两份自动化桌面 spec 与普通版运行仍未执行。T006 的完整启动副作用、T033 的每日总结和重启矩阵、T035 的四类录制故障及重启后回查没有由这次运行覆盖，均不勾选。

### 9.46 本机 Chat 旧 Cloud 阻断、Provider 故障与恢复（2026-11-21）

沿用 §9.45 的已安装签名本地个人版、代码基线和 App PID `30410`，没有修改产品代码或重新安装。测试仍通过 Codex Computer Use 操作实际 App，只使用合成消息与回环测试连接，不向原有 MacPi `3425` 连接发送聊天。Enhanced AI 保持关闭，原全局默认预设不变。

**旧 Cloud 的 UI 阻断通过。** 在 Chat 预设选择器用 `screenpipe-cloud` 找到保留的旧预设，选择后显示「Screenpipe Cloud 已不可用。请选择 AI 连接以修复此预设。」输入区与发送按钮均为禁用状态。这只证明该聊天界面的阻断，不替代完整 `pi_start_inner` 拒绝、零瞬时 spawn、零配置副作用或托管请求计数证明。搜索显示名 `Default Preset` 未命中，搜索 `screenpipe-cloud` 可命中；未在本轮修改该搜索行为。

**真实 Chat 的错误与恢复通过。** 临时服务 `/private/tmp/sdd001-native-smoke.d1SZ29tp/fixture.ts` 只监听 `127.0.0.1:52039`，复用 §9.45 的无密钥连接与 `sdd001-local-smoke` 模型。它按 `mode.json` 返回固定流式成功结果或含合成正文标记 `SDD001_PRIVATE_UPSTREAM_BODY` 的 401/503/504；不保存提示词、认证头或上游实际正文。账本的 seq 1–4 是服务自检，不能计为 App 请求；seq 5–15 才是下列真实 App 请求。脱敏账本保存于 [本机故障请求记录](evidence/2026-11-21-local-chat-fault-requests.jsonl)，不会只依赖临时目录。

| Computer Use 操作 | App 请求记录（UTC） | 界面实际结果 |
|---|---|---|
| 在测试预设中新发合成消息，服务置为认证失败 | seq 5–6，08:01:48–49，401 | `The AI provider rejected the credentials. Check the API key for the selected connection in Settings → AI, then try again.`；两条请求未逐一归因 |
| 原错误卡片点「重试」，服务置为不可用 | seq 7–10，08:04:20–34，503，含自动重试 | `The AI provider is unavailable right now. Check the local service or endpoint, then try again.` |
| 同一聊天再次重试，服务返回上游网关超时 | seq 11–14，08:08:05–19，504，含自动重试 | `The AI provider did not respond in time. Check that the local service or endpoint is running, then try again.` |
| 服务恢复成功，再点超时卡片的「重试」 | seq 15，08:11:09，200 | 同一聊天显示 `SDD001_LOCAL_FIXTURE_OK`，没有另建连接或会话 |

上述观察到的三类错误文本均未包含合成正文标记，错误结束后可再次点击重试。504 是服务主动返回的 HTTP 网关超时，**不证明客户端对无响应连接的真实等待超时**。本轮未补 BYOK、有密钥请求头、每日总结或托管零请求矩阵，也未运行 T034 的两份自动化 spec。

**故障期间持续写帧有计数证据，T035 仍未通过。** 同一 App PID 在故障前、401 后、503 后、504 后、恢复后均存活，`/health` 均为 `healthy`、`frame_status=ok`；`frames_db_written` 依次为 `845 → 858 → 894 → 941 → 970`，最后帧时间随之推进。原始阶段记录保存于 [故障期间写帧观察](evidence/2026-11-21-local-chat-fault-capture.jsonl)。通过 `/raw_sql` 仅请求 `SELECT id, timestamp FROM frames ORDER BY id DESC LIMIT 3` 返回 403；未为此读取钥匙串、认证文件或直接打开生产 SQLite，不能把拒绝访问解释为数据不存在。尚无新记录 ID、认证持久查询或重启后回查，因此这组计数不能替代 SC-005，也不关闭 T035。

**每日总结未运行。** 时间线已经打开，原生按钮未出现在 Computer Use 的无障碍树中；普通窗口截图出现倾斜缩略图，改用全屏后主体仍为黑色，期间一次 ScreenCaptureKit 捕捉返回 `-3811`。源码 `components/rewind/native-timeline.tsx` 与 `src-tauri/swift/timeline/TimelineWindow.swift` 确认时间线位于覆盖宿主的独立无边框子窗口，不能把宿主 WKWebView 的黑色占位区当作实际时间线画面。结合上述现象，本轮只记录工具无法可靠定位和操作原生入口，不能据此认定产品功能损坏。未把首页 `Day Recap` 卡片当作时间线每日总结，未触发真实历史分析，也未改变 Enhanced AI。T033 的每日总结与重启矩阵保持未验收。

收尾时关闭测试会话标签但保留历史，恢复原 `Pis` 聊天选择，界面确认模型为 `auto/glm-5.3-flash`；验证临时服务 PID `13522` 的命令和端口归属后仅向它发送 SIGTERM，生产 App 未停止。测试连接、预设和聊天历史保留，未永久删除。现有用户数据的设置破坏、正常/异常重启和未配置场景未在本机执行。

### 9.47 用户 MacPi 的真实模型与桌面 Chat（2026-11-21）

按用户提供的本地 MacPi 地址 `http://127.0.0.1:3425`，没有读取凭据，也未为它配置新密钥。先用 Bun `fetch` 发送无 Authorization 的 `GET /v1/models`，返回 HTTP 200、29 个模型，确认已有预设所选 `auto/glm-5.3-flash` 在目录中。该读取不等于完成一次模型推理。

随后在同一个已安装的 App 中，通过 Codex Computer Use 使用原 `Pis` 预设新发合成消息：「SDD 001 本机 MacPi 验收。这是合成测试，不要调用任何工具，不要搜索或读取任何屏幕、文件、历史和记忆。请只回复一行：SDD001_MACPI_OK」。没有附加附件或主动检索历史。界面在 16:43 显示该消息，随后实际助手回复 `SDD001_MACPI_OK`，选中模型仍为 `auto/glm-5.3-flash`，不再显示停止生成按钮；无障碍树和真实截图均已观察到成功回复，界面未出现工具调用卡片。测试聊天保留并停在该成功结果，窗口处于本轮检查使用的全屏状态。

同时通过 `ps -p 30410,56215 -o pid,ppid,lstart,comm` 和 `lsof -nP -a -p 56215 -iTCP:3425 -sTCP:ESTABLISHED` 确认：App PID 仍为 `30410`，其直属子进程 `56215` 的可执行文件为安装包内的 `Contents/MacOS/bun`，该子进程存在到 `127.0.0.1:3425` 的连接。本项只使用连接元数据，不抓取请求正文、认证头或 MacPi 的其他会话。未读取 MacPi 的请求账本，不能声称精确请求数为 1、没有自动标题请求或范围内托管请求绝对为零。

08:44:57 UTC 再读 `/health`，HTTP 200、`status=healthy`、`frame_status=ok`、`pipeline.frames_db_written=1355`，最后帧时间 `2026-11-21T16:44:53+08:00`。结构化观察见 [MacPi 桌面聊天记录](evidence/2026-11-21-local-macpi-chat.json)。这为无密钥本地连接补充实际模型端到端正向证据；MacPi 后续采用什么上游由该服务决定，本轮没有验证。此结果仍不覆盖 BYOK 请求头、每日总结四格矩阵、启动零副作用或重启后持久回查。

### 9.48 合并到 Master-2 后的遗留验收事项（2026-11-21，用户决定）

本轮范围只有合并与文档登记，没有重新安装 App、运行 Computer Use、桌面 E2E 或原生验收。合并结果：`Master-2@3b333587e` + `fix/local-ai-provider-foundation@1e5f9d64f`，合并提交 `9b2058903ced9410a32ec59d5df421352a2cd812`。合并前已完成的检查（typecheck、定向 Vitest、E2E helper、原生 `first_run_summary` 与 `bindings:check`）只证明对应范围，不构成验收通过。

| 任务 | 当前状态 | 未完成事项 |
|---|---|---|
| T006 | 未勾选 | 代码准入与局部回归已完成；仍缺完整 `pi_start_inner` 零前置副作用的隔离 App 运行证据，包括文件、进程与请求观测。 |
| T007–T014 | 未勾选 | 实现与局部验证已完成；按依赖仍等待 T006 闭合。T014 的两个连接模式 ACP 编辑入口已补齐，见 §9.33。 |
| T033 | 未勾选 | 两种 macOS edition 的 E2E 二进制已构建；`local-ai-preset-lifecycle.spec.ts` 与 `daily-summary-local-provider.spec.ts` 未运行，正常/异常重启矩阵未执行。 |
| T034 | 未勾选 | 两份桌面 Chat 自动化 spec 未运行；§9.45–§9.47 只有手工场景证据，不能替代实际执行用例数。 |
| T035 | blocked，未勾选 | 缺获准的独立测试 App/设备与 TCC 条件；四类故障 capture lane 未运行，尚缺新记录 ID、认证持久查询、writer 持久提交和重启后回查。 |

其他范围说明：

- T025–T027 已按“场景完成”勾选，但真实 App 内的每日总结请求、Chat 首条消息和后台请求矩阵仍未运行。
- T036 只覆盖 macOS；Windows/Linux 按用户决定移出本轮验收范围，未验证且不宣称通过。
- 本次合并没有改动 `Master-2` 上 SDD 007 的企业、遥测、额度与 Cloud 退役结果；001 只带入本地 Provider 能力。
- 任务的权威勾选状态以 `tasks.md` 为准；FR/SC 的剩余覆盖情况见 §6、§7，仍未全部通过。

## 10. 边界声明

- 本文件不是“功能已实现”或“SC 已通过”的声明。
- Provider 分支自记测试数字、历史 `review-stage1.md`、静态代码定位均不替代本规格的运行证据。
- 本轮还完成明确授权的 E2E launcher 交付与隔离单测/类型检查；后续 T004–T006 已有官方队列原生单测证据，分别记录于 §9.4–§9.6。它们不替代真实 App、模型、capture 或重启验收；未执行项目继续保持 not-run。
- 2026-11-20 T014 ACP 编辑入口补差与 Q1 局部回归见 §9.33；T014 代码已闭合，但按既定依赖仍保持 `[ ]`，直到 T006 完整启动副作用验收关闭。
- T007–T013 的实现与局部回归记录于 §9.7–§9.13；因前置 T006 的完整 `pi_start_inner` 零副作用证据未闭合，这些任务保持 `[ ]`，不视为 FR/SC 通过。
- 2026-11-19 T015 已完成并勾选，证据见 §9.15。该勾选只表示任务范围内的选择解析与删除重分配实现和局部测试完成，不表示 FR-004/FR-006 或 SC-002/SC-004 已整体通过：真实 App、ACP 登录、原生派发与 T017 的 browser mock 视觉证据仍未运行。T006 的证据门槛已按 `tasks.md` 2026-11-19 修订分流至 T031，T006 本身在取得该证据前保持 `[ ]`。
- 2026-11-21 的本机签名安装与部分真实 Chat 场景已执行，见 §9.45–§9.47；T033/T034 的自动化 specs、进程级重启矩阵与完整 capture 故障持久性验收仍未执行，不能因手工场景通过而勾选。T036 已按 macOS-only 范围完成，Windows/Linux 未验证且移出本轮验收范围。
