# Acceptance: MCP stdio 传输职责归位

- 基线：`3b3a5eb43b5f97994201a25591a6fe59a5739ee2`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-connect/src/mcp_servers.rs` SHA256=`448e0213ae5cd328e631b1b014610b3badfaede7460627c82c49ff2d23a56cf4`，blob `78a7a31be7d844fdc43ff442595bf3b64e5319ea`；`http.rs` SHA256=`48840d3d371e6844447beeb151372ad6486acd9a51becf2ddc2117b64c5df0bb`。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target；真实 HOME 与 Keychains 读保护，内存合成凭据，loopback fixture 仅用 `SCREENPIPE_MCP_TEST_PORTS` 预留端口。

## T001：合同与迁移前基线

- `selfcheck`：父 17 项 + `http` 14 项 = 31 项精确全名；期望父 2006 行、子 379 行；父级无 stdio 实现残片，子级仅两个 `pub(super)`、零 `pub`、零测试块。
- 冻结前演练：临时写入父子，执行同 after 合同，31 项 exact passed / 0 failed / 0 ignored；随后按基线原文恢复父文件并删除子文件，产品 status 为空。演练日志仅写 `/tmp/087-rehearsal.log`，已删除，不计证据。
- 冻结 manifest SHA256=`a60ed7d0354864f337fe2fa742334261f9db307f327f4e188e8e816b65c2f6be`：完整 `before`/`parent`/`child` 全文、31 项全名（父 17/http 14）、15 个固定 caller/依赖文件、1230 个历史规格与总账文件摘要。
- 静态 runner SHA256=`7da1cbaaecd8c46c6895d04697bee184bb4f5734a87fa5e62d15b16e5fe47327`；冻结后未再修改。
- Preflight：`python3 -I specs/087-mcp-stdio/scripts/checks.py before specs/087-mcp-stdio/evidence/preflight-01.log`，exit 0；31 exact passed / 0 failed / 0 ignored。日志 SHA256=`a6dedcb303a960f702455e5d9881f3df2f11b63031228d98e7681c1e2d49ab84`。
- Before：`python3 -I specs/087-mcp-stdio/scripts/checks.py before specs/087-mcp-stdio/evidence/before.log`，exit 0；31 exact passed / 0 failed / 0 ignored；`VERIFIED: before`。日志 SHA256=`b739adca6d7247d592029fef6e01151aaae3c325c6b216456c92659a7361f049`。
- 31 项名单与基线逐字相同：父 `mcp_servers::tests::*` 17 项、`mcp_servers::http::tests::*` 14 项；本片不移动测试。
- `git diff --check` 对两个产品路径 exit 0；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 087 worktree。

## T002：机械迁移与迁移后回归

待 T002 完成后补记。