<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C120 聊天发现与投递职责调查

日期：2026-11-26。基线`6510be062fd6eac705cd7d16ff2e1b5048a99dba`（046总控登记已合入）。独立分支`feature/refactor-chat-control-review`，worktree为`.claude/worktrees/feature+refactor-chat-control-review`。完整阅读当前`crates/screenpipe-core/src/agents/chat_control.rs`生产Implementation及15项测试，不以039旧行数或blob相同代替调查。

**结论：reviewed + keep，保持现有深Module，不创建产品SDD。** 14项禁网temp/内存合成实跑通过；broker的第15项、完整投递与权限/隐私链未运行，候选acceptance仍not-run、integration仍not-integrated。keep是结构结论，不是行为线索已修复或功能安全证明。

源码Git blob为`8480bc06c014cc7057ec097222b93a8ae3efd661`；SHA-256为`626535b022f22f562dcab5c3181ad2f5f93ff2a6c6b930140f12e9709837addc`。二者分开记录；产品与依赖无改动。

## 职责与现有Interface

以下行号固定于该基线，不随未来代码漂移推定仍准确。

| 位置（core `chat_control.rs`） | 已读Implementation与保留合同 |
|---|---|
| `:26–161` | 五种`ChatSource`、来源/send能力、请求/结果类型与worktree route前缀解析。默认20、最多50结果；消息20,000 bytes；route owner/nonce长度；Gemini只读 |
| `:171–489` | home/data-dir、时间/文本、文件枚举、Screenpipe JSON与共享query/scan。Screenpipe精确id拒绝路径分隔/点路径，文件内部id另核对；本地搜索按修改时间排序 |
| `:491–1184` | Claude/Cursor/Gemini/Codex各格式Adapter、注入块过滤、Codex rollout/recents双路径。Codex有query走文件，无query起app-server；8秒响应预算、kill_on_drop保留。外部文件枚举/扫描/文本预算不是完整资源证明 |
| `:1186–1269` | 唯一跨来源search：source去重、clamp、blocking本地扫描与Codex并行、warning归集、running标注、全局排序/截断。caller只懂统一结果，不认识transcript schema |
| `:1272–1505` | 冷启动最近40消息history、外部argv/10或15秒等待、Cursor后台启动、精确结果id解析与ACP origin防自发。无shell拼接，但真实CLI/退出/timeout回收未验收 |
| `:1507–1612` | `load_screenpipe_chat`精确不可替换目标；`ScreenpipeChatHost`三操作；`send`先confirmed/消息/id，后按来源/模式校验及投递。禁止自发、外部steer及Gemini发送；不替caller选择Agent |
| `:1614–1758` | 私有broker请求/响应、单行64KiB上限、token相等校验、search/send/worktree分发、127.0.0.1临时端口和UUID capability。每连接spawn task；无连接数/读超时预算，见线索 |
| `:1760–2134` | TestHost与15项现有测试均完整阅读。仅broker测试需要loopback；其余不调用真实search/send/CLI，使用内存、temp文件或仅构造argv |

## 真实caller与状态owner

- `agents/mod.rs:12–20`公开Module，不要求caller知道私有parser或broker wire。`paths.rs:10–22`是默认数据根；调查未读取该根的真实内容。
- App `src-tauri/src/chat_control.rs`已全文读（生产及现有测试）：`:34–142`精确Agent/Connection配置；`:144–267`唯一DesktopChatHost；`:269–403`后台任务receipt/cancel与OnceCell broker。Pi池、SettingsStore、用户Agent及待处理路由状态归App，不反向移入core。运行中queue/steer、休眠start+history、后台完成receipt是不同合同，不能用一个薄wrapper掩盖。
- App `pi.rs:4686–4712`只向会话子进程注入地址/token，broker失败告警；core `pi.rs:984–995`以include_str安装单份Pi扩展。其`:4667–4699`temp安装测试已读，未执行。App `coding_workspace.rs:45–91,168–184,227–254`实际另有候选路径精确匹配、120秒TTL与一次性route状态；core前缀检查不等于仓库授权，不能删App校验。
- core `assets/extensions/chat-control.ts`及其测试全文已读：统一broker wire、20秒timer、abort与id响应核验；search/read与confirmed send/write分别注册，只有内部route会话注册start_worktree。origin session由env确定。3项Bun fake-broker测试会listen，保持not-run。
- core ACP `runtime.rs:2281–2310,2395–2439`给tools进程传broker capability；unattended标记移除send工具，但不移除search。`:2694–2719`将search_chats列为只读auto-approve，send不在该表。`assets/acp/screenpipe-tools.mjs:77–124,441–503`是真实另一份broker客户端及tool Adapter，单文件staging/HTTP进程部署约束延续C117；不与Pi SDK强行合并。
- engine `agent_chats.rs`全文已读：`:68–112`拒绝不能执行的history/Pipe过滤、25秒timeout，结果不暴露dispatch能力；3项纯测试已读未运行。`agent_skills.rs:556–598`另有外部来源learning搜索、最近24h按chat更新时间过滤及只投影preview。`server.rs:914–927,1329–1347`注册两路由并应用history-only/privacy/storage/pipe/vault等层；broker不经过这些HTTP层。
- core `chat_destination.rs`全文已读：Pipe executor通过注入的dispatch发送到既有chat；App本地cold history与load复用core，completion/cancel由App负责。它不经过broker或普通confirmed-send流程；本调查不改变显式配置的后台任务授权合同。

## Depth、Locality、deletion test与代价

