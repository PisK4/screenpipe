<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# R01 Pipe runtime 职责复核

## 基线、范围与结论

- 日期：2026-11-25；当前实施基线 `e7203685b6f933116be7a5f9f825b653c775f163`，调查时总控 HEAD `3dd2e74e9f8f25dd5c40cb52f49a58421b1ccda0`，其相对基线只有总控文档变化。
- 当前 `crates/screenpipe-core/src/pipes/mod.rs` 与基线 blob 都为 `47fecb3133eec10491b38ec957c5720d0635aa1e`。重新核对当前 interface、caller 和测试，不以 blob 相同替代调查。
- **结论：keep 现有 PipeManager 深 owner；本轮不移动或合并三条执行路径。** 配置、schedule、process-result 规则有潜在内部 seam，但未承诺实施，不用没有运行验证作为保持原样的唯一理由。
- 这是静态结构判断；Cargo、构建、真实调度/模型/进程/平台验收均 **not-run**；未集成。只读源码，不访问真实设置、录制或凭据，不启动产品。

## Interface 与状态 owner

`pipes/mod.rs:3166–3226` 的 `PipeManager` 持有 pipe 注册表、内存日志、运行句柄、执行 id、shutdown/scheduler handle/generation、可选 `PipeStore`、权限与 MCP registry、回调、fallback registry 和事件并发计数。执行器由宿主注入，子进程实际属于 `AgentExecutor`，而不是一个新的 manager adapter。

- 两阶段构造：`new` 后注入设置/registry/回调，再放入外层 `Arc<Mutex<_>>`；桌面 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:821–919`，独立引擎 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1339–1377`。
- 启动顺序：install builtins → load → recovery → scheduler。阻塞式 `run_pipe` 不能持外层 mutex 等待（`pipes/mod.rs:4198–4203`）；HTTP 使用后台入口（`pipes_api.rs:370,385`），CLI 使用阻塞入口（`cli/pipe.rs:92`）。
- `PipeStore:1663–1795` 是现有持久化 seam；当前只有 `crates/screenpipe-engine/src/pipe_store.rs:28` 的 SQLite 生产 adapter，CLI 可传 None；不声称存在两个已验证 adapter，不新增抽象。
- public interface 除 manager 外还包含配置/执行 DTO、frontmatter、schedule、agent resolution、日志诊断和 callback types。`take_extra_context`、`clear_extra_context`、`start_pipe_background_with_context` 的全仓生产路径搜索只有定义；这是宽 interface 的维护代价，不是删除授权。

## 当前 caller 与测试面

生产构造点：engine `bin/screenpipe-engine.rs:1339`、CLI `cli/pipe.rs:42` / `cli/install.rs:96`、桌面 `server_core.rs:821`。主要消费面：

| 消费面 | 当前位置与使用 |
|---|---|
| HTTP 管理 | `crates/screenpipe-engine/src/pipes_api.rs:13–25,130–693`：manager、创建错误、安装、配置、执行/停止、schedule preview |
| Engine routes | `routes/pipe_store.rs:284,292,369,389,463,532`；`routes/meetings.rs:431,435`；`routes/artifacts.rs:985,989`；`routes/workflow_pipeline.rs:127`；`routes/workflow_catalog.rs:376` |
| Agent/model | `crates/screenpipe-core/src/agents/pi.rs:334,774,801,5516`；`workflows/model_choice.rs:5,34`；`crates/screenpipe-engine/src/local_chat.rs:25,86–87` |
| App 宿主与诊断 | `server_core.rs:821–921,1451`；`main.rs:1572`；`recording.rs:1417`；`search_only.rs:441–452`；`brain_views.rs:939`；`diagnostic_logs.rs:1407`；`agent_event_emitter.rs:43`；`notifications/routes.rs:133–141`，均在 `apps/screenpipe-app-tauri/src-tauri/src/` 下 |
| 评测 harness | `crates/screenpipe-semantic/evals/pipes/installed.rs:10,892–894`，不是桌面生产运行证据 |

测试源码：`pipes/mod.rs:9417–15218`（226 个测试）；`pipes/builtin_migrations.rs:969–1869`；engine `pipes_api.rs:701–1608`、`pipe_store.rs:608–1511`、`routes/pipe_store.rs:594–785`、`tests/workflow_timing_e2e.rs`；App `store.rs:3473–3508` 的本地 pipe 保留测试；semantic eval `installed.rs:1407–1529`。均未运行。

