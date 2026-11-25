<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C132：活动账本持久化职责复核

## 版本与结论

2026-11-26。候选`crates/screenpipe-db/src/db/activity_ledger.rs`，1137行，blob=`5766b3b5d149d2e16546012a3ada1e1f3c1b35f9`。主线程完整读取生产与5项内嵌测试，并跟踪engine生成、路由、受保护读、单writer事务、schema级删除与隐私撤销合同。

**结构结论：reviewed + keep**。观察解释在engine，原子持久化在DB，释放策略在privacy_release，HTTP响应投影在route；已有真实跨crate Interface，不需要为行数新增seam。无产品源码或既有migration改动；候选整体验收仍not-run，不由局部合成验证推导完整持久化或隐私安全。

调查/运行cwd为044 worktree，干净HEAD=`a1331d045786c303c4f43dbcf0a8fa6515ee6281`；本体、事务/setup/privacy、3个ledger migration、redact隐私测试、engine生成/route及manifest/lock/config共17路径与当时主线`edeb2c01a961c247af9e27dcec6f53bf15d31ad8`逐字相同。这只是证据版本适用范围，不冒称主checkout实跑。

## Module / Interface / Implementation

DB提供观察流、producer watermark、reconcile/checked reconcile、list五个方法（本体`:215–742`）和8种公开observation/draft/record类型（`:11–115`）。这些类型由db/mod.rs再导出，crate根公开部分类型；不是只有函数类型签名的Interface：caller还须先完成推导，构造根任务→子任务、合法source和稳定key，指定producer/range及隐私撤销代际。

- `load_activity_ledger_observations`（`:215–341`）并发执行3个范围查询：focused frame按10秒+上下文MIN(id)采样、5类UI event、至少8字符transcription对应的audio元数据。frame关联semantic取task/conversation/document/page优先有标题项。只返回元数据，不复制AX原树/typed text/音频正文；window/URL/element name等仍可能敏感，不能称无PII。
- 输入range按`[start,end)`，parse失败时间先映射UNIX_EPOCH再过滤；空白Option去空但保留原非空串。最终按时间、attention rank、source type/id排序；三查询不是同一读事务快照，不声称严格跨表时点一致。没有总行数LIMIT，采样不等于所有事件都有行数上限。
- `activity_ledger_last_reconciled_at`（`:343–358`）读producer watermark，坏RFC3339返回None。全仓仅发现自身测试消费，不因此删除公开能力。
- `reconcile_activity_ledger`（`:362–379`）是公开无expected_revocation兼容入口，委托checked的None；当前实际engine生产caller走`_checked`，不在结构调查顺手缩公开面。
- `list_activity_ledger`（`:612–742`）读相交interval，action/evidence按两个flag分别批量查并HashMap归组，不是每interval一次query；SQL错误原样返回，空interval立即空结果。无DB层31天限制；范围准入属于HTTP caller。

## 事务、幂等、恢复和资源owner

`reconcile_activity_ledger_checked`（`:383–610`）在一个`ImmediateTx`中：

1. 获取共同writer准入后，在任何删除之前校验`_privacy_policy.revocation`；expected不同返回Protocol，保留此前持久状态由未提交事务rollback保证。expected为None不校验，不能说所有caller都强制撤销检查。
2. 对跨range_start的旧段，删其suffix action/evidence，旧interval截短并final；删除该producer起点落在`[range_start,range_end)`的段。不全库清空，不为“历史重建”改migration。
3. 先无parent task后有parent task upsert；子task通过本批已建立task_ids找parent，不是通用任意深度topological sorter。`user_locked`保留任务parent/kind/title/app/confidence，但producer/updated仍更新（`:745–779`）。
4. 无效end<=start interval跳过；缺task返回Protocol。第一个有效重建段若在watermark后15s内且同task，就延长此前prefix；否则按全局unique interval_key upsert。key生成与producer隔离知识由engine承担，不宣称DB自动namespace。
5. actions按全局unique action_key upsert，evidence按(interval,source_type,id)冲突更新；missing action_key引用映射为None。confidence clamp到0..1，其他合法值受schema CHECK/FK约束，非全套Rust trust-boundary validator。
6. 最后更新producer watermark为range_end、清未锁且无interval/child的task，再commit。任一步失败不以部分SQL成功冒称reconcile成功。每action/evidence顺序SQL，真实大窗口writer持锁时长未测。

