# Acceptance: 127 通用连接管理职责归位

- **日期**：2026-11-28。
- **代码基线/被测 HEAD**：`f1e5b81c052977d53b0252209e8bb44f26bb3eb7`。
- **Worktree/分支**：`.claude/worktrees/feature+connections-management` / `feature/refactor-127-connections-management`。
- **当前阶段**：T001 与 T002 本地检查均通过；仅局部结构迁移验收，不代表 R10 或 SDD 039 完成。
- **T001 提交**：`2c02859aa3d3c46ae9f73ff6bea65f91071c387a`。
- **T001 被测未提交状态**：正式 preflight/before 时产品无 diff，只有本片未跟踪的 SDD/runner/evidence；父文件 2952 行、子文件不存在。演练曾临时写入两路径目标，结束后已复原。
- **T002 被测状态**：after 的 HEAD 为 T001，未提交产品仅父/子机械 diff 和新 after.log；当时没有改 acceptance/tasks。after/verify 均 exit 0；完整产品身份见下表。本记录与任务标记在测试后同步更新，随 T002 立即独立提交。

## T001：冻结与迁移前验证

| 检查 | 精确命令 | 实测结果 |
|---|---|---|
| prerequisites | `SPECIFY_FEATURE_DIRECTORY=specs/127-connections-management SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks` | exit 0；spec/plan/tasks 与完整基线一致 |
| implement gate | `SPECIFY_FEATURE_DIRECTORY=specs/127-connections-management SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` | exit 0；requirements 16/16、未满足 0；扩展 hooks 不存在 |
| selfcheck（演练前、演练后各一次） | `python3 -I specs/127-connections-management/scripts/checks.py selfcheck` | 两次 exit 0；99 declared / 99 runnable / 0 ignored；父 2640/子 324 行；零测试、错名、重复名、ignored、FAILED 五类负例全部被拒绝 |
| rehearse | `python3 -I specs/127-connections-management/scripts/checks.py rehearse` | exit 0；同 99 项全名，99 passed / 0 failed / 0 ignored；目标/可逆/保护检查通过；finally 恢复父基线并移除本次临时子文件 |
| freeze | `python3 -I specs/127-connections-management/scripts/checks.py freeze` | exit 0，成功一次；冻结完整 before/parent/child、99 项名单、1568 固定/1753 保护文件 |
| preflight-01 | `python3 -I specs/127-connections-management/scripts/checks.py before specs/127-connections-management/evidence/preflight-01.log` | exit 0；同 99 项全名，99 passed / 0 failed / 0 ignored；前后 verify 通过 |
| before | `python3 -I specs/127-connections-management/scripts/checks.py before specs/127-connections-management/evidence/before.log` | exit 0；同 99 项全名，99 passed / 0 failed / 0 ignored；前后 verify 通过 |

`evidence/analysis.md` 保存此前只读报告：FR-001–006/SC-001–004 共 10 项全部映射 T001/T002，覆盖率 100%，无阻断或 constitution 偏离。checklist 和分析不替代以上实际运行证据。

演练命令以 `set -e; set -C` 独占重定向到 `/tmp/screenpipe-127-rehearse-01.log`；实测 SHA-256 为 `e084dbd1ba9faf6c4f23538c308f43154221ba7eca147a0262bff7f41907e118`。该临时运行记录未作为仓库日志提交；本记录保存结果/哈希，三份正式日志按计划分别留档。演练编译 1m18s，preflight 编译 54.69s，before 编译 0.86s；不由这些单次数据推导性能结论。

### 冻结合同与身份

基线 371–689 连续 319 行，从 MCP-OAuth provider 表的 doc comment 到 router 前尾空行；六个函数改 `pub(super)`，其余三个块内辅助保持私有。新增七行父接线，零路径或原 import 调整；父 2952−319+7=2640，子 header 四行 + `use super::*;` 两行 + 原块去一个尾空行 318 行=324。ConnectRequest/TestRequest、所有共享状态/请求类型、旧子模块、router 起至 EOF 与四测试模块保持原文。

逆变换从实际子目标取回正文，补回尾空行，撤销六可见性和七行父接线，拼回基线逐字节相等。冻结集合包含旧 browser_registry.rs 及 126 runner/manifest/log，不改旧证据。T001 结束仍为基线 blob `c0d7b73fa82de711654a6d6b7ea3e8af625313af`，SHA-256 `e3634c7fbb3a8f65ab925a636bb61ea7b1db9fcd8c6e3c4923e9499b4fa49f72`。

| 文件（相对本 spec） | SHA-256 |
|---|---|
| `scripts/checks.py` | `cb61404e74acb5681fe5206dfbd0dce96976f6ec8528d2a3fbfe54867b49b707` |
| `evidence/manifest.json` | `1c865f18f1e660fccbd670769db100797b000bb9cb9f6aaa3ba9ba331bc21142` |
| `evidence/preflight-01.log` | `80e081659a24b049f900e4470d85604f167f5fdded0a1d411daf921248d3376d` |
| `evidence/before.log` | `69e7863d5ea637c455457127de00eb2411288bb2abbcba88bb078d115bf72e2d` |

## 隔离环境与观察

