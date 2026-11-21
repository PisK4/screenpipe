# T002 — 路径重定位与基线差异清单

**产出任务**: T002（[P]，只读；不直接编辑 `acceptance.md`，由 T011 汇总）
**实施 HEAD**: `8faa3cb598e165ae290ea35b346a7e773b9ca4bc`
**规划基线**: `ae90fc63d19ea45a1c247cd04be1079a7f78d400`
**执行日期**: 2026-11-19

## 1. 基线与实施 HEAD 的提交差异

```text
$ git log --oneline ae90fc63d..HEAD
879f62cd8 docs(007): T001 建立实施证据骨架
8faa3cb59 docs(007): 收敛遥测/门禁退役规格，补齐企业面编译闭环
```

```text
$ git diff --name-only ae90fc63d HEAD -- apps/ crates/ packages/ docs/ .specify/ scripts/
（空输出）
```

**结论**：规划基线到实施 HEAD 之间**没有任何源码、构建脚本或既有文档改动**。两个提交都只新增 `specs/007-telemetry-gates-retirement/` 下的文档：

```text
A  specs/007-telemetry-gates-retirement/acceptance.md
A  specs/007-telemetry-gates-retirement/checklists/requirements.md
A  specs/007-telemetry-gates-retirement/contracts/local-diagnostics.md
A  specs/007-telemetry-gates-retirement/contracts/network-acceptance-matrix.md
A  specs/007-telemetry-gates-retirement/contracts/settings-and-state-retirement.md
A  specs/007-telemetry-gates-retirement/contracts/surface-changes.md
A  specs/007-telemetry-gates-retirement/data-model.md
A  specs/007-telemetry-gates-retirement/plan.md
A  specs/007-telemetry-gates-retirement/quickstart.md
A  specs/007-telemetry-gates-retirement/research.md
A  specs/007-telemetry-gates-retirement/review-plan-convergence.md
A  specs/007-telemetry-gates-retirement/spec.md
A  specs/007-telemetry-gates-retirement/tasks.md
```

因此 `plan.md` / `spec.md` 中引用的源码路径、行号与 `ae90fc63d` 观察到的完全一致：**无新增、无改名、无删除的源码文件**。

## 2. 路径存在性核查

对 `plan.md` 与 `spec.md` 中反引号内的 184 个路径样式片段做了存在性检查（自动提取 + 人工复核）。结果：

| 类别 | 数量 | 说明 |
|---|---|---|
| 存在的具体文件/目录 | 全部具体路径 | 见下方「关键路径核实」 |
| 通配符/模式（非具体路径，无需存在性） | 5 | `apps/screenpipe-app-tauri/components/**`、`apps/screenpipe-app-tauri/lib/analytics/**`、`docs/superpowers/plans/*`、`packages/sdk/session/telemetry*.js`、`specs/001-*` |

### 关键路径核实（桌面原生）

全部存在：`analytics.rs`、`startup_auth.rs`、`app_mode.rs`、`acquisition_handoff.rs`、`remote_support_logs.rs`、`feedback_upload.rs`、`feedback_redact.rs`、`data_sync.rs`、`sync.rs`、`remote_sync_commands.rs`、`local_edition.rs`、`enterprise/managed_settings.rs`、`enterprise_sync.rs`、`enterprise_policy.rs`、`windows_enterprise_takeover.rs`。

### 关键路径核实（engine / crates / packages）

全部存在：`crates/screenpipe-engine/src/{analytics.rs,telemetry_reporting.rs,telemetry_tasks.rs,telemetry_context.rs,resource_monitor.rs,sleep_monitor.rs,piggyback_telemetry.rs,sync_api.rs,archive.rs}`、`crates/screenpipe-engine/src/routes/{internal_telemetry.rs,data_sync_proxy.rs}`、`crates/screenpipe-connect/src/remote_sync.rs`、`crates/screenpipe-core/src/sync/`、`crates/screenpipe-config/src/recording.rs`、`packages/cli/screenpipe/lib/telemetry.js`、`packages/sdk/session/telemetry.js`、`packages/screenpipe-mcp/src/telemetry.ts`。

### 文档内路径的一个已知偏差

`tasks.md` T048 提到 `crates/screenpipe-engine/src/telemetry_context.rs`（存在），而 `spec.md` 模块清单也写 `telemetry_context.rs`（存在）。`tasks.md` T003 概述中的 `apps/screenpipe-app-tauri/src-tauri/src/analytics.rs`（存在）。**未发现 `plan.md`/`spec.md` 引用了不存在的具体源码路径**。

## 3. 行号漂移

基线未变，故 `plan.md` 中的行号提示（如 `server_core.rs:378/919/651-672/1148`、`main.rs:1642`、`store.rs:3205`）与当前 `HEAD` 一致，可直接作为起点；实施时仍按 T002 要求在改动前用 `rg` 重新定位确认。

## 4. 结论

- 无需调整任务边界或文件清单。
- 后续任务可直接按 `tasks.md` 的路径执行。

## 5. 限制

- 本任务为自动提取 + 人工抽样复核，非逐片段穷举（`--` 分隔的多路径写法、跨行引用可能未被正则捕获）；执行各方任务时会再做一次 `rg` 定位。
- 未核实 `spec.md`/`plan.md` 之外的文档（如 `research.md` 的源码引用）；这些只作背景。
