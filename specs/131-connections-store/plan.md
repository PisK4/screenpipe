# Implementation Plan: 连接存储职责归位

**Branch**: `feature/refactor-131-connections-store` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/131-connections-store/spec.md`
**代码基线**: `4492fda0e5843d35d3439d11a218af69a917d572`，产品与 spec 基线相同。

## Summary

只归位存储与多实例规则，保持公共 Interface 和调用方。三块 76+42+72=190 行按序迁入私有 store Module，五函数最小内部可见性，父六行接线；收益仅为维护 Locality。不新增抽象、依赖或功能，不按行数搬测试。

## Technical Context

- **模块与路径**：`crates/screenpipe-connect/src/connections/{mod,store}.rs`；engine 仅回归、不修改。
- **语言与依赖**：既有 Rust / anyhow / serde / SecretStore / std，零依赖变化。验证 stable rustc 1.98、Cargo offline/locked。
- **接口与调用方**：父复导出 `SavedConnection`、`load_store`、`save_store`、`load_connection`、`parse_connection_key`；父私有导入 `normalize_credentials`、`save_connection`、`remove_connection`、`make_key`、`load_all_instances`，子五项均 `pub(super)`，`store_path` 私有。`external_memory_sync`、manager、context 和所有其他 caller 不动。
- **数据与部署**：无数据迁移、安装或部署；保留旧 JSON、SecretStore key 与错误/恢复语义。无真实凭据、OS Keychain 或录制访问。
- **验证工具**：独立 Python `-I` runner 从 130 派生，profile AST/120 全名保持，逐一核实际 test binary。
- **性能与资源约束**：不改算法、I/O 顺序或运行资源设置；不声称性能改善。缓存或隔离不可用即 blocked。

## Constitution Check

规划前与设计后均按已读 constitution/AGENTS 核对：

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；建议不当授权 | 承接用户持续实施目标，只处理已核实独立职责；固定完整 SHA 与两个产品路径 |
| 复用、兼容、迁移和恢复明确 | 只机械归位，五公开旧路径保留，内部可见性最小，无数据迁移 |
| 录制持久化、单 writer、隐私与资源约束 | 不触录制/DB writer；保持凭据默认拒绝与错误顺序，隔离合成数据 |
| 本地 eval 与平台验证 | 120 精确回归、实编译、实际字节逆转；无 App native，不走替代编译入口 |
| 需求、任务与验收对应 | 六 FR / 四 SC → 两串行 Task；真实服务、双存储完整矩阵等 not-run 明列 |

## Project Structure

### Documentation (this feature)

`spec.md`、`plan.md`、`tasks.md`、`quickstart.md`、`checklists/requirements.md`、`scripts/checks.py`；`evidence/` 下 investigation、analysis、acceptance、manifest、rehearsal/before/after 日志。不生成无用 research/data-model/contracts。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-connect/src/connections/mod.rs` | 修改 | 三块移出，五旧公开名字复导出、五私有绑定，1415→1231 行 |
| `crates/screenpipe-connect/src/connections/store.rs` | 创建 | 195 行，仅存储/实例原文，五最小 `pub(super)` |

## Implementation & Dependencies

### T001 — 冻结合同与真实演练/基线

创建独立 runner，绑定 131/base/branch/child；原区段 381–456、488–529、830–901，结束 marker 分别为配置就绪 doc、Connection manager 标题、Helpers 标题。子前缀标准 header 四行与 `use super::*;` 两行，拼三块，撤一个尾空行；仅五个确定声明前插 `pub(super) `。

父在 Static definition types 标题前插入：

```rust
mod store;
pub use store::{load_connection, load_store, parse_connection_key, save_store, SavedConnection};
use store::{
    load_all_instances, make_key, normalize_credentials, remove_connection, save_connection,
};

```

