<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: 主动工作回顾

**Input**: `specs/010-proactive-work-review/` 的 spec、plan、research、data-model、contract、quickstart 与合成场景。
**代码基线**: `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`。
**状态**: 37 项全部为后续实施任务，当前均未执行；用户本轮只授权规划。

## Format & Evidence

任务对应 FR/SC，路径均相对仓库根。新文件必须符合项目 header/中文注释要求。`[P]` 仅表示完成所列共同前置后可与另一个不同文件/状态的任务并行，不取消依赖；同文件修改顺序集成。新增测试读取本规格 fixture，不能以重复产品代码的测试代替故障/边界断言。执行结果进入后续 `acceptance.md`，勾选、Analyze 和规划检查都不是功能验收。

## Phase 1: 范围与前置条件

- [ ] T001 更新到最新 Master-2 后，复核 `specs/010-proactive-work-review/{spec.md,plan.md,evidence/baselines.json}` 与 `crates/screenpipe-core/src/pipes/mod.rs`、`crates/screenpipe-engine/src/{structured_outputs.rs,live_views.rs}` 的差异，列全Provider/权限/缓存/删源调用者；不带主目录脏改动。对应 FR-001–016、SC-006；记录新基线和范围，变更需同步规格，不自动扩大实现。

## Phase 2: 共同基础（阻塞全部用户故事）

- [ ] T002 在 `crates/screenpipe-engine/src/work_reviews/tests.rs` 和 `crates/screenpipe-core/src/agents/pi.rs` 建立读取 `specs/010-proactive-work-review/fixtures/work-review-cases.json` 的假时钟、临时存储、假Pi进程与故障注入；区分确定性与人工模型场景，证明不会请求真实Provider/用户服务。对应 FR-002–013/016、SC-001–005；新测试先失败并记录原因。
- [ ] T003 在 `crates/screenpipe-engine/src/work_reviews/model.rs` 定义 Profile、Window、Bundle、Receipt、Candidate、NotificationReceipt 及合同序列化；实现数据模型逐字段 required/nullable、长度、枚举、版本和关系检查。对应 FR-001–008/010–012/016、SC-001–004。约束原文：`schemaVersion = 1`；“标识为服务端生成的非空字符串，最多 128 字符；路径不得由模型输出拼接”；“时间使用 RFC 3339 UTC；start < end；区间为 [start,end)；所有计数为非负整数”；“标题最多 200 字符、单条说明最多 500 字符；每窗最多 12 条事实、12 个候选；超限整体拒绝，不静默截断模型输出”；“来源引用每项至少 1 条、最多 8 条，且只能来自本次冻结证据集；不得接受模型自造 URL、文件路径或来源 ID”；“责任人、截止时间、事件时间无法从证据确定时为 null；观测时间必填；相对时间不能无条件补成精确截止时间”。补齐所有上限±1/空值/额外字段/非法enum用例。
- [ ] T004 在 `crates/screenpipe-engine/src/work_reviews/store.rs` 复用 `src/atomic_file.rs` 实现配置锁、state/不可变receipt、预算、revision/consentEpoch、lease和失效journal；无额外DB writer。对应 FR-002/007–009/011–013/016、SC-001/003–005。约束原文：“单机仅一个配置”“从 1 递增”“默认 false”“第一轮固定 900”“第一轮固定 7”；窗口状态 `pending / running / complete / limited / empty / failed / blocked_privacy / skipped / invalidated`；“每配置同时最多 1 次模型调用；滚动 60 分钟最多 4 次尝试，每窗最多 2 次，120 秒超时；开始前持久扣账，取消与崩溃也不退账”；“结果默认保留 7 天；未处理窗口超过 24 小时变为 skipped；关闭不清空，清空派生不删除原录制”。状态文件指针为发布点；引用缺失/损坏报错隔离，不覆盖为空。
- [ ] T005 在 `crates/screenpipe-core/src/agents/{pi.rs,mod.rs}` 与 `src/pipes/mod.rs` 增加仅专用executor可用的受限调用策略：stdin、无工具/扩展/用户skill/续会话/源API token/普通日志副本/临时prompt；所有启动分支和取消终止均覆盖。对应 FR-008/011/016、SC-004；不支持受限参数则拒绝，普通Pi行为不变。用T002恶意配置/假进程断言最终argv/env/落盘，不能只检查prompt。
- [ ] T006 在 `crates/screenpipe-engine/src/work_reviews/mod.rs`、`src/routes/work_reviews.rs`、`src/routes/privacy_release.rs` 先提供共用身份/有效性守卫与失效journal读取，并在 `src/{lib.rs,server.rs}`、`src/routes/mod.rs` 注册；限制用户通道与绑定Pipe，所有新路由拒绝已知/未知sp_pipe_*，原生通知仅走ServerCore共享Rust服务句柄；拒跨任务token，默认不启用。对应 FR-001/004/011–013/015、SC-004；所有后续内容读/写/通知必须调用同一守卫，不许临时绕过。

