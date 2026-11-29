# C160 — Live Views 剩余职责静态复核

> 本报告记录源码职责、调用关系与测试声明的静态复核，不是运行验收。
> 本轮未改产品代码、未运行 Cargo、测试、App、router 或真实数据流程。

- 日期：2026-11-29
- 候选：C160，`crates/screenpipe-engine/src/live_views.rs`
- 复核基线：`a3b2fe3652d628e9699df79df8e9f4457485b971`
- 候选结论：reviewed / keep；无新增 slice

## 1. 基线与范围

本轮针对 C160 已登记候选文件的剩余职责作完整静态复核，涵盖模块 Interface、真实 callers、测试归属、外层权限与历史模式门，以及结构收益和实施代价。只读定位相邻 HTTP adapter、CLI/native/扩展消费端、调度注入点及相关中间件；没有把行为线索扩大为本片修复范围。

| 文件 | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/live_views.rs` | 1761 | 62041 | `68c4413735222d114ca629ddf167c6da848a06c7` | `f648db9203c333c3e03f563506f3b99c0e39b37989ccc4f9a481feb383625ee6` |

## 2. 职责与 Interface

该 Module 将 live-view 模板合同、模板存储与面向消费者的解析规则集中起来：读取及迁移旧版 v1 store 到 v2；校验模板及绑定 block；根据模板和输入编译 targets；在 `with_store` 所持锁内持久化后按既有顺序调用 `sync_targets`（`crates/screenpipe-engine/src/live_views.rs:899–905`）；并将模板、target 值及运行数据 hydrate 为消费端使用的视图。调度上下文 helper 另将 pipe 所需的 live-view 上下文收敛到同一模块。

这不是单纯 JSON 文件 adapter：Interface 同时承担模板版本兼容、绑定约束、稳定 target 编译、锁内写入顺序与 hydrate 合并等调用方无需各自重建的规则。

## 3. Callers 与外围合同

| 消费者 | 调用方式与职责 |
|---|---|
| `crates/screenpipe-engine/src/routes/live_views.rs` | 薄 HTTP adapter；将路由请求转交给 live-view Module。五个 `/live-views*` 路由在 `crates/screenpipe-engine/src/server.rs:977–995` 注册。 |
| `crates/screenpipe-engine/src/cli/view.rs` | CLI 直接调用 Module 导出视图，不经过 HTTP adapter。 |
| `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs` | 五个 native 命令直接使用 Module：`list_brain_views`（:872）、`list_brain_view_template_kits`（:919）、`install_brain_view_template_kit`（:927）、`save_brain_view`（:964）、`delete_brain_view`（:975）。 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/live-views.ts` | 扩展通过 HTTP live-view 路由消费视图与模板。 |
| `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1351` | engine 调度路径注入 `scheduled_live_view_run_context_for_dir`。 |
| `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:855` | native 调度路径调用同一 `scheduled_live_view_run_context_for_dir`。函数定义位于 `crates/screenpipe-engine/src/live_views.rs:984`，`:990` 再委托纯 helper `:923`。在 `crates/screenpipe-core/src/pipes` 未发现该调度 helper 的 caller；纯 helper 的生产使用由本模块调度入口持有，其余命中为本模块测试。 |

**权限与外围门（源码静态定位，未运行验证）：**

- `/live-views*` 路由不在 `crates/screenpipe-engine/src/server.rs:337–348` 的 `is_api_auth_exempt_path` 名单内；按源码注册关系，这些路由需要 API key 或 pipe token 认证。
- `crates/screenpipe-engine/src/search_only.rs:21–69` 的 `history_request` 未包含 `/live-views` 前缀；quit-history 路径在 `:72–76` 对该请求持有 `MUTATIONS.read()` 并返回 409 `search_only`。本报告登记此模式差异，不调整白名单或锁范围。
- `crates/screenpipe-engine/src/pipe_permissions_middleware.rs:85` 先通过 `is_endpoint_allowed` 检查 pipe token；route helper `crates/screenpipe-engine/src/routes/live_views.rs:34–56` 又拒绝 pipe token，且 helper 会拒绝只读 handler，拒绝文案仅提模板编辑。静态证据显示两层防御重叠，范围与文案不完全一致；本轮不改权限策略或文案。
- 非 Pipe 身份不等于可推定为人类身份；本文没有据此推断调用者类型。

## 4. 测试声明与验证面

静态清点共 **25 项同步测试声明**：核心模块 17 项、HTTP adapter 1 项、CLI 2 项、native 5 项；没有 handler `tokio::test`，没有 ignored 测试。**全部 not-run。**

