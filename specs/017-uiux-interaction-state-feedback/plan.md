# Implementation Plan: UI 交互状态与无障碍反馈

**Branch**: `feature/uiux-interaction-states` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**Input**: `specs/017-uiux-interaction-state-feedback/spec.md`
**代码基线**: `fdea6c365e624a888bd5081c64e7a7c60716a4f7`；包含本切片前的跨页面板提交 `dae512914` 与当前集成分支 `042e4a9e9`。

## Summary

沿用 F1 已建立的 reduced-motion 全局规则与各页面自身的业务状态源，先扩展缺失的状态回归，再对真实存在的聊天/会议、活动/Pipes/连接控件做最小修复。只处理可复现的反馈或无障碍缺口，不改变业务操作。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/components/` 的 chat、meeting-notes、rewind/activity、settings Pipes/Connections 与现有 Vitest 测试。
- **语言与依赖**：TypeScript/React；复用既有 Vitest、Testing Library 和 CSS 状态，不新增依赖。
- **接口与调用方**：页面保持现有组件 props、业务回调和状态所有权；同步更新对应组件测试。
- **数据与部署**：仅使用合成 UI 状态；不访问数据库、服务授权或原生 API。
- **验证工具**：Bun 定向 Vitest、`bun run typecheck`、Ego Browser Chromium `dev:web` mock。
- **性能与资源约束**：无热路径或数据处理变更。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | SDD 017 固定完整 SHA `fdea6c365e624a888bd5081c64e7a7c60716a4f7`，限定 SDD 008 T017–T021。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用组件回调和 F1 token；无迁移，修改可按 Task commit 回退。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触及录制、DB、权限和凭据；UI mock 使用合成数据。 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | 纯 React 检查定向 Vitest/typecheck/browser mock；原生边界不变，Tauri/WebKit 记为 not-run。 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | tasks.md 将 FR-001–006 对应到 T001–T006，acceptance.md 记录实际结果。 |

## Project Structure

### Documentation (this feature)

```text
specs/017-uiux-interaction-state-feedback/
├── spec.md
├── plan.md
├── tasks.md
└── acceptance.md
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `components/__tests__/{reduced-motion.test.ts,dialog-motion.test.tsx}` | 必要时修改 | reduced-motion 下全局动画与 Dialog 状态完成回归 |
| `components/chat/`、`components/meeting-notes/` | 按实际缺口修改 | 聊天与会议等待、失败、恢复、关闭/停止反馈及测试 |
| `components/activity-ledger.tsx`、`components/rewind/` | 按实际缺口修改 | 活动选中、空/错/禁用反馈及测试 |
| `components/settings/{pipes-section.tsx,connections-section.tsx}` | 按实际缺口修改 | Pipe 和连接状态、图标名称、错误关联及测试 |
| `components/{__tests__,settings/__tests__}` | 更新 | 只为观察到的行为差异增加最窄回归 |

### T001 调用方与 fixture 复核

- reduced-motion 的所有者是 `app/globals.css` 与 `app/providers.tsx`；`reduced-motion.test.ts` 验证全局缩短时长/迭代并保留动画，`dialog-motion.test.tsx` 用实际 Dialog 和 Tailwind 主题检查 150ms 淡入淡出。
- 聊天上下文在 `components/standalone-chat.tsx` / `components/chat/chat-inspector.tsx`；合成来源和产物由 `chat-inspector.test.tsx` 覆盖。会议面板由 `meeting-chat-panel.tsx`/`meeting-workspace.tsx` 所有；`meeting-chat-panel.test.tsx` 提供运行态、草稿、关闭/焦点以及窄窗合成 fixture。
- 活动面板和证据详情由 `activity-ledger.tsx` 管理；合成活动 fixture 位于 `activity-ledger.test.tsx`。Pipes 面板由 `pipe-detail-viewport.tsx` 与 `pipes-section.tsx` 组成，合成选中项/草稿 fixture 位于 `settings/__tests__/pipe-detail-viewport.test.tsx`。连接面板由 `connection-detail-viewport.tsx`/`connections-section.tsx` 所有，合成项目 fixture 位于 `settings/__tests__/connection-detail-viewport.test.tsx`。
- T005 初步扫描发现 Pipes 的批量选择“清除选择”图标按钮（`pipes-section.tsx` 约 2541 行）没有可访问名称；Pipe 行溢出菜单触发器（约 3187 行）也没有名称。星标筛选已用 `title` 描述动作，刷新、面板开合和关闭按钮已有名称。T005 已为两个缺失控件补名称，并以真实渲染测试覆盖按钮动作、方向键开菜单与菜单项焦点。
- 新 WorkTree 使用已有只读依赖目录符号链接；未安装或升级依赖。未检查的原生/服务路径不在本轮支持范围。

## Implementation & Dependencies

先完成 T001 调用方/fixture 核对，再顺序处理 T002 reduced-motion、T003 chat/meeting、T004 activity/Pipes/Connections、T005 无障碍名称/关联，最后 T006 做跨页 eval。组件测试与相应源码由同一 Task 拥有，不并行编辑共享页面组件。每个 Task 的实现与验收记录单独提交。

## Migration & Recovery

没有数据或配置迁移。代码修改按 Task 独立提交回退；不清理浏览器用户数据，不运行真实 Pipe、录音、第三方授权或连接操作。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001 | `bun x vitest run --config vitest.config.ts components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx` | CSS/Tailwind 与测试 Dialog | 减少动态效果下保留完成事件且对话框开合时长符合合同 | `acceptance.md` T002 |
| FR-002–003 | 本轮实际受影响的页面测试，列表见 `tasks.md` | Testing Library 合成等待/失败/停止/选择状态 | 原有状态源、停止与恢复入口保留 | `acceptance.md` T003–T004 |
| FR-004–005 | 同一受影响组件测试 + `bun run typecheck` | 键盘/ARIA 组件 | 名称、展开状态、错误关联均可查询且类型通过 | `acceptance.md` T005 |
| FR-006 | `bun run dev:web` 后按实际改动页面走查；1440×900、1024×768、900×720、640×720；亮暗主题 | 合成数据、Chromium mock | 无页面级横向溢出；状态、主题与字体状态有记录 | `acceptance.md` T006 与 evidence/ |

## Complexity Tracking

无新增抽象、依赖、状态模型或持久化。
