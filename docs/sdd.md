<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 项目 SDD 使用说明

<!-- doc-covers: none -->

本项目使用 GitHub Spec Kit **v1.4.1** 管理有界改造：需求 → 设计 → 任务 → 实施 → 缺口收敛 → 实际验收。
工程规则仍从 `AGENTS.md` 读取；本页只说明流程。不要为整个既有系统补写历史规格，也不要把一次工具接入视为已批准 Infra 重构。

## 入口与文件

| 位置 | 作用 |
|---|---|
| `.claude/skills/speckit-*/SKILL.md` | 九个官方项目级 Skill，随 Git 管理；不交给 Skill Manager |
| `.specify/memory/constitution.md` | SDD 阶段检查原则，引用 `AGENTS.md` |
| `.specify/templates/overrides/` | 本项目的 spec、plan、tasks 模板，优先于官方模板 |
| `specs/<编号>-<名称>/` | 每次有界改造的规格、计划、任务与验收证据 |
| `docs/fork-audit/` | 当前产品边界与未落地事项；历史审计按 README 的固定提交取回 |
| `docs/feature-retirement-completeness-convergence-sop.md` | 功能退役、旧能力替换和大范围重构的完整性与收敛性检查方法 |

Skill Manager 只管理全局 Skill。项目级 Skill 保持在仓库内，不复制到 `~/.claude/skills/`，不启用 Spec Kit MCP、runtime hooks 或社区扩展。
官方初始化附带 `speckit` workflow 定义，但本项目按步骤使用 Skill，不自动启动整套 workflow。

## 先确认阶段和事实来源

当前阶段完成取消产品登录与商业分级的本地全开放版，保留现有功能与内置 AI；外部 Agent 经 HTTP/CLI/MCP 共用同一份本地上下文。
内部 Pi、Chat、Pipe、Workflow、业务 UI 或云功能的去留必须另立切片，不根据旧长期建议提前删除。
API 认证、OS 权限、用户暂停、PII 和真实低盘/完整性保护与商业门禁独立。

长期事实源使用 fork-audit：README 管当前产品边界与不可破坏合同，REMAINING-WORK 管尚未由 SDD 承接的事项。
已完成的模块去留、外发盘点与验收证据以对应规格的 `acceptance.md` 为准，不在 fork-audit 重复维护。
现有 `docs/superpowers/` 计划和验收保留为对应任务的历史证据，不迁移勾选状态，不把它们全部升格为长期合同。

`docs/fork-audit/` 已随 Git 入库；历史审计正文（旧个人分支、上游功能清单、52 项外发盘点、统计与图册）
在 `cd836c8b0` 的收敛前快照中完整保留，需要时从该提交取回：

```bash
git show cd836c8b0946110c33bde6b16510d2bbd3d4af17:docs/fork-audit/README.md
git show cd836c8b0946110c33bde6b16510d2bbd3d4af17:docs/fork-audit/DECISION-MATRIX.md
git show cd836c8b0946110c33bde6b16510d2bbd3d4af17:docs/fork-audit/INFRA-化评估.md
git show cd836c8b0946110c33bde6b16510d2bbd3d4af17:docs/fork-audit/TELEMETRY-EGRESS-INVENTORY.md
```

这是历史来源；新 clone 若不含该对象，从包含该提交的分支读取。不生成失效的相对链接，不从缺失资料推断需求。
旧个人审计固定于 `8a290007e`，上游评估固定于 `c16ac155a`；本次 SDD 接入基线为
`3adbad2b958e74407e0b5bd8ec4604877180246d`。后续每轮以实际代码基线重新核对。

## 开始一轮改造

在包含这些文件的项目目录打开 Claude Code。项目 Skill 通常会被自动发现；如果 `/` 菜单尚未显示，重新打开此项目会话。
constitution 已初始化为 1.0.0，无需每轮重建。

1. 用 `/speckit-specify <本轮目标与边界>` 创建一个有界规格，先审阅需求和非目标。
2. 有关键未知时用 `/speckit-clarify`；没有则继续。
3. 用 `/speckit-plan <现有模块、兼容约束和验证要求>` 形成技术方案，审阅后再拆任务。
   若本轮包含功能退役或旧能力替换，按
   `docs/feature-retirement-completeness-convergence-sop.md` 建立影响清单、保留行为和验收方法。
