# Screenpipe 主动工作回顾：从 MineContext 借鉴什么

第一轮先做一条可查证的主动回顾链。用户明确启用后，Screenpipe 每 15 分钟整理一个已结束窗口，生成摘要和待办候选；结果先落盘，再由 Live View 展示，桌面提醒独立开启。

- MineContext 的主动能力有多个周期，15 分钟只负责活动摘要和潜在待办。[](source:minecontext-config)
- Screenpipe 已有 Pipe、受控查询、结构化结果、Live View、用户操作和通知基础。[](source:screenpipe-research)
- 第一轮必须保留来源、用户纠正、隐私失效、预算、恢复和录制安全边界。[](source:sdd-spec)
- 这是一份 SDD 规划图。37 项任务、36 个合成场景都还没有执行。[](source:sdd-tasks)

@answer scope="MineContext 主动能力调研、Screenpipe 第一轮集成方案、SDD Plan Tasks Analyze；不含产品实现"
@meta locale=zh-CN quality_profile=showcase repo_url=https://github.com/PisK4/screenpipe repo_revision=3ce2c16a2d0ab7ba23238283e2e1105698ad9a13
@source minecontext-config title="MineContext 固定提交：周期配置" url="https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/config/config.yaml#L224-L252"
@source minecontext-activity title="MineContext 固定提交：活动摘要与潜在待办" url="https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/generation/realtime_activity_monitor.py#L60-L241"
@source minecontext-todo title="MineContext 固定提交：正式待办" url="https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/context_consumption/generation/smart_todo_manager.py#L57-L449"
@source minecontext-events title="MineContext 固定提交：事件、Feed 与通知" url="https://github.com/volcengine/MineContext/blob/171c7a9ea8091e326ddcf0f10718aa1b58c83c65/opencontext/managers/event_manager.py#L55-L88"
@source screenpipe-research title="Screenpipe 主动能力调研与取舍" path="specs/010-proactive-work-review/research.md"
@source sdd-spec title="主动工作回顾规格" path="specs/010-proactive-work-review/spec.md"
@source sdd-plan title="主动工作回顾技术计划" path="specs/010-proactive-work-review/plan.md"
@source sdd-model title="主动工作回顾数据模型" path="specs/010-proactive-work-review/data-model.md"
@source sdd-contract title="主动回顾合同" path="specs/010-proactive-work-review/contracts/work-review.md"
@source sdd-tasks title="主动工作回顾任务清单" path="specs/010-proactive-work-review/tasks.md"
@source sdd-review title="本轮规划检查记录" path="specs/010-proactive-work-review/planning-review.md"

## MineContext 到底有哪些主动能力？ {#minecontext-capabilities}

MineContext 把“后台整理”“结果展示”和“通知投递”拆开。15 分钟活动摘要会同时提取潜在待办；正式待办、Tips 和日报各有自己的周期。[](source:minecontext-config) 这说明 Screenpipe 借鉴的应是主动整理方法，不是照搬一个统一的 15 分钟定时器。

@workflow id=minecontext-cadence title="MineContext 的主动能力频率"
| scheduler | 周期检查 | backend |
| activity | 15 分钟活动摘要 | backend |
| todo | 30 分钟正式待办 | backend |
| tips | 60 分钟 Tips | backend |
| daily | 每日滚动日报 | backend |
| feed | Proactive Feed | frontend |
| notify | 应用内或系统通知 | external |
| scheduler > activity | 触发 | emphasis |
| activity > todo | 独立周期 | default |
| todo > tips | 独立周期 | default |
| tips > daily | 独立周期 | default |
| activity > feed | 事件 | dashed |
| tips > feed | 事件 | dashed |
| daily > feed | 事件 | dashed |
| feed > notify | 投递 | emphasis |

@callout id=minecontext-boundary level=warning title="不要把所有主动能力都写成 15 分钟"
15 分钟是活动摘要和潜在待办的周期。正式待办是 30 分钟，Tips 是 60 分钟，日报是每日检查。首页刷新频率也不等于生成频率。[](source:minecontext-events)

@steps id=minecontext-steps
| mc-activity | 15 分钟活动摘要 | 生成标题、经过、分类和潜在待办；活动本身不等于正式任务。 | minecontext-cadence | activity |
| mc-todo | 30 分钟正式待办 | 把近期活动和潜在待办再次整理成可编辑事项；固定提交没有证实稳定的到期扫描。 | minecontext-cadence | todo |
| mc-tips | 60 分钟 Tips | 根据近期模式生成评价、规划或风险提示；重复抑制主要依赖模型输入。 | minecontext-cadence | tips |
| mc-daily | 每日滚动日报 | 实际执行时刻向前取 24 小时；这不是严格的自然日口径。 | minecontext-cadence | daily |
| mc-notify | 事件与通知 | Feed 事件在内存队列中消费；应用焦点和失焦时走不同通知路径。 | minecontext-cadence | notify |

## Screenpipe 第一轮要怎样工作？ {#screenpipe-first-round}

