# Implementation Plan: 数据库搜索投影分发职责归位

**Branch**: `feature/refactor-099-db-search-projection` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/099-db-search-projection/spec.md`
**代码基线**: `90d68d93ce9d8e49ce93cb8083e310cd6f2be582`

## Summary

050/096/097/098 已分别交付帧媒体定位、音频搜索、OCR 搜索与计数；本片把 `db/search.rs` 的核心投影分发方法 `search_with_tags_ordered_projection`（376 行，含其 `#[allow]` 属性）迁入新建私有 `db/search/projection.rs`。父文件保留 `use super::*`、四个既有 `mod` 与其余方法，新增 `mod projection;`；投影方法改 `pub(super)` 以保持父级两个入口的调用。目标是搜索分发知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-db`；无新增依赖。
- 子模块以 `use super::*;` 取得父文件经 glob 带入的 `DateTime/Utc`、`sqlx`、`ContentType`、`SearchResult`、`Order`、`DatabaseManager` 等名字。
- 投影方法调用 `ocr::search_ocr`（`pub(super)`）、`audio::*` 公开方法与既有 `self.storage`、`consume_*` 等 helper；不改任何被调用方。
- 父级新增 `mod projection;`；不新增 `pub use`，所有公开方法仍在 `DatabaseManager` 上。
- 数据/配置/部署无迁移；测试只用临时 SQLite 与既有集成测试，不读取真实屏幕、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，offline/locked，不下载。
- 内容类型分发、并行子查询、标签过滤、合并、排序与分页原样保留；不新增重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C140 投影分发局部，非整个 `search.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有方法；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时 SQLite；调用方与其余方法字节不变 |
| 窄 eval 与平台 | 5 个集成测试二进制 46 项声明前后同名同结果；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-db/src/db/search.rs` | T002 删除投影方法及其 `#[allow]` 属性，加 `mod projection;`；父 425 行 |
| `crates/screenpipe-db/src/db/search/projection.rs` | 新建私有子模块；投影方法原文（含属性）迁入，新增 `impl DatabaseManager` 包裹；子 383 行 |
| `specs/099-db-search-projection/scripts/checks.py` | 原文/固定文件/46 项集成测试/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C140 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/099-db-search-projection/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件，按连续块生成父子全文，做可逆性断言；解析 5 个测试二进制的 46 项名单。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑同组测试，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、46 项名单不变、`db/mod.rs`/engine caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。迁移后父文件保持 `use super::*;` 与四个既有 `mod`；子文件保留项目 header。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/099-db-search-projection/scripts/checks.py selfcheck
python3 -I specs/099-db-search-projection/scripts/checks.py rehearse
python3 -I specs/099-db-search-projection/scripts/checks.py freeze
python3 -I specs/099-db-search-projection/scripts/checks.py before specs/099-db-search-projection/evidence/preflight-01.log
python3 -I specs/099-db-search-projection/scripts/checks.py before specs/099-db-search-projection/evidence/before.log
python3 -I specs/099-db-search-projection/scripts/checks.py write
python3 -I specs/099-db-search-projection/scripts/checks.py after specs/099-db-search-projection/evidence/after.log
python3 -I specs/099-db-search-projection/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-db --test search_ocr_snapshot_test --test fts_dots_test --test keyword_search_order_test --test keyword_search_accessibility_test --test query_plan_test -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 5 个二进制的声明/常规/ignored 名单与计数（合计 46/46/0）。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 覆盖父路径与未跟踪子文件。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/004/006、SC002/004 | 原文/方法签名/caller、基线和逐 Task 提交 | manifest、verify、acceptance |
| FR003、SC003 | 父级仅加 `mod projection;`、固定/保护文件无漂移 | status/diff、manifest |
| FR005、SC001 | 5 个测试二进制 46 项前后同名同结果 | before/after 独占日志 |

## Review Focus

1. 子模块必须以 `use super::*;` 解析父文件 glob 带入的名字；不得复制或改写 db 层 import。
2. `search_with_tags_ordered_projection` 必须是 `pub(super)`（父级 `search_with_tags_ordered` 与 `search_with_tags_ordered_lightweight` 各一处调用）；其余内容保持私有。
3. 内容类型分发、并行子查询、标签过滤、`ContentType::All` 合并与全局排序分页必须逐字保留。
4. 父级 `impl DatabaseManager` 只删除被迁块，其余方法与闭合括号原样保留；子级新增独立 `impl DatabaseManager` 块。
5. 不修改 `ocr.rs`、`audio.rs`、`count.rs`、`db/mod.rs`、storage 或任何 caller 字节；`ocr::search_ocr` 的 `pub(super)` 保持原样。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。
