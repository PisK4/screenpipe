<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C209–C214 semantic职责复核与044集成

## 基线、证据与结论强度

日期：2026-11-26。调查始于总控`f7e8b0ad59ad2e00a3ce405d9f072ffa93f50967`，对应当时主线`d8ec4486da76568522231104c291e06afc9d12e1`；六文件原blob与queue记录一致，hash相同只说明版本，不代替下述职责审阅。

主线程亲读messaging/catalog/web_content全部Implementation及相关测试、parsers/mod、registry、validation、model的完整Interface；沿FamilyParser/EditorFamilyParser、engine semantic_worker和DB identity caller复核。C211–C213由只读调查者全文读生产/测试，主线程亲读每文件manifest/parse、主要fallback/identity/属性使用及测试入口，核实下述承重合同；不声称主线程对后三文件逐字逐分支全文审计。

**结构结论**：C209/C211/C212/C213保留深Module；C210/C214保留parser/目录本体，仅将二者之间的分类知识反向依赖由有界044修正，因而两项记refactor而非把六项全部keep。所有静态keep都不代表完整功能/平台/安全验收。

### 当前与历史版本

| 项目 | 调查前blob | 本次结果 |
|---|---|---|
| C209 messaging.rs | `8c1f61b2830a7a3c45079802d4e840023d1e9a48` | 未改 |
| C210 parsers/catalog.rs | `63ef175c790aa08f38e1202c7cc67e67a1895301` | 044加入唯一分类常量并替换两引用 |
| C211 parsers/chatgpt.rs | `54eeb78d88566702d2534513d5a01aaf3ca73dd4` | 未改 |
| C212 parsers/claude.rs | `384f6defabd04233aef45ea386bf090f1fff3634` | 未改 |
| C213 parsers/native_macos.rs | `542d33369e8edbb3534aaa8d00f8a336287deb3a` | 未改 |
| C214 parsers/web_content.rs | `2123f85310ecfdaad59ddddcd7bf19c76d95361e` | 044仅移除原IDS定义 |

下文行号除044当前归属外均针对调查前d8ec基线，路径默认`crates/screenpipe-semantic/src/`。

## 共同Interface、状态与错误归属

- `model.rs:254–320`：SemanticParser为Send+Sync，manifest/parse；输入是已捕获的SemanticTree及显式capture时间/offset/locale/app/hash，禁止网络、文件、DB、时钟或process I/O。Handled/Empty/NotHandled互不替代。
- `registry.rs:84–145,162–210`：注册编译URL并校验manifest，按App scope、版本特定、priority、id排序；最多4候选；合并required attributes形成capture plan。Handled/Empty停止；Err和NotHandled继续；耗尽保留generic accessibility，不抹原始捕获。
- `validation.rs:9–26,70–140`：默认256条/64KiB文本/每条32 source nodes及32 metadata；校验local id/key、唯一性、父引用/环、source存在和预算。`model.rs:298–319`另查declared kinds，失败整次candidate不能入库，不仅丢超额字段。
- `crates/screenpipe-engine/src/semantic_worker.rs:76–91,214–280,284–397`：持久帧之后进入单pending watch队列，替换旧job不等待parser/DB；registry构建一次；只对Validated Handled store，经现有DB writer。Empty/NotHandled不store。cache/attachment/flush由worker拥有，不移进parser。
- 同文件`:400–480`按redact_pii清洗text/value/help/url等，parser本身不脱敏。OS授权、暂停/窗口过滤、PII释放及capture持久化仍在上游，不因parser静态keep宣称安全；DB的单writer不改。

## C209 — messaging：keep

**Implementation/Interface**：`messaging.rs:24–281`集中跨app时间、身份规则，`:283–425`为保守exact identifier/person解析，`:434–728`为私有归一/regex/hash。public符号由`lib.rs:29–34`再导出，属于现有Interface，不擅自删除。

