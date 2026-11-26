<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C121 CLI启动器职责调查

日期：2026-11-26。固定基线`75133e3e37ff6157fbe3511f182074cbb4b600d3`，C120 docs已在该提交no-ff集成，主线当时clean。独立分支`feature/refactor-cli-runtime-review`，worktree为`.claude/worktrees/feature+refactor-cli-runtime-review`。全文阅读当前`crates/screenpipe-core/src/agents/cli_runtime.rs`的生产Implementation与全部19项测试，另核对真实Pi/ACP/App caller及CLI包/技能消费链，不用blob相同代替职责调查。

**结论：reviewed + keep，不创建产品SDD。** 19项禁网temp/纯计算测试实际通过；macOS外部xattr调用由可记录的临时替身承接，不调用真实解隔离。完整刷新/真实CLI/平台与权限链未验收，候选acceptance仍not-run、integration仍not-integrated。keep不代表行为线索已修复或完整功能通过。

源码Git blob：`144bca2fc4a4cecc214a86323a402dbe4cfb3243`；SHA-256：`8b350cb9c4e81090e20dbf9dfe2d1e0d4ba857dea6495eede2f9d024c7642d81`。未改产品、依赖、提示资产或构建配置；下面行号固定于该基线。

## 职责与Interface

| 位置（core `agents/cli_runtime.rs`） | 已读Implementation与保持合同 |
|---|---|
| `:5–58` | 背景解析、24小时刷新预算、`SCREENPIPE_CLI`及缺省bun fallback约定。开头26倍/毫秒数字是既有注释中的历史测量，不是本轮性能结果 |
| `:60–110` | 四个已发布OS/arch映射、不支持平台返回None，Windows `.exe`；`cli/<version>`及receipt路径。helpers保留原pub，不另造路径抽象 |
| `:112–188` | Receipt格式、手写字符串/u64提取与数字点版本guard；read失败返回None，write建目录、PID临时文件、rename失败清理并返回原I/O错误 |
| `:191–267` | resolved路径读receipt并验证非空普通文件/Unix executable bit；孤儿binary临时文件清扫；未来时间视为stale、到期相等即刷新。读取路径不主动按24h拒绝旧版本，freshness用于触发后台刷新 |
| `:269–325` | publish先校验version，再复制至PID临时文件、chmod、rename、清临时、macOS xattr，最后更新receipt。已有非空可执行同版本不重写；二进制成功而receipt失败时允许孤儿版本并返回错误 |
| `:327–426` | bun安装布局与package.version；`refresh_blocking`只在专用resolve-PID目录执行`bun install screenpipe@latest`，stdio null，每200ms轮询、180s期限及失败清理；没有真实调用 |
| `:428–457` | 全进程AtomicBool单飞、复制路径进入后台线程、失败debug/成功info、线程创建失败恢复标记。不是跨进程锁，不承接Agent回合或App状态 |
| `:459–828` | temp路径/fake脚本文本及19项测试全部读完；fake_binary从不执行；missing-bun测试传绝对且不存在的临时路径。五项发布测试走到六次xattr，本轮均由替身拦截 |

## connected-code与状态owner

