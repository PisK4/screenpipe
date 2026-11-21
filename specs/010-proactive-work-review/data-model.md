<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 数据模型与恢复规则

这里描述拟新增的数据，不代表当前代码已有这些类型。字段用英文方便与后续实现对应；普通读者可先看每节第一句。所有时间落盘为带 `Z` 的 UTC 时间，界面再转换成本地时间。需求以 [spec.md](spec.md) 为准。

## 共用约束

- **C01**：`schemaVersion = 1`；标识为服务端生成的非空字符串，最多 128 字符；路径不得由模型输出拼接。
- **C02**：时间使用 RFC 3339 UTC；`start < end`；区间为 `[start,end)`；所有计数为非负整数。
- **C03**：原始证据仅在内存；输入最多 40 KiB UTF-8、40 条引用，输出最多 64 KiB UTF-8；截断必须标 `limited`。
- **C04**：标题最多 200 字符、单条说明最多 500 字符；每窗最多 12 条事实、12 个候选；超限整体拒绝，不静默截断模型输出。
- **C05**：来源引用每项至少 1 条、最多 8 条，且只能来自本次冻结证据集；不得接受模型自造 URL、文件路径或来源 ID。
- **C06**：责任人、截止时间、事件时间无法从证据确定时为 `null`；观测时间必填；相对时间不能无条件补成精确截止时间。
- **C07**：每配置同时最多 1 次模型调用；滚动 60 分钟最多 4 次尝试，每窗最多 2 次，120 秒超时；开始前持久扣账，取消与崩溃也不退账。
- **C08**：结果默认保留 7 天；未处理窗口超过 24 小时变为 `skipped`；关闭不清空，清空派生不删除原录制。

字符限制按 Unicode 码点计数；字节限制按 UTF-8 计数。版本不支持、解析失败和非法枚举均显式报错。

## ReviewProfile：用户同意了什么

| 字段 | 含义与规则 |
|---|---|
| `profileId / schemaVersion` | 单机仅一个配置；遵从 C01 |
| `revision` | 从 1 递增；修改启停、Provider、提醒或清空时递增，旧尝试不可提交 |
| `enabled` | 默认 `false`；只有明确启用后才创建窗口 |
| `consentEpoch / enabledAt` | 每次从关闭到开启生成新同意批次；从本次开启时刻开始，不补关闭期间的数据 |
| `providerPresetId / model` | 用户选定的现有 Provider 预设引用及模型；启用时必填且可用，不存密钥；第一轮仅已支持的 Pi Provider 路径，不支持 ACP 或自动选默认云服务 |
| `cadenceSeconds` | 第一轮固定 `900`，不扩展通用调度编辑器 |
| `notificationEnabled` | 默认 `false`，不与整理开关联动开启 |
| `quietHours / timeZone` | 默认本地 22:00–08:00，使用系统时区；更改不清空已消耗通知预算 |
| `retentionDays` | 第一轮固定 `7`；清空另有明确动作 |
| `pipeName / liveViewId` | 服务端创建并绑定本功能对象；不可指向任意旧 Pipe/视图 |

关闭：停未来触发、取消在途调用、递增 revision；已提交结果仍可在通过权限检查后查看。重开：新 consentEpoch，不追溯关闭期间。只有开启后进入保护模式才显示阻塞；不偷偷关闭用户设置，也不自动切换 Provider。

## ReviewWindow：哪段时间处理到哪一步

