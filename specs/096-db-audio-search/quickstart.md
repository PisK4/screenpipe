# 096 验证入口

在 `feature/refactor-096-db-audio-search` worktree，要求 stable Rust 1.98、已有 Cargo cache 和相邻 `atomic-text-writer/target`、本机 ORT 缓存、macOS Seatbelt 与 sccache；不安装依赖、不启动服务。

```sh
python3 -I specs/096-db-audio-search/scripts/checks.py selfcheck
python3 -I specs/096-db-audio-search/scripts/checks.py rehearse
python3 -I specs/096-db-audio-search/scripts/checks.py freeze
python3 -I specs/096-db-audio-search/scripts/checks.py before specs/096-db-audio-search/evidence/preflight-01.log
python3 -I specs/096-db-audio-search/scripts/checks.py before specs/096-db-audio-search/evidence/before.log
python3 -I specs/096-db-audio-search/scripts/checks.py write
python3 -I specs/096-db-audio-search/scripts/checks.py after specs/096-db-audio-search/evidence/after.log
python3 -I specs/096-db-audio-search/scripts/checks.py verify
```

`selfcheck` 只做静态断言；`rehearse` 会写入父子并跑同 after 合同，结束时按基线恢复父文件并删除子文件，不留证据。`freeze` 仅在演练通过后运行一次；已存在 manifest 时失败，不覆盖。`before`/`after` 日志独占创建；任何失败保留日志，用新文件名重试。`write` 只从 manifest 机械写入。预期 47 项声明（44 passed / 0 failed / 3 ignored，全部为既有集成测试）；`verify` 确认期望父子全文、测试名单、caller/依赖/历史证据摘要和 runner 摘要，返回 0。

全部运行使用临时 HOME/TMPDIR/数据根；编译与测试禁网，仅放行本轮 localhost sccache 端口，真实 HOME/Keychains 不可读写。不得以宽泛网络、真实音频/数据库或 App 原生替代。详见[计划](plan.md)与[验收](acceptance.md)。
