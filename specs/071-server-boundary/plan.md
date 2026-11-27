# Implementation Plan: 控制服务器 Origin/Host 边界职责归位

**Branch**: `feature/refactor-071-server-boundary` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/071-server-boundary/spec.md`
**代码基线**: `9d42e0dc2966cb5279a2bebea8ccf02c85a47606`；尚无产品 diff。

## Summary

把 `apps/screenpipe-app-tauri/src-tauri/src/server.rs` 的控制边界生产块（215-335 行）与 11 项测试及 `origin`/`guarded_router`/`guarded_request` helper 逐字迁入新的私有 `server/boundary.rs`；仅把 `with_control_server_boundary` 改为 `pub(super)`，父模块只新增 `mod boundary;` 与私有 `use boundary::with_control_server_boundary;`。路由表、handler、`ServerState`/`ApiResponse`、命令集合与 TS 绑定零改动；父文件保留 9 项测试（macOS 可运行 8 项）。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/src-tauri/src/server.rs` 与新增 `server/boundary.rs`。
- **语言与依赖**：现有 Rust/Tauri crate；无新增依赖。`src-tauri` 不在 workspace，测试只走 `bun run test:tauri`（`scripts/native-build-queue.ts test`）封装。
- **Interface**：子模块唯一对外符号是 `pub(super) fn with_control_server_boundary<S>(app: Router<S>) -> Router<S>`；父模块私有 `use` 让 `run_server` 调用不变，macOS app-icon 测试改走 `super::boundary::with_control_server_boundary`。零新增顶层 `pub`。
- **测试边界**：源文件 20 项测试声明（边界 11 + 父 9），其中 `focus_handoff_is_case_insensitive_on_windows` 为 Windows-only；macOS 运行集合 before 19 项（11 + 8），after `server::tests` 8 + `server::boundary::tests` 11。macOS-only `app_icon_route_ignores_path_and_rejects_bad_names` 留在父测试并真实查 Safari 图标。
- **隔离**：测试只用 Axum 内存 Router、合成请求、fake home/临时目录；不启动 App、不监听真实控制端口。
- **运行环境**：stable rustc/cargo 1.98 置于 `PATH`；`CARGO_NET_OFFLINE=true`；`ORT_LIB_PATH` 指向本机缓存静态库；机器级队列必须 idle。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec 固定 SHA 与两个产品路径；只做行为保持的本地重构与逐 Task 提交 |
| 复用/兼容/恢复 | 原文归位；`pub(super)` 仅供父模块调用；不加 trait/wrapper/配置；路由/命令/caller 不变 |
| 录制/单writer/隐私/资源 | 本片只移动控制面安全边界代码位置，不改绑定、端口、CORS 或授权语义 |
| 本地 eval/平台 | 项目原生测试封装 + 机器级队列；合成 Router fixture；真实 App 未触碰 |
| 需求/任务/验收 | T001 冻结 20 个声明/19 个 macOS 运行全名与全文目标；T002 同组 after 11+8、bindings check；局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/071-server-boundary/` 仅 spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py 与 evidence。无数据模型或外部合同，不生成空壳。

### Source Code

| 路径 | 操作 | 影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/src-tauri/src/server.rs` | 删除生产块与 11 项测试/helpers；调整 import；加私有声明与 `use` | 1379 → 1058 行；49826 → 38887 字节；blob 见 manifest |
| `apps/screenpipe-app-tauri/src-tauri/src/server/boundary.rs` | 新增 | 358 行 / 11894 字节；一个 `pub(super)`、零 `pub` |

## Implementation & Dependencies

### 结构判断与替代

控制边界对外只有一个 `with_control_server_boundary` 接口，内部承载 Origin/Host 策略、CORS 层序与 11 项测试，是独立的深 Module；路由表与 handler 是另一个组合 job。拆成私有子模块是 Locality 收益，便于安全评审。拒绝的替代：把路由或 handler 一起搬会扩大切片；把边界做成可配置/按路由注入是新增接口；新增 trait 或测试钩子不必要。