| 字段 | 含义与规则 |
|---|---|
| `windowId` | `profileId + consentEpoch + start + end` 的确定标识；遵从 C01–C02 |
| `start / end` | 首窗从 enabledAt 到下一个 UTC 15 分钟边界；后续完整 900 秒 |
| `status` | `pending / running / complete / limited / empty / failed / blocked_privacy / skipped / invalidated` |
| `coverage` | 查询数量、选入数量、是否分页未读完、截断原因；不存额外原文；`complete` 只表示本窗查询合同完成，不证明所有现实活动都被采集 |
| `attemptCount / activeAttemptId / attemptRevision` | C07；attemptId 每次不同；提交须匹配当前 attempt 和 profile revision |
| `leaseUntil` | 调用的最长持有期，最长 120 秒；到期后先终止子进程，再清理 running。无法确认终止时保留阻塞，不并发再启动 |
| `attemptStartedAt[]` | 持久化滚动调用账本；包含手动、失败、补跑和取消 |
| `publishedReceiptId` | 未发布为 `null`，发布后只指向一份有效凭据；已成功窗口不因手动触发重新生成 |
| `errorCode` | 固定机器码，无密钥/证据原文；失败和空分开 |

状态转换：`pending → running → complete/limited/empty/failed/blocked_privacy`；`failed` 在预算允许且未满 2 次时可重试；`blocked_privacy` 不调用模型，恢复后仅在 24 小时与预算内重试；未开始或失败的过期窗 → `skipped`。`complete/limited → invalidated` 用于删源、撤销或内容保留淘汰。空窗也保存查询完成凭据，但没有模型尝试。`skipped/invalidated` 不自动重生；用户可看到缺口。

录制暂停不擅自丢掉此前已经授权且仍可读取的数据；暂停/排除后的新内容不得进入证据。窗口失活或未处理不改变原录制状态。

## EvidenceBundle：一次推理看到的固定材料

仅内存，遵从 C02–C03。包含 `windowId / profileRevision / releaseEpoch / sourceGeneration` 和证据条目。每条有服务端 `evidenceKey`、类型 `frame/transcription/event`、真实 ID、设备标识、观测时间、可读文本及精确引用片段。取证通过已有受控查询与身份，不直扫 SQLite，不拿上轮 AI 摘要作独立来源。

取证排序固定为时间、类型、真实 ID；在预算内先去完全重复文本并保留引用，再均衡选入时间段。查询只允许本窗，分页未完成或字节/数量上限触发均标 limited。查询错误不能伪装无数据。模型只回传证据 key 和精确片段；服务端映射真实引用、检查片段存在并在发布前再检查授权与删除代次。引用匹配只能证明材料存在，不能证明归因正确；语义质量仍要人工评估。

## ReviewReceipt：发布后共同读取的一份结果

| 字段 | 含义与规则 |
|---|---|
| `receiptId / schemaVersion / windowId` | C01；每窗至多一个被状态文件引用的有效凭据 |
| `profileRevision / attemptId` | 提交前匹配当前状态；配置变化或取消后旧响应丢弃 |
| `generatedAt / providerPresetId / model / generatorVersion` | 记录实际生成版本，不含密钥；空窗 provider/model 可为 null |
| `coverage / facts[] / candidateIds[] / evidenceRefs[]` | C03–C06；空窗数组为空；candidateIds 指向同一流程的候选及既有 action 状态 |
| `releaseEpoch / sourceGeneration / sourceRanges` | 读前核对失效 journal；与时间删除、文本淘汰关联，只有媒体删除时不删文字 |
| `projectionState` | 每个绑定目标 `pending/applied/failed` 与已应用 receiptId；失败只修投影，不调用模型 |
| `validity` | `valid / invalidated`；失效结果只返回范围与状态，不返回原摘要或候选 |
| `expiresAt` | generatedAt + 7 天；候选原文、artifact、投影与引用随保留一并清理 |

提交过程：持配置锁验证尝试、revision 与隐私/删除代次 → 原子写不可变 receipt → 原子替换 state 内 publishedReceiptId → 投影。**state 指针替换是对外发布点**。两个文件没有共同事务：恢复时，未被 state 引用的 receipt 是孤立文件，不对外展示；只有 activeAttempt 仍匹配且权限未变化才能完成提交，否则隔离后清理。已指向的 receipt 缺失或损坏则报错并封锁内容，不用空状态覆盖。

