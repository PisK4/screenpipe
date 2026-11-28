<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C114 剩余职责静态复核

- **日期**：2026-11-28。
- **复核基线**：`b5f5c7fcd55e14009c3681fe7739fd11b7410c46`（本地 `Master-2`，130 集成登记后）。
- **源码身份**：`crates/screenpipe-connect/src/connections/mod.rs`，1415 行，Git blob `bf11d5efcebffe4c49a963f279ccbb9cbfffb930`，SHA-256 `74e6f07b3b2c1050f166e77e75700c599b0ae63dc337bbf05c83bb8889bec13e`。
- **范围与状态**：本次逐段静态阅读当前整个 1415 行文件，并定点检查相关 caller、现有测试和 `docs/features/data-connector.md`。这是 C114 剩余职责的静态复核记录，不等同完整运行验收，也不自动改变 queue 中 investigation=`pending`、decision=`undecided`、implementation=`not-started`、acceptance=`not-run`、integration=`not-integrated` 或候选计数；是否提升 investigation/decision 属独立决定。
- **执行边界**：未改产品、未运行 Cargo 或 129/130 历史 runner，未读取真实活动、录制、凭据或连接服务；本轮不创建或分派 131。

## 当前文件职责分布

总计 1415 行：生产部分 1–928 共 928 行；测试部分以 929 的 `#[cfg(test)]` 开始，`mod tests` 正文为 930–1415 共 486 行，含 cfg 标记的测试区间为 487 行。测试不计为待拆生产职责。

| 行 | 行数 | 职责与现状 | 主要消费者 / 依赖 |
|---|---:|---|---|
| 1–98 | 98 | header、68 个公开 provider 子模块、imports，以及 client/context 私有子模块接线与旧路径复导出 | provider 实现、`client.rs`、`context.rs`；`context.rs:24` 通过父级 glob 使用 `load_all_instances` |
| 99–304 | 206 | `Category`、`FieldDef`、`IntegrationDef`、proxy/auth/webhook 类型、`RefreshPolicy`、`Integration` trait 与 `oauth1_token_header` | 68 个 provider 实现、Trello、engine proxy；是 provider 合同和共享类型，不只是声明列表 |
| 306–379 | 74 | `all_integrations()` 注册 66 个 provider，保持注册顺序 | `ConnectionManager`、connect crate、engine OAuth/connection 入口、context 渲染及父测试 |
| 381–528 | 148 | `SavedConnection`、凭据归一、legacy `connections.json` 文件读写、SecretStore 优先读取、配置就绪检查、保存与删除辅助 | `ConnectionManager`、`external_memory_sync`、connect crate；混合 SecretStore 与旧文件的规则集中于此 |
| 530–817 | 288 | `ConnectionManager`：列表/状态、连接与实例凭据、Test、代理配置查询、断开及 agent memory 清理失败恢复 | engine server、CLI、connections API 测试和父测试；同时调用 registry、存储和 tombstone |
| 819–828 | 10 | `ConnectionInfo` 列表结果类型 | 由 manager 返回；仓内未找到外部显式类型引用，仍保留其公开路径 |
| 830–900 | 71 | `parse_connection_key`、实例 key 构造、SecretStore/legacy 文件合并、去重与排序 | manager 与父私有渲染入口；若迁移，`make_key`、`load_all_instances` 的父级绑定及 context 子模块可见性须实编译验证 |
| 902–927 | 26 | `require_str` 与默认拒绝未知/secret 字段的 `safe_connection_config` | 多个 provider 子模块、engine API/CLI 与父测试；不是候选存储块的一部分 |
| 929–1415 | 487（含 cfg） | 一个父级测试模块，18 项测试与夹具 | 横跨 client、context、registry、helper、存储及 manager；不为压低行数搬走 |

表中各职责段之间另有 7 行分隔空行（305、380、529、818、829、901、928），未重复计入上表；各段与空行合计 1415 行。

## 公开 Interface 与调用方

下列是仓内定点检索到的调用关系；仓内无引用不证明仓外没有 Rust crate 消费者。无外部调用的公开路径照旧保留，不按搜索结果收窄可见性。

