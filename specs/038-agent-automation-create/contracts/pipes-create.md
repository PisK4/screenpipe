# Contract: 任务创建接口与 `pipe.md` 定义

**Feature**: `038-agent-automation-create`
**基线**: `16eb547adee7a3c47e78a4d7e7821ca7b5e3f378`

本文件只定义本轮新增/变化的外部合同；现有 `/pipes/install`、`/pipes/:id/config`、`/pipes/:id/enable` 的行为不变。

## 1. `POST /pipes/create`

### 1.1 请求

```http
POST /pipes/create
Content-Type: application/json
```

```json
{
  "name": "daily-dev-summary",
  "content": "---\ntitle: 每日开发总结\nenabled: true\nschedule: manual\n---\n\n总结今天的开发工作。\n"
}
```

| 字段 | 类型 | 必填 | 约束 |
|---|---|---|---|
| `name` | string | 是 | 单段目录名；非空；不含 `/`、`\`；不是绝对路径；无盘符前缀。由 `validate_pipe_identifier` 校验。 |
| `content` | string | 是 | 完整 `pipe.md`；必须以 `---` 开头并有闭合 frontmatter；YAML 必须可解析为 `PipeConfig`。 |

请求不接收 `enabled`、`schedule` 等独立字段；全部配置都在 `content` 中，避免两套真值。

### 1.2 成功响应

```http
200 OK
```

```json
{
  "success": true,
  "name": "daily-dev-summary"
}
```

`name` 是最终目录名；客户端应以此为准（服务端不会自动改后缀）。

### 1.3 错误响应

```http
400 Bad Request | 409 Conflict | 500 Internal Server Error
```

```json
{
  "error": "task already exists",
  "error_code": "already_exists"
}
```

| HTTP | `error_code` | 条件 | 副作用 |
|---|---|---|---|
| 400 | `invalid_name` | `validate_pipe_identifier` 失败，或名称超过 100 字符上限（`create_pipe` 显式拒绝，避免 `ENAMETOOLONG` 被映射成 `io_error`） | 无写入。 |
| 400 | `invalid_content` | `parse_frontmatter` 失败 | 无写入。 |
| 400 | `free_pipe_limit_reached` | 现有用户任务限额拒绝（沿用 `pipe_setup_failure` 的既有取值） | 无写入。 |
| 400 | `permission_denied` | 现有写入准入拒绝（权限等，沿用既有取值） | 无写入。 |
| 409 | `already_exists` | 目标目录、同名文件或符号链接已存在 | 不覆盖、不删除。 |
| 500 | `io_error` / `disk_full` / `invalid_state` | 排他目录创建或原子写入失败（优先复用 `pipe_setup_failure`） | 只清理本次临时文件/空目录。 |
| 500 | `reload_failed` | 文件已完整写入，但 `load_pipes()` 后内存中未出现该 `name` | 保留完整文件；刷新/重启可恢复。 |

错误响应体沿用现有 `{ "error": "...", "error_code": "..." }` 形状；能映射到 `pipe_setup_failure` 的 I/O 与限额错误直接复用其 `error_code`，只有新增语义（`invalid_name`、`invalid_content`、`already_exists`、`reload_failed`）使用新取值。

`pipe_setup_failure()` 只按 `std::io::ErrorKind` 产出 `error_code`，不知道状态码。实现约定：handler 先判 `AlreadyExists` → 409 `already_exists`，其余走 `pipe_setup_failure` 再按 `error_code` 映射状态（`invalid_name` / `invalid_content` / `free_pipe_limit_reached` / `permission_denied` → 400，`io_error` / `disk_full` / `invalid_state` / `timeout` → 500）。现有 pipe handler 全部返回 `Json<Value>` + 200，本接口必须返回 `impl IntoResponse`。

客户端必须同时读 HTTP 状态与 `error_code`，不得只依赖其中一项：现有部分 pipe 接口即使出错也返回 200 + `error_code`。

### 1.4 路由注册

在 `crates/screenpipe-engine/src/server.rs` 的 pipe router 中注册 `POST /create`，位置必须在 `/:id` 之前（与 `/install`、`/favorites`、`/schedule/preview` 同组），否则会被当作 pipe id 捕获。现有路由不变。

### 1.5 行为顺序

1. 校验 `name`。
2. 解析 `content`；失败直接返回，不创建目录。
3. 复用 `ensure_pipe_write_allowed(name, None)`；不把用户内容当作内置豁免。
4. 确保受信父目录 `pipes_dir` 存在。
5. 对 `<pipes_dir>/<name>` 执行排他 `create_dir`；`AlreadyExists` → 409。
6. `atomic_write(<pipes_dir>/<name>/pipe.md, content)`；失败清理本次临时文件/空目录。
7. `remove_tombstone(pipes_dir, name)`。
8. `load_pipes()`；核对内存中出现该 `name`；未出现 → 500 `reload_failed`，保留文件。
9. 返回 `{ success: true, name }`。

### 1.6 并发与恢复

- 两个并发创建同一 `name`：只有一个 `create_dir` 成功；另一个得到 409。不会出现覆盖或半写入。
- 客户端遇到 409：先刷新列表，一律换下一个后缀并保留用户输入；不得仅凭“同名已存在”就判定本次创建成功（那可能是另一客户端写入的不同任务）。仅当能验证请求身份（同一次提交的重试令牌）且服务端确认由本次请求写入时，才视为已创建并选中。
- `load_pipes()` 失败不删除已完整写入的任务；错误响应必须说明文件已保存。

## 2. `pipe.md` 合同

### 2.1 结构

```markdown
---
title: 每日开发总结
description: 总结今天的开发工作
enabled: true
schedule: manual
ai_agent: bob-agent-id
---

