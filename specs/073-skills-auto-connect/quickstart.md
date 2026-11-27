# 073 局部验收运行指南

仅在 `feature/refactor-073-skills-auto-connect` worktree 的 `apps/screenpipe-app-tauri` 下运行。需要机器级原生构建队列 idle 与 stable 1.98 toolchain 在 `PATH`。不启动 App，不读真实 agent 配置。

## T001：原实现

```text
python3 -I -B specs/073-skills-auto-connect/scripts/checks.py self-check
PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true python3 -I -B specs/073-skills-auto-connect/scripts/checks.py before specs/073-skills-auto-connect/evidence/before.log
python3 -I -B specs/073-skills-auto-connect/scripts/checks.py freeze
```

`before` 必须恰 14 项通过、0 failed/0 ignored，且名称与静态提取的 14 项全名一致。冻只创建一次；失败日志原样保留。

## T002：机械迁移后

按 `evidence/manifest.json` 的 `expected_parent` / `expected_child` 原样写出两个目标，然后：

```text
python3 -I -B specs/073-skills-auto-connect/scripts/checks.py verify
PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true python3 -I -B specs/073-skills-auto-connect/scripts/checks.py after specs/073-skills-auto-connect/evidence/after.log
python3 -I -B specs/073-skills-auto-connect/scripts/checks.py audit-log specs/073-skills-auto-connect/evidence/before.log
python3 -I -B specs/073-skills-auto-connect/scripts/checks.py audit-log specs/073-skills-auto-connect/evidence/after.log
PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4 bun run bindings:check
git diff --check
```

after 日志必须包含 9 项 `skills::tests` 与 5 项 `skills::auto_connect::tests`，0 failed/0 ignored。记录 acceptance、勾 T002 并立即提交，再做 no-ff 集成；集成后移除 worktree、保留分支。不得把 before 14 与 after 9+5 相加当 28 项覆盖。

未验：真实 App/native、真实 agent 配置写入、Windows/Linux、网络失败、性能/RSS、打包安装与完整隐私链；局部通过不关闭 C073 或 039。
