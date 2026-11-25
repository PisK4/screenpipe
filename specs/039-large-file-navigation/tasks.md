---
description: "039 大文件职责地图的有界研究任务与文档验收"
---

# Tasks: 大文件职责地图与可导航性规划

**Input**: [spec.md](spec.md)、[plan.md](plan.md)；研究产物为 [research.md](research.md)，验收证据为 [acceptance.md](acceptance.md)；无 data-model 或 contracts。
**Prerequisites**: 规格已澄清、研究计划已落档；执行前按 [SDD 流程](../../docs/sdd.md) 完成 `/speckit-analyze` 并处理阻塞项。
**代码基线**: `c8f42f664c8faf112195da96a0ffc2f297475315`，下文称为 `B`。它始终是被调查版本；后续文档提交使 HEAD 前进不构成换基线的理由。
**状态**: T001–T017 已完成，20个主文件深入及240项清单已汇总，通过静态研究验收；220项仍待调查，产品运行检查未执行，源码首批未选择。
**本轮授权（2026-11-25）**：用户明确要求“最后产出一个研究产物再 commit”，因此本轮完成最终研究产物后统一提交一次，覆盖常规逐 Task 提交节奏；不 push、不合并、不发布。用户另授权先 rebase 到最新本地 Master-2，执行 HEAD 已更新，源码研究基线 B 不变。

## Format & Evidence

- 任务采用 `- [ ] T001 [US1] 动作、准确产物路径、FR/SC 对应与完成证据`。Setup、Foundational 和收尾任务不带用户故事标签；本规格只有 US1。
- 本轮不标 `[P]`：任务共享分类状态和证据文档，存在先后依赖；不能把修改同一文件的任务并行执行。独立源码阅读可以分工，但由单一写入者整合，不能绕过前置检查或同时改写共享材料。
- 只读 `B` 的 Git tree/blob 与历史，不把工作树内容、临时报告或用户数据当作基线。产品源码、测试、运行配置、数据格式、权限、隐私和功能去留均不变。不生成 HTML，不设计具体新函数/interface，不运行 Cargo/Bun/原生构建、真实采集或模型请求。
- 研究执行时才创建 `evidence/`、`research.md`、`acceptance.md`。`evidence/method.md` 保存完整可重放命令及分类依据；`evidence/inventory.md` 保存统计与分类账；`evidence/review-notes.md` 保存深入名单和逐项证据。最终地图必须在 `research.md`，不能让中间记录代替交付。
- 任务只有在完成证据可定位时才能勾选；failed、blocked、not-run 保持未勾选，并在 `acceptance.md` 和本文件的 Blocked & Remaining Work 中记录影响与下一步。明确不适用的空批次可以在记录原因后完成，不能假造已深读条目。
- 按 `AGENTS.md` 的常规要求逐 Task 记录证据；提交节奏采用上方用户本轮明确授权：最终研究产物完成后统一 commit 一次。不推送、不合并。

## Phase 1: 范围与前置条件

**Goal**: 确认研究对象、隔离环境和证据边界，不重新初始化任何产品工程。

- [X] T001 核对 `git branch --show-current`、`git status --short`、`git rev-parse 'c8f42f664c8faf112195da96a0ffc2f297475315^{tree}'` 及 Git/Python/ripgrep 版本，在 `specs/039-large-file-navigation/acceptance.md` 记录实际执行时间、worktree、研究基线 B、执行时 HEAD、已有未提交差异和命令退出状态；确认未混入产品变更或用户数据访问。HEAD 不要求在后续文档提交后仍等于 B；若 B 对象不可读或出现不明产品差异，记录 blocked 并停止受影响扫描。（FR-001、FR-011、FR-012；SC-006；完成证据：环境与范围条目）

## Phase 2: Foundational — 冻结研究方法并建立分类账

**Goal**: 在生成统计和优先级前固定可复验口径；本阶段阻塞 US1 的实际调查。
**Dependencies**: T001。

