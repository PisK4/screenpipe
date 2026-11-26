# 049 验收记录

状态：T001 迁移前基线局部通过；before-after runner已冻结，after尚未实施。

| 需求/场景 | 命令 | 基线、环境与 diff | 结果 | 证据/限制 |
|---|---|---|---|---|
| FR-001/002，搜索回归before | `python3 -I specs/049-db-keyword-search/scripts/checks.py before specs/049-db-keyword-search/evidence/before-authoritative.log` | `8b303bf5f29833ea83ccabded2f23e56f2344635`；`elements.rs` blob `d4cd411b0760c0c5a044a5b1958ce922d155b679`；临时HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有target、禁网、offline/locked | passed，exit 0；3 unit + 10 integration共13项精确测试通过 | 权威日志 `evidence/before-authoritative.log`；合成内存SQLite，不代表真实数据或Hybrid存储 |
| FR-004/005，冻结合同 | `python3 -I specs/049-db-keyword-search/scripts/checks.py verify-before` | runner SHA256 `93bf0fc0d5ca9f794c44869fe381a2946238d53b1a080e51d062c455aa802813`，manifest SHA256 `c7a8f97fd0d4f3875b0e3e5db9708b4dfef7e50d4a9cef6bee69e101b781191b`；仍在代码基线 `8b303bf5f29833ea83ccabded2f23e56f2344635` | passed；输出 `VERIFIED: before` | verify只证明冻结文本/固定文件一致，不替代运行测试 |
| SC-001/002，迁移后验收 | 尚未实施 | after尚未建立 | not-run | T002完成后记录 |

T001期间 `scripts/checks.py` 与 `evidence/manifest.json` 曾多次修订以修复日志独占写入及父/子生成器的括号格式；早期失败和重复日志均保留于各自独立文件，冻结摘要以最终runner/manifest为准。当前权威before日志恰有13项 `... ok`、一次 `VERIFIED: before` 和一次结果汇总，13项均通过。`OcrEngine::AppleNative` 仅作为 `insert_ocr_text` 参数值传入，该函数在 SQLite storage 分支立即忽略该值，未调用原生 OCR。

验收前目录仅 `specs/049-db-keyword-search/` 未跟踪；T001已于 `8b303bf5f29833ea83ccabded2f23e56f2344635` 基线上完成并逐Task提交；before测试期间源码diff为零。权威日志与早期尝试的区别见 `evidence/README.md`。所有日志均以独占方式创建；失败尝试保留且未覆盖有效证据。

未运行项：三个元素/存储相关集成测试不属于本slice搜索职责测试范围；完整C134与039验收均未运行。