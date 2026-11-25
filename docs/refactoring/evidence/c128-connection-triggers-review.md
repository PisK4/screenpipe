<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C128：连接触发检测与投递职责复核

## 范围与结论

2026-11-26；候选`crates/screenpipe-core/src/pipes/connection_triggers.rs`，2531行，blob=`81a42c6827fb5839f44023fb2b55420011c4509d`。主线程完整读取本体生产/30测试及voice内部生产/12测试，沿scheduler启动、目标订阅校验、context与completion delivery接线复核。

**结构结论：reviewed + keep**。检测/投递通过现有Module的poll_once及WatcherState等Interface封装，状态集中，不为行数自动拆分；现有voice是已实现内部seam。真实连接与完整恢复/隐私验收未完成，候选acceptance仍not-run。

调查与测试cwd为044 worktree，干净HEAD=`a1331d045786c303c4f43dbcf0a8fa6515ee6281`。本体/voice/pipes mod/events连接类型与相关manifest/lock/config共10路径与主线`8a73cb6ab4cb95838ac194ce9520ca9d6fec27c9`逐字相同；这只是版本核对，不是主checkout运行测试。

## 完整Interface与owner

- `WatcherState`（`:98–158`）私有committed/pending/dirty；`load(pipes_dir)`只加载committed map，读/JSON失败按空处理；pending不落盘。save仅dirty写同目录游标文件，沿pipes::atomic_write；I/O失败warn并保留dirty以便下次重试。未设计锁/CAS/多writer保证。
- `poll_once(pipes_dir,pipes,state,ctx,completions)`（`:1505–1610`）拥有completion→timeout→enabled/supported订阅→pending重投/等待→按source分组单次fetch→subscriber处理→删除不再active的游标→save顺序；没有启动Pipe或配置模型的职责。
- `SourceCtx`（`:176–210`）注入HTTP client/local api_base/可选key，GET/POST JSON失败返回None而非清cursor；代理注入真实第三方认证由连接层负责。该类型本身不保证URL只localhost；真实caller构造127.0.0.1:api_port与10s客户端（mod.rs:7737–7748），voice另限2s。
- `subscription_key`（`:290–311`）将pipe、app/effective kind/instance/path/排序filter组成持久身份；共享source key不含pipe，用于同tick fetch去重。更改序列化会改变已有游标，不能当字符串样式清理。
- 模块是`pub mod`（pipes/mod.rs:14）。CursorState/Pending/DetectedItem/SourceCtx/Decision及parser helper存在public可见性；8个parse_*、extract_notion_title与scan_new_files全仓未找到Module之外caller，**但内部fetch生产代码确消费这些函数**，不能误写成“只测试使用”。此次不擅自缩public。

## 可靠性、不变量与资源

`decide/apply_completion/expire_timeouts`（`:1383–1497`）：

1. 初见订阅max(raw,now)建baseline，不回放旧backlog；committed为已确认/已退休游标，pending是内存中的immutable payload/token/delivery_id。
2. 一次最多50条，游标只到该batch最后token；同source多个订阅从最落后cursor拉取并分别commit。audio全订阅共享读取，新订阅另取最新ID baseline。
3. 仅相同pipe与delivery_id的completion能ack；成功commit，失败最多5次后commit放弃。timeout为max(600s, run timeout+60s)，超过上限也退休；不是无限至少一次，更不是exactly-once。
4. retry_or_wait（`:1613–1635`）复用原context与delivery_id，不再fetch、不吸收新增条目。pending仅内存，重启会从已持久committed重新检测；事件bus失败也先保pending，等timeout恢复，不能宣称无丢投递。
5. poll只处理enabled，disable/remove时active pruning删除committed/pending，再enable按新baseline；这与“暂停后积压必回放”不是同一合同。
6. HTTP每source最多5页；IMAP/Outlook当前只有近期100封窗口。Obsidian scan放spawn_blocking，不读正文，忽略隐藏路径名；它未给大vault总文件数/耗时/分配加硬预算，不能由MAX_ITEMS_PER_FIRE声称扫描有界。

