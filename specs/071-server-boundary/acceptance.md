# 071 局部验收记录：控制服务器 Origin/Host 边界职责归位

状态：T001 与 T002 均已完成。本文件只记录本片实际执行过的命令与结果，不提升 C071 或 039 的顶层状态。

## 基线与范围

| 项 | 值 |
|---|---|
| 代码基线 | `9d42e0dc2966cb5279a2bebea8ccf02c85a47606`（本地 `Master-2`） |
| worktree | `.claude/worktrees/feature+server-boundary` |
| 分支 | `feature/refactor-071-server-boundary` |
| 产品路径 | `apps/screenpipe-app-tauri/src-tauri/src/server.rs`；T002 新增 `server/boundary.rs` |
| 基线原文件 | `server.rs` 1379 行 / 49826 字节，blob `fab8b901dbb7369c1a8d9f35615dd59f2afdd36c` |

## 实施前静态调查（T001）

| 事实 | 结果 |
|---|---|
| 生产块 | 215-335 行，从 `is_local_hostname` 文档注释到 `with_control_server_boundary` 收尾 |
| 测试块 | `origin` helper 1008-1010；5 项纯策略测试 1036-1106；`guarded_router`/`guarded_request` 与 6 项 Router 测试 1249-1378 |
| 父文件保留测试 | 9 项声明：install_state 2、app-icon 3、macOS app-icon 路由 1、focus handoff 2、Windows-only 1；macOS 可运行 8 项 |
| 迁移后预期 | 父 1049 行 / 38626 字节；子 358 行 / 11894 字节；子文件 11 项测试、一个 `pub(super)`、零 `pub` |
| caller | `run_server` 在 396 行调用 `with_control_server_boundary`；`spawn_server` 与路由表不变 |

## T001：冻结 20 个声明/19 个 macOS 运行全名与全文目标

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 可逆/全文自检 | `python3 -I -B specs/071-server-boundary/scripts/checks.py self-check` | exit 0，`SELF-CHECK: reversible two targets/20 names/exact-output checks passed` |
| 名单探针 | `PATH=<stable>/bin:$PATH CARGO_NET_OFFLINE=true ORT_LIB_PATH=… bun run test:tauri server::tests -- --list` | 恰 19 个 macOS 运行全名，与 runner 的 11 项迁移 + 8 项父测试集合一致；Windows-only 项不出现 |
| 正式 before | 同 runner `before specs/071-server-boundary/evidence/before.log` | exit 0，19/19 通过、0 failed/0 ignored |
| before 审计 | 同 runner `audit-log specs/071-server-boundary/evidence/before.log` | exit 0，`AUDITED: before 19 exact successful tests` |
| 冻结 | 同 runner `freeze` | 首版 exit 0 且只创建一次；勘误后按保留旧物重冻一次 |

before 中 test 段为非零 19 项；其余 test target 的 `0 passed` 段按设计忽略。运行环境：项目 `bun run test:tauri` 封装 + 机器级构建队列；stable rustc/cargo 1.98 在 PATH；`CARGO_NET_OFFLINE=true`；`ORT_LIB_PATH` 指向本机缓存静态库。未启动 App、Tauri 运行期或真实控制端口。

### 当前冻结物

| 文件 | SHA256 |
|---|---|
| `scripts/checks.py` | `6399cd8ca846cd0d5db073b70ad9e15a70a94c26238aebd12ae9c966c459c75d` |
| `evidence/names.json` | `3c3481ed8f07c6eb3a8214238f9c8ba493d702f8c6a47b429b29e559ac60768f` |
| `evidence/manifest.json` | `8e28cc5fd8f906d8eac0002867441070780982a7f11d193c806010bd5c1a44ce`（127461 字节） |
| `evidence/before.log` | `b194cfcf7011ed55d2c6113e22e7ab0cd1c6142a8ddabda85d4675c1836b28b6` |

