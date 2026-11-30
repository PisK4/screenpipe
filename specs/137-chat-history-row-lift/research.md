# C009/137 设计决策

**日期**：2026-11-30  
**阶段**：规格已获准进入 plan；以下为待计划审阅的设计，不是产品实施或运行证据。  
**基线**：`15687042cac103807721a52546581aa06b491ec3`；目标文件 blob `c1d6584b90922711d3a6eb7b388c18189cab6be1`。

## R-01：以私有显式输入替代闭包，不重排职责

**Decision**：同文件模块级声明未导出的 Row 与 RowProps，保留现有行函数体和行自身的 `useGT()`。把 conv、日期 formatter、两个 Set、分组、平台标志、回调和 setter 作为 16 项私有输入，准确清单与类型见 [plan.md](plan.md) 的“同文件私有 Interface”。原 `key={c.id}`、父级状态和异步 handler 归属不变。

**Rationale**：目标源码在父级函数体内定义 Row，唯一内部调用点按 ID 渲染；稳定类型并显式传递现有依赖足以满足规格。该私有 Interface 比公共调用面宽，但仍集中在同文件，不把原有复杂度扩散给 home caller。此处不把“参数少”误当唯一收益，也不宣称已完成整个历史视图的职责重构。

**Alternatives considered**：

- 新建共享 controller、context 或 hook：增加间接层并可能迁移状态，超出本切片。
- 将所有事件重写为更高层行操作回调：会扩大差异、重排副作用，不利于保持现有失败语义。
- 新文件导出 Row：没有外部复用者；会增加路径与公共 Interface，当前没有必要。
- 只保留 key 或加 `React.memo`：不解决每次父渲染创建新 Row 类型的根因；本轮不引入 memo。

## R-02：保留 formatter 的创建时机与行 hook

**Decision**：父级原 `useMemo(() => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }), [])` 保留在原位置，结果作为 fmt 传入。Row 内原 `useGT()` 继续由 Row 自身调用，翻译 hook 不改为父级计算后传入，也不改成模块加载时初始化。

**Rationale**：源码 `chat-history-view.tsx:242–249` 的日期 formatter 在父级挂载时创建；提升成模块常量会改变 locale 解析时点。源码 `:373` 的 `useGT()` 属于行自身，不是闭包依赖；提升其所在函数并不要求移动 hook。

**Alternatives considered**：模块级 formatter 会改变时机；行内各自创建 formatter 会重复已有责任；为本次调整重构本地化 provider 没有需求依据。

## R-03：保留现有 Set 与 setter，不添加派生参数或新锁

**Decision**：selectedIds 与 rowPendingIds 直接传入现有 Set，行内保留 selected、selectionMode、rowPending 等派生表达式及置顶 handler 中的 snapshot 检查；对应函数式 setter 原样传递。不会在行内修改传入的 Set。

**Rationale**：这是与原函数体最接近的变更。没有 memo 时，传布尔值不会自动避免父级更新带来的行重渲染；稳定组件身份与避免重渲染是不同目标。原 pending 检查也不是原子并发锁，不借此重构顺手“修复”其并发语义。

**Alternatives considered**：在 map 中传 selected/selectionMode/rowPending 多项布尔值可行，但要改写更多现有表达式，当前没有额外收益；新增 ref、锁或控制器则改变语义，排除。

## 验证方案与限制

**Decision**：通过真实 ChatHistoryView 进入，保留真实 DropdownMenu、Dialog 和 Checkbox。测试侧使用一次模块级稳定的 forwardRef 包装真实 Checkbox，透传 props/ref，并用 effect cleanup 与 token 观察行子树挂载。配合持续存在的同 ID 行 DOM 引用，区分正常 props 更新和子树替换；不向产品代码加入探针或测试导出。

**Rationale**：源码 `:430–435` 每行恒定渲染一个 Checkbox，不受是否显示选择框影响。初始加载稳定后，选择、取消选择、菜单开与菜单关均会触发父级更新，可以在不主动重载/移除列表的情况下检验身份。必须先在未改产品的嵌套 Row 下得到有效身份红灯，再提升并使用相同检查得到绿灯；尚未运行，不能把此机制写成已验证。

**既有基建依据**：

- `package.json` 的 `test:vitest` 为 `bun x vitest run --config vitest.config.ts`；`vitest.config.ts` 使用 jsdom、包含新测试文件命名模式并加载 `vitest.setup.ts`。
- setup 已使用真实 `gt-react` 的离线初始化与 GTProvider，并提供部分 DOM polyfill；不再全 mock useGT。
- 邻近 `components/__tests__/chat-sidebar-archive-all.test.tsx` 提供 Tauri event、平台、undo mock 及真实 Radix pointerDown 交互范例。
- `components/chat/import-chats-dialog.test.tsx` 提供 vi.hoisted、外部 I/O mock 与 Testing Library 的本地范例。
- `components/chat/archive-undo-toast.test.tsx` 与 `components/__tests__/chat-sidebar-grouping.test.ts` 是未来相关回归，不替代直接视图测试。

**隔离取舍**：外部存储/event 与 store Adapter 只验证视图的参数和调用顺序，不证明真实持久化或原生行为。locale provider 只隔离 OS/settings 入口，真实行翻译 hook 保留；import 弹窗不启动 I/O。探针初始 StrictMode 周期计入基线，整测 cleanup 不计入更新增量。测试不得通过吞掉全局 unhandled rejection 来伪造成功。

**环境与剩余门禁**：本 worktree 没有 node_modules；依赖准备尚未执行。所有产品测试、构建、浏览器/App、真实数据与原生检查均 not-run。当前设计无需要扩大范围才能决定的技术问题；但探针实际区分能力、依赖可用性和操作合同结果均须在获准实施后实证。若无法得到有效红灯、必须更改 hook/职责或扩大产品路径，则先停并修订计划。

## 产物裁剪

本切片没有新数据模型或外部契约，不制造空 data-model/contracts 文件。验证命令与证据要求由 plan.md 单一维护，不重复创建 quickstart。按项目模板只生成实际需要的本文件与 plan.md；本阶段不生成 tasks.md 或 acceptance.md，不执行 commit/push/merge。