| 文件 / 位置 | 数量与测试名 | 静态验证面 |
|---|---:|---|
| `crates/screenpipe-engine/src/live_views.rs:1288,1333,1349,1374,1421,1451,1479,1491,1508,1530,1581,1624,1636,1652,1683,1692,1735` | 17：`scheduled_context_covers_every_dashboard_the_pipe_feeds`、`scheduled_context_is_absent_for_pipes_without_live_view_blocks`、`today_starts_at_local_midnight_and_rolling_presets_end_now`、`template_compiles_only_bound_blocks_into_stable_targets`、`template_revision_rejects_stale_edits`、`agent_reads_one_editable_template_without_hydrated_values`、`bundled_template_fixture_conforms_to_v1_contract`、`templates_saved_before_time_ranges_default_to_today`、`fixed_period_policy_rejects_an_incompatible_selection`、`changing_block_intent_invalidates_the_previous_target_value`、`store_v1_migrates_matching_kits_to_period_policy_and_intents`、`bundled_kits_declare_every_pipe_used_by_their_templates`、`daily_memory_is_not_a_second_time_dashboard`、`process_map_has_source_backed_stages_for_a_connected_canvas`、`kit_rejects_an_undeclared_pipe_source`、`migrates_the_unreleased_desktop_store_without_deleting_it`、`upgrades_the_unreleased_portable_binding_to_a_tagged_source` | 同模块规则、模板/迁移与存储生产 Interface 的静态测试声明；未运行。 |
| `crates/screenpipe-engine/src/routes/live_views.rs:140` | 1：`pipe_tokens_cannot_mutate_templates` | 只断言 `reject_pipe_token` helper 返回 403；不调用 handler，不验证 HTTP 路由或中间件。 |
| `crates/screenpipe-engine/src/cli/view.rs:414,422` | 2：`static_html_export_escapes_template_content_and_has_no_scripts`、`markdown_export_uses_indented_json_for_pipe_payloads` | 只验证 CLI 导出字符串。 |
| `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs:1050,1068,1079,1109,1125` | 5：`brain_adapter_preserves_the_portable_block_contract`、`every_template_kit_uses_installable_bundled_pipes`、`canvas_document_round_trips_with_revision_checks`、`canvas_rejects_unknown_blocks_and_dangling_arrows`、`deleting_a_live_view_removes_its_canvas_document` | native 适配与 canvas 合同测试声明；未运行。 |

`apps/screenpipe-app-tauri/e2e/specs/brain-overview.spec.ts:686,1615,2119,2175,2225,2458` 仅由静态检索定位到 Brain Live Views suite 与 canvas 调用点；未完整阅读该 E2E 文件、未运行，也不将其计入本报告的行为覆盖结论。没有任何测试在本轮执行，以上数量只表示声明存在。

## 5. Depth、Locality 与 deletion test

**结论：keep。** 该 Module 的 Leverage 来自将模板版本契约、v1→v2 迁移、block 绑定校验、target 编译、锁内持久化与 `sync_targets` 顺序、hydrate 合并集中在一个 Interface 后。若删除 Module，这些规则会落回六类消费者：HTTP adapter、绕过 HTTP 的 CLI、五个 native 命令、扩展 HTTP 消费端，以及 engine/native 两个调度注入点。消费者将分别承担迁移、编译或持久化顺序知识，Locality 会变差；保留可避免这些知识在不同调用路径分叉。

Canvas 文档是同一 live view 的第二份持久化，但其 block id 校验依赖 `list_live_view_templates` 提供的模板知识，未形成能独立承载该合同的 Module。因此 canvas 的存在并不支持将模板校验与 view store 再拆成另一个 Module。

结构判断不以文件长度、单 caller 或未运行测试为理由；本候选不新增产品 slice。

## 6. 行为线索与风险（本轮不修）

1. templates、targets 与 canvas 没有共同事务；native 删除先处理模板/targets，再处理 canvas，两个持久化步骤不具原子性。
2. hydrate 失败不会回滚此前已经持久化的模板。
3. `/live-views*` 不在 API auth exemption；在 quit-history 模式中该路径不匹配历史读白名单，源码路径会持读锁并返回 409。
4. pipe 权限中间件与 route helper 存在重叠拒绝；helper 对只读端点也拒绝 pipe token，但文案仅提编辑模板。

以上是静态发现，不在本次职责复核中改变行为或扩大实施范围。

## 7. 结论与未运行项

C160 investigation 标记为 reviewed，decision 为 keep；无新 slice。复核覆盖职责、Interface、调用者、静态测试声明、Depth、Locality、deletion test 与结构代价。本轮不修改产品代码，不执行 Cargo、测试、router、App、canvas/template 写入或真实数据流程；25 项测试、已定位的 E2E、认证/quit-history/pipe 权限链全部 **not-run**。因此本报告不构成运行验收，不提升 C160 的 implementation、acceptance 或 integration 状态；SDD039 仍未完成。