**Gate**：T001–T006 完成后才进入故事实现。此阶段不能对用户启用或以部分功能验收。

## Phase 3: User Story 1 - 周期可查证回顾 (P1)

**Goal**：后台按窗口整理，不用打开页面或重新提问。
**Independent Test**：WR-01–08、25、31–33、35；连续四窗、空/失败/limited/恶意输入、旧功能和各入口相同。
**Dependencies**：T001–T006；T014入口等全部安全链完成后才允许启用。

- [ ] T007 [US1] 在 `crates/screenpipe-engine/src/work_reviews/tests.rs` 添加窗口/证据/发布/HTTP合同的失败回归，覆盖WR-01–08/25/31–33/35及旧kit不隐式启用；实际模型归因用人工标注场景，不用替身测试假称已证实。对应 FR-001–004/007–008/011–015、SC-001/004/006。
- [ ] T008 [US1] 在 `crates/screenpipe-engine/src/work_reviews/{mod.rs,executor.rs}` 和 `src/pipes_api.rs` 实现配置revision冲突、显式同意、用户选定预设及Pi Provider解析；密钥走既有机制，不存入Profile，不回落默认云或ACP。对应 FR-001/011/016、SC-004；required providerPresetId/model、enabled默认false、开启生成新consentEpoch，关闭先递增revision且停在途。
- [ ] T009 [US1] 在 `crates/screenpipe-engine/src/work_reviews/evidence.rs` 通过已登记的窄权限身份经loopback `/search`（保留app/window/content与强制PII过滤privacy_filter=true、不向子进程传源API token）按UTC半开范围取证、去完全重复/分页与均衡有界选入；查询错、空、limited分别记录。对应 FR-002–004/008/012–013/016、SC-001/004–005。约束原文：“原始证据仅在内存；输入最多 40 KiB UTF-8、40 条引用，输出最多 64 KiB UTF-8；截断必须标 limited”；冻结releaseEpoch/sourceGeneration，真实ID和精确片段由服务端映射，模型不取证。
- [ ] T010 [US1] 在 `crates/screenpipe-engine/src/work_reviews/executor.rs` 实现 `AgentExecutor` 专用适配器，先扣调用账再调用T005，校验 `work-review-draft.v1`、C01–C06、逐项来源/范围及当前revision；无数据不调用，输出超限/无效整体失败。对应 FR-003–005/008/011/016、SC-001/003–004；一次推理同时包含事实与候选，不让模型直接提交outputs；拦截原始stdout，仅向通用line_tx/on_output_line/AgentOutput传去原文状态，避免Pipe历史副本。
- [ ] T011 [US1] 在 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs`、`src/pipes_api.rs` 和 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs` 同步注册 `agent: work-review`，新增 `crates/screenpipe-core/assets/pipes/work-review/pipe.md` 并在 `crates/screenpipe-core/src/pipes/mod.rs` 的BUNDLED_BUILTIN_PIPES注册；用既有cron `*/15 * * * *` 与启动恢复唤醒（不使用会漂移的every 15m），复用Pipe容量、服务端可信绑定传上下文，第一窗从enabledAt到下个UTC15分钟边界。对应 FR-001–003/008/013–014、SC-001/005–006；旧commitments默认30m/提示词/状态不改。
- [ ] T012 [US1] 在 `crates/screenpipe-engine/src/work_reviews/{store.rs,mod.rs}`、`src/{structured_outputs.rs,live_views.rs}` 和 `src/routes/structured_outputs.rs` 完成唯一receipt提交与可重放双目标投影；遵循 `pending/applied/failed` 投影枚举、`valid/invalidated` 有效性及expiresAt=generatedAt+7天；修投影零模型调用，不覆盖action。对应 FR-007/012/016、SC-001/003–004；测试每个写入间隙崩溃。
- [ ] T013 [US1] 在 `crates/screenpipe-engine/src/routes/work_reviews.rs` 完成config/status/list/detail/run/clear合同与守卫，`limit=20`、范围1–100、稳定游标、no-store、401/403/409/410/422/429/503；run仅当前批次结束窗且受预算，clear先关闭撤销再清派生。对应 FR-001–004/007–009/011–012/015–016、SC-001/003–004；不向Pipe token开放管理入口。
- [ ] T014 [US1] 新增 `crates/screenpipe-engine/schemas/kits/work-review.live-view-kit.v1.json`、`apps/screenpipe-app-tauri/lib/live-views/work-review.ts`、`components/settings/work-review-settings.tsx`，修改 `components/settings/brain-section.tsx`、`lib/live-views/source-cadence.ts` 和 `lib/dev/browser-tauri-mock.ts`，在原入口显示启用/Provider成本/覆盖与缺口，kit安装不能自动开任务。对应 FR-001–004/014、SC-001/006；保持008主题/键盘，无新主导航；测试放 `components/settings/__tests__/work-review.test.tsx`。
- [ ] T015 [P] [US1] 完成T013后，在 `crates/screenpipe-engine/src/cli/{mod.rs,review.rs}` 和 `src/bin/screenpipe-engine.rs` 增加review list/show/status HTTP读包装及合同测试；既有认证，离线明确报错，无data-dir/cache/SQLite直读回退。对应 FR-015、SC-004/006；与T016不同文件，可并行，T011/013的bin注册先合并。
- [ ] T016 [P] [US1] 完成T013后，在 `packages/screenpipe-mcp/src/index.ts` 与 `src/work-reviews.test.ts` 新增只读get-work-reviews；receipt_id与列表参数互斥、默认20上限100，保留HTTP错误语义/认证，无run/config/action/claim工具。对应 FR-015、SC-004/006；可与T015并行。
- [ ] T017 [US1] 更新 `crates/screenpipe-core/assets/skills/screenpipe-api/SKILL.md` 的HTTP/CLI/MCP结果读取、原始证据与AI候选区别，运行桌面 `bun scripts/gen-skill-content.js`，核对仅对应生成副本。对应 FR-015/016、SC-006；不手改generated文件。
- [ ] T018 [US1] 按 `specs/010-proactive-work-review/quickstart.md` 执行core/engine定向测试、桌面新增回归、MCP测试/类型检查，把实际非零测试数、命令、SHA和相关diff写入 `specs/010-proactive-work-review/acceptance.md`。对应 SC-001/004/006；所有尚待US2/US3的端到端验收继续not-run，不能提前开放。