时间顺序为显式capture有效性→相对时长→显式日期→offset必需的相对日/weekday/clock-only；无offset本地时间返回missing_context，不猜系统时区。locale只消歧numeric日期，raw label与status保留。身份为安全native id→有actor/time/body形状的derived fingerprint（含duplicate ordinal）→parse position ephemeral，不能将短相同消息合并为稳定实体。person只认email/E164/native exact键，不用display name跨source join；上限4096是identifier-person插入对计数，不假称所有输入字节内存上界，256字节由构造函数验证但公开enum仍可直接构造。

**caller**：`parsers/families.rs:233–264`、`native_macos.rs:952–975`调用apply_message_time/identity；**DB存在生产caller**：`crates/screenpipe-db/src/db/semantic.rs:10,1165–1168`用normalize_email/e164区分actor是否按conversation scope。PersonResolver/PersonRecord/PersonIdentifier全仓搜索仅lib再导出与自身测试消费，未将其余normalizer误说成无消费。

**Depth/Locality/deletion test**：跨family/native/DB共享时间和身份规则，删除后知识会散回这些caller；不以868行拆成转发文件。时间与身份/person虽能在内部文件化，但无当前caller减负或独立变化收益；保留代价是public面比生产消费面大、多语种解析和time/identity变更需联合审阅。保留现有Interface，不借keep裁剪导出。

**验证/限制**：unit在`:730–868`，integration为tests/messaging_contract.rs的静态locale/drift matrix。运行与未覆盖项见下方，不将有限合成测试外推极值日期/所有locale/人实体join安全。

## C210 — catalog：本体保持，分类seam由044 refactor

**Implementation/Interface**：`catalog.rs:23–703`是AppFamily/BuiltinAppProfile及60目标元数据，`:728–817`提供profiles、按family排除、app identity匹配和family manifest。app_id/executable大小写不敏感；URL必须marker预筛再anchored RegexSet匹配，marker不是可信来源证明。表顺序与PROFILE_URL_PATTERNS索引对齐，不重排表或缩减字段。

**caller/owner**：parsers/mod再导出builtin_app_profiles/AppFamily/BuiltinAppProfile；FamilyParser与EditorFamilyParser经profile_for/manifest_for_family消费；WebContentParser::new取同profile URL patterns。registry负责排序/错误，worker负责persist/PII；catalog无用户状态/I/O。

**原seam问题**：`:740,753`反向引用`web_content::IDS`，同时web_content.rs:26读取catalog，mod.rs:26消费相同列表注册。分类本来约束所有候选而不是某个parser的提取算法，收归catalog是最小知识归属修正。

**Depth/Locality/deletion test**：表与匹配/manifest保持同owner；删除catalog会把identity、URL与family分类复制到多个parser。约650行声明表不是拆分缺陷；保留代价为表/index耦合与alias审阅。044只移四ID，不给60profile加新字段、不造classifier Module。

## C214 — web_content：解析保持，分类seam由044 refactor

**Implementation/Interface**：仅父模块可见WebContentParser::new与SemanticParser；`:25–54`从catalog建立专用manifest，`:115–347`在明确GitHub/GitLab/HN/Wikipedia结构内解析。public阅读ID只注册专用候选，缺结构/草稿NotHandled，catalog明确排除family，不以generic Markdown接管。

资源为共享32KiB body、最多64 posts，截断守UTF-8字符边界；title/author/native id分别限额，source_nodes仍须通过公共32上限（parser内部限制不是可保证validation一定通过）。HN canonical保留item id而去后续tracking/fragment，其它去query/fragment；不改现存URL规则或稳定/ephemeral身份。

私有helper包含平台结构差异：HN sibling header/Windows numeric toggle，GitHub配对permalink/edit-form和Windows aggregate内容，GitLab title/sidebar界定description，Wikipedia body及table轴去重。顺序决定正文/actor归属，不能按helper长度通用化。`append_flat_*`与普通post共享budget，不能拆开后分别获得额外额度。

**Depth/Locality/deletion test**：窄parse背后隐藏reading DOM、draft/chrome排除、归属、canonical身份与共享预算；删此Module会回流FamilyParser并放宽family所需规则。917行纯生产、platform分支与重复遍历是保留代价；本轮没有证据支持拆成公共parser/helper层。044只挪分类定义，其余逐字不动，保留复杂度但修掉知识环。

