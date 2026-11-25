# Research: 042测试失配与现行合同

## 决定与证据

1. **只更新测试工具**。旧eval blob `98cfd7a9b102b65faa60e698116df2b8bc944a66`，完整344行已读；当前WorkflowCard（`workflow-collection.tsx:40–55`）单button内含heading，无Open map。先隔离后在e720实际运行原脚本，旧失败不能沿用040作本轮动态证据。
2. **身份不等于标题**。`fixture-platform.ts:475–480`恢复catalog并补`wf-preview-${index}`，Research synthesis是第五项（194–216）；保存按id匹配（510–549）。测试不能把`Research synthesis`当id，也不能改名后仍找旧heading。实施时从实际保存的合成catalog确认目标id，唯一性断言保留。
3. **显式加载和模式**。`app/preview/page.tsx:63–69`非空catalog参数使initialAnalysis=null；`WorkflowsApp:1034–1077`始终加载catalog，`WorkflowEditor:106–112`默认walkthrough。`workflow-reading-views.tsx:25–27`提供Steps按钮。旧多步骤编辑流程应显式点Steps，而非改产品默认或强制点隐藏字段。默认路径与catalog加载路径都是既有fixture，不注入已编辑期望数据模拟reload。
4. **保留保存合同**。`workflow-editor.tsx:276–323`完整submit/700ms debounce/unmount flush/error保留；现行Save status、菜单、撤销、session draft、版本冲突的实现只读。当前源码不说明最终行为已经通过，后续运行结果独立记录。
5. **测试安全Module而非生产Adapter**。隔离Module仅由测试/preload使用，集中全部context相同规则；真实HTTP/WS目标计数自检先证明。单元mock不能替代实际浏览器拦截。禁止service workers，所有pageerror记录；只放行显式127.0.0.1非3030预览地址。
6. **同工具跨两个宿主**。用042脚本原路径对1431/1432运行，工具hash/包源码hash核对，040无产品修改。避免cherry-pick、复制共享UI或改worktree依赖造成隐藏集成。

## 备选与舍弃

- 只改首selector：无法覆盖身份、模式、恢复等后续失配，舍弃。
- 给生产加Open map/data-testid/固定id：测试迎合且扩大行为范围，舍弃。
- 新建完整eval框架或迁移所有Web scripts：无需求；只新增本片必要安全自检与最小修改。
- 删除原场景或改宽松存在检查：不满足040验收，禁止。
- 若发现真实产品失败：保存failed/blocked，单独登记，不在结构/工具片修产品。

## 限制

本研究只有当前基线静态代码依据，尚无042浏览器实际结果。自检/应用命令只在implement阶段执行；所有真实数据/模型/native/安装/集成范围外。已有离线安装通过不等于浏览器可用，须实际启动证明。
