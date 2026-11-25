# 040 当前基线设计研究

基线 `e7203685b6f933116be7a5f9f825b653c775f163`；2026-11-25。全部 workflows-app.tsx 函数体已重新读取，非从旧基线回搬。精确运行证据另见 acceptance。

## 1. 真实职责与单向依赖

**Decision**：新 app-shell.tsx 直接拥有 AppShell/CommandPalette 的实现、primaryNavigation/PaletteCommand 及 WorkflowShellContext；详情从 shell 消费唯一 context，controller 从 shell 消费导航及类型。

**Rationale**：基线 primaryNavigation:99–103 同时用于侧栏与 controller palette；WorkflowShellContext:258 在 AppShell:443 提供、WorkflowDetail:715 消费。复制常量/context 会使交互漂移或 breadcrumb 重复。shell 不依赖 controller/detail；既有 assistant/page-assistant/navigation-width/shortcuts 不回导 workflows-app，保持单向图。新内部export不加包入口。

**Alternatives considered**：单独创建约十行 context/常量共享文件（增加导航跳转，无第二个独立subject）；detail回导旧组合根（引入循环）；把导航表复制两份（破坏单源）；均不选。

**Deletion test**：删除shell会使导航/assistant/布局/焦点/拖动/面板规则回流controller及宿主；不是透传wrapper。删除detail会让skill/guide/answers生命周期知识回流两个实际caller。profile是现有独立视图Implementation，不为了深度填充代码，其边界保留本来就有的props；不制造新外部seam。

## 2. 挂载和错误合同

**Decision**：仅移动函数声明，controller:914–1365 除imports外原样；profile scope-keyed隐藏div、详情key、catalog refresh fragment位置不变。旧路径直接re-export同一函数。

**Rationale**：现有 workflow-loading 回归明确检查DOM实例与未保存标题。context-navigation检查隐藏期间fill和draft持续、换scope/卸载取消及late fields隔离。两种409处理不同：detail answers刷新失败可覆盖次错误；controller edits捕获次错误后保留原冲突。保持，不因“重复”统一。

**Alternatives considered**：hook抽取controller、统一save callback、条件mount profile、包装旧名字；均扩大scope或改变identity/错误合同，不选。

## 3. Caller、测试和源码包

**Decision**：旧index别名与workflows-app直引均保持；测试同步两个宿主file:副本，diff确认源一致。cloud-workflow-editor:15,225仍经旧路径消费。

**Rationale**：App与Web tsconfig/Next均按各自安装副本解析。基线11文件113条回归先执行（exit0）；不把安装目录中的旧实现当作本轮代码。App依赖使用APFS clone隔离副本，Web frozen install，无产品manifest/lock变化。实际Bun1.4.4。

**Alternatives considered**：共享原checkout node_modules可写目录（可能影响别会话）；只用源码alias测试（漏真实宿主packaging）；不选。此轮不新增抽象测试Adapter，沿用真实fixture平台。

## 4. 验证边界

**Decision**：jsdom characterization + 两宿主type/build + 合成浏览器页面。仅Browser Mock和Web /preview，禁真实引擎/外部业务；原生无改动，不做装机/native运行。

**Rationale**：函数移动不改变原生IPC或OS行为，但需要验证import/bundle/Context singleton与交互。现有Web editor eval直接访问本地fixture，按脚本检查不会调用真实业务。Desktop dev:web只mock，不能用live代替。

**Alternatives considered**：只跑tsc不足；真实采集/付费模型既不必要也无授权；不选。

无未解决的 NEEDS CLARIFICATION；B07 独立保持，不阻行为保持实施。无新实体/存储模型，故不生成重复data-model.md。所有资源数字及注释从当前实现保留，不臆造性能目标。
