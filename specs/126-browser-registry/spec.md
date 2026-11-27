# Feature Specification: Browser registry handlers 职责归位

**Feature Branch**: `feature/refactor-126-browser-registry`
**Created**: 2026-11-28
**Status**: Draft
**Input**: SDD 039 / R10 第十三个局部切片：将 Browser registry 描述、请求体、handlers 与脚本嵌入集中到私有 Module，保持调用者可见行为。

## Baseline & Scope

- **代码基线**：`911478863fe791418d4141cbb17eb13b98f7b4f7`（125 登记后的本地 `Master-2`）；隔离 worktree `.claude/worktrees/feature+browser-registry` 初始干净。主 checkout 的既有 `docs/features` WIP 不属于本片。
- **所属阶段**：工程结构重构，不改变本地全开放版产品能力。
- **覆盖模块**：`crates/screenpipe-engine/src/connections_api.rs` 的 682–1075（394 行，含尾空行），目标为新建私有 `connections_api/browser_registry.rs`。
- **来源与前序规格**：SDD 039 的 R10 调查与本轮本地源码盘点；沿用 124/125 的精确 99 项回归与本地集成纪律。
- **已确认决定**：有界实施、每 Task 单独提交、局部验收后本地 `--no-ff` 集成；合并后移除 worktree、保留分支；不 push。
- **待定事项**：无。符号、导入、脚本路径与测试位置均已盘点，编译演练在冻结前验证。
- **非目标**：不修改 router 注册、BrowserRegistry 实现、浏览器传输、JS 文件、父级测试、调用方或依赖；不改变认证、会话归属、超时、验证与错误映射；不运行真实浏览器、App/native、真实录制或凭据验收；不关闭 R10 或 SDD 039。

## User Scenarios & Testing

### User Story 1 - 浏览器注册与控制合同保持不变 (Priority: P1)

维护者需要将同一 Browser registry 职责集中到私有 Module，调用方继续通过现有路径列出浏览器、读取状态、导航、获取页面快照、按 ref 操作和执行脚本；列表与详情中的操作说明保持原样。

**Why this priority**: 错接 handler、改变脚本内容或丢失 session owner 会破坏浏览器控制；本轮只改变源码归属。
**Independent Test**: 在隔离环境迁移前后运行同一 lib 的 `connections_api::` 99 项既有测试，逐项全名及结果一致；冻结父/子全文、脚本哈希与可逆性断言通过。

**Acceptance Scenarios**:

1. **Given** 浏览器列表、详情和六条 registry 路由，**When** 完成职责归位，**Then** 路径、方法、注册顺序、描述文本与请求/响应合同保持不变。
2. **Given** 带 session owner 的 navigate/act/eval 请求或 malformed URL、无效 action/ref、断连、超时，**When** 由迁出 handler 处理，**Then** 既有参数传递、默认值、上限和错误映射原文保留。
3. **Given** snapshot/act 使用的内嵌 JS，**When** Rust 源文件移动一级目录，**Then** 仍嵌入同一原文件的同一内容；JS 和测试文件不移动。
4. **Given** 父级现有测试，**When** 实施迁移，**Then** 测试模块与测试全名不变，测试仅经必要的父级导入继续访问 helper/常量。

### Edge Cases

- 迁移块包含分区注释与 1075 尾空行，router 从 1076 开始且留在父级。
- `format_browser_description` 在块外生产代码两处使用，不能只导入六个 handler。
- `SNAPSHOT_SCRIPT` 与 `browser_act_script` 在父级只有测试直接引用，使用 `#[cfg(test)]` 导入；测试位置和内容保持不变。
- 三个请求体是父 router 注册 handler 的参数类型，需与 handler 同为 `pub(super)`；字段仍私有，`ACT_ACTIONS` 仍私有。
- 两处 `include_str!` 必须按新文件位置加 `../`，不是移动 JS；该路径调整是机械迁移之外明确允许的字面量变化。

## Requirements

### Functional Requirements

- **FR-001**: 将上述 394 行迁入唯一新增产品源码 `connections_api/browser_registry.rs`；除明确列出的接线、导入、可见性与两处嵌入路径外，迁移正文逐字节保留。
- **FR-002**: 六条 registry 路由与 `list_connections` / `get_connection` 的调用保持不变，保持全部参数、默认值、上限、响应与错误映射；不新增 wrapper、trait、依赖或抽象。
- **FR-003**: 两个 JS 原文件原地不变；子文件的嵌入路径分别改为 `../browser_scripts/snapshot.js` 与 `../browser_scripts/act.js`，编译时内容一致。
- **FR-004**: 父级测试正文不改、不移动；同一组 99 项全名在演练、preflight、before、after 中均为 99 passed / 0 failed / 0 ignored，拒绝零测试、错名、重复名与覆写日志。
- **FR-005**: 从子文件正文逆转两处路径、12 处可见性，恢复尾空行，撤销父级接线与导入调整并拼回，可逐字节还原基线；冻结父/子全文及固定/保护文件哈希，限制产品路径为父/子两条。
- **FR-006**: 本地隔离验证不访问真实 HOME 数据、Keychains、真实服务或外网；现有缓存或 sccache 不可用时报告 blocked，不下载或回退裸构建。