- [X] T002 在 `specs/039-large-file-navigation/evidence/method.md` 固化 plan P1/P2 的执行方法：基线 tree/blob 读取命令、扩展名 allowlist、无后缀 executable/shebang 审计、互斥类别优先顺序、生成正面证据规则、行数 `str.splitlines()` 语义、Rust 内嵌测试估算与错误处理。记录完整可重放的离线命令，不只写命令名称；如纯命令不足，先说明理由，再将最小研究工具限定在 `specs/039-large-file-navigation/scripts/` 并附小型 assert 自检，不加产品依赖或通用框架。用空文本、CRLF、无末尾换行、800/801 行、测试区后仍有生产代码等合成输入检查研究工具口径，结果记录到 `specs/039-large-file-navigation/acceptance.md`；方法变化必须留痕并重算受影响数据。（FR-001、FR-002、FR-010、FR-011；SC-001、SC-005）
- [X] T003 按 T002 从 B 完整枚举源码型路径并分类，在 `specs/039-large-file-navigation/evidence/inventory.md` 建立可重建的逐路径主分类账与类别合计，并在 `specs/039-large-file-navigation/evidence/method.md` 记录扩展名补充、无后缀脚本、生成物/手写 `.d.ts`、疑似测试/fixture/example 的分类依据和人工纠正。纳入第一方 `apps/screenpipe-app-tauri/src-tauri`；不得只按目录/文件名排除；未知类别保留在总账。断言路径唯一且互斥类别计数之和等于源码型路径全集，读取失败、非文本和无法判类项显式列出。（FR-001、FR-002、FR-011；SC-001；完成证据：分类账、合计及异常清单）

## Phase 3: User Story 1 — 看清大文件职责并决定从哪里开始 (Priority: P1)

**Goal**: 交付覆盖完整、深入有界、证据可追溯且不替用户选首批的职责地图。
**Dependencies**: T001–T003。
**Independent Test**: 在 B 上重建合格 `>800` 生产文件集合，核对地图清单恰好覆盖；逐条确认深入主文件不超过 25、职责/interface/caller/规则/测试与建议可追溯、超 800 行例外有理由、结构和行为分开且首批未定。对应 plan V1–V6，研究验收见 T015–T017。

### 清单、热度与深入选择

- [X] T004 [US1] 从 B 的 blob 按 T002 方法统计物理总行数，在 `specs/039-large-file-navigation/evidence/inventory.md` 生成严格 `>800` 的生产文件清单，并单列独立测试统计；为每个生产候选记录非测试/内嵌测试的估算区间、数量和精度或明确未知。Rust 枚举所有测试区并核对模块边界，属性与声明计入测试侧，不能从首个 `#[cfg(test)]` 截断文件尾部；无法精确分拆时保留总数与已知区段，不称为净逻辑行数。记录真实命令与读取异常，不能通过移动测试改变结果。（FR-001、FR-002；SC-001；完成证据：行数清单与测试计量说明）
- [X] T005 [US1] 一次批量执行 `git log --no-merges --no-renames --numstat -n 200 --format='@@%H' c8f42f664c8faf112195da96a0ffc2f297475315`，按 `@@<sha>` 严格分段统计每路径的不同提交触碰数，将实际窗口首尾提交、数量和各候选热度补入 `specs/039-large-file-navigation/evidence/inventory.md`，解析命令保存在 `specs/039-large-file-navigation/evidence/method.md`。二进制 `-` 算触碰，同提交重复路径去重；特殊路径按 Git 引用形式可靠解析；注明改名后新路径不继承旧路径历史，窗口不足 200 时如实记录，不逐文件运行 `git log`。清单同时具备路径、职责线索、总行数、测试精度、热度、分类依据、深入状态与未知项。（FR-001、FR-002、FR-009；SC-001、SC-004）
- [X] T006 [US1] 基于 T003–T005 的清单和必要的轻量入口浏览，按 plan P3 的职责群与 A/B/C/D 定性分层，在 `specs/039-large-file-navigation/evidence/review-notes.md` 选出最多 25 个主文件，分配稳定的 R01–R25 编号，记录准确基线路径、入选证据、层内取舍及停止原因；将未选项在 `specs/039-large-file-navigation/evidence/inventory.md` 标为待调查并注明延后依据。轻量浏览不冒充完整深入，不按总行数直接取 Top 25，不默认 AI agent/Pipe 或任何首批。若无合格候选，记录空结果并说明后续批次不适用；若名单因新证据改变，保留变更理由并重验名额及已完成批次。（FR-003、FR-009、FR-012；SC-002、SC-004）

