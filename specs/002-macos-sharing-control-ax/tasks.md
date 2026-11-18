# Tasks: macOS 分享控制识别的故障隔离

**Input**: 本目录 spec.md、plan.md、research.md、data-model.md、quickstart.md。  
**Prerequisites**: 先解决工作区同步阻塞，再按本轮实际授权实施；当前只获规划授权。  
**代码基线**: `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`；流程参考 `64b191af381fcc1ec8597c70d1081515f6e9408a`。

## Format & Evidence

所有任务初始未完成；不因规划已写而勾实施任务。每个任务包含文件、需求和证据边界。原生任务共享机器级队列；同文件/共享 cache 的改动顺序执行。不自动提交，不自动安装。

## Phase 1: 范围与前置条件

- [ ] T001 核对独立 worktree、最新 Master-2 与 `specs/002-macos-sharing-control-ax/` 编号；在能获准同步后更新到最新集成分支，重查相关代码差异，将实际 SHA/diff 写入本目录 spec.md、plan.md、acceptance.md；不移动其他 worktree 未提交资产，不覆盖 feature pointer。（全部 FR；当前 blocked）

## Phase 2: 受支持的窄测试入口

**Goal**: 两个采集 crate 可在同一机器锁与 sccache 下执行，旧 Tauri 命令不变。

- [ ] T002 在 `apps/screenpipe-app-tauri/scripts/native-build-queue.test.ts` 先添加 plan D1 的 `captureTestCommand` 断言：正确根 manifest、debug-dev、--lib、两个包；拒绝缺包、其他包、重复 -p、manifest/profile/target 覆盖及未知参数。运行 Bun 测试确认新用例修复前失败，证据写入 acceptance A1。（FR-005）
- [ ] T003 在 `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` 实现 `captureTestCommand` 与 `capture-test` 的 BuildMode/label/perform/CLI/usage，复用 `queue`、`localSccacheEnvironment` 和 `run`，限定参数合同与 plan D1 一致；不改原 `nativeTestCommand`。（FR-005）
- [ ] T004 在 `apps/screenpipe-app-tauri/package.json` 添加 `test:capture`，在 `docs/macos-dev-builds.md` 记录入口、范围、队列/cache blocked 行为；不复制第二套锁或 cache。（FR-005）
- [ ] T005 从应用目录运行 quickstart §2 的 Bun 测试及两个 --list，核对非零实际测试名称、退出码和系统队列日志，写入本目录 acceptance A1。队列/cache 不可用即停止，不裸 Cargo/Tauri 回退。（FR-005、SC-004）

## Phase 3: User Story 3 - 可信的交接证据 (Priority: P2)

**Goal**: 不让错误指标和过重结论影响后续验收。该低成本任务先于运行时修复，但不改变故事的产品优先级。  
**Independent Test**: plan D0 的逐项 diff 对照，无原生构建。  
**Dependencies**: 无运行时依赖；实施须有本轮对应授权。

- [ ] T006 [US3] 重读并修订原交接 `/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/screenpipe-macos-sck-consent-bug-handoff-2026-11-17.md` 与 `/tmp/screenpipe-macos-sck-consent-handoff-review-2026-11-17.md`：按 plan D0 修正 requireAlert、D producer 恢复、C 时间窗/去重、B 测试归属、417/418 行号及旧 Must fix 定级；保留历史而不宣称泄露或修复完成。文件缺失则在本目录 acceptance A7 记录仓内修订说明，不伪造原件。（FR-006）
- [ ] T007 [US3] 检查上述两份文档与本目录 acceptance A7：历史 PID/hash/日志不当作实时状态；可靠复查可恢复；D/E/性能升级条件明确；F 不被改成 verified。记录实际修订 diff 和检查结果。（FR-006、SC-005）

## Phase 4: User Story 2 - 可信分类与保护边界 (Priority: P1)

**Goal**: 完整无匹配、合法缺失、不完整和全局权限失败可以区分。  
**Independent Test**: marker 纯测试 + 真实 AX 原生状态对照；两者证据分开。  
**Dependencies**: T005；原生试验必须在已获对应实施授权的隔离环境。

