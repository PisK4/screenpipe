<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C170 活动摘要路由完整静态调查

日期：2026-11-29。性质：完整候选静态调查，不是实施或运行验收。结论：**reviewed + keep**，不新增产品 slice。

## 1. 基线、范围与身份

调查分支：`feature/refactor-c170-activity-summary-review`。最终复核基线：`85224f0ebd429284152b91098c5143d18b080948`。初始阅读基线为 `648c0902e4322c5e11f77920ebcf334a8938fcb2`；主线独立更新后，本分支在没有自有提交、工作树干净时已快进至最终基线，`docs/refactoring/` 与下列三个源码文件在两基线间均无差异。他人的更新账户解绑、功能文档和 SDD135 不属于本次调查或变更。

`crates/screenpipe-engine/src/routes/activity_summary.rs` 全部 3197 行、两个外置测试文件，以及真实 caller、DB 查询/释放 owner 和外围 middleware 已完成静态阅读。Git blob 与 SHA-256 是不同身份，分列如下：

| 路径 | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/routes/activity_summary.rs` | 3197 | 118736 | `ad608e66cf3b94dc2862c2d489a532122f6327d1` | `95089f62744eea2cf45efad3a59f4b7c2b1fbedc14de5e4043312a3448bd7b2f` |
| `crates/screenpipe-engine/src/routes/activity_summary_hybrid_tests.rs` | 177 | 7265 | `b025e69110078570c8324f94402be8942591fca8` | `83e348218914c21df905575becaf310bffd7d6b5591ab17e5d04dcd4b817cd17` |
| `crates/screenpipe-engine/src/routes/activity_summary_key_text_tests.rs` | 221 | 9406 | `0688cb4661bc2587ca4dd9fcc537209c07e1eee6` | `d54788c37ab62b5463bb86c4eaa2ac543023113e6cbcb6c0a7c8f4be0bcd92b3` |

父文件与 origin、原 current 的 blob 一致，原 `drift: unchanged` 保留。新增 `reviewed_against` 指向最终基线，`reviewed_blob` 指向父文件 blob；不改写 origin 或旧 current 身份。

## 2. 完整职责与 Interface

以下行号均相对本报告基线的父文件；外置测试另列。

| 位置 | 职责 | Interface 必知合同与归属 |
|---|---|---|
| 43–299 | `ActivitySummaryQuery`、响应结构与相关数据类型 | 时间范围、筛选、include flags、摘要/状态/引导字段组成消费者可见 Interface；序列化字段不是任意内部重排对象 |
| 320–481 | `get_activity_summary` | 参数校验、history 裁剪、core 查询、并行 sidecar、starred 条件、释放完整性观察、状态推导和最终响应装配；不是单纯转发 Adapter |
| 483–541 | history 裁剪与 `empty_activity_summary_response` | 全旧范围无需 DB 即返回空响应；部分范围裁剪 start；空响应仍保留 include flags、query 状态与 guidance 语义 |
| 543–654 | `SummaryCore`、`resolved_frames_cte`、`key_texts_query`、外置测试声明 | CTE 集中 frame/UI 归因；key-text 选择与查询范围共同构造；测试声明不构成第二份生产 Implementation |
| 656–1029 | `collect_summary_core` | frame/app/window 时长、有效活动间隔、归因覆盖、代表性文字、edited files 和 audio 聚合；SQL 拼装、采样预算及结果投影同属摘要编排 |
| 1031–1093 | `load_recording_status` | 独立读取录制状态观察，供状态/引导语使用；失败在 handler 降级，不冒充空活动的证明 |
| 1095–1136 | `load_memories` | 按 query 和时间范围获取语义侧结果；数量上限由 handler 约束，不能与 core 聚合等同 |
| 1138–1254 | `load_snippets` | 屏幕与音频上下文采样、去重及容量回填；复用已有 key texts，补充独立观察 |
| 1256–1353 | `semantic_context_query`、`push_snippet`、`evenly_spaced_indices`、`balanced_audio_query` | 查询构造、片段去重、跨范围采样与音频平衡；私有 helper 已集中规则，测试直接使用其 Interface |
| 1355–1446 | `compute_data_status`、`compute_query_status`、`build_guidance`、`next_best_query` | 从不同观察推导数据状态、查询状态和下一步建议；`build_guidance` 生产 caller 在 handler:450，`next_best_query` 由其在 1404 调用 |
| 1448–1519 | SQL 转义、JSON 值读取、`active_minutes`、`truncate_text` | SQL/投影/间隔/Unicode 截断规则；均为本摘要 Implementation 的局部函数，不新造通用数据库层 |
| 1521–3197 | `tests`、`db_tests`、`include_flag_tests` | 纯规则、临时 DB 聚合、性能/EXPLAIN 声明与字段序列化；准确数量和限制见第 4 节 |

主流程顺序不可简化为一次查询：先拒绝 `start_time >= end_time`（400），再 history 裁剪；非空路径先完成 core，再 `tokio::join!` 录制状态、memories、snippets 与 parsed-count 四项 sidecar。sidecar 错误记录日志并降为 `None`。starred 另有 include、无 app 筛选、无 Pipe 数据限制的条件，取 11 判断最多 10 项及 `has_more`，并检查当前 history cutoff。

随后 `activity_sources_ready` 查询错误返回真实 HTTP 503（`privacy_pending`、`retryable:true`）；返回 false 则标记 `data_status=privacy_processing`，**不是无条件返回 503 或清空已聚合字段**。`apps/windows/key_texts` 由各 flag 决定是否包含，edited files、audio 和 totals 不因这些 flags 自动省略。主响应的 privacy 来自 `search_privacy(protected_reads_enabled)`。

## 3. 真实 caller、相邻 owner 与外围合同

| 路径与位置 | 已核实关系 | 验证/归属限制 |
|---|---|---|
| `crates/screenpipe-engine/src/server.rs:22,876` | 导入并在 oasgen 链注册 `GET /activity-summary` | server 负责装配，不复制摘要聚合规则；本次未构造 router 或生成 OpenAPI |
| `packages/screenpipe-mcp/src/activity-summary-tool.ts:40`；`packages/screenpipe-mcp/src/index.ts:184,1184` | 工具声明/dispatch 经 `callApi` 调活动摘要；另外获取 `/search` 上下文 | 两次请求是独立观察，不是同一快照；MCP 格式化不成为第二份 SQL 聚合 Implementation |
| `apps/screenpipe-app-tauri/lib/first-run/recent-activity.ts:57` | `localFetch` 请求真实摘要路径 | 生产 HTTP 消费者；本次未运行 |
| `apps/screenpipe-app-tauri/lib/utils/meeting-context.ts:244` | 为会议上下文请求摘要 | 生产 HTTP 消费者；不是直接 Rust helper caller |
| `apps/screenpipe-app-tauri/components/activity-ledger.tsx:325` | 组装摘要路径并通过现有取数链消费 | 对应测试的 `localFetch` 为 mock，不能据此声明真实 HTTP 通过 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs:346` | native workflow 运行时取摘要 | 生产 HTTP 消费者；不把 native 调用作为本次执行许可 |
| `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs:82` | native 首次摘要取数 | 同上 |
| `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs:802` | native 活动历史取数 | 同上 |
| `apps/screenpipe-app-tauri/lib/first-run/learning-window.ts:186` | 消费返回形状/计算学习窗口 | 此处不是独立 HTTP caller |
| `crates/screenpipe-db/src/db/maintenance.rs:69,75` | `query_activity_summary_sql` 经 `consistent_read` 执行 | DB 持有读取 Adapter 与受保护 TEMP VIEW 机制；不应迁入路由新建一套 DB owner |
| `crates/screenpipe-db/src/db/privacy_release.rs:932` | `activity_sources_ready` 检查区间来源释放凭据 | 只覆盖 frames/ui_events receipts，不代表 audio、memory、starred 等所有 sidecar 均已就绪 |
| `crates/screenpipe-engine/src/routes/search/middleware.rs:16–26` | snapshot 选择范围不包含 `/activity-summary` | 单次 DB 读取的一致性不等于整个摘要响应使用同一快照 |