### 深入取证合同

T007–T011 只处理 T006 已选的相应 R 编号，不在本任务清单中预定源码路径。每个主文件占一个深入名额，关联调用方和测试不另算。每批最多 5 个，全部串行写入 `specs/039-large-file-navigation/evidence/review-notes.md`：

- 用 `git show B:实际路径` 读取基线实现；用 `git grep -n -F -e '实际符号' B --` 搜索定义、callers、imports/re-exports、注册/配置入口和测试。其中 `B` 在实际命令中替换为本文件声明的完整 SHA，符号与路径由 R 编号清单提供；保留实际执行命令。
- 每项记录主要职责、现有 interface 的调用条件、不变量、调用顺序、配置/状态前置条件、错误与 fallback 语义、适用的资源约束、caller 清单、依赖方向、重复规则或知识外泄证据及测试位置。
- 事实附基线 `仓库路径:行号` 或符号；区分“源码线索”“合成复现”“运行复现”，测试标注已定位未运行、未找到、运行结果或受阻。未经授权不运行产品测试，不借历史测试通过断言本轮运行通过。证据不足明确写缺口。
- 未分配的 R 编号不补造对象；部分空批次注明“已覆盖全部实际主文件，本批不适用”。完成证据是批内每个实际主文件的完整取证记录或显式缺失说明，不是文件已读的口头声明。

- [X] T007 [US1] 按上述深入取证合同完成 R01–R05 中实际主文件的现状调查，写入 `specs/039-large-file-navigation/evidence/review-notes.md`；核对逐项字段与来源，标明未知及测试未运行状态。（FR-004、FR-008、FR-010；SC-002、SC-003）
- [X] T008 [US1] 按上述深入取证合同完成 R06–R10 中实际主文件的现状调查，写入 `specs/039-large-file-navigation/evidence/review-notes.md`；核对逐项字段与来源，未分配编号按合同记录不适用。（FR-004、FR-008、FR-010；SC-002、SC-003）
- [X] T009 [US1] 按上述深入取证合同完成 R11–R15 中实际主文件的现状调查，写入 `specs/039-large-file-navigation/evidence/review-notes.md`；核对逐项字段与来源，未分配编号按合同记录不适用。（FR-004、FR-008、FR-010；SC-002、SC-003）
- [X] T010 [US1] 按上述深入取证合同完成 R16–R20 中实际主文件的现状调查，写入 `specs/039-large-file-navigation/evidence/review-notes.md`；核对逐项字段与来源，未分配编号按合同记录不适用。（FR-004、FR-008、FR-010；SC-002、SC-003）
- [X] T011 [US1] 按上述深入取证合同完成 R21–R25 中实际主文件的现状调查，写入 `specs/039-large-file-navigation/evidence/review-notes.md`；核对逐项字段与来源，未分配编号按合同记录不适用，并确认累计主文件数等于 T006 名单且不超过 25。（FR-003、FR-004、FR-008、FR-010；SC-002、SC-003）

### 布局建议与完整地图

