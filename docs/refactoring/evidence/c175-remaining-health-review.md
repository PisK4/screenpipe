<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C175 健康路由剩余职责复核

日期：2026-11-28。本次为完整静态调查与账本登记，不改产品，不运行 Cargo、测试、HTTP、App、真实数据库、设备、模型或 Provider。

## 基线、范围与结论

- 基线：`558f0da0e05b66ebec16256b498aa4fe85aa0ca2`；分支：`feature/refactor-c175-remaining-review`；worktree：`.claude/worktrees/feature+c175-remaining-review`。
- 完整阅读 074/078/080 之后的父文件与三个私有子模块（合计 3678 行），补核响应结构、缓存实例接线、健康编排、typed reasons、显示器/metrics 端点，以及 server、WebSocket、前端、native、CLI、MCP、DB 与音频配置读取合同。相邻文件只按相关调用合同阅读，不据此关闭其他候选。
- **剩余结构判 keep，不新增产品 slice**。C175 investigation 推进 reviewed；decision 保持 refactor，保留 074 vision、078 audio_status、080 cache 三片历史交付。顶层 implementation / acceptance / integration 仍为 not-started / not-run / not-integrated。
- 判断依据是规则已有 owner、HTTP/WS 共用生产编排、再抽取没有消除新的分散知识；不是因为文件小、单 caller、缺 native 验收或测试搬迁不方便。父文件仍大、音频/缓存测试未随实现迁移，均如实记录。

## 四文件身份

`reviewed_against` 统一为 `558f0da0e05b66ebec16256b498aa4fe85aa0ca2`；Git blob 由 `git rev-parse <sha>:<path>` 复算，SHA-256 由同字节工作树文件计算，两者不混用。