### 可见性与导入增量

| 分类 | 符号 | 目标 |
|---|---|---|
| 父级生产共用 | `format_browser_description`；`list_browsers`、`browser_get_status`、`browser_run_navigate`、`browser_run_snapshot`、`browser_run_act`、`browser_run_eval` | 7 个函数 `pub(super)`，父级生产导入 |
| 父级测试共用 | `SNAPSHOT_SCRIPT`、`browser_act_script` | `pub(super)`，父级 `#[cfg(test)]` 导入；子模块内部仍使用 |
| handler 签名必需 | `BrowserEvalBody`、`BrowserNavigateBody`、`BrowserActBody` | 类型 `pub(super)`，字段保持私有；父级无需导入类型名 |
| 块内独用 | `ACT_ACTIONS` | 保持私有 |
| 块外独用类型 | `BrowserRegistry` | 父级导入保留 |
| 迁移块独用类型 | `BrowserSummary`、`EvalError` | 从父导入移至子模块显式导入；父级测试中的全限定路径不变 |
| 共享导入 | `HeaderMap`、`State`、`Path`、`StatusCode`、`Json`、`Deserialize`、`json`、`Value`、`ConnectionsState` | 父级不改，经 `use super::*` 使用；`HeaderMap` 还被既有 sibling 使用 |

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| registry HTTP 路由 | 父文件六条 `.route()` | 原样保留于父级 | 路径、方法、顺序不变 |
| 列表与详情描述 | 父文件 576、605 调用 helper | 经私有子模块导入同一 helper | 文本逐字节不变 |
| snapshot/act 脚本 | `src/browser_scripts/` 两文件 | 只修正 `include_str!` 相对路径 | 文件、内容和 JS 测试位置不变 |
| navigate/act/eval | session owner、验证、超时与错误分支 | 原文迁移 | 不增删运行分支 |
| 既有测试 | 父级四个测试模块共 99 项 | 保持正文、模块路径和测试全名 | 逐项名单与结果一致 |

### Migration & Recovery Boundaries

- **保留与迁移**：只迁移 Rust 源码归属；无用户数据、设置、数据库或部署迁移。
- **恢复要求**：冻结前演练用 `finally` 恢复父文件并移除仅由演练创建的子文件；机械逆变换证明可还原源码。已合入后的撤回应另建修复切片，不重写历史。
- **数据保护**：不删除或改写已执行 migration，不移动或清空用户数据。
- **安全边界**：现有认证、会话归属、OS 授权和隐私保护不变；仅临时合成数据和 loopback mock。

## Success Criteria

### Measurable Outcomes

- **SC-001**: 基线父 3338 行，目标父 2952 行、子 401 行；块 394 行、父级接线净增 8 行；12 处可见性、两处路径和导入调整的逆向断言通过。
- **SC-002**: 演练、preflight-01、before、after 的同一 lib 测试二进制全名一致，均 99 passed / 0 failed / 0 ignored。
- **SC-003**: `verify` 确认完整目标、固定/保护哈希、测试名单、测试正文与 router 原样保留，产品变化仅父/子两条路径。
- **SC-004**: 精确命令、代码版本、隔离条件与未运行项有持久证据；每个 Task 通过后立即独立提交。

## Acceptance Evidence

- **证据记录**：`evidence/acceptance.md`；冻结合同在 `evidence/manifest.json`，独立 runner 在 `scripts/checks.py`。
- **对应关系**：FR-001/002/003/005 → 全文、脚本哈希与可逆性；FR-004 → 99 项精确回归；FR-006 → 隔离 profile 与显式环境；全部结果写入验收。
- **环境要求**：Rust stable 1.98、offline/locked、既有 target/ORT cache、临时 HOME/TMPDIR/data、显式环境、Seatbelt 禁外网仅放行 loopback mock/sccache，保护真实 HOME 与 Keychains。
- **完成条件**：检查实际通过后记录命令与版本；failed、blocked、not-run 不算 passed。字符串断言不是 JS DOM 行为测试；不声称真实浏览器或完整控制协议已验收。

## Assumptions

- 13 个块内顶层符号没有其他文件直接引用；全仓源码盘点依据见 `evidence/investigation.md`。
- 沿用既有私有子模块 `use super::*` 形状，不声称公共 Interface 缩小或 Depth 增长。
- 99 项回归包含 description/脚本结构断言、URL parser 断言和合成 browser eval owner 检查；不覆盖六条 registry 路由的全部真实运行行为。本片不提升 R10 或 SDD 039 顶层状态。