- [X] T012 [US1] 为全部实际深入主文件在 `specs/039-large-file-navigation/evidence/review-notes.md` 补齐“保持原样/按职责拆分/收归重复规则/合并分散职责”的结论、建议 seam、现存与建议路径、各文件职责及依赖方向；涉及抽取时说明 deletion test、阅读定位收益、locality、caller 负担与验证影响，不设计具体新函数/interface。布局以约 400–800 行、尽量接近 600 行为软目标，每个预计超 800 行的被评估生产文件写明职责、保留理由和代价，行数注明预估；不靠移测试达标。同时独立登记行为问题的证据层级、当前/期望合同是否确认及后续独立验收需求，不把语义归并算纯移动，不修复问题。（FR-005、FR-006、FR-007、FR-008；SC-003、SC-004；完成证据：建议布局、例外与行为问题分表）
- [X] T013 [US1] 在 `specs/039-large-file-navigation/evidence/review-notes.md` 汇总深入候选的可比较优先级与依赖，逐项解释阅读/定位改善、规则 locality、近期热度、验证成本和回归风险，并保留未知项、保持原样/延后理由及证据强度；行数仅辅助，不伪造精确收益。注明排序只供评审，用户看地图后才选择源码首批。（FR-009、FR-012；SC-004；完成证据：带五项理由和不确定性的排序表）
- [X] T014 [US1] 将已执行的 T002–T013 结果汇总为 `specs/039-large-file-navigation/research.md` 的固定基线研究快照：方法与完整可复验命令或规格内工具入口、分类合计、完整 `>800` 轻量清单、最多 25 个主文件的完整深入条目、未深入状态、建议布局及超限例外、独立行为问题、优先级/依赖、未知项和证据限制；不得只链接中间笔记替代必需内容。标为“待验收”，不声称全仓已深读、源码已整理或用户已选首批；不依赖临时 HTML/本机独有材料。（FR-002、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-012；SC-001、SC-002、SC-003、SC-004、SC-005）

## Phase 4: 收尾、复验与交付

**Goal**: 核验整份地图，记录真实结果而不借任务勾选自批完成。
**Dependencies**: T014；任何缺口按影响回到对应任务修正，不修改需求去接受不完整产物。

- [X] T015 按 `specs/039-large-file-navigation/evidence/method.md` 从 B 独立重建两份排序稳定的统计输出，比较 SHA-256 并核对 `specs/039-large-file-navigation/research.md` 的完整候选集合、路径唯一性、分类账合计、独立测试统计和 200 提交路径热度；额外抽查分类证据、边界行数与若干基线 blob，不能以两次相同算法的结果相等代替覆盖正确性。重放命令、输出摘要、异常与退出状态写入 `specs/039-large-file-navigation/acceptance.md`；若同一进程重复利用缓存，不能称为独立重建。（FR-001、FR-002、FR-003、FR-009、FR-010；SC-001、SC-002、SC-004、SC-005；plan V1/V2）
- [X] T016 逐项审阅 `specs/039-large-file-navigation/research.md` 的深入名单/名额、职责/interface/caller/测试来源、建议布局、抽取理由、超 800 行例外、结构/行为分流、五项排序理由与未知项，检查基线行号/符号、Markdown 表格列数、相对链接和模板残留；对照全部 FR/SC 和用户场景给出通过、失败或阻塞，不因有缺失说明就默认满足实质需求。将实际检查、发现及修正后的复验结果写入 `specs/039-large-file-navigation/acceptance.md`。（FR-003、FR-004、FR-005、FR-006、FR-007、FR-008、FR-009、FR-010、FR-012；SC-002、SC-003、SC-004、SC-005；plan V3/V4/V5）
- [X] T017 核对 `specs/039-large-file-navigation/spec.md`、`specs/039-large-file-navigation/plan.md`、`specs/039-large-file-navigation/tasks.md` 与实际研究产物一致，更新已经过期的阶段状态但不改写既定需求；结合 `git diff --name-status B --`、`git status --short` 和未跟踪文件清单确认本轮差异只在本规格目录、没有产品/测试/运行配置/用户数据或 HTML 变更。将命令、结果、限制和剩余工作写入 `specs/039-large-file-navigation/acceptance.md`，仅在必需核验通过时解除地图“待验收”状态，否则保留 failed/blocked/not-run；交付时首批仍未选择，不触发后续改码、推送、合并或发布。（FR-011、FR-012；SC-005、SC-006；plan V6）

## Dependencies & Execution Order

