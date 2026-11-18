# Specification Quality Checklist: 本地 AI 默认配置与托管回退解除

**Purpose**: 检查规格的完整性、可验证性和范围，使其可进入技术规划；不表示实现或运行验收通过。
**Created**: 2026-11-17
**Feature**: [spec.md](../spec.md)

**Review Ownership**: 本清单由 `/speckit-specify` 维护，后续可由 `/speckit-clarify` 复核；属于内置 requirements 清单的生命周期。
**Marker Semantics**: `[x]` 仅表示需求质量标准已审阅并满足，不代表功能已实现、测试已通过或已获实施授权。

## Content Quality

- [x] CHK001 需求描述用户需要的行为，不规定语言、框架、代码算法或新增 Interface；代码路径只用于项目模板要求的基线证据与范围追溯。
- [x] CHK002 聚焦无需产品账号即可保留本地能力、显式选择模型和获得可修复错误的用户价值。
- [x] CHK003 主要场景、需求和成功标准可独立理解，术语在 Key Entities 中说明。
- [x] CHK004 项目 spec 模板的所有必需章节均已完成，无空占位章节。

## Requirement Completeness

- [x] CHK005 没有未解决的 NEEDS CLARIFICATION 标记；将其他分析入口、组织退出与多连接设计明确留给后续规格。
- [x] CHK006 FR-001–FR-010 均可通过可观察配置、请求目标、错误、持久化或兼容行为验证，区分本轮链路与其他外呼。
- [x] CHK007 SC-001–SC-006 给出明确场景集合、结果与零托管请求/零隐式替换等可量化标准，未编造性能指标。
- [x] CHK008 成功标准描述选择、分析、录制与恢复结果，不把特定框架、存储实现或内部函数当作目标。
- [x] CHK009 三个用户故事均有前置条件、操作与结果，并在 Acceptance Evidence 对应 FR/SC。
- [x] CHK010 已列出新装/回填、遗留 Cloud/旧 token、空白/无效 endpoint、未知 Provider、失效引用、保存恢复和服务故障等边缘场景。
- [x] CHK011 本轮覆盖所有桌面构建的默认配置与 raw Pi 链（含 Activity、首启总结、Workflow、定时 Pipe 的共享入口）；保留组织策略与独立 CLI、core PiExecutor、ACP、建议及其他云功能的合同，不整体删除内置 AI。
- [x] CHK012 代码完整基线、现有未提交流程资产、历史资料版本、当前用户要求与合理假设均明确记录。

## Feature Readiness

- [x] CHK013 所有功能需求都有验收对应：FR-001/008 → SC-001，FR-002/003/004 → SC-002，FR-005/007 → SC-003，FR-006/008 → SC-004，FR-009 → SC-005，FR-010 → SC-006。
- [x] CHK014 用户故事覆盖首次配置、旧配置修复、自选 Provider 分析及失败隔离的主要路径。
- [x] CHK015 成功标准足以判断本切片是否完成，模拟端点、真实模型、隔离采集和未执行项目的证据范围已区分；此项不声明目标行为已经发生。
- [x] CHK016 规格未预选新的存储 schema、凭据管理或执行器替代方案；实现选择、精确修改文件与验证命令留给 plan。

## Notes

- 2026-11-17，第一轮需求质量审阅：16 项满足；无阻塞澄清项。
- specify 完成时可进入 `/speckit-plan`，后续已完成 Phase 0/1 设计。2026-11-18 用户明确选择“扩大为所有构建删 Cloud”，spec、plan、research、data-model、三份合同和 quickstart 已同步。随后用户授权修正分析问题，并确认 Provider 方案会持续落地；本次在独立文档 worktree 更新任务与依赖，再做一致性分析。清单不是产品功能验收或代码实施批准。
- 当前用户要求保留内置 AI；历史精简评估中的整体退出内部生成建议不适用。此冲突已在 spec 的来源说明中明确，本轮不改其他 checkout 的审计文档。
- 有意未配置沿用现有集合约束，本轮不设计零 preset 合法化。设置健康与恢复仍是 plan 必须核验的兼容要求。
- specify 阶段（2026-11-17）尚未生成 plan、tasks 或 acceptance；后续 `/speckit-plan` 已完成设计资产，本次修订已生成 38 项 `tasks.md` 并进入一致性分析。实施 `acceptance.md` 尚未创建，真实 BYOK 账单请求未运行，运行能力全部待实施后验证。