- macOS 27.0.1 / arm64；Python 3.14.7；rustc 1.98.0 `(88d9e12ae 2026-08-18)`；cargo 1.98.0 `(797e8a9bc 2026-08-05)`；sccache 0.19.0。
- Cargo 精确命令：`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`；由 runner 用 stable toolchain 绝对路径与 `/usr/bin/sandbox-exec -p <profile>` 包装。
- `sandbox_profile` 和 `check_output` 的 AST 与 126 一致，99 项名单逐字一致；ROOT 绑定本片。日志保留完整 PROFILE、ENV、COMMAND、HEAD、退出码和逐项结果。
- 使用既有 `.claude/worktrees/feature+atomic-text-writer/target`、既有 ORT cache、sccache 4266；临时 `/tmp/screenpipe-127-connections-management-sandbox` HOME/TMPDIR/data 和显式白名单环境。Seatbelt 禁外网，仅允许 localhost 合成 mock/sccache；真实 HOME/Keychains 受保护。缓存/sccache 不可用即停，无下载或编译回退。
- 没有启动 App/engine、真实浏览器或上游服务，没有查询真实活动、录制或凭据。每轮只清理本 runner 创建的临时合成目录。
- 演练 warning 类别均存在于 126 before：既有 unused/dead-code/future-incompat warning 与 rust-objcopy 缺少 libLLVM 的非阻断 warning；exit 0、99 项通过，无新增可见性/导入 warning，未夹带修复。
- 新 runner 冻结前已规范 Cargo 输出和 sccache 状态每行的行尾，输出校验仍基于原始 stdout；正式日志行尾审计通过，不重复旧 126 的格式事故。freeze 与日志均用独占创建，未覆盖旧产物；冻结后 runner/manifest 不改。
- 主 checkout 9 条 docs/features WIP 的完整 porcelain、逐文件 SHA-256、binary diff 摘要在实施前临时快照，运行期间复核相同，暂存区为空；本片不修改或暂存它们。

## T002：机械迁移与局部验收

| 检查 | 精确命令 | 实测结果 |
|---|---|---|
| write | `python3 -I specs/127-connections-management/scripts/checks.py write` | exit 0；仅从冻结 manifest 写出完整父/子，无手写产品正文 |
| after | `python3 -I specs/127-connections-management/scripts/checks.py after specs/127-connections-management/evidence/after.log` | exit 0；同 99 项全名，99 passed / 0 failed / 0 ignored；前后 verify 通过 |
| verify | `python3 -I specs/127-connections-management/scripts/checks.py verify` | exit 0；完整目标、可逆、1568 固定/1753 保护文件及集合、仅两产品路径与空白检查通过 |
| whitespace | `git diff --check`，提交前 `git diff --cached --check` | exit 0；新日志无需事后修改，冻结 runner/manifest 与 T001 字节相同 |
| independent audit | 会话内 `python3 -I` 字节比较实际父/子与 `git show f1e5b81c052977d53b0252209e8bb44f26bb3eb7:crates/screenpipe-engine/src/connections_api.rs` | exit 0；撤销实际六可见性、七接线并补尾空行，319 行原块及完整父文件逐字节还原；router 起至 EOF 和四模块各自完整后缀逐字节不变 |

父 diff +7/−319，净减少 312 行。子文件 324 行，除标准 header、`use super::*;`、六处必要 `pub(super)` 与单尾换行外原文保持；没有路径或原 import 调整。五 handler 与 connector helper 父级导入均通过编译，三个块内辅助仍私有。所有共享类型、旧子模块、依赖与原公共路径未改。

| 产品路径 | 行数 | blob | SHA-256 |
|---|---|---|---|
| `crates/screenpipe-engine/src/connections_api.rs` | 2952 → 2640 | `6f2e9ad50ba38fb227b0fb96f38dfcc0a9ccc429` | `5a3ec994ebbca35b8a6eb6aba37ce59fac5e308b392edaba0aaf76381bebcb96` |
| `crates/screenpipe-engine/src/connections_api/management.rs` | 新建 324 | `80a0a91ecf85aed013baae1ab5e3784c25b96663` | `25e362c1c2b85f9a680d21e3ab9f76ec4f278f2d26f4b4d8b951113d4f5bd9f8` |

`evidence/after.log` SHA-256：`389627106adb324476f08f8bf0a0183f9680b66f6b0527fbe8775395da0c033a`。after 编译 55.41s，测试 0.07s；无新增 warning 类别，不作性能主张。实施后复核 `.specify/extensions.yml` 仍不存在，无 after_implement hook。

### 需求结果

FR-001/002/003/005、SC-001/003：全文、六可见性/七接线逆向、router/tests、固定/保护文件与范围审计 passed。FR-004、SC-002：演练/preflight/before/after 同 99 项全名且全部 passed。FR-006：离线隔离、临时合成数据和真实 HOME/Keychains 保护按日志执行。SC-004：本记录保存实际命令、版本、HEAD/diff、产品/证据身份与未运行项；T001 已独立提交，T002 随证据立即独立提交。

局部验收通过后，仅按既有授权本地 no-ff 合入 Master-2；另行核对集成 tree/产品/路径与主 checkout WIP，移除干净源 worktree、保留分支，独立登记总账。集成事实不回填为本节测试结果，不提高 R10/039 顶层状态。

## 未运行与覆盖限制

URL helper 两项测试直接覆盖已知 provider/尾斜杠与未知 URL；enrichment 单测仅模拟算法片段，不直接执行真实 MCP server store 状态反查。列表/详情的既有合成 router 回归不等于五 handler 全面 HTTP 合同、真实 MCP-OAuth、凭据 CRUD 或完整上游 Test。

未运行真实服务/Keychain/活动/录制/凭据、App/native、多平台或性能；043 必需 native 验收仍 blocked，不重试。本片局部不提升 R10 或 SDD 039 顶层状态，不 push、开 PR、发布或安装。
