<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C127：内置Pipe迁移职责复核

## 版本、范围和结论

2026-11-26。候选为`crates/screenpipe-core/src/pipes/builtin_migrations.rs`，1869行，blob=`b993798b2492528a06dfcf55517a72ee24409d1b`。调查/运行位置为044 worktree干净HEAD `a1331d045786c303c4f43dbcf0a8fa6515ee6281`；主线`ccf5f5c794c74ee8d76074423a463c3c7324d987`中此文件、caller、相关内置/legacy/skill资产、根和core manifest/lock/config等113路径逐字相同。版本一致仅说明复用范围，不当运行通过。

**reviewed + keep**。主线程亲读完整1869行生产/测试，跟踪安装/翻译/识别/写入caller；已有一个窄文本转换Interface，不为行数拆分。30项模块测试与7项翻译/恢复测试实际通过；候选整体验收仍not-run。

已读`docs/features/pipes.md`与`specs/038-agent-automation-create/data-model.md:108–175`。只引用既有迁移合同；不执行字符串内的curl/Bun/模型指令，不访问当前用户Pipe。

## Interface与Implementation

- 唯一生产函数入口为`migrate_builtin_pipe_text(name, original) -> Option<String>`（`:853–940`），可见性pub(super)。None表示无变更/不识别/锚点或解析不可用，**不是Result错误证明**；Some表示caller应考虑写回的完整文本。
- `FragmentSwap`（`:27–36`）封装why/old/new；`bundled_prompt`（`:44–48`）从旧英文`LEGACY_BUNDLED_BUILTIN_PIPES`取替换来源。`section_between`/`line_starting_with`（`:55–66`）只切片，不重打替换文案；旧文本常量是历史匹配器，不能作为冗余dead code删除。
- `meeting_summary_swaps`（`:302–589`）按既有序列拼修复；先旧整段后窄替换，最后逐项contains/replace，不改周围用户文本。多条会相互暴露后续锚点，不能排序或并行应用。why日志不含原始用户全文。当前无文件/网络/进程执行。
- `migrate_staged_workflow_prompt`（`:775–846`）识别9种旧staged任务的body hash或replacement；先检查三段frontmatter，再替换body。仅workflow-discover的已发布默认every24h升级every1h，保留enabled/自定义schedule。hash为`simple_hash`的FNV1a64（mod.rs:1016–1023），是变更识别，不是认证/抗恶意hash保证。
- workflow-discovery补充分支（`:857–915`）识别legacy-v1/缺timing/staged历史body，再经YAML添加三条allow与`pipe_completed:workflow-timing` trigger；**这是既有权限/触发迁移，不是“所有frontmatter逐字保持”**。不改变当前规则，不借结构调查重新授权这些历史行为。
- automate-my-work（`:916–922,945–967`）仅已知`<role>`之后正文hash命中才替换；前缀memory保留，特定description更新。未识别名和没有known fragment保持None；memory.md文件不在这个文本Module的读写范围。

## caller、状态、错误和恢复owner

`crates/screenpipe-core/src/pipes/mod.rs`：

1. `migrate_installed_builtin_pipe`（`:324–343`）顺序为当前中文精确相等→None；旧英文精确相等→中文；其它跑修复链，结果等于旧英文→中文，否则保留英文修复结果。只改frontmatter或正文有编辑可能不能收敛，按用户任务处理，不能强行翻译。
2. `install_bundled_pipe`（`:350–371`）限定bundled名、建目录、显式清tombstone；已存在文件尝试迁移并原子写，返回false表示不是新建，不表示未修复。读失败时保留原文并返回false；写失败用`?`返回错误。
3. `install_builtin_pipes`（`:7862–7903`）先尝试starter skill store，再按21条资产检查；缺文件+tombstone跳过，缺文件无tombstone安装；已有文件读成功才迁移。atomic_write失败会`?`中止该次后续安装，已完成文件不回滚；下次启动重试。不把此路径说成多文件事务。
4. `atomic_write`（`:7963–7973`）同目录NamedTempFile、write_all/flush/persist；此处未显式复制原权限/mtime/inode，也没有File::sync_all。不能冒充043 atomic_text相同持久化合同，不把rename原子性说成断电durability。
5. `is_bundled_builtin_pipe`（`:3485–3495`）同时精确识别当前和旧英文，scan（`:3500–3557`）对非内置才计cap，文件不删；load（`:3576–3604`）更新内存，权限/触发执行、token和scheduler是原runtime owner，不搬进迁移Module。