## C211 — ChatGPT：keep（主线程承重复核）

`chatgpt.rs:24–45`单manifest；`:60–116`固定actor-delimited→Windows variant/landing→macOS landing→NotHandled顺序，title/header/identity同owner。Conversation首项；message为parse-run scoped，最多128消息、48KiB body；actor仅明确user/ChatGPT证据，不从任意文本推断。

caller为parsers/mod.rs:29注册、public ChatGptParser导出及registry/worker；unit文件`:627–872`，integration为family_parsers与persisted_tree_regressions，均只建树/静态JSON。删除会把启发式回流family或丢识别能力；保留收益是actor/标题/草稿/控制文本局部化。代价为平台启发式与单链fallback仍需联合阅读，Windows属性声明风险未修。

## C212 — Claude：keep（主线程承重复核）

`claude.rs:40–64`manifest；`:80–149`顺序为DOM marker→accessible heading→sr announcement→Code surface→Design→shell Empty→NotHandled；Code surface放宽single actor，标题种子/status/metadata一起保存。`:601–622,628–667`要求user+assistant，announcement在visible assistant body不可得时保留remainder；不能更换顺序或把Empty等同NotHandled。

caller为parsers/mod.rs:30与public ClaudeParser，registry/worker同上。多surface共享标题/identity与回退链，不拆成公共Interface；删除会把互相依赖的判定知识推回caller。保留代价是Code/Design/消息/Empty共处且部分分支无专用fixture。tests/claude_obsidian_parsers.rs有DOM/heading/Code/Design与负例；测试fixture本身存在不等于它被运行引用。

## C213 — native_macos：keep（主线程承重复核）

`native_macos.rs:80–190`生成13个macOS-only manifest，`:192–218`单Interface分派；消息路径共享MessageData、body预算、time/native-id/direction与几何判定。13目标为Calendar/Discord/Gemini/Mail/Messages/Todo/Notes/OmniFocus/Pages/Slack/TextEdit/WhatsApp/Word；不是13个运行service。Messages额外声明Frame属性，保留manifest版本差异。

主线程核对`:902–981`消息父关系、全局body截断、同app/title/native/derived/ephemeral身份顺序与source；`:1148–1206`native identifier和direction；`:220–232`缺marker NotHandled/空body Empty等。工厂仅parsers/mod.rs:32–34注册，类型没有外部再导出。OS/权限/PII不由此owner决定。

删除会使13种App结构及共享消息规则回流family/注册caller。私有按App文件化可能改善定位，但当前无caller减负或规则外泄证据，不为1399行强制拆分；保留代价为新增App需理解共享helper与不同NotHandled/Empty规则。tests/native_macos_parsers及persisted Mail/messaging漂移提供合成覆盖，不证明真实AX树性能或所有分支。

## 行为线索：独立登记，不修、不算确认缺陷

1. **SEM-01**：ChatGPT manifest只声明Title/Description/Value/Children（chatgpt.rs:35–40），Windows path实际读classes/identifier（:328–336,359–365）。属性消费合同有待端到端核实，不在044修改manifest/version。
2. **SEM-02**：`claude_windows_announcements.json`的文件名全仓文本搜索未发现测试/eval显式引用；不能仅以该fixture存在宣称公告路径通过。动态命名加载未完整排除；保持“未找到明确引用”，不是绝对证明不可达。
3. **SEM-03**：claude_shell（claude.rs:550–568）只据WebArea标题可回Empty；drift/open会话影响及公告URL key seed（:111–115）/remainder fallback未确认期望合同，不夹带修复。
4. **SEM-04**：native id heuristic可接受含message/msg与数字的字符串（native_macos.rs:1158–1176），通用message-42的跨capture稳定性待验证；共享identity过滤不是实机证明。
5. **SEM-05**：web_content新添列表ID若没有match实现会NotHandled且被family排除；当前四ID均有实现，属于未来维护风险，不把假设新值作为当前bug。
6. **SEM-06**：flat web content可能累计超过每条32 source nodes而被validation整次拒绝；现有body预算不等于source预算。尚未合成复现/确定行为需求，不改上限。

