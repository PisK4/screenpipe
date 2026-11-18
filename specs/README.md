<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 迭代规格

这里存放每轮可独立验收的改造，使用方法见 [SDD 使用说明](../docs/sdd.md)。
本目录不重复长期 fork-audit 盘点，也不声称历史规格始终代表当前全部实现。

通过项目级 `/speckit-specify` 创建 `001-<名称>` 等编号目录，再按顺序完成 plan、tasks、实施与验收。
设计阶段至少维护 `spec.md`（基线 SHA、阶段、范围与非目标、行为契约、验收标准）和
`plan.md`（实现边界、准确文件、兼容/迁移/恢复和精确验证命令）；`/speckit-tasks` 之后补
`tasks.md`（依赖明确、对应需求的任务及未完成/blocked 项），实施阶段结束前补 `acceptance.md`
（被测版本与 diff、实际命令/环境/退出状态、证据和剩余缺口）。没有实施的设计规格不预填 tasks 和验收记录。

其他研究、模型、接口与 quickstart 文件只在本轮需要时生成。
当前 feature 指针 `.specify/feature.json` 是被忽略的 checkout 本地状态；分支名与规格目录独立。
并行任务显式设置 feature directory，避免共用指针覆盖。

本次工具接入没有创建业务切片；完成的规格保持历史可追溯，后续变化通过新规格关联。
