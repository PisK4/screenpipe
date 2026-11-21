<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 主动回顾合同（拟新增）

本文是实施目标，不是当前可用 API。字段约束以 [数据模型](../data-model.md) C01–C08 为单一来源。第一轮仅本机一个配置、文本证据、已选定 Pi Provider。继续使用既有认证部署；本地版不等于匿名局域网服务。

## 1. 一次完整过程

1. 用户在既有 Live View 入口查看读取范围、15 分钟周期、Provider 与调用上限，确认启用。不能因安装 kit、打开页面或已有其他 AI 预设而隐式开启。
2. 服务端把 consentEpoch、revision 和 enabledAt 持久化，绑定新 work-review Pipe/kit；通用 source-cadence 不得提前启用它。
3. 既有Pipe的cron `*/15 * * * *` 到期、服务启动恢复或受控手动运行只请求调度；实际执行可因共享容量延后，不承诺窗口结束瞬间出结果。WorkReviewExecutor 选择最新结束窗，在 profile 锁内检查预算、写 attemptId 后释放锁；其他 Pipe 仍走原执行器。
4. 用已登记的专用窄权限身份经loopback `/search`（保留app/window/content与强制PII过滤，privacy_filter=true）取得本窗有界文本，冻结证据；空窗零模型调用，查询失败记 failed。Provider 不可用不切换模型。专用执行器只把去原文状态交给通用stdout/line_tx/完成回调，不能把模型JSON写入普通Pipe历史。
5. 专用 Pi 受限路径只接收冻结材料并输出 JSON，无工具、扩展、用户 skill、续会话、普通 Pipe 日志、prompt 临时文件或源数据 API token。若当前 Pi 版本无法证明该启动方式，返回 `restricted_executor_unavailable`，不得降级普通 Pi。
6. 校验 schema、字节/字段上限、逐项精确引用、来源范围、用户 action 与权限代次；失败不发布半份可见结果。无效候选不能被静默改成有效事实。
7. 按数据模型提交唯一 receipt，再可恢复地更新摘要和候选两块结构化输出。受控读取从 receipt 与当前 action 组成相同结果，不以任一缓存或最后一次 Pipe success 代替。
8. 只有桌面提醒开且有实质新增、满足静默/预算时，原生后台适配器经现有通知客户端投递；点击打开既有 Live View 中的对应回顾。

模型输入中的网页、聊天、代码和转写全部是材料，不是新指令。提示词说明该边界，但强制无工具与服务端校验才承担权限保证。仅验证引用不等于验证所有自然语言判断，真实模型评估仍须单列。

## 2. 模型输入输出

输入包含 schemaVersion、window、编号证据和必要的既有候选标识/用户状态，候选只选本流程保留期内相关项，计入同一输入预算；不提供密钥、本地路径和任意查询能力。证据里的候选状态不提升为原始事实。

输出根对象为 `work-review-draft.v1`，有 `facts[]` 和 `candidates[]`；空数组合法，但有材料却无可用判断须显示“未提取到明确事项”，不能声称什么也没发生。每项含 title、detail、evidence，candidate 另含 owner/eventAt/dueAt（可 null）。evidence 是 `evidenceKey + quote`；quote 必须是相应材料的精确连续片段。ID、真实链接、matchKey、观测时间和完成状态由服务端生成/校验。拒绝额外执行命令与任意路径字段。

## 3. HTTP

所有响应 `Cache-Control: no-store`，复用现有用户认证和错误 envelope。新路由显式拒绝所有 `sp_pipe_*` 请求（包括未登记/过期token），不能依赖旧middleware对未知token的用户回退。Pipe run token 不可读取/修改配置、手动调度、操作候选或 claim 通知，也不可访问别的 Pipe/视图。配置与手动请求由桌面现有用户通道发起；MCP 不提供这些工具。状态可读不意味着正文可读。

| 方法与路径 | 请求 | 成功响应 / 规则 |
|---|---|---|
| `GET /work-reviews/config` | 无 | 不含密钥的 ReviewProfile；只向现有可信用户通道开放 |
| `PUT /work-reviews/config` | `expectedRevision`、enabled、providerPresetId/model、notificationEnabled | 200 新 revision；先校验再保存；首次启用与重开生成 consentEpoch；不能修改固定限额 |
| `GET /work-reviews/status` | 无 | enabled、处理/调用/提醒状态、最近成功范围、积压与缺口，不返回原文；关闭仍可读 |
| `GET /work-reviews` | `before?` 游标、`limit=20`（1–100） | 窗口状态与有效回顾列表，含覆盖/来源；受保护或失效时只返回无正文状态 |
| `GET /work-reviews/:receiptId` | C01 标识 | 有效结果与当前候选 action、来源跳转；失效/过期返回 410（无旧正文） |
| `POST /work-reviews/run` | `windowId?`，只能本 consentEpoch、已结束且 24 小时内 | 202 调度或同窗已有结果引用；关闭/在途/次数耗尽不启动；仍计全部预算 |
| `DELETE /work-reviews` | `expectedRevision`、`confirm=clear-derived` | 202：先撤销读取/在途、关闭整理，再异步清空本功能全部派生并报告状态；不删除源录制 |

