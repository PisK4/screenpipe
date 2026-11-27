<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G08/G01/G02 批次六：Windows 覆盖层几何、Workflow 文档编辑器与图像 PII worker 职责复核

基线：当前计划分支 HEAD `2626f546a32735e7d277a717ff1bb1ddbdd8db7d`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C192 / C218 / C199 reviewed + keep**。本次是静态结构复核，未运行 Cargo、Windows、React、Vitest、ONNX、SQLite、真实图像或 App；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-overlay-win/src/layout.rs` 932 行（17 项文件内测试）、`packages/workflows-ui/src/workflow-editor.tsx` 850 行、`crates/screenpipe-redact/src/image/worker.rs` 942 行（10 项文件内测试）。
- C218 的直接测试在 App 侧：`workflow-timing.test.tsx` 7、`workflow-block-types.test.tsx` 2、`workflow-questions.test.tsx` 5、`workflow-walkthrough.test.tsx` 12、`workflow-document-exports.test.tsx` 6、`local-editor-parity.test.tsx` 11，共 43 项 `it`（静态计数，未运行）。
- caller 用根目录 `rg` 核对 Rust crate、workflows-ui、App、engine 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 Windows 覆盖层、Tauri/App、React/Vitest、ONNX、SQLite、真实图像/采集或网络。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C192 `crates/screenpipe-overlay-win/src/layout.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`Rect`（`:15`，`new/right/bottom/contains/inset/offset`）、平台尺寸常量（`:51-73`）、`Layout`（`:82`）及其 `hit_test`（`:101`）、`translated`（`:111`）、`press_can_drag`（`:133`）、`is_opaque_at`（`:148`）、`is_in_corridor`（`:168`）、`is_notification_at`（`:181`），以及 `compute`（`:227`）与 `notification_action_rects`（`:411`）。`dock_cells`、`failure_hits`、`transcript_hits`、`notification_hits`、`primary_size` 为私有。
- crate 通过 `lib.rs:39` 的 `pub mod layout` 与 `:54` 的 `pub use layout::{Layout, Rect}` 暴露；模块内其余常量由 `render.rs`、`window.rs`、`snapshot.rs` 直接以 `layout::` 引用。
- 生产 caller：
  - `render.rs:45/746/877` 使用 `Layout`、`notification_action_rects`、`RESTING_OPACITY` 与尺寸常量绘制；
  - `window.rs:65/392/532/1351-1526` 使用 `compute`、`hit_test`、`press_can_drag`、`is_opaque_at`、`is_in_corridor`、`is_notification_at` 驱动命中、hover、点击穿透与拖拽；
  - `snapshot.rs:326` 使用 `compute` 生成快照；
  - `drag_stage.rs:19` 只使用 `Rect`。
- 文件内 17 项测试（`:491-932`）：收起尺寸、dock 单元铺满、上下/左右锚点、failure 展开按钮、通知按钮不压 dismiss、toast 位移、toast 冻结 dock、通知行高度、缩放、transcript 堆叠、可拖拽面、附件不可拖、阴影穿透、每个绘制块都算 hover、块间 corridor、simplified UI。

**职责与关键不变量**

- 单一几何 owner：一个 `compute` 同时决定窗口 client 尺寸、每个绘制块位置、dock 单元/分隔线、可点击 `hit` 顺序和附件矩形。模块 doc 明确“renderer 画什么、点击落在哪、窗口多大”不能由三处各自计算（`:5-11`）。
- `Layout.hit` 是 topmost-first：通知与 transcript 在 pill 之前，failure banner 展开后 dismiss 在 restart 之前；命中顺序与 z-order 一致。
- `is_opaque_at` 决定窗口是否保留指针，`is_in_corridor` 决定是否把块间透明间隙当成离开；disclosure 漏登记曾导致脉冲式收起（`:143-158`）。`is_notification_at` 单独冻结 dock，避免 toast 被展开动作推走（`:172-184`）。
- 尺寸常量与 macOS `shortcut_reminder.swift` 1:1；窗口尺寸含 `SHADOW_PAD`；collapsed chip 的缩放系数低于 dock（`:218-222`）。
- dock 单元宽度由 `divider_w = 1.0.max(s.round())` 与控件数决定，测试要求 cell + divider 精确铺满 dock。

**Depth / deletion test**