| 符号 / 路径 | 已核实用途 | 处理结论 |
|---|---|---|
| `ConnectionManager` | `crates/screenpipe-engine/src/server.rs:1219`、`crates/screenpipe-engine/src/cli/connection.rs:34`、engine `connections_api` 测试和父测试 | 管理连接的现有 Interface；本轮 keep |
| `load_connection`、`SavedConnection` | `crates/screenpipe-engine/src/external_memory_sync.rs:33` 从 `screenpipe_connect::connections` 导入；读取调用在 `:244/:315/:323` | 必须保持原公开路径，若 store 迁移由父 `pub use` 兼容 |
| `is_connection_configured` | `crates/screenpipe-connect/src/lib.rs:56/:88` 经 `connections::is_connection_configured` 调用 | 同时依赖 registry/OAuth 与存储；建议留在父级，不把跨域就绪检查塞进纯 store Module |
| `all_integrations`、`Integration` 与定义类型 | provider 子模块实现 trait；连接 crate、engine、App OAuth 入口及 context/manager 消费注册表或类型 | 删除会破坏 provider 与外部 caller；registry/trait/type owner 保留 |
| `require_str` | `todoist.rs`、`zapier.rs`、`financialsense.rs`、`trello.rs` 等 provider 子模块以 `use super::{require_str, ...}` 共享 | 保持父级共享 helper |
| `oauth1_token_header` | `connections/trello.rs:68` 与 `screenpipe-engine/src/connections_api/credential_proxy.rs:142` | 保持父级公开路径 |
| `load_store`、`save_store`、`parse_connection_key`、`ConnectionInfo` | 本次仓内源码搜索未找到父模块以外的显式消费者 | 仍保持 `pub` 路径；不按搜索结果删除或收窄 |

## 现有父测试分布

18 项测试按被验证的职责归属如下；这是代码阅读分类，不是本次重新运行的结果。130 的 120 项历史 before/after 证据仍只代表局部冻结名单。

| 职责 | 测试名 | 数量 |
|---|---|---:|
| 129 client | `integration_clients_never_carry_custom_header_auth_off_origin`、`integration_clients_still_follow_same_origin_redirects`、`integration_clients_bound_request_duration` | 3 |
| 存储 / manager | `disconnect_removes_only_agent_memory_copy`、`disconnect_restores_connection_when_memory_cleanup_fails`、`named_manual_instances_count_as_connected`、`oauth_integration_counts_as_configured` | 4 |
| registry / trait | `agent_integrations_are_registered`、`webhook_proxy_capability_is_inherited_by_every_secret_webhook_provider` | 2 |
| helper | `safe_connection_config_is_default_deny` | 1 |
| 130 context | `render_context_includes_named_manual_instances`、`render_context_never_exposes_manual_webhook_urls`、`render_context_never_exposes_secret_store_webhook_url`、`render_context_gives_every_webhook_provider_the_same_safe_boundary`、`render_context_never_exposes_any_declared_secret_field`、`render_context_includes_teams_manual_and_oauth_boundaries_without_tokens`、`render_context_deduplicates_hybrid_named_instances`、`render_context_never_exposes_telegram_credentials` | 8 |
| **合计** |  | **18** |

这 18 项没有直接断言：SecretStore 与旧文件同时存在时完整的优先级/合并矩阵、损坏 `connections.json` 的恢复行为、`remove_connection` 对两份存储的双删语义。代码中有 fallback 和删除路径，不等于这些分支有直接断言。本次仅记录覆盖缺口，不补测，也不把历史 120 项说成 C114 全验收。

## Deletion test 与剩余 seam

- **存储 / SecretStore 组合是一个候选 seam，是否切由后续独立决定**：删掉 381–528 与实例 helper 后，SecretStore 优先读取、legacy 文件回落、连接删除同时清理两处、实例 key 编码与多实例去重会回到 manager、`external_memory_sync` 和 connect crate 的 caller。该复杂度不会因删除 Module 而消失；它是当前唯一发现的、具有独立规则并可单独评估的生产职责簇。
- **注册表与 `Integration` trait：keep**。删除注册或 trait 会使 provider 实现和调用它们的 manager、OAuth/context、engine/App caller失效；它们是共享 owner，不是可再搬的简单列表。
- **`ConnectionManager`：keep**。它组合 registry、存储、OAuth 与连接状态；断开时的 tombstone、agent memory 写入清理失败后恢复凭据、OAuth 与手工凭据混合时的“已连接”判断属于跨职责生命周期协调。删掉 manager 会将这些规则散回调用方，而不是消灭复杂度。
- **`ConnectionInfo`、共享类型与 helpers：keep**。类型维持现有 Interface；`require_str` 被多个 provider 共用，`oauth1_token_header` 有 Trello 与 engine 两个消费者，`safe_connection_config` 是凭据释放的默认拒绝 helper。零/少量外部引用不是收窄公开可见性的依据。
- **486 行测试正文：keep 原位**。父级 `use super::*` 让同一回归组直接覆盖父级组合与私有实现；移动测试只改变定位或夹具可见性，不会形成新的生产职责，也不作为缩短生产文件的方法。

