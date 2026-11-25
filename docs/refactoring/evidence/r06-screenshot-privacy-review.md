<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# R06 macOS screenshot privacy 职责调查

日期：2026-11-26。**结构结论：reviewed + keep；候选整体验收 not-run。** 这不是完整隐私安全评估，也不是 macOS 实机采集通过；没有修改生产代码。

## 基线与实际阅读

- 本轮初始化基线：`e7203685b6f933116be7a5f9f825b653c775f163`。
- 主线程阅读位置：`.claude/worktrees/feature+refactor-control`，开始 HEAD=`823a1a064`；当前主分支=`b4441966f207b19f77b257aa4ac741efa242bbae`。
- 实际 `git hash-object crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 与 `git rev-parse Master-2:crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 均为 `95c22e46434647016f2709ce1dc954a4bc94c468`。这是内容一致证据，**不是调查本身**。
- 已亲读 macos.rs 全部生产主体 `1–1743`、全部 tests `1745–3154`、screenshot_privacy.rs 全文；跟踪 stream.rs 的 Slot/SourceOwner/释放/取帧合同、sampling.rs 的决策入口、cg_window native 入口，以及下列 caller。既有交接抽查不代替这次阅读。

## Module 与完整 Interface

R06 是 `screenshot_privacy` 这个深 Module 的 macOS Implementation，不是单独公开 package。外部 caller 不应知道窗口集合、策略代际、混合顺序或原生恢复缓存。

| Interface / caller | 必须理解的合同与具体位置 |
|---|---|
| `capture_monitor_image_filtered` / `capture_monitor_frame_filtered` | `screenshot_privacy.rs:36–49,147–186`：错误必须 withholding，不允许退回原始图。返回图像自身的 captured_at、duration、native_timestamp，不把返回时刻冒充 native PTS。旧 OS/其它平台仍保留原路径。 |
| macOS `capture_filtered` | `macos.rs:164–214`：macOS14+，对 excluded_ids 排序去重；monitor Slot 唯一 Producer；更新 policy 后选择已发布帧；在共享 render worker 中校验 Slot 活跃与代际后返回。`_fresh` 当前不消费，不能因此擅自修改已缓存帧语义。 |
| `cached_monitor_preview` | `screenshot_privacy.rs:140–145`、`macos.rs:294–319`：只读既有生产者；无Slot/Producer/首帧返回None，不开第二路；仍经policy代际校验及render worker，图像仅供diff，不构成截图存储授权。 |
| `own_cached_source` / invalidation | `screenshot_privacy.rs:33–34`、`stream.rs:35–60,138–189,217–258`：SourceOwner token避免旧任务停止新源；close置inactive、notify并按monitor驱逐R06恢复层。stream对R06的两个直接依赖为`Producer`类型与`evict_layers`，不是可以各自迁走的两套生命周期。 |
| capability/backoff/diagnostics | `screenshot_privacy.rs:93–138`：positive selection、filtered-display capability、consent backoff、累计只读计数。R06 `render_stats:48–67`，Relaxed计数不参与控制；单点不能代表开销。 |
| pixels / scene 类型 | `macos.rs:1308–1331,1698–1743`：SceneMetadata fields私有；PreparedFrame/Draw私有；rgba虽然pub(super)，当前搜索未发现文件外消费。内存格式、锁/解锁与尺寸校验是Implementation细节，不新增外部学习面。 |

### 实际 caller 与数据流