- 删除该 Module 会把几何、命中顺序、hover/corridor 规则、通知按钮布局与跨平台尺寸常量推回 renderer、window 过程、snapshot 和 drag 逻辑；这些正是三层必须保持一致的合同，17 项测试通过 `compute`/`Layout` 固定。
- `Rect`、常量、`compute`、hit 辅助函数与 `notification_action_rects` 共享同一份布局结果；拆成 geometry/hit/render 文件只会让一个 `Layout` 跨文件传递，增加浅层。没有第二种布局策略或第二个平台覆盖层复用者。

**Behavior clues（不在本项修复）**

- C192-B1：尺寸常量与 macOS Swift 实现是手工同步，没有跨平台测试；新增/修改尺寸必须同时核对两侧。
- C192-B2：`is_opaque_at` 必须列出 renderer 绘制的每一个块；新增绘制块若忘记登记，会重现 disclosure 的 hover 闪烁。
- C192-B3：`hit` 的顺序是行为合同（通知/transcript 优先，failure 的 dismiss 优先于 restart）；调整绘制顺序时必须同步调整命中顺序。
- C192-B4：`press_can_drag` 用 `inset(-2.0)` 的 slack 判断可拖拽面；dock 按钮上的按压仍可转为拖拽，这是 macOS `DraggableHostingView` 的对应行为。
- C192-B5：`compute` 先按 edge-outward 排列 blocks，再对 top anchor 反转；窗口高度包含块间 gap 与两侧 `SHADOW_PAD`，新增块会同时改变窗口尺寸与 corridor。
- C192-B6：简化 UI 只保留 Star/Audio/Brand 三个单元，`primary_size` 固定 96×dock 高度；测试覆盖三档 scale，但没有真实 DPI/多显示器验证。

**风险与下一步**

- 真实 Windows layered window、DPI 缩放、多显示器、鼠标消息与 `WM_MOUSELEAVE`、快照/拖拽未运行；17 项测试为静态核对，acceptance 仍 not-run。
- 保持单一几何 owner；若未来出现第二个平台共用 `Layout`、或通知/dock 需要独立布局策略，再以具体变化重定 seam；B1..B6 不在本项顺手修。

## C218 `packages/workflows-ui/src/workflow-editor.tsx` — reviewed + keep

**Interface 与调用方**

- 两个公共组件：
  - `WorkflowEditor`（`:87`）与 `WorkflowEditorOptions`（`:72`）：可编辑文档控制器，负责 draft/历史/sessionStorage 恢复/自动保存/step 与 block 拖拽/菜单/键盘快捷键/阅读视图/变量/版本/详情面板/导出/审核/归档/关联 workflow。
  - `WorkflowDocument`（`:757`）：只读文档视图，复用同一布局与样式，不挂载 draft 恢复、自动保存或可编辑控件。
- 私有 helper：`Text`（`:49`）、`EditorStage`/`EditorDraft`（`:53-54`）、`keyedDraft`（`:55`）、`payload`（`:58`）、`rebase`（`:62`）。
- 直接 caller：`workflow-detail-view.tsx:13/234` 按 `saveEdits` 是否存在二选一挂载 `WorkflowEditor` 或 `WorkflowDocument`；App 侧 6 个测试文件直接导入两个组件（见范围）。
- 子组件已经外置：`WorkflowRichText`、`InlineText`、`TimingDisclosure`、`WorkflowVariablePanel`、`WorkflowVersionPanel`、`WorkflowReadingControls/Map/Navigation`、`WorkflowDetailsSheet`、`WorkflowMapAppIcon`、`WorkflowMoreActions`、`useWorkflowDocumentExports`。本文件剩余的是文档控制与布局编排。
- 测试：App 侧 6 个文件共 43 项 `it`（静态计数）：时间披露、block 类型、问题/答案、walkthrough、文档导出、编辑/只读 parity。`local-editor-parity.test.tsx` 专门断言两种视图的文档布局一致。

**职责与关键不变量**

- 单一文档控制器：draft 用 `key` 保留本地身份，`payload` 去掉 `key` 后保存；`rebase` 在每次保存后用 `sent` 的 key 重算 `sourceIndex`，避免重排后本地身份漂移（`:55-70`）。
- session 恢复键是 `screenpipe:workflow-edit:${id ?? title}`；`initialDraft` 优先；`sessionRecovery=false` 时不读写 sessionStorage；不可用 storage 只影响恢复，不影响编辑（`:95-104`、`:172-179`）。
- 自动保存：dirty + valid + 非 saving + 无 error + revision 匹配时 700ms 防抖；卸载时 `flush` 再提交一次；保存成功后保留编辑期间的新输入并递归提交（`:276-323`）。
- 历史最多 50 条；undo 恢复快照；保存/恢复 revision 时同步 rebase 历史（`:197`、`:290`、`:310`）。
- 编辑边界：stage/block 各上限 100；`singleCheck` 只允许一个 expected-result block；`stepsOnly` 只读化并隐藏部分操作；`readingModes` 可在不启用编辑的情况下启用阅读视图（`:72-86`、`:222-239`）。
- 只读 `WorkflowDocument` 与编辑器共享 `styles` 和子组件，`local-editor-parity` 测试把“不挂载状态、不出现编辑控件、布局相同”固定为合同。

