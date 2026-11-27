# Quickstart: 116 IMAP 收件箱路由

```sh
cd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+imap-inbox
python3 -I specs/116-imap-inbox/scripts/checks.py selfcheck
python3 -I specs/116-imap-inbox/scripts/checks.py freeze
python3 -I specs/116-imap-inbox/scripts/checks.py before specs/116-imap-inbox/evidence/preflight-01.log
python3 -I specs/116-imap-inbox/scripts/checks.py before specs/116-imap-inbox/evidence/before.log
python3 -I specs/116-imap-inbox/scripts/checks.py write
python3 -I specs/116-imap-inbox/scripts/checks.py after specs/116-imap-inbox/evidence/after.log
python3 -I specs/116-imap-inbox/scripts/checks.py verify
```

期望：两次 `VERIFIED: before`、`WROTE`、`VERIFIED: after`，每份日志 99 passed / 0 ignored。合并后核对双父、tree 相等、14 路径、WIP 9；移除 worktree、保留分支。

失败处理：manifest 存在时 freeze 拒绝覆写，不得删除重冻；loopback bind 被拒时检查 profile 的 local bind/inbound 与 `localhost:*`。
