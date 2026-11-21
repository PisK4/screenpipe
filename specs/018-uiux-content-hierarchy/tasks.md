---
description: "SDD 008 长内容层级与可读性任务"
---

# Tasks: 长内容层级与可读性

**Input**: `specs/018-uiux-content-hierarchy/` 的 spec、plan。
**代码基线**：`dafcaaed6`

## Phase 1: User Story 1 - 阅读聊天与来源

- [X] T001 [US1] 整理聊天标题、正文、来源和技术数据的层级、换行与完整值提示；保留会话、Provider 错误、来源、草稿和恢复入口，并运行对应聊天测试。

## Phase 2: User Story 2 - 扫描活动与会议

- [X] T002 [US2] 整理活动、回看、会议标题、时间、来源、转录和摘要的长文换行与截断；保留隐私、权限、空、错、暂停和运行状态，并运行对应测试。

## Phase 3: User Story 3 - 理解设置后果

- [X] T003 [US3] 整理 Settings 页面和本轮选定分区的标题、说明和分组文案；保留平台差异、权限、隐私、保存错误和恢复入口，并运行对应测试。

## Phase 4: Cross-page acceptance

- [X] T004 对本轮实际改动运行长中文、长英文、URL、字号、空/错状态回归、typecheck 和 browser mock；记录截图、矩阵、限制和剩余风险。

## Execution Order

```text
T001 → T002 → T003 → T004
```

## Blocked & Remaining Work

- T001–T004 已完成；真实 Tauri/WebKit、VoiceOver、Provider、录制、会议音频和第三方授权仍按 acceptance 标记为 `not-run`。
- 真实 Tauri/WebKit、VoiceOver、Provider、录制、会议音频和第三方授权验收不在本切片范围，完成后标记 `not-run`。
