<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Fork audit 图解

入口：[打开图册](index.html)。章节在新标签页独立阅读，关闭章节标签即可回到保留着的目录。

**仓库保留图稿和手写目录，生成的章节 HTML 留在本地，不提交。** 新 clone 需要先按下方命令生成章节；生成前，目录中的章节链接暂时无法打开。现有本地 HTML 不受忽略规则影响。

首页先展示当前 SDD 路线，再按“当前 → 模块 → 目标 → 验收”组织长期图解。模块名尽量使用日常说法，代码路径和精确范围放在图上的出处里。

截至 2026-11-18，001 的设计与范围评审已完成，按用户决定暂缓 tasks；尚未实施或完成运行验收。范围为所有桌面构建的 raw Pi 拒绝 Cloud，含共用后台入口；独立 CLI、core PiExecutor、ACP 保留各自合同。Provider Stage 1 仍是待对齐的候选，`aiConnections` 与凭据迁移另立规格。

最新 001 修订仍位于 `fix/local-edition-pipes-e2e` worktree，尚未提交或合入 Master-2。首页三个“本机修订稿”链接分别指向该 worktree 的 spec、plan 和评审；新 clone 没有这个 worktree 时无法打开，主 checkout 的规格目前仍是旧范围。修订合入后，应将这些链接切回主规格路径并更新状态。并行 002 已有规划、tasks 和 acceptance，但运行验收均为 not-run。

| 提交的源稿 | 本地生成页 | 用途 |
| --- | --- | --- |
| `index.html`（手写） | — | 总目录 |
| [current.archify.md](current.archify.md) | `current.html` | 当前架构、调用关系与付费限制 |
| [modules-core.archify.md](modules-core.archify.md) | `modules-core.html` | 屏幕、文字、音频、派生处理、存储与恢复 |
| [modules-interface.archify.md](modules-interface.archify.md) | `modules-interface.html` | HTTP、MCP、CLI、Pi、pipes、桌面控制边界 |
| [target.archify.md](target.archify.md) | `target.html` | 后续 Infra 目标职责与必要控制 |
| [cloud-fork.archify.md](cloud-fork.archify.md) | `cloud-fork.html` | 云服务、付费限制与远端凭据 |
| [data-contract.archify.md](data-contract.archify.md) | `data-contract.html` | 各入口实际返回的字段、分页与失败 |
| [module-map.archify.md](module-map.archify.md) | `module-map.html` | 模块代码入口、调用者、联动修改与裁剪先后 |
| [fork-appendix.archify.md](fork-appendix.archify.md) | `fork-appendix.html` | 旧个人分支 F01–F12 与历史迁移检查 |
| [roadmap.archify.md](roadmap.archify.md) | `roadmap.html` | 分阶段路线与验收检查 |
| [current.json](current.json) | `current-diagram.html` | 当前架构原生交互图 |
| [dataflow.json](dataflow.json) | `dataflow.html` | 采集、落盘、派生、再写回的数据流图 |
| [target.json](target.json) | `target-diagram.html` | 目标职责原生交互图 |

## 基线与维护

- 事实核对基线：上游 `main` 的 `c16ac155aab23368bd218529fcf95233da8321f6`。
- 方向与流程表述取自 `docs/fork-audit/LOCAL-INFRA-CUT-PLAN.md`（调查基线 `ff559ab87`，增量复核至 `65a6717b7`）和 `docs/sdd.md`；它们不改变章节的 `c16ac155a` 事实基线。
- 2026-11-18 SDD 路线修订后，`roadmap`、`module-map`、`modules-interface` 的生成回执记录源码 revision `e1c5249f3`，`cloud-fork` 为 `9bd43b6d5`。生成期间 Master-2 新增了 AGENTS.md 中文注释规则，未改应用源码；两次 revision 的差异已核对。`target`、`modules-core` 与 `target-diagram` 仍为 review-5 的 `b9b7d69dd`；其余章节仍为 `c03597254e36c06b7a1506fbd503c1a784e86f7e`。生成 revision 只记录环境，不表示所有事实都已在该版本重新审计；更新基线前需核对相关出处。
- 001 当前路线依据 `fix/local-edition-pipes-e2e` 的 2026-11-18 未提交修订（HEAD `7fba33e41`），候选 Provider Stage 1 固定于 `90f16c836`。这些设计依据与章节的历史代码事实分开记录，不能以新的生成回执替代实现验收。
- 旧个人分支 `8a290007e` 只用于 F01–F12 的历史迁移判断。
- 页面中的“目标”“建议”“后续”尚未实施。统一版本、cursor 等是后续项；保留内置 AI、接入自选 Provider 与对外接口是当前方向，模块裁剪和单项去留仍须另立规格。