4. 按需用 `/speckit-checklist <关注领域>` 检查需求质量，再用 `/speckit-tasks`、`/speckit-analyze` 核对任务与规格的一致性。
5. 用 `/speckit-implement <本次执行范围>` 实施；`/speckit-converge` 追加缺口任务，按需要再次实施。
6. 将实际检查写入本轮 `acceptance.md`，报告 passed、failed、blocked 和 not-run，保留环境与证据边界。

`/speckit-checklist` 的自定义清单表示需求质量审阅，不是代码验收；实现不能悄悄自批。
`analyze` 只报告产物矛盾，`converge` 只可能追加任务；两者不会自动协调规格变化，`Converged` 也不证明本地 eval 已通过。

例如开始一个待审阅的 API 契约切片：

```text
/speckit-specify 明确 GET /activity-summary 的公共契约，先确认运行时和文档中的权威 OpenAPI 来源；固定现有参数、默认值和失败语义，不新增查询能力、不改变认证策略、不裁剪 Agent。
```

这只是使用示例，本次接入没有创建或实施该业务规格。不要把迁移临时目录里的 OpenAPI 快照直接认定为权威合同。

## Feature context 与并行工作

默认规格位于 `specs/001-<名称>/`，编号从已有目录递增；Git 分支名与规格目录名独立。
未安装 git 扩展，Spec Kit 不接管 checkout、分支创建、commit 或 push，沿用现有协作方式。

`/speckit-specify` 会维护本 checkout 的 `.specify/feature.json`；此指针已被官方 `.gitignore` 排除。
恢复已有迭代时可向 Agent 明确 `SPECIFY_FEATURE_DIRECTORY=specs/<完整目录名>`，
或在终端的相关脚本命令中设置：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/001-example \
  .specify/scripts/bash/check-prerequisites.sh --paths-only --json
```

以上目录名仅为示例，实际使用已有目录。并行任务不要互相覆盖 feature pointer：
为每次脚本调用显式传入 `SPECIFY_FEATURE_DIRECTORY` 和 `SPECIFY_FEATURE_NO_PERSIST=1`。
不要只切 Git 分支就假定当前 feature 自动切换。

## 每轮如何收尾

规格记录完整基线 SHA、模块、当前/目标契约、非目标、兼容和恢复边界；计划列出准确文件与 eval 命令；
任务引用 FR/SC 或故事。与当前规则冲突的旧示例、占位和不适用小节必须移除。
实际证据不写进 Skill 或全局记忆，在本轮 `acceptance.md` 中记录：

| 需求/场景 | 检查与精确命令 | 环境、代码 SHA 与相关未提交 diff | 结果/退出状态 | 证据、限制和下一步 |
|---|---|---|---|---|
| 本轮具体条目 | 实际执行内容 | 明确 fixture、隔离或实机 | passed / failed / blocked / not-run | 可复验记录，不依赖只有本机存在的唯一附件 |

相关回归与 eval 必须本地执行。触及 App 原生边界时使用 `AGENTS.md` 规定的官方入口；纯 React 变更走浏览器 mock。
完成后保留本轮规格和证据作为历史；新行为另开关联切片，不能不断改写已交付记录冒充它仍描述当前全部系统。
有需求变化时，在执行轮内同步修订 spec、plan、tasks，保留重要决策理由。

## 检查与升级

CLI 固定安装命令：

```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.1
specify check
specify integration status --json
bun test scripts/spec-kit.test.ts
bun scripts/check-doc-freshness.ts --check
```

CLI 已用 uv 安装到本机工具环境；这是命令行工具，不是全局 Skill。
新 clone 已包含项目文件，无需重复 `specify init --force`；如需 CLI 再按上述版本安装。
初始化采用 `--integration claude --script sh --integration-options="--events false"`，没有写 Agent settings 或 MCP 配置。

官方受管 Skill/脚本/模板可由 manifest 检查完整性；项目覆盖和 constitution 是单独维护的内容。
升级先固定新版本、检查其文档和生成 diff；覆盖模板不会自动吸收上游模板变化，必须复查兼容性并重跑 smoke test。
不要用 `--force` 抹掉未知修改或把所有 `.claude/` 内容加入忽略规则。

现有文档新鲜度脚本只扫描 `docs/*.md`，不递归；`specs/`、`docs/fork-audit/` 和 `docs/superpowers/` 不在扫描范围。
现有 Docs CI 不会因仅修改 `specs/` 或 `.specify/` 而触发该检查，且 stale 目前只告警。
因此文档检查通过不等于规格与实现一致；每轮收尾仍要复核版本、覆盖范围和实际证据。

本次接入只建立流程，不改变应用运行行为，不安装/移动全局 Skill，也不授权提交、推送或发布。
