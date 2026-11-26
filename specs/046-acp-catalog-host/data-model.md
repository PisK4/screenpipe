# Data Model: ACP catalog 宿主职责归位

本切片不新增持久化数据、配置格式或实体生命周期。以下仅描述被迁移的既有内存类型；定义和serde行为均逐字保持。

| 既有类型 | 既有字段/关系 | 生命周期与验证 |
|---|---|---|
| `AgentLaunch` | tagged `kind`；`Npx { package, args }` / `Binary { command, args }` | catalog资产在编译期嵌入，查询时反序列化；决定adapter启动/安装所需command |
| `AgentLogin` | `args` | 可选catalog声明，catalog login只以静态argv启动 |
| `AgentInstaller` | `ShellScript { url }` | 可选显式安装路径；仍经过精确URL/redirect/字节/timeout约束 |
| `CloudRouting` | `base_url_env`、`token_env`、`path_prefix`、`clear_env` | catalog可选声明；运行时需有效gateway及非空token才成对输出 |
| `CatalogAgent` | `id`、`name`、`launch`及可选login/install/cloud/httpMcp字段 | 单一内存catalog记录；未知字段维持serde现状 |

当前与目标关系仍为“单一静态catalog资产 → 内存CatalogAgent → runtime/executor/App既有调用面”。不新增用户可编辑目录、数据库、持久化迁移、状态机或副本。测试fixture仅合成内存/temp输入，不引用真实用户配置或凭据。
