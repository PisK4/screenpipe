# 当前项目全景 {#current-guide}

本地采集和读取历史数据的链路已经存在；现在要看清数据、控制和生成各由谁负责。

- 六个功能面适合找模块，调用关系需要另外看。
- MCP 转调 HTTP；本机 CLI search 可以直接读活动库。
- 桌面原生准入与历史策略仍带付费限制。

@answer scope="上游 main c16ac155a · 2026-11-17 静态核对 · 未跑应用"
@meta locale=zh-CN style=clean quality_profile=showcase
@source capture title="采集库输入输出" path=crates/screenpipe-capture/src/lib.rs lines=5:16
@source engine title="Engine 的采集与 API 职责" path=crates/screenpipe-engine/src/lib.rs lines=5:31
@source db title="存储、写队列与恢复" path=crates/screenpipe-db/src/lib.rs lines=5:26
@source gate title="原生录制商业准入" path=apps/screenpipe-app-tauri/src-tauri/src/recording.rs lines=127:158
@source history title="桌面下发历史窗口策略" path=apps/screenpipe-app-tauri/src-tauri/src/recording.rs lines=414:426
@source history-cutoff title="历史窗口只裁查询时间" path=crates/screenpipe-engine/src/history_access.rs lines=49:68
@source plan title="免费与未确认套餐分类" path=apps/screenpipe-app-tauri/src-tauri/src/store.rs lines=2631:2644
@source mcp title="MCP 转调 Engine HTTP" path=packages/screenpipe-mcp/src/index.ts lines=1317:1356
@source cli title="CLI 直接读取存储" path=crates/screenpipe-engine/src/cli/search.rs lines=29:104
@source router title="本地服务混合注册路由" path=crates/screenpipe-engine/src/server.rs lines=1167:1221
@source pipe title="内部任务的执行器" path=crates/screenpipe-core/src/pipes/mod.rs lines=4476:4498
@source tray title="桌面控制采集" path=apps/screenpipe-app-tauri/src-tauri/src/tray.rs lines=391:426
@source service title="后台服务有两种已有模式" path=crates/screenpipe-engine/src/cli/service.rs lines=17:80
@source privacy title="隐私释放检查" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source descriptor title="存储格式与描述符" path=crates/screenpipe-db/src/storage/mod.rs lines=51:92

## 当前从采集到查询怎么连？ {#current-map}

@diagram architecture source=current.json

@callout level=note title="图按职责合并"
| 箭头表示写入或调用，返回值沿请求方向返回。截图、文本与音频共用本地持久化底座。 |
| 商业限制是当前实现；取消这些限制属于下一阶段目标。 |

## 项目里有哪些功能面？ {#domain-map}

@tree id=domain-tree title="六个功能面索引"
| project | Screenpipe 当前产品 | - | source:engine |
| capture-domain | 采集与处理 | project | source:capture |
| storage-domain | 存储与恢复 | project | source:db |
| api-domain | 接口与集成 | project | source:router |
| agent-domain | 内部 Agent | project | source:pipe |
| desktop-domain | 桌面产品 | project | source:tray |
| cloud-domain | 云与商业 | project | source:gate |

| 功能面 | 包含内容 |
| --- | --- |
| 采集与处理 | 屏幕、文字、输入事件、音频、转录、会议、脱敏与规则整理 |
| 存储与恢复 | SQLite、Hybrid、媒体、索引、备份、保留和恢复 |
| 接口与集成 | HTTP、MCP、CLI、SDK、浏览器与 deep link |
| 内部 Agent | Pi、ACP、Chat、总结、pipes、skills 和 workflow |
| 桌面产品 | 时间线、搜索、会议页面、设置、托盘、通知与权限 |
| 云与商业 | 登录、套餐、额度、网关、同步、团队与企业 |

六个功能面用于导航。每个面内部仍可能同时包含核心能力、可选实现和业务功能。

## 哪些控制贯穿这些模块？ {#cross-cutting}

| 控制 | 影响哪里 | 改造时检查 |
| --- | --- | --- |
| 启停与系统权限 | 采集、桌面、服务 | 用户暂停和 OS 拒绝仍有效 |
| 账号与付费资格 | 桌面录制、历史、产品功能 | 不做产品登录的版本解除实际调用链 |
| 隐私与数据释放 | 采集、存储、接口 | pending 与不支持分别返回 |
| 数据完整性 | 每个写入方、恢复、迁移 | 所有写入走同一个协调通道 |
| 配置与目录 | 桌面、CLI、SDK | 尊重已保存路径与隐私选择 |
| 凭据与网络安全 | HTTP、模型、连接器、云 | 与产品登录分开 |
| 资源与生命周期 | 捕获、转录、后台任务 | 积压不挤掉原始录制 |

## 当前限制到底在哪里？ {#current-limits}

@architecture id=policy-flow title="桌面策略会进入底层"
| account | 桌面账号与套餐 | frontend | source:gate |
| admission | 原生录制准入 | security | source:gate |
| recorder | 采集启动 | backend | source:engine |
| history-policy | 共享历史策略 | security | source:history |
| queries | HTTP 历史查询 | backend | source:router |
| account > admission | 录制资格 |
| admission > recorder | 获准才启动 |
| account > history-policy | 免费或未确认 |
| history-policy > queries | 裁切时间范围 |

@callout level=warning title="不仅是隐藏登录按钮"
| 原生路径会拒绝 LoggedOut。非企业版的免费或未确认套餐可能受 24 小时历史窗口限制。已登录免费用户也在该分类内。[](source:gate) [](source:plan) [](source:history) |
| 该策略只裁查询时间，不负责删除磁盘历史。CLI search 不经过这条 HTTP／桌面策略，仍使用 DB manager。[](source:history-cutoff) [](source:cli) |
| 旧数据能否读取，还要看保留、清理和存储状态。解除窗口不会恢复已删除数据。 |

## 哪些无桌面能力已有入口？ {#existing-headless}

| 已有入口 | 能做什么 | 还要验证什么 |
| --- | --- | --- |
| CLI record / service Recorder | 采集本机并提供 API | OS 权限、设备、配置与重启恢复 |
| CLI service Server | 只服务已有或同步历史 | 不采集时的健康与错误状态 |
| 桌面 search-only | 退出桌面后保留白名单历史查询 | 与独立服务生命周期区分 |
| capture 库与 SDK | 在其他应用中复用采集 | 平台和音频能力边界 |

先复用现有入口，再按实际缺口决定是否拆进程。[](source:service)

## 回到源码时核对 {#current-checks}

- [ ] 先确认阅读的是当前 main，还是旧个人分支。
- [ ] 按职责找源码，不按功能面整层删除。
- [ ] 看见同名接口时核对它真正调用谁。
- [ ] 区分产品门禁、系统权限和 API 认证。
- [ ] 记录静态证据与实机验收之间的缺口。
