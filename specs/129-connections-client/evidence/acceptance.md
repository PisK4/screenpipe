<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 129 本地验收记录

日期：2026-11-28。基线 `de6958848370740a57cc8be8cda6c17811aed6c9`，分支 `feature/refactor-129-connections-client`。仅C114客户端局部；完整C114/039未关闭。

## 当前状态

T001已独立提交 `18bc989089c9a3525ac2f31caaaee2d830a07f2f`，全量日志空白检查失败以 `85f9f28edea1cd1cd6db3833d9d676446c1ee10c` 单独留痕，冻结证据未改。T002机械迁移、同119项after与独立结构核对已通过，立即独立提交；本地集成、清理及总账登记另行记录。实际运行以本记录及独占日志为准，不由规格质量或analyze推导passed。

## 固定合同与隔离

- 父源码基线1676行，blob `f0266289a589bf955aeea2952fa25974b14ae7a1`，SHA-256 `9998d752259b0bf8708ef73c5d4203fe25ce449f63b7809bc48e457dfd61311e`。
- 五函数连续91行归位；父加5行接线、子仅一处helper pub(super)，父1590/子96。子use super::*保留Integration及doc链接ProxyAuth::Header作用域；原两个pub路径由父复导出。
- Registry起至EOF、原imports/provider/trait/类型/66注册、manager/存储/渲染/helper及所有旧tests不动。产品只由manifest写出；可逆字节审计与固定/历史保护集合共同核对，不回填旧证据。
- 20 connect（父18+Bee两离线CA）与99 engine；Cargo只构建两个lib test binary，--list检查实际名单及所选ignored交集，--exact单线程执行。没有执行全provider或Bee live测试。
- Rust stable 1.98、offline/locked、既有feature+atomic-text-writer/target/ORT/sccache4266；临时HOME/TMPDIR/data、显式env。Seatbelt profile与128 AST相同，禁外网，仅localhost合成mock/sccache，保护真实HOME/Keychains。不可用停止，无下载或编译回退。

## 冻结前自检与演练

| 检查 | 命令与结果 | 版本/diff与证据边界 |
|---|---|---|
| selfcheck | `python3 -I specs/129-connections-client/scripts/checks.py selfcheck` exit0 | 119名单、91/5/1/1590/96、可逆断言、五类输出伪通过与两类列表错误均拒绝；128 profile AST和engine99名单相同；不是运行测试 |
| rehearsal-01 | `python3 -I specs/129-connections-client/scripts/checks.py rehearse` exit1；`evidence/rehearsal-01.log` | 停在sccache启动，`path must be shorter than SUN_LEN`。未进入Cargo、零项测试执行，不是119项失败。finally已实际恢复父基线、子不存在，未freeze，主9条WIP不变 |
| rehearsal-02 | 同一rehearse命令，stdout/stderr独占写入 `evidence/rehearsal-02.log`，exit0 | 短临时路径修正后，真实binary名单、白名单ignored交集为空及20+99逐项通过；0 failed/0 ignored，前后verify通过。finally父基线恢复、临时子移除，未freeze，主9条WIP不变 |
| freeze | `python3 -I specs/129-connections-client/scripts/checks.py freeze` exit0，单次独占创建 | 1570固定/1782历史保护文件；产品仍基线，无child，无正式日志 |

首次演练使用系统默认的长临时路径。仅将TemporaryDirectory改成`prefix='sp129-', dir='/tmp'`缩短本片HOME/TMPDIR；保持profile AST、环境键白名单、sccache4266及既有target/cache，不更换构建入口或放宽隔离。旧失败日志不删除、不覆盖。修正后selfcheck、第二次演练及冻结前selfcheck均exit0；从第二次演练到freeze没有再改runner。

实际环境：macOS 27.0.1 / Darwin 27.0.0 / arm64、Python 3.14.7、rustc 1.98.0 (88d9e12ae 2026-08-18)、cargo 1.98.0 (797e8a9bc 2026-08-05)、sccache 0.19.0。before/after的九类编译warning相同：现存unused/dead-code及`rust-objcopy` stripping失败；两轮均有block 0.1.6 future-incompat提示，不夹带修复，不据单轮时长作性能结论。

## 冻结证据身份

| 证据（相对本spec） | SHA-256 |
|---|---|
| `scripts/checks.py` | `347136f25bd8327af96912a629bd87ae2ba7ea0762bfdf71bbe1ab3a0a7cd87a` |
| `evidence/manifest.json` | `c59dd676d08414c149573939e4aa4f61e29236aada9138ca353fa1a18b60e7f7` |
| `evidence/rehearsal-01.log` | `7e73613313e83718e15632ae58eb2244f98dd405379498216f67b4bbf8f8731d` |
| `evidence/rehearsal-02.log` | `e8324b02b7c9a057a2c4d1c7c71cf87270259712ff80386d894541af1b84bdb8` |
| `evidence/before.log` | `aa411e0f3bb0b9da3890736f09b5202bb052397997ea5742bac125826be2e62b` |
| `evidence/after.log` | `ccb3a14f9658cb7fc9ab6978b4d5993b9d7515015a6079ac78ea54707d41fa28` |

## 正式before / T001

精确命令：`python3 -I specs/129-connections-client/scripts/checks.py before specs/129-connections-client/evidence/before.log`，exit0。被测HEAD为基线 `de6958848370740a57cc8be8cda6c17811aed6c9`，产品零diff，只有本spec未提交材料。

