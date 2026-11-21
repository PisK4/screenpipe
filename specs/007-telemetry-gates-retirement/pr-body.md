# 本地个人产品切割：遥测、商业门禁、企业托管与账号同步退役

> 本文件是 PR 正文草稿，仅写入本地 worktree；未提交 GitHub PR、未推送、未发布。

## 目标

让 screenpipe 的本地链路在没有产品账号的情况下完整可用：采集、持久存储、类型化查询、由用户自带 Provider 的内置 AI，以及 HTTP/CLI/MCP 访问，都工作在同一份可信数据之上。移除的只是统计/崩溃外发、官方日志与反馈上传、产品登录/资格/credits 门禁、企业托管和账号/远端同步；本地能力、隐私保护与单 writer 持久性不变。

## 改动范围

- **遥测与官方日志**：删除桌面 WebView/原生的 PostHog、Sentry、归因、qualified-value、客服日志轮询/签名上传与反馈任务链；移除 engine `/internal/telemetry`、`/api/logs`、download-handoff、referral。
- **产品门禁**：删除登录/entitlement/paywall/trial/credits/usage/checkout/推荐邀请与远端 flag/公告对本地启动、录制、历史、查询、快捷键、托盘和所选 Provider 的判定；`recording_access_policy`/`server_access_policy` 只保留本地判断。
- **企业托管**：删除 `enterprise.json`、license/ingest 变量、企业策略/心跳/上传/截图/恢复模块、`enterprise-*` 特性与相关设置入口。
- **账号同步**：删除 `data_sync`/`sync`、engine `/sync/*` 与 `/data-sync/*`、core sync 模块、MCP 同步工具、旧云归档、SSH/SFTP remote sync 及前端同步 UI；本地 memories/pipes/connections 保留。
- **本地产品**：保留采集与录制、本地 health/诊断/panic、时间线、Chat/摘要/建议/Workflow、BYOK/Connector/Composio、SecretStore、PII 释放、API/LAN 认证、单 writer、低盘与完整性保护。
- **依赖与绑定**：移除无消费者的 Sentry/PostHog 依赖与 `tauri-plugin-sentry-api`；`screenpipe-sync`/`screenpipe-telemetry-wire` 因 `screenpipe-gateway` 消费者保留；重新生成 `lib/utils/tauri.ts`。

## 范围外（单列，不宣称全仓已无相关代码）

- `crates/screenpipe-gateway`：服务端网关，依赖 `screenpipe-sync` 与 `screenpipe-telemetry-wire`，本轮保留。
- `packages/ai-gateway`：服务端 AI 网关，仍使用 Sentry，本轮保留。
- `crates/screenpipe-team-memory`：无消费者 crate，去留另定。
- 旧文档历史段、mintlify changelog 不改写。

## 破坏性变更

- CLI：移除 `sync`/`team`、`--sync-*` 与 `--disable-telemetry`（后者不再被接受）。
- HTTP：移除 `/sync/*`、`/data-sync/*`、`/archive/*`、`/internal/telemetry`、`/api/logs`；`include_cloud` 不再支持。
- MCP：移除同步类工具（工具表 32 项）与 team 配置。
- SDK：移除 `telemetry` 选项、相关环境变量与 Sentry 接线；Rust 桥接签名随之变化。
- Tauri 命令/事件与设置页：删除企业、同步、商业状态相关命令、事件与入口；绑定已更新。

## 本地验证（最终代码版本 `d95be6cfc`）

完整命令、退出码、用例数、fixture 与证据位置见 `specs/007-telemetry-gates-retirement/acceptance.md` §24；任务级证据见同文件各节与 `evidence/`。**整体验收未通过：68/69 任务勾选，T063 因真实录制与部分可视证据 blocked 保持未勾选。**

