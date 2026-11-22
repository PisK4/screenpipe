# Specification Quality Checklist: 术语统一 —— Preset → Agent

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-11-22
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)

  说明：项目模板强制要求「覆盖模块」写仓库路径与既有文件；本规格描述的是术语边界与升级边界，属必要约束。
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders（技术映射集中在合同表与丢失清单）
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic（SC-004/005 引用项目验证入口，属项目约束）
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- 用户 2026-11-22 的最终决定推翻了早期草案：不做迁移、不留 alias、不留 CLI 别名、不做双键；「破坏性升级」指可以丢老数据，且旧聊天记录主动移出数据根。
- 唯一保留的防守点是「改名不得连带清掉其他设置」：`aiConnections` 与其余字段必须原样。这不是兼容层，是防止误伤。
- ACP 侧 "Coding agent / Agent harness" 保持原样，用户已确认不视为冲突。
- 未决项：HTTP 外部调用方清单需在实施时列出。
- 023 依赖本规格合入；本规格验收以「界面无旧词 + 丢失清单逐条命中 + 行为零变化」为标准。
