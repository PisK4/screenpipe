# C167 — Pipes API 职责静态复核

> 本报告记录源码职责、调用关系与测试声明的静态复核，不是运行验收。
> 本轮未改产品代码，未运行 Cargo、测试、App、生产 router、服务或真实数据流程。

- 日期：2026-11-29
- 候选：C167，`crates/screenpipe-engine/src/pipes_api.rs`
- 复核基线：`64e256c3db5f4120ece7eddc2f3c5249468dbcaa`
- 候选结论：reviewed / keep；无新增 slice

## 1. 基线与范围

本轮复核 C167 候选的剩余职责，涵盖 Module Interface、真实 callers、静态测试声明、外围认证与暂停模式、Depth、Locality、deletion test 及拆分代价。SDD 038 已交付的 pipe 列表/搜索与 `POST /pipes/create` 行为不是本轮待重做内容；这里只把 create 的既有合同作为职责证据。`crates/screenpipe-engine/src/routes/pipe_store.rs` 中的存储与并发写入属于 C166，不在 C167 白名单。`docs/features/pipes.md:201–202` 的语言状态矛盾仅登记，不在此修复。

| 文件 | 行数 | 字节 | Git blob | SHA-256 |
|---|---:|---:|---|---|
| `crates/screenpipe-engine/src/pipes_api.rs` | 1608 | 58764 | `0668c1e97957563cf8f93d5aa55e942b07ce2c1b` | `2951a1299ce074123e9cac411546134392ffc73dc0c062abc49581627d6533e3` |

复核基线中的候选 blob 与登记 blob 相同；该身份不代表代码已运行或验收。

## 2. 职责与 Interface

该 Module 不只是把请求转交给 pipe manager 的薄 adapter。它集中 HTTP handler 及调用合同，包括执行/停止、执行与 session history、配置与 schedule preview、install/create/delete、favorites 和 setup；同时承担参数校验、状态门、错误到 HTTP 状态的映射、执行上下文选择与文件访问编排。

关键 Interface 约束包括：

- `run_trigger_type` 只把 `onboarding` 作为非 manual trigger，其余值归为 `manual`（`crates/screenpipe-engine/src/pipes_api.rs:279`）。
- run 必须可被 execution store 追踪；缺 store 时拒绝启动，错误为 `pipe execution history is unavailable; refusing to start an untrackable run`（`:315–319`）。
- meeting-summary 要求正 `meeting_id` 和非空 `meeting_end`，否则返回 `meeting_summary requires a positive meeting_id and meeting_end`（`:329–335`）。canonical `run_context` 优先于 legacy `notification_context`，meeting-summary context 再覆盖两者（`:337–352`）。
- `stop_pipe` 对 `Stopping` 与 `StopPending` 都维持成功语义（`:415–428`）。execution 列表默认 100 条并限制在 1–500；`include_output=false` 仅返回 metadata（`:442–459`）。execution 缺失或归属不匹配为 404、读取错误为 500；session 依据记录文件读取，缺失/不匹配为 404、读取错误为 500（`:462–520`）。
- config/setup 错误映射为 400（`:523–535`）。create 的重复映射为 409、无效输入为 400、reload/其他 I/O 错误为 500；quota/permission 错误保持各自 400 映射（`:592–640`）。
- favorites 在文件拷贝前释放 manager 锁，避免持锁跨越磁盘工作（`:676–699`）。

这些行为要求 caller 知道触发条件、错误语义和顺序，因此不能把本文件描述为只转发调用的浅 Module。

## 3. Callers 与外围合同

