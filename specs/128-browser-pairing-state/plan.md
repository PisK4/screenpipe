# Implementation Plan: Browser pairing 内存状态职责归位

**Branch**: `feature/refactor-128-browser-pairing-state` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/128-browser-pairing-state/spec.md`
**代码基线**: `49a5b621da3c209a898d53cb866d0c5e83feb863`；与 spec 基线相同，产品无未提交改动。

## Summary

将父文件 119–306 连续 188 行配对状态迁入唯一新私有 `browser_pairing_state.rs`。保持七类型/TTL/两 impl 原文，仅 16 处必要可见性与父六行接线；原公开 State 经 pub use 保持路径。父 2640→2458，子193；不改旧 handler、原 imports、router、测试或依赖。

## Technical Context

- **模块与路径**：`screenpipe-engine`；唯一修改 `crates/screenpipe-engine/src/connections_api.rs`，唯一新增 `crates/screenpipe-engine/src/connections_api/browser_pairing_state.rs`。
- **语言与依赖**：既有 Rust/axum、serde、tokio::sync::Mutex、uuid、fastrand；无新增依赖。测试沿用 stable rustc 1.98.x 及本机离线缓存。
- **接口与调用方**：`ConnectionsState.browser_pairing` 与原公开 `connections_api::BrowserPairingState` 不变。旧 browser_pairing.rs 的四 handler 使用父重绑定的三个输入类型；父 tests 仍直接使用 StartBody、Status、四方法和 Response.id。全部旧 caller 原文不改。
- **数据与部署**：只迁内存态源码，无用户数据、数据库、配置、Keychain 或部署变更。
- **验证工具**：从127派生的独立 Python3 runner、Git 字节/范围审计和唯一窄 Cargo lib 命令。不触及 Tauri/TS 绑定。
- **性能与资源约束**：正文、锁与调用顺序不变；本轮不设虚构性能指标、不作性能结论。缓存/sccache 不可用即停止。

## Constitution Check

规划前与设计完成后均核对 constitution 1.0.0；无偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；建议不当授权 | 039 用户长期任务、单个 R10 局部、完整基线与原9WIP隔离 |
| 复用现有 Module；兼容与恢复明确 | 沿用私有子模块，保留公开路径与旧 handler，manifest 全文可逆 |
| 录制、单 writer、隐私与资源 | 无录制/持久化改动；真实数据不读，离线隔离合成回归 |
| 本地 eval 与平台 | 精确99项，不跑全仓、不运行 App/native；043仍blocked |
| 需求、任务与证据对应 | 两Task串行即时提交，failed/blocked/not-run如实保留 |

## Project Structure

### Documentation (this feature)

`spec.md`、`plan.md`、`tasks.md`、`quickstart.md`、`checklists/requirements.md`、`scripts/checks.py`、`evidence/{investigation.md,analysis.md,acceptance.md,manifest.json,preflight-01.log,before.log,after.log}`。

调查已解决结构决策，无研究未知，不另造 research/data-model/contracts 空壳。行为不变，不改功能文档或主checkout现有WIP。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-engine/src/connections_api.rs` | 修改 | 删除连续188行，SharedConnectionManager前添6行，保留公开路径、其余共享类型、router/tests |
| `crates/screenpipe-engine/src/connections_api/browser_pairing_state.rs` | 新建 | 既有标准header、use super::*、187行正文；只16处pub(super) |

已有 `browser_pairing.rs` 及所有其他产品零改动。

## Implementation & Dependencies

1. **T001 / US1**：独立runner由127派生，换BASE/路径/变换/调用盘点，sandbox_profile/check_output AST与99全名原样；selfcheck五负例→rehearse并finally复原→稳定后一次freeze→preflight和before。同组99通过、基线/固定/保护审计后，勾选并立即独立commit。
2. **T002 / US1**：只运行manifest write生成产品完整父/子；同99after→verify→独立字节逆变换/范围/后缀/哈希检查；写实际acceptance、勾选并立即独立commit。

无并行Task。新增父接线：私有mod；pub use State；三个输入类型私有use；cfg(test) Status use；尾空行。16处pub(super)=5类型（Status、StartBody、StatusQuery、ApproveBody、PendingResponse）+7字段（StartBody三字段、StatusQuery.id、ApproveBody两字段、Response.id）+4方法。State维持pub；Request、State.pending、TTL、cleanup_expired、pending_response与其他Response字段私有。

冻结合同包含父全文、子全文、精确99全名、runner自身哈希、所有其他产品/依赖/调用方和历史specs/refactoring证据集合与哈希（只排本片与三份当前总账）。包含127的runner/manifest/三日志/集成记录。历史证据不回填。

## Migration & Recovery

无数据迁移。演练从基线计算目标，在try内临时写产品并编译，finally恢复父/移除本片临时子文件；失败保留日志，不覆盖正式证据。稳定后manifest用x模式单次创建。T002只能读取manifest写出产品，不手写正文。独立审计从实际子去header/import、补尾空行并撤销16可见性，再去父六行接线，拼回基线逐字节相同。

局部通过后按已有授权本地no-ff，核对双父/已测tree/路径/产品/主线9WIP，移除干净已合并worktree保留branch，独立四文件登记。不push/PR/install/publish、不reset/stash/历史重写，不提升R10/039。

## Validation Plan

所有runner命令从本片worktree执行，精确命令前缀 `python3 -I specs/128-browser-pairing-state/scripts/checks.py`。

| 需求/场景 | 精确命令或操作 | 环境与fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002/003，SC-001/003 | `... selfcheck`、`... rehearse` | 基线、机械目标、隔离编译 | 188/2458/193、16/6、五负例拒绝、99通过且复原 | acceptance，演练本地日志摘要 |
| FR-003/004，SC-002/003 | `... freeze` | 复原后的基线 | 单次manifest，固定与保护哈希 | manifest/acceptance |
| FR-004/005，SC-002 | `... before specs/128-browser-pairing-state/evidence/preflight-01.log`；`... before specs/128-browser-pairing-state/evidence/before.log` | 离线隔离lib与合成mock | 各同99全名，0failed/ignored | 两日志/acceptance |
| FR-001–005，SC-001–003 | `... write`；`... after specs/128-browser-pairing-state/evidence/after.log`；`... verify` | 冻结后机械父/子 | 同99、全文/可逆/集合/哈希不变 | after/acceptance |
| FR-003/006，SC-003/004 | 独立Python bytes逆变换、`git diff --check`、`git diff --cached --check`与精确路径审计 | 实际文件/Git对象 | 原基线逐字节重建，router/tests不动，两Task即时分提交 | acceptance/集成记录 |

runner包装的唯一Cargo命令：`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`。白名单env；既有atomic-text-writer target/ORT；临时`/tmp/screenpipe-128-browser-pairing-state-sandbox` HOME/TMPDIR/data；sccache4266；Seatbelt禁外网仅localhost合成mock/sccache，真实HOME/Keychains保护。sandbox_profile/check_output AST与127相同；资源不可用停，不下载或本地编译回退。

99项中仅四项直接状态测试、一项guard测试。真实挂钟TTL、所有分支、完整HTTP、扩展端到端、真实服务/凭据/活动/录制、App/native、多平台与性能not-run；不重试043，不把局部验收升为完整R10。
