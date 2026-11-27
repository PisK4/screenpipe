# Quickstart

```bash
cd .claude/worktrees/feature+google-calendar
python3 -I specs/120-google-calendar/scripts/checks.py selfcheck
python3 -I specs/120-google-calendar/scripts/checks.py rehearse
python3 -I specs/120-google-calendar/scripts/checks.py freeze
python3 -I specs/120-google-calendar/scripts/checks.py before specs/120-google-calendar/evidence/preflight-01.log
python3 -I specs/120-google-calendar/scripts/checks.py before specs/120-google-calendar/evidence/before.log
python3 -I specs/120-google-calendar/scripts/checks.py write
python3 -I specs/120-google-calendar/scripts/checks.py after specs/120-google-calendar/evidence/after.log
python3 -I specs/120-google-calendar/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。
