# Specification Quality Checklist: 内容生命周期删除/保留组职责归位

**Purpose**: 规格质量检查，不表示实现或运行验收完成。
**Created**: 2026-11-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] 没有以新增技术机制替代需求；源码名只用于固定纯重构范围与兼容面
- [x] 聚焦删除、驱逐、剥离、布局保留与游标的可观察不变
- [x] 用户故事先讲用户看到什么，技术定位留在基线与合同表
- [x] 项目模板必需章节完整

## Requirement Completeness

- [x] 无待澄清标记或关键范围歧义
- [x] FR-001 至 FR-012 均可由全文核验、精确测试或固定字节承接
- [x] SC-001 至 SC-004 均有可测结果，不臆造性能数字
- [x] 成功条件以同名测试、`cargo check` 与证据真实性为准
- [x] 主路径、NULL chunk、跨范围 anchor、全范围驱逐、空范围与关闭重开场景齐全
- [x] 三个产品路径、可见性边界与非目标全部有界
- [x] 前序材料、caller 只读与 not-run 范围已声明

## Feature Readiness

- [x] 每项 FR 已有验收责任映射，精确命令由 plan 固定
- [x] 单一 US1 覆盖本片真实兼容需求，不造额外故事
- [x] 47 项前后同名（`lib_moved` 按 before/after 双全名；基线既有红已排除并记录）与固定字节证据可验收
- [x] 不预设新抽象或性能收益；原文归位的技术步骤交给 plan

## Notes

16/16 通过。规格仍 Specified，尚未执行本片测试、冻结或产品移动。无需 clarify，接续 plan/tasks/analyze/implement。
