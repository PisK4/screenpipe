# 改造顺序与检查 {#roadmap-guide}

先去掉登录和套餐拦截，跑通本地录制→查询→重启恢复和用户 Provider 接入，再逐个决定其他模块。

- 不做登录的版本先开放现有功能；内置 AI 保留并接入用户 Provider，单项去留另立规格。
- 查询和控制入口齐备，再考虑减少桌面功能。
- 先验证已有后台服务，进程拆分放在最后。

@answer scope="建议路线 · 尚未实施 · 当前证据 c16ac155a"
@meta locale=zh-CN style=clean quality_profile=showcase
@source service title="现有 Recorder 与 Server 模式" path=crates/screenpipe-engine/src/cli/service.rs lines=17:80
@source service-platform title="后台服务支持的平台" path=crates/screenpipe-engine/src/cli/service.rs lines=216:240
@source db title="数据库写入和恢复约束" path=crates/screenpipe-db/src/lib.rs lines=16:26
@source privacy title="隐私释放错误语义" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source sdk title="SDK 能力边界" path=packages/sdk/recorder-core/src/lib.rs lines=43:84
@source budget title="后台预算只影响可延期工作" path=crates/screenpipe-resource/src/lib.rs lines=5:11
@source capture title="采集库与触发器边界" path=crates/screenpipe-capture/src/lib.rs lines=5:16

## 先后顺序怎么走？ {#phase-map}

@workflow id=phase-flow title="改造建议路线"
| lane opening | 不做登录的版本 |
| lane preparing | 划清 Infra 边界 |
| lane reducing | 按规格精简 |
| adopt | 新 main 建分支 | backend | opening |
| unlock | 解除付费拦截 | backend | opening |
| local-path | 跑通本地录制与查询 | backend | opening |
| contract | 固定查询与状态 | backend | preparing |
| controls | 补齐必要控制入口 | backend | preparing |
| service-check | 验证 CLI 后台服务 | backend | preparing | source:service |
| provider | 内置 AI 接入用户 Provider | backend | reducing |
| optional-ui | 桌面与云逐个决定去留 | backend | reducing |
| split | 按证据决定拆进程 | backend | reducing |
| adopt > unlock | |
| unlock > local-path | |
| local-path > contract | 验收后 |
| contract > controls | |
| controls > service-check | |
| service-check > provider | |
| provider > optional-ui | |
| optional-ui > split | |

@steps id=phase-actions
| new-main | 新 main 建分支 | 保留旧 fork，按子项参考。 | phase-flow | adopt |
| remove-gates | 解除付费拦截 | 启动、录制、查询和保留功能不再查套餐。 | phase-flow | unlock |
| prove-local | 跑通本地录制与查询 | 无云账号，完成录制、读取历史和重启恢复。 | phase-flow | local-path |
| define-contracts | 固定查询与状态 | 对齐时间、分页、来源和错误。 | phase-flow | contract |
| keep-controls | 补齐必要控制入口 | 启停、设备、隐私、存储、恢复都有入口。 | phase-flow | controls |
| prove-service | 验证 CLI 后台服务 | 检查系统权限、配置和自启恢复。 | phase-flow | service-check |
| connect-provider | 接入用户 Provider | 桌面与共享执行链先走用户配置，单项去留另立规格。 | phase-flow | provider |
| isolate-options | 桌面与云逐个决定去留 | 单独决定查看器、连接器和部署功能。 | phase-flow | optional-ui |
| decide-process | 按证据决定拆进程 | 生命周期或隔离确有缺口才新增进程。 | phase-flow | split |

## 第一阶段，解除哪些拦截？ {#opening-scope}

| 位置 | 需要改到什么程度 | 完成标志 |
| --- | --- | --- |
| 登录与首启 | 去掉产品登录、试用、套餐和 license 步骤 | 只做必要配置便能进入本地功能 |
| 原生录制准入 | 去掉商业账号与 entitlement 判断 | 未登录仍可在 OS 授权后录制 |
| 历史查询 | 解除商业查询窗口，保留数据管理规则 | 能读取超过 24 小时且仍保存着的历史 |
| 模型、pipes、workflow | 去掉本地产生的套餐与额度限制 | 功能按配置和服务是否可用工作 |
| 设置、通知与轮询 | 去掉升级墙、商业提示和无用轮询 | 不再用付费状态决定本地可用性 |
| 中文与遥测 | 沿用上游 i18n，关闭非必要遥测 | 中文与采集可独立于遥测运行 |

@callout level=warning title="这些边界继续存在"
| OS 权限、用户暂停、隐私过滤、数据完整性、磁盘空间保护和 API 安全继续生效。 |
| 远端模型、OAuth、同步和团队服务仍可能需要自己的凭据。缺少凭据只影响对应服务。 |

## 什么算完整的本地验收？ {#acceptance-map}

