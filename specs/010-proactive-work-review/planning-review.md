<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 本轮规划检查记录

**日期**：2026-11-20（Asia/Shanghai）。
**分支**：`feature/proactive-context-plan`。
**源码基线**：`3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`。
**范围**：调研、筛选、Spec前置、Plan、Tasks；随后Analyze只读输出。无产品实现、任务启用、模型调用、App启动/安装、提交或推送。

最初按当时基线创建为 `specs/009-proactive-work-review/`。提交前 `Master-2` 已前进到 `62ea361b647fa08f13714c61a1264769c2d93f94`，并由 `specs/009-zh-i18n-completion/` 占用编号009；为避免规格目录冲突，本切片在提交前顺延为 `specs/010-proactive-work-review/`。下方初始化命令保留实际执行时使用的编号9，路径和后续实施任务均按最终目录010记录。

## 实际完成

- 读取用户指定HTML报告，记录SHA-256；从官方仓库固定MineContext提交，逐项查生成、存储、展示、事件与调用者。
- 独立worktree静态核对Screenpipe Pipe、Provider路径、Live View、structured outputs、itemActions、通知、HTTP/CLI/MCP、隐私/删除/保留。两个只读研究分工均未改源码或运行产品。
- 形成12类能力清单、第一轮/下一轮/暂缓取舍、16项FR和6项SC、数据/接口/恢复与调用方清单。
- 生成37项未勾选实施任务：共同基础与前置6项、US1十二项、US2六项、US3九项、收尾4项；创建36个合成场景，全部not-run。

## 流程命令

从本worktree根目录运行，所有Spec Kit脚本都显式传入：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/010-proactive-work-review SPECIFY_FEATURE_NO_PERSIST=1
```

此处展示的是每次调用的环境前缀，不能脱离后面的脚本单独理解为执行工作流。

| 实际脚本入口（省略重复环境前缀） | 结果 | 说明 |
|---|---|---|
| `.specify/scripts/bash/create-new-feature.sh --json --number 9 --short-name proactive-work-review` | passed / 0 | 按当时基线创建前置规格，合并前顺延至010；长文本参数未逐字保留，需求范围见spec Input；此格仅列脚本与固定参数，不能冒充完整原命令。真实Git分支仍是feature/proactive-context-plan |
| `.specify/scripts/bash/setup-plan.sh --json` | passed / 0 | 使用项目覆盖模板；随后填写设计文件 |
| `.specify/scripts/bash/setup-tasks.sh --json` | passed / 0 | 返回research/data-model/contracts/quickstart与覆盖模板，随后写tasks |

无 `.specify/extensions.yml`，Plan/Tasks/Analyze无注册hooks；未改受管脚本、模板、skill或 `.specify/feature.json`。

## 文档检查

本节只记录文档完整性，不把它写成软件功能passed。检查脚本位于临时目录 `/tmp/validate-proactive-plan-20261120.py`，执行命令：

```bash
python3 /tmp/validate-proactive-plan-20261120.py
```

脚本检查：本规格所有JSON能解析；36个case ID唯一、FR/SC合法；37个任务连续且未勾选、每项带路径与需求引用；16 FR与6 SC均在任务覆盖表和场景集中；本地Markdown链接存在；无未填模板占位；固定MineContext来源路径与行号存在；每个新文件的空白diff检查；Git只出现本规格目录，无已跟踪源码变更或feature pointer。

第一次草检发现一个不存在的MineContext route链接和Markdown行尾空白，已在最终检查前修正；没有掩盖失败。规划阶段最终执行结果为 **passed / exit 0**：12个本轮文件、37项连续未勾选任务、36个合成场景、16 FR / 6 SC覆盖、25条MineContext固定来源URL均通过静态检查；当时已跟踪源码diff为空，分支/HEAD未变。脚本不运行模型/产品测试，不修改仓库，也不是新建长期质量框架。

提交准备时按 `Master-2` 的新基线复核编号，并把工作树快进到 `62ea361b647fa08f13714c61a1264769c2d93f94`。因 `009` 已用于简体中文界面切片，本目录已顺延为 `010`。随后在更新后的目录重跑静态文档检查：37项任务、36个合成场景、16 FR、6 SC及25条MineContext固定源码链接均通过；Archify `finalize explainer --quality showcase` 的 validate、deliver、check 三项通过，browser-check 未运行，也未进行人工视觉审阅。

## Analyze 边界

完成上述文件后，使用显式feature context运行：

```bash
SPECIFY_FEATURE_DIRECTORY=specs/010-proactive-work-review SPECIFY_FEATURE_NO_PERSIST=1 \
  .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
```

然后按speckit-analyze只读检查spec/plan/tasks与constitution，输出结构化报告到本次交付回复；分析阶段不写文件、不自动修补。此记录不是Analyze零问题声明；最终发现以回复为准。

## 未执行与限制

| 检查 | 状态与原因 |
|---|---|
| Rust/Bun/Vitest/类型检查、HTTP集成 | not-run；尚无实施代码，纯规划不强造产品测试 |
| 真实模型提取质量、用量、延迟 | not-run；未配置/调用评估Provider |
| 浏览器mock视觉与键盘、真实App/native通知 | not-run；没有启动/修改产品 |
| 持续录制/重启/功耗/跨平台 | not-run；没有运行采集或构建 |
| 安装、提交、推送、发布 | 规划检查当时未执行；之后用户单独授权本方案提交，推送和发布仍未授权 |

所有产品默认和排序都是待审建议。规划静态检查不证明真实模型准确、运行可靠、隐私机制已实现或通知已送达；后续实际结果另存acceptance.md。
