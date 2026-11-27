# Quickstart: 083 UI tree walker 指标迁移

工作目录：本 worktree 根（`.claude/worktrees/feature+ui-tree-walker`）。

## T001 冻结合同

```sh
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py self-check
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py preflight specs/083-ui-tree-walker/evidence/preflight-01.log
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py freeze
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py before specs/083-ui-tree-walker/evidence/before.log
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py audit-log before specs/083-ui-tree-walker/evidence/preflight-01.log
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py audit-log before specs/083-ui-tree-walker/evidence/before.log
```

预期：preflight/before 均为 65 项声明（父 52：15 event_batch + 20 trigger + 17 other；scroll_burst 13）、65 passed、0 ignored、0 failed；`freeze` 只成功一次。

## T002 原文归位

```sh
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py write
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py verify
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py after specs/083-ui-tree-walker/evidence/after.log
python3 -I -B specs/083-ui-tree-walker/scripts/checks.py audit-log after specs/083-ui-tree-walker/evidence/after.log
git diff --check
git status --porcelain -uall
```

预期：after 65 项声明（父 49 + `tree_walker::tests` 3 + scroll 13），65 passed、0 ignored、0 failed；3 项 tree walker 测试全名多 `tree_walker::` 前缀，其余 62 项同名；产品 diff 仅 `ui_recorder.rs` 与 `ui_recorder/tree_walker.rs`。

## 边界

- 不在主 checkout 运行；runner 断言 `git rev-parse --show-toplevel` 等于本 worktree 根；不启动 App/engine、不产生真实 UI 事件/截图、不读真实数据库/录制/凭据。
- 冻结后不改 runner/manifest/日志；失败物保留 `superseded-01/`。
- 不 push、开 PR、安装、发布；合并后移除 worktree、保留分支。