`db/setup.rs:1006–1125`的begin_immediate_with_retry取得共享write_semaphore、可选storage gate、write_pool并BEGIN IMMEDIATE；该semaphore在setup.rs:229来自`screenpipe_sqlite_coordinator::sqlite_write_lock`，并非新增第二writer。`ImmediateTx`（db/mod.rs:164–295）持permit/admission，commit失败记录hard fault；未提交drop时异步ROLLBACK持原permit直到完成，失败detach不把脏连接还pool。这里只复核接线，不将小数据ledger测试外推为整体coordinator/failpoint/崩溃断电验收。

schema（`20260817000000_create_activity_ledger.sql:9–143`）定义task/interval/action/evidence/state、约束、唯一键、FK和source deletion触发器。frame/UI/audio删除会去derived action/evidence，最后证据消失才去interval，未锁孤task递归清理。`20260818133000_activity_ledger_query_indexes.sql`为producer+range索引；已有`20260817160000_rebuild_activity_ledger_for_week_backfill.sql`是固定历史，只读取，不重写或重跑真实库。

## caller与隐私owner

- `crates/screenpipe-engine/src/activity_ledger.rs:26–58`的reconcile_range先读revocation，再activity_sources_ready，ready才取observation并build_ledger，最后checked写入。模型/网络不在此路径或writer内部；生成算法（`:140–225`）和task/interval/action stable_key（`:228–329,341–523`）留engine。
- 已有engine内部规则包括5分钟无观察段、音频支持近期visual而不复制transcript、literal pointer down排AX enrichment、URL query/opaque label清理。该规则不是DB职责，本次不归并“重复”的时间/key helper。
- `routes/activity_ledger.rs:121–195`验证range先后、history policy和31天上限，可refresh或只读；根据depth与include_artifacts选择actions/evidence，status区分privacy_processing/empty/ok。路由后续clamp/merge/sparse artifact与restricted evidence投影是HTTP Interface，不搬进DB。
- server.rs:586–590,633–634先取得protected_reads才装AppState；原内部DatabaseManager与消费者受保护Adapter不同。privacy_release.rs:791–915的受保护读池共享writer owner/semaphore，不是第二写池。
- privacy_release的SURFACES明确包括`activity_tasks`的title/app和`activity_actions`的summary/app（`:98–107`），未release时结构ID/时间保留、文本用privacy processing占位（`:824–841`）。interval/evidence不在这两个表清单或LOCAL_SURFACES；其title/action来自join到受保护task/action，artifact metadata来自source frame/UI join，source不可见时可为NULL，而不是把整个结构删除。没有凭这点断言隐私缺陷，也未顺手新增视图。
- `activity_sources_ready`（privacy_release.rs:932–955）仅在protected Adapter且text policy启用时检查范围内frame/input pending；不把此检查描述成所有source/derived label全已release。真正防旧代际覆盖的比较在写事务内；期间新完成不等同revocation，具体一致性仍有边界。

## Depth / Locality / deletion test与保留代价

现有DB Interface把事务、SQL/FK、upsert及source引用读隐藏起来；engine caller用draft而不执行SQL。删除此Module后，持久写的完整事务/原始来源join/删除合同会回到engine与每个caller，深度成立。privacy TEMP VIEW和coordinator本来就另有owner，不能把它们说成由这个文件实现。

