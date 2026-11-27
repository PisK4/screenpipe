# Quickstart: 071 控制边界局部验证

工作目录：`.claude/worktrees/feature+server-boundary`。原生测试只走项目封装，运行前确认 `bun run build:tauri:status` 为 `idle`。

```bash
export PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"
export CARGO_NET_OFFLINE=true
export ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4
```

T001（冻结与 before）：

```bash
python3 -I -B specs/071-server-boundary/scripts/checks.py self-check
cd apps/screenpipe-app-tauri && bun run test:tauri server::tests -- --list   # 应恰 19 条
cd ../..
python3 -I -B specs/071-server-boundary/scripts/checks.py before specs/071-server-boundary/evidence/before.log
python3 -I -B specs/071-server-boundary/scripts/checks.py audit-log specs/071-server-boundary/evidence/before.log
python3 -I -B specs/071-server-boundary/scripts/checks.py freeze
```

T002（迁移与 after）：

```bash
python3 -I -B specs/071-server-boundary/scripts/checks.py verify
python3 -I -B specs/071-server-boundary/scripts/checks.py after specs/071-server-boundary/evidence/after.log
python3 -I -B specs/071-server-boundary/scripts/checks.py audit-log specs/071-server-boundary/evidence/after.log
cd apps/screenpipe-app-tauri && bun run bindings:check 2>&1 | tee ../../specs/071-server-boundary/evidence/bindings.log
cd ../.. && git diff --check && git status --porcelain
```

预期：before 一轮 `server::tests` 19 项；after 分两轮 `server::tests` 8 项 + `server::boundary::tests` 11 项；均 0 failed/0 ignored。after 的两轮不能相加当 38 项；Windows-only `focus_handoff_is_case_insensitive_on_windows` 不在 macOS 日志出现，也不是 ignored。macOS `app_icon_route_...` 会真实查 Safari 图标，属既有行为。