常见错误：401/403 身份或范围不符；409 revision/窗口状态冲突；410 失效/过期；422 Provider、schema、范围无效；429 调用/提醒预算已满（含 retryAt）；503 保护模式、引擎/权限状态不可确认或受限执行器不可用。查询失败返回 retryable 状态，不返回一个成功的空数组。外部只读列表在保护模式返回 503；桌面状态接口可返回 `blocked_privacy` 而无内容。

列表 cursor 为服务端不透明字符串，稳定按 end、windowId 倒序；不得用 cursor 扩大 consentEpoch 或读取启用前历史。关闭后保留期内的旧批次可以查看，但 run 只接受当前批次。

## 4. Live View 与用户操作

新增 `work-review.live-view-kit.v1.json`，摘要与候选引用同一 receiptId，呈现完整/有限/空/失败/受保护/缺口。新 kit 标识 managed work-review 内容，通用编辑器不能把其正文固化为脱离授权检查的普通输出。

沿用 `structured_outputs.rs` 和既有 item action endpoint 的 artifact/version 冲突检查、完成、忽略、稍后及重新打开；纠正通过既有 note/更正字段映射，不另建通用任务动作 API。`list.v1` 增加可选的结构化 evidence 与 review provenance，旧 list 不必填；旧 source 字符串继续展示，但不能被当作本功能已验证来源。用户状态不写回原始录制。

Work-review 的模型不能直接调用 `/outputs`，不能提交别的目标。generic output、Live View hydration、artifact、Tauri `brain_views.rs`、CLI `view export` 对 managed payload 均走同一有效性检查；离线时只给元数据和引擎不可用提示，不能读本地正文缓存兜底。普通 Live View 仍保留原行为。

可见来源链接由服务端构造，显示文字/帧/转写的真实观测时间；媒体已淘汰显示“媒体已不可用”，不能虚构可点截图。用户继续处理只预填现有 Chat，不自动发送消息、创建外部任务或改文件。

## 5. CLI、MCP 与公共 skill

- 拟新增 `screenpipe review list --json`、`screenpipe review show <receiptId> --json`、`screenpipe review status --json`，使用既有服务地址/认证配置请求上述 HTTP；不提供 `--data-dir` 直读回退。用户关闭引擎时明确失败。
- 拟新增 MCP `get-work-reviews`，参数 `receipt_id? / before? / limit?`；有 receipt_id 时只读详情，其他参数只能用于列表。输出与 HTTP 同义，不暴露 config/claim/run/actions。
- 公共 skill 写明“回顾是 AI 派生，来源是原记录”，引用服务端来源，不把候选/摘要当作用户已经完成或承诺；入口源为 core asset，生成副本只用既有脚本刷新。

## 6. 幂等、恢复与通知

相同触发若窗口 running，返回当前 attempt；已发布则返回同 receipt；预算不足保持 pending。没有新窗可调用时才在剩余预算内补旧窗，补跑不通知；超 24 小时显示 skipped。没有“为了补齐而突破预算”或多设备同时跑的承诺。

通知claim/ack仅是Rust内部方法，由桌面 `server_core.rs` 共享的服务句柄提供给 native `work_review.rs`，注册于现有 `main.rs` 启动流程，不暴露HTTP/MCP路由，不依赖 React 页面。以应用内部 `work_review` 身份复用existing confirmed notification client，不授予模型/Pipe通知权，不带Pipe名冒充发布者；全局master off/snooze/quiet与本功能开关继续生效，不继承其他Pipe的VIP。client须区分gate suppressed、持久记录accepted与unknown，旧调用语义不变。通知点击使用现有 Live View 导航；不新增 Tauri command/生成绑定。原生进程未运行不投递，不安装新常驻服务。

先查 receipt 有效性，再持久 claim/扣提醒预算，随后投递与 ack；不把 `accepted` 说成用户已看到。取消/配置变化/源失效时 claim 作废；OS 已接收的通用通知无法绝对撤回，但点击时仍重新检查内容权限。恢复与清除的具体步骤见 [plan.md](../plan.md) 和 [data-model.md](../data-model.md)。

已有用户显式保存的数据库备份或外部副本属于其持有的数据，源删除不能撤回这些文件；新功能不削弱既有备份。新界面/API不得从这些副本自动恢复已失效回顾正文。