未发现 `workflows.rs` 或 search 路由直接复用本文件私有 helper 的生产调用面。外部消费者通过已有 HTTP Interface 取数；这与私有函数在同文件有几个 caller 是两件事。权限、history、DB 释放视图和外层 middleware 应各按自身合同描述，不能以某一门控替代其余门控。

## 4. 测试静态清单与验证面

**77 项声明 = 父文件 72（42 sync + 30 async）+ hybrid 外置 2 async + key-text 外置 3 async；共 42 sync、35 async，其中 2 项 ignored。全部未运行。** ignored 是 77 项的子集，不另外相加。

### 4.1 父文件 `tests`：35 项同步

| 行 | 测试名 |
|---:|---|
| 1616 | `truncate_text_short_passthrough` |
| 1621 | `truncate_text_exact_boundary` |
| 1627 | `truncate_text_long_gets_suffix` |
| 1635 | `truncate_text_unicode_safe` |
| 1647 | `active_minutes_empty_is_zero` |
| 1652 | `active_minutes_single_frame_is_zero` |
| 1658 | `active_minutes_sums_small_gaps` |
| 1664 | `active_minutes_excludes_idle_gap` |
| 1671 | `active_minutes_cap_boundary_is_strict` |
| 1680 | `active_minutes_ignores_nonpositive_gaps` |
| 1690 | `sql_escape_single_quotes` |
| 1695 | `sql_like_escape_meta_chars` |
| 1702 | `sql_like_escape_quotes` |
| 1709 | `push_snippet_dedupes_case_insensitive` |
| 1723 | `push_snippet_skips_too_short` |
| 1730 | `push_snippet_keeps_distinct_texts` |
| 1738 | `evenly_spaced_indices_include_edges` |
| 1748 | `data_status_ok_with_frames` |
| 1754 | `data_status_ok_with_snippets_only` |
| 1764 | `data_status_not_recording_when_never_captured` |
| 1770 | `data_status_empty_but_recording_when_recent` |
| 1776 | `data_status_no_capture_in_range_when_stale` |
| 1782 | `data_status_unknown_when_recording_skipped` |
| 1790 | `query_status_not_requested_when_no_q` |
| 1796 | `query_status_matched_with_memory` |
| 1802 | `query_status_matched_with_snippet` |
| 1812 | `query_status_no_matches_when_q_set_empty` |
| 1845 | `restricted_activity_summary_clamps_partial_ranges_and_empties_old_ranges` |
| 1873 | `unrestricted_activity_summary_preserves_paid_ranges` |
| 1887 | `guidance_ok_has_no_next_query` |
| 1898 | `guidance_no_query_matches_suggests_retry_without_q` |
| 1913 | `guidance_not_recording_warns_about_capture` |
| 1925 | `guidance_no_capture_in_range_quotes_last_timestamps` |
| 1945 | `guidance_lists_endpoints_used` |
| 1959 | `guidance_omits_disabled_endpoints` |

