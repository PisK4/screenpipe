# Implementation Plan: 连接上下文渲染职责归位

**Branch**: `feature/refactor-130-connections-context` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/130-connections-context/spec.md`
**代码基线**: `2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5`；与 spec 相同，产品尚未改动。

## Summary

只将 render_context、CredentialConnection 和三个独占格式化 helper 从父文件两处原文区段迁入唯一私有 `connections/context.rs`。父三行接线保留旧入口，子 `use super::*;` 继续调用父私有 load_all_instances，零可见性变化，无 store 先行依赖。改善 Locality，不改变 Interface 或行为，不以减行数证明 Depth。

## Technical Context

- **Module 与路径**：`screenpipe-connect::connections`；仅父 `mod.rs` 与新增 `context.rs`。129 `client.rs`、其余产品及全部 tests/caller 不动。
- **语言与依赖**：现有 Rust/reqwest/serde/OAuth/ICS/SecretStore；不新增依赖。实际构建固定 stable rustc 1.98.x、Cargo offline/locked；Python 只以 `python3 -I` 执行。
- **Interface 与调用方**：`pub async fn render_context(screenpipe_dir: &Path, api_port: u16, secret_store: Option<&SecretStore>) -> String` 保持，父 `pub use context::render_context;`；Pipe、foreground caller 和 Trello test 不改。
- **数据与部署**：无数据或部署迁移；只在 macOS 隔离合成环境编译/测试，不打开真实 SecretStore/vault 或产品实例。
- **验证工具**：本片独立 runner，派生129的名单执行/隔离方式；本片新增两块有序机械迁移自检及 Trello 白名单。禁用宽泛 provider 过滤；只构建两个 lib test binary。
- **性能与资源约束**：算法、分支和顺序不变，无性能目标或测量结论；不占用录制路径或新增 DB writer。

## Constitution Check

规划前及本设计后均已核对 constitution 与 AGENTS；无偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；建议未被当作授权 | C114 第二个有界局部，基线固定；store 先行建议经源码复核不采用；既有039执行授权不扩展外发/真实数据 |
| 复用、兼容和恢复明确 | 旧入口复导出，全部旧 caller/tests 留位；父私有加载复用，无新 Adapter；演练 finally 和完整字节逆变换 |
| 录制、单 writer、隐私与资源约束 | 无采集/DB 架构或持久化改动；合成临时数据、内存 SecretStore、HOME/Keychains 与外网隔离 |
| 最窄本地 eval / 原生入口 | 120 精确既有测试，构建两个普通 crate 的 lib；不运行 native，不重试043，不做编译入口回退 |
| 需求、任务和证据对应 | 六FR四SC由两个严格串行US1 Task覆盖；每Task实测后立即commit，not-run不升格passed |

## Project Structure

### Documentation (this feature)

`specs/130-connections-context/`：spec.md、plan.md、tasks.md、quickstart.md、checklists/requirements.md、scripts/checks.py、evidence/investigation.md、evidence/analysis.md、evidence/acceptance.md、evidence/manifest.json、独占 rehearsal/before/after 日志。已有调查涵盖决策，无 research/data-model/contracts 空壳；需求质量清单在实施期间只读。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-connect/src/connections/mod.rs` | 修改 | 移两块178行，加3行接线；1590→1415，原其余内容完整保持 |
| `crates/screenpipe-connect/src/connections/context.rs` | 新建 | 私有渲染实现，183行；只有render_context仍pub，其余名字仍私有 |

不修改原 imports、client.rs、68公开provider Module、66注册、trait/类型、存储/manager、多实例加载、require_str/safe config、所有原测试、caller、schema或绑定。不触碰主九条WIP或旧证据。

## Implementation & Dependencies

严格 T001 → 即时独立提交 → T002 → 即时独立提交；没有并行或外部分派。

### T001：冻结合同与 before

1. 新独立 runner 从129派生，绑定本片 base/branch/spec/source/child。保留129 `sandbox_profile` AST及engine99名单；connect名单仅加入 `connections::trello::tests::trello_context_exposes_proxy_without_credentials`，21+99=120。
2. 原文有序区段：基线827–977（类型别名/Pi context标题/render_context，151行），1050–1076（三helper，27行）。以唯一marker定位并断言行数与顺序；第二块之前的72行多实例区段原文保留。新 child = 标准四行header + 两行glob/import + 两块拼接仅去最后一尾空行，共183行；父新增 `mod context;`、`pub use context::render_context;`、空行，共三行，1415行。无可见性替换。
3. 验完整基线1590行/56713字节/SHA ce82b395c1e9c91b89aca987e16858b4022848d8105cf216122824296235bc2c；正/逆变换重建完整原文，父 tests 完整后缀相等，原imports/注册不动。
4. fixed：受管 crates、native src、Cargo/lock/toolchain/build配置，排除本片两产品；protected：旧 specs/refactoring证据，排除本spec和三当前总账。集合数量实时计算；包括129全材料、client.rs、R10剩余复核。
5. selfcheck 拒绝零项/错名/重名/ignored/FAILED及列表重复/缺失，验证profile/名单来源和两块可逆；rehearse 临时写拟迁产品、运行同after合同，finally始终恢复父并移除本runner创建的child。禁止删除预存在目标。
6. 演练通过后单次独占freeze manifest，正式before运行同120；日志独占创建，sccache与command输出在捕获时逐行去尾空白，不事后改日志。自检捕获格式避免重演129日志空白例外。
7. 实核before全名/顺序/逐项结果、产品零diff/child不存在、固定保护/主WIP与全量空白，更新acceptance和T001标记，立即独立commit。所有gate与commit失败短路；不把T002产物攒进。