| 路径（相对仓库根） | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/routes/health.rs` | 2515 | 102933 | `6111036464ce84b9c0bce7588f5d8e4f96c63b94` | `9d3afd2b745245f1f740dd740b93d988acaebc1038960c2a1432df3ab4d38dcc` |
| `crates/screenpipe-engine/src/routes/health/audio_status.rs` | 319 | 12715 | `20079046965e0b07729dffbabb414422bdab4c93` | `525ebb4ad8cb314b92ea2f4896ba1a6b47cf65435ef5580250231ed8e8af125a` |
| `crates/screenpipe-engine/src/routes/health/cache.rs` | 139 | 5104 | `66296e8b651b26ab2f86839a768009eb15d0e27e` | `ab8acc341ea9337b052e0df1236d59883cf210dda6f5f57f3588da88680c591b` |
| `crates/screenpipe-engine/src/routes/health/vision.rs` | 705 | 30136 | `ae00e4d6da8b023babc19547f9cfdbbdcaf0014f` | `0a78508e91830d1fb99602b4dfed24f73f42e69bbef5a0153001a17a03790ca9` |

## 职责、Interface 与现有 owner

下表行号均指上述基线；不是本轮运行结果。

| 位置 | 职责与 Interface 必知约束 | 测试/结构判断 |
|---|---|---|
| 父 24–78、331–364 | 私有 mod/use、全局 health 缓存与刷新锁；`health_check(State<Arc<AppState>>)` 通过同一缓存策略执行最多 2 秒的 inner 计算；TTL 1 秒 | 4 项 async 缓存策略测试在父；实例与配置留调用端，单飞实现归 cache，不再包一层 |
| 父 80–329 | `MonitorInfo`、`HealthCheckResponse`、`CaptureStatusInfo`、`PoolHealthInfo`、`PipelineHealthInfo`、`AudioPipelineHealthInfo`；serde 默认值/可选字段及 OAS schema 是 wire 合同；OCR 缓存率 helper 在此 | 兼容反序列化、clone、缓存率有直接测试；搬到 types 文件不减少字段知识或 adapter 数量 |
| 父 366–438 | backlog 独立 30 秒缓存；查询最近 7 天、排除最近 10 分钟未完成片段，750ms 预算；转写模式/引擎配置读取与标签降级 | 配置/禁用门有测试；真实 DB 查询、失败缓存和时钟组合无本轮运行证据；不与 1 秒 health 缓存混并 |
| 父 440–806 | 采样设备/指标，读取配置和会议状态，按启动期、capture、persistence、backlog 与 intentional deferral 做门控；会议检测读取预算 500ms | 音频/vision helper 有参数化测试；完整 AppState/锁竞争/时序编排没有本轮端到端验证 |
| 父 807–1141 | frame/audio 状态、设备失败与暂停展示、丢帧/DB 延迟/channel-full 降级、legacy message/instructions | 分类接口已在子模块；父负责合并观察，不能把独立纯 helper 测试当成整段编排覆盖 |
| 父 1143–1361 | 显示器缓存描述、pipeline/audio/DB/UI/coverage/dependency 快照与响应水合，随后调用 `add_health_reasons` | HTTP 和 WS 共用此生产链；native/前端/CLI/MCP 是消费者，不是这段编排的 owner |
| 父 1365–1475 | `add_health_reasons(&mut HealthCheckResponse)` 从类型化状态追加 reason，保留既有 reason 和 legacy message；最后根据 reason 集合降级 | 6 项 diagnostics/focus 测试跨此 Interface；纯规则已集中，单独迁文件的额外收益未成立 |
| 父 1479–1590 | 两个 metrics handler 直接输出快照；`get_verbose_instructions`；显示器列表与 vision 状态端点 | vision 测试跨父 helper 验证文案；显示器/OAS/router 无本轮运行覆盖 |
| audio_status 子模块 | backlog、同设备 timeout 恢复、输入设备/clamshell、有效模式、meetings-only idle、audio/capture 分类 | 078 已归位的生产策略；本地 0 测试，相关测试留父并调用生产 Interface |
| cache 子模块 | freshness、单飞、stale-while-refresh、冷启动等待、超时降级快照与短退避 | 080 已归位的生产策略；本地 0 测试，4 项 async 与降级断言留父 |
| vision 子模块 | persistence stall、停摆归因槽、10 个 vision reason 与文案规则 | 074 生产策略与 22 项测试同处；独立 watchdog 同名分类不合并 |

`health_check` 返回 `JsonResponse<HealthCheckResponse>`，不是 `(StatusCode, Json<_>)`；`status_code: 503` 是 JSON 字段，不表示该返回路径设置了实际 HTTP 503。与之相对，`api_list_monitors` 空列表分支确实返回 `StatusCode::NOT_FOUND`。`api_vision_status` 的 no_monitors/ok/permission_denied/error 是 JSON 状态词。

## 入口、调用与外围合同

| caller / owner | 静态核对的合同与限制 |
|---|---|
| `crates/screenpipe-engine/src/server.rs`、`src/lib.rs` | server 注册 `/health`、`/vision/list`、`/vision/status`、`/vision/metrics`、`/audio/metrics` 五个 HTTP 入口；保留 server/lib 的兼容导出路径，不因迁文件缩窄公共面 |
| `crates/screenpipe-engine/src/routes/websocket.rs:371–419` | `/ws/health` 每 5 秒调用同一个 `health_check`，再经 `localize_json_string` 输出；没有第二份健康计算策略 |
| `apps/screenpipe-app-tauri/lib/hooks/use-health-check.tsx` | WS 消费更新共享 store；`isHealthChanged` 仅比较有限字段，仍有旧 ui_status/last_ui_timestamp，不比较新增 reasons/dependencies/runtime/startup；这些字段单独变化不触发该比较器的 emit，不等于服务端未更新 |
| `apps/screenpipe-app-tauri/src-tauri/src/health.rs` | 本地响应解码、debounce/watchdog 消费；不能把本地消费规则当成 Rust route 的第二份实现 |
| engine CLI status/diagnose/profile | 经 HTTP 消费；status 另做 health identity 校验；本轮未执行命令或连接运行中服务 |
| `packages/screenpipe-mcp/src/index.ts` | `health-check` 调 `/health`，`list-monitors` 调 `/vision/list`；实际 MCP 在 package，不在不存在的 engine/src/mcp 路径 |
| `crates/screenpipe-engine/src/server.rs:337–348`、`routes/vault.rs:91–98`、`search_only.rs` | `/health` 同时是 API auth 豁免、Vault 锁豁免与 history-only 白名单；`/ws/health` 的 auth 豁免不能推成相同 Vault 豁免。它们仍经注册的中间件链，不能把某项豁免概括成绕过全部控制 |
| `crates/screenpipe-db/src/db/audio.rs` | `get_reconciliation_backlog_summary` 只读 COUNT/MIN pending audio_chunks；attempts 小于 MAX_TRANSCRIPTION_ATTEMPTS、时间在 since/older_than 内、排除 cloud://；SQL 与重试/持久化语义不迁到 health |
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | configured_audio_capture_mode/configured_transcription_mode/configured_transcription_engine 用 try_read 返回 Option；meeting_detector 用 async read，health 在外层限时；未知配置/探测超时不等于配置关闭/检测器不存在 |
| `docs/features/user-context/screen-context.md`、`controls-lifecycle.md` | 设置已保存/固定等待不等于健康链已就绪；Vault 的 `/health` 例外独立于其它控制。只读核对相邻合同，不修改主 checkout 的功能文档 WIP |

## 测试归属与静态清单

共 **59 项声明 = 父 37（33 sync + 4 async）+ vision 22 sync；0 ignored；本轮全部未运行**。audio_status/cache 各 0 项本地声明，不写成“59 项测试已随实现集中”。

父测试经 `use super::*`，以及父 1596 的 `super::audio_status::{MeetingsOnlyAudioIdleState, STREAM_TIMEOUT_RECENCY_SECS}` 使用生产 Interface。078/080 的生产归位没有同时完成测试文件的 Locality：8 项 capture/mode/meeting、末尾 14 项音频相关测试和 4 项 async 缓存测试仍在父。这里的“相关”不代表每项都直接覆盖完整生产编排。

父 `dummy_response`（1749–1797，共 49 行）被 diagnostics、cache、clone 等测试共用；`audio_status_for` 调真实 classifier。搬缓存/diagnostics 测试时可以新增受限测试 helper 可见性、调整共享 fixture 位置，或复制 fixture，并非技术上不能搬；但只搬文件没有减少生产约束，复制更增加同步负担。mic-less 项内部 `decide_audio_status`/`audio_is_degraded` 是简化镜像逻辑，不能单独证明真实 producer；recency 项的 90 秒注释与实际 60 秒常量不一致，仅登记不修。

### 父文件 37 项

| 基线行号（测试属性） | 类型 | 名称 |
|---:|---|---|
| 1598 | sync | `ocr_cache_rate_uses_measured_hits_and_misses` |
| 1605 | sync | `transcription_mode_reports_configuration_not_activity` |
| 1621 | sync | `transcription_mode_falls_back_to_activity_when_contended` |
| 1630 | sync | `disabled_transcription_engine_suppresses_backlog_health_query` |
| 1659 | sync | `health_diagnostics_preserve_legacy_messages_and_explain_faults` |
| 1677 | sync | `health_diagnostics_intentional_idle_states_remain_healthy` |
| 1692 | sync | `health_diagnostics_observed_dependency_fault_changes_status_only` |
| 1711 | sync | `health_diagnostics_legacy_responses_deserialize` |
| 1721 | sync | `health_diagnostics_timeout_and_unknown_degradation_have_reasons` |
| 1732 | sync | `unresolved_focus_degrades_health_even_with_fresh_frames` |
| 1799 | sync | `capture_status_does_not_let_other_fresh_audio_mask_active_no_data` |
| 1823 | sync | `capture_status_still_warns_for_active_no_data_without_fresh_audio` |
| 1847 | sync | `capture_status_recovers_after_raw_status_clears` |
| 1857 | sync | `capture_status_reports_intentional_screen_lock_pause` |
| 1871 | sync | `effective_audio_capture_mode_reports_the_mode_the_recorder_can_run` |
| 1889 | sync | `capture_status_reports_intentional_meetings_only_idle` |
| 1917 | sync | `capture_status_reports_missing_meeting_detector` |
| 1945 | sync | `meetings_only_idle_health_distinguishes_absence_from_probe_timeout` |
| 1973 | async | `health_cache_fresh_then_stale` |
| 2007 | async | `concurrent_stale_health_requests_share_one_refresh` |
| 2042 | async | `concurrent_cold_timeout_is_published_to_all_waiters` |
| 2079 | async | `concurrent_refresh_serves_an_existing_stale_snapshot` |
| 2101 | sync | `health_response_is_cloneable` |
| 2109 | sync | `audio_backlog_stall_gate` |
| 2174 | sync | `failed_mic_with_live_output_is_not_healthy` |
| 2193 | sync | `timeout_recovery_is_correlated_to_the_same_current_device` |
| 2222 | sync | `timeout_recovery_boundaries_fail_closed_without_sticking_forever` |
| 2254 | sync | `one_unrecovered_device_wins_over_other_recovered_devices` |
| 2270 | sync | `a_repeated_timeout_refreshes_the_incident_window` |
| 2286 | sync | `timeout_correlation_exhaustively_ignores_other_device_activity` |
| 2323 | sync | `audio_status_active_no_data_only_while_timeout_is_recent` |
| 2331 | sync | `audio_status_recovers_to_ok_after_timeout_goes_stale` |
| 2342 | sync | `audio_status_silent_room_is_ok_not_active_no_data` |
| 2351 | sync | `audio_status_recency_window_boundary` |
| 2367 | sync | `audio_status_non_timeout_branches_unchanged` |
| 2440 | sync | `no_microphone_reports_no_input_device_and_stays_healthy` |
| 2497 | sync | `clamshell_ignores_only_the_builtin_laptop_microphone` |

### vision 子模块 22 项（均 sync）

| 基线行号（测试属性） | 名称 |
|---:|---|
| 28 | `startup_and_freshness_boundaries_and_recovery` |
| 51 | `active_capture_with_no_success_after_warmup_is_stalled` |
| 55 | `recent_progress_and_idle_capture_are_not_write_stalls` |
| 354 | `attempts_climbing_with_an_idle_writer_is_silent_loss_not_a_db_stall` |
| 373 | `no_capture_attempts_means_the_backend_stopped_not_the_writer` |
| 386 | `a_recent_backend_failover_is_named_as_the_stall_cause` |
| 402 | `a_stale_backend_failover_is_not_blamed_for_a_later_stall` |
| 412 | `a_failover_does_not_change_the_other_stall_causes` |
| 426 | `drops_or_a_slow_or_saturated_writer_still_implicate_the_database` |
| 450 | `cause_slot_round_trips_and_clears` |
| 478 | `screen_lock_is_non_faulting_before_and_after_the_display_watcher_settles` |
| 505 | `fresh_linux_frames_with_missing_ocr_are_degraded` |
| 515 | `available_ocr_and_intentional_pauses_keep_existing_reasons` |
| 545 | `config_disabled_screenshots_is_not_a_permission_problem` |
| 559 | `power_profile_disabled_screenshots_is_not_a_permission_problem` |
| 572 | `a_denied_permission_is_the_only_state_that_mentions_permission` |
| 600 | `a_genuine_capture_stall_is_reported_as_a_stall` |
| 611 | `intentional_off_states_outrank_any_frame_status` |
| 632 | `config_outranks_the_power_profile_when_both_disable_pixels` |
| 644 | `a_healthy_or_disabled_frame_status_reports_ok` |
| 657 | `reason_names_are_distinct_and_snake_case` |
| 682 | `verbose_instructions_name_the_cause_instead_of_permission` |

簇外 `crates/screenpipe-engine/tests/health_debounce_test.rs` 有 21 项 sync，测试本地 debounce 镜像（30 秒 grace / 连续 3 次失败），不是直接执行 health handler。`packages/screenpipe-mcp/src/client.test.ts`、`client-transport.test.ts` 覆盖 HTTP/client transport 与 health 工具调用，但不是生产 AppState 的健康集成验收。以上全部未运行；不以声明数量声称覆盖率。

## Depth、Locality、deletion test 与实施代价

1. **保留父编排。** `health_check_inner` 把设备、配置、capture/persistence/meeting、DB 与诊断观察合成为同一响应，属于深 Module 内的编排。HTTP 和 WS 通过同一 handler 获取结果，消费者无需学习采样次序。删除这层抽象后，复杂度须重新由一个聚合 owner 承接；不能声称 native 消费者当前持有同样的 900 行实现。拆成多个只传递 AppState/大量中间布尔值的 wrapper 不隐藏更多约束；底层分类、DB、metrics、设备配置已有 owner，未发现待消除的第二份生产编排。保持当前 Seam。
2. **保留 typed reasons 函数，而不另迁 Module。** `add_health_reasons` 有一个生产 caller（父 1359），测试直接跨同一规则 Interface。删除函数会把规则整体内联回父 handler，而非在 N 个 caller 自动复制；函数本身已有封装价值，单 caller 不否定该价值。但再建私有 reasons Module，仍须理解完整 HealthCheckResponse、既有 reason、status/message、metrics uptime 门和追加顺序；规则已集中、6 项相关测试及共享 fixture 已在邻近位置，尚未发现额外的净 Locality 收益。单 caller 和约 110 行纯规则都不是立片理由。
3. **不为响应类型或测试位置单独立片。** 仅移动六个响应类型仍保留同样 serde/OAS/兼容导出约束，父 handler 与它们本就相邻；不减少调用方必知知识。音频/缓存测试搬迁可行且可能改善浏览，但需调整共享 fixture、imports 和测试名字/冻结映射；不应为保持字面“测试同文件”复制 49 行 fixture 或增加生产可见性。没有新的分散生产知识需要集中，因此本次保留，不冒称 078/080 测试已随迁。
4. **不合并两个不同缓存。** health 缓存拥有单飞与 1 秒短退避；backlog 查询缓存是 30 秒 DB 观察缓存，并非同一策略的第二个 adapter。为两者造统一缓存 Interface 会额外暴露错误/TTL/刷新差异，未见 Leverage。
5. 本次不新建 spec、不修改三个历史 slice、冻结名单、runner、日志或 Task commit。若未来出现真正共享的 reason 生产者、不同响应 adapter 或需独立演进的诊断合同，再依据实际变化重估 Seam；不预建扩展点。

## 行为线索（续号，仅登记不修复）

- C175-B7：`health_check` 返回 JsonResponse，degraded 的 503 是 JSON 字段；不能据该字段声称 HTTP 503。显示器列表空结果另有真实 HTTP 404。
- C175-B8：HTTP 与 WS 共用全局 1 秒 health 缓存和单飞锁；inner 预算 2 秒，已有 stale 快照优先返回，冷启动等待刷新，失败结果也短暂发布。backlog 另用 30 秒缓存、7 天/10 分钟窗口、750ms 查询预算；缓存 None 与“没有积压”不是同一观察。
- C175-B9：configured_* 的 try_read 失败返回未知，转写模式才回退活动计数；meeting_detector 500ms 超时保留未知/超时标志，不伪造检测器缺失；锁屏/meetings-only 暂停状态还需设备实际释放。
- C175-B10：frame_status 用 liveness 最大时钟判新鲜，last_frame_timestamp 只取 DB write；frame_status 的年龄用普通减法，其他若干年龄用 saturating_sub，不在结构复核中改算术语义。
- C175-B11：`add_health_reasons` 依次根据 vision/audio/focus/write/stall/metrics/UI 追加，保留已有 reasons，不解析/改写 legacy message；metrics 门依赖进入函数时已有 degraded 且 uptime >120，阈值为 drop >0.5、DB >10000ms、channel_full >0；非空 reasons 最终将 status/status_code 设为 degraded/503，不能随意重排。
- C175-B12：前端 `isHealthChanged` 不比较 reasons/dependencies/runtime/startup；它们单独变化不触发该比较器的 emit。WS 的服务端采样与消费者发布不是同一环节。
- C175-B13：父 37 项与 vision 22 项共 59；audio_status/cache 本地 0 项，父保留 4 async 缓存与音频相关测试，使用已迁出的生产 Interface；共享 dummy_response 与镜像 mic-less 测试的限制如上，不能宣称所有测试同模块或都直接验证生产编排。
- C175-B14：recency 测试的 90 秒注释与 STREAM_TIMEOUT_RECENCY_SECS=60 不一致；本次只登记，不改产品、断言或历史证据。
- C175-B15：`/health` 同时有 auth、Vault 锁、history-only 例外；`/ws/health` 只有此处已核实的 auth 例外，不能把两个入口的控制合同视为相同或扩大豁免含义。
- C175-B16：vision 的高丢帧/高 DB 延迟与 audio 的 channel_full 使用既有统计，audio channel_full >0 是累计观察；积压本身不是降级，仍需 backlog 无进展与 intentional-deferral 门。snapshot 诊断追加可能在 legacy message 生成后改变 status。

## 未运行、登记与后续

- 未运行：Cargo/check/编译、59 项簇内测试、21 项 debounce 镜像及 MCP 测试、真实 HTTP/WS 与 router/OpenAPI、超时/单飞/锁竞争整链、真实 DB/对账/设备/权限/隐私链、native/App、Windows/Linux、模型/Provider、性能与故障注入。历史三片 passed 不作为本次验收。
- queue 只更新 C175 的当前复核身份、investigation、decision 理由和行为线索/risks/next；074/078/080 的 slice、additional_slices、所有顶层运行维度与 task_commits 原样。旧局部说明中的 pending 是当时状态，不覆盖本次完整 reviewed。
- 计数只由调查完成改变：**94 → 93 pending / 146 → 147 reviewed**。decision 仍 92 undecided / 123 keep / 25 refactor；implementation 235 not-started / 5 implemented；acceptance 235 not-run / 1 blocked / 4 passed；integration 236 not-integrated / 4 integrated。其他 239 候选不变。
- C175 完整静态调查结束，不等于产品实施或运行验收；顶层仍 not-started / not-run / not-integrated。继续 039 的独立 pending 调查；039 未完成。133 的 blocked、043/C125 不重试边界不变，本次不触碰其材料或启动服务。