- `agents/mod.rs:12–20`公开Module；`paths.rs:10–22`唯一数据根（显式`SCREENPIPE_DATA_DIR`或默认home），本轮未读真实根内容。生产直接caller仅Pi与ACP：它们只需要resolved路径、env常量及maybe-refresh，不认识receipt schema或版本目录。其余pub helpers目前为Module内部/测试消费，保留宽度代价，不擅自缩旧Interface。
- core `agents/pi.rs:2414–2447`保留Pi隔离变量与Bun发现owner；先应用已有CLI路径，再best-effort后台刷新，当前spawn不等待解析。`:2730–2767`只读Bun位置，Windows非AVX2另走baseline准备；本轮没有调用该发现函数。`:1307–1330,1437–1468`分别是普通/streaming executor使用隔离env；完整模型/进程生命周期不是C121职责。
- App `src-tauri/src/pi.rs:4644–4684,6759–6788`分别为chat和package-command复用该env入口，自己的stdio、PATH、本地API和配置状态留App。已读上述真实调用段，未编译或运行App；相邻完整Pi候选C122不因局部阅读自动关闭。
- ACP `runtime.rs:299–340`刻意不使用Pi特有隔离env：读取自己的Bun配置，在保留/过滤配置env后插入已解析CLI、触发同一刷新，`:4254–4267`再把config.env传适配器。`:534–552`只过滤process guard与产品cloud JWT，不无条件过滤`SCREENPIPE_CLI`；缺少managed路径时的既有值见C121-B5，不把注释当作完整不可伪造证明。
- canonical `assets/skills/screenpipe-cli/SKILL.md:8–22`使用`${SCREENPIPE_CLI:-bun x screenpipe@latest}`，路径参数要求绝对、平台经bash；本轮只读，不执行其中安装/采集示例。core `pi.rs:580–632,667–674,800–869`将同份技能用于chat/Pipe，user技能不得覆盖baseline。`:4456–4469`现有live-DB提示守卫已读、未运行；更广技能同步和权限链不随本调查验收。
- `packages/cli/screenpipe/lib/index.js`全文及`package.json`全文已读：四平台映射/布局一致，JS自己chmod/xattr，API key另由`auth token`取得，不由C121 receipt携带。`postinstall.js`/`.sh`全文只读，若实际启用生命周期脚本可下载ffmpeg、操作用户目录或Linux包管理器；真实bun行为完全not-run，不能说专用安装目录隔离了所有副作用。
- MCP `scripts/gen-bundled-skills.mjs`、`src/bundled-skills.ts`及App `scripts/gen-skill-content.js`已读：内容来自canonical技能，生成资产仅定位和摘要保护，不称全文阅读；不手改或重生成。`eval-pi-extensions.ts:11–130`已读，会下载/启动Pi/loopback，本轮明确not-run，不能因它也读isolation函数就运行。
- core `pipes/agent_fallback.rs:176–234`是自己的Mutex/serde/错误上报与tmp-rename，并不调用C121 receipt；Pi `:2703–2723`另有owner-only auth写。相似机制不等于同一格式/状态owner，不借调查夹带043通用writer迁移或新共享框架。

## Depth、Locality、deletion test与代价

现有Interface在两种真实caller背后集中平台包、版本/receipt、可执行性、不可变旧路径、发布顺序与刷新预算。删除Module后，这些知识会散回Pi与ACP，技能侧又要退回每次bun解析；它不是仅转发的wrapper，Depth和Leverage成立。Receipt与发布/刷新必须认同一个磁盘协议与失败回退，维持同owner有Locality；单拆路径、parser或线程函数只会暴露更多内部合同。

Pi与ACP并非为测试编造的两个实现，但也不因此新建trait：它们是不同环境的真实caller，不是两个可替换刷新Adapter。当前没有第二种生产解析器或独立部署需求，不预设插件Seam。测试通过显式temp根和时间输入隔离文件状态；xattr/PATH仍是隐式外部依赖，本轮用测试环境替身，并未在产品加注入层。

保持的代价：pub helper面宽于生产所需、手写parser混合I/O/线程、测试能访问私有函数；resolved读取实际含receipt文件I/O，不是注释宣称的仅一次stat。若以后增加另一解析方式、跨进程协调或独立持久化需求，再以有界SDD重审内部Seam。不是按828行拆分，也不把19项合成当负载/性能证明。

## 行为线索（只登记）