这些声明直测纯规则/history helper；它们不是带认证、中间件和真实 HTTP Query extractor 的请求验收。

### 4.2 父文件 `db_tests`：30 项异步

| 行 | 测试名 |
|---:|---|
| 2110 | `durations_apps_windows_and_total` |
| 2147 | `overlapping_visible_frames_do_not_inflate_app_hours` |
| 2188 | `idle_gap_excluded` |
| 2203 | `cap_boundary_is_strict` |
| 2230 | `unresolved_frames_count_toward_total_without_becoming_apps` |
| 2259 | `missing_frame_apps_recover_from_recent_ui_event_context` |
| 2290 | `native_frame_app_wins_over_recent_ui_event` |
| 2311 | `stale_ui_event_does_not_invent_frame_context` |
| 2327 | `app_filter_matches_recovered_context` |
| 2349 | `app_name_filter_restricts_totals` |
| 2363 | `empty_range_is_zero` |
| 2379 | `single_frame_has_no_duration` |
| 2390 | `short_window_names_filtered_out` |
| 2405 | `edited_files_from_document_path` |
| 2427 | `audio_summary_groups_speakers` |
| 2461 | `weekly_audio_context_is_not_consumed_by_the_last_few_minutes` |
| 2558 | `audio_context_backfills_capacity_from_one_dense_period` |
| 2600 | `key_texts_from_accessibility_element` |
| 2629 | `key_text_query_is_skipped_when_texts_and_snippets_are_disabled` |
| 2657 | `key_texts_are_balanced_across_weekly_ranges` |
| 2703 | `snippets_sample_screen_text_across_range_not_just_newest` |
| 2743 | `memories_respect_activity_summary_time_range` |
| 2779 | `recording_status_counts_frames` |
| 2794 | `performance_large_frame_set` |
| 2855 | `real_world_rfc3339_timestamp_format` |
| 2895 | `small_range_over_large_table` |
| 2951 | `range_filter_uses_timestamp_index` |
| 2970 | `null_window_still_counts_toward_app` |
| 2984 | `app_name_with_apostrophe_is_escaped` |
| 3000 | `out_of_order_inserts_are_sorted` |

临时 DB/合成数据查询与纯规则参考计算应分开理解：参考计算是 oracle，不是第二次真实 HTTP 调用。`performance_large_frame_set`、`small_range_over_large_table` 和 `range_filter_uses_timestamp_index` 含性能阈值或 EXPLAIN 断言；源码存在阈值不等于本机性能达标，也不证明 protected/hybrid 全模式的查询计划。