内嵌测试跨内部 seam：`pipes/mod.rs:9777,9963` 等直接读 running/logs/pipes；`:11774–11832` 直接读 scheduler_handle/generation/shutdown_tx。移动状态 owner 会需要迁移对应测试或扩大可见性，不是免费改文件位置。生产实现到 `:9416`，尾部 5802 行为测试；不能只搬测试达成行数目标。

## 错误、恢复、资源与权限合同

- `CreatePipeError:59–101` 由 `pipes_api.rs:605–640` 映射 HTTP 400/409/500；限额 token、诊断文本和分类不可顺手统一。
- list/store 查询、日志回退与执行完成持久化的错误策略不同：`list_pipes:3785–3789` 吞查询错误，`get_logs:3996–4040` 回退内存，`get_executions:4063–4110` 传播错误；完成路径多处 best-effort。不得把它们改成一个通用失败策略。
- 主线程抽查 `startup_recovery:3438–3464`：清孤儿 PID → 标 orphan running → prune executions → offload 归档；失败 warn、顺序不改。
- PID=0 表示已占位而无子进程；`start_pipe_background_inner:4338–4342` 明确不能写 App 自身 PID。内存 running、磁盘 run.pid 与真实执行句柄各有职责，不替换成普通锁抽象。
- generation/watch/abort 的 stop/Drop 顺序保留（`:7838–7859,9396–9411`）；事件 claim、权限 token、回调、事件 semaphore 的生命周期不外移。
- 三条路径当前不同：主线程抽查后台 `:4363–4406` 仅选首个 agent/default；阻塞 `:4915,5489–5533` 使用 effective ids 并递归推进 fallback；scheduler `:7105–7108,7516–7566` 另有推进逻辑。统一执行路径需要行为决定，不是纯移动。
- 事件只读依赖 trigger + config（`:4552–4557,5220–5225,6988–6993`）；不能因为去重扩大或缩小权限。

## Depth、Locality 与 deletion test

- **Depth**：创建、后台启动、停止和恢复隐藏磁盘/PID、准入、执行器、权限、日志和持久化复杂度。删除 manager 会把这些知识散给 HTTP、CLI、App、routes 和 SQLite adapter，复杂度回流；因此保留深 owner。不是用实现行数证明 Depth。
- **Locality**：运行状态、恢复和回调靠近 owner；代价是 schema、cron/时区、错误分类、文件归档与 provider 解析共处一个文件，阅读成本高。三条执行路径存在重复且语义分叉，但加一个大参数内部 wrapper 不会消除这份知识。
- 配置/parse/serialize、schedule 的 should-run/next-run、process-result 分类分别存在规则族 seam。将其作为 private implementation 的有界抽取可能改善 Locality；需要保持同族规则、旧路径和测试一起，不新增转发层。它们不是必须立即拆出的三个待办，也不把内部 seam 误称第二个 adapter。
- **保留代价**：文件仍为 15218 行，public surface 较宽，纯规则与状态代码仍共享编译单元；接受这一成本以避免在缺乏状态时序等价证据时制造更宽的内部 interface。未来改动这些规则时可重新评估有界整理，不把 keep 当成功能验收或永久免审。

## 可复核命令与主线程抽查

以下均退出 0（搜索得到定义亦为命中，不证明运行行为）：

```sh
git rev-parse e7203685b6f933116be7a5f9f825b653c775f163:crates/screenpipe-core/src/pipes/mod.rs
git hash-object crates/screenpipe-core/src/pipes/mod.rs
git diff --stat e7203685b6f933116be7a5f9f825b653c775f163..3dd2e74e9f8f25dd5c40cb52f49a58421b1ccda0
rg -n '\b(take_extra_context|clear_extra_context|start_pipe_background_with_context)\b' crates apps
```

主线程用 Read 抽查当前 `:3430–3474,4320–4434,4890–4969,5470–5554,11757–11851`，确认恢复顺序、首 agent 与 fallback 差异、测试访问私有状态。其余调用/测试清单来自只读调查汇总。未再次执行全文件审计，不把精确 public 项计数当结构门禁。

## 后续边界

R01 记为 reviewed + keep；implementation not-started、acceptance not-run、integration not-integrated。合并执行路径、缩 public surface、修改权限/fallback/恢复均不属于本次结论。全仓主线转入已证明跨域复用的 C125 writer 独立 SDD，不以 R01 的静态复核宣称整轮完成。
