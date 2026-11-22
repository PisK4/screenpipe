# Data Model: Agent 自动化可视新建与任务面中文化

**Feature**: `038-agent-automation-create`
**基线**: `16eb547adee7a3c47e78a4d7e7821ca7b5e3f378`

本轮没有数据库 schema 迁移。数据模型集中在 `~/.screenpipe/pipes/<name>/pipe.md` 的 frontmatter 与正文，以及新建表单的客户端草稿。

## 1. 任务定义（`PipeConfig` + 正文）

| 字段 | 类型 | 必填 | 本轮变化 | 语义与约束 |
|---|---|---|---|---|
| `name` | 目录名 / string | 是 | 不变 | 稳定标识，不写入 frontmatter；由 `validate_pipe_identifier` 约束。 |
| `title` | `string?` | 否 | **新增类型化字段** | 用户可见显示名，支持任意语言；缺失时界面回退 `name`。`serde(default, skip_serializing_if = "Option::is_none")`。**`update_config` 必须新增 `"title"` 分支**，否则 `POST /pipes/:id/config` 的 `{"title": ...}` 会落进 extras、再被 `serialize_pipe` 的 `KNOWN_FIELDS` 删掉，静默丢失。 |
| `schedule` | `string` | 否 | 不变 | 旧式调度字符串；新建无触发时写 `manual`。 |
| `schedule_config` | `ScheduleConfig?` | 否 | 不变 | 结构化日程，存在时优先于 `schedule`。 |
| `trigger` | `Trigger?` | 否 | 不变 | 事件触发；可与定时并存。 |
| `enabled` | `boolean` | 否 | 不变 | 只约束调度器自动运行，不阻止手动运行；本机覆盖可遮住持久化值。 |
| `ai_agent` | `string \| string[]` | 否 | 不变 | 单个 AIAgent ID 或 fallback 数组；表单只写单个 ID；留空时省略。 |
| `connections` | `string[]` | 否 | 不变 | 任务需要的连接或 `mcp:<server_id>`。 |
| `permissions` | object | 否 | 不变 | 预设与 `Api()/App()/Window()/Content()` 规则；表单不新增/删除通知规则。 |
| `artifacts` | `ArtifactDeclaration[]` | 否 | 不变 | 任务输出声明；直接创建不预设。 |
| `config` | flatten extras | 否 | 语义收窄 | 旧文件中的 `title:` 在新增类型化字段后不再落进 extras；其他未知字段继续保留。 |
| 正文 | string | 是 | 不变 | 直接创建时为描述原文；可追加一条通知请求。 |

### 1.1 前端类型

`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` 的本地 `PipeConfig` 增加：

```ts
title?: string;
```

该接口不是 Tauri 生成绑定，不需要 `bindings:check` 重新生成。

## 2. 新建表单草稿（客户端）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `displayName` | string | 是 | 任意语言；trim 后非空；写入 frontmatter `title`。 |
| `description` | string | 是 | trim 后非空；**同时写入 frontmatter `description` 与正文**。frontmatter 侧是 flatten extras（`PipeConfig` 无类型化 `description` 字段），与 21 条内置任务一致；只写正文会让列表行与通知静音列表读不到描述（`pipes-section.tsx` 的列表行、`use-pipes.ts` 的 `toTemplatePipe` 都读 `config.description`）。 |
| `scheduleConfig` | `ScheduleConfig \| null` | 否 | 定时触发；与 `trigger` 可并存。 |
| `trigger` | `Trigger \| undefined` | 否 | 事件触发；由 `PipeTriggerPicker` 草稿模式更新。 |
| `agentId` | `string \| null` | 否 | 非 ACP AIAgent 的稳定 ID；初始值来自 `chatDefaultAgentId`；null 表示留空。 |
| `notify` | boolean | 否 | 默认 false；只控制正文通知行，不写权限规则。 |
| `name` | string | 是 | 派生或用户修改的目录标识；见 2.2。 |
| `mode` | `"direct" \| "ai"` | 是 | direct 写 `enabled: true`；ai 写 `enabled: false` 后跳 Chat。 |
| `content` | string | 计算值 | 由 `create-task.ts` 组装的完整 `pipe.md`。 |

### 2.1 触发时机映射

| 用户选择 | frontmatter | 备注 |
|---|---|---|
| 无定时、无事件 | `schedule: manual` | 只手动运行；`enabled` 仍可为 true，调度器不会自动触发。 |
| 仅定时 | `schedule_config: {...}` | 结构化日程优先；不写 `schedule: manual`。 |
| 仅事件 | `trigger: {...}` | 事件触发。 |
| 定时 + 事件 | `schedule_config` + `trigger` | 两者都保留。 |

### 2.2 标识派生与校验