| 消费者 | 调用方式与职责 |
|---|---|
| `crates/screenpipe-engine/src/server.rs:1076–1184` | 注册与装配 pipe HTTP handlers；真实生产路由及中间件本轮未运行。 |
| `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` | 桌面 pipe 管理与新建 UI；新建流程消费 `/pipes/create`。 |
| `apps/screenpipe-app-tauri/components/pipe-store.tsx`、`apps/screenpipe-app-tauri/components/first-run/next-steps.tsx` | 桌面 store/onboarding/下一步流程消费 pipe 接口。 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands/native_actions.rs:553` | native action 调用 `/pipes/{id}/run`。 |
| `packages/screenpipe-mcp/src/index.ts:940–1056` | MCP 消费 list/run/log 等接口。其 create-pipe 路径（`:967–1032`）写入 `pipe.md` 后调用 install/enable/run，**不调用** `/pipes/create`。 |
| `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1356`、`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:860` | engine 与 native scheduler 复用 `format_run_context`（定义于 `crates/screenpipe-engine/src/pipes_api.rs:290`）。 |
| `crates/screenpipe-engine/src/cli/pipe.rs` | CLI 有直接 core/store 路径；本轮未建立其为 C167 HTTP Interface caller 的证据，不将其计作该 API 的消费者。 |
| `crates/screenpipe-engine/src/routes/pipe_store.rs:297,377` | 复用 `pipe_setup_failure`。该路由的存储及并发写入职责属于 C166；复用点只用于说明 helper 已共享，不扩大 C167 范围。 |

**认证与外围门（源码静态定位，未运行验证）：**

- `crates/screenpipe-engine/src/server.rs:337–348` 将 `/pipes/store*` 列为 API-auth exemption；其他 `/pipes/*` 请求需要 API authentication。
- pipe endpoint permission 的 `is_endpoint_allowed`（`crates/screenpipe-core/src/pipes/permissions.rs:251–321`）按“无 API rules 时 unrestricted → 显式 deny → `BOUND_OUTPUT_ENDPOINTS` → 显式 allow → 默认 allowlist”求值。默认 allowlist 对 `/pipes` 只开放 `GET /pipes/info`；admin wildcard `method="*"`、`path="/*"`（`:526–527`）可开放更多，不能据默认规则推称 pipe token 永远不能管理。
- `crates/screenpipe-engine/src/pipe_permissions_middleware.rs:109–114` 对未注册的 `sp_pipe_` token 走普通用户请求分支，而非一概拒绝；本轮只登记该行为，不调整策略。
- `crates/screenpipe-engine/src/search_only.rs:21–69,71–85` 的历史读请求不含 `/pipes`；quit-history/suspended 模式下相关请求持有 `MUTATIONS.read()` 并返回 409 `search_only`。本轮不改白名单或锁范围。

## 4. 测试声明与验证面

源码静态清点为 **20 项测试声明：6 项同步、14 项异步、0 项 ignored；全部 not-run**。这次复核以当前源文件中的测试属性和函数声明为准；较早摘要中“18 项（6+12）”的计数与源码不符，不沿用。

| 文件 / 位置 | 数量与测试名 | 静态验证面 |
|---|---:|---|
| `crates/screenpipe-engine/src/pipes_api.rs:720,740,977,988,1007,1015` | 6 sync：`only_accepts_onboarding_as_a_non_manual_api_trigger`、`setup_failure_retains_wrapped_filesystem_causes`、`joins_non_empty_connection_context_blocks`、`live_view_run_context_is_explicitly_authoritative_and_scoped`、`ordinary_run_context_does_not_claim_live_view_authority`、`run_body_accepts_canonical_and_legacy_context_fields` | trigger、错误来源、上下文拼接与字段/优先级 helper 声明；未运行。 |
| `crates/screenpipe-engine/src/pipes_api.rs:758,842,897,955,1219,1299,1381,1396,1441,1465,1524,1544,1566,1590` | 14 async：`setup_handlers_preserve_permission_denial_and_recover`、`update_config_http_rejects_legacy_preset_and_accepts_ai_agent`、`setup_handlers_report_only_actual_cap_suppression_as_quota`、`installs_a_trusted_bundled_pipe_without_the_remote_store`、`run_api_returns_and_reads_the_exact_new_execution`、`meeting_summary_run_is_tracked_for_the_exact_meeting`、`stop_api_returns_not_running_when_pipe_is_absent`、`schedule_preview_returns_summary_and_next`、`stop_api_returns_stopping_for_running_pipe_with_real_pid`、`stop_api_returns_stop_pending_before_pid_is_available`、`create_pipe_http_succeeds_then_conflicts_and_refreshes_memory`、`create_pipe_http_rejects_invalid_name_and_content`、`create_pipe_http_maps_limit_and_reload_failures`、`create_pipe_http_preserves_permission_denial` | 临时目录、局部 Router/oneshot 与 fake runner 等声明覆盖 setup/config/install/run/stop/create 的部分行为；未运行。它们不等同完整生产 HTTP、auth middleware、server 路由装配或真实调度验收。 |

本轮没有执行任何测试、构建、生产 router、认证链或服务；声明存在不表示通过，也不提升 C167 的 acceptance 状态。

## 5. Depth、Locality 与 deletion test

**结论：keep。** 正向证据一：`pipe_setup_failure` 被 `crates/screenpipe-engine/src/routes/pipe_store.rs:297,377` 复用；`format_run_context` 被 engine 与 native scheduler 复用。已有共享知识有明确 owner，单独搬动这些 helper 只是 relocation，没有形成新 Depth 或更清楚的 Seam。

正向证据二来自 deletion test：删除 `pipes_api.rs` 不会消除其合同。create 的 409/400/500 映射、config/setup 的 400、stop 的 `Stopping`/`StopPending` 成功语义、execution/session 的 404/500、execution-store 启动门、canonical/legacy/meeting-summary 的上下文优先级，以及 favorites 在磁盘 I/O 前释放锁，都必须由承接 HTTP 的 server/handler 实现重新拥有；各桌面/MCP 调用点仍需依赖这些具体响应和顺序。engine/native 调度路径也仍需要 context framing 规则。把它们拆散会让 Interface 约束和修改知识离开当前共同 owner，降低 Locality，而不是让复杂度消失。

C167 中未识别到满足净收益门槛的内部 slice；**判 keep、无 slice 即为完整结构结论**。不为行数、单一 caller 或测试声明数量制造拆分。C166 的 storage/concurrent-write Module 不因复用 helper 纳入本候选。

## 6. 行为线索与风险（本轮不修）

1. `/pipes/store*` 与其他 `/pipes/*` 的 API-auth 准入不同；默认 pipe allowlist、无规则放行和 admin wildcard 的组合不能简化成“pipe token 一律只读”。
2. quit-history/suspended 模式不把 `/pipes` 视为历史读请求，相关请求会持读锁并返回 409；本轮只登记该门。
3. 未注册 `sp_pipe_` token 按普通用户请求分支处理；本轮不改变身份策略。
4. 执行状态/上下文顺序、session 文件读取及 favorites 锁释放顺序是既有 Interface 合同；任何后续实现不得借重构改变这些行为。
5. `docs/features/pipes.md:201–202` 的语言状态描述互相矛盾；仅记录，不在 C167 修复。

这些是源码线索，不是本轮功能缺陷判定或实施授权。

## 7. 结论与未运行项

C167 investigation 标记为 reviewed，decision 为 keep；没有新增 slice。本轮已复核职责、Interface、调用者、测试声明、Depth、Locality、deletion test 与拆分代价。产品代码零修改；20 项测试声明、完整生产 HTTP/router/auth、quit-history 与 pipe permission 链、MCP/桌面真实调用、scheduler 和真实数据流程全部 **not-run**。因此本报告不构成运行验收，不提升 C167 的 implementation（仍 not-started）、acceptance（仍 not-run）或 integration（仍 not-integrated）状态；C166、SDD 038 的既有交付和 C134 blocked 状态均不改变，SDD039 仍未完成。
