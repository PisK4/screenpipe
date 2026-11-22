# AGENTS.md



记录用户本地上下文是本软件核心功能。在其之上，用户创建的 AI-Agent 会主动分析这些数据，推送待办、总结工作。

screenpipe 采集屏幕（无障碍树优先，OCR 兜底）与音频/对话，在本地建立可查询的索引。数据保存在用户本地、由用户自由掌控，项目完全开源公开。

内置 AI 使用用户配置的 Provider，HTTP/CLI/MCP 共享同一份数据，同时这些接口也对外开放，任何如 Claude Code、 Codex 等等 Agent 都可以接入使用本工具提供的接口来获取用户的数据。

## 开发规则

- `Master-2` 是本仓库的主开发分支；正式 Feature 交付走 SDD，按 `specs/<编号>-<名称>/` 的有界迭代执行。
- 每完成一个 SDD Task，立即单独 commit 到当前 worktree，不攒批。
- 每个 feature/fix 建独立 worktree，分支名 `feature/<名称>` / `fix/<名称>`，从最新 `Master-2` 开始；无法隔离的改动才留在主 checkout。
- 绝不 `git reset`、删除别人写的代码、force push 或改写他人提交。stash 必须带唯一标签并凭 SHA 恢复，不用裸 `git stash` / `git stash pop`。
- fork 分支合并进 `Master-2` 必须用 `--no-ff`，即使可以快进。合并提交是评审边界和回滚单元，提交信息要说明这个切片为何存在。
- 合并后先核对集成分支（分支、HEAD、变更文件），不要假定 feature 指针或 worktree 状态随合并改变；再评估是否删除源 worktree——worktree 可以删，分支保留。
- 同步上游 `main` 是另一回事：可能时 fast-forward/rebase 进 `Master-2`，历史分叉时用普通 merge；不为此制造 no-ff 提交。
- 已授权的录制写入不能被归档、索引、脱敏、同步等后台处理阻塞；处理跟不上时保留原始捕获、推迟后台工作。SQLite 保持单 writer。不绕过 OS 授权、用户暂停/过滤、PII 释放规则或磁盘完整性保护。
- 新增注释用中文（含 doc comment），不翻译既有英文注释。
- `AGENTS.md`、`CLAUDE.md`、`SKILL.md`、prompt fixture 等提示/指令产物免加源码 header；`.specify/scripts/`、`.specify/templates/`、`.claude/skills/speckit-*/` 是受管生成内容，不手改。
- 开或更新 PR 前，在本地跑与改动行为相关的 eval，把精确命令和结果写进 PR 正文。
- 只有用户要求时才 push。

## 本地开发

在 `apps/screenpipe-app-tauri` 下：

| 场景 | 命令 | 说明 |
|---|---|---|
| UI / React 改动 | `bun run dev:web` | Browser Mock + HMR，不编译 Rust；默认 1420，`SCREENPIPE_WEB_PORT` 可改 |
| 需要真实引擎数据 | `bun run dev:web:live` | 仅引擎 HTTP/WS 为真，Tauri IPC 与设置仍 mock |
| 前端测试 | `bun run test` | Vitest + bun test |
| 日常原生开发 | `bun run dev:tauri` | 实时前后端循环 |
| 一次性原生二进制 | `bun run build:tauri:dev` | 不打安装包 |
| E2E 构建 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` | 断言英文文案的 spec 要在夹具固定 locale |
| 原生测试 | `bun run test:tauri <cargo-test-args>` | 例：`bun run test:tauri activity_history::tests` |
| 安装到本地 | `bun run app:install:local --check`，再 `bun run app:install:local` | 构建签名本地版并替换 `/Applications/screenpipe.app` |
| 普通 Rust crate 测试 | `cargo test -p <crate>` | 工作区约 49 万行，不收窄不跑全量 |

`src-tauri` 不在 workspace 内。绝不对它直接跑裸 Tauri/Cargo 命令，一律走上面的封装脚本；脚本共用机器级构建队列/sccache，不可用时停下报告，不做本地编译回退。原生测试可能重写 `src-tauri/gen/schemas/`，只还原这部分生成噪声。

## 核心功能文档

核心功能的现行形态、目标、边界与典型用法在 `docs/features/`。修改或解释这些功能前先读对应文档；行为变化时在同一提交里更新文档与索引。非核心功能只登记在 `docs/features/README.md`，不在本文件逐条路由。

- 智能体（Agent）：`docs/features/agent.md`
- Agent 自动化（Pipe）：`docs/features/pipes.md`

## 按需阅读

- `docs/sdd.md`、`.specify/memory/constitution.md`、`specs/`：SDD 流程、验收证据与并行脚本变量。
- `docs/VISION.md` / `docs/DESIGN.md`：产品方向与设计决策。
- `docs/TESTING.md`：窗口、托盘/dock、显示器、音频相关改动前必读。
- `docs/macos-dev-builds.md`：原生构建、签名与安装的完整命令和前提。
- `docs/fork-audit/`：README 记录当前产品边界，REMAINING-WORK 记录尚未由 SDD 承接的事项；历史审计按 README 的固定提交取回。
- `docs/human-only-app-publication.md`：发布相关动作前阅读。
- skill `ponytail`：编码/评审前使用，最小完整改动；说明省略项与剩余风险。
- skill `screenpipe-tauri`：改 Tauri 命令及 TS 绑定前阅读。
- skill `develop-screenpipe-windows`：Windows 原生开发或云 VM 测试前阅读。
