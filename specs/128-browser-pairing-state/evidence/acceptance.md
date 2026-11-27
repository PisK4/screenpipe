# Acceptance: 128 Browser pairing 内存状态职责归位

- **日期**：2026-11-28。
- **代码基线 / T001 被测 HEAD**：`49a5b621da3c209a898d53cb866d0c5e83feb863`。
- **Worktree / 分支**：`.claude/worktrees/feature+browser-pairing-state` / `feature/refactor-128-browser-pairing-state`。
- **当前阶段**：T001/T002本地检查均通过；仅R10第十五个局部，不代表R10/039完成。
- **T001提交**：`678ece5db9167da007d31e984f43c23f87a907e2`。
- **T002被测状态**：after时HEAD为T001，未提交状态只有父/子机械产品与新after.log；acceptance/tasks在测试后才更新并随T002立即提交。
- **T001 被测未提交状态**：preflight/before 时产品无 diff，只有本片新建 SDD/runner/evidence；父2640行、子不存在。演练临时写入两产品目标，finally已复原。

## T001：冻结与迁移前验证

| 检查 | 精确命令 | 实测结果 |
|---|---|---|
| analyze prerequisites | `SPECIFY_FEATURE_DIRECTORY=specs/128-browser-pairing-state SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks` | exit0；本片绝对FEATURE_DIR，FR/SC10项覆盖两Task，无阻断 |
| implement prerequisites | `SPECIFY_FEATURE_DIRECTORY=specs/128-browser-pairing-state SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` | exit0；requirements16/16，未满足0；hooks不存在 |
| selfcheck（演练前后各一次） | `python3 -I specs/128-browser-pairing-state/scripts/checks.py selfcheck` | 两次exit0；99 declared / 99 runnable / 0 ignored；188行/16可见性/6接线/父2458/子193；零测试、错名、重复名、ignored、FAILED五类负例全部拒绝 |
| rehearse | `python3 -I specs/128-browser-pairing-state/scripts/checks.py rehearse` | exit0；同99全名，99passed/0failed/0ignored；verify与可逆通过；finally恢复父基线并移除临时子文件 |
| freeze | `python3 -I specs/128-browser-pairing-state/scripts/checks.py freeze` | exit0，单次；冻结完整before/parent/child、99全名、1569固定/1767保护文件 |
| preflight-01 | `python3 -I specs/128-browser-pairing-state/scripts/checks.py before specs/128-browser-pairing-state/evidence/preflight-01.log` | exit0；同99全名，99passed/0failed/0ignored；前后verify通过 |
| before | `python3 -I specs/128-browser-pairing-state/scripts/checks.py before specs/128-browser-pairing-state/evidence/before.log` | exit0；同99全名，99passed/0failed/0ignored；前后verify通过 |

`evidence/analysis.md` 保存此前只读分析。质量清单与分析不冒充以上运行结果。演练通过会话Python以x模式独占写`/tmp/screenpipe-128-rehearse-01.log`，SHA-256 `74455e16d4fcc9fd34f03e5a8a159d978523643c14cf4aee6ddedd42e8742a48`；临时日志未提交，正式三日志按计划留档。演练编译1m14s、测试0.07s；preflight编译52.99s、测试0.07s；before编译0.87s、测试0.05s，不作性能结论。

冻结前runner派生会话脚本曾两次在生成断言处停止，均发生在写runner之前，无产品改动、无Cargo失败、无manifest或正式日志产生；修正生成断言后首次selfcheck、rehearse、preflight与before均通过。冻结后runner/manifest不变、正式日志未覆盖。

### 冻结合同与身份

基线119–306连续188行（末尾两个换行）；七类型、TTL与两个impl归入私有browser_pairing_state Module。必要16处pub(super)=五类型+七字段+四方法；State仍pub，父pub use保持原公开路径，没有新增公共方法。State.pending、Request及全部字段、TTL、cleanup_expired、pending_response、Response非id字段保持私有。

父增加六行接线，2640−188+6=2458；子header4行+use/空行2行+原块去一个尾空行187行=193。原imports、路径、已有browser_pairing.rs及全部旧子模块、其他共享类型、router起至EOF与四tests完整后缀保持。TTL/去重/锁/序列化/批准后token等正文原文可逆，不手写产品正文。

T001父仍为blob `6f2e9ad50ba38fb227b0fb96f38dfcc0a9ccc429`、SHA-256 `5a3ec994ebbca35b8a6eb6aba37ce59fac5e308b392edaba0aaf76381bebcb96`，新子不存在。

| 文件（相对本spec） | SHA-256 |
|---|---|
| `scripts/checks.py` | `694dc1ce9b118b15c508d23763b3b222d72c83bcd70f2c13f4e52c0e29c83364` |
| `evidence/manifest.json` | `c5e13976c506de3919007046f0e18fb8f0b4795edfa0f156c3ee6c1c7918152a` |
| `evidence/preflight-01.log` | `4dae0ddd3f9227dee98e61cded50d54b382a6b0e0f9557f70a8e8cdf4ec3567e` |
| `evidence/before.log` | `081b9536e7f1c63b22792b2d7d09a867483e16a5b5618ea5bc76531ea49db46d` |

1569固定相对127仅新增management.rs；1767保护相对127新增本片之前14份历史材料，旧保护集合无减少，包含127 runner/manifest/三日志/集成记录。旧证据保持历史原文，不要求旧runner在新基线重跑或回填哈希。

