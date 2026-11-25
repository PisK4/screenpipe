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

## T002 当前实际探针与历史替换

真实浏览器已确认card/Steps/字段角色/稳定id/改名目录/问题表单保存/截图modal/录制等合同。旧脚本的问题聊天、stage问题入口和来源折叠在`000ed3f6e`、`ac2930cd8`等历史提交已被替换；具体完整SHA和映射见contracts，不是040引入的回归。SC001/FR002已同步为逐项执行仍有效意图或凭具体提交登记替换并验证现行等价，不复活退役UI。

探针失败保留解释：旧All workflows不存在，改用实测breadcrumb；未hover透明handle会拦截点击，hover后成功；legacy init脚本在about:blank无条件读localStorage会引发页面异常，交付脚本只在指定origin注入。以上是测试工具假设，不修改产品。探针修改仅新context合成数据，关闭browser即丢弃，不持久覆盖fixture。

## 实施后实际结果与限制

042浏览器验证已完成：最终工具在本片基线1431和040工作树1432分别完整运行，两个宿主的22项editor检查、主/legacy/touch context异常收集与网络审计均通过。最终工具指纹为`eval-workflow-editor.cjs`=`1432795582a3a8e1bc9f42c46cc912d8ca5077cc80094935f533f2f9ce1d5841`、`editor-eval-isolation.cjs`=`d4924e56797805e3f24e974cacfa76c6221ca12b1553b37248ee328c8dd95080`；两侧使用同一工具内容。attempt1–4发现的测试定位、宽屏自然尺寸、拖拽视口和触屏opacity过渡失配均在工具侧以证据修正，未改产品。

验证仍限于新的合成浏览器context、系统Chrome、本地`/preview`和loopback级页面护栏；不证明OS全局网络隔离、真实录制、模型、native、安装或集成。截图仅作为运行产物，视觉抽查范围和完整命令见`acceptance.md`。
