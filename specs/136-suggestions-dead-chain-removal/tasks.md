# Tasks: 136 建议生成私有死链清理

**Input**: `specs/136-suggestions-dead-chain-removal/spec.md`、`plan.md`
**基线**: `602d909cc04ae50f93e341480ef9a3cab459f24a`

## Phase 1: 基线复核

- [ ] T001 复核源码 blob `f7b84445daef9bd2771f06b270ba395ac3f5d136` 与七符号搜索，确认封闭链无新 caller

## Phase 2: 产品清理

- [ ] T002 删除 `AccessibilitySnippet`、`AudioSnippet`、五个私有 helper 及其专属注释
- [ ] T003 确认产品差异仅限 `suggestions.rs`，公共入口与活路径零改动

## Phase 3: 验收

- [ ] T004 执行 `bun run test:tauri suggestions::tests`，五个用例实际运行且零失败
- [ ] T005 在 `acceptance.md` 记录基线、diff、命令、退出码与原始输出