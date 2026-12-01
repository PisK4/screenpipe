# C009/137 验收记录

## 当前状态

T001–T006 已完成。原结构四项有效身份红灯在 Row 提升后全部转绿；展示、行操作和父级加载合同共 34 项直接测试通过，三个既有相关回归文件共 65 项通过，最终范围与等价性检查通过。全部任务按授权独立本地提交；2026-12-01 已按追加授权以 `--no-ff` 合入 Master-2 并完成集成复验，未推送。本结论仅覆盖 C009/137，不表示 SDD039 全部完成。

## Master-2 集成复验（2026-12-01）

- feature HEAD：`5885eda53a1ae27ee7e04cf99ac2b22966d709f4`；独立合并提交：`1e2c96baf072cd4b8019c7ad4bff141569f7d0c7`。合并前 `git merge-tree --write-tree` exit 0，合并后双亲与预演 tree 均核对一致。
- 被测集成 HEAD：`1e2c96baf072cd4b8019c7ad4bff141569f7d0c7`，已包含 C009、C035、R09。产品与直接测试相对 feature 无差异；以下复验使用主 checkout `apps/screenpipe-app-tauri` 的本地依赖，PATH 加入 `/Users/pis/.bun/bin`。

| 精确命令 | 集成结果 | 日志 |
|---|---|---|
| `bun run test:vitest components/chat/chat-history-view.test.tsx` | exit 0，1 file / 34 passed | `/tmp/sdd039-integrated-c009-direct.log` |
| `bun run test:vitest components/__tests__/chat-sidebar-archive-all.test.tsx components/__tests__/chat-sidebar-grouping.test.ts components/chat/archive-undo-toast.test.tsx` | exit 0，3 files / 65 passed | `/tmp/sdd039-integrated-c009-regressions.log` |
| `bun run typecheck` | exit 0，脚本 `bun x tsc --noEmit`；为三切片共用的一次集成检查 | `/tmp/sdd039-integrated-types.log` |

- 未使用测试名过滤；34 与 65 分两次命令执行。集成后类型检查是新增证据，不改写下文 feature 阶段未跑类型检查的历史。
- 主 checkout 原有 `docs/rebrand/2026-11-29/assessment.md` 未提交改动保留，内容指纹未变；不 stash，不修改公共账本，不推送、不删除 worktree 或分支。其余 mock、未覆盖错误路径及 not-run 限制仍适用。
- 本次集成记录提交仅更新三个切片的 spec/plan/acceptance，不再修改被测产品、测试、锁文件或配置。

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
| FR-001–004、SC-001/002 | 身份、显式依赖静态检查及展示/行操作合同 passed；既有未覆盖错误路径保留于下文 |
| FR-005/006、SC-003 | 父级加载回归、相关回归与最终差异 passed；范围外检查不作通过声明 |
| V-02 身份红灯 / V-03 绿灯 | 原结构 4 项有效红灯；提升后同测 4 passed |
| V-04/05 展示及行操作 | passed，完整直接测试 26 passed |
| V-06 父级回归 | passed，完整直接测试 34 passed |
| V-07 既有相关回归 | passed，3 files / 65 passed，退出 0 |
| V-08 最终差异 | passed，仅两个产品/测试路径及本规格目录；等价性、caller 与空白检查通过 |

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

## after-loading（T005，2026-12-01）

