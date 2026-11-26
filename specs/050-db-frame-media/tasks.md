# Tasks: 050 帧媒体定位查询职责归位

**Input**: `specs/050-db-frame-media/` 的 spec 与 plan。
**Prerequisites**: `spec.md`、`plan.md`。
**代码基线**: `0102e810a0af94e50a9d0f073d3f827ab49c1849`

## Format & Evidence

- 每 Task 是可独立评审的交付，完成立即本地提交，不攒批。
- 勾选不替代 acceptance 中的实际命令、退出状态、版本、diff、fixture 和证据。
- frozen runner/manifest/旧日志不改写；失败与 not-run 保留，不放宽隔离。

## Phase 1: User Story 1 - 帧导航、预览和导出保持兼容 (Priority: P1)

**Goal**: 8 个媒体定位/时间方法职责归位，保留原有调用合同。
**Independent Test**: 8 项新增合同 + 1 项既有 preview unit + 3 项 export integration = 12 项，迁移前后逐项 exact 实跑通过；父子全文、caller 和依赖哈希匹配。
**Dependencies**: T002 依赖 T001 的冻结材料、12 项 before 和独立提交。

- [X] T001 [US1] 在 `crates/screenpipe-db/tests/frame_media_contract_test.rs` 新增 plan 中列明的 8 项真实内存 SQLite 合同测试；在 `specs/050-db-frame-media/scripts/checks.py` 建立独占日志、单次独占 freeze、显式隔离环境和 exact 成功集合核验；冻结 `search.rs`/`db/mod.rs` 的源及期望父子文本、直接 caller、lib、所有测试和依赖至 `evidence/manifest.json`；旧实现保持基线，在同 runner 中运行全部 12 项 before 并写入独占 `evidence/before.log` 和 `acceptance.md`，通过后显式检查 runner/manifest/log 全部入 Git 并立即独立提交（FR-001/003/004/005，SC-001/002/003）。
- [X] T002 [US1] 严格从冻结 manifest 写出 `crates/screenpipe-db/src/db/search.rs`、新私有 `crates/screenpipe-db/src/db/frame_media.rs` 和 `crates/screenpipe-db/src/db/mod.rs`；只迁 8 方法及新增声明，保留全部其他字节，不放宽可见性、不手工格式化；使用未改写的冻结 runner 验证父子全文和固定文件，再同 12 项 after 实跑至独占 `evidence/after.log`，更新 `acceptance.md` 与 task 状态，`git diff --check` 通过即立即独立提交（FR-001–005，SC-001–003）。

## Dependencies & Execution Order

`T001 → T002`；仅一个 US1，两个 Task，不存在可并行部分。最小完整交付就是该调用兼容职责迁移；总账和实际本地集成另以文档提交记录，不伪填未来 SHA。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001/003，SC-001 | T001/T002 | 12 项 exact before/after；相同测试断言 |
| FR-002/004，SC-002 | T001/T002 | 冻结文本、caller/依赖/tests SHA、verify |
| FR-005，SC-003 | T001/T002 | 禁网/temp/offline/locked 日志及 acceptance |

## Blocked & Remaining Work

T001/T002 已逐Task独立提交，机械迁移、同组12项exact before/after与冻结核验通过；050以 `fa5799a3a6fe8bc90fcc9db076f6645ccbc7eb18` no-ff合入Master-2，局部implemented/passed/integrated。完整C140搜索/计数与其他职责调查、Hybrid/真实数据库、真实媒体、App/native、多平台、故障/负载和039整轮验收均未覆盖。本slice不提升候选整体状态；043 native blocked不由本片处理。
