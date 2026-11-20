<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 主动工作回顾

本轮回答三个问题：MineContext 会主动整理什么；Screenpipe 已经有什么；哪些缺口值得先补。所有技术选择都是待审规划，**没有执行产品实现、启用自动任务或调用模型**。

| 阅读目的 | 入口 |
|---|---|
| 功能全貌、筛选结果与理由 | [调研与取舍](research.md) |
| 第一轮到底做什么 | [需求规格](spec.md) |
| 准确模块、依赖和实施顺序 | [技术计划](plan.md) |
| 后续可执行的工作清单 | [任务清单](tasks.md) |
| 窗口、状态和数据关系 | [数据模型](data-model.md) |
| 生成、发布、接口及提醒规则 | [接口合同](contracts/work-review.md) |
| 后续如何验证 | [验证指南](quickstart.md)、[合成场景](fixtures/work-review-cases.json) |
| 本轮实际做过的检查 | [规划检查记录](planning-review.md) |
| 版本和逐项源码依据 | [基线](evidence/baselines.json)、[来源索引](evidence/sources.md) |

建议第一轮打通“每 15 分钟更新一份可查证回顾 + 待办候选 + 用户纠正 + 可选的低频提醒”。复用自动任务（Pipe）、实时视图（Live View）、结构化结果和通知。日报、跨天提醒等后续方向保留在调研表中，不混入本轮实施任务。

MineContext 的活动、待办和建议各有周期；后台更新频率和打扰频率也应分别设置。Screenpipe 默认只在应用内更新，用户另行开启桌面提醒。