- 被测 HEAD `47f01cf5e` + 仅直接测试扩充；父级加载/搜索/批量/删除逻辑未改。cwd：`<worktree>/apps/screenpipe-app-tauri`。
- 命令：`PATH=/Users/pis/.bun/bin:$PATH bun run test:vitest components/chat/chat-history-view.test.tsx`；**退出 0，1 file / 34 passed**。临时日志 `/tmp/sdd137-t005-green.log`。
- 新增 8 项：迁移失败仍加载并呈现空态；reset 失败清空并在后续查询恢复；过期请求成功/失败均不提前结束新请求 loading；新结果已完成后旧成功不覆盖；自动化分页按原始 30 条推进 offset（过滤后仅 1 条）、append 保留已有行且阻止并发加载、tab 改变 offset 归零；append 失败保留行并停止分页；四种外部事件重载与卸载清监听。
- 分页仅在此测试文件局部 stub IntersectionObserver 触发真实 observer 回调，afterEach 恢复 globals；列表、搜索、事件均为合成 mock，无生产 I/O。
- 首轮 33 passed / 1 failed，退出 1，原因是测试将实际 Automations 标签写成 Scheduled；依据源码修正选择器，未改产品文案或业务。日志 `/tmp/sdd137-t005.log`。复跑中身份、展示、操作、加载全部通过，无 unhandled rejection。

## finalize（T006，2026-12-01）

- 被测 HEAD：`7e8f14d7b4a82d609674ad9a8fa7217d917737e6`；最终产品及测试内容与该提交相同，T006 仅更新本规格目录的状态、证据和两处 Markdown 行尾空白。
- V-07 cwd：`<worktree>/apps/screenpipe-app-tauri`；命令：`PATH=/Users/pis/.bun/bin:$PATH bun run test:vitest components/__tests__/chat-sidebar-archive-all.test.tsx components/__tests__/chat-sidebar-grouping.test.ts components/chat/archive-undo-toast.test.tsx`；**退出 0，3 files / 65 passed**。分组 58 项、撤销提示 4 项、批量归档 3 项；临时日志 `/tmp/sdd137-t006-regressions.log`。与 T005 的 34 项直接测试合计 99 项通过，分两次命令执行，不声称全仓测试通过或时序稳定性。
- V-08 在 worktree 根执行 `git diff --name-only 15687042cac103807721a52546581aa06b491ec3`，路径仅为 `apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx`、同目录 `chat-history-view.test.tsx` 和 `specs/137-chat-history-row-lift/` 内文档；未修改 caller、公共账本、依赖清单/锁文件、全局测试配置或主 checkout 的并行改动。
- `git diff --check 15687042cac103807721a52546581aa06b491ec3` **退出 0**。首次检查发现 research.md 两处 Markdown 行尾双空格，已去除；不改变研究决策或需求。
- 只读 `python3 -I` 静态比较 **退出 0**：Row 正文去空白后一致；父级移除原 Row 定义、将新调用归一为原 `<Row key={c.id} conv={c} />` 后逐字符一致；模块前缀仅搬移边界空行不同。逐项验证 16 个显式输入，`conv={c}`、其余为原同名依赖；父级 formatter、加载、批量、删除确认及 handler 内容保持原样。
- `git grep -n ChatHistoryView -- apps ':(exclude)*.test.*'` **退出 0**，唯一外部产品 caller 仍为 `app/(main)/home/page.tsx:70,1093`。对照 `git rev-parse 15687042cac103807721a52546581aa06b491ec3:apps/screenpipe-app-tauri/app/(main)/home/page.tsx` 与该路径的 `git hash-object`，caller blob 均为 `3b80a4771a7ec31a2eaec9c26e2ff67a7368820a`；提升后视图 blob 为 `14ef674c8ea01f1384da9903388b89ab88b08a3c`，属于预期改动。
- T006 提交前只有本规格目录五份收尾文档变更；不推送、不合并、不扩展其他候选。任务本地提交完成后以空的 `git status --short` 确认交付工作树干净。

## 验证限制

外部存储、store、Tauri event 等 I/O 使用合成 mock；保留真实 React/Radix 控件和离线 GTProvider。未跑全仓测试、完整类型检查、构建、浏览器/App、原生流程或真实用户数据/磁盘 I/O。既有归档/取消归档 metadata rejection 的未捕获路径未覆盖、未修复，也未通过全局错误抑制器制造通过。身份用例使用过滤器执行红绿判别，其余直接测试与相关回归均按完整文件执行；临时日志可能清理，关键命令、退出码和断言已保存在本文。本切片不承诺零重渲染、量化性能提升或 SDD039 整体完成。
