<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 来源索引

源码是本轮判断已接线能力的依据，README、界面文案与旧研报只作线索。以下均为**静态阅读**，不证明真实模型结果或用户当前运行状态。Screenpipe 行号属于 `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`，MineContext 永久链接属于 `171c7a9ea8091e326ddcf0f10718aa1b58c83c65`，读取时间见 [baselines.json](baselines.json)。

## 用户提供的报告

本机原文件：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.archify/explainer-minecontext-competitive-20261119-181942/minecontext-competitive-report.html`。SHA-256 和旧代码基线在 baselines.json；未复制 2 MB HTML 到规格。原报告不是本轮当前源码的替代证明。

## MineContext（官方仓库固定提交）

| 编号 | 定位 | 支持的判断 |
|---|---|---|
| M-CFG | [config/config.yaml:224–252](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/config/config.yaml#L224-L252)；[consumption_manager.py:62–81](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/managers/consumption_manager.py#L62-L81) | 15m活动、30m待办、60mTips、08:00日报；内存时间水位 |
| M-START | [component_initializer.py:164–207](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/server/component_initializer.py#L164-L207)；[consumption_manager.py](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/managers/consumption_manager.py) | 启动 scheduler、初次延迟、后续 Timer；配置取消不等待旧callback |
| M-ACT | [realtime_activity_monitor.py:60–241](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/generation/realtime_activity_monitor.py#L60-L241) | 活动摘要、分类、代表截图、metadata潜在待办、查询上限 |
| M-TODO | [smart_todo_manager.py:57–449](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/generation/smart_todo_manager.py#L57-L449)；[sqlite_backend.py:92–123](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/storage/backends/sqlite_backend.py#L92-L123) | 空历史文本、0.85过滤、缺日期补1/3/7天、embedding失败跳过、context_reference未存；未发现到期扫描/生成推送生产者 |
| M-UI-TODO | [to-do-card/index.tsx:125–184](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/pages/home/components/to-do-card/index.tsx#L125-L184) 和 342–385；[DatabaseService.ts](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/main/services/DatabaseService.ts) | 增删改/完成等操作；8am文案与30m配置不符；操作未同步向量清理。删除embedding方法存在但仓库搜索未找到caller |
| M-TIP | [smart_tip_generator.py:46–221](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/generation/smart_tip_generator.py#L46-L221)；[prompts_zh.yaml:1081–1127](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/config/prompts_zh.yaml#L1081-L1127) | 6h模式、1天旧Tips、评价/规划/风险等、最多一轮工具；非确定性防重 |
| M-REPORT | [generation_report.py:34–109](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/generation/generation_report.py#L34-L109)；[consumption_manager.py:171–241](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/managers/consumption_manager.py#L171-L241) | 滚动24h、小时切分并发5、DailyReport写入；当天存在性检查、30m检查日调度 |
| M-EVENT | [event_manager.py:55–88](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/managers/event_manager.py#L55-L88)；[GlobalEventService.ts:12–100](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/services/GlobalEventService.ts#L12-L100) | 内存1000队列取后清空；前端30s轮询；活动排除 |
| M-FEED | [pages/home](https://github.com/volcengine/MineContext/tree/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/pages/home) 与 [NotificationProvider.tsx](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/context/NotificationProvider.tsx) | ProactiveFeed展示Tip/日报、打开或关闭；非持久消费凭据 |
| M-NOTIFY | [NotificationProvider.tsx:34–51](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/context/NotificationProvider.tsx#L34-L51)；[GlobalEventService.ts](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/services/GlobalEventService.ts) | 聚焦应用内/失焦系统通知；检查事件生产者及点击接收端后，未发现Todo生成或周报生产链/具体内容深链 |
| M-REFRESH | [schedule-next-task.ts:6–42](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/main/background/task/schedule-next-task.ts#L6-L42) | 15s查询最新activity；监控页5s刷新不是生成频率 |
| M-COMPLETE | [completion_service.py:59–294](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/completion/completion_service.py#L59-L294)；[completion_handler.js:199–299](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/web/static/js/completion_handler.js#L199-L299)；[Vault.tsx:28–102](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/frontend/src/renderer/src/pages/vault/Vault.tsx#L28-L102) | Web输入建议、阈值与数量；chat_client未初始化；桌面Vault没有调用该completion链 |
| M-MERGE | [config.yaml:95–143](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/config/config.yaml#L95-L143)；M-START | 全局merger默认关闭；不等于面向用户推送 |
| M-WEEKLY | [README.md:81–92](https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/README.md#L81-L92)；M-CFG/M-REPORT | 周报是宣传/枚举线索；对generation、manager、route与前端事件引用搜索未发现生产链。此处是限定提交的缺失证据，不声称所有分支都没有 |

## Screenpipe（本轮已提交源码基线）

下列路径相对仓库根；行号便于 `git show <基线>:<路径>` 后核对，不引用主目录其他 Agent 的未提交修改。

| 编号 | 源码定位 | 支持的判断 |
|---|---|---|
| S02 | `crates/screenpipe-core/src/pipes/mod.rs:355–410,1431–1510,3038–3090,3269–3335,6129–6195,6952–7010`；`crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1650–1725`；`src/pipes_api.rs:283–320,516–560`；`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:820–925`；`crates/screenpipe-core/src/pipes/mod.rs:8431–8475,8634–8660` | Pipe配置/执行/启动恢复/调度、注册executor与Live View上下文；通用成功不等于逐窗有效结果；desktop/standalone独立接线，interval按完成时间漂移，cron可复用 |
| S03 | `crates/screenpipe-core/assets/pipes/commitments/pipe.md:1–45`；`crates/screenpipe-engine/schemas/kits/commitments.live-view-kit.v1.json` | 默认关、30m、meeting_ended、稳定ID与12项提示词；kit不是服务端正确性保证 |
| S04 | `crates/screenpipe-engine/src/structured_outputs.rs:24–61,95–158,753–820,933–1045`；`src/routes/structured_outputs.rs:127–235,334–370`；`src/atomic_file.rs:1–115` | 64KiB、顶层evidence、actions/version、只做长度级引用检查；逐目标锁/先artifact后commit非跨目标事务；文件锁/replace可复用 |
| S05 | `crates/screenpipe-engine/src/live_views.rs:235–264,718–728,923–1005`；`schemas/kits/daily-memory.live-view-kit.v1.json`；`apps/screenpipe-app-tauri/lib/live-views/{source-cadence.ts,item-actions.ts}`；`src-tauri/src/brain_views.rs:872–947` | 通用list字段、模板/调度上下文、Daily memory、cadence自动启用、action/Chat交接、native本地hydrate |
| S06 | `apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx:48–79,189–240`；`lib/daily-summary-pi.ts:35–78`；`lib/daily-summary-prompt.ts:14–70` | 手动生成/页面缓存、Provider解析与ACP不支持、完成归因约束 |
| S07 | `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs:149–225,386–430,524–550` | 首启检查、activity-summary、稳定通知ID、持久摘要状态与confirmed投递 |
| S08 | `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs:87–145,164–243`；`lib/hooks/use-auto-suggestions.ts:9–110` | 原生10m/会议更新、资源guard、search-only、UI轮询；是提问建议 |
| S09 | `apps/screenpipe-app-tauri/src-tauri/src/notifications/client.rs:78–100,136–190`；`notifications/store.rs:313–360`；`notifications/routes.rs:149–190,300–405,433–520`；`notifications/gate.rs:1–100` | 稳定ID、confirmed与persist查询、重复去重、通知设置；HTTP成功可能是gate抑制，需分类；OS接收不等于用户已读 |
| S10 | `crates/screenpipe-engine/src/routes/live_views.rs`；`src/cli/view.rs:14–110`；`src/routes/artifacts.rs:509–560,880–925`；`packages/screenpipe-mcp/src/index.ts:333–370,575–600` | HTTP/CLI/metadata/artifact分散入口；CLI本地直读；MCP现有来源查询与反馈，无周期回顾读工具 |
| S11 | `crates/screenpipe-engine/src/routes/privacy_release.rs:14–60`；`src/routes/data.rs:20–115`；`src/retention.rs`；`src/pipe_permissions_middleware.rs:109–120`；`src/routes/search.rs:1092–1115,1533–1555` | protected-reads的旁路阻断与epoch、范围删源、媒体/全文保留策略；没有本功能派生清理；未知Pipe token回退用户身份，不能当新权限保证；search有PII过滤而activity-summary不能等同 |
| S12 | `crates/screenpipe-core/src/agents/mod.rs:155–235`；`src/agents/pi.rs:1830–1905,1990–2070`；`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:2133–2140,2217–2231,8425–8452` | executor_config可扩展；core Pi普通工具/扩展路径；桌面已有allowed_tools/no-tools，不能推定core具备同样保证 |
| S13 | `specs/008-uiux-design-system-refresh/contracts/workspace.md`；`docs/VISION.md`；`docs/DESIGN.md` | 现有工作区、主题/无障碍与产品范围；不是新增主导航授权 |
| S14 | `crates/screenpipe-core/assets/skills/screenpipe-api/SKILL.md`；`apps/screenpipe-app-tauri/scripts/gen-skill-content.js` | 公共skill权威源与生成入口 |

源码中“没有某调用”的结论来自限定路径及全仓库引用搜索，不是某一行能单独证明。后续实施前必须重新核对基线及这些调用关系，不能只更新SHA继续引用旧结论。