## 隔离环境与观察

- macOS27.0.1/arm64；Python3.14.7；rustc1.98.0 `(88d9e12ae 2026-08-18)`；cargo1.98.0 `(797e8a9bc 2026-08-05)`；sccache0.19.0。
- runner包装的精确Cargo命令：`cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`；通过stable绝对路径与`/usr/bin/sandbox-exec -p <profile>`执行，不脱离隔离直跑。
- sandbox_profile/check_output AST与127相同，99项全名逐字相同，ROOT绑定本片；PROFILE/ENV/COMMAND/HEAD/退出码与逐项结果留在正式日志。
- 既有atomic-text-writer target、ORT缓存、sccache4266；临时`/tmp/screenpipe-128-browser-pairing-state-sandbox` HOME/TMPDIR/data，显式白名单env；Seatbelt禁外网，仅localhost合成mock/sccache，真实HOME/Keychains保护。资源不可用即停，无下载或编译回退。
- 未启动App/engine、真实浏览器、上游服务；未查询真实活动、录制或凭据。只清理本runner创建的临时合成目录。
- 演练无新增warning类别：均已有unused/dead-code/future-incompat及rust-objcopy缺少libLLVM的非阻断warning；未夹带修复。现有handler不动即可编译，父HashMap/Duration/Instant/Serialize无需改动。
- 冻结前已规范新runner的Cargo/sccache行尾；自检与两正式日志空白审计通过，不修改历史日志。
- 主checkout原9WIP已按完整porcelain、逐文件SHA-256、binary diff摘要留本地快照，未修改或暂存；两Task前后持续核对。

## T002：机械迁移与局部验收

| 检查 | 精确命令 | 实测结果 |
|---|---|---|
| write | `python3 -I specs/128-browser-pairing-state/scripts/checks.py write` | exit0；仅从冻结manifest写出完整父/子，未手写产品正文 |
| after | `python3 -I specs/128-browser-pairing-state/scripts/checks.py after specs/128-browser-pairing-state/evidence/after.log` | exit0；同99全名，99passed/0failed/0ignored，前后verify通过 |
| verify | `python3 -I specs/128-browser-pairing-state/scripts/checks.py verify` | exit0；全文/可逆/1569固定与1767保护文件及集合/范围通过 |
| independent bytes | 会话内`python3 -I`读取实际父/子及`git show 49a5b621da3c209a898d53cb866d0c5e83feb863:crates/screenpipe-engine/src/connections_api.rs` | exit0；实际子移除header/use、撤销16可见性/补尾空行，父撤销6接线，188行块及完整基线逐字节还原；router与四tests各自完整后缀不变 |
| whitespace/scope | `git diff --check`、提交前`git diff --cached --check`与精确暂存路径审计 | exit0；父diff +6/−188，净减182；冻结runner/manifest/两before日志与T001逐字节相同 |

正式after编译52.00s、测试0.06s，不作性能结论；无新增warning类别。已有browser_pairing.rs零改动即可编译。父保留HashMap/Duration/Instant/Serialize，原imports/路径零调整。公开State仍pub且由父pub use保留旧路径，不新增公开方法；16处pub(super)只供父及其子模块，不改输入字段、属性、状态流程或响应。

| 产品路径 | 行数 | blob | SHA-256 |
|---|---|---|---|
| `crates/screenpipe-engine/src/connections_api.rs` | 2640→2458 | `14525b416e5b22c8c2e23752dd0b13b9af436c07` | `6028abb1a52f4f7854ecf6ab9af9d244e39afc6d4c4c0e77cc96dbf2acf134ab` |
| `crates/screenpipe-engine/src/connections_api/browser_pairing_state.rs` | 新建193 | `be2a49ccb0e098b76e3445f44273a24b6eda8465` | `93165e875912db5637bc8cdf658868b4393a234ec76b4dc1ed75b0983722e6e0` |

`evidence/after.log` SHA-256：`b4fe8383004571feb0a48ab828950528006b47334c67c34c710a69880057c84b`。实施后hooks配置仍不存在，无after_implement hook；feature.json不存在，受管脚本、共享忽略配置未改。

### 需求结果

FR-001/002/003、SC-001/003：公开路径、正文/可逆/后缀/范围与固定保护检查passed。FR-004、SC-002：演练/preflight/before/after四轮同99精确全名，全部passed且五负例拒绝。FR-005：隔离环境、离线缓存、临时合成数据、真实HOME-Keychains保护按日志执行。FR-006、SC-004：本记录保存实际版本/命令/结果和边界；T001已独立提交，T002随实际证据立即独立提交。

局部通过后按已有授权本地no-ff；另核对双父/tree/路径/产品/原9WIP，移除干净已合并worktree保留branch，独立登记。上述动作不冒充重复运行测试，不提高R10/039状态；剩余职责复核另做，不预判结果。

## 未运行与覆盖限制

四项状态测试直接覆盖批准前后token、拒绝、未知请求、同扩展替换；一项guard直接覆盖loopback/Origin helper。未知请求和被替换不等于真实两分钟挂钟过期；未新增完整TTL/空值/无扩展去重所有分支或配对HTTP测试。

真实挂钟TTL、完整配对HTTP/扩展端到端、真实服务/Keychain/活动/录制/凭据、App/native、多平台和性能未运行。043必需native仍blocked、不重试；不push/PR/publish/install，不提升R10/039顶层状态。本片之后另行复核剩余职责，不预写keep结论。
