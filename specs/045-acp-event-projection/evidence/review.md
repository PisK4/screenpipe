# SDD045 connected-code review

日期：2026-11-26。由主线程直接审查，未运行 agent 或 workflow。范围为固定基线 `56442b1e57ca2fbcf46c7b8a371d0eac4cf14a63`、T001 提交 `dce14f272cf9ff0ae477ad6a58204fb741a560ba` 与 T002 待提交差异；不是 C119 或全仓审查。

## 变更与结论

把 16 个既有无状态 JSON 转换函数及原注释移入私有 `runtime/event_projection.rs`。父 runtime 只增加私有 mod 和显式 use，13 项为 `pub(super)`，3 个内部 helper 保持私有；无公共 Interface、wrapper、第二份实现或依赖变化。

未发现本切片引入的必须修复问题。045 局部验收可交付到当前 feature 分支；不表示已获准合并。假定负载仍为现有本地 ACP runtime 的事件流；没有新增并发、缓存、I/O 或状态所有者。函数原文相同，不声称进行过性能基准或真实 Provider 验收。

## 实际追踪的调用链

| 路径 | 已核对事项 |
|---|---|
| `RuntimeState::handle_update` 的文本、思考与 plan 分支 | 原调用、字段包装和发送次序不变。文本提取仍保留字符串、数组换行、递归内容和序列化兜底；plan 仍保留输入顺序、trim 内容并默认 pending |
| `handle_update` 的 tool_call / tool_call_update 分支 | 同一 ID 清理、父关联、浅合并、首次子调用补行及完成/进度选择。状态写入与移除仍在父 runtime；不把事件发送移入新 Module |
| `close_turn_with_error`、`finish_tool` | 原工具结束字段、错误与后台工具处理未改；仍由原调用者发送，转换函数只返回值 |
| `observe_provider_schedule` | 名称、参数和结果的原调用不变；合成样例均非 Cron 工具，直接返回，不触发调度观察 |
| `permission_detail` → 权限请求处理 | 仍调用同一参数转换以构造展示详情；`automatic_permission_option_id`、选择请求、等待与权限结果均未改，也未执行真实权限请求 |
| `subagent_transcript_capability` → `schedule_extension::add_client_capability` | 能力注册留在父 runtime。后者仅向传入 map 插入能力值；没有把能力注册误归入转换 Module |
| `tests::test_state`、`ParentOutput::Buffer`、`NoopProviderSessionObserver` | 空 provider session、空 terminals、固定合成 ID；发送仅 push 到内存，drain 仅取出内存事件。observer 方法为空；无子进程、协议连接或用户文件读取 |

通过 `rg` 核对了 16 项定义与调用，逐段读取全部迁移实现、父调用链、能力 helper、新增六个测试及内存事件测试。三个内部 helper 不被父 runtime 直接引用；嵌套 `explicit_error` 仍在原函数内部。

## 保真与测试证据

- 固定基线提取两段原文，保留中间的能力注册。除 13 个顶层 `fn` 的可见性外，全部函数、原注释和错误处理逐字一致；16 项无重复定义。
- `verify` 要求剩余产品原文只差计划中的 mod/use；因此所有调用点、状态、进程、终端、鉴权、权限、会话、回合及发送实现保持基线。
- 所有既有测试原文不变；六个新增 characterization 与 T001 实际通过的测试块 SHA-256 同为 `246fa2a548e8ed6811e56120f6ad16ca8ae70f160384f6adaa3f9f40177c852c`。没有迁移后改断言。
- `python3 -I specs/045-acp-event-projection/evidence/run-checks.py after`：Cargo 0、runner 0；23 项逐项 `ok`，23 passed / 0 failed，见 `after.log` 与 `after.json`。T001 成功证据为 `baseline-03.log`，失败尝试保留。
- `python3 -I specs/045-acp-event-projection/evidence/run-checks.py verify`：runner 0，固定原文、既有测试、依赖、文本空白和 11 个注册 worktree 的 feature 指针摘要全部通过，见 `verify.log`。
- 新模块只导入既有 `serde_json::{json, Value}`。Cargo.toml、Cargo.lock、core Cargo.toml 与固定基线相同；未全文件 rustfmt，未新增状态、配置、平台分支或抽象层。
- `.specify/extensions.yml` 实际不存在，无 `after_implement` hook 需要执行。requirements 清单为 16/16，只读未改；两项 Task 串行，T001 提交后才开始迁移。

原始 log/patch 不做空白规范化。完整 staged 检查对原始 patch 的空白上下文行报错已在 acceptance 记录；源码、Markdown、JSON、Python 的限定 staged 检查作为提交门禁，不以清理证据换取全范围通过。

## 省略与剩余风险

未执行真实 ACP/模型、录制或用户数据、凭据、OS 权限、终端生命周期、App native/实机、pin 1.94 工具链、性能基准及全仓验收。实际工具链是已有 stable 1.98.0；保留既有 `block v0.1.6` future-incompat warning，不升级依赖。

保留历史行为，包括工具 ID 与父 ID 不同的清理规则，以及 success/error 的来源优先级；不夹带修复。045 仅覆盖事件转换职责，C119、历史研究 SDD039 和全仓完成状态不变。未合并、push、install 或删除 worktree；其他 worktree 仅为指针摘要检查而只读访问。
