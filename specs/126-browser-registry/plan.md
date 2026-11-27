# Implementation Plan: Browser registry handlers 职责归位

**Branch**: `feature/refactor-126-browser-registry` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/126-browser-registry/spec.md`
**代码基线**: `911478863fe791418d4141cbb17eb13b98f7b4f7`；隔离 worktree 初始无未提交改动。

## Summary

将 `connections_api.rs` 682–1075 的连续 394 行移入私有 `connections_api/browser_registry.rs`。父级仅新增 8 行接线并将 browser 类型导入拆开；子级沿用 `use super::*`，新增 `BrowserSummary` / `EvalError` 导入，12 处必要 `pub(super)`，修正两处 `include_str!` 相对路径。无运行逻辑变化。

## Technical Context

- **模块与路径**：`screenpipe-engine`，父 `src/connections_api.rs` 与新子 `src/connections_api/browser_registry.rs`。
- **语言与依赖**：Rust stable 1.98；已有 axum/serde/browser 类型，无新增依赖或 lint suppression。
- **Interface 与调用方**：父级生产使用 description helper 与六个 handler；父级测试继续访问 snapshot 常量与 act helper。三个 handler 请求体为 `pub(super)`、字段私有；`ACT_ACTIONS` 私有。
- **导入**：父级仅保留 `use screenpipe_connect::connections::browser::BrowserRegistry;`，子级显式导入 `BrowserSummary` / `EvalError`。`HeaderMap` 在父级和 sibling 仍有引用，不动。
- **脚本**：`src/browser_scripts/snapshot.js`、`act.js` 不动；新路径为 `../browser_scripts/snapshot.js`、`../browser_scripts/act.js`。
- **目标**：父 3338 → 2952 行；子 401 行；块含 394 行；不格式化既有代码或移动测试。
- **数据与部署**：无用户数据、配置或部署变化，不启动 App/engine 或真实浏览器。
- **验证工具**：独立 Python runner；Cargo `--offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，同一 lib 精确 99 项。
- **隔离**：沿用 125 已读 profile，ROOT 绑定本 worktree；既有 `feature+atomic-text-writer/target`、ORT cache，临时 HOME/TMPDIR/data、显式 env；Seatbelt 禁外网，只允许 localhost mock 与 sccache（端口 4265），保护真实 HOME 和 Keychains；缓存不可用即 blocked。
- **性能与资源**：运行分支与嵌入脚本字节不变，不引入开销；不虚构性能验收。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与授权 | spec 列明完整基线、394 行块、非目标及局部集成授权；不关闭 R10/039 |
| 复用与兼容 | 沿用现有私有子模块形状；六路由、调用与父测试不变；可逆性逐字节 |
| 录制、writer、隐私 | 不涉及录制/DB；隔离验证不访问真实数据或凭据，不连接外网 |
| 本地 eval | 演练、preflight、before、after 同 99 项；无 native 变更，不运行原生命令 |
| 需求与任务、证据 | T001 冻结与 before，T002 manifest 写入与 after；每个 Task 独立 commit，未运行项单列 |

## Project Structure

### Documentation (this feature)

`spec.md`、`plan.md`、`tasks.md`、`quickstart.md`、`checklists/requirements.md`；调查和验收位于 `evidence/`，runner 位于 `scripts/checks.py`。无新增数据模型或外部 Interface，不造 `data-model.md` / `contracts/` 空壳。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-engine/src/connections_api.rs` | 修改 | 移出连续块，新增私有 module、7 个生产函数导入与 2 个 tests-only 导入；拆分 browser 类型导入 |
| `crates/screenpipe-engine/src/connections_api/browser_registry.rs` | 创建 | 原文归位，加 header、导入、12 处可见性、两处路径调整 |
| `crates/screenpipe-engine/src/browser_scripts/{snapshot,act}.js` | 固定不变 | 原路径、内容与现有测试不动 |

## Implementation & Dependencies

### T001：冻结合同与迁移前回归

1. 完成调查、spec/plan/tasks/checklist；只读一致性分析无阻断后执行。
2. runner 使用两个唯一块锚点（分区注释、router 声明），生成完整父/子目标；断言 394/2952/401 行、12 处可见性、两处路径、原 router 与全部父测试正文不变。
3. 父级接线固定为 8 行：`mod`，4 行格式化的生产 `use`，2 行 `#[cfg(test)] use`，尾空行；不格式化其他源码。
4. `selfcheck` → `rehearse`（临时写目标，编译/99 项/verify，finally 复原）→ 一次 `freeze` → preflight-01 → 正式 before。精确命令见下表。
5. 固定所有 tracked crates、native Rust 源码、依赖/构建配置与既有 specs/refactoring evidence；当前 slice 文档不纳入历史保护集合。独占日志，严格匹配 99 全名、只接受 `ok`、无重复/ignored/零测试。
6. 通过即勾 T001、单独 commit，仅本片规格/evidence/runner；产品字节仍为基线。