- **C121-B1，parser与写入前置合同**：`:143–159`按第一个文本键提取，不完整解析JSON，u64只读数字前缀；嵌套同名键、重复键、尾随垃圾等未测。公开`Receipt`/`write_receipt`不校验version，内部publish和read有guard；现有生产内部路径不等于任意外部caller都安全。不开夹带serde替换或新输入实验。
- **C121-B2，并发与持久性**：`:288–300`先stat再copy/rename，不是跨进程的不可覆盖原子操作；不同进程同时见dest缺失时可互相替换。`:233–243`清扫所有匹配temp而不判断其他PID是否仍活跃；`:432–456`单飞仅限进程，receipt后写覆盖、公开refresh同PID工作目录复用及panic后的标记恢复未测。tmp-rename不含fsync，不等于断电耐久；未运行并发/故障或Windows替换测试。
- **C121-B3，刷新生命周期/取消**：`:388–405`只kill直接子进程、没有wait或进程树回收，try_wait错误也不kill；退出码未检查，之后只验布局/版本。180s仅覆盖轮询，不覆盖copy/xattr等全流程。写package.json失败发生在cleanup调用前；后台失败未更新receipt/退避，下次spawn可能再试。均为源码观察，未起真实bun、假安装器或压力实验。
- **C121-B4，完整性/资源与外部副作用**：非空+mode不是签名/hash证明，publish公开入口不重新验证源内容，已存在同版本不比对内容；版本目录无GC。真实xattr结果被忽略，真实npm/生命周期脚本/ffmpeg/平台启动未验收；不把fake脚本文件或替身成功记录当真实二进制、OS保护或安装证明。
- **C121-B5，环境与fallback**：Pi只在有managed路径时apply，ACP也只在Some时覆盖；无managed路径时继承或配置的旧`SCREENPIPE_CLI`可能仍存在，技能会优先使用非空值而非bun fallback。技能表达式未给展开路径加引号，带空格的数据根/Unix shell或Windows bash兼容未运行。源码条件已确认，真实配置、凭据/完整权限影响未复现；不宣称已验证攻击或越权。

上述为既有实现观察或待确认风险，不是本轮新增回归。没有修改解析、预算、发布/清理顺序、env、错误或安装行为。

## 实际窄合成验收

从046原worktree发起，runner显式将Cargo cwd设为C121 worktree：

```sh
python3 -I /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+refactor-cli-runtime-review/docs/refactoring/evidence/c121-run-checks.py
```

[runner](./c121-run-checks.py)固定BASE/blob、19个完整名称与声明集合，无排除项。实际Cargo argv含`test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1`及完整名单，详见[原始日志](./c121-local-checks.log)。当前core与ACP caller编译，不代表App编译。

2026-11-26 15:13:55 +08:00，外层exit0/Cargo exit0，**19 passed、0 failed、0 ignored**，完整名称逐项ok；15.17秒编译、0.36秒测试。784 filtered out不算通过。临时HOME/TMPDIR、白名单env、stable Rust/Cargo1.98、043既有core target缓存；Seatbelt保持禁网、用户目录内容白名单、系统Keychain拒读，并额外拒绝真实`/usr/bin/xattr`执行，没有放宽隔离或下载依赖。

五项测试产生的六次xattr参数由临时PATH脚本记录，断言`-d`、属性名、目标全部在temp且存在；替身返回1、从不操作扩展属性，真实Gatekeeper不在验收范围。fake_binary只是脚本文本，没有执行；missing-bun仅失败spawn不存在路径，无login shell、真实安装或CLI。24份源码/依赖/资产/caller摘要、16个已注册worktree指针与两份保护日志前后不变；pointer集合来自现场而非硬编码数量。

日志SHA-256：`ff6a14cca2ea75ebcfabc5ce529e5703b9fa3abddfefb934b43c4dc14504bf3f`；runner：`6c63cef5f21c2e2c803320a205a26cab9b5c62b2ef3f6df8da8a9cd8458677a8`。日志独占创建不覆盖；实际`git diff --exit-code HEAD -- crates apps packages scripts Cargo.toml Cargo.lock .cargo rust-toolchain.toml` exit0。原`cloud_provider_base_url` unused-import和`block v0.1.6` future-incompat warning保留，不称warning-free。

**not-run**：真实刷新/registry/npm生命周期/ffmpeg/CLI执行、Gatekeeper/xattr、Bun发现、模型/认证/录制/凭据/OS授权、App native、Windows/Linux运行、pin1.94、真实负载/并发/断电/性能及完整隐私权限链。跨平台映射字符串可在macOS断言，不等于这些平台实际运行。043仍blocked；不重试原生、不改全局构建/权限、不push/install/delete worktree。

## 落账与下一步

只推进C121调查为reviewed+keep；implementation not-started、acceptance not-run、integration not-integrated保留。其余239候选不变，统计为207 pending/33 reviewed，candidate级passed/integrated仍只有R15/R16/C210/C214。独立提交并本地no-ff集成这份docs后继续下一候选；行为线索单独定范围，不把keep当永久搁置。runner保留当次分支/BASE与独占日志保护，提交后不能直接原地重跑或覆盖原始结果。
