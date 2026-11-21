# F4 实际验收记录

## 当前状态

- 切片：SDD 008 F4 活动与回看
- WorkTree：`feature/uiux-activity-rewind`
- 基线：`3a7f3410f3e97691462db8b107eab3242e28e5d3`
- WorkTree 分支：`feature/uiux-activity-rewind`。
- 状态：已完成；T001–T006 均已完成。
- Task 提交：T001 `e3e77982c`、T002 `264ccb2c2`、T003 `37470c419`、T004 `15355fc3d`、T005 `b2929ab81`、T006 `99e463319`。

## 证据

| 需求/场景 | 检查 | 环境与版本 | 结果 | 证据和限制 |
|---|---|---|---|---|
| FR-001/002，SC-001 | `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx` | jsdom 合成活动历史 | passed；1 文件、62 项通过，退出码 0 | 覆盖选择、收起/恢复、切换与详情内容 |
| FR-003，SC-002 | 同上；`bun run typecheck` | jsdom 窄窗 matchMedia、TypeScript | passed；62 项通过；类型检查退出码 0 | 覆盖 Dialog 开关、关闭按钮、Escape、焦点归还与页面宽度 |
| FR-001–004，SC-001–003 | `bun run dev:web` 浏览器 mock 走查 | 合成数据；1440×900、1024×768、900×720、640×720；亮/暗主题 | passed；字体加载完成后截取 16 张图 | 改前/改后同条件截图见 `evidence/`；不代表 Tauri/WebKit 实机 |
| FR-004，SC-003 | `git diff --check`；检查组件调用方、diff 与时间线宿主路径 | 当前 WorkTree 源码 | passed；退出码 0 | 未修改 `home/page.tsx`、`components/rewind/`、`native-timeline.tsx` 或窗口/命令/数据/API/权限/设置 |

### T002 测试先行记录

- 已新增桌面选择/详情收起恢复/切换测试。T002 基线下运行 `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx`：60 项通过、1 项预期失败；失败点为待 T003 实现的活动选择开关尚不存在。T003 实现后同命令 61 项通过（1 文件，退出码 0）；`bun run typecheck` 通过（退出码 0）。
- T003 初次验证曾观察到详情重复渲染图标的异步 act 提示；T004 将详情证据改用已有 `ActivityHistoryEntry.evidence` 渲染，避免开合重复创建图标组件并发起图标请求。最终相关测试输出无该提示。
- T002 测试 Task 提交：`264ccb2c2`。
- T003：桌面选择和详情显示所选活动、摘要、证据、现有 Make skill/Chat 动作；关闭后可恢复同一选择；列表仍保留时间线/Make skill/Chat 路径。组件测试和类型检查通过，见 T003 对应提交。

### T004 窄窗详情验收

- `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx`：1 个测试文件、62 项通过，退出码 0。新增窄窗 Dialog 测试覆盖选择打开、关闭按钮、Escape、焦点返回页头开关、选中记录保留，以及开合前后 API 调用数不变。
- `bun run typecheck`：退出码 0。
- T004 提交：`15355fc3d`。

### T005 视觉与回归验收

- 截图全部保存于 `evidence/`。`before-activity-<宽>x<高>-<主题>.png` 与对应 `after-activity-...png` 使用相同合成活动场景、视口、主题、浏览器缩放和字体就绪条件。
- `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx`：1 个文件、62 项通过，退出码 0。
- `bun run typecheck`：退出码 0。
- `git diff --check`：退出码 0。
- 浏览器 mock 操作覆盖桌面详情选中/收起/恢复、窄窗浮层及四个指定视口的横向溢出检查；截图记录为 1440×900、1024×768、900×720、640×720，各亮/暗主题和改前/改后共 16 张。
- 限制：截图来自 Chromium `dev:web` mock 与虚构数据；不证明 Tauri/WebKit、原生时间线坐标、OS 权限或真实用户数据行为。
- T005 提交：`b2929ab81`。

### T006 范围与交付核对

- `git diff --name-only 3a7f3410f3e97691462db8b107eab3242e28e5d3..HEAD` 确认仅修改活动历史组件、组件测试及 F4 规格/验收/截图；未触及 Activity API、查询参数、数据模型、权限、设置、时间线/画布源码或原生窗口。
- Home 中 `ActivityLedger` 的唯一调用方及原有 `onOpenArtifact` 回调保持不变；详情消费当前已加载的活动、摘要和证据。
- WorkTree 从完整基线 `3a7f3410f3e97691462db8b107eab3242e28e5d3` 延伸，包含 SDD 008 当前 `Master-2` 提交；本轮改动限于 F4 切片。
- 已将总任务 `specs/008-uiux-design-system-refresh/tasks.md` 的 T011 标记完成，并在该任务及总清单状态中链接本验收记录。
- 原生 Tauri/WebKit、Windows/Linux、真实时间线子窗口与真实录制为 not-run；React mock 和静态范围核对不覆盖平台行为。
- T006 关闭切片与更新总任务提交：`99e463319`。

## 未运行的平台与风险

- Tauri/WebKit 原生 App、Windows/Linux 原生 App、真实录制/用户数据：not-run；本次只变更 React 活动历史 UI，未触及原生时间线宿主。