正文事实与改造决定在上层审计文档维护，图稿同步相关结论。章节修改 `*.archify.md`，三张原生图修改对应 JSON，再生成受影响的 HTML；不要直接修改生成页。`index.html` 是手写目录，增删章节时同步更新。

各轮 review 的有效结论统一维护在本 README。`review-*`、自动回执和过程截图只在本机保留，不再分别维护长期文档，也不作为仓库内的链接目标。忽略规则不删除现有本地文件。上层四份审计证据保留原有基线，新的审计不要覆盖旧快照。

## 本地生成

已有页面使用 Archify **3.2.0** 生成；生成器由本机技能安装提供，仓库不包含它。需要 Node.js；原生图的自动浏览器检查还需要 Archify 支持的浏览器环境。没有生成器时仍可直接阅读上表中的图稿及上层审计正文。

从仓库根目录运行下列命令，先把 `ARCHIFY` 改成本机实际安装位置。命令读取当前检出的源码；需要复核旧基线时使用独立检出目录。后续内容改动只重跑受影响的生成命令，并选新的回执目录。

```sh
(
  set -e
  ARCHIFY="/path/to/archify/bin/archify.mjs"
  AUDIT_REPO_ROOT="$(git rev-parse --show-toplevel)"
  GUIDE="docs/fork-audit/visual-guide"
  REVIEW_DIR="$GUIDE/review-$(date +%Y%m%d-%H%M%S)"

  node "$ARCHIFY" finalize architecture "$GUIDE/current.json" "$GUIDE/current-diagram.html" \
    --repo-root "$AUDIT_REPO_ROOT" --quality showcase --out-dir "$REVIEW_DIR" --json
  node "$ARCHIFY" finalize dataflow "$GUIDE/dataflow.json" "$GUIDE/dataflow.html" \
    --repo-root "$AUDIT_REPO_ROOT" --quality showcase --out-dir "$REVIEW_DIR" --json
  node "$ARCHIFY" finalize architecture "$GUIDE/target.json" "$GUIDE/target-diagram.html" \
    --repo-root "$AUDIT_REPO_ROOT" --quality showcase --out-dir "$REVIEW_DIR" --json

  for chapter in current modules-core modules-interface target cloud-fork \
    data-contract module-map fork-appendix roadmap; do
    node "$ARCHIFY" finalize explainer "$GUIDE/$chapter.archify.md" "$GUIDE/$chapter.html" \
      --repo-root "$AUDIT_REPO_ROOT" --quality showcase --out-dir "$REVIEW_DIR" --json
  done
)
```

生成后打开 `index.html`。HTML 可直接阅读；严格来源校验依赖本机回执，新 clone 通过重新生成建立回执。回执、截图、锁和失败恢复记录均不要当作章节源稿；遇到生成失败，按诊断处理恢复记录，不要批量清除。

## 图册检查记录

以下是已完成检查的摘要，详细回执与截图留在本机。各阶段只修改图册，没有运行 Screenpipe、构建应用、迁移或访问用户数据库。

