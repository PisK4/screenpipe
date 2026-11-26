# Tasks: ACP catalog 宿主职责归位

**Input**: 本目录 spec、plan、research、data-model、contracts/interface 与 quickstart。
**代码基线**: `5b0c29823f7d8e217300bba6a21420cfeb293287`

## Format & Evidence

仅两个顺序实施 Task。每个完成实际检查、更新证据和勾选后立即单独本地 commit，不攒批、不 push。勾选不是验收；failed/blocked 不勾选，未执行平台明确 not-run。全部操作在 `feature/acp-catalog-host` worktree，脚本调用显式 `SPECIFY_FEATURE_DIRECTORY=specs/046-acp-catalog-host SPECIFY_FEATURE_NO_PERSIST=1`。

## Phase 1: 范围与前置条件

- [x] T001 在 `specs/046-acp-catalog-host/evidence/run-checks.py` 与 `evidence/manifest.json` 固定准确产品/测试原文块、单一资产、依赖、caller、已注册 worktree 的 feature pointer 存在状态/摘要、全部80个互异完整名称及11项before/after路径映射；逐项审查副作用后执行隔离离线baseline80项，记录原始日志、工具版本/cwd/HEAD/diff/完整argv/环境/退出及摘要于 `evidence/baseline.*` 和 `acceptance.md`；验证产品完全未变并立即独立commit。（FR-001–007、SC-001–003的基线）

T001固定项：

- 四个生产块采用plan的声明/doc锚点，不用易变行号或Rust括号猜测；记录每块原文摘要和完整父源码Git blob/SHA-256。固定新Module的header/import与允许差异，不用宽松正则掩盖改动。
- 公共类型`CloudRouting`及8个函数保留`pub`；六个内部操作只改`pub(super)`。`AgentLaunch`、`AgentLogin`、`AgentInstaller`、`CatalogAgent`及installer/PATH/cache细节仍私有。`RUNTIME_ONLY_ENV`唯一且留父。
- 原`serde(tag/rename_all/default)`、字段、错误、预算、installer约束及全部`cfg`/doc保持，不新增数据模型或验证规则。
- 80项=C119固定57项+045固定23项，无重复；11项迁移后仅Module前缀变化，其余69项路径不变。12项测试搬移原文（含cfg/doc/输入/断言）；`install_status_only_gates_binary_agents`只编译不运行。
- 临时HOME/TMPDIR、白名单环境、stable1.98、Cargo `--offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1`、Seatbelt禁网/拒读其他用户目录及系统Keychain，复用既有target。runner有静态自检且逐项断言80项`... ok`及零failed/ignored，不把exit0或0tests当passed。
- 快照按实际注册worktree枚举；设计时为13个，若并行会话新增worktree，记录新集合及原因后固定，不删除或改他人pointer。前后比较全部固定pointer，额外新worktree只追加观察记录，不接受已有pointer变化。043保护日志也固定不变。
- runner追加新编号日志，不覆盖失败；隔离/缓存不可用就blocked，保留输出，不下载、不改保护。

## Phase 2: User Story 1 - 既有Agent调用保持兼容 (Priority: P1)

**Goal**: 既有目录/启动/安装/登录行为归同一私有owner；所有原caller不修改。（FR-001–007）
**Independent Test**: 同一80逻辑测试迁移后逐项通过；原文/资产/依赖/caller/pointer核验与主线程connected review全部通过，not-run如实记录。
**Dependencies**: T001实际通过并已单独提交。

- [x] T002 将plan固定四个生产块与12项测试原文迁至 `crates/screenpipe-core/src/agents/acp/runtime/catalog.rs`，父 `runtime.rs` 仅删除对应块并添加私有mod、六个内部导入及原public同名re-export；include路径唯一改为 `../../../../assets/acp/agents.json`，保留所有cfg/doc与唯一login/profile实现；执行同组after80项和verify，主线程阅读真实connected代码，结果写 `evidence/review.md`、`evidence/after.*`、`evidence/verify.*` 与 `acceptance.md`；核对需求、平台限制及所有非目标零变化后立即独立commit。（FR-001–007、SC-001–003）

T002显式检查：

- `acp_boot_phase_from_stderr`、`supervised_command`、RuntimeState、terminal/进程树、MCP运行/清理、鉴权/权限、session/turn/observer/typed loop留父原文；不修C119-B1..6。
- `#[cfg(unix)]`的installer helper、`#[cfg(not(windows))]`/`#[cfg(windows)]`的`make_local_bin_visible`和测试cfg逐字随迁；macOS结果不冒称Windows/Linux通过。
- 新tests只补`use super::*`与test-only `std::collections::HashMap`；不公开schema、不整文件rustfmt。
- `acp/mod.rs`、executor、App pi/main/provider observer、engine bin/cli caller、资产、manifest/lock/config不变；core现有executor编译，不编App。
- 主线程review追踪原re-export→App/executor/runtime，以及secret单一列表、登录参数两种来源、profile覆盖、installer校验/错误/资源路径。无Agent、无workflow，不以自检替代阅读。
- 精确命令：`python3 -I specs/046-acp-catalog-host/evidence/run-checks.py after`、同入口`verify`、`git diff --check -- '*.rs' '*.md' '*.json' '*.py'`；保留完整结果和未提交产品diff版本。

## Phase 3: 收尾与交付

不增加第三个产品实施Task。T002之后，总控登记另行独立提交，维护 `docs/refactoring/README.md` 与唯一 `docs/refactoring/queue.json`，只提升046实际达到的slice状态，不回写039/045历史。按已授权范围本地`--no-ff`合入最新Master-2，再核对集成分支/HEAD/变更文件/tree；不得假定feature指针跟随合并，不删worktree、不push。若主线漂移，先核对并复验受影响行为，不覆盖并行改动。

## Dependencies & Execution Order

`设计 + tasks → analyze无阻断 → T001 baseline并commit → T002迁移/after/verify/review并commit → 总控登记 → no-ff集成核验`。

无可并行实施项：两Task共享源码和证据，T002依赖T001。US1为唯一故事，也是全部最小交付范围；不能只搬部分函数后跳过验收。并行例：无，不派Agent。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001 | T002 | T001公共面/原文固定；T002 re-export与connected review |
| FR-002 | T002 | T001→T002目录/参数/HTTP MCP及installer URL测试，资产/PATH/cache原文 |
| FR-003 | T002 | T001→T002 cloud/profile测试，terminal login原文/单一owner检查 |
| FR-004 | T002 | T001→T002 URL测试与installer原文（预算/错误/平台cfg），不执行installer |
| FR-005 | T002 | T001→T002非迁移文本/secret列表/依赖/caller摘要与邻接回归 |
| FR-006 | T001、T002 | 同一manifest，57+23=80；11项只映射路径；逐项ok、零failed/ignored；install_status只编译 |
| FR-007 | T001、T002 | baseline/after/verify日志、pointer快照、review及acceptance状态 |
| SC-001 | T002 | T001基线80/80→T002 after80/80，旧caller字节与core编译 |
| SC-002 | T002 | 原文/资产/依赖/非目标零差异，profile合成fixture |
| SC-003 | T001、T002 | 精确运行与原文/指针检查；acceptance明确全部not-run |

## Blocked & Remaining Work

T001 baseline与T002 after均实际80/80，verify及主线程review通过，见acceptance；总控登记和集成随后执行。真实Agent/Provider、登录/安装/MCP/业务HTTP/模型/录制/凭据/OS授权/App native、Windows/Linux、pin1.94、性能/压力/完整隐私链均not-run，不能外推。043官方native前置blocked不变。整体039总账并未因046局部通过而交付。
