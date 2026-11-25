# 040 实际验收记录

日期：2026-11-25。**整片进行中，T001–T003完成；T004未完成，不得称slice passed。**

## 基线、环境与范围

- 研究来源 `14b02b63481333ee5e86ba80f3468052b4eec810`；研究代码 `c8f42f664c8faf112195da96a0ffc2f297475315` 不作为搬移来源。
- 实施基线 `e7203685b6f933116be7a5f9f825b653c775f163`；真实分支 `feature/workflow-ui-responsibilities`；worktree `.claude/worktrees/feature+workflow-ui-responsibilities`。
- macOS；Bun实际1.4.4（manifest声明1.3.10），Node24.19.0，Vitest1.6.1，jsdom24.1.3；只用fixture/mock。未启动真实引擎/采集，未读真实数据/凭据，未付费模型、外部业务、安装、push或merge。
- App/root依赖由原checkout的node_modules以`cp -cR`克隆到本worktree隔离副本，不共享可写目录；Web目录`bun install --frozen-lockfile --ignore-scripts`退出0，168 packages installed，无manifest/lock改动。仅包管理器缓存，无外部业务请求。
- 下列命令除说明外均从本worktree的`apps/screenpipe-app-tauri`执行；检查时间为本机日志时间。预期红测/失败也保留，不被后来通过覆盖。

## B0：改动前行为与类型

被测HEAD完整SHA=`e7203685b6f933116be7a5f9f825b653c775f163`，产品源码无diff；规格未提交。`diff -qr packages/workflows-ui/src apps/screenpipe-app-tauri/node_modules/@screenpipe/workflows-ui/src`与Web同式比较均退出0，确认fixture包是当前基线。

```sh
bun run test:vitest components/workflows/workflow-loading.test.tsx components/workflows/context-navigation.test.tsx components/workflows/workspace-width.test.tsx components/workflows/workflow-feedback.test.tsx components/workflows/workflow-questions.test.tsx components/workflows/workflow-chat-launcher.test.tsx components/workflows/integrated-workflows.test.tsx components/workflows/workflow-usage.test.tsx lib/workflows/library.test.tsx lib/workflows/local-editor-parity.test.tsx lib/workflows/guide.test.tsx
bun run typecheck
# apps/screenpipe-workflows-web
bun run typecheck
```

- **passed**：测试退出0，11文件113条，3.74s，开始18:00:14。两宿主typecheck各退出0。
- 限制：有既有Vite CJS弃用、React `act(...)`警告及合成403/503/网络错误分类日志；没有测试失败，不据此修无关测试。

## T001：shell职责抽取

被测为基线SHA + 本Task未提交差异：新增app-shell.tsx与workflow-shell-contract.test.tsx，workflows-app.tsx仅搬移及imports/re-exports；规格文档未提交。

被测产品/测试blob：

| 路径 | blob |
|---|---|
| packages/workflows-ui/src/workflows-app.tsx | `1329e651d74bf7ff42fa56e04267ea1f0a6595ae` |
| packages/workflows-ui/src/app-shell.tsx | `a6a5e6de2023499f32e8e13d98ebbf9c321edc4e` |
| components/workflows/workflow-shell-contract.test.tsx | `a7eab758147389eef2cd1c5c702e833d75a5567e` |

### 先行characterization与红测

同一命令四次执行：

```sh
bun run test:vitest components/workflows/workflow-shell-contract.test.tsx
```

1. 18:07:22，**failed** exit1：新增测试错误引用`src/fixture`（实际`src/fixture-platform.ts`），未收集测试；修测试路径，不改产品。
2. 修路径后 **failed** exit1：5通过/1失败，错误把button的title当accessible name；实际name为Workflows。按真实DOM改为name Workflows并断言title，不改产品。
3. 18:09:00，抽取前 **passed** exit0，6条行为characterization。
4. 增加新实现模块identity断言后18:09:55，**failed（预期红测）** exit1：app-shell尚不存在，0 tests。仅证明实现归属尚未完成，不声称发现用户行为bug。

### 实施与改动后验证

真实函数体由本worktree当前基线按完整块原样移动；navigation/type/context内部export，旧路径直接重导出函数而非wrapper。shell不回导controller/detail，唯一context不分裂。Python assert实查：shell函数体仅context声明增加export；controller从`export function WorkflowsApp`起逐字不变。

仓库根执行：

```sh
cp -R packages/workflows-ui/src/. apps/screenpipe-app-tauri/node_modules/@screenpipe/workflows-ui/src/
diff -qr packages/workflows-ui/src apps/screenpipe-app-tauri/node_modules/@screenpipe/workflows-ui/src
git diff --check
```