## Phase 4: User Story 2 - 可校正待办候选 (P1)

**Goal**：明确行动成为候选，用户决定后不被刷新覆盖。
**Independent Test**：WR-09–14/35；同锚点沿用、相似不同不合并、无依据日期留空、409不覆盖。
**Dependencies**：T010/T012–014；T018确认基础合同。

- [ ] T019 [US2] 在 `crates/screenpipe-engine/src/work_reviews/tests.rs` 与 `apps/screenpipe-app-tauri/lib/live-views/__tests__/item-actions.test.ts` 添加WR-09–14/35先失败回归，覆盖他人任务、含糊日期、忽略/纠正/稍后/重开、并发版本；对应 FR-004–006、SC-002/006。
- [ ] T020 [US2] 在 `crates/screenpipe-engine/src/work_reviews/{model.rs,executor.rs}` 实现候选筛选和服务端matchKey/id；“只有锚点相同且行动、对象相同才沿用”；`sourceBasis = explicit`；owner/eventAt/dueAt可null、observedAt必填。对应 FR-004–006、SC-002；不按单一向量/模型置信合并，不把引用匹配当语义证明。
- [ ] T021 [US2] 在 `crates/screenpipe-engine/src/structured_outputs.rs`、`src/routes/structured_outputs.rs` 与 `src/work_reviews/mod.rs` 保留既有 `resolve / snooze / correct / dismiss / reopen`，disposition为 `active / resolved / snoozed / dismissed`；以artifact/version检查冲突409，用户纠正/忽略优先，重投影保留当前状态，忽略身份只在7天保留期有效。对应 FR-006/007/016、SC-002/003/006。
- [ ] T022 [US2] 在 `apps/screenpipe-app-tauri/components/settings/{live-view-interactive-list.tsx,live-view-card.tsx}`、`lib/live-views/item-actions.ts` 展示逐项服务端来源、待确认/无依据日期、媒体已淘汰及操作状态，Chat handoff只预填并确认目标；对应 FR-004–006/014、SC-002/006；用 `components/settings/__tests__/work-review.test.tsx` 与既有list/action回归验证无障碍/错误提示。
- [ ] T023 [US2] 在 `crates/screenpipe-engine/src/{live_views.rs,structured_outputs.rs}`、`src/routes/{live_views.rs,artifacts.rs,structured_outputs.rs}`、`src/cli/view.rs` 与 `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs` 补可选evidence/provenance及managed内容的统一读取/导出守卫；旧list不必填新字段，source字符串不冒充验证结果，离线managed无正文，本功能不新增离线正文导出，不从用户已保存的通用备份/导出自动hydrate失效正文。对应 FR-004/006/012/014–016、SC-001/002/004/006；含旧模板/导出/native hydrate回归。
- [ ] T024 [US2] 执行 `quickstart.md` 的engine/frontend定向回归和浏览器mock操作，保存修改前后截图、来源跳转、键盘/亮暗主题及动作持久证据到 `specs/010-proactive-work-review/acceptance.md`。对应 SC-002/006；UI替身不证明后台与native，模型质量留给T034。