**Depth / deletion test**

- 删除 `WorkflowEditor` 会把 draft 身份、rebase、session 恢复、自动保存、历史、拖拽/菜单/快捷键与阅读视图推回每个宿主；删除 `WorkflowDocument` 会让只读宿主要么复用编辑器（从而错误挂载恢复/自动保存），要么复制文档布局。两个组件都通过同一组 43 项测试提供杠杆。
- 本文件已经把面板、阅读视图、富文本、导出等拆成子 Module；剩余部分是“同一文档的编辑/只读两个模式”的编排。把 `WorkflowDocument` 单独搬到新文件或把状态拆成多个 hook，只会增加跨文件传递，并把 parity 测试拆散；没有第二个编辑器策略或第二个文档消费者需要独立 seam。

**Behavior clues（不在本项修复）**

- C218-B1：编辑器与只读视图是刻意共享布局的 parity twin；`local-editor-parity.test.tsx` 是防漂移守卫。拆分前必须先替换该守卫，否则 README 所说的“同一文档两种模式”会静默分叉。
- C218-B2：session 键在缺少 `workflow.id` 时退回 `title`；同标题的不同 workflow 在同一 tab 内可能共用恢复键。当前调用方通常有 id，未做冲突实验。
- C218-B3：自动保存在卸载时 `flush`，保存成功后若组件已卸载会再次 `submit()`；`busy`/dirty/valid 守卫防止重复，但这是一条递归式收尾路径。
- C218-B4：`WorkflowDocument` 会把与 `stage.description` 完全相同的 action block 视为 summary 副本并跳过渲染；这是云 catalog 数据的显示合同，不是数据删除。
- C218-B5：`stepsOnly`、`readingModes`、`singleCheck`、`initialDraft`、`sessionRecovery`、`saveDisabled` 组合很多，43 项测试未覆盖全部笛卡尔积；宿主组合变化需要补测试。
- C218-B6：`keyedDraft` 对缺失 key 使用 `crypto.randomUUID()`；`payload` 必须在保存前剥离 key，否则 draft 形状会泄漏到 API。

**风险与下一步**

- 真实 React 渲染、浏览器 sessionStorage、拖拽/键盘、自动保存竞态、移动端/窄屏与 6 个测试文件均未运行；43 项测试为静态核对，acceptance 仍 not-run。
- 保持编辑/只读同文件与子组件外置的现状；若未来需要第三个文档模式、把编辑状态复用到非文档宿主，或 parity 测试不再能覆盖两种模式，再以具体变化重定 seam；B1..B6 不在本项顺手修。

## C199 `crates/screenpipe-redact/src/image/worker.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`ImageWorkerConfig`（`:45`，poll/idle/CPU cooldown/governor/min age/a11y age/policy）、`ImageWorkerStatus`（`:85`）、`ImageWorker`（`:95`）及其 `new`（`:108`）、`new_with_writer`（`:113`）、`with_database_error_hook`（`:134`）、`with_release_storage`（`:139`）、`pause`/`resume`/`status`（`:144-152`）、`spawn`（`:161`）、`spawn_with_shutdown`（`:168`）。`run`、`process_one`、`process_release_image`、`mark_redacted` 为私有。
- 生产 caller：App `server_core.rs:1356-1396`、engine `bin/screenpipe-engine.rs:1954-2029`、engine `routes/privacy_release.rs:493/545`；测试 `tests/privacy_stress.rs:464/557`。文本 worker 是兄弟 Module `worker/mod.rs`，有自己的 `run`/`process_one`/批处理循环。
- 文件内 10 项测试（`:506-942`）：历史图像不被新帧饿死、空队列在 idle poll 前释放 CPU lane、畸形时间戳不阻塞有效工作、跳过新帧、缺失 JPG 标记、模型 + fresh a11y secret、generic input 只保留模型确认、过期 a11y 几何丢弃、不同窗口的 fresh 几何丢弃、mp4 路径标记且不触碰文件。

