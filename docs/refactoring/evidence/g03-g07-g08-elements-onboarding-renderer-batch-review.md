<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G03/G07/G08 批次八：元素查询、onboarding 引擎启动与 Windows 覆盖层渲染职责复核

基线：当前计划分支 HEAD `6a2acfebd`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C134 reviewed + refactor（仅有界切片计划，本批不建 spec/branch/worktree、不改产品代码）**，**C019 / C193 reviewed + keep**。本次是静态结构复核，未运行 Cargo、TypeScript、React、Vitest、Tauri、Windows、Direct2D/DirectWrite/WIC、真实 SQLite、App 或平台流程；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-db/src/db/elements.rs` 843 行（5 项文件内测试）、`apps/screenpipe-app-tauri/components/onboarding/engine-startup.tsx` 847 行（App 侧 19 项测试）、`crates/screenpipe-overlay-win/src/render.rs` 1099 行（0 项文件内测试）。
- C134 另核对 `db/mod.rs` 模块声明、`db/search.rs` 的相邻职责、`engine/routes/search.rs`/`routes/elements.rs`、`paired_capture.rs` 与 5 个 db 集成测试文件；C019 另核对 `app/onboarding/page.tsx` 的唯一挂载点、`engine-startup.test.tsx` 的 19 项用例与 `onboarding-first-run.spec.ts` 的 E2E 引用；C193 另核对 `window.rs`/`snapshot.rs`/`preview.rs` 的三个消费者与 overlay crate 的其他模块测试。
- caller 用根目录 `rg` 核对 Rust、TS/TSX、App、engine、examples 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置、迁移、i18n 配置或测试；没有启动 App、Tauri、Windows 覆盖层、Direct2D、SQLite、网络或真实采集。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C134 `crates/screenpipe-db/src/db/elements.rs` — reviewed + refactor（切片计划）

**Interface 与调用方**

- 文件内有两个并列 job：
  1. 帧级关键词搜索：`search_with_text_positions`（`:14`）与 `search_grouped_matches`（`:395`），以及只服务它们的 `SEARCH_EPISODE_GAP_SECS`（`:9`）、`MAX_GROUPING_CANDIDATES`（`:10`）、`select_episode_representatives`（`:570`，仅测试）、`starts_search_episode`（`:602`）、`search_match_from_row`（`:609`）、`MatchingOrigins`（`:638`）、`matching_origins`（`:652`）。
  2. 元素表查询：`search_elements`（`:193`）与 `get_frame_elements`（`:361`）。
- 生产 caller：
  - `engine/routes/search.rs:1728/1754` 的 `keyword_search_handler` 调用 `search_grouped_matches`/`search_with_text_positions`；
  - `engine/routes/elements.rs:800/889` 的 `search_elements`/`get_frame_elements` 调用元素查询；
  - `screenpipe-capture/src/paired_capture.rs:2130/2184` 调用 `get_frame_elements`；
  - `storage/validation.rs:60/65/124/125` 用两个元素查询对拍 SQLite/Hybrid。
- 直接测试面：文件内 5 项（`:690-843`），其中 episode 选择的 3 项（`:713/729/745`）只测帧搜索分组；元素查询的 2 项（`:785/831`）测 `properties` roundtrip 与真实 schema。另有 `keyword_search_order_test.rs`、`keyword_search_accessibility_test.rs`、`bulk_storage.rs`、`on_screen_filter_test.rs`、`storage_snapshots.rs` 五个集成测试文件覆盖两组查询；静态计数，未运行。
- `db/mod.rs:463` 只声明 `mod elements;`；`db/search.rs`（2518 行）已有 `search`、`search_with_tags`、`search_audio`、`get_frame*` 等相邻帧查询，但没有 `search_match_from_row`/`matching_origins`，这两个 helper 只被本文件的两个帧搜索方法使用。

**职责与关键不变量**

- 帧关键词搜索负责：FTS 子查询（`frames_fts MATCH` + `LIMIT 5000`）、可选的 app 过滤与 `ROW_NUMBER()` per-app cap、relevance `CASE`（window/app 命中优先）、`SEARCH_EPISODE_GAP_SECS=120` 的 per-device episode 去重、`MAX_GROUPING_CANDIDATES=5000` 的候选上限、按 representative 批量 hydrate、`search_match_from_row` 的 OCR/a11y/metadata 命中判定与 text positions。
- 元素查询负责：`elements`/`_bulk_element_search`/`_bulk_element_counts` 的 SQLite/Hybrid 分支、可选 FTS/time/app/role/source/on_screen 过滤、`MATERIALIZED` 分页、count 聚合（Hybrid grouped 用 `SUM(e.rows)`）、`get_frame_elements` 跟随 `elements_ref_frame_id` 到 anchor frame、`properties` 透传。
- 两者共享 `DatabaseManager::consistent_read`、`FrameRow`/`ElementRow`、`hydrate_frame_rows` 与 `text_normalizer`，但不共享查询构造、返回类型或 UI 语义；帧搜索的 helper 只服务帧搜索，元素的 SQL 只服务元素查询。`on_screen` 的 `Some(bool)` 只匹配非 NULL 行，legacy NULL 行被排除；`get_frame_elements` 的引用帧跟随与元素查询的分页是两条独立合同。

**Depth / deletion test**

- 帧搜索本身是深 Module：FTS 构造、per-app cap、episode 去重、候选上限、hydration 与命中位置判定都在同一 Interface 后面；删除它会把关键词搜索语义推回 `engine/routes/search.rs` 或 `db/search.rs`，而 3 项 episode 测试与两个集成测试文件固定了最容易回归的分组/排序行为。
- 但当前文件把“帧关键词搜索”与“元素表查询”两个不同 job 放在名为 `elements.rs` 的文件里：调用方分别是 search 路由与 elements 路由，返回类型与 SQL 资源不同，helper 也不交叉。按 job 拆出帧搜索是 **Locality** 收益，不是新增抽象或缩小 Interface；把两个 job 留在同一文件则让文件名与调用方都指向错误的责任面。选择 refactor 的依据是边界可证为纯搬运、caller 不改、测试可按 job 跟随。

**有界切片计划（planned，未实施）**

- 目标文件：`crates/screenpipe-db/src/db/keyword_search.rs`（新建，私有模块）。
- 边界：只移动 `elements.rs:9-10` 的常量、`:14-184` 的 `search_with_text_positions`、`:395-567` 的 `search_grouped_matches`、`:570-688` 的 `select_episode_representatives`/`starts_search_episode`/`search_match_from_row`/`MatchingOrigins`/`matching_origins`，以及 `:694-757` 的 `light_row` 与 3 项 episode 测试；`elements.rs` 保留 `search_elements`、`get_frame_elements`、`mem_db`/`seed_frame`/`INSERT_EL` 与 2 项元素测试。
- 模块接线：`db/mod.rs` 保持现有字母序，在 `mod frames;` 与 `mod maintenance;` 之间增加 `mod keyword_search;`；方法仍是 `DatabaseManager` 的 inherent `pub async fn`，不需要 re-export，生产 caller 与集成测试零改动。
- import 调整：`TryStreamExt` 只在 `search_grouped_matches` 的 `rows.try_next()`（`:503`）使用，`HashMap` 只被要移动的帧搜索代码（`:500/546/580/602`）使用，因此两者随代码移到新文件；`elements.rs` 留下的元素查询不再需要它们。新文件靠 `use super::*;` 取得 `DatabaseManager`、`FrameRowLight`、`SearchMatch(Group)` 以及 `db/mod.rs` 私有的 `use chrono::{DateTime, Utc};`；父模块私有项对子模块可见，无需改 `pub use` 或可见性。
- 公开面不变：`search_with_text_positions`、`search_grouped_matches`、`search_elements`、`get_frame_elements` 的签名、可见性、SQL 与错误类型全部不变。
- 非目标：不改 FTS/排序/episode 语义、不合并两个查询构造器、不新增 trait/抽象/配置、不改 `db/search.rs`、不改任何 caller/集成测试、不拆元素查询、不动 SQLite/Hybrid 存储或依赖。
- 验收前置（由接手 Agent 在独立 worktree 执行，本批 not-run）：
  1. `cargo check -p screenpipe-db`。
  2. `cargo test -p screenpipe-db episode_selection_`（3 项移动后的测试仍按名字可筛）。
  3. `cargo test -p screenpipe-db element_queries_`（2 项留在 `elements.rs` 的测试）。
  4. `cargo test -p screenpipe-db --test keyword_search_order_test --test keyword_search_accessibility_test --test bulk_storage --test on_screen_filter_test --test storage_snapshots`（5 个集成文件，静态清单）。
  5. `git diff --check`；`git status --porcelain` 只应有 `db/elements.rs`、`db/keyword_search.rs`、`db/mod.rs`，无 caller/依赖/配置 diff。
- 停止/重开条件：若移动需要改变方法可见性、`elements.rs` 剩余代码仍引用被移 helper、测试筛选无法稳定命中、或出现非纯搬运的行为 diff，停止并退回 keep 或重新评审边界。
- 当前状态：`slice.spec`/`branch`/`worktree` 均为 null；`implementation` 仍 not-started，candidate acceptance 仍 not-run、integration 仍 not-integrated。

**Behavior clues（不在本项修复）**

- C134-B1：`search_with_text_positions` 与 `search_grouped_matches` 各自复制 where-clause/FTS bind 构造；改关键词搜索语义时必须同时核对两处。拆分不合并这两个构造器。
- C134-B2：FTS 子查询 `LIMIT 5000` 与 `MAX_GROUPING_CANDIDATES=5000` 都在分页前截断候选；结果可能因候选上限而不完整，这是既有性能边界。
- C134-B3：episode 去重按 `device_name` 维护 `last_seen`，`SEARCH_EPISODE_GAP_SECS=120` 内视为同一 episode；不同设备互不影响，metadata churn 不会拆开同一设备 episode。
- C134-B4：`matching_origins` 在 `accessibility_tree_json` 存在时不回退整段 `ocr_text`，只按 a11y 树判定；metadata（app/window/url）命中可以没有 text positions。
- C134-B5：`on_screen` 三态只匹配非 NULL 行；legacy elements 的 NULL 在 `Some(true)`/`Some(false)` 下都不会出现。
- C134-B6：Hybrid 元素查询走 `_bulk_element_search`/`_bulk_element_counts`，count 使用 `SUM(e.rows)`；SQLite 走 `elements` 与 `COUNT(*)`。两条路径必须保持同一 where/bind 顺序。
- C134-B7：`get_frame_elements` 先查 `elements_ref_frame_id`，有值就返回 anchor frame 的元素；元素去重后的调用方拿到的不是请求帧本身的 rows。
- C134-B8：`search_with_text_positions` 的 relevance SQL 用 `query.to_lowercase().replace("'", "''")` 拼入 `LIKE`；这是已注释的转义路径，改动搜索构造时不能绕过。

**风险与下一步**

- 真实 SQLite/Hybrid、FTS、分页、episode 分组、迁移与并发读取均未验证；5 项文件内测试与 5 个集成文件为静态核对，acceptance 仍 not-run。
- 纯搬运仍可能漏 helper/import 或改变测试模块路径；新模块必须保持方法可见性与固有 impl 路径不变。
- 本批不建 spec/branch/worktree，不证明切分后可用；真实搜索与元素 API 行为 not-run。
- 下一步：接手 Agent 从最新 `Master-2` 建独立 worktree，按上述边界实施并写 spec/验收；若出现反向依赖或非纯搬运，退回 keep。

## C019 `apps/screenpipe-app-tauri/components/onboarding/engine-startup.tsx` — reviewed + keep

**Interface 与调用方**

- 唯一公共组件：`default export EngineStartup({ handleNextSlide })`（`:130`），props 只有 `handleNextSlide: () => void`（`:23-25`）。`STUCK_TIMEOUT_MS`（`:30`）、`MAX_ENGINE_WAIT_MS`（`:54`）、`HEALTH_UNREACHABLE_REPORT_AFTER_MS`（`:61`）是导出的测试/行为常量。
- 私有面：`StartupState`（`:27`）、`BootPhaseSnapshot`（`:67`）、`EngineHealthPayload`/`EngineHealthSnapshot`（`:86/91`）、`readEngineHealth`（`:115`）、大量 state/ref/effects 与 JSX。
- 唯一生产挂载点：`app/onboarding/page.tsx:14` 导入，`:343` 在 `currentSlide === "engine"` 时渲染 `<EngineStartup handleNextSlide={handleNextSlide} />`。
- 测试面：`components/onboarding/engine-startup.test.tsx` 19 项 `it`（静态计数），覆盖 meetings-only audio、已健康 ServerCore、capture prompt、idle vision、AX-only、capture 失败/恢复、native 启动、依赖变化重排、auth 401、spawn 不 settle、spawn error、boot phase stall、health 恢复、慢迁移、离屏 beacon、跳过录制、已启动后 unmount 等。`app/onboarding/page.test.tsx:121` 只 mock 组件；`e2e/specs/onboarding-first-run.spec.ts` 依赖 `data-testid="onboarding-engine-startup"`。测试未运行。

**职责与关键不变量**

- 单一 onboarding 引擎启动步骤：完成“引擎已运行则直接 ready；否则 spawn + 轮询 health；同时轮询 boot phase；处理 stuck/error；ready 后延迟推进”的状态机与对应 UI。
- `readEngineHealth` 不把 HTTP 成功当作引擎存活：401/403 视为 `auth_required`，其余必须是带 `audio_status`/`frame_status` 字符串的 health payload；无关服务占用端口不会被误判为引擎。
- `spawnScreenpipe` 与 20 秒超时 `Promise.race`；超时不是错误，health poll 与 stuck timer 继续拥有结果。spawn 报错则立即进入 stuck 并展示 permission/other。
- health poll 每 500ms；boot phase 每 500ms；`TAKING_LONGER_MS=8000` 显示提示；`STUCK_TIMEOUT_MS=15000` 的 stuck timer 在 `captureSetupInFlightRef` 或活跃 boot phase 且未超过 `MAX_ENGINE_WAIT_MS=180000` 时通过 `stuckCheckTick` 重排，否则进入 stuck。绝对上限防止“永远在迁移”静默挂起。
- `markEngineReady` 一次把 server/audio/vision 都置真；meetings-only audio 或空闲视觉管线不要求 capture heartbeat，`/health` 的 503 也不阻止 ready。
- `ensureCaptureSession` 幂等：缓存 in-flight promise，成功清除旧 failure，失败用身份检查只清理本次 attempt；`continue without recording` 调 `stopScreenpipe` 后再 `handleSkip`，避免 port recovery 重新启动采集。
- 推进延迟 1.2 秒（从 mount 计）；推进/跳过前 `ensureDefaultAgent`；`handleNextSlide` 只调用一次由 `hasAdvancedRef` 守卫。

**Depth / deletion test**

- 删除该组件会把 spawn/health/boot-phase 轮询、stuck 计时、错误分类、capture session 编排与 onboarding UI 推回 `app/onboarding/page.tsx` 或每个调用点；19 项测试正是通过这个组件 Interface 固定了这些行为。
- 文件内的 effects/refs/JSX 都围绕同一个“引擎启动屏”状态机，彼此共享 `state`、`bootPhase`、`captureSetupPromiseRef` 与 timer；把它们拆成独立 hook/多个展示组件会新增跨文件状态接口，却不会减少调用方需要知道的启动语义。没有第二个 onboarding 引擎启动实现或第二个消费者需要独立 seam。选择 keep 不是按行数，而是因为 job 只有一个。

**Behavior clues（不在本项修复）**

- C019-B1：`readEngineHealth` 把 401/403 视为 `auth_required`，并要求 health payload 的 `audio_status`/`frame_status` 都是字符串；无关服务返回 200 不会让 onboarding 前进。
- C019-B2：`SPAWN_TIMEOUT_MS=20000` 的超时是“让轮询接管”，不是失败；spawn 报错才立即 stuck。
- C019-B3：stuck timer 通过 `stuckCheckTick` 重排，而不是只依赖 boot phase 字符串变化；`MAX_ENGINE_WAIT_MS=180000` 是绝对上限，超过后即使仍在活跃 phase 也会 stuck。
- C019-B4：`markEngineReady` 不等待 capture heartbeat；`/health` 的 503 在 meetings-only audio/空闲视觉下是预期状态，组件按 payload 形状而不是 status code 判断。
- C019-B5：`ensureCaptureSession` 成功会清 `captureSetupFailureRef`，失败后由后续健康轮询重试；identity guard 防止旧 rejection 清掉新 attempt。
- C019-B6：`stateRef`、`leftDeliberatelyRef`、`appVersionRef`、`hasReportedPollFailureRef` 与 `:265-270` 的 unmount effect 目前没有实际上报调用；注释描述“unmount beacon”“poll failure report”，但 cleanup 只 return。这是遗留 telemetry 死代码/注释漂移，属单独清理线索，不是本项拆分理由。
- C019-B7：health 与 boot phase 都是 500ms 轮询；`isTakingLonger` 8 秒；stuck 15 秒；这些时间常量与 19 项测试耦合，调整必须同步。
- C019-B8：ready 后延迟 `max(0, 1200 - elapsed)` 推进，`ensureDefaultAgent` 失败被吞掉；`handleNextSlide` 由 `hasAdvancedRef` 防重入。

**风险与下一步**

- 真实 Tauri IPC、ServerCore、native capture 权限、Windows/macOS 启动、真实耗时迁移与 19 项 Vitest/E2E 均未运行；acceptance 仍 not-run。
- 保持单一组件；若未来出现第二个引擎启动宿主、需要把启动状态机复用到非 onboarding 页面，或 telemetry 需要独立生命周期，再以具体变化重定 seam；B1..B8 不在本项顺手修。
- B6 的 telemetry 死代码建议另开 cleanup/产品决定，不与本结构判断混在一起。

## C193 `crates/screenpipe-overlay-win/src/render.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`Renderer`（`:169`）、`Renderer::new`（`:181`）、`invalidate_device`（`:204`）、`draw`（`:379`，一次绘制完整帧）、`premultiplied_bgra`（`:1094`）；`Align`（`:124`）与 `Family` 中的 `Align` 是绘制 helper 的参数类型。私有面包括 `format`（`:208`）、`text`（`:253`）、`mono_text`（`:278`）、`icon`（`:292`）、`fill_round`/`stroke_round`/`fill`/`dot`（`:309-342`）、`shadow`（`:352`）、`app_icon`（`:369`）、各 surface 的 `draw_*`（`:420-1038`）、`pick_family`（`:1043`）与 `decode_png`（`:1070`）。
- 生产 caller：
  - `window.rs:67/301/390/610` 持有 `Renderer`，在 layered window 的 render target 上调用 `draw`；
  - `snapshot.rs:36/185/318/408` 在 PNG snapshotter 的 render target 上调用同一 `draw`；
  - `preview.rs:17/220/328` 的 preview/live harness 也走同一 `Renderer`；
  - `lib.rs:48` 声明 `pub mod render`。