第一轮只承诺一个边界清楚的闭环：明确同意、固定窗口、受控取证、一次有界推理、服务端校验、唯一发布凭据和可选提醒。Pipe 负责唤醒与排队，WorkReviewExecutor 负责本功能的取证、预算和发布。[](source:sdd-plan)

@workflow id=review-flow title="Screenpipe 第一轮主动回顾链"
| lane consent | 用户同意与配置 |
| lane process | 窗口、取证与推理 |
| lane guard | 权限、校验与恢复 |
| lane output | 投影、操作与通知 |
| enable | 明确启用 | external | consent |
| profile | 保存配置与同意批次 | security | consent |
| schedule | Pipe 每 15 分钟唤醒 | messagebus | process |
| window | 领取最新结束窗口 | backend | process |
| evidence | 冻结本窗证据 | database | process |
| permission | 权限有效？失败则阻塞 | security | guard |
| has-data | 有新增证据？ | backend | guard |
| executor | 受限 Pi 一次推理 | backend | guard |
| validate | 校验来源和结构 | security | guard |
| receipt | 写入唯一凭据 | database | guard |
| projection | 投影到 Live View | frontend | output |
| action | 用户纠正或处理 | external | output |
| notify | 低频可选提醒 | external | output |
| empty | 保存空窗口状态 | database | output |
| failed | 保存失败和缺口 | database | output |
| enable > profile | | emphasis |
| profile > schedule | | default |
| schedule > window | | default |
| window > evidence | | security |
| evidence > permission | | security |
| permission > has-data | | emphasis |
| has-data > empty | | dashed |
| has-data > executor | | emphasis |
| executor > validate | | default |
| validate > failed | | security |
| validate > receipt | | emphasis |
| receipt > projection | | default |
| projection > action | | default |
| action > notify | | dashed |

@steps id=review-flow-steps
| enable-step | 明确启用 | 用户先看到读取范围、Provider、周期和调用上限；安装 kit 或打开页面不能代替同意。 | review-flow | enable |
| window-step | 领取最新结束窗口 | 首窗从启用时刻开始，后续使用不重叠的 UTC 半开区间 `[start,end)`。 | review-flow | window |
| evidence-step | 冻结本窗证据 | 通过受控查询取得文本证据；无数据不调用模型，查询失败不能伪装成空。 | review-flow | evidence |
| executor-step | 受限 Pi 一次推理 | 模型只有冻结材料，没有工具、扩展、用户 skill、续会话或查询能力。 | review-flow | executor |
| receipt-step | 写入唯一凭据 | 先保存 ReviewReceipt，再更新摘要和候选投影；投影失败可重建，不重复推理。 | review-flow | receipt |
| action-step | 用户纠正或处理 | 候选不是用户承诺；用户可以完成、稍后、纠正、忽略或重新打开。 | review-flow | action |

@callout id=permission-boundary level=warning title="权限失败不等于空窗口"
受保护模式、删除代次或权限状态无法确认时，窗口进入 `blocked_privacy`，不调用模型，也不展示缓存正文。图中把这条规则放在权限判断节点，避免与空窗口分支混淆。[](source:sdd-contract)

## 哪些数据关系让结果可查证？ {#review-data-model}

模型只提出摘要和候选。服务端负责生成标识、映射真实来源、检查时间与权限，并把用户状态叠加到当前投影。EvidenceBundle 只在内存中存在；ReviewReceipt 是对外发布依据。[](source:sdd-model)

@erd id=review-entities title="主动回顾的六类数据实体"
| entity profile | ReviewProfile |
| entity window | ReviewWindow |
| entity bundle | EvidenceBundle |
| entity receipt | ReviewReceipt |
| entity candidate | TodoCandidate |
| entity notice | NotificationReceipt |
| profile.revision | integer |
| profile.enabled | boolean |
| profile.provider | string |
| window.windowId | string |
| window.start | datetime |
| window.status | enum |
| window.published | string |
| bundle.evidenceKey | string |
| bundle.sourceGen | string |
| receipt.receiptId | string |
| receipt.attemptId | string |
| receipt.validity | enum |
| receipt.expires | datetime |
| candidate.candidateId | string |
| candidate.matchKey | string |
| candidate.observed | datetime |
| notice.notificationId | string |
| notice.status | enum |
| notice.receiptId | string | | receipt.receiptId |
| profile > window | one:many |
| window > bundle | one:one |
| window > receipt | one:one |
| receipt > candidate | one:many |
| receipt > notice | one:many |

@callout id=receipt-rule level=note title="发布点只有一个"
状态文件替换 `publishedReceiptId` 才算对外发布。孤立 receipt 不展示；已发布结果优先保留，投影失败只修投影。第一版模型仍把可变投影状态写在 receipt 描述中，实施前要拆成不可变 receipt 与可变 sidecar。[](source:sdd-model)

## 出错、重启和提醒怎样恢复？ {#recovery-and-notify}

