<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C119：ACP runtime 职责调查

## 基线、范围和结论

2026-11-26。源码基线为 `Master-2@e4570281f9de94abe515f36d7b48475a157d6cc4`；实际合成测试在独立 `feature/refactor-c119-closure@2d73fd35dbfc9af475da5b5b89305a5ec65298eb` 执行，产品及依赖无 diff。当前 `runtime.rs` 为7285行，Git blob=`5a32fd064dc0c4287aa438d86faa585fea3f7158`，SHA-256=`a17973839997ef425e436f1387d9934146f7c3f30a288a117ab1a58cd2faf717`；两类摘要不混用。

**完整候选调查 reviewed；结构结论为有界 refactor，而不是全部 keep。** 045已经把16个无状态事件转换归入私有 `event_projection` Module并复验集成。剩余发现一个值得实施的 seam：静态 Agent catalog 所驱动的启动解析、安装状态/安装、外部登录与账户隔离。它同时服务 runtime、executor和App caller，应以一个私有深 Module承接，保留现有导出，不让各 caller 认识 catalog schema。正式产品修改另走新SDD，不在本调查提交改码。

进程树、终端、权限/会话/回合和协议循环保留同一生命周期owner；其保持代价与行为线索如下。候选整体 implementation=not-started、acceptance=not-run、integration=not-integrated；045局部passed/integrated不抬高这些状态。

## 阅读与真实调用链

主线程逐段读完当前 `runtime.rs` 全部生产职责；既有测试主体、045新增测试与原文证据均核对。完整读取 `acp/mod.rs`、`executor.rs`、`schedule_extension.rs`、`steering_extension.rs`；读取 `extensions.rs:1–425` 的完整生产实现及相关测试。已读现行 `docs/features/agent.md`、SDD说明与constitution。

直接caller：

- App `src-tauri/src/pi.rs:3985–4519`：校验Agent ID、自定义command、选择ACP/raw Pi、hidden-runtime argv、Provider env与session配置；scoped会话先限制工具，不解析/转发用户MCP secret headers。`:6333–6387`四个commands消费core安装状态、显式安装、显式外部登录和缓存提示。
- `executor.rs:94–138,181–432`：复用cloud routing与forbidden-env；后台Pipe通过当前executable私有入口启动，设unattended，传scoped token，观察stdout事件；session文件、上层PID与shutdown由executor拥有。两个单测只操作内存或新建temp。
- `acp/mod.rs:23–79`：稳定导出与hidden-mode组合根。portable MCP → process guard → runtime，普通启动返回None。错误以acp_fatal/stdout及stderr输出；不增加公共CLI或第二个sidecar。
- App `main.rs:378–386` 在Tauri初始化前传 `ProviderAutomationObserver`；`provider_automations.rs:600–699`把begin/end/schedule委托给宿主持久化投影。core只持observer Interface，不依赖App存储。
- engine bin `screenpipe-engine.rs:280–309`在公开CLI/AppKit前进入无observer模式；`:1324`及 `cli/pipe.rs:15–42`装配AcpExecutor。只核对调用相关片段，不冒称整份App/main/engine完成职责调查。

## Interface、状态与资源owner

行号均指上述固定基线的 `crates/screenpipe-core/src/agents/acp/runtime.rs`。

