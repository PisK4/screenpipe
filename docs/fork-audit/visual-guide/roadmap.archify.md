# 改造顺序与检查 {#roadmap-guide}

001 的设计与范围评审已完成；按当前决定，先更新图册，暂不进入任务拆解。

- 所有桌面构建的 raw Pi 都拒绝 Cloud，含共用后台入口。
- 内置 AI 与对外接口并行保留；沿用 preset，不新增连接存储。
- 后续依次拆任务、检查一致性、实施与验收；设计完成不等于功能通过。

@answer scope="2026-11-18 路线修订 · 001 未实施 · 历史事实 c16ac155a"
@meta locale=zh-CN style=clean quality_profile=showcase
@source service title="现有 Recorder 与 Server 模式" path=crates/screenpipe-engine/src/cli/service.rs lines=17:80
@source service-platform title="后台服务支持的平台" path=crates/screenpipe-engine/src/cli/service.rs lines=216:240
@source db title="数据库写入和恢复约束" path=crates/screenpipe-db/src/lib.rs lines=16:26
@source privacy title="隐私释放错误语义" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source sdk title="SDK 能力边界" path=packages/sdk/recorder-core/src/lib.rs lines=43:84
@source budget title="后台预算只影响可延期工作" path=crates/screenpipe-resource/src/lib.rs lines=5:11
@source capture title="采集库与触发器边界" path=crates/screenpipe-capture/src/lib.rs lines=5:16

## 现在停在哪一阶段？ {#phase-map}

@workflow id=phase-flow title="001 的 SDD 路线"
| design | 规格与设计 | backend |
| review | 范围评审 | backend |
| tasks | 任务与分析 | backend |
| implement | 实施与收敛 | backend |
| accept | 本地验收 | backend |
| design > review | 已完成 |
| review > tasks | 暂缓 | dashed |
| tasks > implement | 后续 | dashed |
| implement > accept | 后续 | dashed |

@steps id=phase-actions
| design-ready | 规格与设计 | spec、plan、research、数据模型、合同和 quickstart 已形成。 | phase-flow | design |
| scope-ready | 范围评审 | 11 月 18 日确认所有桌面构建拒绝 Cloud，现先更新图册。 | phase-flow | review |
| tasks-next | 任务与分析 | 后续运行 speckit-tasks，再用 speckit-analyze 检查一致性。 | phase-flow | tasks |
| implement-next | 实施与收敛 | 按授权实施，converge 追加缺口；验收另取真实证据。 | phase-flow | implement |
| accept-next | 本地验收 | 在 acceptance 记录命令、版本和 passed/failed/blocked/not-run。 | phase-flow | accept |

@callout level=note title="路线依据与版本位置"
| 当前决定来自 001 在 fix/local-edition-pipes-e2e 中的修订稿。 |
| 工作树 HEAD 为 7fba33e41，修订未提交；Master-2 e1c5249f3 尚未包含它。 |
| 首页提供本机修订稿链接。历史代码事实基线不因路线更新而改变。 |

## 001 覆盖什么，保留什么？ {#provider-scope}

| 合同面 | 当前决定 | 验收重点 |
| --- | --- | --- |
| 桌面默认与保存 | 所有构建统一 local-ai 未配置项，保留组织空列表例外 | 登录、保存与重启不改 ID、prompt、key 或限制 |
| 桌面 raw Pi | Chat、每日总结及共用后台入口都拒绝 Cloud | 普通/managed 构建均为零托管目录与推理请求 |
| 共用后台 | Activity、首启总结、Workflow、定时 Pipe 到 Chat | 保留选择与重试；不能从其他入口绕过准入 |
| 检查顺序 | 设置与 backend 分支后，先准入再复用或准备 | 无效配置不写 auth/扩展，不发请求、不 spawn |
| 登出与账户清理 | pi_update_config 空参只停止 chat | 与普通空配置启动报错分开验证 |
| 独立执行链 | CLI、core PiExecutor、ACP 保留各自合同 | pi-acp 初始化和共享文件保留单列 |
| 后续规格 | aiConnections、凭据迁移、建议及其他云链 | 不把这些当作 001 顺手实施项 |

