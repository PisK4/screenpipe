<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: SDD 008 F1 设计规范与共享控件

**Input**: 本目录 `spec.md`、`plan.md` 及 SDD 008 `contracts/design-system.md`。
**代码基线**：`3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`

## Format & Evidence

- 每个任务完成并本地验证后独立提交到 `feature/uiux-design-system-implementation`。
- 只修改本任务范围内的文件；任务勾选不替代 `acceptance.md` 中的实际证据。
- 截图必须使用合成内容；浏览器 mock 不能替代原生或跨平台证据。

## Phase 1: 范围与基线

- [X] T001 建立 F1 有界规格与 WorkTree 记录并映射 F1 需求；调用方/fixture 核对在 T002 完成，对应 FR-001–006、SC-001–005。
- [X] T002 核对字体、token、共享控件、真实调用方、现有测试与浏览器 fixture；将精确路径和确需补充的覆盖写入本计划，对应 FR-001–005。

## Phase 2: 设计合同与控件

- [X] T003 更新 `docs/DESIGN.md`、`docs/VISION.md` 的指定设计条目，并让根 CSS、Tailwind 字体角色、根布局变量一致；将亮暗主题可读的 tertiary 文本调整至 AA，并用合同测试验证；保留主题、字号和结构几何，对应 FR-001、FR-006、SC-001、SC-004。
- [X] T004 在 Button、Input、Select、Switch、Tabs、Dialog 中完善适用的字体、交互、焦点、圆角和状态反馈；保持 API/Radix 兼容，对应 FR-002、SC-002、SC-004。
- [X] T005 按调用方审查结果修正相邻共享控件、焦点/错误关联和代码/文件查看器字体；保持原生 select 及所有已有接口，对应 FR-003、SC-001、SC-002、SC-004。
- [X] T006 建立仅开发 mock 可访问的 `/dev/ui-controls` 陈列页和 `ui-controls-contract.test.tsx`；使用真实共享控件与合成状态，不请求后端、不持久化、不加入正式导航；先保存改造前亮色基线，对应 FR-004、SC-003。

## Phase 3: 验收与收尾

- [X] T007 执行 plan.md 中确认的定向 Vitest、`bun run typecheck`、`git diff --check` 和浏览器 mock 走查；保存同条件改前/后证据并记录测试数、字体加载和限制，对应 FR-005、SC-002、SC-004、SC-005。
- [X] T008 核对切片 spec/plan/tasks/acceptance 覆盖及无依赖/行为外溢；记录未测平台和剩余项，更新 SDD 008 对应任务状态，对应 FR-005、FR-006、SC-003–005。

## Dependencies & Execution Order

```text
T001 → T002 → T003 → T006（陈列与改前基线）→ T004 → T005 → T007 → T008
```

每项完成后先提交再开始下一项。T004/T005 共用 token 合同但按文件集合顺序执行。

## Requirement Coverage

| 需求 | 实施任务 | 验收证据 |
|---|---|---|
| FR-001 / SC-001 | T002–T003、T005 | T007 → `acceptance.md` |
| FR-002 / SC-002 | T002、T004 | T007 → `acceptance.md` |
| FR-003 / SC-002 | T002、T005 | T007 → `acceptance.md` |
| FR-004 / SC-003 | T006 | T007 → `acceptance.md` |
| FR-005 / SC-002、004、005 | T007–T008 | `acceptance.md` |
| FR-006 | T003–T008 | `acceptance.md`、diff/依赖审查 |

## Blocked & Remaining Work

- F1 切片已完成。后续页面切片及原生边界验收仍按 SDD 008 路线图独立实施。