### 4.3 父文件 `include_flag_tests`：7 项同步

`3094 defaults_keep_all_heavy_fields`、`3116 key_texts_false_omits_only_key_texts`、`3128 apps_false_omits_only_apps`、`3136 windows_false_omits_only_windows`、`3145 all_three_false_leaves_lean_payload`、`3171 new_flags_default_to_true`、`3181 flags_parse_independently`。

这些是响应序列化/参数形状验证；不要将直接 serde 构造/反序列化等同真实 axum Query extractor、生产 handler 全流程或传输验收。

### 4.4 外置测试：5 项异步

| 文件 | 行 | 测试名与限制 |
|---|---:|---|
| `activity_summary_hybrid_tests.rs` | 122 | `activity_summary_hybrid_reads_only_selected_fallback_payloads`：合成 hybrid/SQL 与 payload 读取验证，不是生产数据验收 |
| 同上 | 150 | `benchmark_activity_summary_hybrid_lookup`：ignored manual benchmark，未运行 |
| `activity_summary_key_text_tests.rs` | 89 | `key_text_work_is_bounded_by_frames_in_the_requested_range`：合成选区查询工作量验证 |
| 同上 | 117 | `key_text_join_preserves_selection_filters_and_recovered_attribution`：真实查询选择、筛选与恢复归因验证 |
| 同上 | 165 | `benchmark_activity_summary_key_texts`：ignored manual benchmark，未运行 |

两个外置文件的存在本身不证明曾发生生产迁移；父内保留 72 项也不证明 Locality 未完成。没有依据据此宣称搬测试必需复制 fixture 或扩大可见性。本次不以测试所在文件为理由实施移动。

### 4.5 簇外消费者测试

`packages/screenpipe-mcp/src/activity-summary-tool.test.ts:41` 为 orchestration mock，`activity-summary-format.test.ts:10` 为格式化测试，`stdio-startup.test.ts:455` 为工具形状/启动合同；与真实引擎 HTTP、SQLite/Parquet、权限/释放链验收分列。activity-ledger 的取数测试使用 mock；learning-window 的返回形状消费也不增加一个真实 HTTP 测试。本次上述测试同样全部未运行。

## 5. Depth、Locality、deletion test 与实施代价

1. **现有聚合 Module 有 Depth。** HTTP Interface 为时间、筛选和 flags，背后隐藏 frame/UI 归因、活动间隔、文字/音频采样、多个数据源和状态/引导装配。若撤销整个聚合 Interface 而让消费者自行拼装，这些必知约束会落到 MCP、React 和 native 的多个调用方；DB Adapter 本身不负责呈现与引导语。保持集中有 Leverage。这不等于“删除一个私有 helper 就会在 N 个 caller 复制”，两者不能混写。
2. **guidance 不另立 Module。** `build_guidance` 的唯一生产调用在 handler:450，`next_best_query` 在其内部:1404。删除 helper 后规则回落到这段 handler/guidance 装配，而不是 `collect_summary_core` 或多个外部 caller。现有私有函数已把规则命名并提供直接测试面；再移文件若不改变 Interface，仅减少父文件行数，未证明新增 Depth/Locality。单 caller 不是否定私有 Seam 的充分理由，纯规则函数也不是另建 Module 的充分理由。
3. **SQL/采样 helper 已本地集中。** 归因 CTE、key-text/semantic/audio SQL 与采样去重有实际行为，删除会使相应片段回落到本文件的查询拼装与 loader；不应称为无价值 pass-through。搬入新文件仍须传递时间、筛选、采样与别名合同，未发现两个入口重复维护同一套可集中策略的证据，也没有需切换的第二 Adapter，故不另设 repository/trait。
4. **handler 与 core 的层次有用。** handler 管请求/history/sidecar/返回，core 管聚合，DB 管一致读取/受保护视图。将全部 loader、类型或测试按行数拆散会改变可见性/导入与验证位置，但不自动减少调用方必知约束。若要进一步隐藏状态与预算，需先证明能够消除哪一条具体配对/顺序约束；本次没有足抵接线与回归成本的方案证据。
5. **行为问题与结构收益分开。** 整响应非同快照、来源 ready 覆盖、history 等号边界和降级可观察性值得后续按具体失败场景调查，但修它们会改变行为，不能夹带到“移动文件”的行为保持片。缺运行证据不是 keep 的理由，只是本次结论的验证限制。