| 验证面 | 命令 | 结果 |
| --- | --- | --- |
| 前端 | `cd apps/screenpipe-app-tauri && bun run test`；`bun run test:bun`；`bun run typecheck` | vitest **6125 passed / 1 failed / 1 skipped**（1 例时区相关既有失败，整条命令 exit 1，`&&` 后的 bun 子套件未运行，故单独执行）；`test:bun` **416 pass / 0 fail / 35 files**；typecheck **0** |
| 原生整包 | `bun run test:tauri` | **1109 passed / 4 failed / 12 ignored**（3 例既有断言 + 1 例顺序 flaky；详见 §24.2） |
| 计划过滤器 | `bun run test:tauri <filter>`（15 项） | `feedback` 7、`diagnostic` 37、`store` 106、`notifications` 106、`recording` 70、`activity_history` 31、`storage_migration` 9、`search_only` 8、`first_run_summary` 5、`sync` 7；`analytics`/`remote_support_logs`/`acquisition_handoff`/`enterprise`/`data_sync` 0 命中，已由整包覆盖 |
| 引擎/配置 | `cargo test -p screenpipe-engine`；`cargo test -p screenpipe-config` | engine **1690 passed / 10 ignored**，另有 1 例 ffmpeg 9 `-vsync` 环境失败；config **50** |
| 旧数据/热路径 | `screenpipe-storage verify /tmp/sp007-t061/data/storage`；`cargo test -p screenpipe-db write_queue` | `{"verified":true}`；**39 passed / 170 filtered** |
| CLI wrapper | `bun test packages/cli/screenpipe/lib` | **3 pass / 0 fail** |
| SDK | `cd packages/sdk && bun run test && bun run test:rust`；`cargo check -p screenpipe-tauri`；示例编译 | Node **55 pass / 0 fail / 29 skipped**；根包 `--lib` 0 tests；桥接 check **0**；示例 **1 pass** |
| MCP | `cd packages/screenpipe-mcp && bun run test && bun run typecheck` | **155 tests / 25 files passed**；typecheck **0** |
| 网络矩阵 | 受控端点 + 代理 sink + `lsof`（`tcpdump` 无 root，blocked） | 禁止面运行时 **0**；允许面分类见 acceptance §17 |
| 兼容/依赖 | `bun run typecheck`；`cargo check -p screenpipe-engine --all-targets`；`cargo metadata --no-deps`；`cargo tree ...`；`bun run bindings:check` | 全部 **0**；网关依赖与 sync 唯一消费者符合预期；bindings **1 passed** |
| 首启 E2E | `SCREENPIPE_E2E_SEED=search-fixture ... bun run test:e2e -- --spec e2e/specs/first-run-local-edition.spec.ts` | **3 passing / 0 failing**，但仅覆盖门禁、BYOK 与 UI 旅程；真实录制/权限页/原生时间线可视证据 blocked，**T063 未勾选**（§23） |

### failed / blocked / not-run（保留，未宣称整轮全绿）

- 前端 1 例时区相关失败；engine 1 例 ffmpeg 9 `-vsync` 失败；原生 health/skills/workflow_video 3 例既有断言失败；updates/disk_usage 2 例 flaky（复跑通过）。
- `tcpdump` 需 root：network 捕获记 blocked，已用等价手段覆盖。
- 真实屏幕采集（宿主锁屏）、权限页与原生时间线可视截图：blocked；Windows/Linux：not-run。因此 **T063 保持未勾选，整体验收未通过（68/69）**。T063 的 Provider 目的地只证明所选本地 mock 收到 1 次请求；全量六类入口的目的地由 T062 覆盖。
- 旧 onboarding E2E（`onboarding-first-run.spec.ts`、`onboarding-redirect.spec.ts`）仍是 stale test，failed；001 回归相关 6 文件 79 tests 已单独补跑并通过（`ai-presets.test.tsx` 已不存在）。
- T063 截图来自 T064 依赖删除/绑定注释更新前的 e2e 构建，重跑首启时需刷新；测试进程曾以真实 `~/.screenpipe/pi-title` 为 Pi sidecar cwd，复核该目录未见新增文件（不排除既有文件被修改或写入其他路径），不能据此宣称测试完全隔离。
- 详见 `acceptance.md` §21、§23、§24.2、§25。

## 证据

- `specs/007-telemetry-gates-retirement/acceptance.md`（§1–§25）
- `specs/007-telemetry-gates-retirement/evidence/`（T002–T010、T066、T063 截图）
- `specs/007-telemetry-gates-retirement/tasks.md`（68/69 任务勾选，T063 未勾选；31/31 需求映射）

## 发布边界

本 PR 只包含源码与证据；不写 `latest.json`/`beta/latest.json`/`enterprise/published.json`，不打 `app-v*`/`app-beta-v*` tag，不创建 release，不批准 `app-publication`。发布仍是管理后台中的人工操作。