1. 显示名 trim；为空 → 表单错误。
2. 派生：NFKD 规范化后保留 ASCII 字母/数字，其他字符转 `-`，折叠连续 `-`，去掉首尾 `-`，转小写；截断到 100 字符——需要追加 `-N` 后缀时先截到 `100 - len(suffix)`，保证最终总长 ≤100（否则 100 字符名加 `-2` 会被 `isSafePipeName` 拒绝）。
3. 结果为空 → `task-YYYYMMDD-HHmm`（本地时间）。
4. 客户端校验复用 `lib/team-pipes.ts` 的 `isSafePipeName()`（`^[a-zA-Z0-9][a-zA-Z0-9_-]*$` 且 ≤100），不复制正则；不合法 → 内联错误，不提交。
5. 与当前列表冲突 → 依次尝试 `-2`、`-3`，最多 10 次；服务端仍以 409 兜底。
6. 服务端 409 → 先刷新列表，一律换下一个后缀并保留用户输入；仅当能验证请求身份（同一次提交的重试令牌）且服务端确认由本次请求写入时，才视为已创建并选中。不得仅凭同名存在判定成功。
7. 成功 toast 显示最终 `name`；发生后缀时明确提示。

### 2.3 通知行

- `notify === false`：正文只写描述，不写任何 `permissions`。
- `notify === true`：在正文末尾追加一行：
  `完成后用 POST <apiBase>/notify 通知我，正文附结果摘要。`
- `apiBase` 使用当前实例地址，不硬编码 `localhost:3030`。
- 详情页通知开关仍是权限权威入口。

## 3. 创建接口数据

### 3.1 `CreatePipeRequest`

```json
{
  "name": "daily-dev-summary",
  "content": "---\ntitle: 每日开发总结\nenabled: true\nschedule: manual\n---\n\n总结今天的开发工作。\n"
}
```

### 3.2 成功响应

```json
{ "success": true, "name": "daily-dev-summary" }
```

### 3.3 错误响应

```json
{ "error": "task already exists", "error_code": "already_exists" }
```

| HTTP | `error_code` | 触发条件 | 客户端行为 |
|---|---|---|---|
| 400 | `invalid_name` | 空名、路径分隔符、绝对路径、盘符、非单段名、超长（>100） | 内联错误，不重试。 |
| 400 | `invalid_content` | 不以 `---` 开头、缺少闭合 frontmatter、YAML 解析失败 | 内联错误，不重试。 |
| 400 | `free_pipe_limit_reached` / `permission_denied` | 现有写入准入或限额拒绝（沿用 `pipe_setup_failure` 取值） | 显示现有错误文案。 |
| 409 | `already_exists` | 目录、文件或符号链接已存在 | 刷新后换下一个后缀并保留输入；不凭同名存在判定成功。 |
| 500 | `io_error` / `disk_full` / `invalid_state` | 目录创建或原子写入失败（优先复用 `pipe_setup_failure`） | 显示错误；不覆盖既有任务。 |
| 500 | `reload_failed` | 文件已完整写入但 `load_pipes()` 后内存中未出现 | 显示“已保存但未加载”；保留文件，刷新/重启后恢复。 |

## 4. 内置任务与旧英文 fixture

### 4.1 资产

| 资产 | 路径 | 用途 |
|---|---|---|
| 当前内置任务 | `crates/screenpipe-core/assets/pipes/<name>/pipe.md` | 新装用户与迁移目标；中文标题/正文/输出标题。 |
| 旧英文 fixture | `crates/screenpipe-core/assets/pipes-legacy/<name>/pipe.md` | 迁移逐字比较；翻译令牌守卫基线；不参与界面展示。 |

### 4.2 21 条目录

