# Tasks: macOS 安装交接单次启动

**Input**: `specs/003-macos-install-single-launch/` 的 spec 与 plan。
**Prerequisites**: `spec.md`、`plan.md`。
**代码基线**: `9bd43b6d5d86c74d7fad4e824b6722838153dfda`

## Phase 1: 前置核对

- [x] T001 核对 `install-local-macos.ts`、`process_exit.rs`、`manual_handoff/macos.rs` 与 `docs/macos-dev-builds.md` 的调用方和现有测试，结果已写入 plan.md。

## Phase 2: User Story 1 - 只启动一个替代实例 (P1)

**Goal**: FR-001 至 FR-005。
**Independent Test**: 隔离子进程与纯决策测试，不触碰当前录制。

- [x] T002 [US1] 在 `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` 增加进程状态分类、进程枚举与结构化兜底决策，替换 `processStamp`/`shouldRelaunchThroughLaunchServices` 调用，对应 FR-001/003。
- [x] T003 [US1] 在同一文件按 PID 重置帧基线，保证连续增长属于同一进程，对应 FR-004。
- [x] T004 [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs` 让 helper 超时取消 `exec` 并写诊断，更新注释说明中文，对应 FR-002。
- [x] T005 [US1] 更新 `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts`：解析/决策真值、真实 helper 子进程与慢启动场景，替换旧的真值表测试，对应 SC-001/003。
- [x] T006 [US1] 在 `process_exit.rs` 测试模块新增真实 helper 超时取消用例（临时数据目录），保留原参数传递用例，对应 SC-002。

## Phase 3: 收尾与交付

- [x] T007 更新 `docs/macos-dev-builds.md` 安装替换步骤的兜底与失败语义。
- [x] T008 运行 `bun test scripts/install-local-macos.test.ts` 与 TypeScript 检查，记录结果到 acceptance.md。
- [x] T009 通过官方入口运行 `bun run test:tauri process_exit::tests`；队列或缓存不可用则记录 blocked，不裸跑 cargo。
- [x] T010 复核 spec、plan、tasks 与实现一致，填写 acceptance.md 的实际结果、限制与 not-run 项。

## Dependencies & Execution Order

T001 已完成核对。T002 先于 T003/T005；T004 可与 T002 并行（不同文件）；T005 依赖 T002；T006 依赖 T004；T007–T010 在代码稳定后。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001、FR-003、SC-001、SC-003 | T002、T005 | T008 → acceptance.md |
| FR-002、SC-002 | T004、T006 | T009 → acceptance.md |
| FR-004 | T003、T005 | T008 → acceptance.md |
| FR-005 | T001、T007、T010 | T009/T010 → acceptance.md |

## Blocked & Remaining Work

真实安装替换、系统授权日志和回滚演练本轮 not-run：当前 App 正在健康采集，不为此重装或重启。旧 helper 兼容窗口由安装脚本侧守卫覆盖，待下一次用户授权的真实安装验证。