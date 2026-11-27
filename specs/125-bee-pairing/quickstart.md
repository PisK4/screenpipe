# Quickstart

所有命令均从 `feature/refactor-125-bee-pairing` worktree 根目录运行。runner 固定基线、离线测试环境、临时 HOME/TMPDIR/data 与本地 sccache；不调用真实服务。

```bash
python3 -I specs/125-bee-pairing/scripts/checks.py selfcheck
python3 -I specs/125-bee-pairing/scripts/checks.py rehearse
python3 -I specs/125-bee-pairing/scripts/checks.py freeze
python3 -I specs/125-bee-pairing/scripts/checks.py before specs/125-bee-pairing/evidence/preflight-01.log
python3 -I specs/125-bee-pairing/scripts/checks.py before specs/125-bee-pairing/evidence/before.log
python3 -I specs/125-bee-pairing/scripts/checks.py write
python3 -I specs/125-bee-pairing/scripts/checks.py after specs/125-bee-pairing/evidence/after.log
python3 -I specs/125-bee-pairing/scripts/checks.py verify
```

预期：before/preflight-01/after 均为 `99 passed / 0 failed / 0 ignored`，99 个测试全名不变；`verify` 输出 `VERIFIED: after`。本片无 Bee pairing 直接测试，不据此声称配对行为已验收。