## 实际验证与集成

### 调查前基线四组

实际cwd为043干净worktree、HEAD=`857b55397cfd755da30bb3e164c79350a02db99f`；semantic全体受管文件加根manifest/lock/config与总控逐字一致，未把依赖等价当测试。stable1.98，CARGO_NET_OFFLINE=true，`sandbox-exec`禁外网：

```sh
cargo test --offline --locked -p screenpipe-semantic \
  --test builtin_catalog --test messaging_contract --test web_content \
  --test parser_robustness -- --test-threads=1
```

exit0，5+4+21+3=**33项**。原始[semantic-local-checks.log](semantic-local-checks.log)，SHA256=`9d5d1ce6f70e01905c62a508eb9638cac7c7b52e73132ffab8913af14cce6a66`。保留block0.1.6 future-incompat warning和末尾空行，日志未清理。无真实网站请求；URL为fixture文本，tokenizer在禁网环境执行。

### 044真实切片

从当时最新Master-2 d8ec独立worktree创建，T001=`1f99a6e1ced6b56c10166270581265445930197c`（原产品6项catalog），T002=`a1331d045786c303c4f43dbcf0a8fa6515ee6281`（三文件最小迁移+六组**69项**）。运行cwd是044，CARGO_TARGET_DIR复用043仅缓存，日志显示044源码重编译。完整spec/命令/raw日志/失败限制与固定原文assert见Git提交a133的`specs/044-semantic-reading-classification/acceptance.md`，不得把043历史33项冒充改后通过。

已本地no-ff合入`Master-2@66e3ad351aded157f4e97241fcfe5f9654cb54fe`，合并后clean，完整tree=`3aca427eb674f80977525af4fd2bce9ffcd223aa`与被测044提交一致；17路径限于3产品+1测试+本规格。未在主checkout重跑，这是一致tree证据，不冒称主checkout运行验收。C210/C214两候选共用一个044切片，不新增候选、不重排240项。

### 专用parser补充测试

2026-11-26本地，在044干净提交`a1331d045786c303c4f43dbcf0a8fa6515ee6281`从本worktree运行，实际cwd/HEAD/开始status及三条exit标记一并写入日志。环境PATH为本机stable1.98、CARGO_NET_OFFLINE=true、CARGO_TARGET_DIR指向043现有target；每条均外裹同一`/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)'`：

```sh
cargo test --offline --locked -p screenpipe-semantic --lib messaging::tests:: -- --test-threads=1
cargo test --offline --locked -p screenpipe-semantic --lib parsers::chatgpt::tests:: -- --test-threads=1
cargo test --offline --locked -p screenpipe-semantic --test native_macos_parsers --test claude_obsidian_parsers --test persisted_tree_regressions -- --test-threads=1
```

全部exit0，**6 messaging + 4 ChatGPT unit + 13 Claude/Obsidian + 11 native + 13 persisted = 47项**；只称整个三组fixture通过，不把13条Claude/Obsidian全部算Claude。来源为仓库静态fixture/内存树，没有读取当前用户录制；persisted命名是测试输入格式，不是本次真实数据查询。日志显示044源码编译，`block v0.1.6` future-incompat warning原样保留。

[semantic-specialized-checks.log](semantic-specialized-checks.log)，SHA256=`392cbafb4d0ccf8ae288b237a2d64f6f1b0f2173dfcbefddbc4733e9d895bb2f`。候选C209/C211/C212/C213整体acceptance仍not-run；47窄测不替代全量安全/目标平台或每条行为线索验证。

## 未执行与边界

本次总控限定Markdown/JSON staged diff check exit0；完整check exit2，仅semantic-local-checks.log第82行末尾空行。raw日志与SHA保留，不把限定检查表述为全部检查通过。

无真实录制/凭据、实时采集/网站/模型、OS授权/跨平台实机、完整DB/PII发布或用户App安装。043必需原生验收仍blocked。静态reviewed、合成通过和本地集成各为不同维度，不宣布整轮完成。
