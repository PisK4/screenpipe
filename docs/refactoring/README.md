<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 全仓职责重构总控

最近核对：2026-11-25。**整轮进行中；不是 240 个待拆文件，也没有任何已验收的源码切片。**

## 事实与授权

- 不可改写的研究：`14b02b63481333ee5e86ba80f3468052b4eec810:specs/039-large-file-navigation/`。其研究代码基线为 `c8f42f664c8faf112195da96a0ffc2f297475315`，不修改 039，不将研究中的 not-run 当作本轮验证。
- 本轮初始化代码基线：本地 `Master-2` 的 `e7203685b6f933116be7a5f9f825b653c775f163`。039 文档未集成到该分支；产品代码不依赖取得这些文档。
- 总控分支：`feature/refactor-control`；worktree：`.claude/worktrees/feature+refactor-control`。本目录独立于历史研究，承担持续状态与交接。
- 已授权普通行为保持的结构重构、调查、合成测试和逐 Task 本地 commit。不 push、不发布、不安装、不集成 `Master-2`、不删除 worktree；这些操作另获明确授权。
- 不读取真实录制或凭据，不启动真实采集，不调用付费模型或外部业务，不更改 OS 授权。SQLite 单 writer；采集、用户暂停/过滤、PII 和完整性保护合同不变。
- 不按行数或文件数定目标，不造 shallow module、通用统计框架或行数门禁；新增源码注释中文。不搬历史实现覆盖当前修复。

## 唯一逐项账

[`queue.json`](./queue.json) 收录固定快照的全部 **240** 个生产候选；R01–R20 保留历史编号，其余按路径排序分配 C001–C220。编号不因后续行数或路径变化重排。历史信息只是来源，不等于当前职责调查。

每项分别记录：来源、当前代码基线/blob、职责调查、结构结论、切片、interface/callers、行为线索、不变合同、验收状态与证据、Task commits、集成状态、风险、下一步。未知字段明确待调查，不用 blob 相同填充职责结论。

四类事实不能互相替代：

1. **调查**：pending / investigating / reviewed；有当前源码、caller、测试和 Depth/Locality/deletion test 的证据才 reviewed。
2. **实施**：not-started / planned / implementing / implemented；实施不能替代验收。
3. **验收**：not-run / passed / failed / blocked；缺必需验证不能完成。
4. **集成**：not-integrated / integrated；只以实际分支/HEAD/文件核验为据，不能由 feature 提交推定已合入。

结论可为结构整理、保持原样、后续代码已解决或阻塞；每一种都需要证据与代价说明。最终整轮关闭要求 240 项均有可追溯结论，所有应实施切片实际验收，阻塞与未集成事项明确列出，不能把未调查变成永久搁置。

## 职责群推进顺序

职责群是调查批次，不是切片数量；不能把同群大包移动。每批先确定可观察 interface，再决定是否实施。

| 批次 | 范围 | 本轮安排 |
|---|---|---|
| G01 | 共享 Workflows UI、MCP、SDK | 首片 R16；并行只读调查 R15，之后选非 UI 独立切片 |
| G02 | semantic、redact、secrets、core、retained AX | 先复核 R17–R19 的保持建议及六个未深入候选；不以大文件为拆分理由 |
| G03 | DB、SQLite coordinator、config、存储 | 核对 writer/事务/队列/恢复 seam，先合成故障与并发证据 |
| G04 | screen、capture、a11y、audio | 按状态 owner 与生命周期调查；硬件必需项独立 blocked，不阻其他群 |
| G05 | engine routes、connections、connect | 按路由域、权限与投影调查；不混入行为线索修复 |
| G06 | App 原生 bridge、设置、健康 | 从最新基线重读 Pi BYOK 等后续修复，原生验证只走封装队列 |
| G07 | App 前端设置、timeline、chat、其余 UI | 按实际调用群分批；不因首片方便而让全部工作集中在 UI |
| G08 | Windows overlay、维护脚本及剩余交叉项 | 使用目标平台验证；不能把平台验证缺口写成保持原样 |

每个批次完成后更新逐项结论，先继续可执行独立项；依赖某未集成切片时明确记录依赖，不私自 cherry-pick 或集成。

## 当前活动切片

| 规格 | 候选 | 分支 / worktree | 调查 | 实施 | 验收 | 集成 |
|---|---|---|---|---|---|---|
| 040-workflow-ui-responsibilities | R16 | `feature/workflow-ui-responsibilities` / `.claude/worktrees/feature+workflow-ui-responsibilities` | 当前源码与 caller/回归核对中 | not-started；规格编写中 | not-run | not-integrated |

040 从 `e7203685b6f933116be7a5f9f825b653c775f163` 创建。目标为共享 workflow UI 的 shell/detail/profile 职责内聚，保持旧导出、两个宿主、cloud editor、草稿/409、loading/cancel、scope capability 及 UI 交互；B07 不修。不得把首片交付当作整轮完成。

后台只读证据将落入 `evidence/keep-and-core-review.md` 与 `evidence/mcp-slice-investigation.md`；证据到达并经主线程采纳前，不录入已确认结论。后台任务不实施产品、不运行真实数据或外部连接、不自行提交。

## 当前基线漂移证据

执行并观察：

```sh
git diff --name-status -M c8f42f664c8faf112195da96a0ffc2f297475315 Master-2
```

退出 0；共七条修改路径：`pi.rs`、`external_memory_sync.rs`、`docs/features/README.md`、`docs/features/agent.md`、027 的 acceptance/tasks、036 的 acceptance。240 个候选只有前两项 blob 漂移，其余 238 相同。此事实只证明内容漂移，不证明重新完成职责调查。Pi 的 BYOK 准入修复与 memory-sync 的 S09 恢复必须保留。

## Task 提交与恢复

- **C00：建立总控账**——一次性从固定 039 inventory/selection 提取 240 项并核对当前 Git tree；不重扫仓库、不修改历史。以本地 `docs(refactor): 初始化240项职责重构总队列` 提交为证；提交 SHA 从 Git log 查取，避免在自身提交内伪造自身 SHA。
- 040 及后续切片：`specify → 必要 clarify → plan → tasks → analyze → implement → 实际 acceptance`。每完成一个 Task 立即单独 commit；任务状态、验收和相关文档同批提交，不能攒批。
- 每次验收记录完整代码基线、被测提交/工作区 diff、精确命令、退出状态、实际结果、fixture、限制；passed/failed/blocked/not-run 严格区分。
- 结构评审检查：旧 interface 是否增负担、删除 module 后复杂度是否回流 callers、修改知识是否更局部、错误/清理/预算是否原样保存，不以净行数判定。

### 下一步（压缩后直接从这里恢复）

1. 在 040 worktree 完成规格、计划、任务和一致性分析，直接实施，不等待普通结构步骤批准。
2. 准备隔离依赖，确认 file: 共享包实际解析到本轮源码；精确运行旧导出/双宿主、draft/409、shell/keyboard、scope/cancel 回归。未执行不得填 passed。
3. 每 Task 本地提交并更新此账；首片验收后继续 MCP 等独立非 UI 切片。
4. 采纳两个调查报告后更新 G02/R15，不重复代理已承接的调查。按 G03–G08 继续覆盖剩余候选；新代码基线变化要补漂移记录。

遗漏与剩余风险：初始 240 项账只有来源和 blob 核对，大多数职责调查尚未开展；没有产品测试或源码切片验收。当前无集成授权，不得以本地完成代替 Master-2 已交付。
