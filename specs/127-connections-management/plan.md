# Implementation Plan: 通用连接管理职责归位

**Branch**: `feature/refactor-127-connections-management` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/127-connections-management/spec.md`
**代码基线**: `f1e5b81c052977d53b0252209e8bb44f26bb3eb7`；自 spec 调查未发生产品变化。

## Summary

原文迁出连接管理连续 319 行到私有 `management.rs`；父接线七行，六函数必要 `pub(super)`，父 2640/子 324 行。沿用现有私有子模块形状，不做行为修复或新增抽象。两 Task 串行且各自通过立即 commit。

## Technical Context

- **模块与路径**：`screenpipe-engine` 的 `src/connections_api.rs` 与新增 `src/connections_api/management.rs`。
- **语言与依赖**：既有 Rust/axum、serde、screenpipe-connect/secrets；不改依赖/锁文件。验证 Rust stable 1.98。
- **接口与调用方**：五个 handler 仅父 router 使用；connector URL helper 仅父测试块外引用。共享类型不动，server.rs 的公共 router/Shared 类型路径不变，instances.rs 经父 glob 使用 ConnectRequest 不变。
- **数据与部署**：无数据/部署/绑定迁移；真实凭据/服务/Keychain 不访问。
- **验证工具**：独立 Python runner 复用 126 精确 99 项名单与已核 sandbox_profile AST；Cargo 只跑同 lib 的 connections_api::，不运行 App/native。
- **性能与资源约束**：不改热路径/并发/锁或新增分支，不做性能主张；不盲跑全仓。

## Constitution Check

规划前、设计后两次检查均无偏离：

| 检查 | 证据 |
|---|---|
| 范围/基线/阶段与授权明确 | 039/R10 第十四片，仅两产品路径；既有本地实施授权，不新增真实服务或发布授权 |
| 复用与兼容/恢复 | 私有子模块、旧 router/shared types/callers 不动；演练 finally、完整可逆断言 |
| 录制/单 writer/隐私 | 不触录制/DB；临时合成数据、外网禁用、真实 HOME/Keychains 保护 |
| 本地 eval/官方 native 边界 | 同 99 项窄回归；不触 native；缓存或 sccache 不可用停止，不回退 |
| 需求/任务/验收对应 | FR-001–006/SC-001–004 分配 T001/T002；保留 failed/blocked/not-run |

## Project Structure

```text
specs/127-connections-management/
├── spec.md / plan.md / tasks.md / quickstart.md
├── checklists/requirements.md
├── scripts/checks.py
└── evidence/
    ├── investigation.md / analysis.md / acceptance.md
    ├── manifest.json
    └── preflight-01.log / before.log / after.log
```

现有调查已解决全部未知；不生成重复 research、data-model 或 contracts 空壳。

| 源码路径 | 操作 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/connections_api.rs` | T002 机械删块/接线 | 371–689 迁出，router/types/tests 保留 |
| `crates/screenpipe-engine/src/connections_api/management.rs` | T002 从 manifest 新建 | header + use super::* + 六可见性调整的原块 |

## Implementation & Dependencies

T001 → T002，无并行。迁移块从 `/// Canonical one-click MCP-OAuth providers (#4580).` 到 `pub fn router<S>` 前，含尾空行 319 行。子正文去一尾空行；可逆恢复。父在 SharedConnectionManager 前新增七行：`mod management;`、跨三行的五 handler 私有 use、cfg(test) connector helper 两行及尾空行。不改原 import 或路径。

- T001：建立独立 runner（从 126 基底派生、不修改 126），selfcheck 五类输出负例、演练后自动复原、一次 freeze、preflight 和正式 before；每轮全部 99 全名/结果检查。冻结前最终审计 runner 与 profile AST、产品基线、所有 caller/测试保护。成功记录证据/勾选后立即提交。
- T002：只能 `write` 从冻结 manifest 写完整父/子；after、verify、diff 范围/空白与独立 router/tests 后缀对比；记录实测身份和未运行项，勾选后立即提交。冻结后不改 runner/manifest。

## Migration & Recovery

无数据迁移。不运行产品或上游 Test，不触真实凭据。演练先拒绝覆盖既有子文件，finally 只恢复本轮替换的父基线与移除自己创建的子文件；不得并发跑自检与演练。源码逆变换不使用 git reset/stash，不改已提交历史。合并前核对主线/WIP，已有授权 no-ff；验证双父、tree、两产品 blob 与路径，清理本片干净 worktree、保留分支并独立四文件登记。局部不关闭 R10/039。

## Validation Plan

| 需求 | 精确命令 | 环境/预期 | 证据 |
|---|---|---|---|
| FR-001/003/005、SC-001/003 | `python3 -I specs/127-connections-management/scripts/checks.py selfcheck` | 319/2640/324、6 可见性、7 接线，负例拒绝 | acceptance |
| FR-002/004/006、SC-002 | `python3 -I specs/127-connections-management/scripts/checks.py rehearse` | 临时迁移同 99 passed/0 failed/0 ignored，finally 复原 | acceptance |
| FR-005 | `python3 -I specs/127-connections-management/scripts/checks.py freeze` | 一次冻结完整 before/parent/child、名单、固定与保护哈希 | manifest |
| FR-004/006 | `python3 -I specs/127-connections-management/scripts/checks.py before specs/127-connections-management/evidence/preflight-01.log`，随后同命令换 `evidence/before.log` | 原 lib 同 99 全名与结果；独占新日志，不覆盖 | 两日志 |
| FR-001/005 | `python3 -I specs/127-connections-management/scripts/checks.py write` | 仅 manifest 机械产品目标 | acceptance |
| FR-002/004/006、SC-002 | `python3 -I specs/127-connections-management/scripts/checks.py after specs/127-connections-management/evidence/after.log` | 同 99 全名/结果 | after |
| FR-001/003/005、SC-001/003 | `python3 -I specs/127-connections-management/scripts/checks.py verify`、`git diff --check` | 全文/可逆/路径/哈希与 router/tests 后缀不变 | acceptance |
| SC-004 | 每 Task 通过后精确暂存/空白检查并独立 commit | set -e 截停失败；不混主 checkout WIP | Git/acceptance |

runner 的 Cargo 命令：`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，Seatbelt 包装、既有 `.claude/worktrees/feature+atomic-text-writer/target` 与 ORT cache；临时 `/tmp/screenpipe-127-connections-management-sandbox` HOME/TMPDIR/data；sccache 4266；白名单 env、禁外网仅 loopback mock/sccache，真实 HOME/Keychains 保护。缓存不可用停，不下载/回退。

不运行真实 MCP-OAuth、五 handler 全面 HTTP/上游凭据 Test、App/native、多平台、性能或真实录制/凭据。既有 enrichment 单测仅模拟算法片段，不能外推完整 MCP store 反查行为。精确版本、退出码、HEAD/未提交 diff、哈希与限制均进入 acceptance。
