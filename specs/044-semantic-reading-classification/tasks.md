---
description: "044 专用阅读分类归属的两个有界Task"
---

# Tasks: 专用阅读面分类职责归属

**Input**: 本目录spec、plan、research、contracts/classification.md、quickstart.md。
**Prerequisites**: 规格质量16/16；实施前完成analyze；无待澄清或扩展钩子。
**代码基线**: `d8ec4486da76568522231104c291e06afc9d12e1`。

## Format & Evidence

两Task串行，无[P]。每项必需检查实际通过后立即单独本地commit，包含该项acceptance状态；未通过只允许如实检查点，不勾完成。合成不是实机，实施不是集成。无新setup工程/数据模型或额外故事。

## Phase 1: User Story 1 — 固定原caller合同 (Priority: P1)

**Goal**: 证明先行测试在原产品上成立（FR002/003/005；SC001/003）。
**Independent Test**: plan中builtin_catalog命令实际通过，产品三文件与基线无diff。
**Dependencies**: 无；分支与模板/基线核对并入该Task证据，不另造空Task。

- [X] T001 [US1] 在`crates/screenpipe-semantic/tests/builtin_catalog.rs`新增一个公开Interface characterization，固定四专用parser在三平台的唯一候选、manifest字段与空树NotHandled；执行plan的builtin_catalog基线检查，记录实际cwd、HEAD/测试diff、命令/退出/fixture到`specs/044-semantic-reading-classification/acceptance.md`及`evidence/t001-baseline.log`，确认产品三文件不变；连同规格材料立即单独commit。（FR002/003/005，SC001/003）

## Phase 2: User Story 1 — 分类归属迁移及验收 (Priority: P1)

**Goal**: 归属单向且所有行为兼容（FR001–005；SC001–003）。
**Independent Test**: 六组窄回归全部实际通过；固定原文assert仅允许常量/三引用移动；范围无旁支产品变化。
**Dependencies**: T001已提交。

- [X] T002 [US1] 将`crates/screenpipe-semantic/src/parsers/web_content.rs`原四ID常量移为`catalog.rs`的`pub(super) READING_SURFACE_IDS`，catalog两处family排除及`mod.rs`注册各改直接引用；值/顺序不变，构造/parse/manifest等其余原文保留。新增本规格`evidence/verify-move.py`固定SHA专项assert并运行；在044实际树跑plan六组合成回归及diff/状态检查，做connected-code review，更新`acceptance.md`、spec/plan/tasks阶段状态并保留raw日志/失败/warning/限制；通过后立即单独commit，不把总控账或其它行为修复混入。（FR001–005，SC001–003）

## Dependencies & Execution Order

T001 → 单独commit → T002 → 单独commit。共享规格、测试和产品接线不并行。最小完整交付为US1两项，不省掉基线或改后验收。完成后总控另提交，按已有授权再no-ff本地集成并核对主分支HEAD/tree；不push/install/delete。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 实际证据 |
|---|---|---|
| FR001 / SC002 | T002 | 原文/依赖方向专项assert |
| FR002 / SC001 | T001,T002 | 四ID顺序、manifest、60目标/27parser、原文比较 |
| FR003 / 场景1–2 | T001,T002 | 唯一候选与web_content/family/editor回归 |
| FR004 / 场景3 | T002 | parser未动assert与完整目标fixture回归 |
| FR005 / SC003 | T001,T002 | acceptance、raw日志、版本/状态及逐Task提交 |

## Blocked & Remaining Work

T001与T002全部必需本地合成门禁通过：基线catalog6项，改后六组69项与固定原文assert通过；T001已单独提交，T002随本记录提交。真实平台/capture/DB/PII链不在本片改动面，不因本片通过宣称它们通过。当前尚无集成回执；043原生blocked与其它候选不受本片影响。
