# 054 局部验收运行指南

仅在 `feature/refactor-054-chat-mentions` worktree 中运行。使用 Python subprocess 的显式 cwd 或脚本绝对路径；默认 shell 仍可能位于另一个 worktree。无需 App、外网、凭据或 native。

## 前提

- 代码基线 `d6fde452d23f91460fd79c8cc72d38beabcc1ec1`。
- `apps/screenpipe-app-tauri/node_modules` 已存在（复用既有安装，不下载）；worktree 内以符号链接指向它。
- runner 自动设临时 `TMPDIR` 与 env 白名单，Seatbelt 禁网与 Keychains 拒读。

## T001：产品原实现

```text
python3 -I -B specs/054-chat-mentions/scripts/checks.py self-check
python3 -I -B specs/054-chat-mentions/scripts/checks.py baseline specs/054-chat-mentions/evidence/baseline.log
python3 -I -B specs/054-chat-mentions/scripts/checks.py freeze
python3 -I -B specs/054-chat-mentions/scripts/checks.py before specs/054-chat-mentions/evidence/before.log
python3 -I -B specs/054-chat-mentions/scripts/checks.py audit-log specs/054-chat-mentions/evidence/before.log
```

必须每项恰好执行一次且通过；before 成功后记录实际证据、勾 T001 并立即独立本地 commit。freeze 与日志都拒绝覆盖，失败日志原样保留，不能为了获得通过改历史材料。

## T002：机械迁移后

从 manifest 写入两份 expected 完整源码（父文件与 `lib/chat/mentions.ts`），不手动改解析、排序、文案或格式化。然后：

```text
python3 -I -B specs/054-chat-mentions/scripts/checks.py verify
python3 -I -B specs/054-chat-mentions/scripts/checks.py after specs/054-chat-mentions/evidence/after.log
python3 -I -B specs/054-chat-mentions/scripts/checks.py audit-log specs/054-chat-mentions/evidence/before.log
python3 -I -B specs/054-chat-mentions/scripts/checks.py audit-log specs/054-chat-mentions/evidence/after.log
git diff --check
```

verify 全文与固定材料相等；after 同 80 项全通过、0 failed/0 pending，typecheck exit 0。记录 acceptance、勾 T002 并立即提交，再做 no-ff 产品与独立登记核验；不把三轮相加称 240 项覆盖。

未验：App/native、E2E、真实聊天会话与模型调用、多平台、真实用户数据/凭据/PII 与性能；局部通过不关闭 C041 或 039。