**职责与关键不变量**

- 单一图像 reconciliation worker：轮询 `frames` 或隐私 release 队列，选一帧，跑 `ImageRedactor::detect`，合并同帧/同窗口的确定性 a11y 区域，调用 `redact_frame` 原地破坏性打码，再写 `image_redacted_at`。
- destructive-only：时间戳是唯一处理门；没有单独 processed 标志或版本列。缺失文件、非 still-image 扩展（含 mp4 chunk）也标记 redacted，避免每轮重复挑选；mp4 本身不动。
- release 路径优先：`release_db.release_policy().images` 为真时走 `release_pending_ordered("image", 16, ...)`；畸形时间戳/无效路径 `defer_release`，有效工作继续；打码前后比较文件大小与 mtime，变化则报错并 defer；`publish_image_release` 返回 false 时不计数。
- RF-DETR 永远运行；a11y 是附加信号，不是跳过图像推理的闸门。只接受同 app/window 且时间差不超过 `max_a11y_age_seconds` 的树；generic input 不强制打码；文本阶段标记的 `[SECRET]` 会 force-mask。
- CPU/生命周期：`ResourceGovernor` permit 只在有工作时持有，idle poll 前释放；cooldown 用 permit 计算；`spawn` 仅测试/CLI，生产用 `spawn_with_shutdown` 以便 runtime 关闭前退出，detect/redact 中途也能响应 shutdown。
- 状态计数在 `mark_redacted` 之后更新；成功清空 `last_error`；数据库错误通过 `database_error_hook` 上报，图像/模型错误不误报为 DB 错误。

**Depth / deletion test**

- 删除该 Module 会把选帧 SQL、release 队列、a11y 合并、破坏性写回、状态/暂停/CPU 预算与 shutdown 处理推回 App/engine 的启动点或文本 worker；这些正是图像路径不能批处理、失败模式不同的知识，10 项测试通过 `ImageWorker` 固定。
- 与文本 worker 共享“poll/pause/status/CPU governor”的形状，但批处理、逐帧推理、a11y 合并、release 语义不同；抽一个泛型 worker 会把两种不同的错误恢复塞进同一 interface，并增加 `TargetTable`/batch 参数的耦合。没有第二个图像 worker 或第二种打码策略。

**Behavior clues（不在本项修复）**

- C199-B1：`image_redacted_at` 是唯一 processed 门；没有模型版本列。模型升级只影响新帧，已处理帧不会重跑（与 C198-B5 一致）。
- C199-B2：缺失 JPG 与 mp4/非图像扩展都直接标记 redacted；这是防无限重试的产品稳定性合同，不表示文件已被打码。
- C199-B3：release 路径在打码前后比较文件大小与 mtime，变化即 `bail!` 并 `defer_release`；这是防止隐私处理覆盖并发写入的护栏。
- C199-B4：a11y 几何只在同 app/window 且足够新时合并；过期或跨窗口的 fresh 树会被丢弃，RF-DETR 仍照常运行。
- C199-B5：`process_one` 用 `release_oldest.fetch_xor(true)` 在 ASC/DESC 间交替，避免只处理最新或最旧一端；测试 `background_image_history_progresses_while_new_frames_arrive` 固定了防饿死行为。
- C199-B6：`spawn` 无 shutdown 时在 runtime 拆除中可能 panic；生产必须用 `spawn_with_shutdown`，这是启动点合同而非 worker 内部可修复的问题。
- C199-B7：状态锁在 mark 之后更新；多 worker 实例会各自维护计数，没有全局聚合。

**风险与下一步**

- 真实 ONNX 推理、图像解码/写回、SQLite release 队列、CPU governor、shutdown 竞态、Windows/Linux 与长运行未验证；10 项测试为静态核对，acceptance 仍 not-run。
- 保持独立图像 worker；若未来文本/图像需要共享更完整的调度器、或出现第二种图像打码策略，再以具体变化重定 seam；B1..B7 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖、配置或测试。
- C192 是 Windows 覆盖层唯一几何 owner；C218 是同一 workflow 文档的编辑/只读双模式编排，parity 测试是共享布局的守卫；C199 是独立于文本批处理路径的图像 PII worker。三者均不因行数、组件数或“与兄弟 Module 形状相似”拆分。
- 真实 Windows/React/Vitest、ONNX/图像、SQLite/release 与 App/engine 启动路径均 not-run；三个候选 acceptance 仍 not-run，integration 仍 not-integrated。
