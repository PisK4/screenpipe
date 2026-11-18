# Acceptance: macOS 分享控制识别的故障隔离

**Date**: 2026-11-18  
**Status**: 规划已形成；实现与运行验收未执行  
**独立 worktree HEAD**: `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`  
**流程参考 Master-2**: `64b191af381fcc1ec8597c70d1081515f6e9408a`  
**收尾只读观察的 Master-2**: `bcba0b325587f70df4d6dbf73cb431a7ea52c4df`，新增 AGENTS/fork-audit 文档提交；从流程参考基线到该提交的相关采集/队列/package 路径 diff 仍为空。  
**相关未提交改动**: 本 worktree 仅本目录规划文档；主 worktree 的其他会话文档未被本次修改。其状态在并行会话提交后会变化，不把启动时快照当作收尾状态。

## 规划事实与环境边界

- 用户授权对同意的修复范围进行方案规划，未要求本轮实施、安装、提交或发布。
- 已只读核对相关调用链、现有测试/fixture、队列入口和 SDD 模板。`speckit-specify` / `speckit-plan` / `speckit-tasks` 用于生成同一目录产物；未运行 bundled workflow。
- 主分支 SDD 已合入；独立 worktree 仍停在旧提交。尝试 `git -C <独立worktree> merge --ff-only Master-2` 被自动审批分类器拒绝，提示分类器错误；未完成同步，未换 Git 操作绕过。
- 只读执行 `git diff --name-only e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2 64b191af381fcc1ec8597c70d1081515f6e9408a -- crates/screenpipe-a11y crates/screenpipe-screen apps/screenpipe-app-tauri/scripts/native-build-queue.ts apps/screenpipe-app-tauri/package.json` 返回空列表、exit 0：两个基线在该组代码路径无差异。这不等于独立 worktree 已包含新流程文件。
- 项目有效 spec/plan/tasks 模板已通过主工作区的 `resolve-template.sh <template> --json` 只读解析，均 exit 0。按模板手工写入独立 worktree，没有运行主工作区 setup-plan/setup-tasks，没有修改 feature pointer。未发现 `.specify/extensions.yml`，无扩展 hook 可执行。
- 旧复核的 7 pass、14 条 warning、约 0.6 秒恢复与旧安装 receipt 都是前一轮历史输入，不作为本轮运行验收。

## 规划检查

| 检查 | 操作与边界 | 结果 | 证据与限制 |
|---|---|---|---|
| P1 基线与调用方 | git 状态、双基线差异、唯一查询调用与 before/after 位置检索 | passed | 见 spec Baseline、plan Technical Context；不是实机验证 |
| P2 模板解析 | `SPECIFY_FEATURE_NO_PERSIST=1 bash .specify/scripts/bash/resolve-template.sh spec-template --json`；plan-template/tasks-template 同样执行 | passed | 主分支有效模板；独立目录未跑初始化脚本 |
| P3 规格质量 | `checklists/requirements.md` 逐项审阅 | passed | 只证明规格可进入设计，不表示实现完成 |
| P4 产物一致性 | 按 speckit-analyze 手工对照 spec/plan/tasks 与 constitution；显式绝对目录执行 check-prerequisites（见下文） | passed（规划） | 六 FR、五 SC 均有任务；23 任务，US1/2/3 为 10/5/2，其余为前置/收尾；不是实现验收 |
| P5 文档结构和范围 | `python3 -I - <本目录>` 结构检查；worktree `git status --short`、`git diff --check` | passed（规划） | 8 个 md，T001–T023 连续，链接/代码块/占位符 0 错；diff --check 不覆盖未跟踪内容，另由逐文件结构检查审阅 |
| P6 实施工作区同步 | 独立 worktree fast-forward 到最新 Master-2 | blocked | 自动审批分类器拒绝；T001 未完成 |

## 一致性分析记录

主工作区的只读 prerequisites 脚本支持绝对 feature 路径，已执行：

```bash
SPECIFY_FEATURE_DIRECTORY=/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/macos-sharing-control-ax-plan/specs/002-macos-sharing-control-ax \
SPECIFY_FEATURE_NO_PERSIST=1 \
bash .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
```

exit 0，正确列出 research/data-model/quickstart/tasks；没有写主工作区 feature pointer。它只验证文档存在，不证明独立 worktree 已同步或设计可安全运行。

| ID | 类别/级别 | 发现与处理 | 当前结论 |
|---|---|---|---|
| C1 | 验收缺口 / HIGH | 旧同 PID fixture 与预先过滤 magenta 可能让故障隔离假通过；计划补三阶段正负对照、双进程和健康窗口移动自然失效 cache，必须观察实际 AX 错误 | 已在 spec SC-001、plan D4、quickstart §3、T019 对齐；原生证据仍 not-run |
| C2 | 状态歧义 / MEDIUM | 失败缓存的 policy/complete 字段可能实现出多余状态；明确失败/继承失败使用 complete=false, policy=None，完整成功才保存 policy | plan D3 / data-model 一致 |
| C3 | 参数顺序歧义 / LOW | 测试入口 filter/features 顺序未明确；要求两种顺序均接受并测试 | plan D1 明确，T002 依合同验证 |

六项 FR 和五项 SC 的任务覆盖为 11/11；无未映射的实施任务或已知宪章冲突。工作区同步仍 blocked；原生语义/像素/持久化/热路径属于未执行闸门，不因规划分析通过而消失。所有发现均在规划自审范围内修订，未改运行时代码。

## 实施验收矩阵

以下全部尚未执行。精确入口见 quickstart.md；新测试入口与新脚本在任务实施后才存在。

| ID | 需求/场景 | 检查边界 | 结果 | 下一步与限制 |
|---|---|---|---|---|
| A1 | FR-005、SC-004 | Bun 队列命令测试及两个 crate 的非零用例列表 | not-run | T002–T005；不误用 test:tauri 固定的 manifest |
| A2 | FR-001/004、SC-003 | native 属性语义、完整分类、全局权限与 marker | not-run | T008–T012；纯 matcher 不证明 native 行为 |
| A3 | FR-002/003/004、SC-001/002 | 本地 cache、before/after、policy/scene、实际 render | not-run | T013–T017；旧 restore 不得绕过遮罩 |
| A4 | FR-001/002/004、SC-001/003 | 两进程真实 AX 故障及内存/重开 JPEG 像素 | not-run | T018–T019；必须确认目标错误和新序号 |
| A5 | FR-002/003/004、SC-001/002 | 隔离 App 新持久记录、历史、恢复/暂停/重启 | not-run | T020–T021；计数或 SnapshotWriter 文件不能替代实际新内容 |
| A6 | FR-005、SC-004 | 正常/故障/恢复三段资源与新帧间隔比较 | not-run | T022；不能用 warning 条数当查询次数 |
| A7 | FR-006、SC-005 | 原交接/旧复核修订 diff | not-run | T006–T007；本轮未更正原文件 |
| F | 下次计划内安装 | 新 receipt verified、实例/原历史/新记录 | not-run | 仅下一次明确授权安装；不改写旧 receipt |

## 判定

本轮交付是待评审方案，不是修复完成声明。所有代码、原生、像素、性能、持续落盘、安装检查都未执行。工作区同步与原生语义/像素验证仍是明确闸门。

如果 Provider 001 的 SC-005 因采集无法产生新持久记录而受阻，先核对真实 OS 权限；正确授权后仍受阻则该验收保持 blocked，不能用 healthy 或缓存帧代替。
