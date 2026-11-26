# 045 合成验证入口

只在 `feature+acp-event-projection` worktree 执行。不要在 044、主 checkout 或 src-tauri 运行。

```sh
python3 -I specs/045-acp-event-projection/evidence/run-checks.py baseline
# T001 已记录实际通过并单独提交后，才迁移函数。
python3 -I specs/045-acp-event-projection/evidence/run-checks.py after
python3 -I specs/045-acp-event-projection/evidence/run-checks.py verify
git diff --check
```

runner 固定 worktree cwd，复用本机 stable 和已有 `feature+atomic-text-writer/target`；记录完整版本。它在临时 HOME、白名单环境、`--offline --locked` 与 Seatbelt 禁网下执行六个新增 characterization 及 17 个已审查既有内存测试，不启动真实 ACP 连接、终端、采集、模型或 OS 权限。

底层 Cargo 命令为 `cargo test --offline --locked -p screenpipe-core --features acp --lib -- --test-threads=1` 加 runner 中精确选定的完整测试名与 `--exact`。每个预期测试必须实际执行；不能将 filtered out、0 tests 或 --no-run 计为通过。baseline 还要求产品实现与固定基线一致；after 要求已迁移；verify 比较 16 个函数和剩余产品原文、既有测试及 feature 指针。

首次执行前先审查 `evidence/run-checks.py` 的测试清单与对应源码。隔离或依赖不满足则记录 blocked，保留原始输出，不下载、不关闭沙箱、不把其他 worktree 结果作为通过。实际 SHA、diff、命令、退出码与限制写入 acceptance.md。这里不承诺 pin 工具链、App 实机、整个 C119 或全仓验收通过。
