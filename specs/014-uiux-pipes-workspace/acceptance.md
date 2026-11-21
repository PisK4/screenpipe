# Acceptance: SDD 008 F6a Pipes 任务详情面板

## 状态

- 当前状态：Complete（T001–T005 已完成）
- 代码基线：`e4d8d7e5e3c77376e4307a2baef23bfffbfb10f4`
- 实际验收提交：`03e05d75c`（`feat(uiux): make Pipes task details collapsible`）
- 环境：独立 Git WorkTree `feature/uiux-pipes`；Chromium `dev:web` mock 使用合成 `daily-recap` 任务，不运行任务、不涉及真实令牌。

## 需求证据

| 要求 | 检查 | 结果 |
|---|---|---|
| FR-001–006 / SC-001–004 范围与基线 | 已核对 `spec.md`、`plan.md`、`tasks.md`，调用方、数据边界和测试映射一致 | passed（T001，文档检查） |
| FR-001–004 / SC-001–003 行为合同基线 | 定向 Vitest：`bun x vitest run --config vitest.config.ts components/settings/__tests__/pipe-detail-viewport.test.tsx` | expected-red：组件尚不存在，模块解析失败，0 tests；已写入可访问关系、子树保留、窄窗 Escape/焦点和选择打开合同 | passed（T002，先红后实现） |
| FR-001–006 / SC-001–002 面板行为 | 同上 | 3 项通过；开合后详情子树/草稿和选择保留；窄窗关闭按钮、Escape 和焦点返回通过；选择变化能打开详情 | passed（T003，实施后） |
| FR-003–004 / SC-003 宽窄视口 | `dev:web` 的 `/home?section=pipes&tab=my-pipes`；1440×900、1024×768、900×720、640×720 | 改前/改后使用同一 `ready` fixture、深色主题和浏览器缩放；宽屏并列/收起、窄窗浮层、按钮/Escape 关闭均可用。页面与 body 的 `scrollWidth` 在各视口均等于视口宽度；宽屏收起后列表宽度从 19rem 扩至 899px（1440）和 731px（1024）；窄窗开合后 `daily-recap` 仍选中，焦点回到显示按钮。 | passed（Chromium mock） |
| FR-006 / SC-004 类型 | `bun run typecheck` | `tsc --noEmit` 退出码 0 | passed（T003） |
| FR-001–006 / SC-001–004 相关回归 | 5 个定向测试文件，共 54 项 | 新面板、Pipes loading、刷新按钮、Provider 自动化和 stdout 清理回归均通过 | passed |
| FR-006 / SC-004 差异检查 | `git diff --check` | 退出码 0；未新增依赖、API、存储或执行副作用 | passed |
| FR-002–006 / SC-002–004 收敛复核 | 对照当前实现、调用方、已有任务、constitution 与 `plan.md` 定向核对 | Home 的 Pipes 分区和 Pipe Store 都沿用现有 `PipesSection`；选择、深链及 `fetchLogs`/`fetchExecutions` 仍由原处理器拥有；`runPipe` 和数据调用未移入面板；复用已有 React/Lucide，无新增依赖；无未满足的切片需求 | converged |
| FR-002、FR-005 / SC-002 选择与内容保留、无操作副作用 | 定向组件测试与源码调用边界检查 | pending |
| FR-003、FR-004 / SC-003 宽/窄布局、Escape、焦点与溢出 | 浏览器 mock 与指定视口截图 | pending |
| FR-006 / SC-004 类型、差异、依赖与原生边界 | 定向检查 | pending |

## 命令记录

| 命令/操作 | 退出码/结果 | 备注 |
|---|---:|---|
| `SPECIFY_FEATURE_DIRECTORY="$PWD/specs/014-uiux-pipes-workspace" SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks` | 0 | FEATURE_DIR 正确，tasks.md 可用。 |
| `git diff --check` | 0 | 规格与新增行为测试无空白错误。 |
| `bun x vitest run --config vitest.config.ts components/settings/__tests__/pipe-detail-viewport.test.tsx` | T002 退出码 1（预期）；T003 退出码 0 | 基线 0 项收集、模块不存在；实现后 3 项通过。 |
| `bun run typecheck` | 0 | T003 实现后类型检查通过。 |
| `bun x vitest run --config vitest.config.ts components/settings/__tests__/pipe-detail-viewport.test.tsx components/__tests__/pipes-load-state.test.ts components/__tests__/pipes-toolbar.test.tsx components/settings/__tests__/provider-automations-panel.test.tsx components/__tests__/clean-pipe-stdout.test.ts` | 0 | 5 个文件、54 项通过。 |
| `git diff --check` | 0 | 实现、测试与验收材料差异格式通过。 |
| 浏览器操作：选择 synthetic `daily-recap`，收起/展开；900px 用关闭按钮、640px 用 Escape 关闭 | passed | 1440×900、1024×768、900×720、640×720；深色主题。改前截图为 F5 合并基线 `e4d8d7e5e3c77376e4307a2baef23bfffbfb10f4`，改后为 `03e05d75c`。 |

## 视觉证据

改前与改后截图将使用相同的浏览器 mock 路由、合成 Pipes 数据、视口、主题与缩放，并保存于本 WorkTree 下 `specs/014-uiux-pipes-workspace/evidence/`。

- 改前：`evidence/before/`，4 张深色主题截图。
- 改后：`evidence/after/`，4 个视口各有收起与展开截图，共 8 张深色主题截图。
- 页面使用 `SCREENPIPE_WEB_SCENARIO=ready` 随 `bun run dev:web` 提供的合成 `daily-recap`；未触发 Run、开关、保存或其它任务副作用。
- 本轮仅检查深色主题；浅色主题未运行，不能据此确认双色主题无视觉回归。

## 未执行与限制

- Tauri/WebKit、真实 Pipe 执行及原生窗口行为：`not-run`，本切片不修改原生边界。
- 本地 Chromium mock 与组件测试不能证明真实服务端数据、执行或权限行为。
- 真实用户设置/令牌、Light theme 与真实 `daily-recap` 服务状态：`not-run`。

## 收敛结论

- F6a 范围的 spec、plan、tasks 与实现一致，未发现需追加的收敛任务。
- 浅色主题、Tauri/WebKit、原生窗口、真实服务任务执行和用户令牌未验；这些平台/服务能力没有被浏览器 mock 结果代替。