## Phase 5: User Story 3 - 可信低打扰提醒与恢复 (P2)

**Goal**：预算、故障和隐私变化可解释；用户另开低频提醒，录制不受后台失败影响。
**Independent Test**：WR-15–30/34/36；重启/睡眠/时区/删源/丢ack/双进程/持续writer。
**Dependencies**：T012/T013/T021/T023；通知只针对有效凭据。

- [ ] T025 [US3] 在 `crates/screenpipe-engine/src/work_reviews/tests.rs` 与新增 `apps/screenpipe-app-tauri/src-tauri/src/work_review.rs` 的测试模块写WR-15–30/34/36故障/假时钟回归；对应 FR-007–013/016、SC-003–005；无真实桌面弹窗/Provider，故障必须命中指定提交阶段。
- [ ] T026 [US3] 在 `crates/screenpipe-engine/src/work_reviews/{store.rs,executor.rs}` 实现启动修复、单配置lease/子进程终止确认、最新窗优先/24h内预算补跑/过期skipped；配置变更或取消使attempt失效，已发布手动返回同receipt。对应 FR-007–009/011、SC-001/003–004；故障不退账，unknown进程不允许下一调用。
- [ ] T027 [US3] 在 `crates/screenpipe-engine/src/routes/{privacy_release.rs,data.rs}`、`src/retention.rs` 与 `src/work_reviews/{mod.rs,store.rs}` 接模式切换/源撤销/删除前journal、范围与文本淘汰后receipt/action/artifact/投影清理，媒体-only仅标媒体不可用；所有缓存/通知点击同guard。对应 FR-011–013/016、SC-004–005；清理失败阻塞派生，不能阻塞采集；不改录制migration。
- [ ] T028 [US3] 在 `crates/screenpipe-engine/src/work_reviews/{mod.rs,store.rs}` 与 `crates/screenpipe-core/src/pipes/mod.rs` 完成7天派生保留、关闭保留/clear先关闭和撤销、普通日志仅ID/计数/机器码；清除原文会话/临时文件/receipt/候选/action/投影残留，不能清原录制。对应 FR-011/016、SC-003–004；测试落盘内容与损坏状态隔离。
- [ ] T029 [US3] 在 `crates/screenpipe-engine/src/work_reviews/notifications.rs` 与 `src/work_reviews/mod.rs` 实现实质新增、稳定通知ID、Rust内部claim/ack和持久预算（无公开HTTP通知路由）；`status = pending/claimed/accepted/unknown/suppressed`；本地每小时及滚动60分钟最多1条、22:00–08:00直接抑制，旧窗/空/失败/只改时间/用户操作不通知。对应 FR-007/010–012、SC-003–004；重复小时/切时区/丢ack不重置，不承诺OS用户已读。
- [ ] T030 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/work_review.rs`、`src/server_core.rs` 与 `src/main.rs` 注册页面无关的后台适配器，通过共享Rust服务句柄取claim/ack，以应用内部work_review身份复用 `src/notifications/{client.rs,routes.rs}` 并增量分类suppressed/accepted/unknown；保留全局master/snooze/quiet和本功能开关、不继承其他Pipe VIP；confirmed发送后按ID查persist，ack不明先查、无新ID重发；点击打开既有Live View指定receipt并重查权限，正文通用不含原文。对应 FR-010–012/014、SC-003/004/006；无新Tauri command/daemon，不改窗口策略；native官方队列测试。
- [ ] T031 [US3] 在 `apps/screenpipe-app-tauri/components/settings/work-review-settings.tsx` 与 `lib/live-views/work-review.ts` 完成独立提醒开关、最新成功/积压/缺口/静默/错误、关闭/清空确认和缓存撤销，页面重开不自动重跑或补弹；修改 `components/settings/__tests__/work-review.test.tsx`。对应 FR-001/003/009–010/012/014/016、SC-003/004/006。
- [ ] T032 [US3] 在 `crates/screenpipe-engine/src/work_reviews/tests.rs` 用既有隔离DatabaseManager/writer注入模型挂起、派生写失败、积压和重启，证明已授权提交持续增长且无第二writer、无回顾锁进入采集；量测方法进入 `specs/010-proactive-work-review/acceptance.md`。对应 FR-008/013、SC-005；不能用/health200代替持久写证据。
- [ ] T033 [US3] 按 `quickstart.md` 运行core/engine故障回归和 `bun run test:tauri work_review -- --nocapture`、`bun run test:tauri brain_views::tests -- --nocapture`，在 `specs/010-proactive-work-review/acceptance.md` 记录结果；对应 SC-003–006；队列/cache不可用记blocked，不绕过构建入口。

## Phase 6: 收尾与交付

- [ ] T034 对 `specs/010-proactive-work-review/fixtures/work-review-cases.json` 的明确承诺/他人任务/打开任务页/助手声称完成/日期/注入进行固定输入真实模型人工评审，把模型ID、设置、用量/延迟、逐条错误写入 `specs/010-proactive-work-review/acceptance.md`；对应 FR-004–005/008/011、SC-001/002/004；需另行授权Provider评估，替身不代替质量结论。
- [ ] T035 用 `apps/screenpipe-app-tauri` 官方本地版E2E构建与隔离harness，验证页面关闭后台、OS通知接受/拒绝/点击、保护与源删除、持续20分钟录制/故障/重启；对照关闭/空闲/推理/积压测CPU/RSS/提交间隔，将环境与原始记录写入 `specs/010-proactive-work-review/acceptance.md`。对应 FR-010/012–014、SC-003–006；不能接管真实安装实例；按实测平台列缺口，Windows另遵专用skill。
- [ ] T036 执行 `quickstart.md` 所列全部相关本地eval与类型检查，复核 `crates/screenpipe-core/assets/pipes/commitments/pipe.md`、手动日报、建议、旧Live View/action/导出兼容；更新 `specs/010-proactive-work-review/acceptance.md` 的精确命令/退出状态/视觉证据。对应 FR-014–015、SC-006；准备PR时把所有相关eval列正文，提交/推送另获授权。
- [ ] T037 逐条核对 `specs/010-proactive-work-review/{spec.md,plan.md,tasks.md,acceptance.md}` 与最终diff、FR/SC/故事、恢复和保留边界一致；全部failed/blocked/not-run继续可见，清除无意占位并交付。对应 FR-001–016、SC-001–006；不改历史验收冒充通过，不自动提交或发布。

## Dependencies & Execution Order

```text
T001 → T002 → T003 → T004 → T005 → T006
  → T007 → T008 → T009 → T010 → T011 → T012 → T013 → T014
  → (T015 ∥ T016) → T017 → T018
  → T019 → T020 → T021 → T022 → T023 → T024
  → T025 → T026 → T027 → T028 → T029 → T030 → T031 → T032 → T033
  → T034 → T035 → T036 → T037