因此整候选判 **keep**。无历史 slice，本次不新建 spec/runner/Module，不移动实现或测试。若未来出现第二个真实摘要入口重复归因/预算政策，或明确的状态封装能减少 Interface 约束，再按该证据重新界定有界 slice。

## 6. 行为线索（仅登记，不在本次修复）

- **C170-B1**：请求先校验 `start >= end` 再 history 裁剪；全旧早返条件是 `end < cutoff`。`end == cutoff` 不早返，裁剪后未再次校验非空，需独立边界验收。
- **C170-B2**：时间格式化为 `%Y-%m-%dT%H:%M:%SZ`，亚秒被截去；范围边缘与 DB 中不同 RFC3339 精度的关系不能由静态格式推断为无差异。
- **C170-B3**：全旧范围无 DB 空响应使用 `privacy=None`，recording/starred 也为 None；与正常查询经释放状态装配的响应不同，不应概括成所有路径均含相同 privacy 信息。
- **C170-B4**：core 完成后并行读取四项 sidecar；sidecar 错误日志后降 None。缺失字段不能一概解释为数据不存在，部分是降级观察。
- **C170-B5**：snapshot middleware 不包含 `/activity-summary`；`consistent_read` 是 DB 操作合同，不证明 core、sidecar、starred 与 ready 观察处在同一响应级快照。
- **C170-B6**：`activity_sources_ready` 只检查 frames/ui_events receipts，不含 audio 和其余 sidecar。错误是 HTTP 503 `privacy_pending`/retryable:true；false 则为 `privacy_processing` 且仍装配已有字段，两者不能混同。
- **C170-B7**：frame 原生 capture metadata 优先；缺 app 时先用直接 frame_id 关联，再用严格 idle 窗口内最新 named UI event。修改 CTE 会同时影响筛选、时长和 key-text 归因。
- **C170-B8**：未解决归因的 frames 仍计入 totals，不凭空变成 app；重叠可见 frame 与严格 gap 上限的时长合同须与消费者解释一起保留。
- **C170-B9**：key-text SQL 有范围/筛选与预算，文字和 snippets 都禁用时可跳过文字查询；音频/屏幕采样跨区间平衡与容量回填不是简单取最新 N 条。
- **C170-B10**：include apps/windows/key_texts 控制字段省略，不等于关闭 edited files、audio 或 totals，也不代表所有取数都随之取消；序列化测试不能代替查询次数验收。
- **C170-B11**：starred 仅在 include、无 app 筛选、无 Pipe 数据限制时读取，11 项探测后最多返回 10 项并带 has_more；history 检查发生于其独立观察时点。
- **C170-B12**：trim 后空 q 不算 memory query，max_memories clamp 1..20；query_status 依据 memories/snippets，而不是所有 core 字段的泛化全文命中。
- **C170-B13**：MCP 摘要与额外 `/search` 是分开的请求；不能把返回的组合上下文描述为同快照或同一完整性声明。
- **C170-B14**：性能/大表/EXPLAIN 与两个 ignored benchmark 只提供源码中的验收意图；未运行，不能据此宣传延迟、内存、选区工作量或混合存储性能已达标。

## 7. 入账、未运行与后续

本次仅变更本报告、`queue.json` 的 C170 调查字段、README 和 HANDOFF 指针。其他 239 候选、origin、旧 current 身份、slice、invariants、implementation、acceptance、integration 与 task_commits 保持原样。

| 维度 | 本次入账后 |
|---|---|
| 候选数 | 240 |
| investigation | 88 pending / 152 reviewed |
| decision | 87 undecided / 127 keep / 26 refactor |
| implementation | 235 not-started / 5 implemented |
| acceptance | 235 not-run / 1 blocked / 4 passed |
| integration | 236 not-integrated / 4 integrated |

静态身份、JSON、候选级差异与提交路径检查不等于产品运行验收。真实 HTTP/router/OpenAPI、认证/Pipe/history/隐私热变更、DB/SQLite/Parquet 并发与快照、失败降级、性能、React/native/多平台均 **not-run**；未运行 Cargo、77 项测试、benchmark、App、服务、真实数据/设备/模型。

后续继续单线调查独立 pending 候选。SDD134 注册协议保持既有 blocked，不重探 4266、不写或补跑其 runner、不修改其文件；043/C125、133 的阻塞动作不重试。不 push、PR、安装或发布。C170 顶层仍 not-started/not-run/not-integrated；文档本地集成不提升这些状态，**SDD039 未完成**。