@workflow id=acceptance-flow title="每轮改造都重走这条路径"
| lane recording | 本地录制 |
| lane retrieval | 历史读取 |
| lane recovery | 控制与恢复 |
| without-account | 无产品云账号 | external | recording |
| os-permission | 完成 OS 授权 | security | recording |
| persist | 采集并落盘 | database | recording | source:capture |
| earlier-history | 读取较早历史 | backend | retrieval |
| all-transports | HTTP、MCP、CLI | backend | retrieval |
| explicit-pause | 暂停与隐私生效 | security | recovery |
| restart-history | 重启后继续读取 | database | recovery |
| resume-recording | 恢复后继续录制 | backend | recovery |
| without-account > os-permission | |
| os-permission > persist | |
| persist > earlier-history | |
| earlier-history > all-transports | |
| all-transports > explicit-pause | |
| explicit-pause > restart-history | |
| restart-history > resume-recording | |

| 验收条件 | 要看到的结果 |
| --- | --- |
| 产品未登录、商业额度为零 | 本地采集与查询仍可用 |
| 后台转录、索引或脱敏积压 | 已授权录制仍保存，处理可延期 |
| 远端服务不可达 | 明确提示单项不可用 |
| 用户暂停或关闭某设备 | 对应采集确实停止 |
| 隐私处理未完成 | 返回明确等待状态 |
| 接口没有安全释放适配器 | 返回不支持，不无限重试 |
| 数据库故障 | 进入隔离与恢复路径 |
| 重启或升级 | 已存历史和数据目录连续 |

隐私等待与接口不支持是两种结果。当前分别存在 `privacy_pending` 与 `privacy_surface_unavailable`。[](source:privacy)

## 删一个模块前，要沿着什么检查？ {#removal-map}

@workflow id=removal-flow title="单模块摘除检查"
| lane ownership | 找依赖 |
| lane shutdown | 收拢入口 |
| lane data | 留数据再验收 |
| callers | 谁在调用 | backend | ownership |
| jobs | 谁在后台启动 | backend | ownership |
| config | 配置和凭据 | backend | ownership |
| surfaces | 路由与命令 | backend | shutdown |
| ui | 页面、通知、技能 | frontend | shutdown |
| history | 表、迁移、历史 | database | data | source:db |
| replacement | 谁接替原职责 | backend | data |
| recheck | 重走本地主路径 | backend | data |
| callers > jobs | |
| jobs > config | |
| config > surfaces | |
| surfaces > ui | |
| ui > history | |
| history > replacement | |
| replacement > recheck | |

@callout level=warning title="停止功能不等于删除旧表"
| 先移除运行入口，保留已有历史和迁移记录。需要清表时另立迁移与备份方案。 |

具体模块入口、调用者和先后约束见目录中的“模块依赖与裁剪”。先停上层使用方，再清共享执行层；每轮重走本地主路径。

## 什么时候才值得拆 daemon？ {#deployment-choice}

| 问题 | 先验证的已有能力 | 仍有缺口才考虑 |
| --- | --- | --- |
| 退出桌面还能录制吗 | CLI service Recorder | 独立采集生命周期 |
| 只服务历史可以吗 | CLI service Server | 独立查询进程 |
| 后台任务影响录制吗 | 资源治理与单写者 | 更严格资源隔离 |
| 外部调用能稳定升级吗 | 固定查询协议与兼容检查 | 独立接口版本或服务 |
| 其他应用只要采集能力 | capture 与 SDK | 小型采集组件 |

现有服务支持 macOS LaunchAgent 和 Linux systemd user service；Windows 需要另行设计和验证。[](source:service-platform)

## 实施前保留这些未决项 {#open-choices}

| 决策 | 当前状态 | 需要确认的证据 |
| --- | --- | --- |
| loopback 是否允许无 token | 未定 | 调用者、威胁范围、部署方式 |
| LAN 认证与读写范围 | 未定 | 哪些客户端可连、哪些可控制 |
| UI 保留多少 | 必要控制要有入口，查看器可选 | CLI/API 是否能接替操作 |
| Hybrid、Vault、同步 | 逐个评估 | 数据量、隐私与部署需求 |
| 是否新增 cursor | 待查询需求决定 | 持续增量查询能否稳定分页 |
| 是否分进程 | 待服务验证决定 | 生命周期、隔离和版本约束 |

## 开始一轮改造时核对 {#implementation-checks}

- [ ] 先在本轮 spec 写明基线、范围、非目标和验收。
- [ ] 重新确认当前 main、工作区和实际数据目录。
- [ ] 写清本轮处理哪个模块，以及接替它的入口。
- [ ] 将账号付费拦截与 API 安全分别处理。
- [ ] 不删除或改写已经执行的历史迁移。
- [ ] 后台故障、积压和重启下，原始录制仍可恢复。
- [ ] 三个查询入口都返回清楚的来源与状态。
- [ ] 只有完成验收才记录为已实施。