Module的Interface让caller用统一source+id搜索/发送，不必学习五种文件布局、标题修复、exact target校验、CLI argv或wire。`ScreenpipeChatHost`是有DesktopChatHost与TestHost两种Adapter的真实Seam；生产外部CLI来源也真实不同，不是假想插件接口。

删除整个Module后，engine两个入口、Pi/ACP工具与App都要重新承担格式、搜索预算、精确目标/自发保护和投递知识，复杂度会回流callers，Depth与Leverage成立。搜索与投递共用同一id/来源/格式解析和私有target验证，保留同owner使变更有Locality。仅按来源各拆薄Module会暴露共享SourceSearch/搜索文本/预算或重复制导入；仅搬broker则引入父子双向类型/泛型依赖，本轮未发现独立caller或独立替换需求足以抵偿成本，因此不拆、不加wrapper。

保持的代价：parser与CLI/protocol知识仍在同文件，测试通过子tests访问内部函数；它不是理想化的全纯Interface。若来源独立部署、出现第二个真实broker transport或需共享policy-aware discovery，再以有界SDD重审Seam，而不是因为长度预先分文件。结构keep不关闭下面的既有行为线索。

## 行为线索（只登记，不夹带修复）

- **C120-B1，历史/隐私过滤的跨入口差异**：有broker capability的agent调用search时，`chat_control.rs:1643–1659`直接扫描本地聊天，不接收history/Pipe范围；engine公开search则在`agent_chats.rs:68–92`拒绝有过滤的请求。learning入口只按chat更新时间过滤preview，不等于逐消息历史过滤。差异已从源码确认，真实受限会话是否获得capability、vault停用后的完整暴露条件与用户预期尚未验收，不能宣称已复现权限绕过；后续需独立policy/授权切片，不在结构调查修复。
- **C120-B2，预算不构成严格资源上限**：`append_searchable:245–266`按bytes计算余量但先加newline，非空buffer接近上限时可多1 byte；常量名为CHARS。14项中的ASCII单次长文本测试不能覆盖这个边界。`BufRead::lines`先分配整行、Screenpipe整JSON读取与history按40消息而非bytes，单条大输入仍可能占内存。通用枚举先遍历目录再截文件，`MAX_EXTERNAL_FILES*4`和12层也不等于扫描条目总量上限。未运行大文件/Unicode/目录压力。
- **C120-B3，进程/连接取消与负载**：`command_output:1297–1325`对外部CLI包timeout但未设置kill_on_drop；Cursor后台spawn立即返回。broker `:1681–1752`无每连接读timeout或连接数限制。代码机制已读，超时残留进程、partial line占用和本地并发负载未运行；不新建DoS/真实CLI实验。
- **C120-B4，source与提示同步**：Pi扩展可显式搜索Gemini；ACP tools source enum尚未含Gemini，省略sources时core仍搜索五种。标题/时间/恢复依赖外部格式与CLI版本，argv字符串测试不是已安装CLI验证。两份JS broker客户端确有timer/wire重复，但不同SDK/单文件staging，不贸然造共享部署层。

上述均为既有实现观察或待确认风险，不是本轮新增回归；不修改错误、权限、路径、预算或清理语义。

## 实际窄合成验收

实际执行命令（从046原worktree发起；runner显式把Cargo cwd设为C120独立worktree）：

```sh
python3 -I /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+refactor-chat-control-review/docs/refactoring/evidence/c120-run-checks.py
```

[runner](./c120-run-checks.py)固定14个完整名称与唯一未运行broker名称，断言源代码声明总数15及集合相等。Cargo实际argv包含`test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1`及14完整名称，详见[原始日志](./c120-local-checks.log)。不是新测试，不把789 filtered out算passed。

2026-11-26 14:40:59 +08:00，外层exit0、Cargo exit0；**14 passed、0 failed、0 ignored**，14项完整名称逐项ok，14.34秒编译、0.01秒测试。完整源码/20份依赖与caller摘要、15个已注册worktree pointer和两保护日志前后相同。原13个pointer仍相同，随后新增的046登记及本调查均无feature.json；没有污染并行指针。

Rust/Cargo均为stable1.98.0，临时HOME/TMPDIR与白名单env；Seatbelt保留`deny network*`、用户目录内容白名单和系统Keychain拒读，target仅复用043已有core缓存。`cloud_provider_base_url` unused-import及`block v0.1.6` future-incompat warning保留，不升级依赖、不宣称warning-free。

日志SHA-256为`8ea9a79bf2323be95e6e4278ba885061706454a88eddf2dae0e0933b0247e532`，runner为`92bd57ea875530e79d5f8921ea2f06cd9430a531f30b507dfd406d61f70d952d`。runner用独占创建日志，失败不覆盖；`git diff --exit-code HEAD -- crates apps packages Cargo.toml Cargo.lock .cargo rust-toolchain.toml`实际exit0。

**未执行**：broker第15项需要loopback，与保留的禁网保护冲突，直接not-run而不是失败/ignored/通过；Pi扩展3项Bun fake-broker、MCP tools进程、engine3项、App native均not-run。真实聊天home扫描、CLI/app-server/投递/登录/模型/录制/凭据/OS授权、Windows/Linux、pin1.94、完整history/vault/Pipe/PII链和压力/故障也not-run。043 native仍blocked，无重试、配置改写、push/install/delete worktree。

## 下一步

本轮仅docs调查落账；候选整体acceptance not-run/integration not-integrated不提升。其他239候选保持，统计推进为208 pending/32 reviewed，candidate级passed/integrated仍四项。先独立提交并本地no-ff集成本报告/证据/总账，再继续下一可执行候选；行为线索另立范围，不把keep当永久搁置或完整安全验收。
