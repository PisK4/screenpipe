# Tasks: 连接客户端策略职责归位

**Input**: `specs/129-connections-client/` 的spec、plan、quickstart与evidence/investigation。
**Prerequisites**: 需求质量16/16、constitution与当前源码/调用方已核对；analyze无阻断后实施。
**代码基线**: `de6958848370740a57cc8be8cda6c17811aed6c9`

## Format & Evidence

仅两个US1串行Task。每项包含自己的验证闭环，完成即更新本文件/evidence/acceptance并单独commit。没有空setup/polish Task，没有并行项。勾选不是产品验收替代物；失败/受阻保留原日志并停止后续Task。

## Phase 1: User Story 1 - 集中策略且原调用方无感 (Priority: P1)

**Goal**: 客户端五函数归位，原公共路径、全部策略、片外源码与原测试不变（FR-001–006）。
**Independent Test**: 两crate实际binary同20+99全名精确运行；完整原文逆变换及固定保护集合验证（SC-001–004）。
**Dependencies**: T001完成并即时提交后，才执行T002；不并行、不分派。

- [X] T001 [US1] 在 `specs/129-connections-client/scripts/checks.py` 建立独立runner：由128复用隔离profile、原engine99全名，冻结91行/5接线/唯一helper pub(super)/父1590子96及Registry至EOF不变、child use super::*、完整逆变换；核所有固定/历史保护哈希与集合。自检拒绝零/错/重复/ignored/FAILED输出和错误列表；实际构建两个lib binary，--list核父18/engine99及20/99白名单、白名单ignored交集为空，--exact单线程执行20+99；冻结前rehearse finally复原，稳定后单次freeze及独占 `evidence/before.log` 同119通过。产品仍基线，在 `evidence/acceptance.md` 记录版本、命令、隔离、结果、限制和名单证据，更新T001后立即独立提交（FR-001–006；SC-001–004的基线与工具部分）。
- [X] T002 [US1] 仅运行manifest write机械生成 `crates/screenpipe-connect/src/connections/mod.rs` 和新私有 `connections/client.rs`：298–388连续91行迁移、父加5行接线、仅helper pub(super)、父1590/子96；两个pub入口经父pub use，所有原imports/68provider/66registry/其余正文/测试/caller不动。独占 `specs/129-connections-client/evidence/after.log` 实际同119全名/结果通过，verify及独立bytes逆转重建基线、固定保护/范围/空白检查通过；在 `evidence/acceptance.md` 记录实际被测版本与diff、覆盖限制，更新本任务后立即独立提交（FR-001–006；SC-001–004）。

## Dependencies & Execution Order

`analyze → T001（selfcheck/rehearse/freeze/before，产品不变）→ 立即commit → T002（manifest write/after/verify/独立审计）→ 立即commit`。

只实现这一US1；T001不是独立产品交付，不能做到规格或before就停。局部完成后沿已有授权no-ff、核对已测tree/双父/路径/WIP、清理干净源worktree保留branch，另作总账登记，不在Task里扩产品范围。

## Requirement Coverage

| 需求/验收项 | 任务 | 证据 |
|---|---|---|
| FR-001/002；SC-001 | T001冻结与演练、T002机械归位 | expected/完整逆变换/实际119回归 |
| FR-003/005；SC-003 | T001固定保护、T002审计 | manifest、范围与哈希、主WIP独立快照 |
| FR-004/005；SC-002 | T001 before、T002 after | 两真实binary名单/ignored/20+99逐项结果 |
| FR-006；SC-004 | T001/T002即时独立提交 | 本文件、acceptance及后续独立集成记录 |

## Blocked & Remaining Work

T001已完成：selfcheck、短路径rehearsal-02及正式before同119全名通过，1570固定/1782保护不变，产品仍基线；首次演练sccache启动失败保留日志，未进入Cargo或测试。T001已即时独立提交 `18bc98908`；全量staged空白检查因三处原始日志空白exit2，但外层串接错误仍执行提交，以 `85f9f28ed` 独立留痕，日志与提交不改写；非日志十路径空白检查exit0。T002已机械write、同119项after、verify与独立实际bytes逆转通过，父1590/子96、片外保护与原9WIP不变，更新证据后立即独立提交。局部集成、清理及总账登记另行记录，不回填历史证据。真实TLS/CA失败warning与全部redirect分支、provider/Keychain/活动/录制、App/native、多平台和性能不在本片运行范围。代理内联CA差异只登记；完整C114与039不关闭；043 native保持blocked不重试；不push/PR/发布/安装，不改主checkout原9条WIP。
