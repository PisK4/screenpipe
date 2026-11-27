# Tasks: 连接上下文渲染职责归位

**Input**: 本目录 spec、plan、quickstart 和 evidence/investigation.md。
**Prerequisites**: 需求质量16/16；实施前只读analyze无阻塞问题。
**代码基线**: `2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5`

## Format & Evidence

仅两个严格串行US1 Task；无空setup/polish，无并行分派。每个Task实际验证完成、更新证据后**立即单独commit**，不能攒批。勾选不替代运行验收，blocked/failed/not-run如实记录。所有提交gate失败必须短路；不改原质量清单、旧spec/manifest/日志或主九条WIP。

## Phase 1: User Story 1 - 集中渲染职责、保持旧使用方式 (Priority: P1)

**Goal**: 归位render_context与独占格式化，旧Interface/输出/隐私规则保持。
**Independent Test**: 同120项精确before/after、实际名单/ignored核对、机械原文/完整bytes逆转/范围与固定保护。
**Dependencies**: T001完整通过并即时提交后才执行T002。

- [X] T001 [US1] 在 `specs/130-connections-context/scripts/checks.py` 建本片独立runner（从129派生但绑定本base/branch），两有序原文块151+27=178行/父新增3行接线/零可见性变化/父1415子183完整正逆变换；原Multi-instance区段、全部旧tests/caller/129client和片外产品原文不变，固定/保护集合重新计算。保留129 profile AST与engine99名单，connect原20加 `connections::trello::tests::trello_context_exposes_proxy_without_credentials` 为21，共120；真实two lib binary先scoped `--list`核父18/engine99，再白名单`--list --exact`及`--list --ignored --exact`核交集零，最后`--exact --test-threads=1`逐项执行。运行selfcheck拒绝五伪通过与两列表错误并检查sccache捕获无尾空白；rehearse同after且finally实际恢复父基线/移除自己新建的child，单次freeze `evidence/manifest.json`，正式before至独占`evidence/before.log`。稳定1.98/offline/locked/既有targetORT/sccache4266/短tempHOME-TMPDIR-data/显式env/Seatbelt禁外网仅localhost合成mock与真实HOME-Keychains保护，不可用停不下载回退。核120逐项通过、产品零diff、child不存在、范围哈希/主九WIP/全量空白，写`evidence/acceptance.md`并勾T001后**立即独立commit**，不先写T002产品。（FR-001–006；SC-001–004）

- [X] T002 [US1] T001提交后仅由冻结manifest机械写 `crates/screenpipe-connect/src/connections/mod.rs` 与唯一新增私有 `crates/screenpipe-connect/src/connections/context.rs`，子use super::*复用父私有load_all_instances，零可见性变化、旧入口父pub use、其他原文不动；运行独占`evidence/after.log`同120项并verify。独立读取实际父/子bytes，不调用expected或用manifest目标全文替代：去六行前缀、补唯一尾空行、分151/27两块、撤三行接线、在原Multi-instance/Helpers marker前依次插回，完整重建基线56713字节/SHA。核before/after同全名/顺序/逐项结果、固定/保护集合及哈希/精确范围、主九WIP、产品及全部日志/非日志全量空白；runner/manifest/旧日志不改。结果入`evidence/acceptance.md`，同步spec状态与勾T002后**立即独立commit**；之后按已测tree本地no-ff、核双父/精确路径/产品/WIP，再移除干净已合并worktree保留branch，独立登记不回填历史。（FR-001–006；SC-001–004）

## Dependencies & Execution Order

T001 → selfcheck/rehearse/freeze/before实际通过 → 即时commit → T002 manifest写产品/after/独立审计 → 即时commit → 本地集成核对/清理/独立登记。

没有并行机会，两Task共享父源码、runner、manifest和验收；不分派。最小可交付范围是US1的完整两Task，不能把before或规格当成源码落地。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 实际验证与证据 |
|---|---|---|
| FR-001/002，SC-001 | T002 | T001/T002完整原文、旧入口/零可见性、同120回归 |
| FR-003/005，SC-003 | T001冻结、T002机械生成 | expected自检、独立bytes逆转、fixed/protected/范围/主WIP |
| FR-004，SC-002 | T001/T002 | 实际binary名单/选中ignored空/精确120逐项，before/after独占日志 |
| FR-006，SC-004 | T001/T002各即时提交 | Task commit身份、后续no-ff/tree双父路径/清理与独立登记 |

## Blocked & Remaining Work

T001与T002的selfcheck/rehearse/freeze/before/after/verify实际exit0，21+99逐项通过，父完整逆转基线且after产品通过；1571固定/1797保护、冻结身份、范围和主九WIP文件哈希保持，T001 `eb9c5b268` 与T002 `dd2bd5aa5` 均已立即单独提交。随后才做本地集成、清理与独立登记。真实服务/TLS/凭据/Keychain/活动/录制、App/native、多平台/性能不在本片运行范围；043必需native保持blocked、不重试。120项非全部编码、ICS、空配置/加载失败等分支的直接验收；engine99非所有路由/provider覆盖。完整C114其余职责与039整轮不关闭。不push/PR/发布安装。