- Phase 1：T001；Phase 2：T002 → T003；US1：T004 → T005 → T006 → T007 → T008 → T009 → T010 → T011 → T012 → T013 → T014；收尾：T015 → T016 → T017。各阶段以前一阶段完成为前提。
- T001–T017 已执行并记录证据，最终地图通过静态研究验收。T001 的环境核对和 T002 的工具自检不等于产品测试；产品运行验证始终未执行。
- 若 T006 选出的主文件少于 25 个，相应取证批次仍逐批记录实际覆盖/不适用；若候选为空，则按 spec SC-002 交付空结果、明确原因并执行适用的覆盖与范围核验，不伪造条目。
- 若名单或口径改变，先记录理由，重算受影响统计并回扫已完成条目；不得只更新最终摘要而保留矛盾证据。

### US1 Parallel Execution Example

没有可直接并行提交的 `[P]` 任务：T007–T011 都会写同一个 `evidence/review-notes.md`，统计任务也会修改共享分类账。完成 T006 后可以把互不重叠的主文件分配给只读调查者，同时取证、交给单一写入者串行整合；这一做法不改变本任务依赖、不授权自动启动多 Agent workflow，也不能同时编辑共享文档。

## Delivery Strategy / MVP

- 最小完整交付是 **US1 的全仓轻量清单 + 有界深入地图 + T015–T017 的文档验收**，不是先改一个熟悉的产品领域。
- T005 结束可作清单检查点，T011 结束可作现状证据检查点；它们是可审阅的部分进展，均不能宣称 US1 或地图完成。
- 深入上限是 25，不是必须填满的配额；少于 25 的合理停止不取消其余候选的待调查状态。
- 每项任务是正式执行中的独立检查点；本轮按用户明确授权在最终研究产物验收后统一本地 commit 一次，不 push、不合并。此例外不扩展到后续源码切片的逐 Task 提交规则。

## Requirement Coverage

| 需求/验收项 | 研究任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T001、T002、T003、T004、T005 | T015 → `acceptance.md` 基线/覆盖/热度 |
| FR-002 | T002、T003、T004、T005、T014 | T015 → `acceptance.md` 清单及分类账 |
| FR-003 | T006、T011 | T015、T016 → `acceptance.md` 名单与上限 |
| FR-004 | T007–T011、T014 | T016 → `acceptance.md` 职责/interface 来源 |
| FR-005 | T012、T014 | T016 → `acceptance.md` 建议布局 |
| FR-006 | T012、T014 | T016 → `acceptance.md` depth/locality 与 deletion test |
| FR-007 | T012、T014 | T016 → `acceptance.md` 软目标与例外 |
| FR-008 | T007–T012、T014 | T016 → `acceptance.md` 行为/结构分流 |
| FR-009 | T005、T006、T013、T014 | T015、T016 → `acceptance.md` 热度与排序 |
| FR-010 | T002、T007–T011、T014 | T015、T016 → `acceptance.md` 可追溯与复验 |
| FR-011 | T001、T002、T003；全任务范围约束 | T017 → `acceptance.md` 无产品变更 |
| FR-012 | T001、T006、T013、T014 | T016、T017 → `acceptance.md` 状态与首批未定 |
| SC-001 | T002–T005、T014 | T015 → 覆盖、唯一性、分类/测试计量 |
| SC-002 | T006–T011、T014 | T015、T016 → 上限、字段与待调查状态 |
| SC-003 | T007–T012、T014 | T016 → 职责定位、建议及例外 |
| SC-004 | T005、T006、T012、T013、T014 | T015、T016 → 排序与独立行为项 |
| SC-005 | T002、T014 | T015、T016、T017 → 可复验快照和真实交付状态 |
| SC-006 | T001；全任务范围约束 | T017 → 产品与用户数据零变化 |
| US1 / 场景 1–5 | T004–T014 | T015–T017 → 完整地图的独立验收 |

## Blocked & Remaining Work

本轮无未完成必需研究任务或外部阻塞；T001–T017 已完成。研究工具曾有探针路径和检查器条件错误，已修正并复跑通过，历史失败及其影响见 `acceptance.md`；不把未运行的产品检查计入通过。保留的后续边界是220项未深入、11组行为线索未确认合同/未运行，以及20条的真实平台/媒体/隐私/并发验证未执行；这些不是已批准的源码工单。源码首批仍未选择，由用户评审地图后另立有界SDD，本轮不自动推进。
