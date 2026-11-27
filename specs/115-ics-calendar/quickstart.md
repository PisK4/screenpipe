# Quickstart: 115 ICS 日历路由

## 前置

- 在 worktree `.claude/worktrees/feature+ics-calendar`（分支 `feature/refactor-115-ics-calendar`，基线 `d982f707c`）内执行。
- 共享 target `.claude/worktrees/feature+atomic-text-writer/target`、本机 ORT 缓存、sccache 端口 4254 可用；不可用即停。

## 合同验证（runner）

```sh
cd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+ics-calendar

python3 -I specs/115-ics-calendar/scripts/checks.py selfcheck
python3 -I specs/115-ics-calendar/scripts/checks.py freeze
python3 -I specs/115-ics-calendar/scripts/checks.py before specs/115-ics-calendar/evidence/preflight-01.log
python3 -I specs/115-ics-calendar/scripts/checks.py before specs/115-ics-calendar/evidence/before.log
python3 -I specs/115-ics-calendar/scripts/checks.py write
python3 -I specs/115-ics-calendar/scripts/checks.py after specs/115-ics-calendar/evidence/after.log
python3 -I specs/115-ics-calendar/scripts/checks.py verify
```

期望：`VERIFIED: before` ×2、`WROTE`、`VERIFIED: after`，每份日志 `99 passed / 0 ignored`。

## 合并后核对

```sh
git -C /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe \
  log -1 --format='%H %P' Master-2
```

核对双父、merge tree == feature tree、14 路径、主 checkout 9 条 WIP 不在提交内；随后移除 worktree、保留分支。

## 失败处理

- `AssertionError: 不在115 worktree`：确认 cwd。
- loopback bind 被拒：profile 必须含 local bind/inbound 与 `localhost:*` outbound。
- manifest 已存在：freeze 拒绝覆写；不得删除重冻。
