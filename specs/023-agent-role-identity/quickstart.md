<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Quickstart: 智能体身份与对话归属

**用途**：本切片实施后，按下面五个场景验证行为。字段与规则见 [data-model.md](data-model.md)，头像 IPC 见 [contracts/agent-avatar-ipc.md](contracts/agent-avatar-ipc.md)。前置：[024](../024-agent-terminology/spec.md) 已合入。

**通用前提**

- 工作目录：本 worktree 的 `apps/screenpipe-app-tauri`（分支 `feature/agent-role-identity`）。
- 依赖：`bun install` 已完成；原生检查走机器级队列（`bun run test:tauri`），不可用记录 `blocked`，不绕过。
- 不读取正式实例数据：浏览器 mock 用合成 fixture；原生验证使用隔离数据根。
- 本地版默认 `zh-CN`，涉及英文断言的测试在 fixture 中固定语言。

## 场景 1：智能体入口 → 选择 → 对话（无需原生）

**证明**：US1 / SC-001。

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

1. 打开 `http://127.0.0.1:1427/home`，左栏点击「智能体」。
2. 列表应显示 Bob（`local-ai`）置顶，带头像、显示名与专长；搜索「通用」应能命中 Bob。
3. 进入 Bob 详情 →「开始对话」→ 发送一条消息。
4. 返回列表 → Bob 详情的对话分区应出现该会话。

**预期**：会话文件（`chats/<id>.json`）含 `agentId: "local-ai"` 与 `agentBinding: "fixed"`；在输入区改选另一智能体时出现「用 X 开新对话」，当前会话不换。截图存入 `acceptance.md` U3/SC-001。

```bash
TZ=UTC bun run test:vitest lib/__tests__/agent-role.test.ts \
  components/settings/__tests__/agents-identity.test.tsx
```

## 场景 2：设置页拆分与 provider 优先

**证明**：US4 / FR-021、022 / SC-006。

```bash
TZ=UTC bun run test:vitest lib/settings-sections.test.ts \
  components/settings/__tests__/settings-navigation.test.tsx
```

1. 设置 → AI 组下应有两个独立项：「模型与密钥」与「智能体」。
2. 打开「模型与密钥」：只有连接、协议、凭据、模型列表与启用勾选；不应出现智能体卡片。
3. 打开「智能体」：只有智能体列表、编辑器与默认对话智能体；不应出现连接配置。
4. 深链 `?section=ai` 落在「模型与密钥」；`?section=agents` 落在「智能体」。
5. 清空所有连接后打开「智能体」：顶部出现「先去配置模型」入口，且仍可查看与编辑已有智能体。

## 场景 3：改名、头像、默认与旧配置

**证明**：US2 / FR-001–004、008、010、017–018。

```bash
TZ=UTC bun run test:vitest lib/agent-deletion.test.ts \
  lib/__tests__/chat-storage.test.ts lib/__tests__/chat-agent-binding.test.ts \
  lib/__tests__/chat-default-agent.test.ts lib/__tests__/agent-avatar.test.ts \
  components/rewind/agents-selector.test.tsx
bun run typecheck
```

**人工核对**（浏览器 mock）：

1. 编辑 Bob：显示名改为中文（如「小博」）+ 内置头像 `builtin:r1c1`；保存后列表显示新名字与头像；历史会话与 Pipe 配置引用不变（ID 仍为 `local-ai`）。
2. 改为另一个智能体的名字 → 保存被拒绝并提示。
3. 打开选择器：每行只有勾选、头像、名字与状态点；没有 provider、模型名、Default 徽章与管理按钮。
4. 打开一个无 `agentBinding` 的旧会话 → 显示「上次使用」，不自动改派、不改默认。
5. 只剩一个智能体时，删除入口不可用并说明原因；有多个时可正常删除，且不出现多个默认。

## 场景 4：本机头像导入 → 重启 → 源文件移除（原生边界）

**证明**：US3 / FR-012–015 / SC-003。

```bash
cd apps/screenpipe-app-tauri
bun run test:tauri agent_avatars:: -- --nocapture
bun run bindings:check
```

**端到端**（隔离构建，按 `docs/macos-dev-builds.md`）：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
```

1. 在隔离数据根启动 App，编辑智能体 →「从本机选择」→ 选一张 PNG（再分别试 JPEG、WebP）。
2. 确认头像显示；检查 `~/.screenpipe-avatars/` 下出现 `<uuid>.png`（256×256），目录权限 0700。
3. 退出并重启 App → 头像仍显示。
4. 删除或移动原始图片 → 头像仍显示。
5. 再试损坏文件、伪装扩展名、超过 8 MiB 的图片 → 旧头像不变，提示对应错误码。

**预期**：`store.bin` 中智能体只保存 `avatar: "local:<uuid>"`，无图像字节或路径；`read_agent_avatar` 对非法 ID/`../`/符号链接/越界路径全部拒绝；asset scope 配置未变。

## 场景 5：Bob 的默认提示词只作用于种子，不覆盖用户修改

**证明**：FR-023。

```bash
TZ=UTC bun run test:vitest lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/chat/__tests__/system-prompt.test.ts
```

1. 新装（空数据根）打开 Chat：Bob 的提示词为生活助手语气。
2. 用一个已升级到 024 后、用户改过 `local-ai.prompt` 的 fixture 启动：提示词保持不变（种子不覆盖用户后来的修改）。
3. 确认 Bob 仍能调用内置工具（发一条需要查询屏幕历史的消息），且 `.pi/skills` 仍可加载。

## 完成后

- 五个场景的结果汇总进 `specs/023-agent-role-identity/acceptance.md`（passed / failed / blocked / not-run 分开记录）。
- 若实施时发现契约需变更，先改 `contracts/agent-avatar-ipc.md` 与 `plan.md`，再改代码。