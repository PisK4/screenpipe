# Quickstart

```bash
cd .claude/worktrees/feature+credential-proxy
python3 -I specs/121-credential-proxy/scripts/checks.py selfcheck
python3 -I specs/121-credential-proxy/scripts/checks.py rehearse
python3 -I specs/121-credential-proxy/scripts/checks.py freeze
python3 -I specs/121-credential-proxy/scripts/checks.py before specs/121-credential-proxy/evidence/preflight-01.log
python3 -I specs/121-credential-proxy/scripts/checks.py before specs/121-credential-proxy/evidence/before.log
python3 -I specs/121-credential-proxy/scripts/checks.py write
python3 -I specs/121-credential-proxy/scripts/checks.py after specs/121-credential-proxy/evidence/after.log
python3 -I specs/121-credential-proxy/scripts/checks.py verify
```

预期：三次 `99 passed / 0 failed / 0 ignored`；`verify` 打印 `VERIFIED: after`。
