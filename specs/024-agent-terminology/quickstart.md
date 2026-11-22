<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Quickstart: 术语统一

**用途**：实施后按下面场景验证「改名成功、只丢智能体、行为不变」。键映射见 [data-model.md](data-model.md)，契约见 [contracts/breaking-rename.md](contracts/breaking-rename.md)。

## 前置：先记录基线

改名**前**在干净 worktree 运行并保存输出：

```bash
cd apps/screenpipe-app-tauri
bun run typecheck 2>&1 | tail -20
TZ=UTC bun run test:vitest 2>&1 | tail -40
bun run bindings:check 2>&1 | tail -10
cd ../..
cargo test -p screenpipe-core 2>&1 | tail -20
cargo test -p screenpipe-engine 2>&1 | tail -20
```

把退出码、通过/失败数量与失败清单写入 `acceptance.md` 的「基线」段。没有这一步，「行为零变化」无法证明。

## 场景 1：标识符改名后仍可编译

```bash
cd apps/screenpipe-app-tauri
bun run typecheck
bun run bindings:check
cd ../..
cargo check -p screenpipe-core -p screenpipe-engine
```

**预期**：全部退出码 0；`lib/utils/tauri.ts` 与 Rust 一致。

## 场景 2：升级只丢智能体与旧聊天

用隔离数据根准备旧数据：旧 `store.bin`（含 3 个 `aiPresets`、`defaultPreset`、`activitiesAiPresetId`、`chatHistory`、2 条 `aiConnections`、录制/快捷键/语言字段）、旧 `chats/` 目录、旧 `pipe.md`、旧 `ai_preset_fallback.json`、旧 `workflows-model.json`。

1. 启动 App（隔离数据根）→ 退出。
2. 检查 `store.bin`：`aiAgents` 只有默认智能体（`local-ai`）；`aiPresets` 消失。
3. **逐字比对 `aiConnections`**：2 条记录、全部字段、key 的存储方式不变。
4. **逐字比对录制、快捷键、语言、隐私字段**：不变。
5. 检查 `store.bin` 未被快照覆盖：文件里仍有第 3、4 步的那些字段，而不是被 `last-good` 整份替换。
6. 检查旧聊天：`chats/` 不存在，`chats.pre-agent/` 含原文件，`chatHistory.conversations` 为空且 `historyEnabled` 不变，会话列表为空。
7. 检查恢复点：`store.pre-agent.bin` 存在且等于升级前原文。
8. 检查 `pipe.md`：字节未变；`agent: pi` 仍表示 Agent CLI；Pipe 能运行（回退到自身 model/provider）。
9. 检查工作流：旧 `preset:` 前缀视为未设置，不崩溃。

```bash
cd apps/screenpipe-app-tauri && bun run test:tauri agent_upgrade -- --nocapture
```

## 场景 3：契约只认新键

```bash
# Pipe frontmatter：只有 ai_agent 生效；agent 仍是 Agent CLI
cargo test -p screenpipe-core pipes

# HTTP /pipes：只接受 ai_agent，旧 preset 不落盘
curl -s http://127.0.0.1:3030/pipes | head -40
```

```bash
# CLI：只有新命令；旧命令应报未知子命令
bun x screenpipe pipe agents list --json | head -20
bun x screenpipe pipe models list; echo "exit=$?"   # 预期非 0
```

**预期**：`--json` 输出键名为 `ai_agent`；旧子命令直接失败。

## 场景 4：用户可见文案

```bash
git grep -i "preset" -- 'apps/screenpipe-app-tauri/components' 'apps/screenpipe-app-tauri/lib' 'apps/screenpipe-app-tauri/app' 'crates/screenpipe-core/assets/skills'
```

**预期**：排除测试 fixture、历史文档与 `RangePreset` 等无关领域名词后，无智能体实体名命中；允许清单写入 `acceptance.md`。

浏览器 mock 截图核对：设置页、选择器、Pipe 编辑器、CLI 帮助均显示 Agent / 智能体。

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

## 场景 5：行为零变化

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest
cd ../..
cargo test --workspace --exclude screenpipe-rfdetr-mlx
```

与基线逐项比对：通过数量不减少、失败清单不新增。

## 完成后

- 结果写入 `specs/024-agent-terminology/acceptance.md`，passed / failed / blocked / not-run 分开记录。
- 023 只能在本规格合入 `Master-2` 后开工。
