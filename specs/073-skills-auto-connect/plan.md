# Implementation Plan: AI 工具自动连接职责归位

**Branch**: `feature/refactor-073-skills-auto-connect` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/073-skills-auto-connect/spec.md`
**代码基线**: `8eff42d59ea516ece3050c13b1508f34141fa453`；尚无产品 diff。

## Summary

把 `apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 的 AI 工具自动连接生产块（27-271 行）与 5 项对应测试（1026-1208 行）逐字迁入新的私有 `skills/auto_connect.rs`；父文件只新增 `pub(crate) mod auto_connect;` 与三个 re-export（一个 `pub use`、两个 `pub(crate) use`），并去掉迁出后不再使用的 `BTreeSet`、`Lazy` import。skills store/registry 与 9 项测试原样保留，命令名/签名、`main.rs`、`grokbot.rs` 与 TS 绑定零改动。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 与新增 `skills/auto_connect.rs`。
- **语言与依赖**：现有 Rust/Tauri crate；无新增依赖。`src-tauri` 不在 workspace，测试只走 `bun run test:tauri`（`scripts/native-build-queue.ts test`）封装。
- **Interface**：父模块新增 `pub use auto_connect::connect_detected_ai_tools_in_background;` 与 `pub(crate) use auto_connect::{ai_tool_auto_connect_opt_out_dir, set_ai_tool_auto_connect_opt_out_in};`；`AI_TOOL_CHECK_INTERVAL` 留在子模块。`main.rs:1357` 与 `grokbot.rs:82/121/267/270` 路径不变；Tauri/specta 递归收集命令，`set_ai_tool_auto_connect_opt_out` 搬入嵌套模块后命令集合与绑定预期不变（由 `bindings:check` 证明）。
- **测试边界**：迁移前 `skills::tests` 14 项；迁移后 `skills::tests` 9 项 + `skills::auto_connect::tests` 5 项。5 项双全名由 runner 的 names 记录。
- **隔离**：测试只用 `tempfile`/临时目录、fake home、内存 settings 与 fake bun 路径；不读真实 agent 配置，不启动 App。运行封装继承当前环境，需把 stable 1.98 toolchain `bin` 置于 `PATH`，并设 `CARGO_NET_OFFLINE=true`。
- **构建队列**：`bun run build:tauri:status` 必须为 idle；队列或 `cargo` 不可用时记 blocked，不做本地编译回退。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec 固定 SHA 与两个产品路径；只做行为保持的本地重构与逐 Task 提交 |
| 复用/兼容/恢复 | 原文归位；re-export 保持 caller；不加 trait/wrapper/配置；模块环保持 |
| 录制/单writer/隐私/资源 | 本片只动 App 内 AI 工具配置写入的代码位置，不改写入内容、锁序、重试或 e2e/dev 隔离 |
| 本地 eval/平台 | 项目原生测试封装 + 机器级队列；临时夹具；真实 agent 配置与 App 未触碰 |
| 需求/任务/验收 | T001 冻结 14 项合同与全文目标；T002 同组 after 9+5 与 bindings check；局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/073-skills-auto-connect/` 仅 spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py 与 evidence。无数据模型或外部合同，不生成空壳。

### Source Code

| 路径 | 操作 | 影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/src-tauri/src/skills.rs` | 删除 27-271 与 1026-1208；改 import；加子模块声明与 re-export | store/registry、9 项测试与命令签名不变 |
| `apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs` | 新增 | 原 header、中文模块说明、import、生产块原文、`#[cfg(test)] mod tests` 与 5 项原文 |

## Implementation & Dependencies

### 结构判断与替代

`skills.rs` 混有两个不共享 helper 的 job：自动连接只依赖引擎 `DesktopAgentReconciler` 与 `crate::{pi, store, dev_isolation, grokbot}`；skills store/registry 只用 `skill_key`/frontmatter/store/registry helper。二者无反向依赖（`grokbot` 反向调用 opt-out helper 的环保持）。拆成私有子模块是 Locality 收益；公开命令路径由 re-export 与递归命令收集保持。

拒绝的替代：把 store 与 registry 再拆是额外浅 Module；新增 trait/配置层是纯增接口；把 `grokbot` 解耦会扩大切片并改模块环。

