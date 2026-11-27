# 073 局部验收记录：AI 工具自动连接职责归位

状态：T001 已完成；T002 未开始。本文件只记录本片实际执行过的命令与结果，不提升 C073 或 039 的顶层状态。

## 基线与范围

| 项 | 值 |
|---|---|
| 代码基线 | `8eff42d59ea516ece3050c13b1508f34141fa453`（本地 `Master-2`） |
| worktree | `.claude/worktrees/feature+skills-auto-connect` |
| 分支 | `feature/refactor-073-skills-auto-connect` |
| 产品路径 | `apps/screenpipe-app-tauri/src-tauri/src/skills.rs`；T002 新增 `skills/auto_connect.rs` |
| 基线原文件 | `skills.rs` 1387 行 / 51529 字节，blob `fa518a9534d3fcf86b51afe838c9d7328fbf7a0a` |

## 实施前静态调查（T001）

| 事实 | 结果 |
|---|---|
| 生产块 | 27-271 行，从 `AI_TOOL_CHECK_INTERVAL` 到 `connect_detected_ai_tools_in` 收尾 |
| 测试块 | 1026-1208 行的 5 项自动连接测试 |
| 父文件保留测试 | 9 项（`skill_key_normalizes`、frontmatter、注册表、校验与本地导入） |
| 迁移后预期 | 父 963 行 / 34871 字节；子 447 行 / 17282 字节；子文件 5 项 `#[test]`、5 个原 `pub` 行、零新增顶层 `pub` |
| caller | `main.rs:1357`、`grokbot.rs:82/121/267/270` 只走父模块 re-export；命令收集为递归扫描 |

## T001：冻结 14 项合同与全文目标

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 可逆/全文自检 | `python3 -I -B specs/073-skills-auto-connect/scripts/checks.py self-check` | exit 0，`SELF-CHECK: reversible two targets/14 names/exact-output checks passed` |
| 正式 before | 同 runner `before specs/073-skills-auto-connect/evidence/before.log` | exit 0，14/14 通过、0 failed/0 ignored |
| before 审计 | 同 runner `audit-log specs/073-skills-auto-connect/evidence/before.log` | exit 0，`AUDITED: before 14 exact successful tests` |
| 冻结 | 同 runner `freeze` | exit 0，manifest 只创建一次 |
| 名单探针 | `PATH=<stable>/bin:$PATH CARGO_NET_OFFLINE=true ORT_LIB_PATH=… bun run test:tauri skills::tests -- --list` | 恰 14 个全名，与 runner 静态提取集合一致 |
| invoke 集合 | `rg -o 'TAURI_INVOKE\("[a-z_]+"' lib/utils/tauri.ts \| sort` | 272 项，其中 13 项含 `skill`/`ai_tool`；保存为 `evidence/tauri-invoke-before.txt` |

before 中 test 段为非零 14 项；其余 test target 的 `0 passed` 段按设计忽略。运行环境：项目 `bun run test:tauri` 封装 + 机器级构建队列；stable rustc/cargo 1.98 在 PATH；`CARGO_NET_OFFLINE=true`；`ORT_LIB_PATH` 指向本机缓存静态库。未启动 App、Tauri 运行期或真实 agent 配置写入。

### 当前有效冻结物

| 文件 | SHA256 |
|---|---|
| `scripts/checks.py` | `4385236922a068d0c86646cb36f6a6c8e7427878b2ef7081afd9caa51bbb9fe2` |
| `evidence/names.json` | `b49eeca2814e85220b5b160acb5134823fb41394687fda3a7e0a45e1066eca0b` |
| `evidence/manifest.json` | `c277873bc7c76615094284e6e428ef1759537ba90be48b6dd27bd59cc099aab9`（129346 字节） |
| `evidence/before.log` | `b94094b5fab7dfff637b730a8e84de78fe9cd43340b65cfba2282110cb78366f` |
| `evidence/tauri-invoke-before.txt` | `950a3297c27198a75274e564cf776beda0edfc802d404a7569de494e9e213d3a`（272 项） |

manifest 固定 147 个文件（`src-tauri/src/**` 已跟踪源码排除两个产品目标，加 `package.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、根 `Cargo.lock`），并保存完整原 `skills.rs`、完整 expected 父/子全文与 14 项双全名。T001 未改两个产品路径；T001 提交 SHA 由提交本身记录，不在本文件伪填。

## T002：机械迁移与 after

（待补）

## 未运行与限制

（待补）