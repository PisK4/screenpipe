# Research: ACP catalog 宿主职责归位

## Decision 1：私有子Module而非顶层共享Module

**Decision**: 唯一目标为 `runtime/catalog.rs`，父runtime保持旧re-export与6个内部导入。
**Rationale**: catalog宿主同时服务App、executor和runtime，真实Npx/Binary Adapter有变化；但secret列表和生命周期仍属于runtime。子Module可读父私有列表，不必扩大其Interface。schema与installer/PATH保持内部，测试跟随owner。
**Alternatives considered**: 留原runtime会继续让目录/账户知识与协议耦合；顶层acp/catalog需要提升父私有知识；按安装/登录/PATH机械分文件会制造宽Interface与薄wrapper，均不选。

## Decision 2：登录、profile与目录同一owner

**Decision**: `isolate_claude_auth`、`run_terminal_login`、catalog外部登录和登录提示一起迁移；runtime adapter spawn跨私有seam调用同一隔离函数。
**Rationale**: 避免登录与重启覆盖不同profile，保留真实caller和同一secret列表；300秒预算及参数来源原文不变。
**Alternatives considered**: 在父保留隔离然后子回调父会分散账户规则；复制代码则出现两个实现，不选。

## Decision 3：只搬目录读取，不搬协议运行行为

**Decision**: Agent显示名/HTTP MCP选择/外部登录提示随catalog迁移；stderr阶段映射、HTTP server注册/启动和鉴权协商留runtime。
**Rationale**: 前三者只解释目录字段，后者拥有运行时序或协议状态。保留原文和调用点比按相邻行号搬移可靠。
**Alternatives considered**: 整段从553行剪到1180行会夹带stderr行为；HTTP-MCP全搬会扩大清理Interface，均不选。

## Decision 4：完整原文约束加80项固定逻辑白名单

**Decision**: 复用C119的57项和045的23项，baseline/after各80项；11个测试路径映射，逻辑名称/源码不变。第12个迁移测试install_status编译但不运行。
**Rationale**: install_status可能启动真实login shell；本切片不为覆盖数改变fixture。固定迁移原文、未迁移文本、依赖/caller/资产/pointer与core编译，结合安全白名单，能验证纯移动且不扩权限/数据接触。
**Alternatives considered**: 全跑runtime tests会碰副作用与硬编码/workspace；只看编译/0tests不能证明回归。Windows/App真实调用不伪造passed。

## Sources与未知项

基线 `5b0c29823f7d8e217300bba6a21420cfeb293287` 的完整C119报告、runtime源码及测试、mod/executor/App/engine caller；045 runner/acceptance与C119 runner/log。没有需要外部搜索或研究Agent的未解未知项，不派Agent、不调用网络。运行期版本和命令以本次日志为准。

## 设计后复核（2026-11-26）

- 核对源码：`CloudRouting`与8个函数原本为`pub`，迁移后保留；六个父内部操作原本私有，只有它们改为`pub(super)`。合同列明准确声明与真实caller。
- 静态解析新`include_str!`相对路径，确认仍指向原`crates/screenpipe-core/assets/acp/agents.json`。
- 读完12项迁移测试，确认仅需补test-only `std::collections::HashMap`，无需为了测试公开schema或读取其他父私有项；修正plan原先“只需super::*”的遗漏。
- 用Python AST只读取两份既有runner中的静态清单，确认57+23=80个互异完整名称，11个安全迁移测试均在C119清单；install_status不在清单。没有import/执行runner，没有运行Cargo或产品。
- 枚举当前13个worktree并只读feature pointer的存在状态/摘要；其中本片pointer已建立。T001将固定可复验证据，当前静态枚举不替代baseline。
- `.specify/extensions.yml`不存在，plan前后扩展hook均无须调度。设计后constitution复核无新增例外；产品、caller、依赖和资产相对固定基线无diff。

本轮只完成plan设计。baseline/after/verify、connected-code验收与Task提交均尚未执行，不把静态设计核对记为80项实际通过。
