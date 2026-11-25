<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C113：IMAP只读协议职责复核

## 版本、范围与结论

2026-11-26，候选`crates/screenpipe-connect/src/connections/imap.rs`，805行，blob=`6b3ed4adec27e00cf8b487f5bf51df921af1d2c8`。主线程完整读取本体、9项unit和5项net_tests，跟踪注册、context、凭据owner、engine三条读取路由和C128消费链。

**reviewed + keep**。协议连接/只读选择/请求/解析/清理与每操作deadline同一Module；凭据持久化与HTTP鉴权/参数准入在既有caller。没有因行数拆分、收窄public或夹带行为修复。候选整体acceptance保留not-run，合成协议检查不代表真实邮箱、TLS平台或完整权限/隐私验收。

调查/测试cwd为044 worktree，干净HEAD=`a1331d045786c303c4f43dbcf0a8fa6515ee6281`；本体、connections mod、engine connections_api、C128 watcher、crate/root manifests、lock/config/toolchain共9路径与当时主线`35d52dd644e54431e908d3129b9c0f3318cda14f`逐字相同。静态匹配只是测试版本适用证据，不是主checkout实跑。

## 完整Interface与caller

- `Imap`实现Integration（`:96–123`），在`connections/mod.rs:393–400`的all_integrations注册。def公开id/4字段（host/port/username/password），仅password标secret；context_note是固定端点说明，不包含输入凭据。ConnectionManager::test（mod.rs:833–837）调实际Integration::test；此路径open_session→EXAMINE INBOX→best-effort logout，不发送邮件或SELECT写会话。
- 公开函数是open_session、list_messages、get_message、list_mailboxes（`:180,280,378,429`）。outer读取函数每次建session，保留主操作Result，随后quiet_logout；open失败则直接错误，不存在可cleanup的成功session。public open_session本身把session控制交caller，不能把它的类型可见性当成禁止外部发写命令的沙箱。
- engine `connections_api.rs:1657–1741`先从ConnectionManager读取imap凭据，缺配置401 auth_required，加载错500；messages默认20、clamp1..100，mailbox默认INBOX；UID由Path<u32>限制；成功包messages/mailboxes，single message直接返回对象，协议错误500。HTTP路由整体鉴权由外层负责，本次未穷尽中间件，不把特定route凭据检查当完整访问控制。
- C128 `connection_triggers.rs:579–592`实际GET `/connections/imap/messages`，传mailbox和limit100，读UID元数据建立watermark。它是跨候选生产消费链，不得因只查Rust直接引用而写成无生产caller。
- Credential owner在connections/mod.rs:703–718，get_credentials委托instance=None读取既有store；imap本身不保存/更新secret。context生成（mod.rs:975–1008）采用静态context_note而非凭据值；不据此声称所有日志/错误/外部caller均零泄漏。

## Implementation、顺序与错误合同

1. `open_session`（`:180–222`）：require_str只拒缺失/非string，host/username trim，port解析失败回退993，password删空格与连字符。它不显式拒所有空string；不借调查改用户配置语义。
2. TCP connect→加载系统root certificates→显式ring CryptoProvider→safe default TLS versions→ServerName→implicit TLS handshake→LOGIN。没有不验证证书的回退、STARTTLS或明文生产连接；读取系统证书不等于读取真实邮件/凭据。证书加载失败情况没有额外策略修复。
3. `bounded`（`:41–54`）：生产connect/TLS各10s、LOGIN/EXAMINE/SEARCH/FETCH/LIST/LOGOUT各30s；test构建各2s。它是每个网络操作的deadline，**不是总请求30s保证**；串联/清理可累加，系统证书加载与MIME CPU解析不被这些async timeout单独限制。
4. EXAMINE（`:131–145`）是只读选择，mailbox由async-imap验证；quiet_logout（`:148–156`）限时且忽略清理错误，不覆盖已取得主Result。错误信息带具体步骤，LOGIN按provider语句转友好提示；fallback原始server error是否含敏感信息仍需审查。
5. `quoted_search_phrase`（`:261–276`）将用户phrase置单个双引号串，转义quote/backslash、丢弃control，Unicode普通文字保留；query原本trim非空才search，可能丢control后空也保留此语义。不是SQL/regex，不让CRLF构造独立协议命令。
6. `list_messages_in`（`:292–374`）先EXAMINE；query支路UID SEARCH TEXT→收全结果→sort/reverse/take limit→UID FETCH，空结果空列表；无query从selected.exists取最后limit个sequence；只取UID/INTERNALDATE/RFC822.HEADER，date缺省用internal_date，最终reverse为newest-first。直接public函数不clamp caller limit，HTTP caller才clamp。
7. `get_message_in`（`:385–426`）EXAMINE→UID BODY.PEEK[]→首条，缺message/body或MIME parse错误明确返回；body_text(0)作为完整body，snippet前200字符，address/subject/date与id平面输出。没有attachment下载/发送，也没有对body做PII或总大小截断。
8. `list_mailboxes`（`:429–444`）LIST空reference和*收全；header/address helper（`:447–457,788–805`）按mail_parser解RFC2047，缺地址null，多个地址拼逗号；不为少量helper造adapter。

