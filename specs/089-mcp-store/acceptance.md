# Acceptance: MCP server 文件存储职责归位

- 基线：`329fdb54978e41feb52a324a84da59b25a58039b`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-connect/src/mcp_servers.rs` 2006 行、SHA256=`aea748ceb3dde36b12db5de8018f0930047f65e8096d38b357a4ce975edb2d87`，blob `e3d016c75cf26ffab60ceacd5768f91fda18c039`；`mcp_servers/http.rs` blob `f9e8252f16f34c76416d7cca847e56b6e1b27eef`；`mcp_servers/stdio.rs` blob `dc7b0d056292b0ffd61b8c46f5102737a7a0f8eb`。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行 24 个预留 localhost 假服务器端口；合成配置与临时目录。

## T001：合同与迁移前基线

- `selfcheck`：31 项声明（父 `mcp_servers::tests` 17 + `mcp_servers::http::tests` 14，0 ignored）；期望父 1918 行、子 104 行；父级无文件层定义残片，子级四个 `pub(super)`、两个 `pub`、零测试块。
- 冻结前首轮演练失败：父级把两个公共查询放进私有 `use store::{...}`，`lib.rs:53/65` 经 `mcp_servers::` 访问时触发 E0603。改为 `pub use store::{configured_mcp_connection_ids, is_mcp_connection_configured};` 加三名字私有 `use` 后重跑，31 项 passed / 0 failed / 0 ignored；随后按基线原文恢复父文件并删除子文件，产品 status 为空。失败轮未留证据日志。
- 冻结 manifest SHA256=`2c8a613053656b4060366fa4c635a6601622b20641735c0e669e5e113b398a53`：完整 `before`/`parent`/`child` 全文、31 项全名、17 个固定 caller/依赖文件、1256 个历史规格与总账文件摘要。
- 静态 runner SHA256=`c2a36cdb82a9da54f084b713c69396210c3c265b16c003e62e3e1945de3797e9`；冻结后未再修改。
- Preflight：`python3 -I specs/089-mcp-store/scripts/checks.py before specs/089-mcp-store/evidence/preflight-01.log`，exit 0；`running 31 tests`，31 passed / 0 failed / 0 ignored；`VERIFIED: before`。日志 SHA256=`46b17b68191cd3f29961f327412fca4a334939d2306c23f0299119d55ffa434c`。
- Before：`python3 -I specs/089-mcp-store/scripts/checks.py before specs/089-mcp-store/evidence/before.log`，exit 0；31 passed / 0 failed / 0 ignored；`VERIFIED: before`。日志 SHA256=`2ce15b6f6e40d8941f90b7ab4a5175bb49ba0331f5222c58ed58d879eb26cb13`。
- 31 项名单与基线逐字相同：父 `mcp_servers::tests::*` 17 项、`mcp_servers::http::tests::*` 14 项；本片不移动测试。
- `git diff --check` 对两个产品路径 exit 0；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 089 worktree。

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/089-mcp-store/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：2006 → 1918 行；diffstat 5 insertions / 93 deletions；blob `a078d3a69acfeb45ba80c3dbe4dd86d3a871a96a`，SHA256=`67d7534c81d28261cb4cd6d023cb64118a8cc599e2ebc4d7f52ee293fabb7f01`。新增私有 `mod store;`、两个入口 `pub use` 与三名字私有 `use`；删除文件层块、`tokio::fs as tfs`，收缩 `HashSet`；`McpServerStore`、OAuth/SecretStore、配置校验、Pi-context 与 31 项测试留原位。
- 子文件：新建 `crates/screenpipe-connect/src/mcp_servers/store.rs` 104 行；blob `029662994f2cc5081c9d3632a549edd3930f139f`，SHA256=`6ced96a839a17ed4594bfba98438c9cbf4e2105d45114be015260beae18357fb`。`pub(super)` 四处（`McpServersFile`、`servers` 字段、`load_file`、`save_file`）；`is_mcp_connection_configured`/`configured_mcp_connection_ids` 保持 `pub` 供父 re-export；`store_path` 私有；零测试块。
- After：`python3 -I specs/089-mcp-store/scripts/checks.py after specs/089-mcp-store/evidence/after.log`，在 T001 提交 `78d9e6f49` 之上运行，exit 0；31 passed / 0 failed / 0 ignored；`VERIFIED: after`。日志 SHA256=`dcb2afe8b33ca051da7d0aff19c3cf4e36a1b60c4e6973801682c13ddd2153ad`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，31 项全名集合等于冻结名单，17 个固定 caller/依赖与 1256 个历史规格/总账文件摘要未变，`http.rs`/`stdio.rs` 仍等于基线。
- `git diff --check` 对父/子两个产品路径 exit 0；`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，无其他产品或证据漂移。

## 未运行与剩余风险

- 未执行真实 `mcp_servers.json` 损坏/只读/磁盘满场景、真实 HTTP/stdio MCP 服务器、Windows/Linux 分支或 App native。
- 未覆盖真实 engine/App、真实凭据、负载、打包安装与完整权限/隐私链。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C115、048、087 或 039。