持久化仍是pipes::atomic_write的write/flush/persist，没有目录fsync/跨进程锁保证。pending处理、持久化与source token的比较归同owner；scheduler只接事件与完成反馈，不接管cursor。

## source Adapter与token合同

- Obsidian（`:437–456,900–951`）：配置path目录→递归非隐藏.md→mtime毫秒，旧到新返回；read_dir/metadata失败跳过。文件路径/title是事件内容，不自动读取文件。符号链接、rename以及同mtime多文件的跨batch行为未完整验证。
- Slack（`:458–506,954–980`）：channel必需，instance query；history最多5×200，oldest非inclusive，float ts排序去重；text作为preview，80字符title。不能把payload按条数限制说成总字节限制。
- Notion（`:508–577,983–1009,1330–1361`）：workspace search或database query、50条/页，timestamp实际按RFC3339 instant比较；parser独立的字符串排序由fetch统一重排。同last_edited时间的多page边界是保留验证项。
- IMAP（`:579–592,1014–1050`）：mailbox默认INBOX、limit100，UID而非发送日期排序；无UIDVALIDITY代际处理证据，不外推长期重建mailbox安全。
- Calendar（`:594–642,1054–1086`）：timeMin/since到now，250/页×5；只timed event，排all-day，account经instance传递。
- Outlook（`:644–672,1088–1118`）：kind选择sentitems/inbox及对应sent/received时间，top100，保留instance与preview。
- GitHub（`:674–742,1120–1152`）：repository单owner/repo字符校验，构造proxy路径前拒绝../query注入；按created非updated，issue/PR区分，100/页×5。
- Linear（`:744–868,1195–1327`）：team必需、3 kind白名单、GraphQL error→None；created或history事件，assignment只to viewer且有变化，status须from/to变化；微秒+事件ID复合token保留同刻顺序，兼容旧毫秒cursor。history(last50)/5页窗口并非无限回放。
- Todoist（`:870–896,1154–1193`）：统一v1 shape或array，200/页×5，以added/created时间转换，去重ID；fetch忽略实例配置的行为未修。
- audio内部voice（voice.rs:17–155）：32短语、每条256字符，whole-word literal Unicode匹配、不解释为SQL/regex；默认mic，只有device=all放宽；固定SQL只拼已parse整数ID，50行/2s/单条16384字符与64KiB batch。被截掉的未读行留在cursor后供下一tick，非丢弃；非匹配行也推进watermark避免反复扫描。录制和DB writer不受matcher阻塞。

## caller、scheduler与权限/恢复

`pipes/mod.rs:7728–7833`：watcher跟随scheduler shutdown/generation，启动等5s让订阅安装；克隆config后释放锁，drain pipe_completed的source_delivery_id，再poll，间隔30s。没有在capture线程等待网络或parser。

`pending_matches_trigger`（`:8352–8369`）要求target_pipe、当前subscription key仍匹配，legacy无key只要求sources存在；event_dedupe_key（`:8418–8424`）按delivery_id。scheduler从连接事件提取ID（`:7089–7094`），queued Stop/background suspended路径也emit false completion（`:7151–7156`），正常/失败结束经`:7618–7624`回送。尚未跟踪所有spawn panic/硬退出分支，timeout是兜底，不宣称全部路径可ack。

权限、模型、执行claim、全局background暂停、context文件原子写与实际任务执行仍在scheduler/连接路由，不因检测命中绕过。配置下源读取可能包含private preview，当前Module不做PII清洗，不能由local proxy/fixture通过推导完整隐私链；真实用户授权范围没改变。

## Depth / Locality / deletion test

一个watcher Interface隐藏10种source读取/归一、按source去重与每订阅cursor/pending/确认协议；删除Module会把这些复杂度推回scheduler或每caller重复，深度成立。voice内部seam已把实际变化的phrase匹配/读取隔离，复用统一delivery。