文件位于已有数据目录下拟新增的 `work-reviews/`，只允许本机用户访问；`state.json` 集中保存配置、窗口、预算、投递状态与发布指针，配置级跨进程锁保证更新顺序。窗口详细状态及缺口与结果同保留7天，调用时间账仅保留最近60分钟和在途记录；不随运行年限无限追加。receipt 在 `receipts/`；不能通过通用 artifact 下载目录暴露。派生文件不是第二个录制数据库，artifact 登记仍使用既有 DB writer。锁不跨模型调用持有，也不进入采集路径。

## TodoCandidate：模型候选与用户决定分开

- C01、C04–C06；`candidateId / title / detail / observedAt / evidenceRefs` 必填。
- `owner / eventAt / dueAt` 可为 null；`sourceBasis = explicit`，不是模型置信分数；不接受只有“看见了一个任务”的候选。
- `matchKey` 由服务端从稳定来源锚点、明确行动和对象规范化后生成。**只有锚点相同且行动、对象相同才沿用**；措辞相似或仅向量接近不自动合并。不同来源能否代表同一承诺须用户确认；因此不保证所有重复提及都自动去重。
- 状态不另建任务库，复用结构化结果的 itemActions：`active / resolved / snoozed / dismissed` 及纠正记录；动作使用既有 `resolve / snooze / correct / dismiss / reopen`，reopen 回到 active。`version / artifactId` 冲突返回 409，不覆盖用户更新。
- 用户纠正、忽略、完成优先于后续生成。窗口结果是生成时快照；当前状态从既有 action 记录叠加读取，不能被投影重放清除。
- 同一 matchKey 的忽略标记只在本功能保留期内有效，随整项/清空一起删除；不得无限保留承诺原文或稳定身份来换取永久去重。

## NotificationReceipt：整理成功与通知成功分别记录

`notificationId` 由 profile、receipt 与本地小时槽确定；`status = pending/claimed/accepted/unknown/suppressed`，包含 `claimedUntil / acceptedAt / receiptId / action=open_review`。只关联已提交且仍有效的新窗。实质新增指新增有证据事实或新候选；重复措辞、只改生成时间、用户自己的状态操作、补旧窗和错误不触发。

预算同时检查本地小时槽与最近 60 分钟已占用claim/已接收/不明的通知，最多 1 条；夏令时重复小时、切时区不重置。22:00–08:00 直接 suppressed，不在早上补弹。桌面适配器只拿通用标题、notificationId、receiptId，通过ServerCore共享服务句柄调用内部claim/ack，不能用普通外部凭据调用；使用应用内部work_review通知身份，服从全局master/snooze/quiet与本功能开关，不继承其他Pipe VIP。调用既有 confirmed client并区分gate suppressed与持久记录accepted；HTTP success本身不能证明接收。丢回执先按 ID 查既有通知记录，再决定是否确认。`unknown` 不生成新 ID 重试；宁可显示投递不明，也不许承诺 OS exactly-once。桌面没运行不启动第二个 daemon，也不补弹旧通知。

## 源删除、隐私变更和清空

源删除/文本淘汰在删除前登记派生失效 journal，读、投影和通知先检查 journal；删除失败也不得重新显示可能已部分删除的内容。后台清理 receipt、candidate、结构化 artifact/Live View 残留后解除 pending；中途崩溃继续清理。失效清理失败只阻塞本功能结果，不能阻塞录制与 writer。

保护模式开启立即阻塞本功能生成、内容读取及投影；停在途尝试并递增代次。旧 Live View、Tauri hydration、CLI 导出、artifact 下载也只能返回状态，不能从本地缓存重放正文。第一轮不提供离线携带正文的 work-review 模板导出。清空本功能时先使 revision/代次失效，再清理派生；关闭不是清空。普通用户已自行复制或导出到外部文件的内容无法追溯撤回，界面需说明该边界。
