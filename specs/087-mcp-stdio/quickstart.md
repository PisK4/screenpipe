# 087 验证入口

在 `feature/refactor-087-mcp-stdio` worktree，要求 stable Rust 1.98、已有 Cargo cache 和相邻 `atomic-text-writer/target`、macOS Seatbelt；不安装依赖、不启动服务。

```sh
python3 -I specs/087-mcp-stdio/scripts/checks.py selfcheck
python3 -I specs/087-mcp-stdio/scripts/checks.py rehearse
python3 -I specs/087-mcp-stdio/scripts/checks.py freeze
python3 -I specs/087-mcp-stdio/scripts/checks.py before specs/087-mcp-stdio/evidence/preflight-01.log
python3 -I specs/087-mcp-stdio/scripts/checks.py before specs/087-mcp-stdio/evidence/before.log
python3 -I specs/087-mcp-stdio/scripts/checks.py write
python3 -I specs/087-mcp-stdio/scripts/checks.py after specs/087-mcp-stdio/evidence/after.log
python3 -I specs/087-mcp-stdio/scripts/checks.py verify
```

`selfcheck` 只做静态断言；`rehearse` 会写入父子并跑同 after 合同，结束时按基线恢复父文件并删除子文件，不留证据。`freeze` 仅在演练通过后运行一次；已存在 manifest 时失败，不覆盖。`before`/`after` 日志独占创建；任何失败保留日志，用新文件名重试。`write` 只从 manifest 机械写入。预期 31 项 exact 通过；`verify` 确认期望父子全文、31 项相同全名、caller/依赖/历史证据摘要和 runner 摘要，返回 0。

全部运行使用临时 HOME/TMPDIR/数据根、内存合成凭据；编译禁网，测试仅放行本轮预留 loopback 端口，真实 HOME/Keychains 不可读。不得以宽泛网络、真实认证/命令或 App 原生替代。详见[计划](plan.md)与[验收](acceptance.md)。