- **生产 event path**：`crates/screenpipe-engine/src/event_driven_capture.rs:3290–3386`。未知exclusion或filtered capture错误置`skip_pixels_for_unknown_exclusions`并使用1×1占位，不退回unfiltered capture；a11y独立过滤继续。`4075–4080,4092–4115`把此标记带到scope和CaptureContext，作为screenshot-disabled/text-only，不把占位存成截图。调用前后focus、URL allowlist、PII和writer仍由原owner负责，不移入R06。
- **旧 continuous path**：`crates/screenpipe-screen/src/core.rs:205–294`。调用同一frame Interface，保留原重试/刷新monitor/累计失败；filtered错误没有原图fallback。它只传pattern与默认ExclusionSources，不能说它包含生产event path的所有incognito配置。
- **visual probe**：`crates/screenpipe-engine/src/visual_probe.rs:139–164`。macOS14+有过滤display source时，preview无帧或错误都skip，不走第二SCK stream；旧路径`167–190`仅在该能力分支未选中时使用。
- **source owner**：engine `event_driven_capture.rs:1052`、screen `core.rs:167` 持有session owner；`screen/src/lib.rs:107–170`提供monitor/全局invalidate、idle release、sequence等生命周期adapter。相邻stream主体仍属于独立候选C207，未随R06关闭。
- **诊断/HD**：engine `routes/diagnostics.rs:43,86`只投影计数，`hd_recorder.rs:360`只消费consent backoff。不是R06的存储或调度owner。
- **examples**：screen `examples/screenshot_privacy_probe.rs`及`screenshot_redaction_probe.rs`会调用真实截图Interface，**未运行**。

## 状态、错误、恢复、资源与隐私 owner

| Implementation | owner 与不可拆散的知识 |
|---|---|
| policy admission / publish / render | `macos.rs:110–162`：Arc<Policy>身份绑定requested/frame/current三代；变更先清旧prepared帧并驱逐当前monitor恢复层；旧在途结果不能publish，render不能把新策略授权给旧像素。 |
| selected_frame / produce | `216–292`：空缓存等待producer或Slot invalidation；丢弃单个event future不关闭源。每monitor单flight prepare worker与全局render worker分开；scene准备失败保留自身policy/scene的旧帧，stream继续，恢复后再publish。不以event时间重新授权旧像素。 |
| worker / retry | `321–531`：queue 1s、native 5s；只SceneChanged重选；RetryDeadline使重试共享首次native预算，释放permit后公平排队。permit move到blocking worker；同步native stall超时后仍占槽，不能堆积replacement worker。generation CAS取消只作用自己，不能旧guard取消新请求。native error在原autorelease pool内转成owned字符串/分类。 |
| shell / scene validation | `547–904,1474–1557,1633–1685`：bundle身份而非本地化title识别shell；before/after同一ScenePolicy、同一backdrop/invisible chrome过滤。窗口id+pid、排除集合、旧verdict与新title约束共同决定withholding。允许窗口变化与排除窗口变化不同，不能机械统一。 |
| native collection / Dock | `908–1064,1285–1304`：CG snapshot底到顶；AX Dock检查有0.1s消息timeout、512 tile上限，不可用使Dock coverage偏保守；Dock alpha每次采样不缓存，失败withhold。before/after Dock遮罩验证不能用整屏黑矩形或复用alpha代替。 |
| restoration cache | `1105–1283`：key含monitor/window/pid/geometry，entry带Arc policy；monitor策略/生命周期驱逐；纯预算在已有sampling.rs，实际像素/cache/错误保留R06。共享LAST_SAMPLE_ATTEMPT在cache锁内决策、await前登记，避免多monitor同时放行。采样/缓存不可用只保留更多黑色，不放出原像素。 |
| prepare / render | `1333–1696`：consent/deferred先于枚举；先start display stream再scene准备。PreparedFrame把原生帧、validated scene、policy、时间与Draw计划一起持有。Draw保留底到顶 **Black / Coverage / Restore 的交错顺序**，不是全量排序成三组；Restore只覆盖已经redacted部分。Dock最后追加tile遮罩；返回前再验证scene。 |
| native memory conversion | `1698–1743`：尺寸≤16384、BGRA/非planar、stride/len/指针检查；所有可失败拷贝在closure内，最后unlock。不可因抽取丢清理或把native对象带出worker。 |

sampling.rs已经有真实的纯决策seam（`decide`），恢复cache则必须同时知道monitor、policy与Draw计划；再抽“通用cache”会把权限和失效协议扩散到caller。cg_window.rs也是现成的native adapter，不复制或重建。

## Depth、Locality、deletion test 与保留代价

**keep，不按行数再拆。** 少量frame/preview Interface隐藏policy代际、scene验证、原生同步stall containment、redaction与restoration合成。state与错误/资源owner集中，caller只消费已过滤结果与withholding；这是实际Depth，不由3154行推定。