### T001：冻结 14 项合同与全文目标

- 记录 `before.log`：`bun run test:tauri skills::tests`，要求恰 14 项通过、0 failed/0 ignored，名称集合与 runner 从源码静态提取的 14 项全名一致。
- 冻结 `manifest.json`：基线 blob、完整父源、expected parent/child 全文、14 项双全名（5 `lib_moved` + 9 `parent`）、固定文件 SHA256（`src-tauri/src/**` 全部已跟踪文件，排除两个目标；`package.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、根 `Cargo.lock`）。
- runner 先 `self-check`：marker 唯一、切片非空、expected 父/子字节可生成、child 恰 5 项 `#[test]`、父文件保留 9 项、子模块零顶层 `pub`、父 import 无 `BTreeSet`/`Lazy`；失败即停。
- freeze 只创建一次；冻结后不改 runner/manifest/测试。T001 不写产品路径，全部通过后记录 acceptance、勾 Task 并立即独立本地 commit。

### T002：原文归位与 after

- 按 manifest 的 `expected_parent`/`expected_child` 原样写出两个目标；不格式化、不改注释、不新增抽象。
- 子文件结构：原三行 header、空行、中文模块说明、`use std::collections::BTreeSet;`、`use std::path::{Path, PathBuf};`、`use std::time::Duration;`、空行、`use once_cell::sync::Lazy;`、`use tracing::{info, warn};`、空行、生产块原文、空行、`#[cfg(test)] mod tests { use super::*; ... }` 装 5 项原文。
- 父文件：import 改为 `use std::collections::HashSet;` 并删除 `use once_cell::sync::Lazy;`；新增 `pub(crate) mod auto_connect;`、一个 `pub use` 与两个 `pub(crate) use` re-export；删除生产块与 5 项自动连接测试。
- 执行：`verify`（全文逐字节）→ `after`（`skills::tests` 9 + `skills::auto_connect::tests` 5 各一轮）→ `audit-log` 三份日志 → `bun run bindings:check` → `git diff --check` → `git status --porcelain` 仅两个产品路径。全部通过后记录 acceptance、勾 Task 并立即独立 commit。

## Migration & Recovery

无用户数据/配置迁移。测试只写临时目录；不启动 App、不写真实 agent 配置。失败时保留日志与未完成标记，不改冻结物；源码可按 manifest 的 `before` 完整还原。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..010 | `python3 -I -B specs/073-skills-auto-connect/scripts/checks.py self-check` | 原实现 | marker/切片/全文/名单自检通过 | acceptance |
| SC-001（before） | 同 runner `before specs/073-skills-auto-connect/evidence/before.log` | fake home/temp；队列 | 14 项通过，0 failed/0 ignored | before.log |
| 冻结 | 同 runner `freeze` | 原完整两文件与固定集合 | manifest 只创建一次 | manifest.json |
| SC-004 | 同 runner `verify` | 两目标全文 | 逐字节匹配、固定文件无漂移 | acceptance |
| SC-001/002（after） | 同 runner `after specs/073-skills-auto-connect/evidence/after.log` | 归位后实现 | 9 + 5 项通过，名称与 before 对应 | after.log |
| FR-006/FR-011 | 同 runner `audit-log <日志>` | 只读本片日志 | 名单/顺序/唯一 summary，0 failed/ignored | acceptance |
| FR-007 | `PATH=<stable>/bin:$PATH CARGO_NET_OFFLINE=true bun run bindings:check` | 原生封装 | exit 0，无绑定变化 | bindings.log |
| FR-008 | `git diff --check`；`git status --porcelain` | 产品树 | 仅两个产品路径与 specs | acceptance |

**本片相对 057 的差异**：没有独立 Python 沙箱执行；原生测试由项目封装在机器级队列内运行，runner 只负责静态切片/全文/日志审计。测试运行不是 App 启动，也不读真实 agent 配置。

未运行：真实 App/native、真实 agent 配置写入、Windows/Linux、网络失败、性能/RSS、完整隐私链与打包安装。

## Post-Integration

局部通过后按既有授权 `--no-ff` 合入 Master-2，移除 worktree、保留分支；另做独立总账登记。C073 顶层状态不提升。