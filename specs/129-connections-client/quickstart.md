# 129 局部验证指南

只在 `feature/refactor-129-connections-client` 对应独立worktree使用本片runner。不要在Master-2直接重跑已冻结的历史runner，也不要改旧证据以迁就新状态。

## 前提

- 基线及机械合同见[plan](plan.md)。既有stable1.98/target/ORT/sccache4266必须可用；不下载，不另起native构建。
- 只运行合成temp/内存/loopback；禁止真实活动、录制、凭据、provider/API、App/native。Bee live test不可执行。

## 串行执行

```text
python3 -I specs/129-connections-client/scripts/checks.py selfcheck
python3 -I specs/129-connections-client/scripts/checks.py rehearse
python3 -I specs/129-connections-client/scripts/checks.py freeze
python3 -I specs/129-connections-client/scripts/checks.py before specs/129-connections-client/evidence/before.log
```

before必须为20 connect +99 engine逐项通过、0failed/0ignored，并且父仍1676行、无子产品。更新T001证据后立即独立提交。

```text
python3 -I specs/129-connections-client/scripts/checks.py write
python3 -I specs/129-connections-client/scripts/checks.py after specs/129-connections-client/evidence/after.log
python3 -I specs/129-connections-client/scripts/checks.py verify
git diff --check
```

after须同119全名及结果，父1590/子96、91行/5接线/1处pub(super)、完整字节逆变换、片外与历史保护通过。更新T002证据后立即独立提交，再核对本地集成及worktree清理。

manifest和正式日志独占创建：复验要保留旧日志并另定新证据路径，不能覆盖或把新状态冒充原版本。单次失败保留原始结果并停下。完整C114/039、真实TLS/provider/native/多平台/性能不因本片passed而完成。
