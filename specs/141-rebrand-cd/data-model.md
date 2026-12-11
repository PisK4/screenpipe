# 数据模型与生命周期边界

本轮不新增数据库表、迁移、字段类型或通用 schema。以下仅描述 `spec.md` 已定义的四类实体及兼容边界。

## Connector OAuth provider（provider 路线）

- **生命周期状态**：源码现状已盘点 → 新路线待供应商/用户 app 前置条件 → 合成回归 → 用户授权/live 验证 → 默认路线完成；未满足外部前提时保持 blocked。获准的旧 broker 过渡路线必须同时记录退出条件，不计迁移完成。
- **本轮可调整**：实现所需的产品路由配置、callback/error handling 和状态检查；具体 provider 路线以 `contracts/oauth-provider-routes.md` 为准。
- **不得改写**：用户已有的 credential、provider 实例身份、OAuth 配置和 SecretStore 项；不能因代码迁移清空、静默换 client 或把旧 token 绑定到新路线。

## OAuth credential instance（OAuth 凭据实例）

- **生命周期状态**：有效 → 刷新中 → 有效/刷新失败；当旧 client 已不可用时为需重新授权；只有用户明确操作后才进入已断开/删除。
- **本轮可调整**：共享 state/error handling、刷新错误传播、重试与实例选择实现，但必须保留现有 instance key、token 合并和并发刷新语义。
- **用户数据不可改**：access/refresh token、provider id、instance identity、有效 token 的最后写入值及其用户可见连接配置。失败路径不得以空 store、默认实例或新 client 覆盖它们。

## 供给资源

- **生命周期状态**：已盘点 → 来源/内容/权利条件待满足 → 固定内容与完整性校验就绪 → 本地缓存/随包可用，或经确认的上游固定版本可用；网络、校验、许可或平台证据缺失时保持 blocked；运行期下载失败时保留原有可用文件或明确功能降级。
- **本轮可调整**：应用拥有的固定版本、校验清单、打包入口与错误传播；不得隐式回退到旧发行方或可变 `main/latest`。
- **用户数据不可改**：已有可用缓存、用户选择的外部工具来源及其本地配置；不因更新失败覆盖或删除。
- **逐项依据**：资源、source/rev、checksum、上游 license/NOTICE、平台与失败行为见 [`contracts/supply-resources.md`](contracts/supply-resources.md)；其状态列是 D3/D4 实施与验收的单一逐项清单。用户已确认权利并要求按 MIT 路线处理，但这不是独立许可核实，上游文本不得因此重写。

## 用户配置条目

- **生命周期状态**：默认/项目管理 → 用户修改或 opt-out → 项目停止对账但继续保留 → 用户显式 disconnect 后，仅清理本项目仍拥有且未被用户修改的部分。
- **本轮可调整**：新增或更新项目管理的 MCP/外部工具项，须能识别所有权、用户修改和 opt-out；Composio 按 [`contracts/composio-consumer.md`](contracts/composio-consumer.md)。
- **用户数据不可改**：MCP server id、用户新增/编辑的 endpoint、transport、headers/认证引用、用户显式禁用状态、非项目所有条目与关联 secret。不得覆盖用户修改、删掉旧 relay 项或删除其他 server 的配置。
