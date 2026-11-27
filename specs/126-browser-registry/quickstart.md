# Quickstart: 126 Browser registry

所有命令从 `.claude/worktrees/feature+browser-registry` 执行，不切到主 checkout。只复用既有 target、ORT cache 与 sccache；不可用即停止，不下载、不回退裸构建。

```bash
python3 -I specs/126-browser-registry/scripts/checks.py selfcheck
python3 -I specs/126-browser-registry/scripts/checks.py rehearse
python3 -I specs/126-browser-registry/scripts/checks.py freeze
python3 -I specs/126-browser-registry/scripts/checks.py before specs/126-browser-registry/evidence/preflight-01.log
python3 -I specs/126-browser-registry/scripts/checks.py before specs/126-browser-registry/evidence/before.log
```

T001 全部通过后立即独立 commit，再执行：

```bash
python3 -I specs/126-browser-registry/scripts/checks.py write
python3 -I specs/126-browser-registry/scripts/checks.py after specs/126-browser-registry/evidence/after.log
python3 -I specs/126-browser-registry/scripts/checks.py verify
git diff --check
```

预期：每轮同 99 项全名，99 passed / 0 failed / 0 ignored；目标父 2952、子 401 行；verify 输出 `VERIFIED: after`。日志独占创建，freeze 不得重复或覆盖，产品子文件只能由 manifest 生成。完成实际验收记录与 T002 独立 commit。

这些命令使用隔离合成/loopback fixture，不证明真实浏览器、JS DOM、App/native、多平台或性能；不关闭 R10/039。