manifest 固定 148 个文件（`src-tauri/src/**` 已跟踪源码排除两个产品目标，加 `package.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、根 `Cargo.lock`），并保存完整原 `server.rs`、完整 expected 父/子全文、11 项双全名、9 项父名单与 1 项 Windows-only 排除项。T001 未改两个产品路径；T001 提交 SHA 由提交本身记录，不在本文件伪填。

**冻结后的 runner 勘误（T002 首次 after 时发现）**：首版 expected 只替换了父测试的 `use super` 6 行，未删除其后的 `use axum`/`use http` 导入，生成父文件保留了旧导入，导致 T002 首次 after 在 `server.rs:877-890` 出现 `E0252`（`Body`/`Request`/`StatusCode`/`Router`/`HOST`/`Path`/`ServiceExt` 重复）并编译失败。修正把父测试的完整 15 行 import 段替换为新列表，未改切片、生产块、测试体或名单；首版冻结物完整保留为 `manifest-01.json`（`84f86f6d…`）、`before-01.log`（`d0a85cb8…`）与首次失败日志 `after-01.log`（`d77cb9b7…`），随后还原基线源、重跑 before、重新 freeze 并重写产品。勘误以 `9b532738` 独立提交；合同名单哈希未变。

## T002：机械迁移与 after

两个目标由脚本按 `evidence/manifest.json` 的 `expected_parent` / `expected_child` 原样写出，无格式化、无新增抽象。

| 目标 | 结果 | 行 / 字节 | git blob |
|---|---|---|---|
| `server.rs` | 删除生产块与 11 项测试/helpers；import 收窄；加 `mod boundary;` 与私有 `use`；macOS 测试改 `super::boundary::…` | 1379 → 1049；49826 → 38626 | `5ad7f94ff46b21a2b968eb529e079e923d69f70b` |
| `server/boundary.rs` | 新增：原 header、中文模块说明、边界 import、生产块原文、`#[cfg(test)] mod tests` 与 11 项原文 | 358 / 11894 | `81076b6d9a7b2939a0e076735447f77cb68da893` |

父文件保留 9 项测试声明（macOS 可运行 8 项，Windows-only 1 项）、`ServerState`/`ApiResponse`、路由表与全部 handler；子文件 11 项测试、一个 `pub(super) fn with_control_server_boundary`、零 `pub`。`run_server` 调用行、命令集合、`main.rs`/调用方与 TS 绑定不变。

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 全文核验 | `python3 -I -B specs/071-server-boundary/scripts/checks.py verify` | exit 0，`VERIFIED: parent/child and fixed files` |
| 正式 after | 同 runner `after specs/071-server-boundary/evidence/after.log` | exit 0，`server::tests` 8 项 + `server::boundary::tests` 11 项，0 failed/0 ignored |
| before 审计 | 同 runner `audit-log specs/071-server-boundary/evidence/before.log` | exit 0，`AUDITED: before 19 exact successful tests` |
| after 审计 | 同 runner `audit-log specs/071-server-boundary/evidence/after.log` | exit 0，`AUDITED: after 11+8 exact successful tests` |
| 绑定检查 | `… bun run bindings:check` | exit 0，`specta_bindings::tests::tauri_bindings_are_current ... ok` |
| invoke 集合 | 基线 `git show` 与工作区 `rg … \| sort` 后 `cmp` | 272 项逐字节相同 |
| diff 卫生 | `git diff --check -- <两个产品路径>` | exit 0 |
| 变更面 | `git status --short` | 仅 `server.rs`、新增 `server/` 与 `specs/071-server-boundary/` |

after 日志 SHA256 `2640e4fa7b985ad2d1ba1a5dc6f7c812a0b533d8fdac1e12101d18be77a61e27`；bindings 日志 `79ed340e2bbd0917dcb57f1179bb6fc4e495ff8796db9df20fd65a7197566b70`（含既有 warning，测试通过）；invoke before/after 均 `950a3297…`。`src-tauri/gen/schemas/` 未被改写。

T002 实际提交 SHA 由提交本身记录，不在本文件伪填。

## 未运行与限制

- 未启动真实 App/Tauri 运行期，未监听真实控制端口，未发起真实 HTTP 请求；测试使用 Axum 内存 Router 与合成请求。
- macOS `app_icon_route_ignores_path_and_rejects_bad_names` 真实查询本机 Safari 图标，属既有测试行为；未覆盖其它图标缺失/权限场景。
- 未覆盖 Windows-only 测试、Windows/Linux、网络失败、性能/RSS、打包安装与完整隐私链；端口冲突/绑定失败路径没有新增测试。
- 原生测试为 debug-dev profile，日志中的既有 warning 与 `rust-objcopy` SIGABRT 属本机工具链噪声，测试与 `bindings:check` 退出码均为 0。
- 本片只证明控制边界代码位置与 11 项测试同名同结果、命令集合/绑定不变；不关闭 C071 或 039。