| 职责 | 当前Interface与必须保留的合同 | 决定 |
|---|---|---|
| 配置/环境 `:53–551` | RuntimeConfig一次读取hidden env，解析JSON/工作区/首turn context；过滤process-guard与cloud JWT，scoped不加共享context。AGENTS override优先、最多32KiB；self-improvement HTTP预算750ms。配置刷新/真实HTTP入口存在但本次未执行 | keep；是组合根，不为每个字段新增配置Module |
| catalog与宿主CLI `:553–1045,1060–1178,2814–2822,3440–3459` | catalog给出实际Npx/Binary变体、login argv、installer、HTTP MCP与cloud routing。App/executor用既有导出，runtime用解析、显示、登录和profile；未知ID/无installer/缺Bun等错误与回退有各自语义 | 新SDD提取一个私有深Module；不拆成纯schema+多个wrapper |
| 启动阶段提示 `:1047–1058` | stderr内容只映射downloading/starting，不伪造百分比；不拥有catalog安装流程 | keep在runtime |
| 进程树 `:114–184,1180–1267,1358–1633` | Unix活guard拥有PGID，stdin EOF后TERM、150ms后KILL，避免数字PGID回收误杀；Windows Job kill-on-close/RAII。std/tokio及不同平台是真实Adapter差异 | keep；不能为了移文件改变attach/terminate/drop顺序 |
| turn与输出 `:1269–1356,1690–2304` | ParentOutput序列化并flush；RuntimeState统一持turn、selection waiters、terminals、context、provider session、approval。事件开始/进度/结束与错误关闭同一锁序。子Agent首次update补start但普通工具不补；正常turn遗留工具中性Still running | keep；纯转换已由045承接，不再把发送和状态拆成平行owner |
| observer `:1635–1688,1750–1799,2295–2304` | begin/end与schedule观察通过现有trait。App和Noop是真实Adapter；provider替换/drop与结束通知同owner | keep；宿主持久化不迁入core，core状态不迁入App |
| terminal-result恢复 `:2380–2548` | 仅精确RetriableError+HTTP2 CANCEL 0x8、最后非空行有效screenpipe-result才恢复；本地abort永不恢复为成功。kind/state/title/target语义按现状，不顺手修 | keep；与协议错误、取消和terminal事件组成同一恢复合同 |
| 文件与terminal `:2555–2787` | workspace canonicalize防路径逃逸；terminal cwd限project，输出1MB默认cap按UTF-8裁旧，record拥有output/exit/process tree；leader结束后先清descendants再发布exit，不等reader EOF。release/kill/shutdown走同owner | keep；移出需传宽RuntimeState与清理知识，当前无caller重复证据 |
| MCP `:2789–3110` | 同一session声明core/companion/portable/user MCP。scoped不挂第三方；portable只传基础环境与本地engine访问；HTTP-only先启动loopback子进程，上层持children cleanup | keep，已有extensions Module承接真正可变Adapter；httpMcp的catalog查询随新host Module归位 |
| 协商/权限/鉴权 `:3112–3873` | advertised defaults/modes才可用；unattended auth不等UI；scoped allowlist优先；allow_always再allow_once；Ask安全默认。resume失败fallback new；context首prompt take、new_session reset；native steer按capability，否则cancel-and-reprompt | keep；不改变Provider政策、会话或权限决定 |
| Client/命令循环/退出 `:3875–5087` | 注册typed handlers；prompt active互斥；abort/steer取消permission waiter并15s deadline；new_session失败可恢复。protocol/child/stdout/parent EOF四路退出后清理tree、child、HTTP children、terminals；stdout16MB/stderr256KB行cap | keep；一个控制循环拥有取消/恢复顺序，不能切成互相回调的薄Module |

## 新seam的Depth、Locality和代价

catalog宿主知识当前寄存在协议runtime，却供App commands、App启动与Pipe executor消费。删除这项能力后，schema、命令变体、账户profile、installer校验、Bun cache/PATH规则会回流多个caller，而不是直接消失；因此有实际Leverage，不是为了7285行这个数字。

目标Interface保留 `agent_cloud_routing`、`CloudRouting`、`cloud_routing_env`、`is_known_agent`、安装状态/显式安装/下载提示/外部登录的既有形状；runtime只需要少量已有内部操作（解析启动、Agent显示名、HTTP MCP选择、profile隔离、terminal login和登录提示）。Module隐藏catalog原始类型，测试随Implementation归属迁移，不为了旧测试留出额外公开getter。允许runtime继续re-export，避免修改executor和App的现有导入；不新增透传函数。

保留的敏感合同：

- `include_str!("../../../assets/acp/agents.json")`是唯一编译期catalog来源；新路径必须仍指向同一资产，pin、顺序、隐藏订阅auth参数不变。
- cloud routing只在token非空且base helper接受时成对set/clear；保留现有解析能力，不把其prefix检查描述成完整URL安全校验。
- Claude adapter和登录都覆盖两项profile变量到App自己的 `acp/claude`；不seed外部凭据。其他Agent不受此覆盖影响。
- catalog登录使用经审阅argv，protocol terminal-auth使用advertised argv；两者不混为“只接收静态参数”。300s超时/错误/退出保留，不做真实登录。
- `RUNTIME_ONLY_ENV`仍由runtime维护；新Module只复用现有列表清子进程环境，不另造secret列表。
- installer校验https/host/path/无query/fragment和最终redirect URL；128KiB输入上限、bash shebang、30s下载/180s执行预算、env_clear、kill_on_drop与2000字符错误尾部原样保留。
- PATH miss会调用login shell并更新进程PATH，随后考虑`~/.local/bin`；不是纯查询，不能重排成新的无副作用实现。Bun cache布局是best-effort提示，不阻塞启动。

