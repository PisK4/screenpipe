# Implementation Plan: 连接设置死代码与类别顺序单一来源

**Branch**: `feature/connections-dead-code` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Input**: `specs/139-connections-dead-code/spec.md`
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`；相关三个产品 blob 与 spec 一致，独立工作区无产品 diff。
**状态**: T001–T003 已实施并完成本地验收，逐 Task 本地提交；2026-12-01 按追加授权合入 Master-2，集成复验通过；未推送。

## Summary

删除 fetchIntegrations 内无消费者的 connected 计算和失效注释，删除未使用的 initialConnected 类型/父参/测试参数；把 18 项 CATEGORY_ORDER 原样搬到已经被容器引用的 constants 模块。原状态、handler、比较器、规范化、映射和其他公开接口不动。不引入抽象、依赖、配置或额外文件。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri` 的连接设置、ComposioCard 与 constants。
- **语言与依赖**：TypeScript/React，沿用当前锁定依赖、Bun 1.4.5、Vitest 1.6.1；无新增依赖。应用有本地 node_modules，不使用临时下载替代。
- **接口与调用方**：ComposioCard 仅保留 toolkit/onChanged；父级五处和测试一处同步。constants 新增命名导出 `CATEGORY_ORDER: string[]`，不使用 as const 改窄类型；容器既有 import 增加同名符号，比较器无需改动。standalone chat 的现有命名 import 不改。
- **数据与部署**：无 schema、设置、凭据或服务迁移；不访问真实 HTTP、用户数据或外部账号。
- **验证工具**：Bun/Vitest、应用既有 typecheck、Git 与一次性 Python 精确变换断言；无原生运行需求。
- **性能与资源约束**：不承诺性能数字；不改变轮询、TTL、重试、状态生命周期或认证资源管理。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 用户完整落地 R09 的授权；spec 固定完整 SHA、三个 blob、五文件白名单与非目标 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 数组搬入既有 constants 依赖；无新模块关系，无数据迁移；独立 Task 提交可被后续授权反向恢复 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触碰采集、DB writer、权限、凭据实现或真实数据；原认证与状态合同保留 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | 既有四文件回归、常量测试和 typecheck；App/native/真实授权 not-run，不用裸 native 工具 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | 四 FR/两 SC 对应三任务；analysis、acceptance 区分静态等价、合成测试与未执行项 |

## Project Structure

### Documentation

本目录只维护 spec.md、plan.md、tasks.md、checklists/requirements.md、analysis.md、acceptance.md。无新数据实体或外部协议，不生成 data-model/contracts/research/quickstart 来重复事实。

### Source Code（相对应用目录）

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `components/settings/connections-section.tsx` | 修改 | 删除局部死计算、五个 prop；删除本地数组并增加 constants import；其余全文保持 |
| `components/settings/composio-card.tsx` | 修改 | 只删除 initialConnected 类型一行 |
| `components/settings/__tests__/composio-card.test.tsx` | 修改 | 只删除一处 initialConnected 测试参数 |
| `lib/constants/connections.ts` | 修改 | 原样新增 CATEGORY_ORDER 导出；将原跨文件同步注释改为同模块说明；其余全文保持 |
| `lib/constants/__tests__/connections-suggestions.test.ts` | 修改 | 复用既有测试文件，追加原 18 项顺序与 normalize 边界断言 |

## Implementation & Dependencies

1. **T001**：完成 spec/plan/tasks、需求检查与一致性分析，记录已完成依赖安装、四文件 37 项回归、常量测试 20 项及 typecheck 的基线结果。文档独立提交。
2. **T002**：精确删除 connected 局部计算/对应失效注释及 initialConnected 七处命中。由基线对三个修改文件施同一删除并断言全文相等；确认 composioConnected 活链、onChanged 未改。运行同口径四文件回归与 typecheck，记录结果后独立提交。
3. **T003**：原样移动数组到 constants 顶部，组件 import 同名符号，删除组件原数组及它的同步注释；constants 原同步注释同次更新。比较器、normalize 和 BY_ID 全文不变。扩充既有常量测试，执行最终同口径四文件回归、完整常量测试和 typecheck，完成范围检查与状态同步后独立提交。

三任务顺序依赖，同文件修改不并行。纯删除不是故障修复，不伪造红灯；新测试验证公开常量及既有规范化输出，不复制生产比较器来冒充组件集成测试。

## Migration & Recovery

无用户数据或配置迁移，无真实连接启停。任一失败先区分环境与本次改动，不扩大到请求/状态/认证实现，不改测试来掩盖产品回归。保留逐 Task 提交供审阅；后续回滚须有明确授权，不 reset、不清理用户目录、不改他人 worktree。

## Validation Plan

以下命令 cwd 为本 worktree 的 `apps/screenpipe-app-tauri`，PATH 包含 `/Users/pis/.bun/bin`。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002、SC-001 | `python3 -I`：读取基线 `git show`，只执行列明的唯一删除；断言三个文件与工作区全文相等；应用内搜索 initialConnected | 静态源码，不执行产品 | 精确相等；七处命中归零，活状态链不变 | acceptance T002 |
| FR-003、SC-001 | `python3 -I`：提取基线数组，核新增导出值逐字符相等；按删除/搬移/import/注释构造目标文件并断言全文相等 | 静态源码 | 比较器、normalize、BY_ID 及其他内容不变 | acceptance T003 |
| FR-001/002/004、SC-002 | `bun run test:vitest components/settings/__tests__/composio-card.test.tsx components/settings/__tests__/connection-descriptions.test.tsx components/settings/__tests__/integration-icon-keys.test.ts components/settings/__tests__/connection-credential-forms.test.tsx` | 既有 jsdom/mock fixture | 与基线同口径：4 files / 37 passed，exit 0 | acceptance T002/T003 |
| FR-003/004、SC-002 | `bun run test:vitest lib/constants/__tests__/connections-suggestions.test.ts` | 真实纯函数、合成输入 | 既有 20 项及新增原顺序、空值/空白/未知非空/缩写断言全部通过，单独报告数量 | acceptance T003 |
| FR-002/004、SC-002 | `bun run typecheck` | 全应用静态类型检查，脚本 `bun x tsc --noEmit` | 基线 exit 0 → 改动后 exit 0 | acceptance T002/T003 |
| SC-001/002 | `git diff --check 15687042cac103807721a52546581aa06b491ec3`；路径白名单、其他 caller/锁文件/配置/pointer 核对 | 本地 Git | 五文件及本规格目录之外零差异、无 pointer、检查 exit 0 | acceptance T003 |

数组/比较器精确相等构成行为等价的静态证据，不宣称跑过真实 ConnectionsSection 的分组交互。未运行 App、浏览器、native、全仓测试、真实 OAuth/HTTP/凭据/设备/磁盘；不把 mock/typecheck 升级成这些证明。