- 文件内 0 项测试；overlay crate 的 `layout.rs`（17 项）、`state.rs`、`notification.rs`、`transcript.rs`、`anim.rs`、`text.rs`、`drag_stage.rs` 有单元测试，但都不直接执行 `Renderer::draw`；视觉验证依赖 `preview.rs`/`snapshot.rs` 的 harness。测试为静态计数，未运行。

**职责与关键不变量**

- 单一 Direct2D/DirectWrite 渲染器：`draw` 按 `Layout` 依次绘制 transcript、notification、disclosure，再按 `Health` 绘制 failure/recovering/fixing/recovered 或 chip/dock；所有 surface 共享 `Renderer` 的字体缓存、brush、圆角矩形、阴影、icon 与 app icon 解码。
- 单一像素路径：`draw` 同时服务 live layered window、PNG snapshotter 与 preview harness；模块 doc 明确截图与用户看到的是同一路径，而不是 mock-up。`premultiplied_bgra` 是 `UpdateLayeredWindow` 需要的 BGRA/premultiplied 格式。
- 布局与命中一致性：`draw_notification`/`draw_meeting_notification` 使用 `notification_action_rects` 与 `state.ordered_actions()` 的同一顺序；`draw_failure` 自己重算 restart/dismiss 宽度（22/56），必须与 `layout::failure_hits` 的同一常量与 message 宽度一致。`draw_dock` 的 border 最后画，避免被 hover fill 覆盖。
- 文本/图标：`MONO_ADVANCE=0.60` 与 `fits` 估算等宽字符容量，长标题在这里先 ellipsize；`notification_body_lines` 按词换行、限制行数并在截断时补省略号。`pick_family` 从候选字体中选第一个已安装 family，否则退回第一个候选；icon code points 对应 Segoe Fluent Icons/MDL2。
- 阴影/几何：`shadow` 用 10 个同 alpha 的圆角矩形叠加，1px 向下偏移；注释说明不能用 D2D effect（需要 `ID2D1DeviceContext`，而 `UpdateLayeredWindow` 的 DC 不是），保持软件光栅化。`stroke_round` 内缩半个线宽，避免 layered window 的外描边毛边。