| 阶段 | 完成的修改 | 验证范围与限制 |
| --- | --- | --- |
| 初版 | 六篇章节与三张原生交互图 | 原生图通过自动生成与浏览器检查；自动检查不等于逐图人工审阅 |
| 2026-11-17，review-2／3 | 移除目录固定高度 iframe；澄清历史访问窗口、端口、说话人与 Ledger；新增数据返回说明及模块依赖表；旧分支移附录；精简功能面索引 | 九篇章节生成校验通过、零诊断，源稿与 HTML 哈希匹配；当时目录 35 个链接无破链、入口无 iframe；另做了下述浏览器检查 |
| 2026-11-17，review-4 | 总目录、README 与九篇章节改用日常说法；“外部取数契约”改为“外部怎么读数据”；不改事实基线、源码出处和图关系 | 九篇 validate／deliver／check 通过、零诊断；文档整理时复核源稿与 HTML 哈希仍全部匹配。本轮未重新做浏览器检查；三张原生图未改 |
| 2026-11-18，目录页 | 按已确认方向调整总目录：保留内置 AI／自选 Provider、补 SDD 入口与验收语义、更新基线与来源 | 仅静态修改 `index.html` 与本节；未重生成章节，未做浏览器检查 |
| 2026-11-18，review-5 | 五篇章节与 `target-diagram` 按“保留内置 AI + 用户 Provider”重生成：更新去向、验收与基线表述；SDD 入口写入路线检查 | 五篇 explainer 最终 validate／deliver／check 通过、零诊断；`target-diagram` 含 browser-check 通过。另行手动 browser-check：`module-map` 通过，其余四篇只命中文档已记录的小字号和嵌入预览适配限制，containment 均通过；未逐张人工审阅 |
| 2026-11-18，SDD 路线修订（未提交） | 首页新增 001 当前阶段、范围、Stage 1 对齐与版本位置；重生成 roadmap、module-map、modules-interface、cloud-fork；修正 Provider 与 CLI 的推进关系、桌面/core/ACP 范围及无 key 本地服务说明 | 四篇 finalize 的 validate／deliver／check 通过、零诊断，源稿与 HTML 哈希匹配；首页 48 个链接无缺失文件或锚点；另用 ego-browser 检查以下页面行为；未运行应用验收 |
| 2026-11-18，企业能力方向（未提交） | 决策矩阵记录“移除企业托管与组织上传”的已确认方向及安全边界；目标页把企业移入 outside，个人同步/连接器留在 optional；云服务、核心模块、路线与模块映射同步措辞；目录首页移出“企业部署” | 五篇 explainer 与 `target-diagram` 重生成，validate／deliver／check 通过、零诊断，原生图另过 browser-check；未做浏览器版面检查，未修改代码或规格 |
| 2026-11-18，团队分享边界（未提交） | 明确企业移除不包含团队分享/邀请：决策矩阵、精简计划、Infra 评估与云服务页同步区分两者；计划中 A01 改为团队分享保留、企业团队查询随 A02；首页“团队/企业去留”改为“团队分享去留、企业托管迁移实施” | `cloud-fork` 重生成，validate／deliver／check 通过、零诊断；其余为说明文字修改，未重生成图；未做浏览器检查，未修改代码或规格 |

本轮 SDD 路线修订的浏览器检查：

- 首页及四篇重生成章节在桌面 1440px、手机 390px 下均无页面横向溢出；宽表留在内部滚动容器中。
- 首页路线锚点、明暗主题切换、路线章节新标签打开正常，原目录保留。路线页的阶段图可打开，等待渲染后可见图表，Esc 可关闭。
- 已查看首页桌面和手机明暗截图、路线页桌面和手机截图，以及三个关联章节的手机截图；未逐张检查全部历史图。手机上的流程图预览仍提示放大，打开后需缩放或平移查看全图。
- 回执和截图保存在本机 `review-20261118-122738/`。本轮没有重跑 Archify 的独立 browser-check；上述浏览器检查与 finalize 的生成校验分别记录，不作为 Screenpipe 功能通过的证据。

review-2／3 阶段用 ego-browser 打开本地页面，检查过以下行为。这些检查对应当时页面，不视为对文字修订后所有页面的重新验收：

- 桌面 1440px、手机 390px 下，目录与九篇章节没有页面横向溢出；宽表可在内部滚动，手机上能滑到模块表右侧列。
- 目录能在新标签打开章节，原目录保留；手机“打开交互图”能打开缩放对话框，Esc 可关闭。
- 人工看过目录、数据返回说明、模块映射和功能面索引的截图；目录与模块页切换深色主题后可读。没有逐张人工审阅其余章节所有图。

Explainer finalize 检查生成与来源，不自动运行 browser-check。`index.html` 是手写页，不经过该校验。重新生成后应确认回执通过；修改目录或布局时另查链接、手机宽度及交互。

## 已知限制与待确认

- 部分完整架构图、数据流图在桌面预览中仍有字号提示，手机下多数复杂图也会提示“打开交互图”；完整图可打开、缩放。2026-11-18 手动 browser-check 中，`target`、`modules-core`、`modules-interface`、`roadmap` 的嵌入图仍报 8.75–9.85px 小字号；`target` 与 `modules-core` 还报嵌入预览无法在要求字号下完整放下。containment 均通过，`module-map` 通过。
- `current-diagram` 与 `dataflow` 两张原生图未参加本次方向调整，标签仍是原表述；`target-diagram` 已重生成并通过 browser-check。调整另外两张时需重新生成并检查布局。
- Cloud Agent 远端已提交任务的取消与后续生命周期，以及桌面是否另有 Workflow classifier 启动路径，仍需确认。
- 无桌面采集的系统权限、设备、后台服务和故障恢复仍需实机验收。依赖映射用于改造前判断；停止功能后仍要保留历史、迁移记录与显式控制入口。
