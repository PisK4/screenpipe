# Quickstart: 验证 Agent 自动化可视新建

**Feature**: `038-agent-automation-create`
**用途**: 实现完成后的可重复验证指南。合同细节见 [contracts/pipes-create.md](contracts/pipes-create.md)，字段见 [data-model.md](data-model.md)。

## 前置

- 在独立 worktree 中，从最新 `Master-2` 建 `feature/agent-automation-create`（切片 ②）或按 plan 的分支名。
- 前端命令都在 `apps/screenpipe-app-tauri` 下执行。
- **数据隔离分两种模式**：
  - `bun run dev:web`（Browser Mock）：Tauri 与 engine 都是浏览器内 mock，任务列表来自 `lib/dev/browser-tauri-mock.ts`，不读写真实 `~/.screenpipe/pipes/`。用 `SCREENPIPE_WEB_SCENARIO` 选择初始场景，用 `SCREENPIPE_WEB_PORT` 换端口。
  - `bun run dev:web:live`：只把 engine HTTP/WS 换成真实进程。需要先以隔离数据根启动 engine（`SCREENPIPE_DATA_DIR=$(mktemp -d)/screenpipe-data`），并按需设置 `SCREENPIPE_WEB_API_PORT` 与 `SCREENPIPE_LOCAL_API_KEY`。
- 不运行原生构建；本 feature 不新增 Tauri 命令，不需要 `src-tauri` 编译。

```bash
cd apps/screenpipe-app-tauri
# Browser Mock：无需数据根
bun run dev:web
# 真实引擎（另开终端启动 engine，设置隔离数据根后再跑）
# SCREENPIPE_DATA_DIR="$(mktemp -d)/screenpipe-data" <engine 启动命令>
SCREENPIPE_LOCAL_API_KEY="<当前 engine 的 key>" bun run dev:web:live
```

## 1. 前端静态检查

```bash
cd apps/screenpipe-app-tauri
bun run typecheck
```

预期：无 TypeScript 错误。

## 2. 纯函数与组件测试

```bash
cd apps/screenpipe-app-tauri
bun run test:vitest lib/pipes/__tests__/create-task.test.ts
bun run test:vitest lib/pipes/__tests__/authoring-prompt.test.ts
bun run test:vitest components/settings/__tests__/pipe-create-dialog.test.tsx
```

预期：

- 中文显示名派生合法 ASCII 标识；连续冲突得到 `-2`、`-3`。
- 无触发写 `schedule: manual`；定时/事件字段正确。
- 勾选通知只在正文追加一行；未勾选不写 `permissions`。
- AI 路径创建时 `enabled: false`；上下文含全部字段与草案。
- Agent 预选使用合成 `chatDefaultAgentId`；缺失/ACP 留空；非「可执行」可选。

## 3. Rust 合同与迁移测试

```bash
cargo test -p screenpipe-core pipes::
cargo test -p screenpipe-engine pipes_api::
```

预期：

- `create_pipe` 拒绝非法标识、已存在目录、符号链接与不可解析内容。
- 失败不留下半写入文件；成功后可被 `load_pipes()` 装入。
- 旧英文未编辑副本迁移为中文；用户编辑副本保留；tombstone 不复活；旧未编辑副本仍识别为内置。
- `POST /pipes/create` 的 400/409/500 分支符合合同。

## 4. Browser Mock 手工验证

```bash
cd apps/screenpipe-app-tauri
bun run dev:web
```

> 前置：`lib/dev/browser-engine-mock.ts` 必须先支持 `/pipes/create` 与可变 pipes 列表（见 tasks.md T019）。否则未知 POST 会落到 mock 的 `{success:true}` 兜底、`/pipes` 又恒返回固定任务，创建“成功”但列表不变——这一节的检查会假通过。

打开任务页：

1. 清空任务列表（或使用 mock 场景）；确认 `NEW` 仍可见。
2. 点击 `NEW`，确认打开模态框而不是跳 Chat。
3. 填写中文显示名「每日开发总结」和描述，不选触发时机，直接创建。
4. 确认：
   - 新任务被选中并展开详情；
   - 显示名为中文；
   - 目录标识是合法 ASCII；
   - 触发时机为手动；
   - 任务处于启用状态；
   - 可以立即 `Run now`。
5. 再创建同名任务，确认使用 `-2` 后缀并在成功提示中显示最终标识。
6. 搜索中文标题与目录标识，确认都能命中。
7. 不勾选通知创建一条，检查 `pipe.md` 无通知行、无 `permissions`；勾选创建一条，检查只有一行通知请求。

## 5. 真实引擎手工验证（AI 路径）

```bash
cd apps/screenpipe-app-tauri
bun run dev:web:live
```

1. 用表单填写字段，点击「交给 AI 完善」。
2. 确认任务已以停用状态出现在列表中，Chat 收到标识、显示名、触发时机、Agent、通知意愿和完整草案。
3. 离开 Chat，确认任务仍停用、仍可见。
4. 让 Agent 修改并用 `raw_content` 写回；确认标识不变。
5. 用户确认后启用；检查 `load_local_overrides` 没有遮住启用状态。

注意：Chat 界面用 `displayLabel` 显示摘要，完整 `context` 不保证逐字可见；以实际发送内容和任务文件为准。

## 6. Optimize 手工验证

1. 对一条已有任务点击 `Optimize`。
2. 确认 Chat 上下文包含当前 `title`、触发时机、Agent、connections、通知权限，以及原有执行记录/session 检查。
3. 让 Agent 修改一个字段；确认标识不变、只改用户要求的部分。

## 7. 内置任务翻译守卫

```bash
cd apps/screenpipe-app-tauri
bun run test:vitest scripts/i18n/__tests__/builtin-pipe-tokens.test.ts
```

预期：21 条当前资产与 `assets/pipes-legacy/` 的机器令牌集合一致；自然语言与输出标题可以不同。

人工审阅 21 条中文内容，记录：

- 标题、正文、输出标题可读；
- API 路径、HTTP 方法、JSON 键、CLI 命令、权限规则、frontmatter 键、`kind` 未变。

**不实际运行 21 条内置任务**；验收记录必须写明“静态守卫通过、运行未验证”。

## 8. 回归检查

- 手动运行不因 `enabled: false` 被阻止。
- `ai_agent` 与 `agent` 语义未合并。
- 任务权限模型未变。
- 详情页通知开关仍能通过 `Api(POST /notify)` deny 规则关闭通知。
- 既有 `/pipes/install` 仍可用。
- Workflows 工作区名称未变。
- 范围外界面文案未变。

## 9. 记录

在 `acceptance.md` 记录：

- 被测 SHA 与相关未提交 diff；
- 每条命令的精确文本、执行时间、退出状态；
- 手工场景的截图或文字结果；
- 未执行项（如 21 条内置任务运行验证）与原因；
- `chatDefaultAgentId` 的实际绑定结果（当前用户指向 Bob）；未验证时标 blocked。
