# Data Model：退役状态与用户数据边界

本轮不新增数据库表或 migration，不改变数据根、加密或凭据命名空间。

| 实体／现有载体 | 保留 | 退出／转移 | 校验与状态 |
|---|---|---|---|
| Settings／Tauri store | 语言、Provider、Agent、设备、采集、API auth、用户 workflow／Pipe 配置 | 产品 user／cloud token／账户、官方自动更新字段停止消费和新写 | 缺失／空／旧值不阻塞启动；反序列化失败报错，禁止覆盖为空 store |
| SecretStore／keychain | 用户 Provider key、第三方 OAuth、本地认证 | 产品 token 不读不写、不做明文迁移 | 旧条目允许惰性存在；不枚举或清空 keychain |
| WorkProfile／Workflow | scope 的 personal／team／organization／project、ID、步骤、用户值、历史 | 产品账户 affordance 和 cloudAuthAvailable 不再决定可用性 | 未知 scope 保留原始内容，不静默重写 |
| Pipe 文件与历史 | pipe.md、权限、启停、调度、connections、运行记录、receipt | 官方目录 slug 不触发后台更新／计数；新装不注入官方 preset | 旧 hosted 引用→需要用户配置，禁止静默改绑；迁移锚点不改 |
| 显式共享安装输入 | 用户提供内容源、slug／version 作为 provenance、安全 adoption | 旧官方默认源 | 无源拒绝且不发网络；失败不产生成功 receipt，已有同名本地任务不被无声覆盖 |
| 错误诊断 | 用户 Provider 错误类别、来源和必要信息 | 产品购买／登录／套餐 CTA 和 hosted-only 投影 | 401／403／429 不直接推出产品身份；脱敏与安全展示保留 |

状态转换：旧产品身份 `stored → ignored`，不是 `stored → migrated identity`；旧托管引用 `configured → unavailable with local configuration guidance`，不是 `configured → silently rebound`。显式共享安装保持 `requested → previewed/confirmed → adopted → receipt`，任一步失败停留在失败态、不计数、不自动重试旧官方源。
