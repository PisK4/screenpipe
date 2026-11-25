<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C130：Workflows证据归一与载荷职责复核

## 范围、版本与结构结论

2026-11-26，`crates/screenpipe-core/src/workflows/mod.rs`，1814行，blob=`036f2866869267043f02171454b89bbd3ce1e07b`。主线程完整读取根实现/6测试，以及evidence、timing、pipeline、workspace、model_choice五个已有实现文件/33测试；另读媒体integration test和两生产caller的消费/发布主路径。

**reviewed + keep**：既有证据验证/引用解析/时间验证/持久handoff/模型选择已存在内部Module；本轮不为根文件规模再加包装层。此结论并非“没有可拆职责”：根中measured-time载荷有单独消费范围和自然内部seam，下面明确保留其可文件化空间与代价。未发现要求改变当前外部Interface、重复领域规则或状态owner的实证；不夹带归一化/质量策略修改。候选acceptance仍not-run，40项窄合成不替代真实发布链。

实际调查/测试cwd为044 worktree，干净HEAD=`a1331d045786c303c4f43dbcf0a8fa6515ee6281`；6个实现文件、媒体测试、App runtime/engine catalog caller、pipe精确agent resolver及manifest/lock/config共15路径与主线`84441254e2b86b8c1893fc911b2cf0f66d70d8e2`逐字相同。静态适用范围不冒称主checkout或App实跑。

## 已有职责与Interface

根文件`:4–237`提供RecorderEndpoint、EvidenceCatalog与point/meeting记录；`:239–1004`提供helper、evidence/procedure/sequence/analysis归一；`:1007–1267`是measured-time载荷；`:1269–1508`是截图身份压实/质量；`:1510–1584`是work profile投影。五个子文件不是新建议，当前已存在：model_choice/pipeline/workspace在开头声明，evidence/timing在末尾1586–1587声明。没有将整个workflows目录或App runtime也当成本候选已完整审计。

- EvidenceCatalog::from_daily从apps/windows/snippets/key_texts/meetings构造实际观察索引，坏时间/空内容跳过，detail1200字符、speaker/app180、meeting title400；去重key是时间/app/detail，meeting结束需晚于开始。frames由后续source读取填入；不是从模型payload自动信任frame。
- resolve要求精确timestamp与非空case-insensitive app；canonical_app来自已有观察。meeting_minutes取起点±3s、app匹配的真实meeting范围，限制1..480分钟；elapsed/会议测量不是活跃工时估算。
- clean_evidence用catalog原文替代模型detail；procedure只接5种kind、精确timestamp/app和非audio/meeting原文quote，空白折叠包含但不改词序/标点，最多12项。该检查是可追溯性，不是语义证明（根`:467–529`注释已明说）。
- ordered_capture_sequence须每stage一个实际non-audio source、时间严格递增，不能用最近时间/同日推断。重复引用不消耗其frame，可支持多step但不制造第二occurrence。
- normalize_analysis（`:582–1004`）缺workflows数组报错；最多30workflow、20stage、12bottleneck。detailed合同evidenceVersion>=2要求title/description/至少两stage及字段，报可修复字段错并含“No workflow was saved”；legacy可跳不合格项且要求跨日直接证据。详细合同单日可candidate、有limitations，不以缺recurrence删候选。
- procedure引用与显式screenshot对应来源可超出前4个补充display ref，保留真正被引用的source；模型duration/active/waiting/quality数字不直接成为测量事实。输出evidenceVersion为3或legacy1，timing交已有timing Module验证；原quote/来源失败不能因结构重构变宽。
- 归一结果按原有evidence*days*confidence排序、去同title/同evidence集合重叠并重排rank，quality原strong/good/limited规则不改。空结果保留原错误文字，不将分级当安全保证。

## source、timing、workspace等实际owner

