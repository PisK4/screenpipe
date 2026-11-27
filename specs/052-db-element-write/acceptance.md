# 052 OCR/AX 元素写入局部验收

## 当前状态与基线

- 日期：2026-11-27。
- 分支：`feature/refactor-052-db-element-write`；worktree：`.claude/worktrees/feature+db-element-write`。
- 代码基线：`ee38bf9b9c276eed0a284810be0cef4d41bcaa30`；T001本地提交`54721e5580b8b1442d3b72c27b750adb8ff0c95e`、T002本地提交`945d30378bc0c2ab9dcdfd128c136515569f5d50`均完成；产品已以`67ecf5b8d0d8775f3a03086c96b904dc9bf85c2c`本地no-ff集成。2026-11-27登记勘误补录已存在的提交，替换T002提交前的待提交文字；未改测试证据或新增运行轮次。
- 只读analyze：8项FR、4项SC均映射两个串行Task，无阻断。规格质量16/16，不表示代码验收。
- T001仅增加六项私有lib合同、`db/tests.rs`末尾子mod接线、runner和冻结证据；frames/mod/caller/依赖/旧证据未改。

## 已执行的静态检查

| 检查 | 命令/操作 | 结果 |
|---|---|---|
| 基线/范围 | 当前branch/HEAD及两原文件Git blob断言 | frames=`1113b31396440faa80bbdcfd932d9359db063804`；mod=`dcfd3322afcaeddaa5704dcb8c51c14ade4e3786` |
| runner自检 | `python3 -I -B specs/052-db-element-write/scripts/checks.py self-check`，显式cwd为本片worktree | 修正名单假设后exit0：`SELF-CHECK: reversible source/wiring/16 names/exact-output rejection passed` |
| preflight | runner `preflight <绝对preflight-01.log>`；之后runner `audit-log <绝对preflight-01.log>`，逐命令显式cwd | 两命令exit0；16 exact成功，0失败/忽略，日志审计通过。日志SHA256=`0e96827934977b92441bbc3bb6913703d5301d1c1f6ad5878313537c134654d4` |
| freeze/before | runner `freeze`；随后`before <绝对before.log>`及`audit-log <绝对before.log>` | 均exit0；manifest单次创建，正式before 16/16及审计通过。manifest SHA256=`9bcbc3f5dc829331acf2e4d4ede49df1bb89b007ded1e00c67bf3d20b23a2a37`；before SHA256=`a89ad8776fd9f3bbdf902c21c8542cdc2fd815964ba831677574a21a512a3967` |
| after/verify | runner `verify`；随后`after <绝对after.log>`及两份`audit-log` | verify、after和before/after audit均exit0；after 16/16，0失败/忽略。after SHA256=`bd39c786cbee3e287debc3c2389c8ff2ee89673077d352996c15afc3f8f4fa0d` |
| 运行环境 | 日志记录rustc/Cargo、sandbox profile与白名单env | stable1.98、offline/locked、既有target/cache、临时HOME/TMPDIR/data、Seatbelt禁网及真实HOME/Keychains保护；保留既有`block v0.1.6` future-incompatibility warning |
| 精确scope | 全仓helper/类型引用检索、caller检查、可逆目标及inventory | helper/类型只在原两文件；manifest固定368项；完整父/子/mod预期由runner自检生成 |
| 忽略与流程 | 既有.gitignore/受管SDD入口/质量门 | target/cache、Python产物与敏感配置已有忽略；本片runner被*.py忽略，提交时只对该路径精确add -f，不改忽略规则；无extensions.yml，无持久化feature pointer |

冻结前第一次self-check失败：误假定`on_screen_filter_test`只有所选四项，而它还有`search_accessibility_visible_collapses_to_one_row_per_frame`。该失败发生在Cargo启动前，不是产品失败；runner现明确核对第五项存在但不运行，16项计划没有变。无manifest或测试日志被重写。第五项属于未改查询的帧级去重，not-run。

## 运行证据

禁网/临时HOME,TMPDIR,data/显式env/stable1.98/offline/locked/既有target的preflight、一次freeze、正式before和正式after均已完成；preflight、before、after各为独立16项单轮，不相加声称48项覆盖或稳定性。正式before日志SHA256=`a89ad8776fd9f3bbdf902c21c8542cdc2fd815964ba831677574a21a512a3967`，正式after日志SHA256=`bd39c786cbee3e287debc3c2389c8ff2ee89673077d352996c15afc3f8f4fa0d`，两份独立audit-log均通过。manifest固定368项；manifest SHA256=`9bcbc3f5dc829331acf2e4d4ede49df1bb89b007ded1e00c67bf3d20b23a2a37`，runner SHA256=`036e7d149d78544c1bce54e4a8f2fdfd010e23fede635259984a5fc718b39306`，050 profile生成器SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`。verify、before/after和审计均为exit0。

实际每项Cargo命令由本片runner以`--exact --test-threads=1`执行，完整selector/名单见plan，命令/环境/profile和原始输出保存在独占日志。复用050生成器前核SHA；只在内存绑定ROOT为本片，不改050文件。保留既有`block v0.1.6` future-incompatibility warning。

## 未运行与限制

T001/T002的本片局部实现与16项迁移回归已完成；真实Hybrid/用户库、App/native、Windows/Linux、性能/RSS/积压、真实媒体/录制/服务/凭据、物理低盘/断电与完整PII/OS权限链均not-run。临时generation只证明该fixture。043必需native仍blocked。C135及039整轮仍未关闭；没有push、PR、安装、发布或删除worktree。