- Cargo隔离构建：`cargo test --offline --locked -p screenpipe-connect -p screenpipe-engine --lib --no-run --message-format=json`，exit0。实际compiler-artifact定位两个lib test binary，均位于既有target。
- 实际--list：父connections::tests::恰18、engine connections_api::恰99；精确白名单20/99与冻结全名一致，所选--ignored列表均零。随后--exact、--test-threads=1真实执行20+99，每项ok，0 failed/0 ignored，未执行provider live或Keychain测试。完整binary路径、全部参数、名单和逐项输出见日志。
- before前后verify均通过；独立解析日志再次核对119全名/顺序/结果，不只检查退出码。1570固定/1782保护文件集合及哈希不变，runner与manifest仍为上表冻结身份。
- 父仍1676行、逐字等于完整基线，client.rs不存在；主checkout原9条WIP的状态和逐文件SHA-256未变。质量清单16/16仍只读，未据此替代运行结果。
- 按Task要求更新本记录和T001勾选后立即独立提交；T001只含本spec材料，无产品源码，不把T002产品或after攒入。

## 空白检查失败与保留边界

T001提交前 `git diff --cached --check` exit2：before.log和rehearsal-02.log第10行含sccache原始输出的行尾空格，rehearsal-01.log第27行在EOF保留空行。外层shell串接缺少失败短路，导致检查失败后仍执行T001提交；这是本次操作错误，不写成空白检查通过。未amend、未改写提交、未清理原始日志，三份日志与runner/manifest仍保持上述SHA-256。

提交后只读复核：T001父为精确基线，恰13条本spec路径，产品零diff，worktree干净，固定/保护集合与原9条WIP不变。`git diff --check 18bc98908^ 18bc98908 -- specs/129-connections-client`再次exit2，重复同三处原始日志空白；限定该提交中其余10条非日志路径的同检查exit0。因此T001的119项运行通过与全量日志空白失败分开记录，不宣称全量空白通过。

继续条件：本节以额外小文档提交留痕，冻结runner/manifest及日志不变，再执行T002。T002产品仍由runner逐路径空白检查和限定crates路径检查把关；本spec新增/修改的非日志文本同样单独检查。after原始日志也不做事后裁剪，若全量空白门槛命中捕获噪声则保留输出与失败事实，不绕过产品检查。

## 正式after / T002

T001提交及检查失败说明提交后，`python3 -I specs/129-connections-client/scripts/checks.py write` exit0，仅由冻结manifest机械写出两产品，没有手写child或修改runner/manifest。接着运行：

`python3 -I specs/129-connections-client/scripts/checks.py after specs/129-connections-client/evidence/after.log`，exit0。

被测HEAD为 `85f9f28edea1cd1cd6db3833d9d676446c1ee10c`，未提交状态恰父mod.rs、新child及新after.log；验收与任务文档只在实际结果核对后更新。两真实binary执行方式与before相同，父18/engine99实际列表、20/99精确白名单及零ignored交集核对通过；20+99逐项ok、0 failed/0 ignored，独立解析before/after确认同119全名/顺序/结果，前后verify均通过。

| 产品路径 | 行数 | blob | SHA-256 |
|---|---|---|---|
| `crates/screenpipe-connect/src/connections/mod.rs` | 1676→1590（+5/−91） | `83f5207aaa61211f20369fa5de930d3aef2028be` | `ce82b395c1e9c91b89aca987e16858b4022848d8105cf216122824296235bc2c` |
| `crates/screenpipe-connect/src/connections/client.rs` | 新96 | `a31a5280b79f2e2644d12a89d289e5a6fddab0f8` | `ddebcd94432e635b234becc38820313eeaff7abca54584c20decbd03b99f3fd1` |

- `python3 -I specs/129-connections-client/scripts/checks.py verify` exit0：两产品完整原文、91/5/1/1590/96可逆合同、1570固定/1782历史保护集合与哈希、范围通过。
- 独立Python -I读取实际父/子bytes，不调用expected、不用manifest的目标正文作逆转依据：去child六行前缀、撤销唯一helper pub(super)、补原块尾空行并移除父五行接线，完整重建原60039字节父文件。Registry起至EOF与全部18父测试完整后缀相同，原imports、68公开子模块、66注册及全部caller不动。
- 产品空白由runner逐路径检查及 `git diff --check -- crates/screenpipe-connect/src/connections` exit0证明；四条受管产品/文本diff和新child无空白错误。`git diff --no-index --check /dev/null specs/129-connections-client/evidence/after.log`实际exit3，唯一命中原始sccache第10行尾空格。首次辅助核对错误预期no-index也返回2而在assert停止，按实际3修正辅助断言后非日志五路径检查exit0；没有编辑日志或重跑测试。T001全量空白失败仍保留，不宣称全量日志空白通过；提交前继续核对非日志staged集合。
- before、两个rehearsal、runner及manifest的SHA-256保持上表身份。主checkout原9条WIP的状态与逐文件SHA-256未变。extensions.yml仍不存在，无前后hooks可执行，未修改受管脚本或共享忽略规则。
- 本Task完成立即单独提交，T001与失败说明提交不改写。后续仅按已测tree/双父/路径/字节核对本地no-ff集成，确认干净且已合并再移除源worktree、保留分支，独立总账记录不回填本spec。

## 未运行与保留风险

三项父客户端测试实际覆盖范围为跨源阻止自定义头、同源跟随及合成慢响应超时；两个Bee测试只覆盖CA解析/可构造，不捕获warning、不真实TLS握手。没有全跳数/无previous/CA解析失败与builder失败分支运行证明。engine99覆盖不均匀，不能称所有连接路由/provider均已直接验收。

credential_proxy成功CA分支另行builder的现存差异只登记、不归并；真实TLS/provider/凭据/Keychain/活动/录制、App/native、多平台、性能均not-run。043必需native保持blocked不重试。不push/PR/发布/安装，不修改主checkout原9条WIP，不关闭C114或039。