Deletion test：删掉该Module但保留能力，复杂度不会消失，而要回流screen continuous、engine event capture与visual probe；每个caller都得重学policy/时间/黑色mask/恢复/取消，容易出现unfiltered fallback或第二stream。单独抽worker、cache或Draw会增加跨文件双向状态协议，当前没有真实可替换adapter需求。

保留代价：生产Implementation约1743行，较长prepare和全局缓存/计数仍增加阅读与并发推理成本；后续局部修改要同时查看policy、prepare/render与stream生命周期及合成回归。约1410行内嵌测试不为降低行数迁走。不承诺本次改善阅读耗时，也不把keep当完整安全背书。

## 测试与证据状态

已亲读macos.rs全部 **34项**测试体。Surface/历史LIVE_DESKTOP是仓库已有合成fixture；`solid_buffer`只创建自有CoreVideo PixelBuf，未调用真实窗口枚举/CG抓屏/SCK/AX。Tokio worker用合成future、channel与短deadline；它们覆盖：

- shell身份、全屏排除、过滤顺序、排除像素、premultiplied alpha/Draw及计数；
- policy更新清帧/拒绝旧代际、保留原帧scene/时间、空缓存取消与source关系；
- cache上限/monitor驱逐/最小restore面积；title/geometry/native对应窗口的revalidation与Dock alpha；
- retry公平性/总预算/native错误、旧guard取消、新请求恢复、同步stall不造replacement worker。

运行结果：**exit0，34 passed / 0 failed / 253 filtered out，测试6.58s，编译47.42s**。原始日志SHA256=`9c5c12f259463034b74ab3584cb8f1b814341f349322a131058f7e3454985781`，保留screen crate既有unused_mut、依赖/future-incompatibility等warning，不运行cargo fix。执行后043 worktree仍clean；这只是当前34项合成合同的运行证据，候选整体验收仍not-run。

不执行整个screenshot_privacy族：父模块日志测试会写tracked fixture，其他相邻模块与crate全量还含不同native路径。

### 真实运行位置与命令

为复用既有缓存，不在control冷编译：运行于干净043 worktree `.claude/worktrees/feature+atomic-text-writer`，HEAD=`857b55397cfd755da30bb3e164c79350a02db99f`。执行前逐字节核对screen crate全体受管文件及根Cargo.toml/Cargo.lock/.cargo/config.toml/rust-toolchain.toml共72文件与control一致；**不声称全部依赖Implementation一致**，043含其atomic writer产品切片，此限制保留。三项git依赖指定rev已在本地checkouts存在；stable rustc/cargo实际1.98.0，未改1.94 pin、不下载。

```sh
PATH="$(dirname "$(rustup which --toolchain stable rustc)"):$PATH" \
CARGO_NET_OFFLINE=true \
ORT_LIB_PATH="$HOME/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)' \
cargo test --offline --locked -p screenpipe-screen --lib screenshot_privacy::macos::tests:: -- --test-threads=1
```

ORT路径仅命令级使用且先确认存在，不联网、不变manifest/lock/features，不启动模型。原始输出：[r06-local-checks.log](r06-local-checks.log)。其运行不是App src-tauri，不绕过官方原生构建队列。Markdown/JSON限定staged diff check exit0；完整staged diff check exit2，仅raw日志第181行末尾空行，为保留原始输出与SHA不清理，不声称完整diff check通过。

## 未运行与独立行为线索

- 真实CG/SCK/AX/consent、窗口/多monitor/OS切换、真实采集、用户暂停/过滤端到端、PII/数据库持久化、真实故障与长期资源行为 **not-run**。无相应授权，不把合成内存图像写成实机隐私验收。
- `_fresh`与caller传入fresh需求是已定位源码线索，但macOS14+的缓存生产者设计明确选择已发布帧；无失败或期望合同证据，**不确认B01、不修行为**。
- `after_controls.complete`等额外审计方向不属于本次结构调查的完整正确性证明；本报告没有据静态keep替系统作安全结论。
- C207 stream独立保留pending。043的App native blocked不因本次screen crate窄测解除。
