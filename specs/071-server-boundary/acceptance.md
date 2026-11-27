# 071 局部验收记录：控制服务器 Origin/Host 边界职责归位

状态：T001 已完成，T002 待实施。本文件只记录本片实际执行过的命令与结果，不提升 C071 或 039 的顶层状态。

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
| 迁移后预期 | 父 1058 行 / 38887 字节；子 358 行 / 11894 字节；子文件 11 项测试、一个 `pub(super)`、零 `pub` |
| caller | `run_server` 在 396 行调用 `with_control_server_boundary`；`spawn_server` 与路由表不变 |

## T001：冻结 20 个声明/19 个 macOS 运行全名与全文目标

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 可逆/全文自检 | `python3 -I -B specs/071-server-boundary/scripts/checks.py self-check` | exit 0，`SELF-CHECK: reversible two targets/20 names/exact-output checks passed` |
| 名单探针 | `PATH=<stable>/bin:$PATH CARGO_NET_OFFLINE=true ORT_LIB_PATH=… bun run test:tauri server::tests -- --list` | 恰 19 个 macOS 运行全名，与 runner 的 11 项迁移 + 8 项父测试集合一致；Windows-only 项不出现 |
| 正式 before | 同 runner `before specs/071-server-boundary/evidence/before.log` | exit 0，19/19 通过、0 failed/0 ignored |
| before 审计 | 同 runner `audit-log specs/071-server-boundary/evidence/before.log` | exit 0，`AUDITED: before 19 exact successful tests` |
| 冻结 | 同 runner `freeze` | exit 0，manifest 只创建一次 |

before 中 test 段为非零 19 项；其余 test target 的 `0 passed` 段按设计忽略。运行环境：项目 `bun run test:tauri` 封装 + 机器级构建队列；stable rustc/cargo 1.98 在 PATH；`CARGO_NET_OFFLINE=true`；`ORT_LIB_PATH` 指向本机缓存静态库。未启动 App、Tauri 运行期或真实控制端口。

### 当前冻结物

| 文件 | SHA256 |
|---|---|
| `scripts/checks.py` | `83b4a8bb7880e5128dadc9ed89e94aae08122dfacd7d964b26504fa8239382ad` |
| `evidence/names.json` | `3c3481ed8f07c6eb3a8214238f9c8ba493d702f8c6a47b429b29e559ac60768f` |
| `evidence/manifest.json` | `84f86f6dbb7ed9712cb782659c5af61c47cb2767b2c67dde8d5538004498607d`（127731 字节） |
| `evidence/before.log` | `d0a85cb84d0885b7b4935374e946fabe441e6ab9fdf7e283fbdd1606ff7b2392` |

manifest 固定 148 个文件（`src-tauri/src/**` 已跟踪源码排除两个产品目标，加 `package.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、根 `Cargo.lock`），并保存完整原 `server.rs`、完整 expected 父/子全文、11 项双全名、9 项父名单与 1 项 Windows-only 排除项。T001 未改两个产品路径；T001 提交 SHA 由提交本身记录，不在本文件伪填。

## T002：机械迁移与 after

待实施。