代价：仍有从host Module到runtime环境列表的私有依赖；可用子Module表达同一父owner，不应复制常量或扩大公共Interface。真实安装/登录和Windows行为无法由本机合成测试穷尽证明。结构验收必须固定迁移原文和caller，而不是借迁移“修复”这些限制。

## 窄合成测试：实际57/57

可复验入口（从主checkout执行；源码/编译cwd为C119 worktree）：

```sh
python3 -I .claude/worktrees/feature+refactor-c119-closure/docs/refactoring/evidence/c119-run-checks.py > .claude/worktrees/feature+refactor-c119-closure/docs/refactoring/evidence/c119-local-checks.log 2>&1
```

[runner](./c119-run-checks.py)固定48项runtime + 2项executor + 4项schedule extension + 3项steering extension，共57个完整名称；不使用宽filter。实际Cargo命令、完整Seatbelt profile和白名单环境均在[原始日志](./c119-local-checks.log)，核心命令为：

```sh
cargo test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1 <runner中固定的57个完整名称>
```

结果：外层exit0，Cargo exit0，**57 passed，0 failed/ignored**，每个完整名称均有 `... ok`；14.94s编译、0.22s测试。stable rustc/cargo **1.98.0**，复用043已有target但在本工作树重新编译core及本地依赖；保留 `block v0.1.6` future-incompat warning。源码/依赖摘要、12个已注册worktree指针及两份受保护日志前后相等。

使用临时HOME/TMPDIR，环境白名单、离线锁文件、Seatbelt禁网/拒绝非白名单用户目录内容和系统Keychain。测试仅内存、Channel::duplex mock、temp项目、合成profile和本测试创建的Unix进程树；没有调用真正ACP可执行文件、MCP server或业务HTTP。`claude_auth_login_and_restart_preserve_external_credentials`用`/bin/sh`写/读新建temp的伪credential，不读取真实凭据。terminal测试只终止其自有PGID。

特意不运行：`install_status_only_gates_binary_agents`会读真实PATH并可能执行login shell；`a_scoped_session_mounts_no_third_party_mcp_servers`和`user_mcp_servers_are_forwarded_alongside_screenpipe`沿用硬编码`/workspace`，可能尝试staging，不为调查擅改其fixture。045固定23项已在原feature单独复验通过，不在这57项中重复充数。Windows batch shim单测及WindowsJob分支在macOS **not-run**；Unix测试不代替它们。

## 行为线索（登记，不夹带修复）

- C119-B1：`cloud_provider_base_url`只trim/去v1/检查http(s)前缀，不是完整URL parser；现有test只证明已列fixture。
- C119-B2：PATH刷新会执行login shell并全局set_var，当前无timeout；命令存在用is_file判断而非执行权限。并发PATH更新、shell挂起与真实安装链未验收。
- C119-B3：workspace canonicalize检查与后续文件操作分开，未证明所有TOCTOU/符号链接替换情形；单个escape测试不等于完整文件权限链安全。
- C119-B4：unbounded channel、assistant_text/active tools/waiters与子进程输出的整体内存/背压合同未做压力验证；行cap/terminal cap不能代替总资源上限证明。
- C119-B5：installer检查最终response URL在请求之后；不等于没有向中间redirect发请求。输出收集、登录取消、HTTP MCP启动失败/清理和guard崩溃路径未做故障矩阵。
- C119-B6：终态指令恢复/skills-warning过滤/权限名称归一包含历史语义判断；重构逐字保持，不把合成样本当完整Provider兼容性或PII证明。

## 未验收与后续

调查结论可据此记reviewed，但候选整体仍not-run；57项不证明真实鉴权/凭据/Keychain、全部terminal生命周期、OS consent、录制/PII/持久化、真实Provider/模型、MCP进程、App native、Windows/Linux、pin1.94或负载性能。本轮没有启动App、安装、push或删除worktree。043官方native sccache前置blocked未重试。

下一步先把调查/045集成新登记按docs切片合入Master-2，再从当时最新Master-2建立独立产品worktree，走specify→plan→tasks→analyze→implement；新SDD仅承接catalog宿主seam，保持其余owner不动。编号创建时再次核对，不能用本报告代替正式规格或验收。
