<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 130 本地验收记录

日期：2026-11-28。基线 `2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5`，分支 `feature/refactor-130-connections-context`。仅C114第二个局部，不关闭完整C114或039。

## 当前状态

T001的selfcheck、演练、单次freeze与正式before均实际通过；21+99逐项ok，1571固定/1797历史保护文件及原父基线不变，临时child不存在。本Task证据更新后立即独立提交，不先生成T002产品。正式after尚未运行，不由规格质量或analyze推导passed。

## 固定合同与隔离

- 父基线1590行、56713字节，blob `83f5207aaa61211f20369fa5de930d3aef2028be`，SHA-256 `ce82b395c1e9c91b89aca987e16858b4022848d8105cf216122824296235bc2c`。
- 有序原文两块151+27=178行，父加3行接线、零可见性变化，目标父1415/子183。子use super::*继续使用父私有load_all_instances，不要求store先行；原Multi-instance区段、imports/68公开provider/66注册、client/trait/类型、存储/manager/其他helper、全部原tests与caller不动。
- connect21=父18+Bee两离线CA+Trello渲染1，与原engine99，共120。实际two lib binary scoped --list、精确白名单--list、白名单ignored交集空，再--exact单线程逐项执行；不跑其他provider/live或Keychain测试。
- 沿用129 sandbox_profile AST与engine99名单；stable1.98/offline/locked、既有feature+atomic-text-writer/target及ORT、sccache4266；短临时HOME/TMPDIR/data、显式env，Seatbelt禁外网仅localhost合成mock/sccache，真实HOME/Keychains保护。不可用即停，不下载、不换入口、不App/native。
- 本片新日志捕获时逐行去尾空白，包含sccache；不编辑旧日志或事后清理新日志。所有提交gate失败必须短路，不重复129串接错误。

## 实施前检查

- 规格6FR4SC、两个US1串行Task；需求质量清单16/16只读，未当成运行证据。analyze只读报告见analysis.md，未发现阻塞问题；两个辅助命令被worktree检查拦截、未执行，已如实登记，不冒称脚本通过。
- `.specify/extensions.yml`不存在，无前后hooks；feature pointer不持久化。已有.gitignore覆盖target、Python缓存、环境文件及node_modules；本轮不增依赖或发布，未改忽略规则。runner受既有`*.py`忽略，提交时只用精确路径强制加入，不放宽规则。
- 主九条WIP已在创建worktree前保护，未修改/暂存。本片没有生成绑定、schema或配置迁移，不需要原生入口。

## 冻结前自检与演练

| 检查 | 精确命令 | 结果与版本边界 |
|---|---|---|
| selfcheck | `python3 -I specs/130-connections-context/scripts/checks.py selfcheck` | exit0；120全名/151+27两块/3接线/零可见性/1415/183完整可逆；五伪通过与两列表错误拒绝；129 profile AST及99名单相同，connect仅增Trello；sccache捕获去尾空白自检通过。不是运行测试 |
| rehearsal | `python3 -I specs/130-connections-context/scripts/checks.py rehearse`，独占`evidence/rehearsal.log` | exit0；实际名单/ignored核对与21+99逐项通过，前后verify均通过；finally实际恢复父完整基线，临时child不存在，未freeze。独立解析日志再次核全名顺序/结果；1402行/1060522字节，无行尾空白 |
| freeze | `python3 -I specs/130-connections-context/scripts/checks.py freeze` | exit0，单次独占manifest；1571固定/1797保护文件，重新计算而非照抄129；冻结前selfcheck再次exit0，产品仍基线 |

## 冻结证据身份

| 证据（相对本spec） | SHA-256 |
|---|---|
| scripts/checks.py | `d4dd416bb228f345b281693695e14d264be5e6a78c9d50c0d3ece50be07525eb` |
| evidence/manifest.json | `c83252a8c92b801117c86b4ff253389f312c2fc7bc8cc3aee637310f5afd2295` |
| evidence/rehearsal.log | `a564ca307b3d32b2b51cdefdf1a1cf5e5d5ff58905c11190bcda8461af01a42a` |
| evidence/before.log | `5b9ac67717bb0f35e0372e7cd2ef03ac203a572decfbe7cad59ae12052022a64` |

## 正式before / T001

精确命令：`python3 -I specs/130-connections-context/scripts/checks.py before specs/130-connections-context/evidence/before.log`，exit0。被测HEAD为本片基线 `2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5`，产品零diff，只有本spec材料未提交；before前后verify均通过。

- 隔离构建：`cargo test --offline --locked -p screenpipe-connect -p screenpipe-engine --lib --no-run --message-format=json`，实际compiler-artifact定位两个lib test binary。
- 每binary实际scoped --list核父18/engine99；精确白名单--list核21/99；白名单--ignored --list交集零；再--exact --test-threads=1逐名运行，21/99全ok、0failed/0ignored，分别200/1607 filtered out。完整命令及名字在before.log。
- 独立解析日志再次核120全名/顺序/逐项结果，不只检查退出码；Trello渲染测试真实执行，不是只通过编译。runner/manifest与演练日志保持上表身份。
- 父仍1590行/56713字节且完整等于基线，child不存在；1571固定/1797保护集合及哈希不变，包含129全部历史材料与client.rs。主九WIP逐文件SHA-256未变，没有暂存或夹带。
- 实际环境由日志记录：stable rustc1.98.0、Cargo1.98.0、sccache0.19.0，macOS arm64；原profile与显式env/短临时路径保持。未执行真实服务或native。
- 自检、演练、before与本片所有新文本在提交前做全量空白检查；精确stage后`git diff --cached --check`为硬门槛，失败不commit。本Task更新证据和标记后立即独立提交，不攒T002；具体提交身份在后续Task或独立集成记录引用。

## 未运行与剩余风险

T002的`write`与`verify`、正式after均实际通过。after同120项逐项ok、0 failed/0 ignored，runner/manifest/旧日志身份保持；独立实际bytes逆转将父还原为56713字节、SHA `ce82b395c1e9c91b89aca987e16858b4022848d8105cf216122824296235bc2c`，并与Git基线逐字节相等。固定/保护哈希、范围、主九WIP、产品及新日志空白检查均通过。正式 after 的证据身份：`evidence/after.log` SHA-256 `ad5caf9213c6a499ddcbb41909b25050e6897e8a62f7cdeddc82bbfe86489747`，共1385行/1057326字节；独立读取实际bytes并重建 Git 基线通过。T002 提交前第一次辅助门槛因错误地要求 `git diff --cached --name-only` 路径顺序与预期一致而停止，未执行 commit、未修改文件；随后改为集合相等检查，重新执行 staged 范围、`git diff --cached --check`、fixed/protected 哈希核对后通过，才提交 `dd2bd5aa5`。这不是产品测试失败，也不改写冻结证据。之后才做本地集成，不回填历史证据。现有父8项和Trello1项直接渲染测试不覆盖全部空配置/读取失败、编码、ICS渲染、排序或文案分支；engine99覆盖不均，不是完整路由/provider验收。机械原文/逆转检查只证明结构保持，不能冒充所有行为运行覆盖。

真实TLS/provider/凭据/Keychain/活动/录制、App/native、多平台和性能均not-run；043必需native保持blocked不重试。不push/PR/发布安装、不分派，不改主九条WIP，不关闭C114或039。
