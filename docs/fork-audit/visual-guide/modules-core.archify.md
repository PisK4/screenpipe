# 采集与存储 {#core-guide}

长期保留采集、持久存储、查询和内置 AI。可选处理一个个决定，已有数据要继续可读。

- 画面、文字、音频分别采集，用户可以单独关闭。
- 转录、规则整理和隐私处理各有职责。
- 精简功能时，先保住原始记录与恢复能力。

@answer scope="现状 c16ac155a · 去留为后续建议 · 静态核对"
@meta locale=zh-CN style=clean quality_profile=showcase
@source capture title="采集库及触发器边界" path=crates/screenpipe-capture/src/lib.rs lines=5:16
@source screen title="屏幕、OCR 与隐私合成器" path=crates/screenpipe-screen/src/lib.rs lines=5:27
@source audio title="音频、会议与转录职责" path=crates/screenpipe-audio/src/lib.rs lines=5:26
@source speaker-gate title="声纹匹配按真实语音时长门控" path=crates/screenpipe-audio/src/speaker/identify_gate.rs lines=14:33
@source speaker-naming title="日历辅助命名另有条件" path=crates/screenpipe-engine/src/calendar_speaker_id.rs lines=5:28
@source activity-history title="Activity History 的叙述生成调用内部 Agent" path=apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs lines=1119:1151
@source sdk title="SDK 音频选项仍为预留" path=packages/sdk/recorder-core/src/lib.rs lines=43:84
@source db title="数据库单写者与恢复约束" path=crates/screenpipe-db/src/lib.rs lines=5:26
@source storage title="SQLite 与 Hybrid 描述符" path=crates/screenpipe-db/src/storage/mod.rs lines=51:92
@source semantic title="语义处理不阻塞采集" path=crates/screenpipe-engine/src/semantic_worker.rs lines=5:20
@source ledger title="规则生成活动台账" path=crates/screenpipe-engine/src/activity_ledger.rs lines=5:48
@source privacy title="查询时的隐私释放边界" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source budget title="后台资源控制不延迟采集" path=crates/screenpipe-resource/src/lib.rs lines=5:11
@source sync title="同步原语不是完整同步服务" path=crates/screenpipe-sync/src/lib.rs lines=5:38
@source secrets title="凭据保存在独立加密库" path=crates/screenpipe-secrets/src/lib.rs lines=5:10
@source vault title="Vault 的锁定与解锁职责" path=crates/screenpipe-vault/src/lib.rs lines=5:8

## 采集哪些内容？ {#capture-map}

@tree id=capture-tree title="采集来源"
| sources | 本机上下文 | - | source:capture |
| visual | 屏幕与文字 | sources | source:screen |
| pixels | 截图与回放素材 | visual | source:screen |
| a11y | 窗口里的结构文字 | visual | source:capture |
| ocr | OCR 补读画面文字 | visual | source:screen |
| sounds | 声音与会议 | sources | source:audio |
| recordings | 麦克风与系统声音 | sounds | source:audio |
| transcripts | 语音转文字 | sounds | source:audio |
| meetings | 会议时段与说话人 | sounds | source:audio |

| 采集模块 | 后续处理 | 动手前检查 |
| --- | --- | --- |
| 屏幕捕获 | 保留 | 切窗口、切显示器后仍有新画面 |
| 无障碍树 | 保留 | 没权限时能显示原因 |
| OCR | 保留兜底 | 文字来源可区分 |
| 输入事件 | 用户可选 | 键盘与剪贴板分别受控 |
| 音频与转录 | 保留 | 转录失败仍保留音频 |
| 说话人处理 | Infra 阶段可单独裁剪 | 分开核对分段、声纹与日历命名 |
| 会议检测与转录 | 保留数据 | 与会议摘要分开 |
| HD 录制 | 可选 | 用户触发、空间与导出可用 |

@callout level=note title="可选是后续去留建议"
| 说话人处理按条件自动触发。声纹匹配看真实语音时长，日历命名还看会议和姓名条件。[](source:speaker-gate) [](source:speaker-naming) |
| 本表不表示当前已有统一开关。精简时先分清各条处理链，保留历史音频与转录引用。 |

