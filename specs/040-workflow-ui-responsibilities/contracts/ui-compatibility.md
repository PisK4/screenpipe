# 040 UI 兼容合同

代码基线：`e7203685b6f933116be7a5f9f825b653c775f163`。本片不新增外部 interface。

| 原 seam | 保留 |
|---|---|
| `src/workflows-app` | CommandPalette、AppShell、WorkflowsView、WorkflowDetail、CatalogPlaceholder、WorkflowsApp；原 props、默认值、同一函数身份，无包装函数 |
| `src/index` | WorkflowsApp、WorkflowsShell、WorkflowCatalog、WorkflowDetails、WorkflowCommandPalette、WorkflowCatalogPlaceholder 的原别名 |
| WorkflowsPlatform/WorkflowsAppProps | 类型与能力不改；无新配置、依赖或host职责 |
| shell/detail context | 单一 WorkflowShellContext；shell workflow模式抑制详情重复breadcrumb，独立详情仍显示breadcrumb |
| controller lifecycle | 同一React位置/keys；profile隐藏持续、scope更换卸载；取消、late response、重试/轮询上限不变 |
| 保存与恢复 | revision与409两种既有错误合同不统一；draft、skill保存锁定、receipt与clipboard失败保持 |
| 持久化 | 原localStorage键与格式不变，无迁移 |

内部 app-shell 的 navigation/type/context、profile-view 的 ProfileView 不添加到 package exports。caller 不需要学习新路径；内部组织收益不以新公开interface为代价。B07未消费props仅登记不修。
