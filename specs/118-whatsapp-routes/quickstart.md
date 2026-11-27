# Quickstart

```bash
cd .claude/worktrees/feature+whatsapp-routes
python3 -I specs/118-whatsapp-routes/scripts/checks.py selfcheck
python3 -I specs/118-whatsapp-routes/scripts/checks.py rehearse
python3 -I specs/118-whatsapp-routes/scripts/checks.py freeze
python3 -I specs/118-whatsapp-routes/scripts/checks.py before specs/118-whatsapp-routes/evidence/preflight-01.log
python3 -I specs/118-whatsapp-routes/scripts/checks.py before specs/118-whatsapp-routes/evidence/before.log
python3 -I specs/118-whatsapp-routes/scripts/checks.py write
python3 -I specs/118-whatsapp-routes/scripts/checks.py after specs/118-whatsapp-routes/evidence/after.log
python3 -I specs/118-whatsapp-routes/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。
