<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 128 本地验证入口

仅在 `feature/refactor-128-browser-pairing-state` 独立worktree执行；stable1.98、既有离线Cargo/target/ORT缓存与sccache必须可用，禁止下载或回退。不要用真实服务/数据/App代替夹具。

## T001：冻结前与基线

```text
python3 -I specs/128-browser-pairing-state/scripts/checks.py selfcheck
python3 -I specs/128-browser-pairing-state/scripts/checks.py rehearse
python3 -I specs/128-browser-pairing-state/scripts/checks.py selfcheck
python3 -I specs/128-browser-pairing-state/scripts/checks.py freeze
python3 -I specs/128-browser-pairing-state/scripts/checks.py before specs/128-browser-pairing-state/evidence/preflight-01.log
python3 -I specs/128-browser-pairing-state/scripts/checks.py before specs/128-browser-pairing-state/evidence/before.log
```

selfcheck拒绝五类伪通过；演练同99项并finally复原，父仍2640/无新子。稳定后只freeze一次，manifest/日志拒绝覆盖。两before都必须同99全名、0failed/ignored，固定/保护及基线通过。记录实际结果、勾T001并立即commit，不攒到产品后。

## T002：只从manifest写出

```text
python3 -I specs/128-browser-pairing-state/scripts/checks.py write
python3 -I specs/128-browser-pairing-state/scripts/checks.py after specs/128-browser-pairing-state/evidence/after.log
python3 -I specs/128-browser-pairing-state/scripts/checks.py verify
git diff --check
```

父2458/子193；188行、16可见性、6接线，零原import/路径调整。独立bytes审计撤销可见性/header/use/尾空行及接线，原文还原；router与四tests后缀相同、其他产品/历史证据固定。验收及暂存路径/空白通过后勾T002立即commit。

runner内部精确：

```text
cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1
```

不得脱离runner隔离环境直跑该命令。实际结果写`evidence/acceptance.md`；本页不是执行日志。合并tree/双父/WIP核对后移除干净worktree保留分支，另commit登记；R10剩余职责另行实测复核。

未运行真实两分钟TTL、完整HTTP/扩展端到端、真实服务/凭据、App/native、多平台或性能。043仍blocked，不push/PR/install/publish、不关闭R10/039。