### T001：冻结合同与全文目标

- `self-check`：marker 唯一、生产块与两段测试切片非空、父/子预期可生成、子模块恰 11 项测试、父模块恰 9 项、子模块仅一个 `pub(super)`、父 import 编辑可定位。
- 探针：`bun run test:tauri server::tests -- --list`，要求恰 19 个 macOS 运行全名，与 runner 静态提取的 11 项迁移 + 8 项父测试集合一致。
- 正式 `before`：同封装运行 `server::tests`，要求 19 项通过、0 failed/0 ignored；审计日志只统计非零 `running N tests` 段。
- `freeze`：manifest 只创建一次，保存完整原文件、expected 父/子全文、11 项双全名 + 9 项父名单 + Windows-only 排除项、147 个固定文件 SHA256、runner SHA256。
- 冻结后不改 runner/manifest/测试。全部通过后记录 acceptance、勾 T001 并立即独立本地 commit。

### T002：原文归位与 after

- 按 manifest 的 `expected_parent`/`expected_child` 原样写出两个目标；不格式化、不改注释、不新增抽象。
- 父文件：import 改为保留 `HeaderValue`/`CONTENT_TYPE` 等；删除 `Method`/`HOST`/`ORIGIN`/`CorsLayer`/`Any`；加入 `mod boundary;` 与 `use boundary::with_control_server_boundary;`；测试 import 收窄，macOS 测试改 `super::boundary::…`。
- 子文件：原三行 header、中文模块说明、边界 import、生产块原文（仅 `with_control_server_boundary` 加 `pub(super)`）、`#[cfg(test)] mod tests` 与 11 项原文。
- 执行：`verify`（全文逐字节）→ `after`（`server::tests` 8 + `server::boundary::tests` 11）→ `audit-log` → `bun run bindings:check` → `git diff --check` → `git status --porcelain` 仅两个产品路径。全部通过后记录 acceptance、勾 T002 并立即独立 commit。

## Migration & Recovery

无用户数据/配置迁移。测试只构造内存 Router；不启动 App、不监听真实端口。失败时保留日志与未完成标记，不改冻结物；源码可按 manifest 的 `before` 完整还原。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..010 | `python3 -I -B specs/071-server-boundary/scripts/checks.py self-check` | 原实现 | marker/切片/全文/名单自检通过 | acceptance |
| SC-001（before） | 同 runner `before specs/071-server-boundary/evidence/before.log` | 内存 Router/temp；队列 | 19 项通过，0 failed/0 ignored | before.log |
| 冻结 | 同 runner `freeze` | 原完整两文件与固定集合 | manifest 只创建一次 | manifest.json |
| SC-004 | 同 runner `verify` | 两目标全文 | 逐字节匹配、固定文件无漂移 | acceptance |
| SC-001/002（after） | 同 runner `after specs/071-server-boundary/evidence/after.log` | 归位后实现 | 8 + 11 项通过，名称与 before 对应 | after.log |
| FR-006 | 同 runner `audit-log <日志>` | 只读本片日志 | 名单/顺序/唯一 summary，0 failed/ignored | acceptance |
| FR-007 | `PATH=<stable>/bin:$PATH CARGO_NET_OFFLINE=true bun run bindings:check` | 原生封装 | exit 0，无绑定变化 | bindings.log |
| FR-008 | `git diff --check`；`git status --porcelain` | 产品树 | 仅两个产品路径与 specs | acceptance |

**平台口径**：macOS 上 `server::tests` 19 → 8、`server::boundary::tests` 11；Windows-only `focus_handoff_is_case_insensitive_on_windows` 不在 macOS 日志出现，不记为 ignored。不能把 before 19 与 after 8+11 相加当 38 项。

未运行：真实 App/native、真实控制端口、Windows/Linux、网络失败、性能/RSS、打包安装与完整隐私链。

## Post-Integration

局部通过后按既有授权 `--no-ff` 合入 Master-2，移除 worktree、保留分支；另做独立总账登记。C071 顶层状态不提升。