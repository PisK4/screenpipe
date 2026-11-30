# C009/137 验收记录

## 当前状态

T001–T004 已完成；同一四项身份测试由原结构有效红灯转为提升后绿灯，展示及行操作合同通过。T005/T006 待执行，父级加载及相关回归尚未最终验收。

## baseline / scope（T001，2026-12-01）

- worktree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature/chat-history-row-lift`；分支 `feature/chat-history-row-lift`。
- 源码基线：`15687042cac103807721a52546581aa06b491ec3`；环境核验时 HEAD：`093b50bebfebc25ad499b903705b173092940a39`（仅有规格和计划提交）。
- `git hash-object apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx`：`c1d6584b90922711d3a6eb7b388c18189cab6be1`，退出 0，与规格一致；产品 diff 为空。
- `git grep -n ChatHistoryView -- apps ':(exclude)*.test.*'`：唯一外部产品 caller 仍为 `app/(main)/home/page.tsx:70,1093`，另有视图自身导出。
- 产品白名单：该视图与新增同目录 `chat-history-view.test.tsx`；其余只允许本规格目录文档。未修改 caller、公共账本、锁文件、全局配置或主 checkout 并行改动。
- 前提检查：`SPECIFY_FEATURE_DIRECTORY=specs/137-chat-history-row-lift SPECIFY_FEATURE_NO_PERSIST=1 SPECIFY_INIT_DIR=<worktree> bash .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks`，worktree 根，退出 0；路径正确。`analysis.md` 记录 9 项需求覆盖、6 个任务、无 CRITICAL/HIGH。

## environment（T001）

- Bun `1.4.5`；实际本地依赖 React/React DOM `18.3.1`、TypeScript `5.9.3`、Vitest `1.6.1`、Testing Library React `14.3.1`、jsdom `24.1.3`、gt-react `11.4.0`。
- 工作目录：`<worktree>/apps/screenpipe-app-tauri`。
- 命令：`/Users/pis/.bun/bin/bun install --frozen-lockfile --ignore-scripts`。
- **结果 passed，退出 0**：`1638 packages installed [3.33s]`。禁用 lifecycle scripts；未新增依赖、未改锁文件。安装后 `git status --short` 只有本规格目录新增的 analysis/tasks 文档；node_modules 不纳入提交。
- 安装原始日志：`/private/tmp/claude-501/-Users-pis-workspace-intelligence-creator-intelligence-repos-external-screenpipe/6d22820a-0e7f-4930-bed2-1556c033a08d/tasks/bjv4xoo3t.output`（临时日志可能清理，关键结果已保存在本文件）。
- 将来测试使用已安装的本地 Vitest，经既有 `bun run test:vitest` 入口；不依赖 `bun x` 临时下载。fixture 为纯合成数据，外部 I/O mock，不启动 App/引擎/原生流程。

## 需求结果

| 项目 | 当前结果 |
|---|---|
| FR-001–004、SC-001/002 | 身份、显式依赖静态检查及展示/行操作合同 passed；最终范围复核待 T006 |
| FR-005/006、SC-003 | 范围与环境核验完成；父级回归和最终差异待执行 |
| V-02 身份红灯 / V-03 绿灯 | 原结构 4 项有效红灯；提升后同测 4 passed |
| V-04/05 展示及行操作 | passed，完整直接测试 26 passed |
| V-06 父级回归 | not-run |
| V-07 既有相关回归 / V-08 最终差异 | not-run |

## before（T002，2026-12-01）

- 被测 HEAD `15efaad8b`，产品 blob 仍为 `c1d6584b90922711d3a6eb7b388c18189cab6be1`；仅新增直接测试，没有产品 diff。
- cwd：`<worktree>/apps/screenpipe-app-tauri`；命令：`PATH="/Users/pis/.bun/bin:$PATH" bun run test:vitest components/chat/chat-history-view.test.tsx -t "row identity"`。
- **退出 1，4 tests / 4 failed：有效预期红灯，不是产品通过。** 选择的 mount/cleanup 增量均为 4；取消选择、打开菜单、关闭菜单各为 2；四项均替换两条行 DOM 和探针 token。断言原文：`row identity: unexpected cleanup: expected 4 to be +0`（选择）；其余为 `expected 2 to be +0`。无测试环境错误或 unhandled rejection。
- 初次校准发现真实 Radix 模态菜单会给背景设置 aria-hidden，因此行 Checkbox 定位改为 `getByRole("checkbox", { hidden: true })`；这不替换行为、不解禁产品背景，只读取持续存在的 DOM。修正后重新执行以上命令，四项全部因身份断言失败。临时原始日志：`/tmp/sdd137-t002-red.log`。
- 探针为一次 mock 工厂内稳定 forwardRef，通过 importActual 透传真实 Checkbox 的 props/ref；每行恒定 Checkbox 的 effect 计数，初始稳定后记录 DOM/token/mount/cleanup。菜单关闭真实发送 Escape；不通过卸载实现关闭。当前无产品修改。

## after-identity（T003，2026-12-01）

- 被测 HEAD `7557786c1` + 仅 `chat-history-view.tsx` 的 Row 提升工作区 diff；测试文件相对红灯提交未改。
- cwd 同 before；同命令 `bun run test:vitest components/chat/chat-history-view.test.tsx -t "row identity"`，**退出 0，4 passed**。四类更新后两条行 DOM/token 不变，mount/cleanup 增量均 0；选择状态和受控菜单仍更新。日志 `/tmp/sdd137-t003-green.log`。
- 去掉过滤器执行 `bun run test:vitest components/chat/chat-history-view.test.tsx`，**退出 0，4 passed**。
- 静态对比 `git show 7557786c1:<视图>` 与工作区：Row 正文去空白完全一致；父级移除原 Row 定义、将调用归一回 `<Row key={c.id} conv={c} />` 后逐字符相同。只增加私有 RowProps、模块级 Row 与 16 项显式输入；useGT 仍在 Row，fmt 的 useMemo 创建点、父级状态/handlers/加载/删除确认块均不变。

## after-contracts（T004，2026-12-01）

- 被测 HEAD `a315673a9` + 仅直接测试扩充；产品源码未再修改。cwd：`<worktree>/apps/screenpipe-app-tauri`。
- 命令：`PATH=/Users/pis/.bun/bin:$PATH bun run test:vitest components/chat/chat-history-view.test.tsx`；**退出 0，1 file / 26 passed**（含原四项身份测试）。临时日志 `/tmp/sdd137-t004-green.log`。
- 新增 22 项：标题/注入标题兜底、日期/图标/隐藏样式、点击/键盘/最新回调与冒泡、pipe 无手动分组、Pin/Unpin、pending 写入失败后重试、store best-effort、归档与 wasPinned 撤销、取消归档、已有/移除/新建分组及校验、移组写入/store/通知失败、删除确认/取消及文件/store/通知失败。
- 轨迹明确断言 metadata → store → notification（需要时）→ load；文件删除失败保留确认框并可重试，store/通知失败不阻断既有删除后续。外部 I/O 为 mock，真实 Radix Checkbox/Menu/Dialog 保留。
- 首次运行 23 passed / 3 failed，退出 1：测试误以为隐藏行有 Archived 徽标、undo helper 接收 count/title；核源码后分别改为弱化样式与仅 `{ onUndo }` 的现有合同，未改产品迁就断言。原始日志 `/tmp/sdd137-t004.log`。
- 未捕获的既有归档/取消归档 metadata rejection 不在此处伪装为成功：未安装全局 unhandled 抑制器，未改变错误处理；已覆盖捕获的 Pin/移组/删除及通知/store 失败路径。剩余加载/旧 token/offset 与相关回归在 T005/T006 完成。

后续每个任务在本文件追加精确命令、被测 SHA/相关未提交 diff、退出码和有效断言。未捕获的既有 metadata rejection 不通过抑制全局错误测试；真实磁盘、原生及生产行为不属于本切片证明范围。
