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

- 迁移方式：`python3 -I specs/087-mcp-stdio/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：2370 → 2006 行；diffstat 3 insertions / 367 deletions；blob `e3d016c75cf26ffab60ceacd5768f91fda18c039`，SHA256=`aea748ceb3dde36b12db5de8018f0930047f65e8096d38b357a4ce975edb2d87`。新增私有 `mod stdio;`、两入口 use；删除 stdio 块与两条专用 import；`truncate`、17 项测试、store/OAuth/context 均留原位。
- 子文件：新建 `crates/screenpipe-connect/src/mcp_servers/stdio.rs` 379 行；blob `dc7b0d056292b0ffd61b8c46f5102737a7a0f8eb`，SHA256=`88668ee76d9c3fc94ad7e15bd45b0d7454327d0181384b4ebd728ec3c9513721`。`probe_stdio_server` 与 `call_stdio_tool` 为仅有的两个 `pub(super)`；零 `pub`、零 `#[cfg(test)]`、零 `fn truncate(`，`truncate(` 调用 3 处经父级 import 解析。
- After：`python3 -I specs/087-mcp-stdio/scripts/checks.py after specs/087-mcp-stdio/evidence/after.log`，在 T001 提交 `552f3386a39d1c2bd79074b195c77e60b8b827cb` 之上运行，exit 0；31 exact passed / 0 failed / 0 ignored；`VERIFIED: after`。日志 SHA256=`4823679d642c658e4057457764f7370688d4aa04a41f55aabc553fc9bdb6a33b`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，31 项全名集合等于冻结名单，15 个固定 caller/依赖与 1230 个历史规格/总账文件摘要未变，`http.rs` 仍等于基线。
- `git diff --check` 对父/子两个产品路径 exit 0；`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，无其他产品或证据漂移。

## 未运行与剩余风险

- 未启动真实 stdio MCP 子进程，未执行任何用户命令、真实认证或网络请求；握手/通知/分页/错误行为只由既有 31 项合成测试与编译保证。
- 未执行 Windows `cmd /c`、注册表 PATH、`taskkill /F /T` 与 Unix 进程组清理分支；只在 macOS 编译并运行合成测试。
- 未覆盖真实 MCP 服务、真实凭据、App native、负载、RSS、跨平台打包与完整权限/隐私链。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C115、048 或 039。store/OAuth/SecretStore/per-server 锁仍是 C115 未完成职责。