# Acceptance: MCP OAuth 协议辅助职责归位

- 基线：`0919b3819df7f7e3754ba04bac1b415dfea7ea0a`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-connect/src/mcp_servers.rs` 1918 行、SHA256=`67d7534c81d28261cb4cd6d023cb64118a8cc599e2ebc4d7f52ee293fabb7f01`，blob `a078d3a69acfeb45ba80c3dbe4dd86d3a871a96a`；`mcp_servers/http.rs` blob `f9e8252f16f34c76416d7cca847e56b6e1b27eef`；`mcp_servers/stdio.rs` blob `dc7b0d056292b0ffd61b8c46f5102737a7a0f8eb`；`mcp_servers/store.rs` blob `029662994f2cc5081c9d3632a549edd3930f139f`。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行 24 个预留 localhost 假服务器端口；合成配置与临时目录。

## T001：合同与迁移前基线

- `selfcheck`：31 项声明（父 `mcp_servers::tests` 17 + `mcp_servers::http::tests` 14，0 ignored）；期望父 1758 行、子 174 行；父级无 11 个辅助函数定义残片，子级 11 个 `pub(super) fn`、零 `pub`、零测试块。
- 冻结前演练：临时写入父子，执行同 after 合同，31 项 passed / 0 failed / 0 ignored；随后按基线原文恢复父文件并删除子文件，产品 status 为空。演练日志仅写临时目录，已删除，不计证据。
- 冻结 manifest SHA256=`580b6ebb73e48cbfc8cab7e38dcc67087ad8d5dfbe3c5d9da03247021d6a0933`：完整 `before`/`parent`/`child` 全文、31 项全名、19 个固定 caller/依赖文件、1269 个历史规格与总账文件摘要。
- 静态 runner SHA256=`fe80358ff459ed5c430dce67b2779eaaa3584ae0d226930f3592879c101f49c7`；冻结后未再修改。
- Preflight：`python3 -I specs/090-mcp-oauth/scripts/checks.py before specs/090-mcp-oauth/evidence/preflight-01.log`，exit 0；31 passed / 0 failed / 0 ignored；`VERIFIED: before`。日志 SHA256=`582fe19340e4339607bb22ea721650d17a2c38ffca6633a92bbafe4369066f5b`。
- Before：`python3 -I specs/090-mcp-oauth/scripts/checks.py before specs/090-mcp-oauth/evidence/before.log`，exit 0；31 passed / 0 failed / 0 ignored；`VERIFIED: before`。日志 SHA256=`70c802deab80ffd1408fc0c39510ec80b9a66c8f4f7c789da4ff8ab5f7e0c2c0`。
- 31 项名单与基线逐字相同：父 `mcp_servers::tests::*` 17 项、`mcp_servers::http::tests::*` 14 项；本片不移动测试，`pkce_verifier_is_rfc7636_compliant` 经父级私有 `use` 继续解析。
- `git diff --check` 对两个产品路径 exit 0；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 090 worktree。

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/090-mcp-oauth/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：1918 → 1758 行；diffstat 7 insertions / 167 deletions；blob `c7c086408a059440bbeaf1b18b882db6cb6ab414`，SHA256=`dc1adf993f0bb2d64629423f315e48a87f2e14c949056c966c97bb5473a947ec`。新增私有 `mod oauth;` 与 11 名字私有 `use`；删除 11 个辅助函数块与 `base64`/`sha2` 两条 import；OAuth 类型、`McpServerStore` 流程方法、SecretStore、校验、Pi-context 与 31 项测试留原位。
- 子文件：新建 `crates/screenpipe-connect/src/mcp_servers/oauth.rs` 174 行；blob `20bf0d4976930fedf486c23d49995a4d5e9aa3af`，SHA256=`d2a5de1a78a1d928e0ec811f76106da19b6eb742c5d789bf906a94d87ab56927`。11 个函数均为 `pub(super) fn`，零顶层 `pub`；`use super::{McpHeader, McpOAuthToken, OAuthTokenResponse};` 使用父类型；零测试块。
- After：`python3 -I specs/090-mcp-oauth/scripts/checks.py after specs/090-mcp-oauth/evidence/after.log`，在 T001 提交 `39464f3c3` 之上运行，exit 0；31 passed / 0 failed / 0 ignored；`VERIFIED: after`。日志 SHA256=`352dec2ba5ccecc8da251bddfcd19dd08999f1b42f4c26e62dc34eb4f40a39a6`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，31 项全名集合等于冻结名单（`pkce_verifier_is_rfc7636_compliant` 仍经父级私有 `use` 解析），19 个固定 caller/依赖与 1269 个历史规格/总账文件摘要未变，`http.rs`/`stdio.rs`/`store.rs` 仍等于基线。
- `git diff --check` 对父/子两个产品路径 exit 0；`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，无其他产品或证据漂移。

## 未运行与剩余风险

- 未执行真实 OAuth 授权服务器、token 交换、SecretStore 读写、Windows/Linux 分支或 App native。
- 未覆盖真实 engine/App、真实凭据、负载、打包安装与完整权限/隐私链。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C115、048、087、089 或 039。