### T002：机械写入与局部验收

1. 只运行 manifest `write` 生成父/子，不手工写产品子文件。
2. 同 99 项 `after` → `verify` → 全路径/空白审计；记录代码版本、diff、准确结果和覆盖边界。
3. 勾 T002 后立即单独 commit；本片冻结后的 runner/manifest 不改写。
4. 按既有授权本地 no-ff 集成，核对主线身份、双父、tree、路径、产品 blobs 与原 WIP；移除已合并干净 worktree，分支保留；独立登记四个总账文件。集成时若主线已前进先核实，不能假定 tree 相同。

两个 Task 严格串行；产品接线和测试名单共用同一冻结合同，不能并发演练与基线检查。

## Migration & Recovery

无用户数据迁移。runner 依次逆转子模块的两处 include 路径、12 处可见性并恢复尾空行；撤销父级 8 行接线和 browser 导入调整，再在原锚点拼回，逐字节等于基线。演练 finally 仅恢复自己临时改动的父/子；已交付历史不 reset/rebase/改写。

## Validation Plan

以下命令均在本隔离 worktree 执行，日志以独占创建方式写入。

| 需求/场景 | 精确命令 | 预期结果 | 证据 |
|---|---|---|---|
| FR-001/003/005 | `python3 -I specs/126-browser-registry/scripts/checks.py selfcheck` | 99 declared / 99 runnable / 0 ignored；2952/401 行，可逆断言通过 | 控制台与验收记录 |
| FR-001–006 | `python3 -I specs/126-browser-registry/scripts/checks.py rehearse` | 99 passed，after verify 通过，产品复原 | 控制台与验收记录 |
| FR-004/005 | `python3 -I specs/126-browser-registry/scripts/checks.py freeze` | 仅一次创建 manifest | `evidence/manifest.json` |
| FR-004/006 | `python3 -I specs/126-browser-registry/scripts/checks.py before specs/126-browser-registry/evidence/preflight-01.log` | 99 passed / 0 failed / 0 ignored | `evidence/preflight-01.log` |
| FR-004/006 | `python3 -I specs/126-browser-registry/scripts/checks.py before specs/126-browser-registry/evidence/before.log` | 同 99 项全名/结果，无漂移 | `evidence/before.log` |
| FR-001/005 | `python3 -I specs/126-browser-registry/scripts/checks.py write` | 从 manifest 写入且只写父/子 | 验收记录 |
| FR-001–006 | `python3 -I specs/126-browser-registry/scripts/checks.py after specs/126-browser-registry/evidence/after.log` | 同 99 项全名/结果，无漂移 | `evidence/after.log` |
| FR-001/003/005 | `python3 -I specs/126-browser-registry/scripts/checks.py verify` | 完整目标/可逆/固定保护/两路径/空白检查通过 | 验收记录 |
| SC-004 | `git diff --check` 与逐项 status/path 审计 | 无空白错误、无范围外变更 | `evidence/acceptance.md` |

**覆盖限制**：既有脚本测试为 Rust 字符串结构断言，navigate 测试只检查 URL parser，owner 测试使用合成 browser。未运行 JS DOM/lint、六条路由完整 HTTP 合同、真实浏览器/扩展、App/native、多平台、性能或真实数据。不把它们标为 passed。
