# Specification Quality Checklist: macOS 安装交接单次启动

**Created**: 2026-11-18
**Feature**: [spec.md](../spec.md)

- [x] 用户目标与非目标明确，没有把旧授权请求推断为双实例采集。
- [x] 基线、模块、兼容、失败恢复与数据保护边界完整。
- [x] FR-001 至 FR-005 均有可复验场景；SC-001 至 SC-003 可测量。
- [x] 涵盖等待、慢启动、失败兜底、检查错误和旧 helper 兼容。
- [x] 无待澄清项；具体实现留在 plan.md。
- [x] fixture 与实机证据边界明确，未执行不算通过。

模板要求的代码路径和当前合同属于项目追溯信息；不把它们当作用户可观察结果的替代。此次规格审阅只验证需求质量，不表示代码验收已通过。未配置 Spec Kit 扩展 hook；不写共享 feature pointer。
