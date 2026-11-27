<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 129 实施前调查：连接客户端策略

日期：2026-11-28。固定基线 `de6958848370740a57cc8be8cda6c17811aed6c9`，C114首个局部；仅源码调查，不是完整候选验收。

## 当前源码、公开面与调用

- 已读 `crates/screenpipe-connect/src/connections/mod.rs` 全部1676行。blob `f0266289a589bf955aeea2952fa25974b14ae7a1`；SHA-256 `9998d752259b0bf8708ef73c5d4203fe25ce449f63b7809bc48e457dfd61311e`，与queue的origin/current相同。
- `src/lib.rs:24` 是 `pub mod connections;`。父有68个公开provider Module、66项注册，以及Integration/元数据/代理配置、凭据文件与SecretStore桥、ConnectionManager、上下文渲染、实例及safe config helper。本片不收窄公开面，不顺手整理imports。
- 唯一迁移块为父298–388连续91行：从客户端CA构造doc起，到Registry分隔符之前，含末尾空行；五函数依次为build_client_for、build_default_client、build_client_for_with_timeouts、same_origin_redirects_only、build_client_with_timeouts。
- 前两个为pub。build_client_for只在Bee生产test（bee.rs:103）直接使用；父manager new（629）、oauth_refresh_scheduler的ProxyRefreshRunner::default（148）和engine的ICS、Bee pairing、credential proxy、Slack/Telegram、Google Calendar使用build_default_client。已读scheduler、Bee、ICS、Google和proxy关键调用正文；这些是调用证据，不是全部路径运行验收。
- 已读lib、engine CLI connection与pipes_api、App pi上下文调用：render_context由pipes_api:364及pi.rs:5441消费；CLI用ConnectionManager，safe config由management/instances/proxy/CLI消费。require_str在各provider使用。它们均是片外接口，不借客户端迁移改动。
- 精确搜索connections/client、super::client、mod/use client未发现名字冲突。已核所有现存worktree的目标目录分叉diff与未提交状态，无重叠；129分支/目录此前不存在。从最新本地Master-2创建干净独立worktree；主checkout原9条WIP已快照保护。

## 原文规则与不外推事项

- 默认connect_timeout=10秒、request timeout=30秒。带CA入口解析extra_root_pem，失败warning后继续system roots；builder失败warning后用相同timeouts和redirect policy构建默认client，末级expect保持。
- same_origin_redirects_only比较previous最后一跳与目标的scheme、host和port_or_known_default；无previous或跨源stop，同源超过原len阈值才error，否则follow。原顺序/阈值与错误文本保持，不重新设计。
- engine `connections_api/credential_proxy.rs:506–530` 成功CA分支自己builder/add_root_certificate/build，没有走本片timeouts/redirect策略；失败才用build_default_client。该现存差异只登记，绝不夹带归并。不能称所有出站请求已共享同样策略。
- Bee两项离线测试是embedded_root_ca_parses和build_client_for_succeeds_with_bee_ca（bee.rs:412/427）。后者只断言可构造、不捕获warning，也不真实TLS握手；旧doc中的更强说法不作为已验证事实。

## 最小结构合同与收益

- 唯一新增私有 `connections/client.rs`。子用 `use super::*;` 保留Integration及文档链接ProxyAuth::Header的名字解析；其余reqwest/std/tracing名字原来就是全限定，原imports全部保持。只导入Integration的初步方案已在冻结前校正，没有改变产品或正式证据。
- 两个原pub函数维持pub，经父pub use保留路径；build_client_for_with_timeouts仅增加一处pub(super)，让父原时长测试经cfg(test)私有use继续访问。其余两helper保持私有。不迁三项测试、不改全名。
- 父新增5行接线：mod client、pub use两入口、cfg(test)、helper私有use、尾空行。1676−91+5=1590。子4行标准header+2行import/空行+去一个尾空行的90行正文=96。
- Registry分隔符起至EOF、全部18个父测试及已有68个子模块逐字节不变。子只能由manifest生成，撤销header/use、一个pub(super)、尾空行与父接线后，完整重建基线。
- deletion test：去掉子Module的实现，CA解析、超时、重定向和回落规则需回到父级，不是只有转发的空层；这些策略已有多个调用方，集中实现改善维护Locality。不改公共Interface，不声称Depth增长，也不假设每个caller都穷举测试。
- 父剩1590行仍含注册表/管理/渲染与测试，本片不按800行硬拆、不将剩余职责预判keep。其他seam需要独立调查。

## 验证与证据边界

- 精确白名单共119项：connections::tests::18项（含三项客户端测试）、connections::bee::tests::两个离线CA测试、engine connections_api::99项。父测试不搬，engine旧99全名不变。
- 先用两个Cargo lib --no-run JSON定位实际test binary，再分别--list检查白名单与父18项集合；对所选白名单的--ignored --list必须为零，不要求全库无ignored。最后--exact运行20+99，单线程。不能用connections::宽过滤运行provider/live tests。
- 自检拒绝零项、错名、重复、ignored、FAILED，并拒绝缺失/重复列表；冻结前演练finally自动恢复产品；单次manifest和独占日志。固定其他产品/依赖/caller，保护旧specs及refactoring证据，包含128 runner/manifest/正式日志与集成/剩余复核报告，不回填哈希。
- 采用128隔离profile：stable1.98、offline/locked、既有target/ORT/sccache4266、临时HOME/TMPDIR/data、显式白名单环境，Seatbelt禁外网，仅localhost合成mock/sccache，保护真实HOME/Keychains。不可用停下，无下载/编译入口回退。
- 真实TLS/CA告警回落、全部redirect阈值分支、真实provider/凭据/活动/录制、App/native、多平台与性能均未因静态阅读而验收。043保持blocked。不push/PR/发布/安装，不关闭C114/039。