### T002：机械产品与 after

1. 只由冻结manifest生成父/child，不手写或调整产品正文；runner/manifest/before/rehearsal冻结不变。
2. 实际after同120、前后verify、固定/保护集合与范围核对；从日志独立比对名单与结果。
3. 独立读取实际父/child bytes，去六行前缀、恢复唯一尾空行、按151/27行分离两块、撤销三行父接线，在保留的Multi-instance/Helpers marker前分别插回，完整重建56713字节/SHA，不调用expected或用manifest目标正文当逆转依据。
4. 产品、所有非日志及日志全量空白检查通过；不修原warning或行为。更新spec/acceptance/tasks后立即独立commit。

## Migration & Recovery

无用户数据、配置或migration变更；仅源码文件归位，无服务启停。演练finally恢复基线、只移除本次独占创建的child；失败保留日志，未满足门槛停止，不换入口或下载。

两Task提交后按既有授权本地 `--no-ff`；合并前核Master-2仍精确基线与索引空、feature干净及主九条WIP身份。合并后核分支/HEAD/双父、tree等已测feature、精确路径和产品身份/WIP；再非force移除干净已合并源worktree，保留branch。独立四路径总账记录，不回填本spec/129历史。若主分支变化先重新评估，不以autostash/reset覆盖。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001/003/004/005 | `python3 -I specs/130-connections-context/scripts/checks.py selfcheck` | 静态自检，不是运行验收 | 178/3/0/1415/183可逆，120名单及负例拒绝、profile不变 | acceptance |
| FR-001–005 | `python3 -I specs/130-connections-context/scripts/checks.py rehearse` | 与after相同隔离 | 同120通过，finally完整恢复基线 | 独占rehearsal.log |
| FR-003/005 | `python3 -I specs/130-connections-context/scripts/checks.py freeze` | 产品仍基线，child不存在 | 单次独占manifest，fixed/protected重算 | manifest |
| FR-002/004，SC-002 | `python3 -I specs/130-connections-context/scripts/checks.py before specs/130-connections-context/evidence/before.log` | 临时合成/离线/Seatbelt | 21+99逐项passed，零ignored交集，产品仍基线 | before.log/acceptance |
| FR-001/003 | `python3 -I specs/130-connections-context/scripts/checks.py write` | T001提交后 | 只写冻结父/子 | acceptance |
| FR-001–005 | `python3 -I specs/130-connections-context/scripts/checks.py after specs/130-connections-context/evidence/after.log`、`python3 -I specs/130-connections-context/scripts/checks.py verify` | 同before | 同120/固定保护/范围/完整原文passed | after.log/acceptance |
| FR-003/005 | 独立实际bytes逆转；`git diff --check`、新路径no-index检查及`git diff --cached --check` | 不调用expected | 基线完整还原；无空白错误 | acceptance |
| FR-006 | 每Task精确stage/父HEAD/范围核对后commit；本地no-ff身份、清理与独立登记 | 无stash/force/push | Task独立、tree双父路径正确、分支保留 | commit/后续集成记录 |

runner实际包装构建命令为 `cargo test --offline --locked -p screenpipe-connect -p screenpipe-engine --lib --no-run --message-format=json`；由compiler-artifact定位两真实binary。各binary先scoped `--list`（父18、engine99），再 `--list --exact <全部白名单全名>`（21/99）及 `--list --ignored --exact <同白名单>`（交集0），最后 `--exact --test-threads=1 <全部白名单全名>`。日志记录全部命令与逐项输出；不要求全crate无ignored、不运行provider live。

实际stable1.98、既有feature+atomic-text-writer/target与ORT、sccache4266、`/tmp`短临时HOME/TMPDIR/data、显式环境；沿用129 profile，禁外网仅localhost mock/sccache，保护真实HOME/Keychains。缓存/隔离不可用即停。没有全量仓库测试、真实服务/TLS/凭据/录制、App/native、多平台或性能验收，043保持blocked。现有测试未直接覆盖全部编码/ICS/空配置等分支，不把机械保持当完整行为运行证明。