## 状态、资源、权限和隐私owner

协议session由每次请求拥有，无全局连接池/缓存/后台任务；失败drop socket，成功或主操作失败后best-effort logout。Integration test不启调度器，不写录制DB；生产调用真实remote只由用户配置触发，未改授权或采集路径。

EXAMINE与PEEK保护这些读取函数不改已读标记，但不代表允许任意IMAP命令、未验证的主机或下游LLM安全。协议层处理credential map而非发给模型；邮件正文和头本来是输出能力，路由权限、连接secret storage和下游PII使用另有owner。没有沿C113变更C128的UID游标/账户语义。

真实负载是一台本地App/engine的按需请求与30s watcher；每次建TLS会话。limit限制条数但UID SEARCH集合、headers/body/LIST字节仍可大；网络timeout不能证明所有内存/CPU有界，不声称对恶意server穷尽防御。

## Depth / Locality / deletion test

现有少量读取函数把TLS/provider错误、只读选择、注入转义、消息选择、MIME归一与清理隐藏给三个engine caller及Integration test。删除此Module会把这些知识推回route/test或丢失功能，depth成立；caller不需要自行发IMAP或学习session cleanup。

文件中两段测试与私有泛型session helper使真实协议流可接fake TCP Adapter，生产仍TLS；这是真实测试seam而非新造抽象。按网络/解析私有文件化可行，但当前未见重复规则、跨caller状态漂移或职责外泄需要修正；保持的代价是805行需同时读协议与MIME/错误处理，public open_session能力较宽，读取限额/PII约束部分在caller。未用减行或文件数作质量证明。

## 实际验证

[c113-local-checks.log](c113-local-checks.log)SHA256=`0e5e81af12c54589f10479495f352e935767047e523a837392c56820c4813633`；含actual cwd/HEAD/退出码。044工作树干净，stable1.98，CARGO_NET_OFFLINE=true；CARGO_TARGET_DIR指043仅复用缓存，不把043产品当此次被测源。命令：

```sh
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound) (allow network-outbound (remote ip "localhost:*"))' cargo test --offline --locked -p screenpipe-connect --lib connections::imap:: -- --test-threads=1
```

**exit0，14 passed，0failed/ignored**；编译18.41s、测试4.13s，保留block v0.1.6 future-incompat warning。9 unit覆盖登录错误、注册字段、phrase转义/control/Unicode、headers；5 fake-server测试只绑定127.0.0.1:0，覆盖silent server超时、FETCH停滞、搜索/mailbox注入拒绝、EXAMINE非SELECT。

边界：silent open_session测试实际在plain TCP silent listener上触发TLS握手deadline，不证明成功TLS后greeting停滞的独立分支；fake_session其余测试是明文loopback协议，不是生产明文fallback。不加载真实secret、keychain、邮箱或模型，不连接真实3030/第三方；loopback沙箱不限到fixture唯一端口，不夸大为全系统网络隔离。测试名中的“no_context_leak”只断言password secret/context_note存在，未以真实凭据端到端证明无泄漏。

## 保留线索与未执行

- C113-B1：无query的sequence区间依赖selected.exists，期间expunge/插入的准确行为和UIDVALIDITY未做真实provider/并发验收；C128的UID生命周期是另一个使用面。
- C113-B2：UID SEARCH收全排序、完整body/MIME/headers/LIST没有字节/总量上限；直接函数limit=0/极大值与HTTP clamp有差别，只登记不改。
- C113-B3：每次加载system roots与TLS会话；provider错误回显/密码归一化、证书失败及真实TLS/账号组合未验收。
- C113-B4：Module不做PII过滤，真实邮件→HTTP→agent的访问控制、输出体量与privacy策略需要独立合同，不把只读称为无敏感数据。

结构keep不等于全安全审计或产品运行passed。Windows/Linux、真实邮箱/证书/认证、socket取消清理、复杂MIME/超大消息与完整鉴权/PII链均not-run，本轮不修行为线索，不增加依赖、包装层或平台选项。
