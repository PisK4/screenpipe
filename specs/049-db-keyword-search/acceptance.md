# 049 验收记录

状态：T001、T002 均已逐 Task 提交；本切片局部 implemented/passed。C134 整候选及 039 整轮未关闭。

| 需求/场景 | 命令 | 基线、环境与 diff | 结果 | 证据/限制 |
|---|---|---|---|---|
| FR-001/002，搜索回归 before | `python3 -I specs/049-db-keyword-search/scripts/checks.py before specs/049-db-keyword-search/evidence/before-authoritative.log` | `8b303bf5f29833ea83ccabded2f23e56f2344635`；`elements.rs` blob `d4cd411b0760c0c5a044a5b1958ce922d155b679`；临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有 target、禁网、offline/locked | passed，exit 0；3 unit + 10 integration 共 13 项精确测试通过 | 权威日志 `evidence/before-authoritative.log`；三项纯行数据 unit 与十项真实内存 SQLite integration，不代表真实数据或 Hybrid 存储 |
| FR-004/005，冻结合同 | `python3 -I specs/049-db-keyword-search/scripts/checks.py verify-before` | runner SHA256 `93bf0fc0d5ca9f794c44869fe381a2946238d53b1a080e51d062c455aa802813`；manifest SHA256 `c7a8f97fd0d4f3875b0e3e5db9708b4dfef7e50d4a9cef6bee69e101b781191b`；源码保持基线 | passed；输出 `VERIFIED: before`；T001 提交后使用同一入口再次核验 | verify 只证明冻结文本/固定文件一致，不替代运行测试 |
| SC-001/002，迁移后验收 | `python3 -I specs/049-db-keyword-search/scripts/checks.py after specs/049-db-keyword-search/evidence/after-authoritative.log` | `a11a835828fb4aa62cc2625e4a164dae3f1793bc` 后机械写入三个 Rust 文件；同上隔离环境；`git diff --check` 通过 | passed，exit 0；同组 13 项精确测试全部通过；after 日志 SHA256 `c5c750d3af2ff74221128bf915ea220ae0c139ebf2e5d0160a0e47ebf135b20f`；一次 `VERIFIED: after`、一次 `RESULT`、无 traceback | before/after 测试集合一一对应；仅 3 项 unit 的 Module 路径从 `db::elements::tests::` 变为 `db::keyword_search::tests::`；不代表真实数据、Hybrid、App/native 或性能验收 |

## T001 与证据更正

- T001 初始提交：`8b08edd8289cf75837b04ed3a80859dcfccc5a15`；before 测试期间产品源码 diff 为零。
- 2026-11-27 查明 `.gitignore:57` 的 `*.py` 规则导致该提交未包含 runner。修正提交：`a11a835828fb4aa62cc2625e4a164dae3f1793bc`；仅显式纳入原字节的 `scripts/checks.py`，不修改忽略规则、不 amend 旧提交、不重新冻结。
- 权威 before 日志 SHA256：`917ab3c79539e4897458a12e4e5e9013e4bd6f003ef16592aa1f737c03032ccd`。恰有 13 项 `... ok`、一次 `VERIFIED: before`、一次 `RESULT`，无 traceback。
- T001 开发期间 runner/manifest 曾多次调整，manifest 曾覆盖重建，旧版本未全部独立留存。早期日志有失败、追加成功输出和重复汇总，不能声称全部独占或全部属于最终 runner；分类见 `evidence/README.md`。既有日志字节不再修改。
- `OcrEngine::AppleNative` 仅作为 `insert_ocr_text` 参数值传入；该函数在 SQLite storage 分支忽略该值，未调用原生 OCR。

## 未运行范围

保留的两项元素 unit tests，以及 `bulk_storage`、`on_screen_filter_test`、`storage_snapshots` 的编译/运行均未做；真实数据库、Hybrid、App/native、性能/负载及完整 C134/039 验收均为 not-run。原文不变不等于这些行为已经运行验收。
