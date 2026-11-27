# Quickstart: 077 元素视图簇迁移

工作目录：本 worktree 根（`.claude/worktrees/feature+elements-text-views`）。

## T001 冻结合同

```sh
python3 specs/077-elements-text-views/scripts/checks.py self-check
python3 specs/077-elements-text-views/scripts/checks.py preflight specs/077-elements-text-views/evidence/preflight-01.log
python3 specs/077-elements-text-views/scripts/checks.py freeze
python3 specs/077-elements-text-views/scripts/checks.py before specs/077-elements-text-views/evidence/before.log
python3 specs/077-elements-text-views/scripts/checks.py audit-log before specs/077-elements-text-views/evidence/preflight-01.log
```

预期：preflight/before 均为 26 项声明、25 passed、1 ignored（`dump_token_samples`）、0 failed；`freeze` 只成功一次。

## T002 原文归位

```sh
python3 specs/077-elements-text-views/scripts/checks.py write
python3 specs/077-elements-text-views/scripts/checks.py verify
python3 specs/077-elements-text-views/scripts/checks.py after specs/077-elements-text-views/evidence/after.log
python3 specs/077-elements-text-views/scripts/checks.py audit-log after specs/077-elements-text-views/evidence/after.log
git diff --check
git status --porcelain -uall
```

预期：after 与 before 同 26 项，全部前缀变为 `routes::elements::element_views::tests::`，25 passed、1 ignored、0 failed；产品 diff 仅 `routes/elements.rs` 与 `routes/elements/element_views.rs`。

## 边界

- 不在主 checkout 运行；不启动 App/engine、不请求真实 HTTP、不读真实数据库/录制/凭据。
- ignored 的 `dump_token_samples` 不运行。
- 冻结后不改 runner/manifest/日志；失败物保留 `superseded-01/`。
- 不 push、开 PR、安装、发布；合并后移除 worktree、保留分支。