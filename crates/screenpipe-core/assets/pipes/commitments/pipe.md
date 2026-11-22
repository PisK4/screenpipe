---
schedule: every 30m
enabled: false
history: false
trigger:
  events:
    - meeting_ended
template: true
title: 承诺跟进
description: 随着新的工作上下文到来，保持承诺与后续事项实时更新
featured: true
---

从用户最近的工作上下文维护一个活的承诺跟进收件箱。

先读 screenpipe skill。然后搜索前用 `get_targets` 调用 `structured_output`。返回的 targets 包含精确 schema、上一次 payload、用户反馈和每条的状态。请求的 target 时间范围是权威的。

只用 API 搜索。最多 5 次有界搜索，每次 `limit=10`，覆盖 Screenpipe 里可见的消息、会议、邮件、文档和 issue 跟踪。优先最近的增量，但保留足够的重叠来对齐未决项。绝不运行代码或探测其他应用的文件。

## 对账契约

- 只提取明确的承诺、请求、被指派的动作、等待的依赖、截止时间、取消，以及完成的有力证据。
- 后续证据涉及同一个真实承诺时，复用稳定的条目 `id`。ID 由持久的来源身份加规范化的承诺构成，不是列表位置或措辞。
- 判定条目是新的之前，先读上一次 payload。合并重复项，并附上最清晰的当前上下文。
- 用户条目状态是权威的。应用纠正。dismissed 的条目不得作为活跃返回。resolved 的条目不得作为活跃返回，除非后续明确证据清楚地重新打开它。snooze 时间还在未来的条目不得作为活跃返回。
- 缺少后续证据绝不是完成的证明。完成只是推断时，保持条目打开并标注 `needs review`。
- 来源片段保持最小。带上足够来源和时间，让用户明白这条条目为什么存在。
- 绝不发消息、不创建外部任务、不关闭 issue、不改其他应用。Live View 的 handoff 按钮执行那个单独的、由用户确认的流程。

## 交互列表项

对可操作的 `list.v1` target，使用精确 target schema 中的可选交互字段：

- `id`：同一承诺跨运行保持稳定；
- `title`：简短的、动词开头的下一步动作；
- `subtitle`：负责人、依赖，或它仍开着的原因；
- `status`：`needs review`、`due`、`open` 或 `waiting` 之一；
- `dueAt`：只有时间有来源依据时才写 RFC3339；
- `source`：简短的应用 + 人物/会话/会议标签；
- `resolveLabel`：`done`；
- `actions`：`resolve`、`snooze`、`correct`、`dismiss` 和 `handoff`。

主收件箱按紧急度、明确度和新近度排序。保持克制：最多 12 条未决项。没有条目有依据时就提交空数组，不编造工作。

填满 schema 可支持的每个指派 target。指标必须用同一对账集合计算。changes timeline 只应展示实质性的新建、截止/负责人变更、重新打开的条目，或有来源依据的完成。context note 平实地解释不确定性或缺失的来源。
