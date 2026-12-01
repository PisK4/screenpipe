# Implementation Plan: 录制设置封闭死代码清理

**Branch**: `feature/recording-settings-dead-code` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Input**: `specs/138-recording-settings-dead-code/spec.md`
**代码基线**: `15687042cac103807721a52546581aa06b491ec3`，产品 blob `893184135ac44656983112bee14ed814d2703a8a`。
**状态**: 已实施并本地验收，三个任务各自本地提交；2026-12-01 按追加授权合入 Master-2，集成复验通过；未推送。

## Summary

只删除 RecordingSettings 内已确认无消费者的封闭代码。除精确删除点外，文件必须与基线逐字符一致。不创建抽象或替代选项生成逻辑，不强造纯删除的红灯测试。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/components/settings/recording-settings.tsx`。
- **语言与依赖**：TypeScript/React，沿用本地锁文件依赖；不新增依赖。
- **接口与调用方**：组件导出、三个 searchIndex 导出及调用方不改。favicon 同名外部模块不改。
- **数据与部署**：无配置/schema/用户数据迁移，无服务或设备启停。
- **验证工具**：Bun 的现有 Vitest 与 typecheck 脚本；依赖用 `bun install --frozen-lockfile --ignore-scripts`。
- **性能与资源约束**：不声称性能改善；保留两个 SQL 订阅、缓存预热和所有活动逻辑。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| I 范围、基线、授权明确 | 完整 SHA/blob；用户已要求完整落地 C035 与 R09，本目录仅 C035 |
| II 录制、持久化、隐私 | 不修改这些活动路径；通过精确源码比对保持写入/Apply/权限逻辑 |
| III 兼容与复用 | 不改公共接口、caller、配置或数据格式；无新模块 |
| IV 本地 eval | 同一组相关测试和全 app typecheck 前后执行；明确 mock 边界，不运行原生 |
| V 单一事实源 | spec/plan/tasks/analysis/acceptance 一致；不写公共账本和 feature pointer |

## Project Structure

本目录保留 spec、plan、tasks、analysis、acceptance 与需求检查表。无新实体或外部协议，不为凑产物创建 research、data-model、contracts、quickstart。

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/components/settings/recording-settings.tsx` | 精确删除 | 唯一产品文件，下面列出全部变换 |
| `specs/138-recording-settings-dead-code/` | 新建 | 需求、任务与实际验收证据 |

## Implementation & Dependencies

1. 基线引用核对：三个选项 helper 无调用；`getFaviconUrl` 只由死链内部调用；`formatCount`、`getAppIconUrl` 仅供该链，`AppWindowMac` 无其他引用。`Globe` 仍被活动 UI 使用，必须保留。
2. 删除基线第 1093–1155 行三个选项 helper 及分隔空行；删除第 196–204 行两个附属 helper；删除 import 中 `AppWindowMac` 一项。
3. 仅从 `useSettings` 解构摘掉 `loadUser`；删除未消费的订阅刷新 state 声明；删除空 effect 及其分隔空行。
4. 从 Git 基线执行上述唯一替换得到期望全文，断言与实际文件完全相等。两个 `useSqlAutocomplete` 订阅、sanitize→pending→debounce→enqueue、Apply 校验→flush→audio exclusions→server/capture restart 不作任何其他编辑。
5. 三任务顺序执行，每任务独立本地提交。同文件不并行。

## Migration & Recovery

无用户数据或配置迁移，不启停服务。需要回退时另建 revert 提交；不 reset、不重写历史，不修改其他人的工作区。

## Validation Plan

以下命令在 `apps/screenpipe-app-tauri` 执行，PATH 包含 `/Users/pis/.bun/bin`。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001/002、SC-001 | 基线唯一替换全文比对；目标符号引用检查 | Git 基线与工作区文件 | 仅规定删除，无额外修改 | acceptance 静态证据 |
| FR-003/004、SC-002 | `bun run test:vitest components/settings/__tests__/settings-navigation.test.tsx lib/settings-sections.test.ts components/settings/settings-write-queue.test.ts` | 既有隔离测试 | 基线与改动后均 exit 0 | acceptance 测试证据 |
| FR-004、SC-002 | `bun run typecheck` | 已安装本地 TypeScript | 基线与改动后均 exit 0 | acceptance 类型证据 |
| 全部 | `git diff --check` 及基线差异白名单检查 | 本 worktree | 无空白错误；仅产品文件与本目录 | acceptance 最终审查 |

导航测试 mock RecordingSettings，只证明导航合同；队列单测仅证明队列模块，不声称覆盖组件真实写入链。App、真实录制、设备、磁盘、原生与全仓测试 not-run。完整命令、退出码、被测 SHA 和临时日志的关键数字写入 acceptance，避免临时文件清理后证据丢失。