- [ ] T008 [US2] 在 `crates/screenpipe-a11y/src/platform/macos.rs` 的 tests 添加 ignored `sharing_control_native_classification_eval`，对普通可见 AppKit、合法可选属性缺失与本轮合成进程暂停/恢复作真实读取；现有 `examples/macos_ax_fixture.swift` 只作局部 AX 对照，不能冒充可见 NSWindow/native ID 正例。只管理自己创建的进程，缺权限停止。（FR-001、004）
- [ ] T009 [US2] 通过 quickstart §3 的受队列入口运行 T008，记录 AXWindows/children/role/title/PID/native-ID 的实际状态映射于本目录 research.md 和 acceptance A2。无法区分合法缺失与读取错误时阻塞受影响语义，不用 None→Err 猜测。（FR-001、SC-003）
- [ ] T010 [US2] 在 `crates/screenpipe-a11y/src/platform/macos.rs` 为 plan D2 的精确 marker、非按钮不读 title、合法空值、role/title 错误传播增加失败测试并确认红灯；保留现有精确匹配用例。（FR-001、SC-003）
- [ ] T011 [US2] 在同一 a11y 文件实现 plan D2 的 `SharingControlError`、Display/Error 与分享控制专用读取；“cause 只保留 native error code 或固定类型错误，不输出属性值/窗口标题/上下文”。保持通用 get_string_attr，区分 PermissionUnavailable/Busy/Unavailable；同时适配 `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 唯一生产调用，使原整帧保护在局部隔离完成前仍成立。（FR-001、004）
- [ ] T012 [US2] 执行 quickstart §2 的 `screenpipe-a11y sharing_control` 专项与相关调用编译，更新 acceptance A2；真实系统 marker 正例没有环境时单独 not-run，不能用伪 title fixture 替代。（FR-001、004、SC-003）

## Phase 5: User Story 1 - 安全隔离、恢复与持续历史 (Priority: P1)

**Goal**: 一个 PID 的可隔离失败不会不必要地拖住其他新内容，目标像素仍被保护。  
**Independent Test**: 本地 cache/render 回归 + 两进程真实 AX + 隔离 App 新持久历史。  
**Dependencies**: T012；T009 原生语义闸门必须满足，不能带着未知映射放行。

- [ ] T013 [US1] 在 `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 提取 plan D3 的 `sharing_controls_with` 查询闭包，用本地 SharingControlCache 写 complete-hit 不查询、失败后重查、ID/PID 过滤的测试；这一步保持原行为，不重置全局 cache 影响并发测试。（FR-003）
- [ ] T014 [US1] 在同文件先写 plan D3 全套失败测试：A 失败 B 成功、同 PID 多 layer、before 失败 after 不重查、after 新失败/IDs 变化拒绝、下次成功恢复、policy Arc 改变、scene/identity 变化、原 false 不变 true、全局权限失败；确认旧实现失败并记录 acceptance A3。（FR-002、003、004）
- [ ] T015 [US1] 在同文件实现 `SharingControls`、`apply_sharing_controls` 和完整缓存的 policy 身份；“失败结果不命中成功缓存”“失败 PID 的全部 surface 保留并置 allowed=false”“下一次 prepare 必须重新查询”。不为失败 PID 调 restore_layer，旧正向 ID 不得让其黑罩 surface 被删除。（FR-002、003）
- [ ] T016 [US1] 在同文件把 before 失败集合带入 after；保留原始 scene/native/PID 校验，after 新失败或控制 IDs 变化拒绝旧 operations，按既有有限重试重建；修改 validate_scene_excluding 及全部 wrapper/调用者，使 title 判定包含当次 failed_pids，policy 更新仍失效。（FR-003、004）
- [ ] T017 [US1] 在同文件现有 PreparedFrame::render tests 添加实际像素用例，复用 solid_buffer/solid_rgba/layer_rect，覆盖旧失败-PID restore cache、重叠/半透明/Dock 与健康 cyan；执行 quickstart §2 两 crate suites，证明不仅 helper 布尔输出正确。（FR-002、003、004；acceptance A3）
- [ ] T018 [US1] 修改 `crates/screenpipe-screen/examples/privacy-fixture/macos.m` 与同目录 README，保留默认 pair/原输出参数/重建行为，新增独立 allowed/blocked 角色及健康序号变化；两个进程分别记录 PID，角色模式不能误运行 pair 的重建逻辑。（FR-002）
- [ ] T019 [US1] 在 `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 现有 tests 添加 ignored `sharing_control_isolated_pixel_eval`；同一队列下编译/启动本轮 fixture，只暂停/恢复自己创建且身份匹配的 target，退出前恢复。按 plan D4 / quickstart §3 先证明正常 target 可录；暂停后以 healthy 窗口移动使 scene cache 自然失效，确认真实 AX 错误，检查故障后新帧内存/重开JPEG全量零 magenta、cyan>100、三个不同健康序号，恢复后 target 再出现。旧帧标来源，不计新进度，写入 acceptance A4。（FR-001、002、004、SC-001、003）
- [ ] T020 [US1] 新增 `apps/screenpipe-app-tauri/e2e/macos-sharing-control.e2e.ts`，复用既有 E2E 合同而不调用会杀占用进程的启动路径；创建独立数据/结果目录，端口冲突停止，核对签名/权限/PID，真实故障阶段对应新截图序号、DB新ID/timestamp与历史查询，恢复后目标应用可再次形成新历史。按 quickstart §4 运行并保存精确参数和结果于 acceptance A5。（FR-002、003、004、SC-001、002）
- [ ] T021 [US1] 在 T020 的 E2E 场景中补齐窗口重叠/半透明、明确用户排除/Dock、policy变更、全局权限错误、首帧前失败、pause/resume和正常隔离实例重启；不能用生产 App 或真实数据作故障验证；缺少任何必要 lane 保留 blocked/not-run。（FR-003、004、SC-002、003；acceptance A5）
- [ ] T022 [US1] 对 T019/T020 同配置执行正常/故障/恢复各60秒测量，记录实际AX调用/耗时、prepare p50/p95、retry/timeout、新持久帧间隔、CPU/内存于 acceptance A6；默认与设备支持最高采样分别检查。超出既有预算如实 failed，不临时新增负缓存/冷却或降低精度。（FR-005、SC-004）

## Phase 6: 收尾与交付

- [ ] T023 在 `docs/TESTING.md` 添加本切片窄回归指针，核对本目录 spec.md、plan.md、tasks.md、acceptance.md 的全部 FR/SC 与实际代码一致；运行本地相关 eval 和 diff 检查，把精确命令、SHA、退出码、环境和剩余缺口写入 acceptance；未获授权不提交、合并、推送或安装。（全部 FR/SC）

## Dependencies & Execution Order

- 实施入口：T001 → T002–T005。T006–T007 是独立文档交付，可先完成而不宣布代码已修。
- 原生安全顺序：T008–T012 → T013–T017 → T018–T022 → T023。
- T009 的原生语义不明确时阻塞分类/隔离运行时放行；T019 或 T020 未通过时整体目标未完成。
- 只在 T005 后，文档 T006–T007 与原生分类 T008–T012 可由互不写相同文件的执行者并行；本任务未要求多代理，默认顺序执行。没有把同一 macos.rs 或系统队列任务标为 [P]。
- US1 依赖 US2 的分类合同；每个故事都有自己的验证结果，不能以 US3 文档通过替代前两者。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 / SC-003 / US2 | T008、T010、T011 | T009、T012、T019、T021 → A2/A4/A5 |
| FR-002 / SC-001 / US1 | T013–T020 | T017、T019、T020 → A3/A4/A5 |
| FR-003 / SC-002 / US1 | T013–T016、T020、T021 | T014、T017、T020、T021 → A3/A5 |
| FR-004 / US1、US2 | T011、T015、T016、T019–T021 | T012、T017、T019、T021 → A2/A3/A4/A5 |
| FR-005 / SC-004 | T002–T005、T022 | T005、T022 → A1/A6 |
| FR-006 / SC-005 / US3 | T006 | T007 → A7 |

## Blocked & Remaining Work

- T001：fast-forward 被自动审批分类器拒绝。没有更新分支或替代执行，规划文件可读，但开始代码实施前必须解决同步。
- T002–T023：均 not-run；本轮只获规划授权，未改应用/原生测试代码、未跑 fixture/构建/安装。
- 原生属性语义、真实分享控制正例、像素、新持久内容与热路径均尚无本轮通过证据。
- F 不在本任务列表中默认执行；下一次明确授权安装按 quickstart §6 验证新的 receipt，历史 receipt 不变。
- A/B 无重复实现任务；D/E/性能继续按 plan D0 的触发条件暂缓。
