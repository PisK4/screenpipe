# Specification Quality Checklist: 共享工作流 UI 职责整理

**Purpose**: 进入规划前核对本片需求的完整性与可验收性。
**Created**: 2026-11-25
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] 不规定实现语言/框架/新 interface；现有路径与导出仅用于标识必须兼容的合同。
- [x] 价值是维护 Locality 与用户行为保持，不以行数/文件数为指标。
- [x] 用户故事覆盖调用方兼容与不丢草稿，技术设计留在 plan。
- [x] 组合模板全部必需章节完整。

## Requirement Completeness

- [x] 无 NEEDS CLARIFICATION；B07 独立非目标，不需要本片选择行为。
- [x] FR-001–006 均有明确检查范围。
- [x] SC-001–004 可逐项核验，不臆造性能目标。
- [x] 成功以调用方兼容、交互、恢复与可维护职责为目标，不规定实现方法。
- [x] 两条用户故事有独立测试与验收场景。
- [x] 加载/失败/取消/409/能力/挂载/空态/键盘边界已列出。
- [x] 范围仅 R16 的既有共享 UI，不修 B07、不扩至原生或平台 interface。
- [x] 固定研究来源、当前基线、宿主与安全假设明确。

## Feature Readiness

- [x] 每条 FR 均在 Acceptance Evidence 有验收映射。
- [x] 用户故事覆盖当前主要调用及恢复流程。
- [x] Outcomes 要求本轮实测，不能借历史通过。
- [x] 具体文件拆分、context/navigation 归属与命令留在 plan。

## Notes

2026-11-25 静态质量核对通过。这里的勾选仅指规格质量，不表示实现、产品测试或验收通过。未发现需要用户决定且会改变行为合同的关键未知，跳过 clarify，直接 plan。新 worktree 的 `.specify/extensions.yml` 检索无匹配；无注册 hooks。规格由 `resolve-template.sh spec-template --json` 返回的项目组合模板填写，退出 0；未写受管模板。
