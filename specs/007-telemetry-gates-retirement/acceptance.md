# Acceptance: 本地个人产品切割 — 统计/日志/门禁退役、企业托管与账号同步移除

<!-- T001 建立的实施证据骨架。任务勾选不等于 FR/SC 验收通过；failed、blocked、not-run 保持原状，不预填任何通过结果。 -->

**创建日期**: 2026-11-19
**证据锚点**: 本文件是全轮唯一证据入口；各 Task 完成后把实际命令、退出状态、用例数、fixture 与环境写入对应小节。
**状态**: 骨架已建立，T001 之外无任何执行记录。T001–T065 全部未完成。

## 1. 实施环境与基线

### 1.1 Checkout 与版本

| 项目 | 实际值 | 说明 |
|---|---|---|
| 实施 worktree | `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/local-product-cut` | 从主 checkout 的 `Master-2` 新建，未在主 checkout 实施 |
| 分支 | `feature/local-product-cut` | |
| HEAD | `8faa3cb598e165ae290ea35b346a7e773b9ca4bc` | worktree 创建时与主 checkout `Master-2` 同点；工作区干净（`git status --porcelain` 为空） |
| 工作区未提交 diff | 无 | worktree 内初始干净 |
| 代码基线（规划） | `ae90fc63d19ea45a1c247cd04be1079a7f78d400` | 与实施 HEAD 的差异由 T002 记录 |
| 源码事实来源 | `14ea890dc43d45e0c4fb915ac1de60944f239783` | 审计行号只作线索，不当作当前行为证明 |
| Bun | `1.4.4` | |
| Node | `v24.19.0` | |
| Cargo / Rustc | `1.94.0`（`/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin/`） | `rust-toolchain.toml` 固定 channel `1.94.0`；`cargo`/`rustc` 不在默认 `PATH`，需用 `rustup which cargo` 或上述绝对路径 |
| Git | `2.55.0` | |
| macOS | `27.0.1`（Build `26A434`，Darwin `27.0.0`） | |
| 原生构建队列 | 队列目录 `~/Library/Caches/screenpipe/native-build-queue/` 存在（`build.lock` 空闲、无 `owner.json` 占用）；`sccache 0.19.0` 在 `/opt/homebrew/bin/sccache`，`--show-stats` 统计全 0 | **仅为静态发现**：本任务未启动任何原生构建，不能据此声称"队列/缓存已验证可用"；首个原生任务执行时以 `bun run build:tauri:status` 与构建输出为准，不可用即 blocked |

### 1.2 主 checkout 的 001 在途改动（只读快照，不 stage、不改写）

T001 创建本文件时，主 checkout（`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe`，`Master-2@8faa3cb59`）存在以下未提交/未跟踪改动，全部归属 001 线程或其他会话，本轮只读、不 stage、不改写：

```text
 M .gitignore
 M docs/superpowers/plans/2026-11-17-provider-stage1-reevaluation.md
 M specs/001-local-ai-provider-defaults/contracts/analysis-errors.md
 M specs/001-local-ai-provider-defaults/contracts/desktop-provider-dispatch.md
 M specs/001-local-ai-provider-defaults/contracts/preset-settings-and-selection.md
 M specs/001-local-ai-provider-defaults/data-model.md
 M specs/001-local-ai-provider-defaults/plan.md
 M specs/001-local-ai-provider-defaults/quickstart.md
 M specs/001-local-ai-provider-defaults/research.md
 M specs/001-local-ai-provider-defaults/review-stage1.md
 M specs/001-local-ai-provider-defaults/spec.md
 M specs/001-local-ai-provider-defaults/tasks.md
?? .archify/explainer-minecontext-competitive-20261119-181942/
?? docs/superpowers/plans/2026-11-17-provider-stage1-implementation.md
?? specs/001-local-ai-provider-defaults/acceptance.md
?? specs/001-local-ai-provider-defaults/fixtures/
```

本 worktree 内没有这些改动；001 的已提交状态见其 `tasks.md` 与 `acceptance.md`（其上共 3 项已勾选），交集核对归 T009。

## 2. 宪章 III：过渡与恢复方案

本轮的过渡与恢复决定（不是偏离，而是本轮的具体做法）：

- **过渡**：退休功能的数据不转换、不导入；既有录制、SQLite 记录、媒体、日志与凭据原样保留；旧配置文件保持宽读（不得引入 `deny_unknown_fields`）；外部调用方按破坏性变更说明逐项调整——旧 `--disable-telemetry` 标志、SDK `telemetry` 选项、MCP 同步工具、HTTP 同步路由、Tauri 命令将不存在，而不是 no-op。
- **不可逆边界**：字段与命令删除后不做兼容窗口、不写 tombstone、不写迁移标记、不写键过滤/清理代码。`SettingsStore.extra` 为 `#[serde(flatten)]` 且保存时整体序列化，已删键可能残留或被回写——验收只要求"加载成功、无消费者、无请求"，不要求键消失。
- **恢复**：回退代码版本即恢复旧功能；旧发送器会随之恢复，操作者需自行评估出站风险。因此代码中不保留兼容钩子或迁移开关。

## 3. U0 清单

