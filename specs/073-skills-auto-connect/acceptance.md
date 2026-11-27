# 073 局部验收记录：AI 工具自动连接职责归位

状态：T001 与 T002 均已完成。本文件只记录本片实际执行过的命令与结果，不提升 C073 或 039 的顶层状态。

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
| `scripts/checks.py` | `54ee8d7930e849f5b54a3631fea200d32cff143be92e1e122caa2a375de6fa6a` |
| `evidence/names.json` | `b49eeca2814e85220b5b160acb5134823fb41394687fda3a7e0a45e1066eca0b` |
| `evidence/manifest.json` | `e940bbce7047ce77cadf3845af9a78019f633ebfe6e08686ed25cdbe02a618c7`（129346 字节） |
| `evidence/before.log` | `912b09953950810bc502a62b1b6248d67cffc088c2a453f6fd63c100d5ce5fb0` |
| `evidence/tauri-invoke-before.txt` | `950a3297c27198a75274e564cf776beda0edfc802d404a7569de494e9e213d3a`（272 项） |

manifest 固定 147 个文件（`src-tauri/src/**` 已跟踪源码排除两个产品目标，加 `package.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、根 `Cargo.lock`），并保存完整原 `skills.rs`、完整 expected 父/子全文与 14 项双全名。T001 未改两个产品路径；T001 提交 SHA 由提交本身记录，不在本文件伪填。

**冻结后的 runner 勘误（T002 首次 after 时发现）**：`run_tests()` 在写完 after 日志并审计通过后，打印结果时重新从已被迁移的源文件推导名单，触发 `AssertionError` 并以 exit 1 结束；测试、日志与审计本身均已成功。修正只改末行统计改为读取 `names.json`，未改切片、合同、expected 或测试。旧冻结物完整保留为 `evidence/manifest-01.json`（`c277873b…`）、`evidence/before-01.log`（`b94094b5…`）与 `evidence/after-01.log`（`85aa4315…`）；修正后重新 `before`、一次 `freeze` 并重跑 `after`，contract names 哈希未变。

## T002：机械迁移与 after

两个目标由脚本按 `evidence/manifest.json` 的 `expected_parent` / `expected_child` 原样写出，无格式化、无新增抽象。

| 目标 | 结果 | 行 / 字节 | git blob |
|---|---|---|---|
| `skills.rs` | 删除生产块与 5 项测试；import 改 `HashSet`、删 `Lazy`；加子模块声明与三个 re-export | 1387 → 963；51529 → 34871 | `ab7f4a15909b85c1d1edf7b38223abfb567e7282` |
| `skills/auto_connect.rs` | 新增：原 header、中文模块说明、import、生产块原文、`#[cfg(test)] mod tests` 与 5 项原文 | 447 / 17282 | `4c351e83b921cf8e53fa3fa1b883fe50fe0c97ce` |

父文件保留 9 项测试、`#[cfg(test)] pub(crate) mod tests`、`RESERVED_SKILL_NAMES` 起的 store/registry 与全部命令；子文件保留 5 项测试与 5 个原 `pub` 行。`pub use connect_detected_ai_tools_in_background` 与 `pub(crate) use {ai_tool_auto_connect_opt_out_dir, set_ai_tool_auto_connect_opt_out_in}` 使 `main.rs`、`grokbot.rs` 路径不变。

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 全文核验 | `python3 -I -B specs/073-skills-auto-connect/scripts/checks.py verify` | exit 0，`VERIFIED: parent/child and fixed files` |
| 正式 after | 同 runner `after specs/073-skills-auto-connect/evidence/after.log` | exit 0，`skills::tests` 9 项 + `skills::auto_connect::tests` 5 项，0 failed/0 ignored |
| before 审计 | 同 runner `audit-log specs/073-skills-auto-connect/evidence/before.log` | exit 0，`AUDITED: before 14 exact successful tests` |
| after 审计 | 同 runner `audit-log specs/073-skills-auto-connect/evidence/after.log` | exit 0，`AUDITED: after 9+5 exact successful tests` |
| 绑定检查 | `… bun run bindings:check` | exit 0，`specta_bindings::tests::tauri_bindings_are_current ... ok` |
| invoke 集合 | before/after `rg … \| sort` 后 `cmp` | 272 项逐字节相同 |
| diff 卫生 | `git diff --check` | exit 0 |
| 变更面 | `git status --short` | 仅 `skills.rs`、新增 `skills/` 与 `specs/073-skills-auto-connect/` |

after 日志 SHA256 `fee51b637d41a55fd1d685799cd1f61be583ef00ff9175d96366fd01a03e9f46`；bindings 日志 `53166bb8b274e40b7aaa7a03cd43447369a777541241eb3040f6dec49d4ca89f`（含既有 `rust-objcopy` SIGABRT、unused/dead-code 警告，均非本片引入）；invoke after `950a3297…`。`src-tauri/gen/schemas/` 未被改写。

T002 实际提交 SHA 由提交本身记录，不在本文件伪填。

## 未运行与限制

- 未启动真实 App/Tauri 运行期，未写真实 `~/.claude`、`~/.codex`、`~/.cursor` 等 agent 配置；测试只用 tempdir/fake home/内存 settings。
- 未覆盖真实 GitHub 注册表下载、网络失败、Windows/Linux、性能/RSS、打包安装与完整隐私链；`skills store/registry` 与 C073 完整候选仍未验收。
- 原生测试为 debug-dev profile，日志中的 `rust-objcopy` SIGABRT 与大量既有 warning 属本机工具链既有噪声，`bindings:check` 与测试退出码均为 0。
- 本片只证明自动连接与 skills 两簇测试同名同结果、命令集合/绑定不变；不关闭 C073 或 039。