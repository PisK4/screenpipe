# Quickstart: 通用连接管理职责归位

仅在 `.claude/worktrees/feature+connections-management`、分支 `feature/refactor-127-connections-management` 执行；基线 `f1e5b81c052977d53b0252209e8bb44f26bb3eb7`。产品不得手写，日志不得覆盖，freeze 只能一次。

## T001

串行执行，不并发演练与基线检查：

```bash
set -e
python3 -I specs/127-connections-management/scripts/checks.py selfcheck
python3 -I specs/127-connections-management/scripts/checks.py rehearse
python3 -I specs/127-connections-management/scripts/checks.py selfcheck
python3 -I specs/127-connections-management/scripts/checks.py freeze
python3 -I specs/127-connections-management/scripts/checks.py before specs/127-connections-management/evidence/preflight-01.log
python3 -I specs/127-connections-management/scripts/checks.py before specs/127-connections-management/evidence/before.log
```

预期每轮 99 passed / 0 failed / 0 ignored、全名相同；产品恢复基线、子文件不存在。写 acceptance/勾选 T001，精确暂存本片文件（忽略 runner 只对其精确路径 add -f），检查空白后立即独立 commit。

## T002

```bash
set -e
python3 -I specs/127-connections-management/scripts/checks.py write
python3 -I specs/127-connections-management/scripts/checks.py after specs/127-connections-management/evidence/after.log
python3 -I specs/127-connections-management/scripts/checks.py verify
git diff --check
```

父 2640/子 324 行、6 处可见性、7 行接线，全文可逆/固定保护/router/tests 后缀不变；after 同 99 项。更新 acceptance/勾选，精确暂存父/子和本片材料，检查后立即 T002 commit；不改冻结 runner/manifest。

## 前置与停止边界

Rust stable 1.98，offline/locked，既有 target、ORT cache、sccache 4266；临时 HOME/TMPDIR/data、白名单与已核 Seatbelt profile 禁外网，loopback 仅合成 mock/sccache；真实 HOME/Keychains 保护。不可用即停止，不下载、回退或查询真实数据。不触 App/native，不重试 043。

局部通过后按已有授权 no-ff 集成、核对已测 tree/产品路径，移除干净源 worktree 保留分支并独立登记；主 checkout 9 条 WIP 原样保留。不 push/PR/install/publish，不关闭 R10 或 039。
