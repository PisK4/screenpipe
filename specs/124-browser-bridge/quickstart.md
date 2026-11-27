# Quickstart

```bash
cd .claude/worktrees/feature+browser-bridge
python3 -I specs/124-browser-bridge/scripts/checks.py selfcheck
python3 -I specs/124-browser-bridge/scripts/checks.py rehearse
python3 -I specs/124-browser-bridge/scripts/checks.py freeze
python3 -I specs/124-browser-bridge/scripts/checks.py before specs/124-browser-bridge/evidence/preflight-01.log
python3 -I specs/124-browser-bridge/scripts/checks.py before specs/124-browser-bridge/evidence/before.log
python3 -I specs/124-browser-bridge/scripts/checks.py write
python3 -I specs/124-browser-bridge/scripts/checks.py after specs/124-browser-bridge/evidence/after.log
python3 -I specs/124-browser-bridge/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。