`<待填：T002–T005、T010 各自产出的独立清单路径；T011 汇总结论。三张删除清单（遥测 T/D、企业 S07、同步 S01–S08）、范围外消费者结论（T006）、宽读现状（T007）、本地版行为（T008）、本地日志入口与遥测持久化事实（T010）。未取得清单不得开始删代码。>`

## 4. 前端

`<未运行：T031 写入 T026–T030 的实际命令、退出状态、用例数、浏览器 mock/WebView 冷启动与设置/引导/时间线/Chat 冒烟、改前改后证据。>`

## 5. 原生（桌面 Tauri/Rust）

`<未运行：T025/T034/T038/T046/T049/T051/T057 写入各 `bun run test:tauri <filter>` 的实际过滤、命中数、退出状态；过滤器 0 项须改跑整包并记录计数。含启动/panic/health 冒烟与 Sentry 初始化核对。>`

## 6. engine（独立 engine / CLI）

`<未运行：T022 写入 `cargo test -p screenpipe-engine`、`-p screenpipe-config` 结果，`test:tauri analytics` 桌面编译门，含 `analytics_enabled: true` 旧配置冷启动宽读、`/health`、无待上报任务。>`

## 7. CLI wrapper（npm 包）

`<未运行：T012/T015 写入 `bun test packages/cli/screenpipe/lib` 命令与测试计数（要求 > 0），安装脚本 Windows/Unix 分支核对结论。>`

## 8. SDK

`<未运行：T013/T015 写入 `cd packages/sdk && bun run test && bun run test:rust` 与 `cargo check -p screenpipe-tauri` 结果；`skip` 记 skip，不记通过；Rust 桥接签名变更列入破坏性清单。>`

## 9. MCP

`<未运行：T014/T015、T056/T057 写入 `cd packages/screenpipe-mcp && bun run test && bun run typecheck` 结果，stdio/HTTP 宿主冒烟，同步工具不存在的验证。>`

## 10. 客服反馈

`<未运行：T032–T034 写入 `test:tauri remote_support_logs`、`feedback`、`diagnostic` 的实际过滤与命中数，旧请求/任务/重启 fixture 不轮询不上传的结论，本地日志目录可访问性。>`

## 11. acquisition 与策略

`<未运行：T035–T038 写入 `test:tauri acquisition_handoff`、`store`、`notifications` 结果；含旧策略 store 与 last-good/prev 快照启动加载、本地 `/notify` 可用性。>`

## 12. 门禁（产品登录/商业状态）

`<未运行：T039–T046 写入 `test:tauri recording`、`activity_history`、`storage_migration`、`search_only`、`first_run_summary`、`notifications` 结果与 `bun run test && bun run typecheck`；无账号/零 credits/旧 pause fixture 冷启动结论。只认领 SC-002 的本地可用部分。>`

## 13. 企业

`<未运行：T047–T051 写入 `test:tauri enterprise` 的实际过滤与命中数，残留 `enterprise.json`/license ingest env fixture 启动结论、`rg` 残留清单、绑定一致性。>`

## 14. 同步

`<未运行：T052–T057 写入 `cargo test -p screenpipe-engine && -p screenpipe-core && -p screenpipe-connect`、`test:tauri data_sync`/`sync`、前端测试与 MCP 测试；旧 token/设备/队列 fixture 启动结论、路由与工具不存在的验证。>`

## 15. 旧数据与宽读

`<未运行：T007 记录宽读静态结论；T061 写入临时数据目录 fixture 的五条加载路径、既有记录与媒体保留、SQLite `PRAGMA integrity_check`、媒体哈希对比。>`

## 16. 热路径与持久写入

`<未运行：T061 写入后台处理失败注入、积压/慢 IO 模拟、重启恢复的断言结果，以及受影响路径的 CPU/内存/写入量测量方法与基线对照。无法注入记 blocked，不以"保护不变"代替。>`

## 17. 网络矩阵

`<未运行：T062 按 contracts/network-acceptance-matrix.md 写入代码级清单、受控端点断言、运行时捕获（包捕获或等价手段）；按目的地/用途分类；阻断只记 blocked。>`

## 18. 兼容与依赖

`<未运行：T059/T060 写入 no-op/占位残留检查、绑定一致性、依赖树复查（`cargo tree`、各 `package.json`）、破坏性变更清单（`--disable-telemetry`、MCP 工具表、Rust SDK 签名）与构建/安装文档更新。>`

## 19. 001/006 协调

`<未运行：T009 写入与 001 在途改动、006 浏览器 mock 的只读比对结论与协调阻塞；T065 复核未覆盖/改写其工作（SC-008）。>`

## 20. 范围外残留

`<待填：T006/T058/T065 单列 `crates/screenpipe-gateway`、`packages/ai-gateway` 等范围外服务端保留的遥测/同步代码，不据此宣称全仓已无相关代码。>`

## 21. Blocked & Remaining Work

- 本轮 T001 之外的执行记录为空；`acceptance.md` 由 T001 创建。
- 平台证据（Windows/Linux）无官方队列环境时 static-only + blocked/not-run。
- 网络运行时证据需权限或工具不可用时 not-run/blocked。