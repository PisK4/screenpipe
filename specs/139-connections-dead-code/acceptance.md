# 验收记录：R09/139

**日期**：2026-12-01
**当前状态**：T001/T002 完成；T003 类别顺序集中与最终复验待执行。
**分支**：`feature/connections-dead-code`
**基线 SHA**：`15687042cac103807721a52546581aa06b491ec3`

## T001：范围、分析与基线

- 独立 worktree 开工时 clean，产品无未提交 diff。三个产品 blob 与 spec 一致：connections-section `bc066f2bd16eeb86303d5083b8ae13bbc5285fbe`、composio-card `3fc0bf8ea852ad732550bd742dbc8e3ffde5e53a`、constants `4f371f1bd73ff3f4d94e741253eda6ce70030b87`。
- initialConnected 全部七处命中为：类型一处、父级五处、测试一处；卡片函数不解构该 prop。composioConnected 仍用于多个 tile 状态和 useMemo 依赖，状态与 onChanged 必须保留。
- CATEGORY_ORDER 为容器内原 18 项数组；constants 注释要求跨文件同步。standalone chat 使用该模块的命名 import；只新增导出不改变它的调用。normalize 对未知非空类别保留规范化结果，不强制回退 Other。
- 需求检查表通过；4 FR、2 SC、3 个顺序任务覆盖 100%，analysis 无阻塞项。无 feature pointer/extensions。
- 安装命令 `bun install --frozen-lockfile --ignore-scripts`：exit 0，Bun 1.4.5，1638 packages installed；日志 `/tmp/sdd139-install.log`。锁文件与 package 未变，不重复安装。

以下命令 cwd 均为本 worktree 的 `apps/screenpipe-app-tauri`，PATH 加入 `/Users/pis/.bun/bin`。基线被测版本为上述 SHA，相关产品 diff 为空。

| 检查 | 精确命令 | 基线结果 | 日志 |
|---|---|---|---|
| 四文件回归 | `bun run test:vitest components/settings/__tests__/composio-card.test.tsx components/settings/__tests__/connection-descriptions.test.tsx components/settings/__tests__/integration-icon-keys.test.ts components/settings/__tests__/connection-credential-forms.test.tsx` | exit 0，4 files / 37 passed | `/tmp/sdd139-baseline-tests.log` |
| 常量模块 | `bun run test:vitest lib/constants/__tests__/connections-suggestions.test.ts` | exit 0，1 file / 20 passed | `/tmp/sdd139-baseline-categories.log` |
| 应用类型检查 | `bun run typecheck` | exit 0，脚本 `bun x tsc --noEmit` | `/tmp/sdd139-baseline-types.log` |

## T002：死计算与未消费 prop 删除

被测状态：HEAD `5eeecfed6459569a7f174be32e91219c54952c25` 上仅有本任务三个产品/测试文件的工作区差异。删除 connected 局部计算/失效注释、initialConnected 类型、父五处参数与测试一处参数，未改其他内容。

- 使用 `python3 -I` 读取基线三个文件，施加上述逐项唯一替换，断言与工作区全文相等：3/3 通过。新 blob：connections-section `6d9e39a3ed9292daebb833baf4f029446754febd`；composio-card `911aa3b489445292a148d759f7de0e125f48f119`；composio-card.test `9f305ff3e9032b4b4a3dea81f9c867de10883e8d`。
- initialConnected 无残留；composioConnected state、tile 读取、useMemo 依赖与 onChanged 活链保留；缓存、重试、loaded 及相邻 JSX 由全文等价断言覆盖，未做重排。
- 同上精确四文件回归命令：基线 exit 0 / 4 files / 37 passed → T002 改动后 exit 0 / 4 files / 37 passed；日志 `/tmp/sdd139-after-tests.log`。
- `bun run typecheck`：基线 exit 0 → T002 改动后 exit 0；日志 `/tmp/sdd139-after-types.log`。
- `git diff --check` 通过。测试未用 `-t` 过滤，四文件均完整执行。CATEGORY_ORDER 与常量测试仍为基线内容，进入 T003 后再改。

## 需求对应结果

| 需求/验收项 | 当前证据 | 状态 |
|---|---|---|
| FR-001/002 | T002 三文件精确删除、全部调用方同步、同口径回归与类型检查通过 | 完成 |
| FR-003 | 数组与 normalize 基线核对完成，搬移与测试待 T003 | 待执行 |
| FR-004、SC-001/002 | T002 活链与其余代码不变，回归/类型通过；最终等价和范围待 T003 | 部分完成 |

## 限制与 not-run

- 这是内部清理，基线原本通过，不强造故障红灯。
- 既有组件测试使用合成 fixture 与隔离的 HTTP/Tauri/凭据 I/O；常量测试执行真实纯函数，但不经过真实 ConnectionsSection 分组 UI。
- 数组逐项相同及比较器/normalize 原文保持是静态等价证据，不宣称真实分组交互运行验收。
- App/浏览器、原生构建与测试、真实 HTTP/OAuth/第三方凭据、设备/磁盘和全仓测试 not-run。typecheck 是全应用静态检查，不能替代这些运行证据。
- 只证明该局部 connected 计算无消费者并被删除，不证明整个项目遥测是否移除。
- 不推送、不合并，不改公共账本和主 checkout 的并行改动。临时日志可能被清理，关键版本、命令与结果长期保存在本文件。
