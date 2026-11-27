# Specification Quality Checklist: SQLite 物理 copy/compact 职责归位

**Purpose**: 规格质量检查，不表示实现或运行验收完成。
**Created**: 2026-11-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] 没有以新增技术机制替代需求；现有源码名仅用于固定纯重构范围与兼容面
- [x] 聚焦压缩/导出后的记录可用性与维护 Locality
- [x] 用户故事先解释可观察结果，技术定位留在基线与合同表
- [x] 项目模板必需章节完整

## Requirement Completeness

- [x] 无待澄清标记或关键范围歧义
- [x] FR-001至FR-008均可通过精确合同或原文固定核验
- [x] SC-001至SC-004均有可测结果，不臆造性能数字
- [x] 成功条件以调用兼容、数据结果和证据真实性为准，不依赖新框架
- [x] 主成功、磁盘不足、取消、目标已存在与坏路径场景齐全
- [x] 空库、仅 secrets 库、WAL 遗留、预留边界与取消泄漏明确
- [x] 产品四路径、`mod.rs` 单行声明及所有非目标有界
- [x] 前序、调用方、隔离与 engine 两个测试的 not-run 理由已声明

## Feature Readiness

- [x] 每项FR已有验收责任映射，精确命令由plan固定
- [x] 单一US1覆盖本片真实兼容需求，不造额外故事
- [x] 11项同名before/after及固定字节证据可验收
- [x] 不预设新算法、新Interface或性能收益；原文归位的技术步骤交给plan

## Notes

16/16通过。项目模板要求在Baseline/Current Contract固定源码路径，因此保留现有技术名用于定位；不是新增技术选择。规格仍Draft，尚未执行本片测试、冻结或产品移动。无需clarify，接续plan。