恢复逻辑先读持久状态，再决定是否重试。它不能用“没有结果”覆盖损坏结果，也不能因为后台积压而暂停已授权录制。通知成功和结果发布是两个状态，`accepted` 也不等于用户已经看到。[](source:sdd-contract)

@diagram workflow id=recovery-flow source=recovery-flow.workflow.json

@steps id=recovery-steps
| recover-inspect | 启动时检查状态 | 先读 state、receipt 和 attempt；不能把读失败当成空状态。 | recovery-flow | inspect |
| recover-process | 终止残余进程 | 当前设计只有 attempt 标识和租约，尚未明确 Pipe execution ID、PID 或等价凭据。 | recovery-flow | terminate |
| recover-budget | 在预算内补跑 | 最新结束窗口优先；滚动小时最多 4 次尝试，每窗最多 2 次；只有产生实质新增才进入提醒。 | recovery-flow | retry |
| recover-notify | 检查提醒预算 | 每本地小时最多一条，默认 22:00–08:00 静默；补旧窗、空窗和失败不提醒。 | recovery-flow | claim |

## 调研后哪些能力进入哪一轮？ {#selection}

筛选标准只有三条：能否减少回看成本，能否回到原始证据，能否复用现有 Pipe、Live View 和通知。没有把模型准确率、功耗或通知送达写成已验证收益。[](source:screenpipe-research)

| 能力 | 价值 | 集成判断 |
| --- | --- | --- |
| 15 分钟工作回顾 | 用户无需提问即可看到近期工作 | {good:第一轮：固定窗口、来源可查、无数据零调用} |
| 同窗待办候选 | 留住明确行动，同时允许用户纠正 | {good:第一轮：候选不等于承诺，不自动执行} |
| 低频桌面提醒 | 用户不必持续打开应用 | {good:第一轮：独立开关，每小时最多一条} |
| 每日回顾与次日接续 | 汇总全天并恢复上下文 | {caution:下一轮：先解决自然日、覆盖和重复概括} |
| 已确认事项到期提醒 | 追踪真实承诺 | {caution:下一轮：只提醒用户确认过的时间} |
| 会议结束行动回顾 | 触发明确、证据较集中 | {caution:优先连接现有会议能力，不建第二套} |
| 通用 Tips 与效率评价 | 可能提供长期建议 | {caution:暂缓：空泛、重复和打扰风险高} |
| 周报与长期趋势 | 看跨天变化 | {caution:暂缓：MineContext 固定提交未证实生产链} |
| 写作补全与自动外发 | 减少手工操作 | {bad:排除：超出当前回看与 Ask 范围，且外发不可逆} |
| 上下文自动合并 | 改善索引维护 | {bad:独立基础设施议题，不等于主动推送} |

@facts id=planning-snapshot
| SDD 功能需求 | 16 项 |
| SDD 成功标准 | 6 项 |
| 后续实施任务 | 37 项，全部未执行 |
| 合成验证场景 | 36 项，全部 not-run |
| MineContext 主动能力类别 | 12 类 |
| MineContext 固定源码来源 | 25 条 URL |

## Analyze 已经暴露哪些实施前问题？ {#analyze-gaps}

Analyze 是只读检查，不会自动修改 SDD。下面五项应在实施前写入明确的合同或任务；当前图解把它们标为未收敛问题。[](source:sdd-review)

| 优先级 | 问题 | 必须补清的内容 |
| --- | --- | --- |
| 高 {#gap-history} | 历史候选如何继续操作 | 7 天历史 receipt 如何定位 artifact，并让旧候选继续通过 action 读取。 |
| 高 {#gap-attempt} | attempt 与真实进程身份 | 记录 Pipe execution ID、PID、启动身份或等价凭据，才能安全终止残余进程。 |
| 高 {#gap-token} | 未知 Pipe token 是否拒绝 | `/search` 取证路径必须覆盖未知 `sp_pipe_*`，不能回退成普通用户权限。 |
| 中 {#gap-profile} | Profile 与 Pipe 的权威关系 | 明确启动对账和启停顺序，避免界面显示开启但 Pipe 未唤醒。 |
| 中 {#gap-receipt} | receipt 与可变状态混在一起 | 把生成内容、投影状态和失效状态拆成不可变 receipt 与可变 sidecar。 |

@callout id=implementation-boundary level=warning title="这张图不能当成功能验收"
本轮只完成调研、规格、Plan、Tasks 和 Analyze。真实模型、原生通知、持续录制、功耗、跨平台行为和用户收益都没有运行验证。实施必须重新核对基线，并在 acceptance.md 中记录实际证据。[](source:sdd-review)

@list id=implementation-checklist ordered=false
| [ ] 先解决五项 Analyze 缺口，再决定是否扩大实现范围。 |
| [ ] 保持 15 分钟窗口与 30 分钟旧 Commitments 配置互不覆盖。 |
| [ ] 先证明录制和单 writer 持续工作，再评估后台整理成本。 |
| [ ] 将真实模型质量、通知投递和原生行为单独验收。 |
| [ ] 只有用户再次授权后，才执行 37 项后续任务。 |