读和写私有文件化在技术上可保留同一Module，但当前没有新caller负担、跨caller重复知识或状态owner不清的直接证据；按行数拆会增加schema导航与事务审阅跳转，不新增泛用repository或包装层。保留代价：SQL长、draft Interface较宽；caller须约束范围/key/父顺序，跨表观察可能漂移；每条upsert与大范围fetch_all需要独立负载验证，不能声称录制绝不受长事务影响。

## 实际测试

本轮先亲读全部5项DB测试与目标隐私测试，均tempdir数据库、合成fixture。未读取真实录制、源文件或凭据；privacy目标直接用合成发布值，不加载任何模型或真实redactor provider。

[c132-local-checks.log](c132-local-checks.log)包含cwd/HEAD和exit；SHA256=`997b6dadf32ea3960339c0cb726b42820218f5ff38cea8cd6dc19f8d668c960e`。运行044干净a133，stable1.98，CARGO_NET_OFFLINE=true，CARGO_TARGET_DIR复用043仅编译缓存；两命令外裹`/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)'`：

```sh
cargo test --offline --locked -p screenpipe-db --lib db::activity_ledger:: -- --test-threads=1
cargo test --offline --locked -p screenpipe-redact --test privacy_release activity_labels_keep_structure_and_revoke_on_edit_policy_and_restart -- --exact --test-threads=1
```

均exit0：5 DB + 1隐私合同通过，0failed/ignored；编译22.67s/19.41s，测试0.41s/0.16s。DB覆盖层级/action/evidence/watermark、仅替换请求range、元数据observation、EXPLAIN index seek、删除最后来源；隐私合同覆盖pending占位、release后ID/锁保留、编辑撤销拒旧代际、策略变化与temp DB重开。保留block v0.1.6 future-incompat与redact model_labels dead_code warning。

[c132-engine-checks.log](c132-engine-checks.log)已读回：**6项engine生成 + 5项route投影 = 11项通过**，exit0，0 failed/ignored，测试0.01s，编译1m07s。命令为同样离线禁出网沙箱内`cargo test --offline --locked -p screenpipe-engine --lib activity_ledger:: -- --test-threads=1`；实际cwd/HEAD仍044干净a133，CARGO_TARGET_DIR仍仅复用043缓存。命令级ORT_LIB_PATH使用已确认存在的本机`Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`，未下载或启动模型。

engine日志SHA256=`a97cbeef885c9d77a23e04a5eb7148a70b795526802fbf891294b25cbdf2ff45`。保留rust-objcopy缺libLLVM的build warning、cpal警告、model_labels dead_code、pipes_api unused_mut和block future-incompat；实际命令退出0，不隐去警告也不将它们写成测试失败。三组总计**17项**，不相互替代、不累计为全量平台验收。运行后044工作区仍clean。

## 行为线索与未执行

- C132-B1：公开unchecked reconcile允许None，无运行生产caller不等于外部不能消费；key全局unique、父顺序、区间边界是caller使用条件，不顺手改Interface。
- C132-B2：ready检查在事务外、revocation比对在写事务内；未做新capture/同时release/多个刷新并发模型下的全面验证。
- C132-B3：fetch_all/每action/evidence upsert没有DB层行数/持锁预算，31天高负载可能影响录制writer等待，真实持续写入优先验收未运行。
- C132-B4：保留结构式release只针对指定文本字段，evidence metadata依赖来源join；完整source/标签/路径权限与PII链不由一个隐私测试证明。
- C132-B5：硬错误/quarantine、rollback失败、崩溃断电、混合存储、query_only TEMP VIEW一致性及user_locked多producer/key冲突未在本轮全面验证。

staged Markdown/JSON范围diff check exit0；完整diff check exit2，仅engine原始warning第20行的纯空白，按原SHA保留，不称全部diff check通过。

本轮不新增分支切片、不更改既有migration、不跑真实DB/App/采集/模型/网络/OS授权。不以keep或小数据通过关闭完整功能验收；043原生blocked独立保留。
