# 131 验收记录：T001 冻结合同与正式 before

日期：2026-11-28。被测基线：`4492fda0e5843d35d3439d11a218af69a917d572`；分支 `feature/refactor-131-connections-store`；独立 worktree。T001 尚未写入正式产品文件。

## 结果

| 需求/场景 | 精确检查 | 结果 | 证据 |
|---|---|---|---|
| FR-001/SC-001 | `python3 -I specs/131-connections-store/scripts/checks.py selfcheck` | passed；76+42+72、6接线、5 `pub(super)`、父1231/子195、完整逆变换；负例拒绝 | selfcheck stdout；runner SHA待提交后固定 |
| FR-002/FR-003 | `python3 -I .../checks.py rehearse` | passed；实际临时产品编译并运行同120，`context.rs` 兄弟 Module 解析通过，finally恢复父/移除子 | `evidence/rehearsal.log`；1402行，1060218字节，SHA-256 `039696d77a9eb201b4d33257521336751e36f40f9823ce1d01147b8461047e3c` |
| FR-004/FR-005/SC-003 | `python3 -I .../checks.py freeze` | passed；单次生成 120 tests、1572 fixed、1812 protected | `evidence/manifest.json`，SHA-256 `01111d985f04b06d93a05760769f12e93bb72f8d5881fe495265ab9cf5895089` |
| FR-004/FR-005/SC-003 | `python3 -I .../checks.py before specs/131-connections-store/evidence/before.log` | passed；connect21 + engine99 逐名/顺序/逐项通过，0 failed/0 ignored；产品零diff | `evidence/before.log`；1385行，1057056字节，SHA-256 `61d8635c070363a658398aa23aeafc3c4fc8620ec2447f506f04572f2e1bbe5c` |
| FR-006/SC-004 | Git 门槛 | pending；本记录与 runner/manifest/log 将在 T001 commit 中精确 stage，提交后再核 | 本 commit |

T001 的实现证据先由 `2533363bc` 提交 runner、调查/分析/验收和冻结回归材料；规格、计划、quickstart 与需求清单在随后补提交中补齐，两个提交共同构成 T001 的文档交付，不改写前一提交。

## 环境与边界

macOS arm64；stable rustc/Cargo 1.98；offline/locked；既有绝对 target、ORT 与 sccache4266；`/tmp/sp131-*` 临时 HOME/TMPDIR/data；显式 env 白名单；Seatbelt profile AST 与130一致，禁外网，仅 localhost 合成 mock/sccache，真实 HOME/Keychains 保护。不可用即停止，不下载、不换编译入口回退；未读真实活动、录制、凭据或服务，未运行 App/native。

日志在捕获时逐行去尾空白；实际核对无 `FAILED`、`Traceback`、尾随空白；演练和 before 均精确 21+99 名单、0 failed/0 ignored。该证据不覆盖双存储优先级/损坏 `connections.json` 恢复/双删完整矩阵，不等于 C114 全验收。Bee 离线 CA 不等于 pairing 协议或真实 TLS。

主 checkout 九条 `docs/features` WIP不在本 worktree范围；130证据未改。T001完成后才允许 T002。