raw Pi 指桌面直接启动的 Pi backend。ACP 先按原 backend 合同分支，不与 raw Pi 共用拒绝规则。

@callout level=warning title="首启与 E2E 的实际限制"
| 首启未配置仍可能处于 writing 并延迟重试；本轮不承诺自动生成成功。 |
| 重试不能回退 Cloud、改变共享认证或阻塞已授权录制。 |
| 旧 Cloud 成功 E2E 改为拒绝；Chat 成功与首条消息 UX 用本地 Provider 验证。 |

## Provider Stage 1 能复用多少？ {#stage1-alignment}

候选固定于 90f16c836；它尚未合入本工作树，也不是 001 的验收证明。

| 状态 | 内容 | 后续要求 |
| --- | --- | --- |
| 可复用 | 删除托管目录请求、空目录、隐藏新建 Cloud、空参停机方向 | 按完整合同吸收，不能只看修改文件数量 |
| 需修正 | 默认 ID、登录重播种、检查顺序、auth 与产品 key 隔离 | 保留用户字段，检查早于副作用 |
| 未实现 · 配置 | unknown/missing 无损保存、编辑器未配置、stale 选择 | 官方绑定、行为测试与原生最终校验 |
| 未实现 · 执行 | 每日总结选择/同意、运行期路由、错误脱敏 | 保留所选模型，不开启独立建议 |
| 未验收 | 后台/managed、fresh pi-acp、真实 Pi、重启、持续录制 | 每项独立记录，不用 mock 或旧测试数量抵扣 |

001 的 tasks 和 acceptance 尚未生成。handoff 的 Stage 2 是连接存储迁移，不是 SDD 的下一步。

## 并行切片怎样衔接？ {#parallel-slices}

| 切片 | 当前状态 | 与 001 的关系 |
| --- | --- | --- |
| 001 Provider 默认与托管解除 | Draft；设计与范围评审完成，暂缓 tasks | 当前主线；未实施、未验收 |
| 002 macOS 分享控制识别 | 规划与任务已形成；运行验收全部未执行 | 若采集故障阻塞 SC-005，按独立规格处理 |
| 后续 Infra 切片 | 按需求单独立 spec | 不继承 001 的授权或完成状态 |

002 的 acceptance 记录规划检查，不是故障已修复的证明。已授权采集无法产生新持久记录时，001 的 SC-005 保持 blocked。

## 长期方向如何继续？ {#long-term-route}

| 工作线 | 推进方式 | 不能跳过的依据 |
| --- | --- | --- |
| 本地录制、查询与恢复 | 持续消除商业拦截并回归 | 系统权限、暂停、PII、磁盘与单写者保护 |
| 内置 AI 与用户 Provider | 001 先行，其他执行链分别立规格 | 每条真实选择、调用与错误路径 |
| HTTP / MCP / CLI | 与内置 AI 同步完善 | 来源证据、隐私规则、查询与控制合同 |
| CLI 后台部署 | 验证现有 Recorder/Server | 跨平台权限、自启与恢复证据 |
| UI、云服务与进程拆分 | 需求明确后逐项决定 | 先证明职责有接替者和可回滚边界 |

Provider 接入不等待 CLI 后台验收全部完成；两条工作线各自取证。新切片从最新 Master-2 的独立 worktree 开始。

## 本地开放的整体方向包括什么？ {#opening-scope}

下表是跨切片目标。001 只落实上文的默认与托管拒绝；其他门禁尚需各自规格与验收，组织策略继续保留。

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
| 远端模型、OAuth、个人同步和用户配置的连接器仍可能需要各自凭据。缺少凭据只影响对应服务；企业托管与组织上传按已确认方向移除。 |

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
- [ ] 重新确认最新 Master-2、独立工作区和实际数据目录。
- [ ] 写清本轮处理哪个模块，以及接替它的入口。
- [ ] 将账号付费拦截与 API 安全分别处理。
- [ ] 不删除或改写已经执行的历史迁移。
- [ ] 后台故障、积压和重启下，原始录制仍可恢复。
- [ ] 三个查询入口都返回清楚的来源与状态。
- [ ] 只有完成验收才记录为已实施。
