# Infra 目标形态 {#target-guide}

让 Screenpipe 持续提供可靠上下文；内置 AI 用用户配置的 Provider，外部 Agent 通过开放接口读取和行动。

- 复用现有采集、数据底座和本地服务。
- 查询和控制分开，来源与失败状态稳定。
- 桌面、内置 AI 和远端集成接入用户配置，逐个收敛。

@answer scope="建议目标 · 企业托管按已确认方向移出 · 尚未实施 · 现有能力基线 c16ac155a"
@meta locale=zh-CN style=clean quality_profile=showcase
@source service title="现有 CLI 服务形态" path=crates/screenpipe-engine/src/cli/service.rs lines=17:80
@source capture title="可独立复用的采集库" path=crates/screenpipe-capture/src/lib.rs lines=5:16
@source db title="存储和恢复不变量" path=crates/screenpipe-db/src/lib.rs lines=5:26
@source descriptor title="存储描述符和格式" path=crates/screenpipe-db/src/storage/mod.rs lines=51:92
@source semantics title="本地确定性解析" path=crates/screenpipe-engine/src/semantic_worker.rs lines=5:20
@source ledger title="规则派生活动台账" path=crates/screenpipe-engine/src/activity_ledger.rs lines=5:48
@source privacy title="隐私释放规则" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source resource title="可延期工作与采集分开" path=crates/screenpipe-resource/src/lib.rs lines=5:11
@source platform title="后台服务平台边界" path=crates/screenpipe-engine/src/cli/service.rs lines=216:240

## 核心最后长成什么？ {#target-map}

@diagram architecture source=target.json

@callout level=note title="框表示职责"
| 可以先由同一个 engine 承担多个框。进程数等实机验证之后再定。 |
| 图中来源说明哪些能力可以复用，目标边界仍需后续实现。 |

## 从现在到目标，具体变在哪？ {#before-after}

| 问题 | 当前产品 | Infra 目标 |
| --- | --- | --- |
| 谁决定本地可用 | 桌面仍查账号与付费资格 | 只看用户意图、OS 与实际安全状态 |
| 谁保存上下文 | 现有采集与数据库 | 继续复用，保持数据兼容 |
| 谁理解屏幕结构 | a11y、OCR、semantic | 继续作为上下文来源 |
| 谁写日报或计划 | 内部 Pi、ACP 与任务执行器 | 内置 AI（自选 Provider）或外部 Agent |
| 谁做日常操作 | 完整桌面、CLI、本地 API | 保留必要控制，查看器可选 |
| 谁接触云服务 | 模型网关、个人同步、用户配置连接器 | 用户明确启用的独立适配 |
| 调用者拿到什么 | HTTP JSON、MCP 文本、CLI JSONL | 固定来源、时间、分页与失败约定 |

各入口的字段见目录中的“外部怎么读数据”。目标先固定各入口差异，再决定是否统一。

## 核心、可选、移出怎么分？ {#destination-map}

@tree id=destination-tree title="按职责逐个取舍"
| destination | Infra 模块去向 | - |
| kernel | 留在核心 | destination |
| input-core | 屏幕、文字、音频采集 | kernel | source:capture |
| storage-core | 持久写入、检索、恢复 | kernel | source:db |
| context-core | 上下文查询与必要控制 | kernel | source:service |
| safety-core | 权限、隐私、用户控制 | kernel | source:privacy |
| retained | 保留并开放 | destination |
| generating | 内置对话、摘要与自动化 | retained |
| provider-config | 用户 Provider 与凭据 | retained |
| optional | 按需要保留 | destination |
| derived | 规则索引与台账 | optional | source:ledger |
| speakers | 说话人处理 | optional |
| formats | Hybrid、Vault、备份部署 | optional | source:descriptor |
| viewer | 时间线与可选查看器 | optional |
| integrations | 个人同步、用户配置连接器 | optional |
| outside | 移出核心 | destination |
| commerce | 产品登录与付费分级 | outside |
| enterprise | 企业托管与组织上传 | outside |

@callout level=warning title="可选实现也有兼容责任"
| 选择精简 Hybrid、Vault 或同步时，先安排已存数据的读取、导出和恢复。已有格式不能突然读不出来。 |

## 必要控制要留哪些按钮？ {#minimum-controls}

@tree id=control-tree title="没有完整桌面也能管理"
| controls | 必要操作入口 | - |
| record | 采集 | controls |
| toggle | 启停、暂停、设备 | record |
| permission | OS 授权与过滤 | record |
| data | 数据 | controls |
| directory | 目录、迁移与恢复 | data |
| lifetime | 保留、删除、备份 | data |
| connection | 接口 | controls |
| address | 地址、token 与访问范围 | connection |
| health | 新鲜度、积压与错误 | connection |

操作可以由 CLI、API 或轻量 UI 提供。减少桌面功能前先证明这些入口可用。

## 运行方式如何逐步选择？ {#runtime-map}

@workflow id=runtime-flow title="先验证已有入口"
| existing | 现有 CLI service | backend | source:service |
| recorder | Recorder 采集加 API | backend | source:service |
| server | Server 只服务历史 | backend | source:service |
| inspect | 验证权限与重启恢复 | backend |
| adequate | 生命周期与隔离足够? | backend |
| reuse | 继续复用单个 engine | backend |
| split | 按缺口拆采集或查询 | backend |
| existing > recorder | 本机采集 |
| existing > server | 已有历史 |
| recorder > inspect | |
| server > inspect | |
| inspect > adequate | |
| adequate > reuse | 是 |
| adequate > split | 否 |

@callout level=note title="平台分别验证"
| 当前 service install 支持 macOS 和 Linux。Windows 需另行设计；后台进程存活还要检查 OS 是否真正允许采集。[](source:platform) |

## 目标验收要守住什么？ {#target-checks}

- [ ] 内置 AI 能用用户配置的 Provider 执行，失败不影响录制与查询。
- [ ] 外部 Agent 能取到时间、来源和原始证据引用。
- [ ] 采集不依赖模型总结成功。
- [ ] 后台预算不会拒绝已授权录制。
- [ ] 所有写入仍加入现有协调通道。
- [ ] API 明确区分没数据、等待、部分失败和不支持。
- [ ] 暂停、隐私、目录、删除和恢复都有操作入口。
- [ ] UI 或云能力失效不阻断本地历史服务。
