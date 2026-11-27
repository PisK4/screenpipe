# Implementation Plan: 元素查询端点职责归位

**Branch**: `feature/refactor-095-elements-query` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/095-elements-query/spec.md`
**代码基线**: `b928b80432ec2b838dcb92aeffdb9befc8c14e44`

## Summary

077 已把元素响应/文本视图拆入私有 `element_views`；本片把 `elements.rs` 剩余的两个 handler、两个查询类型与 `default_limit`（36 行至 EOF，220 行）迁入私有 `routes/elements/query.rs`。父级保留 `mod element_views;` 与两组 `use`，新增 `mod query;` 与 `pub(crate) use query::{get_frame_elements, search_elements};`，整块删除原 import（父 16 行，EOF 单换行）。目标是元素查询知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-engine`；既有 axum/oasgen/chrono/screenpipe-db/serde/serde_json/tracing，无新增依赖。
- 父级保留 `mod element_views;`、私有 `use element_views::{automation_context_response, elements_outline_response, prefers_automation, wants_preferred};` 与 `pub(crate) use element_views::{...};`。
- 子模块 imports：axum（Body/Path/Query/State/StatusCode/IntoResponse/JsonResponse/Response）、oasgen、chrono、`ElementSource`、serde、serde_json、`Arc`、tracing、`super::super::response_format::{...}`、`super::{automation_context_response, elements_outline_response, prefers_automation, wants_preferred, wants_automation, wants_outline, ElementResponse, ElementsListResponse, PaginationResponse}`、`crate::server::AppState`。
- 父级 import 收缩：整块删除原 5–25 行；父级只剩 `use element_views::{...}`。
- 数据/配置/部署无迁移；测试只用临时 HOME/data 与既有合成测试，不读取真实元素、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- 默认 limit 50、格式协商顺序、历史窗口裁剪、数据库调用与渲染分支原样保留；不新增重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C173 查询局部，非整个 `elements.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有 handler/类型/辅助；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方与视图层保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-engine` 26 项声明前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-engine/src/routes/elements.rs` | T002 移除 36 行至 EOF 块（220 行）与整块 import，在 `pub(crate) use element_views::{...};` 后插入 `mod query;` 与两个 handler 的 `pub(crate) use`；父 16 行（去掉原块前分隔空行形成的 EOF 尾随空行） |
| `crates/screenpipe-engine/src/routes/elements/query.rs` | 新建私有子模块；两 handler、两查询类型与 `default_limit` 整段迁入，补文件头/import |
| `specs/095-elements-query/scripts/checks.py` | 原文/固定 caller/26 项名单/隔离执行，独占日志，失败不覆盖；after 额外用 `git diff --no-index --check` 覆盖未跟踪子文件 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C173 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/095-elements-query/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件与 `element_views.rs`，解析 26 项全名；`expected()` 以原文切分、整块 import 收缩与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 26 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、26 项同组名单不变、`element_views.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/095-elements-query/scripts/checks.py selfcheck
python3 -I specs/095-elements-query/scripts/checks.py rehearse
python3 -I specs/095-elements-query/scripts/checks.py freeze
python3 -I specs/095-elements-query/scripts/checks.py before specs/095-elements-query/evidence/preflight-01.log
python3 -I specs/095-elements-query/scripts/checks.py before specs/095-elements-query/evidence/before.log
python3 -I specs/095-elements-query/scripts/checks.py write
python3 -I specs/095-elements-query/scripts/checks.py after specs/095-elements-query/evidence/after.log
python3 -I specs/095-elements-query/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-engine --lib routes::elements:: -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 26 项声明、25 passed、0 failed、1 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 覆盖父路径与未跟踪子文件。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/数据入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组26项前后（25 passed / 1 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. `ElementsQuery` 的 serde 默认值（`default_limit` 50）与 `on_screen`/`format`/`fields` 语义必须原文保留。
2. 格式协商顺序：`preferred` → automation/outline、`parse_format`、`parse_fields`、`is_passthrough` 分支必须逐字保留。
3. `search_elements` 的 `history_access.clamp_start` 与 `get_frame_elements` 的历史窗口守卫必须原文保留。
4. 父级 `pub(crate) use query::{get_frame_elements, search_elements};` 必须让 `server.rs` 导入继续解析；子模块经 `super::` 使用视图层名字。
5. 子模块的 `response_format` 路径必须是 `super::super::response_format`；`ElementsQuery` 两处 serde 路径必须是 `super::super::time::deserialize_flexible_datetime_option`（`routes::time` 为祖父模块）；父级不得残留 handler 专用 import。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。