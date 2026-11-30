# Implementation Plan: 136 建议生成私有死链清理

**Feature**: `specs/136-suggestions-dead-chain-removal/`
**基线**: `602d909cc04ae50f93e341480ef9a3cab459f24a`（规格提交，产品源码与 `6fb76d260f207a0cff3733fdf33f00515f20a177` 相同）
**实施分支**: `feature/suggestions-dead-chain-impl`（独立 worktree）

## 实施前基线复核

1. `git rev-parse HEAD:apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs` 必须等于
   `f7b84445daef9bd2771f06b270ba395ac3f5d136`；不等则停止并报告范围漂移。
2. `git grep -n -w <符号>` 复核七个符号仍只出现在 `suggestions.rs:1154-1259` 的封闭链内；
   新增真实 caller 时停止，不连带删除调用方。
3. 确认 `specs/136.../spec.md` 列为非调用的命中（DB 测试文档注释、历史编译日志）保持不动。

## 产品改动

只编辑 `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs`：

- 删除 `AccessibilitySnippet`、`AudioSnippet` 两个私有类型；
- 删除 `recent_frame_text`、`fetch_accessibility_snippets`、`fetch_audio_snippets`、
  `fetch_ocr_snippets`、`count_accessibility_rows` 五个私有 helper；
- 删除仅服务于上述符号的 `// ─── Multi-source data fetchers ───` 注释；
- 不改公共类型、命令入口、活生成路径、缓存、调度或测试期望值。

## 验证

- 命令：`bun run test:tauri suggestions::tests`（AGENTS.md 规定的隔离原生入口）。
- 要求：五个 `suggestions::tests` 用例实际执行、零失败；过滤器零匹配不算通过。
- 队列/sccache 不可用：记录 blocked 与原始输出，保留任务未完成，不做本地编译回退。

## 证据

工厂差异 `git diff`、命令、退出码、测试输出写入 `acceptance.md`；failed/blocked/not-run 与 passed 分列。

## 提交与恢复

1. `docs(spec): 添加实施计划与任务`
2. `refactor(suggestions): 移除无调用私有死链`（仅产品文件 + tasks 勾选）
3. `docs(spec): 记录 136 验收证据`

恢复：反向应用第 2 个提交即可；不涉及数据或迁移。