**Depth / deletion test**

- 删除该 Module 会把 Direct2D/DirectWrite/WIC 初始化、字体/格式缓存、brush/阴影/round-rect 原语、app icon 解码与所有 surface 的绘制顺序推回 `window.rs`、`snapshot.rs`、`preview.rs`；三个消费者会各自复制同一像素路径，视觉漂移风险直接回归。文件内没有直接把 `draw` 当测试 seam 的单元测试，但 layout/state 测试固定了它依赖的几何与状态。
- 按 surface 拆成 chip/dock/notification/transcript 多个文件会把 `Renderer` 的私有 helper（`mono_text`/`icon`/`fill_round`/`shadow`/`format`/`app_icon`）变成跨文件的 `pub(super)` 接口，并让同一帧的绘制顺序分散；这增加浅层接口而不增加深度。整个文件是“一个 renderer 的多种 surface”，不是多个不相关 job；没有第二种渲染后端或第二个覆盖层消费者需要 seam。

**Behavior clues（不在本项修复）**

- C193-B1：`Renderer::draw` 是 live window、snapshot、preview 三处的共同像素合同；任何 surface/顺序/颜色变化都会同时影响三处，不能用“只改截图”绕开。
- C193-B2：`MONO_ADVANCE=0.60` 与 `fits` 是等宽字体的宽度估算；更换字体族或字号会改变 ellipsis 截断位置。
- C193-B3：`notification_action_rects` 与 `state.ordered_actions()` 必须同序；`draw_notification` 的文本右边界从 action rects 推导，错序会把标签画到错误按钮上。
- C193-B4：`draw_failure` 内的 `dismiss_w=22`/`restart_w=56`/`message_w` 与 `layout::failure_hits` 手工同步；修改 failure 布局必须同时改绘制与命中。
- C193-B5：`shadow` 是 10 环 uniform alpha + 1px 偏移的软件近似，不是 D2D effect；改成 effect 会要求 `ID2D1DeviceContext`，与 `UpdateLayeredWindow` 路径冲突。
- C193-B6：`draw_chip` 用 `RESTING_OPACITY` 做 50% 静息；meeting badge 与 dock 的 meeting dot 保持全强度，是“必须被看见”的例外。
- C193-B7：`draw_dock` 的 border 最后画；`draw_health_progress` 的三点相位来自动画时钟；这些顺序/阶段直接决定视觉反馈，不能按 helper 随意重排。
- C193-B8：`pick_family` 的 fallback 与 icon code points 是 Windows 字体/字形合同；缺字体时 DirectWrite 静默回退，仍可读但字形可能不同。
- C193-B9：`render.rs` 没有直接单元测试；真实视觉由 preview/snapshot harness 验证，当前批未运行。layout 测试只覆盖几何，不证明绘制像素正确。