`evidence.rs`的resolve_references收集stage/workflow citation与timing端点，限定活动range，按(timestamp,app)去重；**MAX_SOURCE_READS=240**超限明确错误，不静默截断。请求精确1ms/search，`content_type=all/include_frames=false/limit=100`，并发**HISTORY_QUERY_CONCURRENCY=2**；每请求20s，响应pagination total>100拒绝。原文source type只接受OCR/UI/Accessibility/Parsed/Audio，精确时间/app，文本最多32000字符。新source读取替换相同identity的旧catalog点，缺失/撤销不因旧sample残留而保留。503/504/429/408等暂不可用与403拒绝的retryable不同；来源地址与credential由caller传入，函数自身并不限制endpoint一定loopback。

`timing.rs`要求1..30不重叠正向run，每端点精确screen/parsed时间/app/12..1200字符quote和summary，算mean/min/max elapsed；没有timingRuns即null，不从模型total或稀疏时间差制造active duration。

`workspace.rs`用catalog内revision/cycle/drafts/receipts封装handoff状态；expected_revision、assignment/status/role检查在内部，单draft最多30history、200draft/2MB，checkpoint最多8000字符且不代表完成。pause保draft且挡late write；暂不可用publication guard不能被当拒绝依据，成功receipt与catalog原子同存是route的写责任；这些函数改Value本身不是落盘事务。validate_publication检查workflow/stage/procedure数量不被静默丢失，不能说证明原文语义或与归一结果全字段逐字相同。

`pipeline.rs`保持5task顺序、本地rollout默认开；识别真实task文件、从该temp/config目录读permissions，api_base只允许http loopback，带pipe_token且15s。completion必须revision前进且applied_input_revision消费已知输入，不把assistant声称saved当持久证据。无model调用。

`model_choice.rs`读取调用方base的workflows-model.json；精确agent解析，private/intelligent/坏配置明确拒绝，绝不托管fallback或重建默认云agent。生产selected_provider会读真实default data dir；本轮测试只调用temp base的read_provider，不访问真实store或secret。

## 两生产caller的真实消费范围

1. App `src-tauri/src/workflows_runtime.rs`：RecorderEndpoint/auth（`:119–142,363,421,531,543`）、clipped/string_list（compact/prompt）、EvidenceCatalog::from_daily与evidence::resolve_references（`:1031–1074`）、normalize_analysis/screenshot quality/analysis quality/profile（`:1127–1174`）和MeasuredTimeRow/measured_time_rows_payload/time_profile（`:603–634,1127,1153`）。入口先选择配置agent/recorder，App自身管理真实模型、history查询/截图、120s总source timeout等，未在本轮运行。
2. engine `routes/workflow_catalog.rs`：context调用work_profile_payload、stage_screenshots（`:87–126`）；persist前调用discard_screenshot_pixels（`:241–242`）；commit验证引source（`:387–417`）→normalize_updates（`:418,553–557`）→workspace publication数量保护（仅workspace_revision存在时`:420–423`）→frame identity/screenshot quality→writer锁内重读revision/token/workspace/pipeline→reconcile/persist（`:438–547`）。它**不调用measured-time载荷组**，不是两caller都用满整个根Interface。
3. 其他直接消费：workflow_edits/workflows路由压实截图；workflows读取stage_screenshots；model_choice/pipeline/workspace各有自己的pipe/UI消费。根pub use via glob没有证明所有函数全被实际调用，本次按symbol搜索区分。

### measured-time自然seam与保留代价

MeasuredTimeRow/empty_time_dimension/is_system_application_noise/measured_time_rows/payload/category_dimension/profile（根`:1007–1267`）是纯函数组，唯一外部生产消费在App runtime；profile内部依赖category/empty，engine无消费。未来做私有time-profile文件并由原路径直接re-export可以保Interface、移动真实Implementation，并非天然shallow，也不需要第二caller才能改善内部导航。

本轮选择先保留，依据不是“单caller禁止抽取”，而是尚未看到该组与另处重复测量规则、共享状态泄漏或当前变更跨多owner的直接证据；外部Interface较宽仍是代价，文件化本身未解决约束/验证owner。该组App native测试当前未跑，不能通过移测试假装native门禁解除。

