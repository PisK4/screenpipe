# Quickstart: 117 OAuth callback 路由

```sh
cd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+oauth-callback
python3 -I specs/117-oauth-callback/scripts/checks.py selfcheck
python3 -I specs/117-oauth-callback/scripts/checks.py freeze
python3 -I specs/117-oauth-callback/scripts/checks.py before specs/117-oauth-callback/evidence/preflight-01.log
python3 -I specs/117-oauth-callback/scripts/checks.py before specs/117-oauth-callback/evidence/before.log
python3 -I specs/117-oauth-callback/scripts/checks.py write
python3 -I specs/117-oauth-callback/scripts/checks.py after specs/117-oauth-callback/evidence/after.log
python3 -I specs/117-oauth-callback/scripts/checks.py verify
```

期望：两次 `VERIFIED: before`、`WROTE`、`VERIFIED: after`，每份日志 99 passed / 0 ignored。合并后核对双父、tree 相等、14 路径、WIP 9；移除 worktree、保留分支。