selfcheck 核 76/42/72、6 接线、5 可见性、父1231/子195、原文恢复；120 全名与 profile AST 等于130，engine99保持。输出负例拒绝零项/错名/重名/ignored/FAILED，列表负例拒绝缺项/重名；捕获日志逐行去尾空白，包含 sccache。演练临时写产品并运行同 after 合同，finally 恢复基线/移除临时子。成功才单次 freeze 新 manifest，重新计算 fixed/protected 集合与哈希，before 同120通过且产品零diff后立即 T001 commit。固定/保护集合必须包含 129/130 源码和历史材料。

### T002 — 机械生成与正式 after

只从 manifest 写两产品。运行同120；verify、独立从实际 `read_bytes()` 拆三块/撤五可见性/撤接线与前缀，重建完整 1415 行/49813 字节 Git 基线并核 child 在基线不存在。不得取 manifest 的目标全文代替独立输入。核所有片外与历史哈希、完整范围、新文本空白和主九WIP不变，勾 T002、记录实际结果后立即单独 commit。T001→T002 严格串行、无 `[P]`。

## Migration & Recovery

无用户数据迁移；演练 finally 只恢复本片原父、移除自己独占创建的临时子。正式产品由固定 manifest 再生；失败不改原合同、不删日志、不 amend/reset。独立逆转命令在 quickstart 给出；提交失败门槛必须短路。

本地 `--no-ff` 集成后核双父、已测产品 blob、最终 feature/merge tree、精确变更路径及主 WIP；非 force 移除已合并干净 worktree、保留 branch，再独立登记总账。顶层候选状态不自动提升。

## Validation Plan

所有命令在本片 worktree 根执行；`P=specs/131-connections-store`。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR001–005 / SC001–003 | `python3 -I $P/scripts/checks.py selfcheck` | 纯本地合成输出 | 精确变换/逆转及负例通过 | acceptance |
| FR001–005 / SC001–003 | `python3 -I $P/scripts/checks.py rehearse` | 以下隔离设置 | 120 passed、finally 原父恢复/子不存在 | rehearsal.log |
| FR004/005 | `python3 -I $P/scripts/checks.py freeze` | 只冻结一次 | 新 fixed/protected 哈希 | manifest.json |
| FR004/005 / SC003 | `python3 -I $P/scripts/checks.py before $P/evidence/before.log` | 同隔离 | 120 passed、产品零diff | before.log |
| FR001–005 / SC001–003 | `python3 -I $P/scripts/checks.py write`，`python3 -I $P/scripts/checks.py after $P/evidence/after.log`，`python3 -I $P/scripts/checks.py verify` | 同隔离 | 全文/保护不变、同120通过 | after.log |
| FR001/003 / SC002 | quickstart 独立实际字节命令 | 不读 manifest/runner | 完整重建49813字节基线 | acceptance |
| FR005/006 / SC004 | `git diff --cached --check` 与精确 staged 范围、主九WIP快照核验 | 不暂存 WIP | 门槛通过才 commit | acceptance、Git |

实际构建：`cargo test --offline --locked -p screenpipe-connect -p screenpipe-engine --lib --no-run --message-format=json`。解析 compiler-artifact 的两个真实 lib binary。各 binary 先 scoped `--list` 核父18/engine99，再 `--list --exact <同白名单>`，`--list --ignored --exact <同白名单>` 核交集空，最后 `--exact --test-threads=1 <同白名单>`；connect21 + engine99，全名/顺序/逐项/summary 一致。

隔离：macOS arm64，stable rustc1.98；绝对 target `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+atomic-text-writer/target`，ORT `/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`，sccache4266。沿用130 Seatbelt profile AST，禁外网仅 localhost 合成mock/sccache、真实HOME/Keychains保护，`/tmp/sp131-*` 临时 HOME/TMPDIR/data，显式env白名单；既有缓存不可用立即停止，不下载、不换入口回退。日志捕获时去尾空白，历史证据不改。

证据必须区分：历史回归与当前实际执行；编译/字节等价与完整故障矩阵；合成 CA 与真实 TLS/pairing。真实服务/凭据/Keychain、活动/录制、App/native、多平台、性能和 C114-B1 完整矩阵均 not-run；043 blocked 不重试。任何失败/阻塞保留，不能以清单勾选代替运行。