### 下一片的候选边界（建议，未创建）

若后续决定继续切，唯一建议是先按独立 SDD 评估 `131`：新增私有 `connections/store.rs`，范围仅为 `SavedConnection`、凭据归一、文件/SecretStore 读写删除原语、`parse_connection_key`、`make_key` 与 `load_all_instances`。`is_connection_configured` 因还依赖 `all_integrations()` 与 OAuth 检查而留在父级；`ConnectionManager`、`connection_state` tombstone、registry、trait、两个通用 helper、全部测试与所有 caller 原位不动。

迁移后需由父级 `pub use` 保留受影响的旧公开路径（至少 `SavedConnection`、`load_store`、`save_store`、`load_connection`、`parse_connection_key`），并由实编译证明 manager 与 `context.rs:24` 仍能解析所需内部名字。当前子模块通过 `use super::*` 获取父私有 `load_all_instances`；迁移后父级绑定能否维持该访问关系不是本静态报告可证明的事实，必须在 131 的实现与编译中验证。若内部存储函数需提升到 `pub(super)` 才能供父级 manager 调用，应只采用编译所需的最小内部可见性；不得改变外部公开路径。预估移出约 200 余行存储与实例实现后，剩余生产部分约 700 行量级，符合 039 的软目标，但行数只是辅助值。

**131 尚未创建、未 dispatch、未批准为产品实施**；本报告只指出可行候选与验证条件，不把建议记成已排期或已实施。若进一步读码推翻独立 owner 或低风险回归面，则应判 keep，不为行数凑切片。

## 仅登记线索

- **C114-B1 — SecretStore / legacy 文件优先级和恢复缺少直接断言**：`load_connection` 先尝试 SecretStore，再回落 `connections.json`；`load_all_instances` 合并同名实例并去重。18 项父测试未直接固定同时存在、损坏文件恢复和双删矩阵。属于现有行为线索，不在本次改变或宣称运行验证。
- **C114-B2 — 保持公开路径，不按仓内搜索收窄**：`load_store`、`save_store`、`parse_connection_key`、`ConnectionInfo` 暂无仓内显式外部 caller，但均为 `pub`；其他受候选影响的 `SavedConnection`/`load_connection` 有 engine caller。后续若迁 store，父级复导出是兼容合同。
- **C114-B3 — provider helper 与认证格式化有真实多消费者**：`require_str` 被多个 provider 子模块共享；`oauth1_token_header` 同时被 Trello 和 engine proxy 使用，均不属于纯存储切片。
- **C114-B4 — parent glob 对实例加载器存在依赖**：`context.rs:24` 当前从父级 `use super::*` 作用域解析 `load_all_instances`。若搬入 store，必须用 131 的编译验证 parent binding 与兄弟 Module 可达性。
- **C114-B5 — manager 仍是生命周期协调 owner**：tombstone 清理/记录、agent memory 清除失败恢复，以及 OAuth+手工连接混合判定留在 manager；不随 store 切片迁移。

## 未运行

- 本报告只做静态阅读、源码调用点搜索、测试名归类与既有文档查阅；没有运行 Cargo、C114 全部测试、连接 API、provider/TLS/SecretStore/Keychain、App/native、多平台或性能测试。
- 129/130 的已有局部验收只证明各自冻结名单和范围，不代替 C114 完整候选验收。真实 provider、凭据、活动/录制、App/native、多平台与损坏/双存储恢复矩阵仍未运行。
- queue 中 C114 五个顶层状态与五维候选计数保持原值；本静态复核不关闭 C114、R10 或 SDD 039。043 必需 native 保持 blocked、不重试；不 push、不开 PR、不发布或安装。