上层真实caller：App `server_core.rs:867`、engine bin `screenpipe-engine.rs:1371`都对startup install结果`.ok()`后继续load/recovery；App `brain_views.rs:927–959`的显式kit安装逐Pipe传播错误后才save view。不能写“所有安装错误都有上层告警”；startup丢弃Result是保留行为线索。

## Depth、Locality与deletion test

小Interface隐藏旧版本匹配、锚点来源、顺序、幂等与保守定制保护；删除Module后这些知识会回流安装路径和大pipes组合根，不能直接消失。metadata/正则/字符串表很长不证明浅；把每次修复加公共helper反而扩大caller知识。

按meeting/workflow/automate分私有实现文件可改善局部定位，但当前没有由这些片段引起的状态owner错位或多caller重复规则证据；不为1869行机械新增文件/透传wrapper。保留代价：许多不可删历史文本、英文锚点与资产耦合；新资产若改锚点会None跳过某迁移，需现有测试和人工历史回放守住。测试跟随本Module，不靠搬测试达行数。

## 实际测试（仅合成与temp目录）

完整输出：[c127-local-checks.log](c127-local-checks.log)，SHA256=`098ed5a5579352448875fa25d88590a59a7b0a2b81794256ff8ce87129b8c2ef`。日志包含实际cwd、HEAD和两exit标记；stable rustc/cargo1.98，CARGO_NET_OFFLINE=true，CARGO_TARGET_DIR复用043现有target，**执行/源码编译位置为044**。每条外裹`/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)'`：

```sh
cargo test --offline --locked -p screenpipe-core --lib pipes::builtin_migrations::tests:: -- --test-threads=1
cargo test --offline --locked -p screenpipe-core --lib pipes::tests::legacy_builtin_ -- --test-threads=1
```

均exit0，**30+7=37 passed，0 failed/ignored**；编译8.96s，测试0.20s/0.63s。保留`block v0.1.6` future-incompat warning。

主线程已先读所有30项。28项为纯文本/编译期fixture；两项显式tempdir安装/加载。补充7项也仅tempdir：英文翻译、用户编辑、修复收敛、不能收敛仍保留、tombstone、写失败保留与恢复重试。`PipeManager::new`会读fallback registry，但路径源于test temp parent（agent_fallback.rs:178–199），未读真实home；install_store写入同temp下skills，未给真实Agent安装。写失败测试仅chmod新建temp目标并恢复权限，不更改OS授权。

## 行为线索与未验收

- C127-B1：锚点缺失会None静默跳过，历史遍历全面性未由37项穷尽证明。
- C127-B2：本地原子写未显式保留旧metadata或fsync；本次不统一writer、不扩大durability。
- C127-B3：startup安装遇写失败停止后续，两个上层`.ok()`丢弃Result；可恢复但可观察性与部分成功不作完整故障验收。
- C127-B4：既有workflow-discovery迁移追加allow/trigger，真实旧权限/deny组合仍需独立安全/用户行为合同验证，不能写成此次没有接触权限面。

真实用户已有目录、真实App启动/显式kit→再启动、崩溃断电、并发编辑/符号链接/网络盘、Windows/Linux、实际Pipe运行和模型均未验收。没有运行App、安装到宿主、读取录制/凭据或执行prompt代码；候选整体acceptance保留not-run。043原生blocked不变。