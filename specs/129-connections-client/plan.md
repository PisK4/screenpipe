# Implementation Plan: 连接客户端策略职责归位

**Branch**: `feature/refactor-129-connections-client` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/129-connections-client/spec.md`
**代码基线**: `de6958848370740a57cc8be8cda6c17811aed6c9`；自spec以来无产品差异。

## Summary

只把原父298–388的客户端五函数连续91行迁到一个私有client Module，原两个公开入口经父pub use保留。原18项父测试留原位，只有一个helper增加最小pub(super)并由父cfg(test)私有绑定。维护Locality改善，不新增公共能力，不声称Depth增加。

## Technical Context

- **模块与路径**：screenpipe-connect的connections；engine只参与编译与合成回归，不修改源码。
- **语言与依赖**：既有Rust/reqwest/tokio/wiremock/serde；无新增依赖，Cargo.toml/lock不变。固定stable rustc 1.98、Python -I与系统Seatbelt。
- **Interface与调用方**：`build_client_for(&dyn Integration) -> reqwest::Client`、`build_default_client() -> reqwest::Client`保留pub与原父路径。`build_client_for_with_timeouts(&dyn Integration, Duration, Duration) -> reqwest::Client`只pub(super)，父test-only use；same_origin_redirects_only与build_client_with_timeouts仍私有。原caller、68公开Module、66项注册、trait/类型与剩余父正文不动。
- **数据与部署**：无数据、配置或部署迁移；无App/native构建。运行仅temp文件、内存SQLite和localhost合成mock，禁止真实HOME/Keychains/外网服务。
- **验证工具**：独立runner由128派生，复用sandbox_profile；两crate lib由Cargo offline/locked no-run JSON定位实际binary，直接libtest精确名单执行。旧runner不重跑、不改。
- **性能与资源约束**：10秒/30秒和原重定向阈值保持原文；不新增运行分支或计算。不做性能承诺或将单次编译/测试时长当基准。

## Constitution Check

规划前及设计后均核constitution/AGENTS，全部适用项通过，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线、阶段明确 | 039/C114首个局部；两个Task，不改变完整候选状态 |
| 复用现有Module与兼容 | 原五函数机械归位；父pub use、test-only binding；无新wrapper/Adapter/配置 |
| 录制、持久化、隐私与资源 | 不触采集/DB writer；真实数据禁读写、外网禁用；只用temp/内存/loopback |
| 本地eval与平台 | 20 connect +99 engine实际白名单；无native，不走或重试043 |
| 需求、任务、证据 | FR-001–006/SC-001–004映射两个Task；实际运行、静态/结构与未运行分开 |

## Project Structure

### Documentation (this feature)

`spec.md`、`plan.md`、`tasks.md`、`quickstart.md`、`checklists/requirements.md`、`scripts/checks.py`、`evidence/{investigation,analysis,acceptance}.md`、冻结manifest及独占before/after日志。无需research/data-model/contracts重复壳。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| crates/screenpipe-connect/src/connections/mod.rs | 修改 | 移除91行并加5行接线，1676→1590；原imports/provider/trait/registry/存储/manager/渲染/helper/tests不动 |
| crates/screenpipe-connect/src/connections/client.rs | 新建 | 96行：标准header、`use super::*;`、原五函数，唯一helper可见性变化 |
| 所有其他产品/caller/测试/依赖 | 不变 | 尤其credential_proxy.rs:506–530内联CA分支不归并 |

## Implementation & Dependencies

### T001：冻结合同与同组before，立即提交

1. 基线blob `f0266289a589bf955aeea2952fa25974b14ae7a1`、SHA-256 `9998d752259b0bf8708ef73c5d4203fe25ce449f63b7809bc48e457dfd61311e`、1676行必须与git show相同。
2. expected使用唯一CA构造doc起点与Registry分隔符终点：91行，尾两个换行。父在静态定义分隔符前加mod、pub use两入口、cfg(test)/helper私有use、尾空行共5行；子header4行+glob/use空行2行+90行正文=96，父1590。仅helper一处pub(super)。选择glob是因为原doc链接还引用ProxyAuth::Header；不改原文路径或导入。
3. 断言Registry至EOF、原imports/全部18tests完整后缀不变；撤销child前缀/一处可见性/尾空行和parent接线，逐字重建基线。
4. runner固定所有其他crates/App native源码与依赖/构建配置，保护旧specs/refactoring（只排除本片与三份当前总账）。包括128完整证据、集成与R10剩余报告，集合及哈希均验证。
5. selfcheck拒绝零测试、错名、重复、ignored、FAILED输出及错误列表；rehearse只在本worktree临时写出产品，finally恢复；稳定后单次freeze，正式before日志独占创建。通过后更新Task/acceptance并即时独立提交，不留到T002。

### T002：manifest机械生成与after，立即提交

只从冻结manifest写完整父/子，不手写或再改runner/manifest。运行与before同名单/顺序的20+99检查，核可逆字节、固定保护、范围和空白；更新Task/acceptance，立即独立提交。无并行任务、无空setup/polish步骤。

## Migration & Recovery

无数据迁移。rehearse finally恢复父基线并只移除本片临时子文件；正式失败保留日志、停止，不覆盖或回填。历史证据只核哈希，不要求旧runner在新基线可运行。测试后在授权内no-ff集成，先核Master-2/HEAD/双父/已测tree/精确路径/产品/WIP，再非force移除干净源worktree，保留feature分支；总账独立提交，不改写历史。

## Validation Plan

以下命令仅在本片worktree，受runner隔离执行；正式日志只能创建一次，不脱离runner运行Cargo或binary。

| FR/SC | 精确命令或操作 | 预期结果 | 证据 |
|---|---|---|---|
| FR-001/002/003，SC-001/003 | `python3 -I specs/129-connections-client/scripts/checks.py selfcheck` | 91/5/1/1590/96可逆、自检拒绝伪通过 | 会话与acceptance |
| FR-004/005，SC-002/003 | `python3 -I specs/129-connections-client/scripts/checks.py rehearse` | 同119通过，finally产品复原 | 冻结前演练日志 |
| FR-003/005，SC-003 | `python3 -I specs/129-connections-client/scripts/checks.py freeze` | 独占manifest、固定保护集合 | manifest |
| FR-004/005，SC-002 | `python3 -I specs/129-connections-client/scripts/checks.py before specs/129-connections-client/evidence/before.log` | 同20+99通过，产品仍基线 | before.log |
| FR-001/002/003，SC-001/003 | `python3 -I specs/129-connections-client/scripts/checks.py write` | 只从manifest写父/子 | 会话 |
| FR-004/005，SC-002 | `python3 -I specs/129-connections-client/scripts/checks.py after specs/129-connections-client/evidence/after.log` | 同20+99全名/顺序/结果 | after.log |
| FR-003/005，SC-003 | `python3 -I specs/129-connections-client/scripts/checks.py verify`、`git diff --check`、`git diff --cached --check` | 全文/可逆/集合/哈希/范围/空白通过 | acceptance |
| FR-006，SC-004 | 两Task即时独立commit及本地merge/清理核对 | 局部交付，顶层不提升，9条WIP不变 | Task与独立登记 |

runner包装的精确构建命令：`cargo test --offline --locked -p screenpipe-connect -p screenpipe-engine --lib --no-run --message-format=json`。解析compiler-artifact取得screenpipe_connect、screenpipe_engine的两个test binary，拒绝缺失或目标不在既有target内。

运行名单：connect的`connections::tests::`实际--list须恰18全名，再加Bee的embedded_root_ca_parses、build_client_for_succeeds_with_bee_ca；engine的`connections_api::`实际--list须恰原99全名。每binary也按--exact给白名单--list，名单/数量必须一致；对同白名单加--ignored --list结果须空。不能要求全库无ignored，不执行live；--exact与全部全名、--test-threads=1实际运行，断言20/99逐项ok、0failed/0ignored。

隔离沿用128 sandbox_profile，stable1.98、既有feature+atomic-text-writer/target与ORT、sccache4266、独立temp HOME/TMPDIR/data、白名单env；禁外网，仅localhost合成mock/sccache，真实HOME/Keychains保护。缓存/隔离不可用即blocked，无下载或编译回退。真实TLS、CA失败告警、全部redirect分支、provider服务/凭据/录制、App/native、多平台、性能仍not-run；119项不替代完整C114运行验收。