规则原样记录：按app/window忽略大小写聚合正有限minutes、排固定系统UI列表，按总分钟缩放，floor后按顺序每行+1分配余数，再截240行、赋t001等id；类别最多16，row只能归一次，分钟来自真实row而非模型数字，projects/people/companies未知保持空。**截240后不能声称所有原始row分钟仍完整守恒**；排序并列/舍入/截断/total=0等为保留边界，不顺手修。

## 媒体、quality和profile保护

- discard_screenshot_pixels递归，只清正frameId+string timestamp+存在dataUrl的对象，保旧字段空串、capture identity、userCorrection和无关dataUrl；它不是任意base64/敏感内容清理器，递归资源深度未单独给硬预算。
- screenshot_frame_ids保合法正ID、列表顺序与legacy单ID，去重；stage_screenshots合并两代字段、按frame去重。quality截图不足只降原grade，不提升虚假grade；整体quality还依capture coverage/parsed/frame/days等，警告保留。
- work_profile_payload只处理object，限制各文本/KPI/hours字段、空无意义时None；这是长度和字段投影，不是PII detector。profile进入App模型prompt或engine context必须遵守caller授权，不能由截断推导隐私安全。

## Depth / Locality / deletion test

共享normalize/source/procedure/quality规则通过同一core Interface被App与engine消费，删除能力后这些可信来源与不造duration知识须回流两边，depth与locality有实际价值。pipeline/workspace/evidence/timing/model_choice已有内部seam；不再造泛型validator或空转发。根文件仍大且公开helper多、JSON Interface需要了解完整合同、媒体/quality/measured/profile几个位置需跳读，是明确保留代价；keep不是永久拒绝内部文件化或已完成全部安全审计。

## 实际合成验证

[c130-local-checks.log](c130-local-checks.log)SHA256=`d3ff1b32834fd072214ef18eac93636cae8761d48c1e943d6fa24dde8615fa50`；实际044干净a133，stable1.98，CARGO_NET_OFFLINE=true，CARGO_TARGET_DIR仅复用043缓存。沙箱限出网只放loopback，不限fixture唯一端口；目标测试事先亲读，source fake HTTP只绑127.0.0.1:0、pipeline wiremock与model配置均合成temp，无真实3030/recordings/keychain/Provider。

```sh
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound) (allow network-outbound (remote ip "localhost:*"))' cargo test --offline --locked -p screenpipe-core --lib workflows:: -- --test-threads=1
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound) (allow network-outbound (remote ip "localhost:*"))' cargo test --offline --locked -p screenpipe-core --test workflow_media_storage -- --test-threads=1
```

均exit0：**39 lib + 1媒体 = 40项通过**，0failed/ignored。lib为evidence6、model_choice2、pipeline4、根quote6、timing5、workspace16；此次lib复用既有已编译产物（Finished0.23s，无Compiling），但39项确实执行0.03s。媒体目标实际重新编译4.51s、执行0.02s，不能统称两目标全部重建。保留block v0.1.6 warning；运行后044仍clean。

未运行App runtime的analysis_quality/measured_time原生测试、engine workflow_catalog_contract_test、真实Pi/recorder/发布/restart链；现有40项没有覆盖根中每个public函数，尤其measured_time/profile仅有App测试时不能声称已验证。

## 保留线索

- C130-B1：quote空白折叠包含是traceability而非语义判断，publication数量检查与时序证据也不是完整内容正确性证明。
- C130-B2：measured-time单独消费seam与舍入/并列/截240/零总量、大catalog CPU/内存预算保留；缺core专项测试不以App未运行测试填passed。
- C130-B3：递归JSON压实只改指定capture形状，深嵌套/巨对象和其余dataUrl面未全面验证。
- C130-B4：profile/原始snippet/meta与RecorderEndpoint携key是受信caller输入，长度限制/无模型调用不代表完整PII/外发/redirect鉴权链安全。
- C130-B5：engine与App字段准入/empty proposal/validate_publication策略不同，原文件化不应偷偷统一；workspace Value在某些late-error分支可能已变，真正原子持久/恢复要由route调用方式证明，本轮仅静态接线。

本轮只做有证据的结构调查，不更改业务、Provider选择、已有fallback/错误文案/旧路径，不运行原生替代命令；043仍blocked，不宣称整轮完成。
