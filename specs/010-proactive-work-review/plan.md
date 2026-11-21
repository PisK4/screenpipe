<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: 主动工作回顾

**Branch**: `feature/proactive-context-plan` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**Input**: `specs/010-proactive-work-review/spec.md`
**代码基线**: `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`，与 spec 相同；本轮没有产品代码差异。

## Summary

先调查 MineContext 的活动、潜在/正式待办、Tips、日报、Feed、通知、刷新和写作辅助，再筛出第一轮：一个默认关闭的主动回顾配置，每 15 分钟对已结束窗口生成摘要与待办候选，用户可查源和纠正；提醒独立开启。完整筛选见 [research.md](research.md)。本计划及任务是后续实施草案，本轮只交付规划。

沿用 Pipe 调度与容量（既有cron `*/15 * * * *` 唤醒，启动也做恢复检查；不使用会随完成时间漂移的 `every 15m`），在 engine 加 `WorkReviewExecutor` 负责固定窗口、取证、预算、无工具模型调用、校验和发布。唯一结果凭据先提交，再投影到既有 Live View；用户操作沿用结构化结果。HTTP、CLI、MCP 共享同一受控读取，原生通知只负责可选投递。standalone与桌面内嵌ServerCore均须接入，不能只改CLI二进制入口。

## Technical Context

- **模块与路径**：`crates/screenpipe-core` 的 AgentExecutor/Pi/Pipe；`crates/screenpipe-engine` 的 Live View、结构化输出、路由、CLI、隐私/删除/保留；`apps/screenpipe-app-tauri` 的既有 Live View 与原生通知；`packages/screenpipe-mcp`。
- **语言与依赖**：基线 workspace 为 Rust 2021；已有 Tokio 1.x、Serde 1.x、serde_json 1.x、Chrono 0.4、tempfile 3；桌面 Next 15.5.21 / React 18.3 / Tauri 2，MCP TypeScript 5.9 / Vitest 4。版本以各 Cargo/JS lockfile 为准。本轮不新增运行时依赖、不升级 Pi、不引入向量库；若受限运行需要当前二进制不支持的能力，应阻塞并另审，而非自动装包。
- **接口与调用方**：AgentExecutor 的 opaque `executor_config` 承载专用限制；Pipe 普通调用保持默认。新增 work-review kit、HTTP 合同及读包装；list.v1 仅增可选逐项 evidence/provenance。修改前列出的调用方与 fixture 见下表。原生适配器不新增 Tauri 命令；若实际需要跨越此边界，先更新计划并阅读 screenpipe-tauri skill。
- **数据与部署**：同一现有数据目录的 `work-reviews/`，配置级文件锁与原子 replace；artifact DB 登记继续走既有 writer。无录制表 migration、无新 DB writer/daemon、无账号门禁。单机单配置；Pi 只用现有已选 Provider 预设与密钥传递机制。第一轮保护读取模式不能生成/展示。
- **验证工具**：确定性 Rust 测试、Bun/Vitest、浏览器 mock；原生适配器只用 `bun run test:tauri` 及本地版 E2E 构建，队列/缓存不可用记 blocked。实机功耗和模型质量另评，不能用 mock 通过代替。
- **性能与资源约束**：每窗最多 2 次、每滚动小时最多 4 次、并发 1、120 秒、输入 40 KiB/40 引用、输出 64 KiB。只约束整理，不约束录制。观察无回顾/回顾空闲/推理/失败积压四组下 writer 提交、CPU/内存与时延；先记录真实差值，不捏造电量收益或“零开销”。

## Constitution Check

规划前已读 constitution 和 AGENTS；设计完成后再次对照。以下为设计符合性，**不是实现验收**。

| 检查 | 规划前 / 设计后结论与依据 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 通过：固定两个源码 SHA、原报告 hash；FR/SC、三故事与非目标明确；默认值是建议；仅规划 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 通过：沿用 Pipe、AgentExecutor、atomic_file、Live View、itemActions、通知；旧 Commitments/手动日报不改；提交点、孤立文件和投影恢复写入 data-model |
| 录制持久化、单 writer、隐私与资源约束覆盖 | 通过：FR-008/011–013/016；无工具、无额外原文日志；删源 journal、保护模式与全部旁路纳入任务；任何整理失败不得阻塞录制 |
| 本地 eval 和目标平台验证进入任务，原生使用官方队列 | 通过：quickstart 明确 Cargo/Bun、mock、官方 native；真实模型/通知/持续录制 not-run，未来记录 acceptance |
| 需求、任务与验收对应；未执行和阻塞不算通过 | 通过：tasks 覆盖表、合成场景 FR/SC 映射；本轮记录 planning-review，产品验收另建 acceptance |