```

这是保守的可直接执行顺序，不为争取并行拆碎共享文件。US1并行例为T015/T016，前置HTTP稳定后分别操作CLI和MCP；US2都触及共享schema/actions，按顺序；US3的journal/恢复/通知共享状态，按顺序。若后续多人开发，先定合同再分配前端/native独立文件，不能并发写main/server/store。

评审时可先看US1的回顾效果作为最小演示；用户可启用的交付必须同时满足全部隐私、恢复、预算和录制安全任务。US2/US3不是用来推迟必要保护的借口。

## Requirement Coverage

下表是任务覆盖，不代表已验证；具体确定性/人工/原生场景见fixture与quickstart。

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 | T003/T004/T006/T008/T011/T013/T014/T031 | T007/T018/T033 → acceptance |
| FR-002 | T003/T004/T009/T011 | T007/T018/T025/T033 → acceptance |
| FR-003 | T009/T010/T011/T013/T014/T031 | T007/T018/T025/T033 → acceptance |
| FR-004 | T003/T006/T009/T010/T020/T022/T023 | T007/T019/T024/T034 → acceptance |
| FR-005 | T003/T010/T020/T022 | T019/T024/T034 → acceptance |
| FR-006 | T020/T021/T022/T023 | T019/T024/T036 → acceptance |
| FR-007 | T004/T012/T013/T021/T026/T029 | T007/T025/T033 → acceptance |
| FR-008 | T004/T005/T009/T010/T011/T026 | T007/T025/T032/T033/T034 → acceptance |
| FR-009 | T004/T013/T026/T031 | T025/T033 → acceptance |
| FR-010 | T029/T030/T031 | T025/T033/T035 → acceptance |
| FR-011 | T005/T006/T008/T010/T026/T027/T028/T030 | T007/T025/T033/T034 → acceptance |
| FR-012 | T006/T009/T012/T013/T023/T027/T030/T031 | T025/T033/T035 → acceptance |
| FR-013 | T004/T006/T009/T011/T027 | T025/T032/T035 → acceptance |
| FR-014 | T011/T014/T022/T023/T030/T031 | T007/T024/T033/T035/T036 → acceptance |
| FR-015 | T006/T013/T015/T016/T017/T023 | T018/T033/T036 → acceptance |
| FR-016 | T003/T004/T005/T008/T009/T010/T012/T013/T017/T021/T023/T028/T031 | T025/T033/T036/T037 → acceptance |
| SC-001 | T004/T009–T014/T023 | T007/T018/T033/T034 |
| SC-002 | T020–T022 | T019/T024/T034 |
| SC-003 | T004/T012/T026/T028–T031 | T025/T033/T035 |
| SC-004 | T005/T006/T008–T010/T013/T015/T016/T023/T027/T028 | T007/T018/T025/T033–T035 |
| SC-005 | T009/T011/T027 | T025/T032/T035 |
| SC-006 | T011/T014–T017/T021–T023/T030/T031 | T018/T024/T033/T035–T037 |

## Blocked & Remaining Work

- 37项全为not-run，当前不实施；没有因为环境故障而blocked的实施任务，因为尚未启动实施。
- 产品默认、首轮排序及预算仍待用户审阅；本文不是默认值已获批准的记录。
- 真实模型/平台/功耗/运行全天均未验证，不能从36个合成场景或Analyze推导产品稳定/质量通过。
- 若当前Pi不能满足无工具/扩展/额外原文副本，T005必须blocked并回到方案评审；不降级普通Pi。
- 本任务不提交、不推送、不安装、不发布；未来实施须另获授权。
