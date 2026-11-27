# Quickstart: 114 连接命名实例路由

## 前置

- 在 worktree `.claude/worktrees/feature+connections-instances`（分支 `feature/refactor-114-connections-instances`，基线 `08a20825f`）内执行。
- 共享 target `.claude/worktrees/feature+atomic-text-writer/target`、本机 ORT 缓存、sccache 端口 4253 可用；不可用即停，不回退本地编译。

## 合同验证（runner）

```sh
cd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+connections-instances

# 1. 静态自检：父/子期望全文、可逆性、99 项名单
python3 -I specs/114-connections-instances/scripts/checks.py selfcheck

# 2. 冻结 manifest（仅一次；父/子全文、固定/保护哈希、runner SHA）
python3 -I specs/114-connections-instances/scripts/checks.py freeze

# 3. 两次无改动基线（各写独占日志，均 99 passed / 0 ignored）
python3 -I specs/114-connections-instances/scripts/checks.py before specs/114-connections-instances/evidence/preflight-01.log
python3 -I specs/114-connections-instances/scripts/checks.py before specs/114-connections-instances/evidence/before.log

# 4. 迁移并验收
python3 -I specs/114-connections-instances/scripts/checks.py write
python3 -I specs/114-connections-instances/scripts/checks.py after specs/114-connections-instances/evidence/after.log
python3 -I specs/114-connections-instances/scripts/checks.py verify
```

期望：`VERIFIED: before` ×2、`WROTE`、`VERIFIED: after`，每份日志 `99 passed / 0 ignored`、`fixed files unchanged`。

## 合并后核对

```sh
git -C /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe \
  log -1 --format='%H %P' Master-2   # 双父
# merge tree 与 feature 分支 tree 相等；14 路径变更；主 checkout 9 条 docs/features WIP 不在提交内
```

## 失败处理

- `AssertionError: 不在114 worktree`：确认 cwd。
- 测试 loopback bind 被拒：Seatbelt profile 必须含 local bind/inbound 与 `localhost:*` outbound。
- manifest 已存在：freeze 拒绝覆写；不得删除重冻，先查明原因。
