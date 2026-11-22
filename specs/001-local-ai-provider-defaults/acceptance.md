# Acceptance: 本地 AI 默认配置与托管回退解除

<!-- T001 建立的实施证据骨架；T002 于 Provider 接入后复核。任务勾选不等于 FR/SC 验收通过；failed、blocked、not-run 保持原状。 -->

**创建日期**: 2026-11-18
**本轮范围**: 复核 T002、只读评估 006，并按用户决定 A 同步 001 规格、数据模型、合同、任务、指南及合成 fixture；T004 及后续应用源码任务未开始。
**实施 checkout**: 主 checkout `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe` 保留既有规格 WIP；2026-11-19 launcher 接管/修复在独立 `screenpipe-worktrees/local-ai-launcher-delivery` / `fix/local-ai-launcher-delivery` 完成，再按用户明确授权合入。
**决定 A 修订基线**: `Master-2@01e9093478ebdda5f04c244419788899e24b9e2e`；Provider merge `dee87bb405f9e14409c6613a8901bc33d33904e9` 为祖先。此前 T002 静态观察点为 `a7c2174a142a92fc9a2c6c0ac7be563e0addf5f0`，历史快照和行号不静默改成新观察。
**规格输入**: `specs/001-local-ai-provider-defaults/`；原始研究基线 `3adbad2b958e74407e0b5bd8ec4604877180246d`，不以研究 SHA 代替验收。
**最新结论（2026-11-19）**: T002 交付阻塞已解除，用户明确授权接管后，launcher 切片提交 `822fbded2e3dd6be67fe6920f4c6fac0b742632b`，以 `--no-ff` 合入 `85855f3a34b48409532c4575decf88975a91f69e`；只涉及 9 个 E2E 源码/类型配置文件。合入后 16 tests / 39 expect、独立 Bun 类型与六文件 WDIO 类型检查通过。全量 E2E tsc 仍 exit 2、47 行既有诊断，未新增。T002 已勾选；T011 完整隔离合同、T004–T010 产品改造及所有真实 App/原生/绑定/模型/录制重启验收未完成。决定 A、迁移保真等合同继续适用。来源 7 文件 WIP 保持原样；既有规格/fixture 和其他会话文档未提交，未推送或发布。详见 §9.3。

## 1. 本轮环境、checkout 与未提交差异

### 1.1 工具与平台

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
| `specs/001-local-ai-provider-defaults/tasks.md` | T001/T003 沿用已勾选状态；本轮只更新执行前提与 Blocked 说明，T002 保持未勾选 |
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
| 隔离 launcher、Pi harness、真实 IPC/重启 | **已交付 + 部分基础已验 + 待完整验收** | T002 已解除；T011 完整 PID/路径/harness 合同和 T033/T034 真实运行仍待验，详见 §9.3 |
| 每日总结选择、同意与项目目录 | **已接入 + 需补差 + 待验收** | T024–T025 复用 connection 与 `getActiveDataDir()`，核对唯一默认、取消/retry 和脱敏；不重新实现已交付链路 |
| 无损 wire、原生运行期路由、错误脱敏与全范围验收 | **需补差 + 待验收** | 按 §3.7 已确认的 A 范围完成 T004–T010、T019–T020 等；T029–T036 运行独立验收 |

Provider 已提交交付可用与 001 验收通过是两个状态。决定 A 与 launcher 正式交付已解除 T002；产品差额仍需逐项实施/验收。

## 6. 需求与成功标准跟踪

所有条目当前均为 **未验收（not-run）**，不因任务勾选或 fixture 就绪而改变。

