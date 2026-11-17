# Spec Kit SDD 接入实施计划

<!-- doc-covers: none -->

> **执行方式：** 在当前会话逐项执行；用户已授权引入 Spec Kit。项目级 Skill 随仓库管理，Skill Manager 只管理全局 Skill。此计划不授权应用功能重构、提交或推送。

**Goal:** 使用官方 Spec Kit v1.4.1 的项目级 Skill 管理后续有界重构，连通需求、设计、任务和验收证据。

**Architecture:** 使用官方 CLI 生成 `.specify/` 和九个 `.claude/skills/speckit-*`，通过项目覆盖模板补充版本基线、范围、兼容与验收要求；`AGENTS.md` 保留工程规则的唯一入口。

**Tech Stack:** Specify CLI 1.4.1、Bash、Markdown、现有 Bun 文档检查。

**Spec:** 本会话的引入要求与 Skill 管理作用域；当前 `AGENTS.md`；已核对的 `docs/fork-audit/README.md` §16 和 `DECISION-MATRIX.md`（Git 对象 `ff559ab876887780724f7c2a149d3773b54d7952`）。

## Global Constraints

- 当前代码基线为 `3adbad2b958e74407e0b5bd8ec4604877180246d`；只变更 SDD 文件及 `AGENTS.md` 的文档指针。
- 官方 Skill 与脚本保持生成内容，项目约束使用 `.specify/templates/overrides/`，不直接修改上游受管模板。
- 不配置 MCP、Agent runtime hooks、社区扩展或全局 Skill；不触及 Skill Manager。
- 不覆盖应用代码、用户数据或已有计划与验收记录；不 commit、push 或发布。

## Task 1：官方脚手架与工程原则

**Files:** 新增 `.specify/`、`.claude/skills/speckit-*/SKILL.md`。

**Interfaces:** 官方模板解析与 `specify integration status --json`；原则引用 `AGENTS.md`。

- [x] 固定安装 `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.1`，CLI 实测为 1.4.1。
- [x] 在空临时目录预览 `specify init <临时目录>/project --integration claude --script sh --non-interactive --integration-options="--events false"`，确认只生成项目级 Skill 和 `.specify/`。
- [x] 在已核对无冲突的仓库根目录执行 `specify init --here --force --integration claude --script sh --non-interactive --integration-options="--events false"`。
- [x] 将 constitution 填为已成立的阶段范围、工程不变量、验收与维护规则，保留版本和日期，不填写未来架构结论。

## Task 2：项目模板与日常入口

**Files:** 新增 `.specify/templates/overrides/{spec,plan,tasks}-template.md`、`docs/sdd.md`、`specs/README.md`；修改 `AGENTS.md`。

**Interfaces:** `resolve-template.sh` 优先解析项目覆盖；`setup-plan.sh`、`setup-tasks.sh` 消费相同模板；功能目录独立于 Git 分支名。

- [x] spec 模板包含完整基线 SHA、当前与目标契约、范围/非目标、已定/待定决策、迁移和验收标准。
- [x] plan 模板列出准确文件、兼容/回退方法、相关 eval 命令与需求映射；tasks 模板要求任务引用需求、证据与 blocked 状态，不把勾选当验收。
- [x] 中文使用说明记录九个命令、feature context、双阶段边界、历史资料位置和文档新鲜度覆盖限制。
- [x] `AGENTS.md` 只增加指向 `docs/sdd.md` 的按需阅读条目；`CLAUDE.md` 不变。

## Task 3：验证并记录交付状态

**Files:** 新增 `scripts/spec-kit.test.ts`；验收结果附在本计划；临时 smoke fixture 不进入项目。

**Interfaces:** 官方 CLI 状态与脚本 JSON 输出，现有 `bun scripts/check-doc-freshness.ts --check`。

- [x] 执行 `specify check`、`specify integration status --json`，核对九个 Skill、版本和脚本模式。
- [x] 对六个 Bash 脚本执行 `bash -n`；在临时 feature 中验证 spec → plan → tasks 的模板与前置检查、保留已有 plan、不写入仓库 feature pointer。
- [x] 执行文档新鲜度检查、`git diff --check`；检查新增文件未被忽略、无 MCP/hooks、无应用代码改动、无本机绝对路径进入配置。
- [x] 记录精确命令、结果和没有验证的模型执行边界，向用户说明下一次如何开始管理真实迭代。

