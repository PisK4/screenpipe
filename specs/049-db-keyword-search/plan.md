---
feature: 049-db-keyword-search
---
# 049 数据库关键词搜索职责归位实施计划

**Branch**: `feature/refactor-049-db-keyword-search` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**代码基线**: `8b303bf5f29833ea83ccabded2f23e56f2344635`；spec建立及迁移前测试时无源码diff。

## Summary

把 `DatabaseManager` 中帧级关键词搜索实现和 episode helper/tests 收入私有 `db/keyword_search.rs`；元素表查询留在 `elements.rs`。这是纯职责归位，以两个父子 `impl DatabaseManager` 保持 inherent 方法公开路径不变。测试用冻结 runner 明确区分移动片段、重组后的父实现与必须原样保留的元素查询代码。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/db/{elements.rs,keyword_search.rs,mod.rs}`。
- **语言与依赖**：Rust stable 1.98；现有 SQLx/SQLite、futures 与 chrono；不改依赖或锁文件。
- **接口与调用方**：两个 `pub async fn` inherent 方法不改；`engine/routes/search.rs`、`keyword_search_order_test.rs`、`keyword_search_accessibility_test.rs` 保持原调用。
- **数据与部署**：无 schema/data migration；单元测试内存 SQLite，集成测试使用现有测试构造器的内存数据库及 crate migrations。`OcrEngine::AppleNative` 仅作为参数值传递，`insert_ocr_text` 的 SQLite 分支会忽略，不触发原生 OCR。
- **验证工具**：Python stdlib冻结/隔离 runner、Cargo `--offline --locked`、Seatbelt禁网、`git diff --check`。
- **性能与资源约束**：纯移动，不改变查询、分页、hydration、SQLite/Hybrid或资源行为；不作性能提升声明。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；建议非授权 | spec固定完整基线8b303bf5；仅C134帧搜索局部 |
| 复用现有模块；兼容、迁移和恢复明确 | 复用DatabaseManager inherent methods；无数据迁移，失败留原日志 |
| 录制持久化、单writer、隐私与资源 | 不触碰录制写路径、writer或真实数据；隔离临时SQLite测试 |
| 本地eval及目标平台 | Rust使用Cargo；无App native/platform变更；禁网隔离测试 |
| 需求、任务、验收对应 | FR/SC分别映射两个task及acceptance；候选整体not-run |

## Project Structure

### Documentation (this feature)

```text
specs/049-db-keyword-search/{spec.md,plan.md,tasks.md,acceptance.md,scripts/checks.py,evidence/}
specs/049-db-keyword-search/checklists/requirements.md
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/src/db/elements.rs` | 修改 | 移除两帧搜索方法、相关helper/常量与3项episode测试；保留元素查询、fixture及2项测试 |
| `crates/screenpipe-db/src/db/keyword_search.rs` | 创建 | 私有帧关键词搜索module，容纳上述原文和测试 |
| `crates/screenpipe-db/src/db/mod.rs` | 修改 | 只增加 `mod keyword_search;` |
| `crates/screenpipe-engine/src/routes/search.rs`、两个keyword search integration tests | 只冻结 | 固定SHA，调用方不修改 |

## Implementation & Dependencies

- T001：建立冻结 manifest 和 runner；在基线中以精确测试名运行3项episode unit tests及两个指定 integration binaries 的全部10项测试。每个测试 binary通过 `--exact --test-threads=1`，成功名称集合必须完全相等。权威证据为 `evidence/before-authoritative.log`。T001通过即独立提交。
- T002：以T001冻结原文为源，机械拆出两个搜索方法与专用常量/helper/episode tests；子模块新建自己的 `impl DatabaseManager`。父模块重组保留其余实现；只增加 `mod keyword_search;`。运行同一精确五项 before/after测试，验证片段原文、父模块非移动片段、调用方/锁文件哈希和新增模块声明，然后将实际结果写入 acceptance.md。T002通过即独立提交。
- 所有测试在stable1.98、`--offline --locked`、现有 `feature+atomic-text-writer/target`、临时 HOME/TMPDIR/数据根及 Seatbelt 禁网下运行；不使用 stub 替代 SQLite。
- `bulk_storage`、`on_screen_filter_test`、`storage_snapshots` 不直接覆盖本次移动的搜索行为，不作为本片运行验收；如可用仅需编译探测，未运行明确not-run。

## Migration & Recovery

无存储格式或数据迁移。若机械片段、caller或非移动代码断言失败，停止，不做行为性修正；保留失败日志供检查。不得重写冻结文件或让测试fallback到非隔离路径。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002, SC-001：3项episode unit + 2项搜索integration before/after | `python3 -I specs/049-db-keyword-search/scripts/checks.py before|after <独占日志路径>` | stable1.98、临时HOME/TMPDIR/SCREENPIPE_DATA_DIR、offline/locked、禁网；unit为内存数据，integration使用真实SQLite内存schema+migrations | 精确5项均运行且通过，before/after名称差异仅为unit module路径 | `evidence/before.log`、`evidence/after.log` |
| FR-003/004, SC-002：机械迁移 | runner `verify` | 固定source baseline、caller及依赖SHA | 搜索片段原文一致；元素查询非移动文本逐字节不变；mod.rs仅增加声明；caller/依赖无差异 | `evidence/manifest.json`、`checks.py` |
| FR-005, SC-003：隔离执行 | 每次runner日志 | Seatbelt禁网、临时目录、既有Cargo target | 退出0；精确通过集合匹配；限制与未运行范围入acceptance | acceptance和独占日志 |

## Complexity Tracking

无新增抽象、依赖或公共接口；这是私有Module的职责归位。