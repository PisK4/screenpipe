# Tasks: Pi 配置职责归位

**Input**: 本目录 spec、plan、research、contracts/config-owner 与 quickstart。
**Prerequisites**: 设计完成；实施前先只读 analyze，无阻断才执行。
**代码基线**: `5c1f06e25c071491dcb9612809f85432446445cf`

## Format & Evidence

仅两个顺序实施 Task；完成一个立即单独本地 commit，不攒批。勾选不代替实际验收；失败/blocked 保持未完成并保留原日志。没有可并行项，不派Agent、不启Workflow。

## Phase 1: 固定范围、原文与隔离基线

- [x] T001 在 `specs/047-pi-config-owner/scripts/checks.py` 和 `evidence/manifest.json` 固定基线 Pi blob、plan 五组生产原文与 doc/cfg、8+1 公共签名、75 测试声明/属性、66 逻辑名及 19 条 before→after 路径映射、全部 caller/依赖/资产、全部注册 worktree `.specify/feature.json` hash/不存在状态及 C119–C122 历史证据；先自检 parser/期望父子内容和隔离前置，再用 stable1.98/既有target/cache/临时HOME与数据根/显式env/Seatbelt禁网和用户目录读取保护执行 `python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py baseline`，精确66项和独立 `pi-settings-migrate` example compile 均exit0、保护快照不变；写独占 `evidence/baseline.log` 和 `acceptance.md`、勾选本Task后立即独立commit。对应FR-001..007、SC-001..004；此Task不改产品、不导入执行历史runner、不持久化feature pointer。

## Phase 2: User Story 1 - 调用兼容的配置职责归位 (Priority: P1)

**Goal**: 配置 Implementation/锁/测试同owner，全部旧调用与配置行为不变。
**Independent Test**: after同66逻辑测试（19新前缀+47旧前缀）和example compile；verify与主线程connected-code review。
**Dependencies**: T001成功且已独立commit。

- [x] T002 [US1] 严格按T001 manifest把配置闭包迁入 `crates/screenpipe-core/src/agents/pi/config.rs`，父 `pi.rs` 仅增加私有module、显式8项re-export并删除迁移原文；保留inherent method原路径且无wrapper，PI_SETTINGS_LOCK/两个compat常量/marker与19项测试随owner，唯一doc链接目标限定例外按plan，其他cfg/doc/ignore/错误/顺序/函数文本保持；ignored父子执行器E2E及其余生产/测试留父。执行 `python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py after`（66项+example compile）与 `.../checks.py verify`，分别独占 `evidence/after.log`、`evidence/verify.log`；完成8+1旧Interface、App/Pipe/ACP/engine/example callers、原文/资产/依赖/全部pointer/历史证据的主线程connected review，写 `acceptance.md` 逐FR结果与warning/not-run，`git diff --check`通过、勾选后立即独立commit。对应FR-001..007、SC-001..004；不顺带修C122-B1..B5/warning/043，不改变App/core语义或其他owner。

## Phase 3: 收尾与总控交付

这不是第三个实施Task。T002后核对spec/plan/tasks/acceptance一致，在独立总控登记提交记录047局部实施/验收与实际Task SHA；保留C122候选整体not-run/not-integrated。按既有授权核主线现场、有界diff/保护证据后本地no-ff集成；合并后核分支/双父/HEAD/五类状态与完整tree。不push/install/delete worktree；不得把文档登记、切片passed或合并当039整轮完成。

## Dependencies & Execution Order

specify → plan → tasks → analyze → T001 baseline → T001 commit → T002迁移/after/verify/review/acceptance → T002 commit → 总控登记/本地集成。两个Task都涉及相同manifest、源码和验收状态，不能并行。MVP是完整US1，不提供只有搬文件而无验证的半片。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001 / SC-001，8+1与caller | T001固定、T002迁移 | manifest、verify、connected review |
| FR-002/003 / SC-002，唯一owner和原文 | T001固定、T002 | 完整父子期望内容、doc例外、75属性/19映射 |
| FR-004 / SC-003，66同组+example | T001、T002 | baseline.log、after.log |
| FR-005，未迁移代码不变 | T001、T002 | 仅两产品路径、caller/资产/依赖hash |
| FR-006，隔离与证据保护 | T001、T002 | env/profile/快照与独占日志 |
| FR-007 / SC-004，逐Task与诚实交付 | T001、T002 | 两提交、acceptance、总控/集成事实 |

## Blocked & Remaining Work

T001 与 T002 均已完成并分别提交；T002 的产品迁移、after、verify、connected-code review 与 acceptance 已记录。真实 Pi/Bun/Provider/App native、Windows/Linux、负载/并发/完整权限PII链 not-run；043native 仍 blocked，C122整体与039整轮不由本片关闭。
