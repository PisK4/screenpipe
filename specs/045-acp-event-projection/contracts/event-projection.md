# 045 事件转换兼容合同

本合同描述既有消费者可观察的结果，不新增公共 Interface。权威基线：`56442b1e57ca2fbcf46c7b8a371d0eac4cf14a63` 的 `runtime.rs`，blob `cb6b0e89aa0c984c4a1a4f4d3d6c5235afb54700`。

| 转换 | 必须原样保留的规则 |
|---|---|
| `merge_json` | prior 非对象按空对象；更新只合并非 null 的顶层字段，不深合并，不用 null 清除旧字段 |
| `content_text`、`tool_content_item_text` | 字符串保留；数组逐项转换后换行连接；递归 content、diff 默认路径与前后文本、terminal 标记、未知 JSON 序列化不变；空数组为 Some 空串，不等同缺失 |
| `tool_call_id` | 只从字符串 toolCallId 去除控制字符，结果空才 None；不 trim 普通空白 |
| `parent_tool_call_id` | 只读 `_meta.claudeCode.parentToolUseId`；空串 None；不清理父 ID 中控制字符或空格 |
| `tool_name`、`meta_tool_name` | 非空白 title 优先，再 metadata toolName，再 kind，最后 tool；只用 trim 判断前两者可用性，不 trim 返回值；kind 的空串回退行为保留 |
| `is_subagent_call` | metadata 名称 Agent/Task 忽略大小写，或显式 subagent=true；顶层 title 不代替 metadata |
| `tool_kind` | 字符串且非纯空白，保留原值 |
| `tool_args`、`tool_args_if_present` | rawInput → input → arguments，只接受对象，空对象仍占优先级；无对象则 tool_args 为 {}，内部 helper 为 None |
| `tool_progress` | heartbeat 的 elapsed/type/非 null retry，terminal delta 再 mcp delta 拼接；title/kind/args；空映射 None；只转换内容，不发送事件 |
| `plan_entries` | 输入顺序保留；content trim 后空/非字符串删除；completed/in_progress 保留，其余 pending；字符串 priority 原样保留 |
| `update_status_finished` | 仅 completed/failed 完成，大小写与类型不扩展 |
| `tool_result_text` | 只有非空 content 数组优先，否则 rawOutput；保持字符串、空值与兜底行为 |
| `tool_result_is_error` | failed 状态最高优先；对象或可解析对象字符串中 success=true 抑制该对象的 error；null/false/空白串 error 不报错，其他 error 报错；rawOutput 与 content 判定相或，保留独立来源关系 |

原 `RuntimeState::handle_update`、`close_turn`、权限详情与 `finish_tool` 的状态、字段包装、发送顺序和错误处理不变。`subagent_transcript_capability` 不迁移，不修改能力注册。恢复仅涉及代码切片，不涉及用户数据。

FR-001/002 由固定合成预期及迁移前后同测验证；FR-003/004 由函数与剩余原文对照验证；FR-005/006 由隔离测试入口验证；FR-007 由验收记录和其他 worktree 指针摘要验证。
