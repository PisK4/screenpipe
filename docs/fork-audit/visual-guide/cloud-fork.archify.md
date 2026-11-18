# 云服务与付费限制 {#cloud-fork-guide}

开放本地功能，同时保留远端服务确实需要的凭据和数据授权。

- 本地付费资格与远端授权分别处理。
- 个人同步和连接器按需独立配置；企业托管与组织上传列入移除方向。
- F01–F12 历史迁移内容已移至目录底部附录。

@answer scope="不做登录的版本已定方向 · Infra 去留为建议 · 基线 c16ac155a"
@meta locale=zh-CN style=clean quality_profile=showcase
@source secrets title="本地凭据的保护" path=crates/screenpipe-secrets/src/lib.rs lines=5:10
@source sync title="可复用的同步原语" path=crates/screenpipe-sync/src/lib.rs lines=5:38
@source gate title="本地原生商业准入" path=apps/screenpipe-app-tauri/src-tauri/src/recording.rs lines=127:158
@source plan title="桌面下发历史策略" path=apps/screenpipe-app-tauri/src-tauri/src/recording.rs lines=414:426
@source history title="历史窗口只裁查询时间" path=crates/screenpipe-engine/src/history_access.rs lines=49:68
@source db title="已存数据的完整性约束" path=crates/screenpipe-db/src/lib.rs lines=16:26

## 哪些限制要移除，哪些继续存在？ {#gates-map}

@tree id=gate-tree title="两类不同边界"
| boundaries | 不做登录的版本的边界 | - |
| remove | 解除本地付费拦截 | boundaries |
| login | 产品账号登录与套餐 | remove | source:gate |
| quota | 付费额度与付费功能分级 | remove |
| history-window | 按套餐限制的历史查询时间窗 | remove | source:plan |
| flags | 依赖远程灰度的本地拦截 | remove |
| keep | 保留确实需要的使用边界 | boundaries |
| os | OS 权限与用户暂停 | keep |
| privacy | 隐私、完整性与 API 安全 | keep |
| remote | 外部凭据与显式数据授权 | keep | source:secrets |

001 已确认：所有桌面构建的 raw Pi 拒绝 Cloud。组织策略在 001 范围内仍保留；长期方向已确认移除企业托管，实施另立规格。独立 CLI、core PiExecutor 与 ACP 按各自合同运行。

下表是跨切片方向。账号、计费或云 Workflow 的删除仍需独立规格与授权；企业托管已确认列入移除方向，实施仍需独立规格。当前路线与未实施状态见首页。

| 模块 | 不做登录的版本 | Infra 阶段建议 |
| --- | --- | --- |
| Cloud AI gateway | 001 的桌面 raw Pi 不再注册或派发 | 其他独立链另评；不作为桌面隐式后备 |
| Login、billing、credits | 从本地功能准入移除 | 付费逻辑删除或另立 |
| Consumer sync、archive | 显式配置，远端认证保留 | 可选同步插件 |
| Team、enterprise | 已确认移除企业托管、管理员策略、受管设备与组织上传方向；不再由 license/seat 决定本地功能 | 移除企业专属服务与部署适配；团队分享/邀请不在此范围；个人同步和用户配置连接器仍按需保留 |
| 云 workflow | 本地功能不再查付费资格 | 移出核心或由外部服务承担 |
| Updates、feedback、remote logs | 外发按本地设置或明确启用 | 从采集核心移出 |
| Connectors、browser actions | 按凭据与用户动作边界可用 | 可选集成 |

@callout level=note title="历史窗口属于访问策略"
| 商业 24 小时策略裁查询范围，不负责删除磁盘历史。解除它后，只能读取仍被保存的数据。[](source:history) |
| 保留、清理、备份和恢复规则另行管理。既有格式与历史必须继续可读。[](source:db) |

## 本地开放后，哪些远端依赖仍然存在？ {#remote-boundaries}

@architecture id=remote-flow title="本地可用与远端授权分开"
| configured | 显式启用集成 | backend |
| credential | 对应服务凭据 | security | source:secrets |
| remote-service | 模型、个人同步或用户配置连接器 | cloud |
| unavailable | 单项不可用 | backend |
| configured > credential | 使用前 |
| credential > remote-service | 有效 |
| credential > unavailable | 缺少 |

| 情况 | 不做登录的版本应呈现 | 仍需决定 |
| --- | --- | --- |
| 产品未登录 | 本地功能按配置可用 | 账号相关页面如何移出 |
| 模型没有 key | 无密钥本地服务可用；需认证的 Provider 提示补凭据 | 按各 Provider 规则校验，不要求虚构 key |
| OAuth 失效 | 对应连接器要求重新授权 | 外发动作与授权范围 |
| 用户已启用的远端服务不可达 | 明确报告该服务状态 | 数据连续性与恢复方式 |
| 不需要远端能力 | 按本地配置运行 | 插件安装与升级边界 |

@callout level=warning title="托管服务不会自动变为无凭据服务"
| 本地解锁后，模型与用户自配连接器仍可能需要远端 JWT、OAuth、数据授权和服务费用。已确认移除的企业托管策略与组织上传不含在内。 |
| 已有本地、BYOK 或自托管入口可复用。缺少的替代服务需要另行实现。 |
| 开放全部功能不表示默认上传、联网或执行自动化。 |

## 本轮改造怎样验收？ {#cloud-checks}

- [ ] 未登录产品账号时，本地录制与历史查询可用。
- [ ] 没有某项远端凭据，只影响对应服务。
- [ ] OS 权限、用户暂停和隐私规则继续生效。
- [ ] API token 与网络访问策略单独决定。
- [ ] 外发、同步和自动化继续尊重用户配置。
- [ ] 本地数据的读取、导出和恢复不依赖付费状态。
