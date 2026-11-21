<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 桌面验收 findings 修复

- 分支：`fix/sdd-acceptance-findings`；日期：2026-11-21。
- 代码基线：`b9126e439fb1a189e0ec2c297eef4afa602931c8`，从最新 `Master-2` 创建独立 worktree；不继承主 checkout 的 001 文档 WIP。
- 用户要求：评估 `/private/tmp/sdd-acceptance-20261121/findings.md` 并修复 bug，使用 worktree 管理 commit。原始截图含个人内容，不复制入库。
- 前序规格：001 本地 AI Provider、007 遥测门禁退役、008 设计系统、009 中文补全。

## 评估与范围

| Finding | 判断与处理 |
|---|---|
| F-101 | 生产验收数据残留，不是代码缺陷；未经单独删除授权不清理。 |
| F-102 / F-103 | 正面验收证据，无需修改。 |
| F-104 / F-301 | 确认：中文词典缺少隐私说明、外观标题、活动详情读屏标签，摘要状态混用繁体；活动无数据错误还缺少翻译调用。 |
| F-105 | 云共享入口去留是产品决定，007 没有授权退役；本轮保持。 |
| F-302 | 报告本身未判缺陷，没有初始选帧合同，不据此改原生时间线。 |
| F-401 | 部分确认：锁屏暂停原因不透明。健康状态是录制管线存活而非每次新帧入库的证明；不应把锁屏或去重误报成故障。 |
| F-402 | 确认：默认保留搜索时，退出文案没有说明后台进程仍存活。报告中的“驻留托盘”并非可靠合同，采用后台搜索的事实表述。 |
| F-403 / SDK TCC | 环境或工具限制，当前无充分证据认定产品 bug；不绕过 OS 授权。 |

## 用户场景与需求

- **FR-001 / SC-001**：离线中文界面显示本报告列明的固定说明、标题、读屏标签与活动无数据错误；每日摘要状态使用简体“时间”。English 默认和原有隐私/无数据语义保持不变。
- **FR-002 / SC-002**：`/health.vision_reason` 在锁屏且未明确禁用 vision 时返回非故障 `screen_locked`，不论显示器 watcher 是否已收敛；明确禁用仍优先。解锁恢复原有原因。CLI 的 screen 行显示 paused 与 screen locked；没有活动音频时，不因旧 `frame_status=ok` 声称 recording normally，显示器 watcher 收敛为 disabled 后沿用 serving normally。桌面告警把它识别为有意暂停。
- **FR-003 / SC-003**：退出提示仅在 `keepSearchAvailableAfterQuit=true` 时补充后台搜索与重新打开恢复录制的说明；false 保持原提示。原有屏幕/音频组合、最小化选项、取消与退出执行路径不变。

## 合同与保护边界

- HTTP：仅扩展已有 `vision_reason` 字符串值，不改变 `status` / `frame_status`、HTTP 状态码及既有时间戳值。
- `last_frame_timestamp` 保持终态进度语义（包括 dedup / corrupt skip），用注释澄清其不证明新帧入库；真实写入证据仍是 `pipeline.frames_db_written` 增量。
- 不改采集循环、writer、权限、用户暂停、PII、磁盘保护、认证、迁移、设置格式及生产数据。
- 不安装替换或重启生产 App，不推送、合并或发布。commit 只在本轮 worktree 分支中创建。
- 验收包含定向 Bun/Vitest、离线提取快照、Rust health/CLI/指标回归与官方原生队列测试；原生不可用记 blocked，不接受裸 Cargo/Tauri 回退。浏览器 mock 只证明界面，不充当原生实机证据。

证据与命令见 `acceptance.md`；实现计划见 `plan.md`。未执行或阻塞项不计为通过。

## 实施前一致性检查

- T002/T003/T004 分别覆盖 FR-001/FR-002/FR-003；T005 对应证据与 worktree 提交要求，没有以“最小改动”缩减需求。
- 待决定的 F-105 与需删除授权的 F-101 不作为 bug 修复任务；既有验收的 SDK TCC、F9 自动化与权限页截图不在本轮修复成功标准中。
- 计划不改变公共字段类型/旧值、采集准入和退出执行；运行证据与本轮 spec 分开记录，不把历史未提交 WIP 当成当前任务完成情况。
