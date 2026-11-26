# 第三批：整合后文档检查

- 基线：`75133e3e37ff6157fbe3511f182074cbb4b600d3`
- 范围：worktree 中全部 `docs/features/**/*.md`，包含未跟踪的新文档；不运行 App、构建或产品测试。
- 本记录保留实际检查结果，不将既有范围外错误改写成通过。

## 检查内容

用 Python 标准库递归扫描 Markdown：检查三反引号围栏配对、行尾空白、相对链接目标与 Markdown 显式／标题锚点；对 evidence 下的 Markdown，检查仓库相对源码路径存在、引用行号范围不越界。随后运行 `git diff --check`。

执行脚本：[`check_docs.py`](check_docs.py)。从 worktree 根运行 `python3 -I docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py`。扫描范围包括未改动的既有 Feature 文档；不会为使总扫描变绿而跳过它们。

## 修正记录

首次全量扫描发现并修正了四处源码引用行号越界：

- `packages/screenpipe-mcp/src/chat-search.ts`：结束行由 35 收窄至文件实际的 32。
- `crates/screenpipe-db/src/migrations/20240821074222_create_tags.sql`：引用范围收窄至实际 schema 和索引的第 30 行。
- `apps/screenpipe-app-tauri/lib/ai-feedback.ts`：聊天反馈函数引用改为实际函数体第 93–124 行。
- `crates/screenpipe-engine/src/cli/connection.rs`：浏览器查询引用收窄至实际函数第 312–336 行，避免把文件末尾无关代码包含进来。

首次扫描也发现 `docs/features/pipes.md` 中两个相对链接指向 `docs/specs/038-agent-automation-create/`，扫描解析目标均缺失。根目录下的 `specs/038-agent-automation-create/spec.md` 和 `contracts/pipes-create.md` 实际存在；问题是链接相对路径目标错误，不是规格不存在。`pipes.md` 未在本次修改范围内，保留并登记为既有范围外问题，不改该文档。

## 最终复核

执行顺序：

```sh
git diff --check
python3 -I docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py
```

实际结果：

```text
git diff --check
exit=0

python3 -I docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py
files=25 links=545 source_refs=680 fence_pairs=26 trailing_whitespace=0
FAIL: 2 issue(s)
docs/features/pipes.md: missing link target: ../specs/038-agent-automation-create/spec.md
docs/features/pipes.md: missing link target: ../specs/038-agent-automation-create/contracts/pipes-create.md
exit=1
```

两条链接的相对目标 `docs/specs/038-agent-automation-create/...` 不存在；对应规格与合同实际位于仓库根 `specs/038-agent-automation-create/`。全量扫描覆盖的 `docs/features/pipes.md` 未在本次修改范围内，因此保留问题、不改该文档。除这两条范围外既有链接外，最终扫描没有报告缺失链接／锚点、源码路径或行号越界、围栏不配对或行尾空白。文档总体扫描结果为 **FAIL（2 项范围外既有链接）**，不能记为 PASS。
