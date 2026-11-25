# 039 研究执行与验收记录

## 状态与授权

- 执行日期：2026-11-25；开始时间 `2026-11-25T06:43:19Z`（本地 UTC+08:00）。
- 本轮仅执行固定基线的只读源码研究；不运行产品测试、Cargo/Bun/原生构建、录制、数据库查询或模型请求，不生成 HTML。
- 用户本轮明确授权：“最后产出一个研究产物再 commit”。因此覆盖常规逐 Task 提交规则：逐项记录完成证据，最终研究产物验收后统一本地提交一次；不 push、merge 或发布。
- 用户另授权先 rebase 到最新本地 `Master-2`；已执行成功。**执行分支更新不改变研究基线 B**。
- T001–T017 已完成；地图通过固定基线的静态研究验收，12项FR、6项SC与5个用户场景均有对应检查。产品运行检查始终为not-run；源码首批未选择，不自动进入新SDD。按授权在最终复验后统一本地提交一次，不push、不merge。

## 前置检查与 analyze

实际执行（均退出 0）：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/039-large-file-navigation SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks
SPECIFY_FEATURE_DIRECTORY=specs/039-large-file-navigation SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
```

- 返回本 worktree 的绝对 FEATURE_DIR；AVAILABLE_DOCS 为 `["tasks.md"]`。research/data-model/contracts/quickstart 尚不存在，与研究计划一致。
- `checklists/requirements.md` 为 16/16，未勾选 0；保持只读，未更改 marker。
- `.specify/extensions.yml` 不存在；implement/analyze 前无扩展钩子。
- 已执行 `/speckit-analyze`：12 FR + 6 SC 均有任务覆盖，17 个任务无孤项；发现 1 项 HIGH 提交授权冲突，0 CRITICAL。用户上述明确授权已解决冲突。未发现其他执行阻塞项。

## T001 — 环境与范围（passed）

实际命令：

```bash
date -u '+%Y-%m-%dT%H:%M:%SZ'
date '+%Y-%m-%d %H:%M:%S %z'
pwd
git branch --show-current
git status --short
git rev-parse HEAD
git rev-parse 'c8f42f664c8faf112195da96a0ffc2f297475315^{tree}'
git --version
python3 --version
rg --version
git rev-parse --git-dir
git diff --name-status c8f42f664c8faf112195da96a0ffc2f297475315 --
git rebase Master-2
git branch --show-current
git rev-parse HEAD
git status --short
git diff --name-status c8f42f664c8faf112195da96a0ffc2f297475315 --
```

所有命令成功（退出 0）。

| 项目 | 实际结果 |
|---|---|
| worktree | `screenpipe/.claude/worktrees/feature+large-file-navigation`，独立现有 worktree |
| 分支 | `feature/large-file-navigation` |
| 固定研究基线 B | `c8f42f664c8faf112195da96a0ffc2f297475315` |
| B 的 tree | `1d9ffd4c6547f5a37dfaf8ddcf87e7f73da599f7`，可读 |
| rebase 前 HEAD | 等于 B |
| rebase 后执行 HEAD | `e7203685b6f933116be7a5f9f825b653c775f163`，等于当时本地 Master-2 |
| Git / Python / ripgrep | `2.55.0` / `3.14.7` / `15.2.0` |
| 开始未提交差异 | 只有 `?? specs/039-large-file-navigation/`；无产品未提交差异 |
| 用户数据 | 未访问；所有调查输入限制为 B 的 tree/blob/历史及本规格产物 |

rebase 引入的已知主线漂移是 7 个文件：`apps/screenpipe-app-tauri/src-tauri/src/pi.rs`、`crates/screenpipe-engine/src/external_memory_sync.rs`、`docs/features/README.md`、`docs/features/agent.md`、`specs/027-official-ai-channel-removal/{acceptance,tasks}.md`、`specs/036-memory-sync-default-tightening/acceptance.md`。这些是已提交主线变化，不是本轮研究改动；所有源码事实仍读取 B。T017 将分别核对 B→执行基点与执行基点→交付的差异，不能把前者冒认本轮改动或忽略漂移。

### 工程设置核验

已只读检查根 `.gitignore`、`.dockerignore`、前端 `.eslintrc.json` 及 ignore/config 文件分布。Git 已忽略 node_modules、target、Python bytecode、venv、IDE 文件、环境文件等；Docker 为全拒绝再 allowlist；本轮不构建、不 lint、不发布 npm、不用 Terraform/Helm，不新增这些工具的 ignore 文件，也不修改运行配置。根 `*.py` 规则会忽略一次性研究脚本：若创建，只在最终提交时显式 `git add -f specs/039-large-file-navigation/scripts/*.py`，不改全仓 ignore。所有 Python 以 `python3 -I` 运行。

## T002 — 方法与工具自检（passed）

- 方法与完整离线命令已固化到 `evidence/method.md`；扫描、渲染、取证重放、汇总和静态复验脚本均只在本规格内，使用 Python 标准库，不进入产品。
- 实际执行：`python3 -I specs/039-large-file-navigation/scripts/scan.py self-test`，退出 0，最终输出 `passed: 10 assertions（含5个行数样本）`。覆盖空/CRLF/无末尾换行/800/801、两个测试区及测试后生产代码、raw string/嵌套注释、截断、组合 test cfg、共享 cfg 不误算、分类和 Git 路径日志边界。
- 第一版输出误写 assertion 数量 15（实际为 8），已修正；扩展组合 cfg 后实际为 10。此前合成检查未失败，不把修正输出当新增通过的行为测试。

## T003 — 全集与互斥分类（passed）

实际执行：

```bash
python3 -I specs/039-large-file-navigation/scripts/scan.py inventory --output specs/039-large-file-navigation/evidence/inventory.json
python3 -I specs/039-large-file-navigation/scripts/render_inventory.py
```

均退出 0。`git ls-tree -r -z B` 共 6988 路径，3507 源码型 + 3481 非源码；3507 = production 1975 + test 1301 + fixture-example 95 + generated 14 + vendor 66 + docs-agent 56。locale/unknown 0。T006 后的内容交叉审计将独立 livetext-stress 包6项另归 test，已回扫T003/T004：候选集合和深入名单不变；原计1981/1295不再作为最终合计，依据与差额见method。路径唯一与合计由 assert 检查；没有读取失败、非法 UTF-8 或源码二进制项。`src-tauri` 已纳入。后缀全集、39 个无后缀项、全部逐路径分类及 blob id 在 `inventory.json` / `inventory.md`；人工纠正与证据见 method。全量工具统计为初筛，随后人工复核可重分类并重算，不能将第一次 245 候选当正式结果。

## T004 — >800 清单与内嵌测试（passed）

- 使用同一基线 inventory 命令与 render 命令，退出 0。最终严格 >800 生产候选 **240**，其中 Rust 175；独立测试 1301 文件、305983 物理行，严格 >800 的独立测试 55。轻量清单有完整测试区间及精度。
- Rust 枚举所有严格 cfg(test) 与必要 test 的 all 组合 item，175 候选识别测试行合计近似 99179；不是净生产逻辑统计。没有未闭合待核 item。额外逐个浏览含 test 的 cfg，记录共享/非测试条件行号，不把 any(test,platform) 的生产代码扣掉。
- 首版 245→240 来自用途人工复核，非改行数阈值；组合 cfg 改进不影响候选集合/总行数。精度限制、前置 attributes/doc 与宏展开遗漏已披露。
- v2 `inventory.json` SHA-256 曾为 `3bfe3826d993c8dfb64ea541c5c8f01b7ef7195035067045cb53366b32fadf3b`；Live Text 分类纠正后的最终值为 `8bb3a678f4fc1e1184393b9f62c61105ea443dd8126ac3b6919e87bd8ca77fa2`。此为T004阶段记录，当时尚待独立复验；T015的实际最终通过见下文。

## T005 — 一次批量路径热度（passed）

实际执行：

```bash
git log --no-merges --no-renames --numstat -n 200 --format='@@%H' c8f42f664c8faf112195da96a0ffc2f297475315 > specs/039-large-file-navigation/evidence/history.numstat
python3 -I specs/039-large-file-navigation/scripts/scan.py history --input specs/039-large-file-navigation/evidence/history.numstat --output specs/039-large-file-navigation/evidence/history.json
python3 -I specs/039-large-file-navigation/scripts/render_inventory.py
```

均退出 0。窗口恰为 200 个非 merge 提交：最新 `c8f42f664c8faf112195da96a0ffc2f297475315`，最旧 `de4051bd7df9a37b870b91547b162d76b7ffe1a6`。严格按提交分隔，二进制触碰保留，同提交路径去重；特殊路径已合成自检。解析 JSON SHA-256 `06ce9299d0671ac2bc835189c2366bbfcd7f83424cbd6df915a777bacb101234`；原文持久保存，可复算。没有逐文件运行 git log。热度只为路径维护信号，不等于缺陷/收益；改名路径不继承旧名历史。

## T006 — 有界深入选择（passed）

- 批量行数/热度后实际以 `git show B:路径` 浏览了 29 个跨职责群入口，按声明位置记录具体职责交叉线索；没有把声明浏览当完整深读。
- `evidence/selection.json` 固定 R01–R20 的准确路径、A/B/C 分层、职责群与逐项入选依据；`evidence/review-notes.md` 记录层内取舍、未选代表与停止于20的理由。D 无待核项，不伪造。
- 实际执行 `python3 -I specs/039-large-file-navigation/scripts/render_inventory.py`，退出0；再用 Python assert 检查20个编号/路径唯一、全部属于240候选、未深入数220、R21–R25未分配，输出 `T006 passed: 20 selected; 220 pending; R21–R25 unassigned`，退出0。
- 全部未深入项都保留待调查与混杂/布局未知，不当成待重构问题。排序与名单是研究取样，不是用户选择源码首批。

## T007–T011 — 有界职责取证（passed，有明确静态边界）

| 任务 | 实际覆盖 | 结果与边界 |
|---|---|---|
| T007 | R01–R05 | 初次只读委派因API429终止，不计研究通过；由主执行者读取B实现/符号/callers后完成，见review-notes |
| T008 | R06–R10 | 已整合只读调查；R09起初两长段仅声明浏览，主执行者补读面板状态/错误/副作用，静态SVG/装饰JSX未逐字符审计；不宣称provider实机验证 |
| T009 | R11–R15 | 已整合并抽查关键B行号、权限/cache顺序、真实caller与命令名；修正调查者过度乐观的notifications布局，明确>800例外 |
| T010 | R16–R20 | 已整合并抽查revision/parse fallback、required错误、nonce/逐行重加密、SDK过滤；保留3个深module反例 |
| T011 | R21–R25 | 未分配，不适用；累计20个唯一主文件≤25，未补造5条；220项仍待调查 |

所有主文件具有职责、完整interface条件、caller/依赖、重复规则证据或未知、测试位置及证据限制。不是逐分支正确性证明，更不是全仓深读。各调查者的命令包含只读git show/git grep，汇总的实际完整重放入口：

```bash
python3 -I specs/039-large-file-navigation/scripts/collect_evidence.py
```

退出0，输出`passed: 20 B blobs; 1222 symbol hits; commands and exit states saved`；20次git show读取固定B，20组实际git grep命令与全部命中/状态已持久化到`evidence/source-evidence.json`。所有产品测试均**已定位未运行**，无Cargo/Bun/原生/媒体构建，无真实窗口/采集/凭据访问；API429是研究执行环境异常，未通过对失败请求重试绕过限制。

## T012 — 布局、例外与行为分流（passed）

`evidence/review-notes.md`逐项记录现存/拟议路径、各职责/方向、预估行数、deletion test、locality、caller学习负担及验证影响。R17/R18/R19明确保持；其他条目允许首轮内部文件化但保持interface。所有预计>800文件说明职责、保留理由、代价；测试跟随subject不为行数搬迁。数字都是粗估，非已实施承诺。

独立B01–B11行为线索表记录源码证据、当前/期望合同确认度和后续隔离验收；全部未运行复现，规则统一不标纯移动，没有顺手修复。

## T013 — 排序与依赖（passed）

review-notes末尾的20行比较表逐项解释阅读、locality、热度、验证、风险及依赖/未知；S1/S2/S3/K是定性建议，不伪造收益数字。R16/连接UI/前端设置等为可优先评审候选，采集/存储/隐私热路径延后，保持反例不被挤入重构工单；**首批仍未选定**。

## T014 — 正式地图汇总（passed；阶段时标待验收）

实际执行 `python3 -I specs/039-large-file-navigation/scripts/assemble_research.py`，退出0。research.md完整包含分类合计、240项轻量清单、55项大测试单列、20项深入现状/interface/caller/测试、建议布局/例外、行为项和排序，以及完整复验方法；不是只链接中间笔记。T014阶段标为待验收；最终通过T015–T017后才用显式`--accepted`更新状态，见下文。

## T015 — 独立重建与覆盖交叉检查（passed）

实际执行以下命令（顺序执行的两个 inventory 各启动新 Python 进程，重新读取全部 Git blob）：

```bash
python3 -I specs/039-large-file-navigation/scripts/scan.py self-test
python3 -I specs/039-large-file-navigation/scripts/scan.py inventory --output specs/039-large-file-navigation/evidence/rebuild-a.json
python3 -I specs/039-large-file-navigation/scripts/scan.py inventory --output specs/039-large-file-navigation/evidence/rebuild-b.json
shasum -a 256 specs/039-large-file-navigation/evidence/inventory.json specs/039-large-file-navigation/evidence/rebuild-a.json specs/039-large-file-navigation/evidence/rebuild-b.json
cmp specs/039-large-file-navigation/evidence/inventory.json specs/039-large-file-navigation/evidence/rebuild-a.json
cmp specs/039-large-file-navigation/evidence/rebuild-a.json specs/039-large-file-navigation/evidence/rebuild-b.json
python3 -I specs/039-large-file-navigation/scripts/validate.py
```

- 全部最终退出 0。三份分类账逐字节一致，SHA-256 均为 `8bb3a678f4fc1e1184393b9f62c61105ea443dd8126ac3b6919e87bd8ca77fa2`。rebuild 副本仅用于比较，交付保留原账与命令/哈希，不重复存两份相同内容；今后的重放使用 method.md 中新建空临时目录的版本。
- 不以“同算法重复”代替覆盖核验：`scripts/validate.py` 不导入 scan.py；独立 `git ls-tree --name-only -z` 枚举 6988 路径并复核 3507 源码型路径集合，独立按 `B:path` 批量取 blob/核对 blob id，逐个复算行数。统计合计、240 候选集合、每项行数与热度、220 待调查、20 深入编号与路径、独立测试 1301/305983 行/55 大测试均一致。
- 对全部3481个非源码路径另取blob检查shebang漏项与executable mode：没有漏掉shebang脚本；3个被排除的可执行项为一份.gitignore及两份Mach-O ui_monitor，已核对文件用途与二进制magic，不因执行位盲目纳入。手工分类证据与16个自动探针包括 tauri-specta/NAPI 头、browser-extension 的 build 合同（只生成 JS，不排除 HTML）、手写 `.d.ts`、livetext-stress 独立包、eval、test-only failpoint、开发 mock、vendor 与无后缀脚本。实际 795/805 行 blob 分处边界两侧；合成 800 不入选、801 入选及 CRLF/无末尾换行由 self-test 验证，不只依赖排序输出。
- 历史另用 `git log --no-merges --no-renames --numstat -z -n 200 --format='@@%H' c8f42f664c8faf112195da96a0ffc2f297475315` 独立按 NUL 分隔解析，绕过原工具的 C quote/行式解析。完整200提交、1162路径的触碰计数均与 history.json 相等。原始非NUL日志也重新获取并逐字节核对 history.numstat；history 模式在新临时目录重算的 JSON 哈希仍为 `06ce9299d0671ac2bc835189c2366bbfcd7f83424cbd6df915a777bacb101234`。
- 研究复验工具首次退出1是探针把真实 `eval_diarization.rs` 错写成不存在的 `eval.rs`；第二次退出1是检查器误拒绝 R08“预计无>800”这一合法布局表述。已修正检查器，不改变候选数或实质需求。最终输出 passed，机器摘要见 `evidence/validation.json`；不把这两次工具失败称为产品缺陷或产品测试失败。

## T016 — 内容与证据审阅（passed）

主执行者逐条审阅20项职责、完整interface条件、caller/依赖、重复知识、测试限制、拟议布局、deletion test、软目标/例外及排序理由；R17/R18/R19保持原样，不把规模当缺陷。17项整理建议均说明保持现有interface、定位/locality/caller负担与验证影响；所有预计>800的被评估文件均说明职责、保留理由与代价，范围外220项不承诺布局。11组行为线索与结构建议独立，全部仅源码证据，合同未定处未擅自裁决。

另做一次只读独立内容审阅：全部20条阅读文本一致性，R11/R16/R19/R20逐符号抽查；**不是20条均经独立逐符号审计**。实际发现和处理如下：

| 发现 | 对B的核对与修正 | 复验结果 |
|---|---|---|
| R11缓存读写引用不准，条件被笼统描述 | 读侧1195–1209；写侧1681–1693另需starred metadata可用；分别陈述 | passed，未改缓存合同 |
| R11把DB分类写成独立争锁/硬错分支 | helper965–973只分PoolTimedOut与SQLite interrupt；handler1403–1421另处理InvalidArgument/一般500 | passed，移除过宽结论 |
| R11共享权限extractor的主要消费点未充分展开 | 列出定义及8个外部消费文件的实际生产使用点，不把测试构造等同caller；B03计数区间精确为1490–1496 | passed，caller归属更明确 |
| R16把小helper算入AppShell区间，布局归属不明 | AppShell260–448；450–473为三个状态展示helper，留组合根列表侧，不夹带删除未使用helper | passed，布局覆盖补齐 |
| R16包内cloud editor与Web宿主相邻表述易混淆 | 明确packages/workflows-ui/src/cloud-workflow-editor.tsx与apps中的Web宿主不同；前者文件真实存在，不采纳“源码缺失”的目录推断 | passed，旧导出兼容同时覆盖包内caller |
| R20 trigger字符串引用只覆盖部分match分支 | 引用engine event_driven_capture.rs525–537完整as_str区间 | passed，不借机统一SDK与engine语义 |

主执行者用`git show B:路径`的上述区间和`git grep -n -F OptionalPipePerms B -- crates/screenpipe-engine/src`核实后修正；R19抽查未发现需改结论。源码引用自动检查只能证明存在且不越界，不能证明引用语义正确；本次发现正说明内容审阅不可由脚本替代。

修正后的实际复验（全部退出0）：

```bash
python3 -I specs/039-large-file-navigation/scripts/assemble_research.py
python3 -I specs/039-large-file-navigation/scripts/validate.py
python3 -I specs/039-large-file-navigation/scripts/scan.py self-test
```

结果：389个带行号的来源引用可定位且不越界；20组查询/59符号/1222命中与保存记录一致；全部Markdown表格列数、相对链接、围栏及地图模板残留检查通过。五个研究脚本另用标准库`compile(path.read_text(), str(path), 'exec')`检查，退出0，不生成bytecode。最终表格/链接计数随验收表新增而重算，以`evidence/validation.json`为准；不把结构检查或grep退出0称作产品测试通过。

### FR逐项静态核验

| 条目 | 核验与证据 | 结果 |
|---|---|---|
| FR-001 | method完整口径/命令、inventory的B/tree/blob、两进程重建哈希与独立枚举/NUL历史；读取失败/unknown均0 | passed |
| FR-002 | research完整240项集合逐一核对路径/行数/热度/测试精度，1301独立测试另计，220项待调查 | passed |
| FR-003 | selection的20路径/编号唯一且都属候选；逐条入选理由、职责群、停止20依据及未选代表明确，未绕上限 | passed |
| FR-004 | 20条现状/interface/caller/依赖/重复知识/测试来源实质审阅；条件、错误、顺序和资源限制已说明，含本次R11/R16纠正 | passed，静态边界 |
| FR-005 | 17项整理/3项保持均有理由；拟议与现存路径、规则归属和方向明确，未设计新函数/interface | passed |
| FR-006 | 17项整理均有deletion test及定位/locality/caller/验证评价；3项保持也解释复杂度回流，不造第二adapter | passed |
| FR-007 | 逐项审阅预估>800例外的职责/保留理由/代价；400–800仅软目标，测试不为达标迁走，不给220项作布局承诺 | passed |
| FR-008 | B01–B11独立列证据、当前/期望合同确认度与后续验证；规则归并与结构移动分开，无行为修复 | passed |
| FR-009 | 20行排序均含阅读、locality、热度、验证、风险/依赖与未知；S1/S2/S3/K不是精确评分或实施决定 | passed |
| FR-010 | research自身包含必需地图，source-evidence保存准确命令/哈希/命中，389处来源检查通过，无本机临时附件依赖 | passed |
| FR-011 | T017最终范围/操作检查；本轮仅规格文档与一次性研究脚本，无产品/测试/配置/用户数据/HTML改动 | passed |
| FR-012 | 明确区分规格质量、静态研究、产品not-run及未选择的源码首批；不自动创建后续源码切片 | passed，含T017范围核对 |

### SC与用户场景核验

| 条目 | 核验与证据 | 结果 |
|---|---|---|
| SC-001 | 独立枚举与每blob行数复算，240候选100%恰好一次；分类/测试账有纠正历史，未以两份相等替代覆盖检查 | passed |
| SC-002 | 深入20≤25，FR-004/005字段有实质内容及明确未知；220待调查、R21–R25不造条目 | passed |
| SC-003 | 从各条职责/来源可定位测试与拟议归属；17项整理均有FR-006评价、所有预计>800均有例外，3深module保持 | passed |
| SC-004 | 全部20候选排序可比较，11组行为线索证据强度/合同/独立验证明确，首批由用户另选 | passed |
| SC-005 | 正式地图与证据均在规格内，五脚本/固定Git对象足以重放，不依赖已删除的重复重建副本或私有数据 | passed，状态由T017核对 |
| SC-006 | T017最终差异与研究操作检查；没有产品运行变化或虚构运行通过 | passed |
| 场景1：复核全仓清单 | 对照B的完整240候选、互斥账、行数/热度/测试计量，未知与排除有解释 | passed |
| 场景2：从主文件定位职责与建议 | 实际逐项审阅20条，可沿来源找到职责/interface/caller/规则/测试及布局/方向/收益/风险 | passed，非运行证明 |
| 场景3：超限与deep module | R01等保留超限理由；R17/R18/R19保持，不建行数门禁或搬测试 | passed |
| 场景4：行为问题独立 | B01–B11不夹带修复，未定期望合同明确，未来验证单列 | passed |
| 场景5：交付不等于改码或代选 | T017确认范围；地图最高优先级只是建议，不自动开始R16或其他源码SDD | passed |

## T017 — 状态与范围核验（passed）

- spec/plan/tasks的当前状态已同步：T001–T017完成，仅静态研究验收；research最终状态只在必需检查通过后用显式`--accepted`生成。既定12项FR/6项SC未更改。任务勾选不是独立通过证据。
- B→执行基点的7项既有主线漂移与执行基点→交付严格分开；后者只有本规格21个文件（文档/JSON/原始日志/5个一次性标准库脚本），无产品、测试行为、运行配置、数据格式或用户数据变更。
- 前置脚本再次退出0，返回`AVAILABLE_DOCS=["research.md","tasks.md"]`。需求质量清单16/16、未勾选0，内容与进入最终收尾时index中的版本逐字节一致；SHA-256为`de5c92cbd2b2df107d6b83c098f0d6a7a2372502464cb340faff0ddf996466a0`，未改写历史质量审阅状态。
- 已重新检查`.specify/extensions.yml`不存在，因此无`after_implement`钩子需分派；未略过已注册的必需钩子。没有HTML、重复重建副本、bytecode、未跟踪文件或本规格忽略残留；文档/脚本没有本机绝对目录、私有临时附件或私钥标记依赖。
- 五个Python脚本精确纳入index，不修改全仓ignore。最终比较staged路径与磁盘21文件集合、逐个内容和mode；`git diff --cached --check`与`git diff --check`均作为交付检查，不以相对B的7项主线差异冒认本轮产品改动。
- 状态同步期间两次Edit目标误漏规格目录前缀而报不存在；均未写入，纠正为本规格绝对路径后成功，不涉及产品文件。该编辑工具错误不算产品失败或产品通过。

### 最终交付复验命令

从本worktree根执行；下列命令与只读assert核对覆盖最终状态，结果摘要记录在`evidence/validation.json`：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/039-large-file-navigation SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks
git diff --name-status c8f42f664c8faf112195da96a0ffc2f297475315 --
git diff --name-status e7203685b6f933116be7a5f9f825b653c775f163 --
git ls-files --others --exclude-standard
git ls-files --others --ignored --exclude-standard -- specs/039-large-file-navigation/
python3 -I specs/039-large-file-navigation/scripts/assemble_research.py --accepted
python3 -I specs/039-large-file-navigation/scripts/scan.py self-test
python3 -I specs/039-large-file-navigation/scripts/validate.py
git add -- specs/039-large-file-navigation
git add -f -- specs/039-large-file-navigation/scripts/scan.py specs/039-large-file-navigation/scripts/render_inventory.py specs/039-large-file-navigation/scripts/collect_evidence.py specs/039-large-file-navigation/scripts/assemble_research.py specs/039-large-file-navigation/scripts/validate.py
git diff --cached --check
git diff --check
python3 -I - <<'PY'
import pathlib, re, subprocess
S = pathlib.Path('specs/039-large-file-navigation')
E = 'e7203685b6f933116be7a5f9f825b653c775f163'
def git(*args):
    return subprocess.check_output(['git', *args])
files = {str(p) for p in S.rglob('*') if p.is_file()}
staged = set(git('diff', '--cached', '--name-only', E, '--').decode().splitlines())
assert len(files) == 21 and staged == files
assert not git('diff', '--name-only').strip()
assert not git('ls-files', '--others', '--exclude-standard').strip()
assert not git('ls-files', '--others', '--ignored', '--exclude-standard', '--', str(S)).strip()
for path in files:
    assert git('show', f':{path}') == pathlib.Path(path).read_bytes(), path
    assert pathlib.Path(path).suffix.lower() not in ('.html', '.htm'), path
scripts = sorted((S / 'scripts').glob('*.py'))
assert len(scripts) == 5
for path in scripts:
    compile(path.read_text(), str(path), 'exec')
assert len(re.findall(r'^- \[[Xx]\] T\d{3}\b', (S / 'tasks.md').read_text(), re.M)) == 17
assert not re.search(r'^- \[ \] T\d{3}\b', (S / 'tasks.md').read_text(), re.M)
assert '已完成静态研究验收' in (S / 'research.md').read_text()
assert not pathlib.Path('.specify/extensions.yml').exists()
print('passed: 21 staged files equal disk; 5 scripts compile; 17 tasks checked; no residue/HTML/extension')
PY
```

实际最终执行全部退出0：验收版地图835行；self-test为10 assertions；validate结果passed，389处来源引用、40个相对链接、4585行Markdown表格检查通过。独立枚举/行数3507、排除shebang审计3481、分类探针16、NUL历史200提交/1162路径、20组查询/59符号/1222命中均一致。staged与磁盘21文件逐字节一致、mode均100644，五脚本compile通过、17任务已勾选；无未跟踪/忽略残留、HTML或扩展钩子。所有这些均为研究/文档检查，不是产品运行测试。

### 结论与保留边界

本规格交付的是**固定B的研究快照**，不是源码重构或产品运行验收。240项全量轻量覆盖、20条有界深入、220待调查；独立内容审阅修正与统计/来源交叉复验均已完成。原始统计账的两进程重建哈希一致，实际查询与文档检查结果可重放；工具曾失败/纠正的历史未抹去。

所有产品Cargo/Bun/eval/原生/媒体/OS/模型检查为**not-run**，未启动真实采集、DB或外部连接，未读取真实录制/凭据。11组行为线索尚未确认期望合同/运行复现；20条不是逐分支正确性证明，另220项没有深入结论。后续必须以新的源码切片基线重新核对漂移和相关合同/测试。

按用户授权最终统一本地commit一次；不push、不merge、不发布。首批仍未选择，R16仅优先评审建议，不自动创建或执行后续源码SDD；提交后的SHA与clean状态由Git收尾回执确认，避免在提交前虚构结果。