**风险与下一步**

- 真实 Windows Direct2D/DirectWrite/WIC、layered window、DPI/多显示器、snapshot/preview harness 与视觉回归均未运行；0 项文件内测试，acceptance 仍 not-run。
- 保持单一 renderer + 单次 `draw`；若未来出现第二种渲染后端、需要把某个 surface 独立复用到非 overlay 宿主，或视觉测试要求独立 seam，再以具体变化重定；B1..B9 不在本项顺手修。

## 批次结论

- 三项均 **reviewed**：C134 为 **refactor + 有界切片计划（planned，未实施）**，C019 与 C193 为 **keep**。
- 本批不新增 spec/branch/worktree，不改变产品代码、依赖、配置、迁移或测试；C134 的 `slice.spec`/`branch`/`worktree` 仍为 null，candidate implementation 仍 not-started。
- C134 的收益是 Locality：把帧关键词搜索从 `elements.rs` 的文件名/元素查询 job 中分离；不新增抽象、不缩小 Interface、不改 caller。C019 是单一 onboarding 引擎启动状态机 + UI；C193 是 live/snapshot/preview 共用的单一 Direct2D renderer。两者均不因行数或内部 surface 数量拆分。
- 真实 Cargo/TypeScript/React/Vitest/Tauri/Windows、Direct2D/DirectWrite/WIC、SQLite/Hybrid 与 App 平台验收均 not-run；三个候选 acceptance 仍 not-run，integration 仍 not-integrated。
