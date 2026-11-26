---
feature: 049-db-keyword-search
---
# 049 数据库关键词搜索职责归位实施计划

**Branch**: `feature/refactor-049-db-keyword-search` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**代码基线**: `8b303bf5f29833ea83ccabded2f23e56f2344635`；spec 建立及迁移前测试时无源码 diff。

## Summary

把 `DatabaseManager` 中帧级关键词搜索 Implementation 和 episode helper/tests 收入私有 `db/keyword_search.rs`；元素表查询留在 `elements.rs`。这是纯职责归位，两个同级私有 Module 分别实现 `impl DatabaseManager`，保持 inherent 方法的外部调用路径不变。收益是 Locality，不宣称缩小公共 Interface 或提升性能。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/db/{elements.rs,keyword_search.rs,mod.rs}`。
- **语言与依赖**：Rust stable 1.98；现有 SQLx/SQLite、futures 与 chrono；不改依赖或锁文件。
- **Interface 与调用方**：两个 `pub async fn` inherent 方法不改；`engine/routes/search.rs`、`keyword_search_order_test.rs`、`keyword_search_accessibility_test.rs` 保持原调用。
- **数据与部署**：无 schema/data migration；三项 episode 单元测试只使用内存中的行数据；十项集成测试使用现有构造器的内存 SQLite 及 crate migrations。`OcrEngine::AppleNative` 仅作为参数值传递，`insert_ocr_text` 的 SQLite 分支会忽略，不触发原生 OCR。
- **验证工具**：Python stdlib 冻结/隔离 runner、Cargo `--offline --locked`、Seatbelt 禁网、`git diff --check`。
- **性能与资源约束**：纯移动，不改变查询、分页、hydration、SQLite/Hybrid 或资源行为；不作性能提升声明。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；建议非授权 | spec 固定完整基线 8b303bf5；仅 C134 帧搜索局部 |
| 复用现有 Module；兼容、迁移和恢复明确 | 复用 DatabaseManager inherent methods；无数据迁移，失败留原日志 |
| 录制持久化、单 writer、隐私与资源 | 不触碰录制写路径、writer 或真实数据；隔离临时 SQLite 测试 |
| 本地 eval 及目标平台 | 普通 DB crate 使用 Cargo；无 App native/platform 变更；禁网隔离测试 |
| 需求、任务、验收对应 | FR/SC 分别映射两个 Task 及 acceptance；候选整体 not-run |

## Project Structure

### Documentation (this feature)

```text
specs/049-db-keyword-search/{spec.md,plan.md,tasks.md,acceptance.md,scripts/checks.py,evidence/}
specs/049-db-keyword-search/checklists/requirements.md
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/src/db/elements.rs` | 修改 | 移除两个帧搜索方法、专用 helper/常量与 3 项 episode 测试；保留元素查询、fixture 及 2 项测试 |
| `crates/screenpipe-db/src/db/keyword_search.rs` | 创建 | 私有帧关键词搜索 Module，容纳上述原文和测试 |
| `crates/screenpipe-db/src/db/mod.rs` | 修改 | 只增加 `mod keyword_search;` |
| `crates/screenpipe-engine/src/routes/search.rs`、两个关键词搜索集成测试文件 | 只冻结 | 固定 SHA，调用方不修改 |

## Implementation & Dependencies

- T001：建立冻结 manifest 和 runner；在基线中以精确测试名运行 3 项 episode unit tests 及两个指定 integration binaries 的全部 10 项测试，共 13 项。每个测试使用 `--exact --test-threads=1`，实际成功名称集合必须完全相等。权威证据为 `evidence/before-authoritative.log`。T001 通过即独立提交。
- T002：从 T001 manifest 的 `expected_parent`、`expected_child`、`expected_modules` 直接写出三个 Rust 文件，不手工重排或格式化。两个搜索方法、专用常量/helper/episode tests 保持原文；子 Module 新建自己的 `impl DatabaseManager`；父 Module 保留其余 Implementation；`mod.rs` 只增加声明。使用冻结 runner 验证父子全文、固定 caller/依赖，并运行同组 13 项精确测试。unit 名仅允许 `db::elements::tests::` 变为 `db::keyword_search::tests::`。实际结果写入 acceptance，通过即独立提交。
- 所有测试在 stable 1.98、`--offline --locked`、现有 `feature+atomic-text-writer/target`、临时 HOME/TMPDIR/数据根及 Seatbelt 禁网下运行；不使用 stub 替代 SQLite。
- 保留的两项元素 unit tests 以及 `bulk_storage`、`on_screen_filter_test`、`storage_snapshots` 不属于冻结的 13 项搜索运行集合，未运行时明确标为 not-run；源码原文保护不等于运行验收。

## Migration & Recovery

无存储格式或数据迁移。若机械片段、caller 或非移动代码断言失败，停止，不做行为性修正；保留失败日志供检查。不得重写冻结文件或让测试 fallback 到非隔离路径。T001 后不再执行 `freeze` 或修改 runner/manifest；证据开发过程的限制见 `evidence/README.md`。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002, SC-001：3 unit + 10 integration before | `python3 -I specs/049-db-keyword-search/scripts/checks.py before specs/049-db-keyword-search/evidence/before-authoritative.log` | stable 1.98、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、offline/locked、禁网；纯 episode 行数据及真实内存 SQLite | 精确 13 项运行且通过 | `evidence/before-authoritative.log` |
| FR-001/002, SC-001：同组 after | `python3 -I specs/049-db-keyword-search/scripts/checks.py after specs/049-db-keyword-search/evidence/after-authoritative.log` | 同上；独占新日志路径 | 精确 13 项运行且通过，名称差异仅为 unit Module 路径 | `evidence/after-authoritative.log` |
| FR-003/004, SC-002：机械迁移 | `python3 -I specs/049-db-keyword-search/scripts/checks.py verify-before`（迁移前）；`python3 -I specs/049-db-keyword-search/scripts/checks.py verify`（迁移后） | 固定源码基线、runner、caller 及依赖 SHA | 父子全文等于冻结期望，元素查询原文不变；mod.rs 仅加声明；caller/依赖无差异 | `evidence/manifest.json`、`scripts/checks.py` |
| FR-005, SC-003：隔离执行 | 两个权威日志中的完整命令及环境；`git diff --check` | Seatbelt 禁网、临时目录、既有 Cargo target | 退出 0；精确通过集合匹配；未运行范围如实保留 | `acceptance.md` 和独占日志 |

## Complexity Tracking

无新增抽象、依赖或公共 Interface；这是私有 Module 的职责归位。
