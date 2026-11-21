# 桌面验收 Findings 修复 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> 本会话直接执行用户已要求的修复，不再请求执行选择；上述 superpowers 执行技能未安装，遵守仓库 SDD、ponytail 与官方构建入口，不调用不存在的技能。

**Goal:** 修复经代码核实的 F-104、F-301、F-401、F-402，保留其余 finding 的决策与环境边界。

**Architecture:** 复用现有 GT 离线词典、VisionReason 和原生退出提示。所有改动隔离在 `fix/sdd-acceptance-findings`，不改采集循环、持久化时钟、退出执行器或生产数据。

**Tech Stack:** TypeScript、React、GT、Bun/Vitest、Rust、Tauri 官方原生构建队列。

**Spec:** `specs/023-acceptance-findings-repair/spec.md`

## Global Constraints

- 基线 `b9126e439fb1a189e0ec2c297eef4afa602931c8`。
- 不改采集循环、writer、权限、用户暂停、PII、磁盘保护、认证、迁移、设置格式及生产数据。
- 不安装替换或重启生产 App，不推送、合并或发布。commit 只在本轮 worktree 分支中创建。
- 原生不可用记 blocked，不接受裸 Cargo/Tauri 回退。

---

### Task 1: 中文缺译与活动错误调用（FR-001）

**Files:**
- Modify: `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`（手写翻译源）
- Modify: `apps/screenpipe-app-tauri/components/activity-ledger.tsx`（`noActivityMessage`、唯一调用点、callback 依赖）
- Test: `apps/screenpipe-app-tauri/scripts/i18n/local-catalog.test.ts`
- Test: `apps/screenpipe-app-tauri/components/activity-ledger.test.tsx`

**Interfaces:** 保留状态字符串及错误流程；`noActivityMessage(dataStatus, ui)` 的 `ui` 复用 `useGT()`，每个分支直接调用 `ui("English literal")`，不把用户/模型内容送入翻译器。

- [x] 先加词典期望及中文无数据错误回归，执行定向测试确认现状失败。
- [x] 把 `Reading this day’s timeline…` 改为“正在阅读当天的时间线……”；补齐隐私说明、Theme & text、Windows & overlays、Show/Hide activity details，以及五种活动无数据消息。
- [x] 在五个无数据分支调用翻译器：`return ui("There is not enough recorded activity in this range to generate a history yet.");`，调用处传 `ui` 并加入 callback 依赖。
- [x] 执行 `bun test scripts/i18n/`、`bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx components/settings/__tests__/display-section.sidebar-layout.test.tsx lib/i18n/runtime.test.tsx`；29 项与 72 项通过。
- [x] 执行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`；检查真实 source 提取、译文、占位符及 fallback。
- [x] 备用端口 browser mock 留前后截图；五种错误空态仅以组件测试与真实提取断言验证，不冒充截图证据。提交统一由 Task 3 收尾。

### Task 2: 锁屏暂停原因（FR-002）

**Files:**
- Modify/Test: `crates/screenpipe-engine/src/routes/health.rs`（`VisionReason`、分类函数及调用、既有 reason tests、时间戳注释）
- Modify/Test: `crates/screenpipe-engine/src/cli/status.rs`（原因呈现、既有 status tests）
- Modify/Test: `apps/screenpipe-app-tauri/src-tauri/src/health.rs`（暂停白名单及既有矩阵测试）

**Interfaces:** 新增稳定原因 `screen_locked`，`is_fault=false`、`instruction=None`；`classify_vision_reason_with_ocr` 显式接受一次采样的锁屏值。原有 test wrapper 传 false；production 的 frame-status 与 reason 使用同一次锁屏采样。

- [x] 增加锁屏/解锁、watcher true/false、明确禁用优先及 CLI 文本测试；桌面暂停矩阵加入 `screen_locked`。
- [x] 原因优先级：`vision_disabled` → `screen_locked` → 既有分类。不改变 frame_status、healthy 及任何采集指标。
- [x] CLI 为新原因放宽原来的 ok/disabled 隐藏条件，screen 行显示 paused；`any_capture_active` 不把锁屏的 frame_status=ok 当作活动屏幕采集，有活动音频时仍沿用原判定。回归断言无音频时的 not capturing / serving normally 顶层标签；桌面将其视为 intentional pause。
- [x] 执行 `cargo test -p screenpipe-engine --lib vision_reason_tests`、`cargo test -p screenpipe-engine --lib cli::status::tests`、`cargo test -p screenpipe-screen --lib metrics::tests` 与 `cargo test -p screenpipe-engine --lib vision_manager::monitor_watcher::tests`；仅 workspace crate 使用 Cargo，分别 12、12、17、27 项通过。
- [ ] **failed（既有问题，不属修复遗漏）**：`SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri health::tests` 完整筛选为 115 pass / 1 fail；旧 tooltip 长度断言失败。显式排除该项后 115 项通过，新增暂停矩阵通过；不把完整筛选勾为全绿。详情见 acceptance。
- [x] 验收记录明确：healthy 不等于新帧入库，锁屏实机复验保留 not-run。

### Task 3: 退出透明度（FR-003）

**Files:**
- Modify/Test: `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs`（`quit_message` 及纯状态函数、现有 tests）
- Modify: `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`
- Test: `apps/screenpipe-app-tauri/scripts/i18n/local-catalog.test.ts`

**Interfaces:** `quit_message_for_state(vision_on: bool, audio_on: bool, show_minimize: bool, keep_search: bool) -> String`。宿主函数读取已有设置，调用 `search_only::keep_after_quit`；`request_app_quit` 不变。

- [x] 增加全部屏幕/音频/最小化组合测试，keep=false 不含新句，keep=true 保留原句并追加说明。
- [x] 追加 `ui_text("screenpipe will keep running in the background so you can search saved history. Reopen the app to resume recording.")`，同步中文“screenpipe 将继续在后台运行，以便搜索已保存的历史记录。重新打开应用可恢复录制。”
- [x] 执行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri process_exit::tests`；单独筛选，6 项通过，含 16 种状态组合。首次双 TESTNAME 命令失败也记入 acceptance。
- [x] 重跑离线词典/提取、检查 diff 和源码 header。文案原生实机截图不以 mock 代替。
- [ ] 将所有 passed/failed/blocked/not-run 写入 `specs/023-acceptance-findings-repair/acceptance.md`，检查主 checkout 未被改动；按本轮有界切片提交，不合并、不推送。

## 自检

三个任务覆盖全部 FR/SC。F-101/F-105 的保留理由属于范围而非遗漏；既有原生失败单列，不计为通过。没有新增服务、依赖或配置。生成的 `.localization/`、`generated.json`、`node_modules`、原生 schemas 不入提交。
