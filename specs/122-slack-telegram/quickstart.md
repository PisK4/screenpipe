# Quickstart

```bash
cd .claude/worktrees/feature+slack-telegram
python3 -I specs/122-slack-telegram/scripts/checks.py selfcheck
python3 -I specs/122-slack-telegram/scripts/checks.py rehearse
python3 -I specs/122-slack-telegram/scripts/checks.py freeze
python3 -I specs/122-slack-telegram/scripts/checks.py before specs/122-slack-telegram/evidence/preflight-01.log
python3 -I specs/122-slack-telegram/scripts/checks.py before specs/122-slack-telegram/evidence/before.log
python3 -I specs/122-slack-telegram/scripts/checks.py write
python3 -I specs/122-slack-telegram/scripts/checks.py after specs/122-slack-telegram/evidence/after.log
python3 -I specs/122-slack-telegram/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。