| 需求 | 目标摘要 | 当前证据状态 | 主要核验/运行任务 |
|---|---|---|---|
| FR-001 | 所有构建新装为可保存的未配置状态 | not-run；Provider 种子已接入，ID 与 001 `local-ai` 不一致 | T012–T017、T031、T033 |
| FR-002 | 桌面 raw Pi 链零托管目录/推理请求 | not-run；Cloud registry 删除已接入，统一最终 origin 检查与运行会话合同仍有缺口 | T005–T008、T013、T016、T018、T021、T026–T027；T022、T030–T034 |
| FR-003 | 旧 Cloud 可识别、可修复、不可执行 | not-run；UI 修复和 resolver 已接入，store/provider 保真与多 preset 修复仍待 001 核验 | T004、T006、T013–T014、T019–T021 |
| FR-004 | 无效配置/引用在调用模型前失败 | not-run；连接 fail-closed resolver 已接入，缺统一原生准入与运行会话检查 | T004、T006–T007、T013、T015、T018、T020–T021、T024 |
| FR-005 | 保留各 Provider endpoint/key 规则 | not-run；connection endpoint/protocol 解析已接入，统一 origin 比较及 001 矩阵未验收 | T006、T008、T013、T023–T025 |
| FR-006 | 身份与非目标字段保留 | not-run；决定 A 已接受连接 schema/迁移，碰撞与同批保存安全待 T019，无损 `Option<String>` 未实现 | T004、T010、T012、T014–T015、T019 |
| FR-007 | Chat/总结按选择执行且失败不换连接 | not-run；Chat resolver 与每日总结已接入，唯一明确默认仍需补差；合同要求的未持久同意确认载体另见 §3.4 | T005、T015、T018、T023–T026 |
| FR-008 | 重启/损坏恢复 | not-run；preserve 基础已交付且 helper 单测通过，实际重启/恢复尚未运行 | T004、T011–T013、T019、T021 |
| FR-009 | 安全错误与持续录制 | not-run；每日总结仍有 raw error 出口，001 capture lane 未交付 | T007–T008、T011、T020、T023–T025、T027–T028 |
| FR-010 | 全桌面 raw Pi 与独立合同 | not-run；connection route 已接入，scope/后台入口及独立合同仍需补差验收 | T004–T010、T015–T016、T018、T026–T027 |
| SC-001 | 新装/回填/正常与异常重启 | not-run | T031、T033 → A-001 |
| SC-002 | 配置错误零请求且可修复 | not-run | T022、T030–T031、T033–T034 → A-002 |
| SC-003 | Chat × 总结 × 本地/BYOK 四格 | not-run | T030、T033 → A-003 |
| SC-004 | 升级/修复/恢复保真 | not-run | T009、T022、T031–T033 → A-004/A-BIND |
| SC-005 | 故障期间持续持久录制与脱敏 | not-run | T030、T035 → A-005 |
| SC-006 | 各构建/后台/独立合同 | not-run | T031–T032、T034、T036 → A-006/A-BG/A-FIRST/A-E2E/A-STOP |

## 7. A-* 证据骨架（全部 not-run）

| 证据项 | 覆盖 | 对应任务 | 状态 |
|---|---|---|---|
| A-001 | 新装、回填、保存、正常/异常重启 | T031、T033 | not-run |
| A-002 | 旧配置修复、零托管请求、可操作错误 | T022、T030–T031、T033–T034 | not-run |
| A-003 | Chat/总结 × 本地/BYOK 执行矩阵 | T030、T033 | not-run |
| A-004 | 多 preset 修复/恢复保真 | T022、T031、T033 | not-run |
| A-005 | 真实 capture 在故障期间持久写入/查询/恢复 | T035 | not-run（需 TCC/设备/隔离实例） |
| A-006 | 构建模式、组织/managed、独立 CLI/core/ACP 兼容 | T031–T032、T036 | not-run |
| A-BIND | `bindings:generate` → `bindings:check` → `typecheck` | T009、T010 | not-run |
| A-UI | 两处编辑器、Chat、每日总结的中英文/窄屏/键盘证据 | T017、T029 | not-run |
| A-BG | Activity/首启/Workflow/定时 Pipe 后台拒绝与有效路由 | T027、T031 | not-run |
| A-FIRST | 首启 writing/延迟重试，不承诺未配置自动生成 | T027、T031 | not-run |
| A-E2E | 改写后的桌面 E2E specs 与请求 ledger | T034 | not-run |
| A-STOP | `pi_update_config(None,None)` 只停 chat、不 spawn | T031 | not-run |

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
- T004–T010 尚未开始；T011 交付基础已具备、完整 PID 身份/路径与后续 harness 合同仍待核验。T033–T035 真实 App/重启/capture not-run，产品 A-* 保持原状。
- 当前 checkout 已有依赖；§8 的产品 Vitest 缺依赖失败是历史事实，本次没有安装依赖或重跑产品 Vitest。后续在最新 Master-2 的独立工作树中只补合同差额，不以 launcher 单测替代产品验收。
- T019 必须证明连接 ID 冲突/已有绑定/同批写失败/恢复不丢 key；未知协议连接删除风险仍待补差。fixture 仍未提交，006 T009 等待共同交付，不能绑定本地 WIP。
- 本次用户授权仅覆盖 launcher 九文件提交和合入；既有 001 规格/fixture、其他会话文档未提交，无推送或发布，006 仍仅只读评估。

### 9.1 `specs/006-development-feedback-loop/` 并行边界（只读评估）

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

**状态**：T002 已勾选，只代表前置交付已接入并完成有限验证。T011 仍 `[ ]`，T004–T010 未开始，T033–T035 真实 IPC/正常异常重启/持久 capture、所有产品 A-* 保持 not-run。主 checkout 的 quickstart 已将 Pi 路径收进测试 data root，首跑 fresh/同 runId 重启 preserve 明确区分；此文档 WIP 未包含于合并。未推送、未发布、未启动/停止生产录制。

## 10. 边界声明

- 本文件不是“功能已实现”或“SC 已通过”的声明。
- Provider 分支自记测试数字、历史 `review-stage1.md`、静态代码定位均不替代本规格的运行证据。
- 本轮还完成明确授权的 E2E launcher 交付与隔离单测/类型检查；真实 App、模型、capture、原生构建及重启证据仍由后续任务分开记录。