@callout level=note title="SDK 能复用采集"
| SDK 适合集成采集库。音频选项部分仍为预留，不能直接代替完整录制引擎。[](source:sdk) |

## 落盘后还做什么？ {#processing-map}

@tree id=processing-tree title="处理职责分开取舍"
| processing | 处理与整理 | - |
| deterministic | 规则整理 | processing | source:semantic |
| semantic-records | 提取对话或文档结构 | deterministic | source:semantic |
| activity-ledger | 活动时段与证据台账 | deterministic | source:ledger |
| privacy-work | 隐私处理 | processing | source:privacy |
| released | 确认内容能否返回 | privacy-work | source:privacy |
| scheduling | 后台资源安排 | processing | source:budget |
| defer | 忙时延期后台工作 | scheduling | source:budget |

| 模块 | 不做登录的版本 | Infra 阶段 |
| --- | --- | --- |
| semantic | 保留现有能力 | 作为可选规则索引 |
| Activity Ledger | 保留现有能力 | 保留确定性台账候选 |
| PII 脱敏 | 保留用户配置 | 继续守住数据释放边界 |
| 资源与磁盘治理 | 保留 | 后台工作不能挤掉录制 |
| 模型生成的日报、会议摘要 | 保留 | 使用用户自选 Provider |

@callout level=warning title="调整内部 Agent 前先区分"
| 语音转文字、PII、semantic 和 Activity Ledger 都有独立实现。调整 Pi 边界时，不能把它们一起删掉。[](source:audio) [](source:semantic) [](source:ledger) |
| Activity History 的叙述生成调用内部 Agent，需另行处理。调整 Pi 边界后仍要清理接线并验收保留能力。[](source:activity-history) |

## 存储里哪些必须守住？ {#storage-map}

@tree id=storage-tree title="数据底座"
| data | 本地数据 | - | source:db |
| invariants | 完整性底线 | data | source:db |
| writer | 一个协调写入通道 | invariants | source:db |
| isolation | 损坏文件停止复用 | invariants | source:db |
| recovery | 验证后恢复到新文件 | invariants | source:db |
| implementations | 存储形式 | data | source:storage |
| sqlite | 传统 SQLite | implementations | source:storage |
| hybrid | SQLite 加 Parquet | implementations | source:storage |

@diagram dataflow source=dataflow.json

| 数据模块 | 后续处理 | 动手前检查 |
| --- | --- | --- |
| 单写者与写队列 | 必须保留 | 新后台任务加入原写入通道 |
| 损坏隔离与恢复 | 必须保留 | 故障后不重开坏文件 |
| 全文索引与查询取消 | 随保留实体维护 | 慢查询不拖垮录制 |
| Hybrid 存储 | 逐个决定去留 | 迁移、备份、恢复覆盖该格式 |
| 传统 SQLite | 保持兼容 | 老数据仍能读取或导出 |
| 保留、驱逐、压缩 | 用户可选 | 删除范围清楚，处理可延期 |
| 媒体、备份、导出 | 保留 | 不绑定某个内部磁盘路径 |

## 哪些存储能力可以独立选？ {#optional-data}

| 模块 | 后续形态 | 保留条件 |
| --- | --- | --- |
| 凭据加密库 | 基础保护 | 继续保存凭据时保留保护 |
| Vault | 可选隐私能力 | 锁定、解锁与恢复路径清楚 |
| Sync、Archive | 可选部署插件 | 明确启用后才上传 |
| Gateway、企业数据上传 | 企业专属能力已确认列入移除方向 | 个人同步与连接器另按需保留，并保留其显式授权 |

凭据库、Vault 和同步各自独立。它们不能按同一个“云模块”整体删除。[](source:secrets) [](source:vault) [](source:sync)

## 修改采集或存储前核对 {#core-checks}

- [ ] 用户暂停、过滤和 OS 权限仍然生效。
- [ ] 后台失败或积压时，已授权记录仍落盘。
- [ ] 所有新写入仍通过现有协调通道。
- [ ] 删除某种派生数据后，原始证据仍可读。
- [ ] 老 SQLite 与 Hybrid 历史都能导出和恢复。
- [ ] 先确认真实数据目录，再启动验证版本。
