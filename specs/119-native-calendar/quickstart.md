# Quickstart

```bash
cd .claude/worktrees/feature+native-calendar
python3 -I specs/119-native-calendar/scripts/checks.py selfcheck
python3 -I specs/119-native-calendar/scripts/checks.py rehearse
python3 -I specs/119-native-calendar/scripts/checks.py freeze
python3 -I specs/119-native-calendar/scripts/checks.py before specs/119-native-calendar/evidence/preflight-01.log
python3 -I specs/119-native-calendar/scripts/checks.py before specs/119-native-calendar/evidence/before.log
python3 -I specs/119-native-calendar/scripts/checks.py write
python3 -I specs/119-native-calendar/scripts/checks.py after specs/119-native-calendar/evidence/after.log
python3 -I specs/119-native-calendar/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。