没有申请 constitution 例外。若实施必须扩大权限、改录制 schema、替换执行环境或无法限制 Pi，先回到本规格评审。

## Project Structure

### Documentation (this feature)

```text
specs/010-proactive-work-review/
├── README.md / spec.md / research.md / plan.md / tasks.md
├── data-model.md / quickstart.md / planning-review.md
├── contracts/work-review.md
├── fixtures/work-review-cases.json
└── evidence/baselines.json / sources.md
```

`acceptance.md` 在获准实施后记录真实执行证据；本轮不创建一个空的 passed 验收文件。Analyze 依 skill 只读，结构化结果输出到交付回复，不在分析阶段写文件。

### Source Code (repository root)

下表全是**拟新增/拟修改**，本轮未动。

| 路径 | 操作 | 责任、调用方与 fixture |
|---|---|---|
| `crates/screenpipe-engine/src/work_reviews/{mod.rs,model.rs,store.rs,executor.rs,evidence.rs,notifications.rs,tests.rs}` | 新增 | 专用服务，隔离状态/取证/执行/投递；测试读取本规格合成场景；不造通用框架 |
| `crates/screenpipe-engine/src/{lib.rs,server.rs}`、`src/routes/{mod.rs,work_reviews.rs}` | 修改/新增路由 | 注册服务、AppState、既有认证/范围检查；新合同与错误码 |
| `crates/screenpipe-engine/src/bin/screenpipe-engine.rs`、`src/pipes_api.rs`、`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs` | 修改 | standalone与桌面内嵌服务都注册同一专用 executor/恢复逻辑；从可信 Pipe 绑定传 window/profile，不信任普通 prompt 或任意 executor_config |
| `crates/screenpipe-core/src/agents/{pi.rs,mod.rs}`、`src/pipes/mod.rs` | 修改 | 受限策略、取消/进程终止、专用日志与 stdin 路径；默认普通 Agent 行为不变；核心假进程回归 |
| `crates/screenpipe-core/assets/pipes/work-review/pipe.md` | 新增 | 默认关闭，agent=work-review；仅排队，不让模型自行取证/输出；旧 commitments fixture 保持 |
| `crates/screenpipe-engine/src/{structured_outputs.rs,live_views.rs}`、`src/routes/{structured_outputs.rs,live_views.rs,artifacts.rs}` | 修改 | 每项来源、managed provenance、唯一凭据投影、action 与读取失效守卫；旧 schema 向后兼容 |
| `crates/screenpipe-engine/schemas/kits/work-review.live-view-kit.v1.json` | 新增 | 一份回顾及候选的既有区块，不加主导航；通用 kit 安装不能隐式开启 |
| `crates/screenpipe-engine/src/routes/{privacy_release.rs,data.rs}`、`src/retention.rs` | 修改 | 模式切换/删源/文本淘汰 journal 与清理；媒体淘汰不误删文字；无热路径锁 |
| `crates/screenpipe-engine/src/cli/{mod.rs,review.rs,view.rs}`、`src/bin/screenpipe-engine.rs` | 修改/新增 | HTTP 读包装与旧 view 导出旁路保护，离线不回退读 work-review 正文 |
| `apps/screenpipe-app-tauri/components/settings/{brain-section.tsx,live-view-interactive-list.tsx,live-view-card.tsx,work-review-settings.tsx}` | 修改/新增 | 原入口启停/成本说明、状态/来源/候选；新组件仅管理本功能设置；对应 `__tests__/work-review*.test.tsx` |
| `apps/screenpipe-app-tauri/lib/live-views/{work-review.ts,item-actions.ts,source-cadence.ts}`、`lib/dev/browser-tauri-mock.ts` | 新增/修改 | 类型化 HTTP、保留 action、禁止 cadence 隐式启用；mock 场景；测试放既有 `__tests__/` |
| `apps/screenpipe-app-tauri/src-tauri/src/{work_review.rs,main.rs,server_core.rs,brain_views.rs}` | 新增/修改 | 后台 claim/confirmed通知/ack；旧 native hydration 跳过 managed 正文直读；无新 Tauri command |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/{client.rs,routes.rs}` | 修改 | 仅新增本功能的结果分类，不改旧调用返回；区分静默抑制/持久接收/未知，保留全局通知gate |
| `packages/screenpipe-mcp/src/index.ts`、`src/work-reviews.test.ts` | 修改/新增测试 | 只读 get-work-reviews、身份/离线/失效一致；不添新配置/动作工具 |
| `crates/screenpipe-core/assets/skills/screenpipe-api/SKILL.md` | 修改 | 记录只读结果/原始证据区别；`apps/screenpipe-app-tauri/scripts/gen-skill-content.js` 生成副本，不手改生成文件 |

现有 generic 路由具体文件以基线为准；source index 的 S04/S10/S11 为核对入口。新增文件注释使用中文并添加项目 header，Agent 指令资产遵循 header 例外。

## Implementation & Dependencies

1. **共同基础**：固定数据约束、假时钟/假 Provider/失效 fixture；实现 store、revision、窗口、调用账本。先锁定“发布点在 state”的恢复不变量。完整流程的 journal 读取守卫先接入，未完成时功能不可启用。
2. **US1 有界回顾**：实现受限 Pi 启动，跳过普通 skills/扩展/会话/prompt 文件和日志落盘；校验当前 Pi flags 与最终子进程参数，不支持时 fail closed。引擎使用已登记的专用窄权限身份经loopback `/search` 取本窗文本，沿用其app/window/content与强制PII过滤（专用权限privacy_filter=true）；不以activity-summary/媒体接口代替过滤。身份只在引擎HTTP client内，不传子进程；先确认registry登记成功，未知token不能退化成用户权限。结果再次检查时间与源ID。空窗不调用；只向已绑定 work-review Pipe 开放。冻结材料只经 stdin，父进程只持输出内存至校验，普通日志写 ID/计数/机器码。WorkReviewExecutor不得把Pi原始stdout交给通用line_tx/on_output_line/AgentOutput落盘；仅返回去原文的状态，receipt由专用服务持有。当前 Provider 预设解析继续复用并测试不回落云账号。
3. **US1 发布与读取**：生成 receipt 并替换 state 指针；投影失败状态可重建。同一受控服务供 HTTP/Live View，原生/CLI/artifact/cache先过有效性守卫；保护模式或删除 journal 未收敛时无正文。此时即使 UI 尚未完成，也不能临时暴露无保护结果。
4. **US2 候选与反馈**：同次推理获得明确行动，映射真实来源与时间；同锚点/行动/对象才沿用 ID。复用 action enum 和版本冲突，投影不得清用户决定；多窗证据相似不冒充确定同一任务。新增 kit/界面；保留手动日报、Commitments 和建议。
5. **US3 恢复与提醒**：最新窗优先、预算内补跑、24h缺口；单配置 lease/终止确认；保护/删除/配置改变使迟到失效。native `work_review.rs` 通过ServerCore共享的Rust服务句柄调用内部claim/ack，不增加公开通知路由或额外内部token。专用work_review通知不使用Pipe发布身份；仍服从全局通知开关、暂停/静默和本功能开关，不继承其他Pipe的VIP绕过。confirmed client需分类suppressed/accepted/unknown，HTTP success不等于接收；静默直接抑制，unknown 先查稳定 ID。不依赖页面、不装常驻服务。
6. **跨入口与验收**：CLI/MCP/skills 同一 HTTP，旧导出/metadata路径回归；浏览器视觉/键盘、真实模型人工审查、native通知与持续录制测量。完成后复核 FR/SC 和 diff，再记录 acceptance；不自动提交。

数据模型的细节和限额不在各层另定；以 [data-model.md](data-model.md) 和 [合同](contracts/work-review.md) 为准。三个故事是递增交付：US1 的基础链先就绪，US2 与 US3 依赖其凭据；未完成所有安全守卫前不能向普通用户启用“部分 MVP”。MVP 评审面可只展示 US1，但不允许裁掉 FR-011–013。

可并行：基础完成后，MCP 读包装、CLI 读包装、前端展示、原生通知客户端可以按不同文件分工；engine 同一服务、main/server 注册和共享 schema 按顺序集成，不能把改同一文件的任务标为并行。

## Migration & Recovery

- **启用顺序**：升级代码但所有新配置默认关 → 服务注册/读取失效守卫/恢复检查完成 → 用户选预设并同意 → 创建唯一绑定对象和首窗。安装 kit 或已有其他 Pipe 不构成同意。
- **旧行为**：无旧数据迁移；旧 Commitments 的 30m、meeting_ended、提示词与 action 原样保留。list evidence 字段可选，旧结果不会被冒认为已验证新结果。
- **恢复**：服务启动先锁 state、校验 schema/receipt/attempt → 对孤立/损坏文件隔离并标 error → 终止确认残余子进程 → 修复已提交投影 → 安排最新窗。文件写结果不明先读 state，不直接重复推理。无法确认旧子进程停止时不再启动；不删状态来“修好”。
- **删除与保留**：删除前失效 journal；源删除与清理不是多文件事务，所以 journal pending 时拒绝相关正文。清理失败只阻塞派生结果。7 天清理候选正文、receipt、投影和 action；媒体-only淘汰只减来源可用性。本功能不新增离线正文导出，不从旧导出/备份自动hydrate正文。用户显式保存的通用DB备份或外部副本遵循既有备份权限，无法追溯撤回，需说明；不削弱既有数据备份能力。
- **停用/清空**：UI 关闭先 revision++、取消和停未来触发，保留期内仍可查看；DELETE clear 先关闭且撤销，再清派生，轮询 status 直到完成。不得删录制库或整个数据目录，不改已执行 migration。
- **回退**：先通过新版本停用并确认无在途、导出不含正文的诊断、保留问题目录副本，再回到旧二进制；旧代码无法理解新格式，不应读取它。只删除本功能派生的操作须用户明确选择；回退测试用临时目录，不改真实用户数据或 TCC。

## Validation Plan

精确工作目录、命令与断言见 [quickstart.md](quickstart.md)，均为未来实施后执行；本轮只执行 planning-review 的文档检查。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001–009/011–013/016；SC-001–005 | 根目录 `cargo test -p screenpipe-core work_review -- --nocapture`；`cargo test -p screenpipe-engine work_reviews -- --nocapture` | 合成场景、假进程/时钟、隔离存储和 writer | 实际测试数非0；预算/发布/取消/删源全部断言；无真实Provider请求 | `acceptance.md` 的核心与引擎项 |
| FR-014、SC-006；兼容 | 桌面 `bun run test:vitest lib/live-views/__tests__ components/settings/__tests__/work-review.test.tsx`；`bun run test:automation-pipe-evals`；`bun run test:daily-summary-prompt-evals`；`bun run typecheck` | 既有和新增 mock fixture | 新流程与旧功能通过，不把 generic 日志当事实来源 | acceptance 的前端/兼容项 |
| FR-015；SC-004/006 | MCP `bun run test -- src/work-reviews.test.ts`；`bun run typecheck`；engine 定向测试含 CLI | HTTP 替身、受保护/离线/过期/未授权 | 无缓存回退、无MCP写工具 | acceptance 的公共访问项 |
| FR-010/011/014；SC-003/004/006 | 桌面 `bun run test:tauri work_review -- --nocapture`；`bun run test:tauri brain_views::tests -- --nocapture` | 官方 native 队列，通用通知 fixture | confirmed/unknown/迟到检查，旧hydration保护；队列不可用blocked | acceptance 的native项 |
| FR-013；SC-005 | 隔离 writer 故障测试 + 真实本地版20分钟连续录制，推理超时/积压/失败/重启注入 | 独立数据目录、合成内容；记录硬件、基线/改后同负载 | 授权期间帧持续DB提交；无第二writer；给出CPU/RSS/提交间隔实际差值 | acceptance 的录制/资源项 |
| SC-001–006 | `bun run dev:web` 的浏览器操作；本地版E2E构建和实际App场景；固定文本的真实模型逐条人工评审 | 参见 quickstart 的模型/native条件；不得碰正在录制的安装实例 | 展示/来源/语言/键盘/通知深链可查；模型错误照录 | acceptance 的截图/模型/native附件 |

## Complexity Tracking

新增专用执行适配器、窗口/结果文件和失效 journal 是必要增量：普通 Pipe 没有窗口发布身份，通用输出没有跨目标共同提交，现有衍生读取也不能自动满足新结果删源与隐私语义。沿用现有文件锁、artifact writer、执行器接口与通知减少重复；不引入通用工作流框架、额外数据库或向量防重。若最窄实现无法覆盖这些保证，应报告限制并调整规格，不能只删测试降低要求。
