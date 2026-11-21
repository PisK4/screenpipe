# Implementation Plan: SDD 008 F4 活动与回看

**Branch**: `feature/uiux-activity-rewind` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**: `3a7f3410f3e97691462db8b107eab3242e28e5d3`；F1–F3 已包含，无其它本 WorkTree 改动。

## Summary

在活动历史组件中添加临时选中状态与局部详情面板，重用当前 `ActivityHistoryEntry`、证据映射、`ActivityEntryArtifacts` 及 Make skill/Chat 动作。桌面并排显示详情，窄窗口复用现有 Radix Dialog 管理浮层焦点。时间线与原生边界不需要修改。

## Technical Context

- **模块与路径**：桌面前端 `apps/screenpipe-app-tauri/components/activity-ledger.tsx`、`components/activity-ledger.test.tsx`。
- **语言与依赖**：TypeScript/React；沿用现有 Radix Dialog、Lucide、Tailwind，不加依赖。
- **接口与调用方**：`ActivityLedger` 仅由 `app/(main)/home/page.tsx` 的 activity 分支调用，已有 `onOpenArtifact` 回跳回调不变；`ActivityEntryArtifacts` 和 `ActivityHistoryEntry` 是当前详情的数据/行为来源。浏览器合成接口由 `lib/dev/browser-engine-mock.ts` 提供，不需修改。
- **数据与部署**：无新增数据、设置、请求或路由；不接触原生窗口/命令。
- **验证工具**：定向 Vitest、`bun run typecheck`、`git diff --check`、`bun run dev:web` 浏览器 mock。原生时间线几何不变，无需原生构建。
- **性能与资源约束**：详情只引用已加载对象；面板切换不查询或重建历史，不增加轮询。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | 单独 F4 WorkTree，基线为完整 SHA，范围限活动历史展示 |
| 复用现有模块；兼容、迁移和恢复明确 | 重用活动条目、证据组件和动作；无数据迁移，可单独回退前端文件 |
| 录制、单 writer、隐私及资源边界 | 不改录制/存储/查询/权限，不增加后台工作 |
| 本地 eval 与原生边界 | React 用 browser mock；不修改原生时间线的几何或挂载 |
| 需求、任务与证据对应 | 每个任务提交后更新 slice tasks；验收证据记录真实命令与截图 |

## Project Structure

### Documentation (this feature)

`specs/012-uiux-activity-rewind/{spec.md,plan.md,tasks.md,acceptance.md}`

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/components/activity-ledger.tsx` | 修改 | 临时选择/显隐状态、桌面详情区、窄窗 Dialog；保留原数据和动作 |
| `apps/screenpipe-app-tauri/components/activity-ledger.test.tsx` | 修改 | 覆盖选择、同一内容隐藏/恢复、切换条目、窄窗 Esc/焦点 |
| `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts` | 仅消费、不修改 | 既有虚构活动与证据作为浏览器 fixture |
| `apps/screenpipe-app-tauri/app/(main)/home/page.tsx` | 核对、不修改 | 唯一调用方维持原证据返回回调 |
| `apps/screenpipe-app-tauri/components/rewind/native-timeline.tsx` | 核对、不修改 | 原生时间线宿主和子窗口边界维持原样 |

## Implementation & Dependencies

1. 先为详情选择与收起/恢复增加 DOM 行为测试。
2. 用 `selectedActivityKey` 从现有活动文档派生当前选中项；选中后展示详情，不复制或持久化数据。
3. 宽屏用页面内 aside；窄屏由 `matchMedia` 选择现有 Radix Dialog，Escape/关闭后将焦点还给页头开关。
4. 运行相关测试、类型检查和浏览器合成场景，保存改前/改后对照截图。

## Migration & Recovery

无数据或用户设置迁移。失败时恢复 ActivityLedger 组件改动即可，不清理 localStorage、不动历史数据、不触碰时间线子窗口。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002，SC-001 | `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx` | jsdom 内嵌合成活动条目 | 选择/显隐/恢复/切换条目通过 | `acceptance.md` |
| FR-003/004，SC-002/003 | 同一测试文件及 `bun run typecheck` | jsdom 窄窗 matchMedia 与合成历史 | Escape、关闭按钮、焦点恢复、现有跳转回调通过 | `acceptance.md` |
| FR-001–004，SC-001–003 | `bun run dev:web` 打开 `/home` 的 Activity 区 | 引擎、IPC、数据全为 mock；1440×900、1024×768、900×720、640×720，亮/暗 | 详情显隐/内容保留；无页面横溢；时间线边界不变 | `evidence/` |
| 变更完整性 | `git diff --check` 与 `git status --short` | 独立 WorkTree | 只含 F4 源码、规格和证据 | `acceptance.md` |

原生 Tauri/WebKit、macOS/Windows/Linux 和真实录制均非本轮浏览器检查所覆盖，单独标为 not-run。