总结今天的开发工作。
```

| 位置 | 规则 |
|---|---|
| 首行 | 必须是 `---`；之前不能有空行或注释。 |
| frontmatter | 必须有闭合 `---`；YAML 可解析。 |
| `title` | 可选；任意语言；缺失时界面回退目录名。 |
| `description` | 必填；同时写 frontmatter 与正文。frontmatter 侧是 flatten extras（无类型化字段），列表行、模板列表与通知静音列表都读它。 |
| `name` | 不写入 frontmatter；由目录名决定。 |
| `enabled` | 直接创建为 `true`；AI 草案为 `false`。 |
| `schedule` / `schedule_config` / `trigger` | 按 [data-model.md](../data-model.md) 2.1 映射；无触发时 `schedule: manual`。 |
| `ai_agent` | 可选；单个 AIAgent ID；留空时省略字段。 |
| 正文 | 用户描述原文；勾选通知时末尾追加一行通知请求。 |

### 2.2 通知行

未勾选：不追加、不写 `permissions`。

勾选：

```text
完成后用 POST <apiBase>/notify 通知我，正文附结果摘要。
```

`<apiBase>` 必须是当前实例地址；不得硬编码 `localhost:3030`。

### 2.3 机器令牌不变量

翻译内置任务时，以下内容不得变化：

- URL、HTTP 方法与 API 路径
- JSON 字段名与取值（含 `content_type`、`kind`）
- CLI 命令与参数
- `Api(...)`、`App(...)`、`Window(...)`、`Content(...)` 权限规则
- frontmatter 键
- 围栏代码中的可执行片段

自然语言说明、`title` 和输出标题允许翻译。

## 3. Agent 选择合同

| 行为 | 合同 |
|---|---|
| 列表范围 | 只列非 ACP `AIAgent`；ACP 不进入单选。 |
| 初始值 | 设置中的 `chatDefaultAgentId`；解析到存在且非 ACP 的 Agent 才预选。 |
| 缺失/`null`/ACP | 留空；不写 `ai_agent`。 |
| 配置状态非「可执行」 | 仍可选；不置灰、不拦截、不弹窗。 |
| 留空解析 | 运行时按 `defaultAgent` → `pipes` → 任意非 ACP 解析；表单不参与。 |

## 4. AI 路径合同

### 4.1 「交给 AI 完善」

- 先以 `enabled: false` 调用 `POST /pipes/create`。
- Chat `context` 必须包含：共享 authoring 知识、标识与文件路径、显示名、触发时机、Agent、通知意愿、完整 `pipe.md` 草案、“这是编辑已有任务，不要重新创建”的要求。
- `prompt` 为描述原文；`displayLabel` 为摘要。不得声称完整 `context` 一定在界面逐字可见。
- Agent 写回使用 `POST /pipes/:name/config` 的 `raw_content`。
- 用户确认后才启用；启用路径核对 `load_local_overrides` 的本机覆盖值。

### 4.2 Optimize

- 保留现有执行记录与 session 检查。
- 前置当前 `title`、触发时机、Agent、connections、通知权限。
- 正文中文化；命令、URL、参数名、字段名、路径保持原样。
- 使用当前实例 `apiBase`。

### 4.3 共享知识

- 唯一来源：`apps/screenpipe-app-tauri/lib/pipes/authoring-prompt.ts`。
- 只存知识，不存创建/安装/启用动作。
- 调用方：新建表单 AI 路径、Optimize、`schedule-prompt-dialog.tsx`。
- 不得保留 `PIPE_CREATION_PROMPT`、`PIPE_CONTEXT` 等第二份活副本。

## 5. 内置任务迁移合同

| 顺序 | 本地内容 | 迁移 | 识别为内置 | 计入用户限额 |
|---|---|---|---|---|
| ① | 与当前中文资产逐字一致 | 否（跳过修复链） | 是 | 否 |
| ② | 与旧英文 fixture 逐字一致 | 是（原子写入当前中文） | 是（迁移前后都识别） | 否 |
| ③/④ | 其它，修复后等于旧 fixture | 是（修复 → 再写中文） | 是 | 否 |
| ③/⑤ | 其它，修复后仍不等于 fixture | 只写回修复结果，保持英文 | 否 | 是 |
| ⑥ | 缺失 + tombstone | 否 | 不适用 | 不适用 |
| ⑦ | 缺失 + 无 tombstone | 安装当前中文 | 是 | 否 |

修复链的替换来源必须是旧英文 fixture（`legacy_bundled_prompt()`），不能用已翻译的中文资产：`builtin_migrations` 的 `section_between()`/`bundled_prompt()` 依赖英文锚点，用中文资产会让锚点失配、甚至把中文片段注入英文文档。`bundled_prompt()` 有 36 个调用点，只改函数本体，不改调用点。

翻译范围只含 `BUNDLED_BUILTIN_PIPES` 的 21 条；`ai-prompt-journal`、`workflow-*/output.md`、`legacy-*.md`、`legacy-workflow-prompts/**` 保持英文原样。

迁移失败：保留旧文件、记录失败、下次启动重试；不删除 tombstone、不覆盖用户编辑。
