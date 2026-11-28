# 131 验收记录：T001 冻结合同、T002 产品迁移与 after

日期：2026-11-28。基线：`4492fda0e5843d35d3439d11a218af69a917d572`；分支 `feature/refactor-131-connections-store`；独立 worktree。

## T001 结果

| 需求/场景 | 精确检查 | 结果 | 证据 |
|---|---|---|---|
| FR-001/SC-001 | `python3 -I specs/131-connections-store/scripts/checks.py selfcheck` | passed；76+42+72、6接线、5 `pub(super)`、父1231/子195、完整逆变换；负例拒绝 | runner stdout |
| FR-002/FR-003 | `python3 -I .../checks.py rehearse` | passed；临时产品实际编译并运行同120，`context.rs` 兄弟 Module 解析通过，finally恢复父/移除子 | `evidence/rehearsal.log`；1402行，1060218字节，SHA-256 `039696d77a9eb201b4d33257521336751e36f40f9823ce1d01147b8461047e3c` |
| FR-004/FR-005/SC-003 | `python3 -I .../checks.py freeze` | passed；120 tests、1572 fixed、1812 protected | `evidence/manifest.json`；SHA-256 `01111d985f04b06d93a05760769f12e93bb72f8d5881fe495265ab9cf5895089` |
| FR-004/FR-005/SC-003 | `python3 -I .../checks.py before specs/131-connections-store/evidence/before.log` | passed；connect21 + engine99 逐名/顺序/逐项通过，0 failed/0 ignored；产品零 diff | `evidence/before.log`；1385行，1057056字节，SHA-256 `61d8635c070363a658398aa23aeafc3c4fc8620ec2447f506f04572f2e1bbe5c` |

## T002 结果

| 需求/场景 | 精确检查 | 结果 | 证据 |
|---|---|---|---|
| FR-001–003 / SC-001–002 | `python3 -I specs/131-connections-store/scripts/checks.py write` | passed；只由 manifest 生成父/子 | runner stdout |
| FR-004/FR-005/SC-003 | `python3 -I .../checks.py after specs/131-connections-store/evidence/after.log` | passed；connect21 + engine99 逐名/顺序/逐项通过，0 failed/0 ignored；两次 `VERIFIED: after`，日志无尾空白 | `evidence/after.log`；1385行，1057054字节，SHA-256 `7310f3ee22775ada4231ae21bf99edfd9d78a3c2f87f6fba0e7895ef53359105` |
| FR-001/003 / SC-002 | quickstart 独立 Python 实际 `read_bytes()` 逆变换 | passed；不读 manifest/runner，恢复 1415行/49813字节，SHA-256 `74e6f07b3b2c1050f166e77e75700c599b0ae63dc337bbf05c83bb8889bec13e`；base 无 store.rs | 终端 stdout |
| FR-001–006 / SC-001–004 | `python3 -I .../checks.py verify` | passed；产品与 manifest、fixed/protected、范围一致 | runner stdout |
| FR-006/SC-004 | Git staging/commit 门槛 | passed；T002 精确暂存 5 路径、全量 `git diff --cached --check` 通过，以 `d31c48665` 独立提交；提交后仅剩后续集成工作树状态 | `d31c48665` |

## 产品身份

父 `mod.rs` 1231行，SHA-256 `574bf9d44ec3e66d5ba485d8589f68774bf1419d82e6f185adb22f0745e5ccbb`；子 `store.rs` 195行，SHA-256 `1aa7ea67049df6c8f13cdec7687f814caeb657774594d613e679aa7b70a826c3`。以上是迁移后产品摘要，非基线摘要；基线父 SHA 为 `74e6f07b...`。

## 环境与边界

macOS arm64；stable rustc/Cargo 1.98；offline/locked；绝对 target、ORT、sccache4266；`/tmp/sp131-*` 临时 HOME/TMPDIR/data；显式 env 白名单；Seatbelt profile AST 与130一致，禁外网，仅 localhost 合成 mock/sccache，真实 HOME/Keychains 保护。不可用即停止，不下载、不换编译入口回退；不读真实活动、录制、凭据或服务，未运行 App/native。

原 120 项不覆盖双存储优先级/损坏 `connections.json` 恢复/双删完整矩阵；Bee 离线 CA 不等于 pairing 协议或真实 TLS。真实 provider/凭据/Keychain、活动/录制、App/native、多平台和性能 not-run；043 保持 blocked，不重试；不关闭 C114 或 SDD 039。130 证据未改，主 checkout 九条 `docs/features` WIP 不在本 worktree范围。

## 提交边界

T001 由 `2533363bc`（runner、调查/分析/验收与冻结回归材料）和 `0dd143c49`（spec、plan、quickstart、需求清单及本边界说明）两个独立提交组成，均未写产品。T002 产品与 after、独立 bytes、verify 和本验收更新完成后，必须单独提交，不 amend 或改写前两提交。
