# Quickstart

```bash
cd .claude/worktrees/feature+browser-pairing
python3 -I specs/123-browser-pairing/scripts/checks.py selfcheck
python3 -I specs/123-browser-pairing/scripts/checks.py rehearse
python3 -I specs/123-browser-pairing/scripts/checks.py freeze
python3 -I specs/123-browser-pairing/scripts/checks.py before specs/123-browser-pairing/evidence/preflight-01.log
python3 -I specs/123-browser-pairing/scripts/checks.py before specs/123-browser-pairing/evidence/before.log
python3 -I specs/123-browser-pairing/scripts/checks.py write
python3 -I specs/123-browser-pairing/scripts/checks.py after specs/123-browser-pairing/evidence/after.log
python3 -I specs/123-browser-pairing/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。