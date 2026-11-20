<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 简体中文界面补全任务

基线 `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13` · [需求](spec.md) · [实施计划](plan.md)

## 基线

- [x] T001 从 `Master-2` 开独立工作树，运行 `apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs`，核对摘取范围、调用方和基线（FR-001、FR-003）。

## US1：使用简体中文完成日常操作

- [x] T002 [US1] 用隔离浏览器 mock 记录主界面翻译前的画面（SC-003）。
- [x] T003 [US1] 在 `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json` 补简体中文译文；检查看得见的常用路径中未提取的固定文案（FR-001、FR-002）。
- [x] T004 [US1] 核对新旧离线生成结果、国际化回归、前端构建和主要界面中英切换（SC-001、SC-002、SC-003）。

## 交付

- [x] T005 完成 `specs/009-zh-i18n-completion/acceptance.md`，保留命令、证据及边界，核对规格与实际变更。

T002 提供界面对照基线；T003 按 T001 清单实施；T004 验证 T003 的最终结果；T005 记录实际检查，不以勾选代替验收。
