# Specification Quality Checklist: Chat 提及子系统职责归位

**Purpose**: 规格质量检查，不表示实现或运行验收完成。
**Created**: 2026-11-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] 没有以新增技术机制替代需求；现有源码名仅用于固定纯重构范围与兼容面
- [x] 聚焦提及行为的可观察不变与维护 Locality
- [x] 用户故事先解释可观察结果，技术定位留在基线与合同表
- [x] 项目模板必需章节完整

## Requirement Completeness

- [x] 无待澄清标记或关键范围歧义
- [x] FR-001 至 FR-009 均可通过精确合同或原文固定核验
- [x] SC-001 至 SC-005 均有可测结果，不臆造性能数字
- [x] 成功条件以导入兼容、测试结果和证据真实性为准，不依赖新框架
- [x] 主路径、空输入、时区、大小写别名与命令项场景齐全
- [x] 两文件产品范围、import 归属及所有非目标有界
- [x] 前序、调用方、`listen` 未用 import 与 not-run 范围已声明

## Feature Readiness

- [x] 每项 FR 已有验收责任映射，精确命令由 plan 固定
- [x] 单一 US1 覆盖本片真实兼容需求，不造额外故事
- [x] 4 文件 80 项前后同名及固定字节证据可验收
- [x] 不预设新算法、新 Interface 或性能收益；原文归位的技术步骤交给 plan

## Notes

16/16 通过。规格仍 Draft，尚未执行本片测试、冻结或产品移动。无需 clarify，接续 plan。
