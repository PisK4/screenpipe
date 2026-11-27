# Specification Quality Checklist: 数据库搜索计数职责归位

**Purpose**: 验证规格完整性，不代表代码验收。
**Created**: 2026-11-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] 无未批准的技术或产品扩展；实现选择留 plan。
- [x] 聚焦调用者兼容和维护者职责集中。
- [x] 场景描述清晰，不要求调用者学习内部结构。
- [x] 所有必需章节完整。

## Requirement Completeness

- [x] 无待澄清标记。
- [x] FR001–006 可逐项验证。
- [x] SC001–004 可测量。
- [x] 成功标准不以文件行数或特定框架度量。
- [x] 接受场景覆盖三个公开入口、on_screen 短路与实时会议合并。
- [x] 边界明确列出零可见性调整、兄弟子模块调用与零 ignored。
- [x] 范围只含计数局部，其余检索投影/帧 OCR/AX payload/时间戳与标签及 caller 明确排除。
- [x] 依赖与隔离可行性假设明确。

## Feature Readiness

- [x] FR 均映射到检查与证据。
- [x] 场景覆盖调用链的主要观察结果。
- [x] 完成条件区分实测与未运行。
- [x] spec 不规定具体私有文件布局、迁移算法或测试框架。

## Notes

本片是纯结构重构，计数合同用于固定兼容范围，不是新增产品实现方案。验收依赖编译、父子逐字节、`db/mod.rs`/storage/accessibility/audio/engine caller 边界与 3 个集成测试二进制（46 项声明）；未覆盖范围在 acceptance 明示。无需 clarify。没有 `.specify/extensions.yml`，无前后置 hooks。