全部退出0。App目录执行：

```sh
bun run test:vitest components/workflows/workflow-shell-contract.test.tsx components/workflows/integrated-workflows.test.tsx components/workflows/workspace-width.test.tsx components/workflows/workflow-chat-launcher.test.tsx components/workflows/workflow-loading.test.tsx
bun run typecheck
```

**passed**：测试exit0，5文件51条，2.88s，18:10:25；typecheck exit0。旧export/包别名identity、同一context、palette禁用/筛选/环绕键盘/close→action、gate/cleanup/左键drag、已有loading草稿与取消/宿主接线均通过。错误日志为原合成fixture预期。

T001的提交即包含本记录的本地Task提交；SHA由`git log --grep='refactor(workflows): 内聚共享工作区shell实现'`查取，后续Task记录完整SHA。不在提交中伪写自身SHA。

## T002：详情、skill与修正Implementation

前置T001提交=`29f29292565f2944a04ab31255cc17ca684fdfec`。被测为该SHA加本Task差异：新增workflow-detail-view与detail-contract测试、组合根移除相应实现并直接重导出；无其他产品变化。

| 路径 | 被测blob |
|---|---|
| packages/workflows-ui/src/workflows-app.tsx | `9fb91bc32b524dd4c7bdbb4ecd11658dd9322436` |
| packages/workflows-ui/src/workflow-detail-view.tsx | `cf393255a2e1ceb02ce7e171cc465c3cb2e3cfc3` |
| components/workflows/workflow-detail-contract.test.tsx | `087c0323a97bac5d3f70086e838cb1b6d20cab2e` |

抽取前命令 `bun run test:vitest components/workflows/workflow-detail-contract.test.tsx`：初次failed exit1（4/5通过，fixture默认preview却断言local按钮）；显式fixture local模式后failed exit1（4/5通过，pre/隐藏textarea相同文本导致多匹配）；限定pre后18:15:30 passed exit0，5/5。均为新测试设置/selector修正，未改产品迎合测试。

移动后仓库根执行同T001的`cp -R`、`diff -qr`、`git diff --check`，各exit0。Python assert核对：完整detail/skill/correction块与实施基线逐字相同，controller从WorkflowsApp起逐字相同。旧路径直接重导出；detail只从app-shell取context，不回导组合根。

```sh
bun run test:vitest components/workflows/workflow-detail-contract.test.tsx components/workflows/workflow-shell-contract.test.tsx components/workflows/captured-moment.test.tsx components/workflows/workflow-questions.test.tsx components/workflows/workflow-feedback.test.tsx components/workflows/workflow-loading.test.tsx lib/workflows/guide.test.tsx lib/workflows/library.test.tsx lib/workflows/local-editor-parity.test.tsx
bun run typecheck
```

18:16:02，**passed** exit0，9文件114条，3.31s；typecheck exit0。覆盖skill保存禁关/失败draft/legacy receipt、preview不冒称安装、409刷新/次错误合同、correction trim/失败重试，及已有guide/反馈/草稿/loading/媒体/旧导出。既有React act警告保留。

## T003：Context视图Implementation

前置T002提交=`4c654c28949cfb6fdf79031b25498a3e8bfce8b6`。被测该SHA加本Task差异：新增profile-view.tsx、组合根仅移动及import；无其他产品变更。

- workflows-app被测blob=`26eaf25e7918e2f424cd5dddd3f9ccbe158c52be`。
- profile-view被测blob=`737399eb0f92e7aef0b61e6a21bb05775cad3e56`。
- Python assert：formatCurrency/profile函数体与基线逐字相同（仅ProfileView声明增加内部export）；从WorkflowsApp起controller逐字相同，包括scope-keyed隐藏div与React位置。
- 仓库根同T001的`cp -R`、`diff -qr`、`git diff --check`各exit0。

```sh
bun run test:vitest components/workflows/workflow-loading.test.tsx components/workflows/context-navigation.test.tsx components/workflows/workflow-usage.test.tsx lib/workflows/context.test.ts components/workflows/workflow-shell-contract.test.tsx
bun run typecheck
```

18:19:02，**passed** exit0，5文件50条，3.00s；App typecheck exit0。隐藏/返回draft与fill、换scope/卸载取消、late fields、loading/usage/旧导出均保持。既有React act警告与预期合成错误日志不变。

## 未执行与剩余

- T004双宿主最终type/build/浏览器/完整结构评审：**not-run**。
- B07仅登记，不改未消费props。
- 当前JS拖动合同检查不证明真实OS窗口拖动；本片无原生改动，不做native运行。
- 尚无集成授权，所有本地Task均不代表Master-2交付。整轮240项目标仍在推进。
