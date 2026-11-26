# 048 验证入口

在 `feature/mcp-http-transport` worktree，要求stable Rust1.98、已有Cargo cache和相邻atomic-text-writer/target、macOS Seatbelt；不安装依赖、不启动服务。

```sh
python3 -I specs/048-mcp-http-transport/scripts/checks.py freeze
python3 -I specs/048-mcp-http-transport/scripts/checks.py before specs/048-mcp-http-transport/evidence/before.log
python3 -I specs/048-mcp-http-transport/scripts/checks.py after specs/048-mcp-http-transport/evidence/after.log
python3 -I specs/048-mcp-http-transport/scripts/checks.py verify
```

freeze仅在T001原生产实现和6项新测试就绪后运行一次；已存在manifest时失败，不覆盖。before/after日志独占创建；任何失败保留日志，用新文件名重试。预期31项exact通过；verify确认期望父子全文、原25项归属、caller/依赖/历史证据摘要和runner摘要，返回0。

全部运行使用临时HOME/TMPDIR/数据根、内存合成凭据；编译禁网，测试仅放行本轮预留loopback端口，真实HOME/Keychains不可读。不得以宽泛网络、真实认证/命令或App原生替代。`evidence/before.log` 是最终fail-closed基线；`attempt1-*`和`attempt2-*`仅为保留的失败/弃用尝试，不算验收通过，详见`acceptance.md`。详见[合同](contracts/http.md)与[计划](plan.md)。
