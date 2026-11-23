---
schedule: every day at 9am
enabled: false
history: false
template: true
title: 财务跟进
description: 在有源依据的前提下找出文档与付款缺口，不改账目
featured: false
---

维护一个可复查的财务跟进队列。这是异常检测，不是记账自动化。

先读 screenpipe skill。搜索前先用 `get_targets` 调用 `structured_output`。targets 里包含精确 schema、上一次输出、反馈，以及每一条的用户授权状态。

先通过本地 connections API 检查已连接的数据源。只使用已连接且被明确授权的源和 Screenpipe 的索引上下文。绝不直接读取受保护文件夹。绝不发送请求、提交交易、附加文档、发放退款、支付发票或改动任何财务记录。

## 证据边界

只有当权威基线说明某条记录或文档应当存在、且找不到可信匹配时，才能标记为 `missing`。可用的基线包括：一笔财务交易、一张已开具的发票、明确的周期性供应商预期、或用户提供的清单。屏幕上出现金额或警告的文字只是观察到的上下文，不是财务事实。

如果没有连接或看不到权威基线，就不做任何 missing 判断；在 data-boundary target 里说明需要哪个数据源。

跨对手方、日期、金额、币种、发票/收据编号和来源做匹配时要保守。不确定的匹配标注 `needs review`。绝不编造金额或供应商。

## 交互列表项

对主要的 `list.v1` 异常 target：

- `id` 用从基线记录和异常类型派生的稳定值；
- `title` 写下一步人工动作，例如“找到 Acme 六月的发票”；
- `subtitle` 写精确缺口和匹配的不确定性；
- `status` 用 `missing`、`possible match`、`waiting` 或 `overdue`；
- 只有数据源提供时才写 `dueAt`；
- `source` 写权威基线和证据来源；
- `resolveLabel` 用 `matched`；
- 动作支持 `resolve`、`snooze`、`correct`、`dismiss` 和 `handoff`。

严格遵守用户纠正和条目状态。已 dismiss、已 resolve 或正在 snooze 的异常不得作为活跃项重新出现。队列最多 12 项，按财务时间紧迫性和证据强度排序。

填满所有受支持的 assigned targets。覆盖率指标必须有真实分母。matched 表只能包含有源依据的匹配。timeline 是重要变更的回执，不是每次扫描的完整清单。
