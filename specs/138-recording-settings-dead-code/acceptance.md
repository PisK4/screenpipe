# 验收记录：C035/138

**日期**：2026-12-01
**当前状态**：T001/T002 完成；T003 复验待执行，尚未完成本切片产品验收。
**分支**：`feature/recording-settings-dead-code`
**基线 SHA**：`15687042cac103807721a52546581aa06b491ec3`
**基线产品 blob**：`893184135ac44656983112bee14ed814d2703a8a`

## T001：范围与前置条件

- 开工时独立工作区 clean；唯一产品白名单为 `apps/screenpipe-app-tauri/components/settings/recording-settings.tsx`。
- `git grep -n -E 'createWindowOptions|getFaviconUrl|createUrlOptions|isRefreshingSubscription|setIsRefreshingSubscription' -- apps/screenpipe-app-tauri`：本地 helper 只有定义/死链内部引用；其他 favicon 命中属于 `components/rewind/timeline/favicon-utils.tsx` 导出与其调用，保留。
- 文件内补核 `AppWindowMac|Globe|getAppIconUrl|formatCount`：前者 import、两个附属 helper 仅服务死链；Globe 另有活动 JSX 引用，保留。
- 无 feature pointer/extensions；静态前置解析正确；6 项需求/验收、3 任务覆盖 100%，详见 analysis.md。
- 依赖安装：在应用目录执行 `bun install --frozen-lockfile --ignore-scripts`，exit 0；1638 packages installed，Bun 1.4.5。锁文件与 package 未改。日志 `/tmp/sdd138-install.log`。

以下验证 cwd 均为本 worktree 的 `apps/screenpipe-app-tauri`，PATH 加入 `/Users/pis/.bun/bin`；产品代码尚无未提交 diff，被测版本为基线 SHA。

| 检查 | 精确命令 | 结果 | 日志 |
|---|---|---|---|
| 基线相关回归 | `bun run test:vitest components/settings/__tests__/settings-navigation.test.tsx lib/settings-sections.test.ts components/settings/settings-write-queue.test.ts` | passed：exit 0，3 files / 27 passed | `/tmp/sdd138-baseline-tests.log` |
| 基线应用类型检查 | `bun run typecheck` | passed：exit 0，脚本为 `bun x tsc --noEmit` | `/tmp/sdd138-baseline-types.log` |

## T002：精确删除

- 被改工作区基于 T001 提交 `bc0b196da`，仅产品白名单文件有代码差异；新 blob `ddf2457da0cb349c1160787cd802f5142e615a5a`。
- 静态核验命令通过 `python3 -I` 读取 `git show <基线>:<路径>`，精确去除两段封闭 helper、AppWindowMac import、loadUser 解构、闲置 state 与空 effect，再断言全文等于工作区文件；exit 0。
- 删除符号在该文件零残留；两个 `useSqlAutocomplete("window"/"url")` 各保留一次；其余源码逐字符一致，因此 Apply、flush、音频排除、重启及导出未改。
- `git diff --numstat`：产品 1 增 78 删（解构行替换计 1 增），净删 77 行；`git diff --check` exit 0。

## 需求对应结果

| 需求/验收项 | 证据 | 状态 |
|---|---|---|
| FR-001/002、SC-001 | 引用核对已完成，精确删除与全文比对待 T002 | 待执行 |
| FR-003/004、SC-002 | 基线回归/类型通过，改动后检查待 T003 | 待执行 |

## 限制与 not-run

- 本轮不是故障修复，不强造红→绿；基线回归本来通过。
- settings-navigation 测试 mock RecordingSettings，只验证导航；settings-write-queue 测试仅证明队列模块的串行耐久、失败/恢复合同，不能当作组件真实写入链证明。
- App/浏览器交互、原生构建/测试、真实设备、引擎 HTTP、真实录制/磁盘及全仓测试 not-run。typecheck 是全应用静态检查，不等于这些运行验证。
- 不修改公共账本，不 push、不 merge，不碰主 checkout 的并行改动。临时日志可被清理，关键结果保存在本文件。