## 验收记录（2026-11-17）

本次被验收版本为 `3adbad2b958e74407e0b5bd8ec4604877180246d` 加当前未提交的 SDD 改动。
环境为 macOS、Specify CLI 1.4.1、Bun 1.4.4；脚本测试使用独立临时目录，不读取录制数据库或用户数据。
官方工具来源固定为 `github/spec-kit` 的 `v1.4.1`，对应 commit
`4b570b6e9758a12d8b10c0def8da6f1bf5f750f1`。

| 检查与实际命令 | 结果 | 证据与边界 |
|---|---|---|
| `specify check` | passed，退出 0 | 本机依赖与 Claude 集成可用；不表示业务功能通过验收。 |
| `specify integration status --json` | passed，退出 0，`status: ok` | Claude 与 speckit 两个 manifest 均可读；9 个官方 Skill 和 12 个核心受管文件无缺失、无修改、无非法路径。这里的文件数是 manifest 管理数，不表示 Git 已提交。 |
| `bun test scripts/spec-kit.test.ts` | passed，退出 0；3 pass、0 fail、32 次断言 | 六个 Bash 脚本语法与执行位通过；三份覆盖模板被官方解析器选中；临时 feature 的 spec → plan → tasks 前置链路通过；缺 plan/tasks 时按预期拒绝；已有 plan 保留；不写入真实项目 feature pointer。 |
| `bun scripts/check-doc-freshness.ts --check` | failed，退出 1 | 30 份文档：8 ok、3 drifting、5 stale、12 process、2 undeclared。新 `docs/sdd.md` 被识别为流程文档；失败来源见下方既有问题。 |
| `git diff --check` | passed，退出 0 | 受跟踪变更无空白格式问题；另用只读检查核对本次 36 个新增文件无行尾空格、无本机用户路径或临时预览路径。 |
| `git diff --quiet -- apps crates packages CLAUDE.md .gitignore` | passed，退出 0 | 应用代码及已有入口配置未变；唯一受跟踪修改是 `AGENTS.md` 的两行按需阅读指针。 |
| `git status --short` | passed，范围符合计划 | 新增内容仅为九个项目级 Skill、`.specify/`、`docs/sdd.md`、本计划、`scripts/spec-kit.test.ts` 和 `specs/README.md`。 |

补充只读检查确认：32 个 `.specify/` 与新 Skill 文件均未被 Git 忽略；两个 manifest 的 SHA256 与生成文件一致。
`.claude/settings.json`、`.mcp.json`、`.specify/extensions.yml` 和 `.specify/feature.json` 均未生成。
constitution 已落实五项原则，版本为 1.0.0，无未解释的治理占位符；首次采用的临时 Sync Impact Report 已完成复核并移除。

### 文档检查的既有失败

以下核验 commit 不在本地 Git 对象库中，导致全仓文档检查退出 1：

- `docs/STARRED_SESSIONS.md`：`5ccec2debee1a9d1e58739b328048a9a5d893be4`。
- `docs/pii-release-gate.md`：`c288183019`。

已通过 `git show HEAD:<文档路径>` 确认两份基线文档原本就引用这些 commit，且两文件没有本次 diff。
此失败在接入前已存在，不在本切片修复范围；没有改写核验 SHA、声明或历史文档来使检查变绿。
新增 `docs/sdd.md` 会在 PR 中触发 Docs workflow。该 workflow 使用 `fetch-depth: 0`；
若 CI 同样缺少这些对象，文档检查也会失败，但本次未运行 CI，不能把本地对象缺失等同于 CI 必然失败。

### 未验证与交付边界

- 没有让模型完整执行一次真实业务的 `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → 实施与验收；本次证明的是官方脚本与项目模板衔接。
- 没有运行应用构建、Rust/native 检查或实机录制验证；本轮未改变相应行为。
- `specs/` 不受现有文档新鲜度扫描或仅改规格时的 Docs CI 触发保护，每轮仍需复核规格与实际证据。
- `docs/fork-audit/` 的固定 Git 对象目前可本地读取，但不保证其他 clone 含该对象；后续执行者必须核对来源版本。
- 没有创建业务规格、运行 bundled workflow、启用 MCP/hooks/扩展、改动全局 Skill、操作 Skill Manager、提交、推送或发布。

后续从 `/speckit-specify <本轮目标与边界>` 开始真实迭代，日常入口为 `docs/sdd.md`。