现存private按source文件化在技术上可以保持公共Interface，**并非天然shallow或禁止**。本次未找到需要caller掌握多个source协议/重复实现同一delivery状态的结构缺陷；不为2531行新建转发层。保留代价是source适配、token选择与状态逻辑同文件，新增source时易触及多处match，pub helper面较宽；若后续出现独立变更证据，应连token/default/fetch/parse一起界定内部seam，而非机械拆parse文件。

## 实际测试与失败轨迹

本轮先读所有目标测试：JSON纯函数、temp vault/游标、wiremock合成HTTP，以及mock executor的调度接线；不运行真实source，不访问真实3030，不调用模型/第三方。

第一次[c128-local-checks.log](c128-local-checks.log)中沙箱规则`remote ip "127.0.0.1:*"`不被Seatbelt接受，exit65，**未进入Cargo或测试**；保留，不算产品failed或passed。更正为`remote ip "localhost:*"`先用/usr/bin/true解析exit0，再用相同禁非loopback策略重跑；没有撤沙箱回退。

最终运行环境：044干净a133、stable1.98、CARGO_NET_OFFLINE=true；CARGO_TARGET_DIR复用043仅缓存。网络profile为`(version 1) (allow default) (deny network-outbound) (allow network-outbound (remote ip "localhost:*"))`，限制为loopback但不是fixture端口独占，不能夸大为系统全隔离。目标命令：

```sh
cargo test --offline --locked -p screenpipe-core --lib pipes::connection_triggers:: -- --test-threads=1
cargo test --offline --locked -p screenpipe-core --lib pipes::tests::source_events_ -- --test-threads=1
cargo test --offline --locked -p screenpipe-core --lib pipes::tests::scheduled_event_cannot_replace_a_manual_start_or_its_context -- --exact --test-threads=1
```

最终日志[c128-local-checks-loopback.log](c128-local-checks-loopback.log)已读回：三条命令均exit0，**42 watcher/voice + 2 delivery + 1 manual admission = 45项通过**，0 failed/ignored。42项含本体30和voice12；测试分别2.03s、0.01s、0.01s。`block v0.1.6` future-incompat warning保留。该次仅复用既有编译缓存，日志没有重编译输出；不虚称此次重新编译，也不将其当主checkout运行验收。

原失败日志SHA256=`9b3e3f8df1cd4f78202f64a7d8b4b23bccde4ce651bf3d63162d3347cb9a3de1`；最终成功日志SHA256=`93f017bf24893054cb056a600643a4d7ec5fbf9c01eafcd6b68a8ba2a1fa6ec3`。没有清理raw日志或覆盖失败。报告初次误写到仓库外相邻目录，发现后只将本轮新建Markdown移回当前总控，迁移前后SHA核对一致，未清理目录或触碰既有文件。

## 保留线索与未执行

- C128-B1：标题称at-least-once须同时披露重试上限退休、游标坏文件重置/初始化跳backlog、持久化失败等边界。
- C128-B2：float时间/same timestamp截断batch、source key拼接及账户/历史窗口、token构造极值尚未全面验证。
- C128-B3：丢bus消息/订阅已变更无法ack、后台关闭/panic的恢复依赖timeout/active pruning，未跑真实重启链。
- C128-B4：文件scan无总量上限，HTTP preview/response无全局字节预算，真实大vault和代理大body仍未验收。
- C128-B5：检测走local proxy不等于权限/PII总链验证通过，instance/path/filter可信度与真实配置需要独立验收，不夹带修复。

本次staged Markdown/JSON限定diff check exit0；完整check exit2，仅首次沙箱失败日志第5行`Backtrace:`后的原始尾随空格，保留日志与SHA，不伪称所有diff check通过。

真实连接/凭据/录制/音频、App/CLI实际运行、目标平台、崩溃断电/并发/OS授权以及完整DB/权限/PII链均未执行。所有线索只登记，不在结构调查顺手修。043原生blocked保持。