| # | `name` | 当前路径 | 旧英文 fixture |
|---|---|---|---|
| 1 | `workflow-discover` | `assets/pipes/workflow-discover/pipe.md` | `assets/pipes-legacy/workflow-discover/pipe.md` |
| 2 | `workflow-deepen` | `assets/pipes/workflow-deepen/pipe.md` | `assets/pipes-legacy/workflow-deepen/pipe.md` |
| 3 | `workflow-review` | `assets/pipes/workflow-review/pipe.md` | `assets/pipes-legacy/workflow-review/pipe.md` |
| 4 | `workflow-maintain` | `assets/pipes/workflow-maintain/pipe.md` | `assets/pipes-legacy/workflow-maintain/pipe.md` |
| 5 | `workflow-activity` | `assets/pipes/workflow-activity/pipe.md` | `assets/pipes-legacy/workflow-activity/pipe.md` |
| 6 | `workflow-patterns` | `assets/pipes/workflow-patterns/pipe.md` | `assets/pipes-legacy/workflow-patterns/pipe.md` |
| 7 | `workflow-procedures` | `assets/pipes/workflow-procedures/pipe.md` | `assets/pipes-legacy/workflow-procedures/pipe.md` |
| 8 | `workflow-timing` | `assets/pipes/workflow-timing/pipe.md` | `assets/pipes-legacy/workflow-timing/pipe.md` |
| 9 | `workflow-discovery` | `assets/pipes/workflow-discovery/pipe.md` | `assets/pipes-legacy/workflow-discovery/pipe.md` |
| 10 | `skill-learning` | `assets/pipes/skill-learning/pipe.md` | `assets/pipes-legacy/skill-learning/pipe.md` |
| 11 | `automate-my-work` | `assets/pipes/automate-my-work/pipe.md` | `assets/pipes-legacy/automate-my-work/pipe.md` |
| 12 | `missed-todos` | `assets/pipes/missed-todos/pipe.md` | `assets/pipes-legacy/missed-todos/pipe.md` |
| 13 | `day-recap` | `assets/pipes/day-recap/pipe.md` | `assets/pipes-legacy/day-recap/pipe.md` |
| 14 | `standup-update` | `assets/pipes/standup-update/pipe.md` | `assets/pipes-legacy/standup-update/pipe.md` |
| 15 | `ai-habits` | `assets/pipes/ai-habits/pipe.md` | `assets/pipes-legacy/ai-habits/pipe.md` |
| 16 | `time-breakdown` | `assets/pipes/time-breakdown/pipe.md` | `assets/pipes-legacy/time-breakdown/pipe.md` |
| 17 | `video-export` | `assets/pipes/video-export/pipe.md` | `assets/pipes-legacy/video-export/pipe.md` |
| 18 | `meeting-summary` | `assets/pipes/meeting-summary/pipe.md` | `assets/pipes-legacy/meeting-summary/pipe.md` |
| 19 | `speaker-reconciliation` | `assets/pipes/speaker-reconciliation/pipe.md` | `assets/pipes-legacy/speaker-reconciliation/pipe.md` |
| 20 | `commitments` | `assets/pipes/commitments/pipe.md` | `assets/pipes-legacy/commitments/pipe.md` |
| 21 | `accounting-follow-through` | `assets/pipes/accounting-follow-through/pipe.md` | `assets/pipes-legacy/accounting-follow-through/pipe.md` |

### 4.3 识别与迁移状态

启动时对已存在文件的处理顺序（`install_builtin_pipes()` 与显式 `install_bundled_pipe()` 一致）：

| 顺序 | 本地内容 | 分类 | 是否计入用户限额 | 迁移行为 |
|---|---|---|---|---|
| ① | 与当前中文资产逐字一致 | 内置任务 | 否 | 跳过，不跑修复链。 |
| ② | 与旧英文 fixture 逐字一致 | 内置任务 | 否 | `atomic_write` 当前中文内容；失败保留旧文件，下次重试。 |
| ③ | 其它 | — | — | 跑现有修复链；修复链的替换来源改用旧英文 fixture（`legacy_bundled_prompt()`），避免中文锚点丢失或中文片段注入英文文档。 |
| ④ | 修复结果等于旧英文 fixture | 内置任务 | 否 | 再写当前中文内容。 |
| ⑤ | 修复结果仍为英文且不等于 fixture | 用户任务 | 是 | 写回修复结果，保持英文；与现状一致，不强行翻译。 |
| ⑥ | 文件缺失 + 存在 tombstone | 已删除 | 不适用 | 不重新安装；迁移不清理 tombstone。 |
| ⑦ | 文件缺失 + 无 tombstone | 未安装 | 不适用 | 安装当前中文内容。 |

“目录名匹配但内容不同”落入 ③/⑤，按用户任务处理，不覆盖用户编辑。

## 5. 状态转换

```text
直接创建：
  表单草稿 --POST /pipes/create(enabled=true)--> 启用任务
  启用任务 --Run now--> 运行记录（enabled 不阻止手动运行）

交给 AI 完善：
  表单草稿 --POST /pipes/create(enabled=false)--> 停用草案
  停用草案 --用户放弃--> 保留停用/可删除
  停用草案 --Agent raw_content 写回--> 停用草案（标识不变）
  停用草案 --用户确认 + 启用--> 启用任务

内置任务升级：
  旧英文未编辑 --逐字匹配--> 当前中文（迁移）
  旧英文已编辑 --字节不同--> 用户任务（不迁移）
  旧英文缺失 + tombstone --> 保持缺失（不复活）

显示名：
  title 存在 --> 列表/详情显示 title
  title 缺失 --> 回退 name
```

## 6. 不变量

- 创建绝不覆盖已有目录/文件/符号链接。
- 任何失败都不留下半写入 `pipe.md`；失败清理只针对本次创建的临时文件/空目录。
- 用户编辑过的内置副本永不被迁移覆盖。
- tombstone 不会被自动迁移或后台安装清理；只有显式安装/用户创建可清除。
- 通知复选框不改变 `permissions`；详情页通知开关仍是权限权威入口。
- `enabled` 不阻止手动运行；`ai_agent` 与 `agent` 不合并。
- 内置任务目录名保持稳定；翻译只改自然语言与输出标题，不改机器令牌。
