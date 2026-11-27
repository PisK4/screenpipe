# Acceptance: 125 Bee pairing handlers 职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+bee-pairing`，分支 `feature/refactor-125-bee-pairing`，基线 `7d2cfef11220abdbb7deaad2baa19fb54ffee29f`。
- **T001**：`6455ed23f`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 3481 → 3338 行；blob `fc2da9d16ca90d2bec6b6c49602c9e14bff8ca8a`；SHA-256 `37dcae575707181fb7cf96636bb958e93af54dbfad6dd617ef7ff5839f149d71` |
| 子 `connections_api/bee_pairing.rs` | 新建 151 行；blob `6e2ad859ec6d2262a876e43f31fc79fb20a096cf`；SHA-256 `6731f6fddf9464ec01498d9d5a762619d78d6512f9fa0fd79d4fd632b75245fa` |
| 迁移块 | 1073–1218，146 行 |
| 父级接线 | 既有 Browser bridge 接线 3 行扩为 6 行，净增 3 行；新增私有 module 与两个 handler 导入 |
| 可见性 | 两个 handler 与 poll 请求体为 `pub(super)`；session state、map helper 与 TTL 保持私有 |
| 路由注册 | `/bee/pair/start`、`/bee/pair/poll` 的注册及顺序不变 |

runner 从 manifest 机械生成迁移结果；父、子全文与冻结目标相等。拼回迁移块、逆转父级接线、降低三处可见性均逐字节恢复冻结基线。`verify` 同时确认 1566 个固定文件与 1726 个保护文件哈希不变，迁移范围仅含父/子两个产品源码路径；父/子 `diff --check` 无空白错误。

## 测试与精确命令

隔离环境使用 Rust stable 1.98.0、`--offline --locked`、已有 target 与 ORT cache、临时 HOME/TMPDIR/data、显式环境变量；Seatbelt 禁止外网，只为本地 sccache 放行 localhost，保护真实 HOME 与 Keychains。sccache 端口 4264。没有启动 App/engine，不连接真实 Bee 服务，不读取真实凭据或录制数据。

测试命令由 runner 以 Seatbelt 包装后执行：

```text
cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1
```

| 阶段 | 精确 runner 命令 | 结果 | 证据 SHA-256 |
|---|---|---|---|
| selfcheck | `python3 -I specs/125-bee-pairing/scripts/checks.py selfcheck` | passed；99 declared / 99 runnable / 0 ignored；父 3338、子 151 行 | 不单独留日志 |
| rehearse | `python3 -I specs/125-bee-pairing/scripts/checks.py rehearse` | 最终演练 passed；99 passed / 0 failed / 0 ignored；`VERIFIED: after`；源文件复原 | 不单独留日志 |
| preflight-01 | `python3 -I specs/125-bee-pairing/scripts/checks.py before specs/125-bee-pairing/evidence/preflight-01.log` | 99 项全名一致；99 passed / 0 failed / 0 ignored | `85698e693ca1dd6641063125f90aabe02f528cf7cfc6b2b26d25469c6bde9d06` |
| before | `python3 -I specs/125-bee-pairing/scripts/checks.py before specs/125-bee-pairing/evidence/before.log` | 99 项全名一致；99 passed / 0 failed / 0 ignored | `69e52117e1fd2011a9f7f6158928792c9e04826b0744ad004522e7434e32b06c` |
| write | `python3 -I specs/125-bee-pairing/scripts/checks.py write` | passed；从 manifest 写入父/子，输出 `VERIFIED: before` 与 `WROTE` | 不单独留日志 |
| after | `python3 -I specs/125-bee-pairing/scripts/checks.py after specs/125-bee-pairing/evidence/after.log` | 99 项全名一致；99 passed / 0 failed / 0 ignored；日志仅规范行尾空白，结果未变 | `a7d16ebe987761832532432abb275c682eecae30225c0b5c3603d8ea0655cf3a` |
| verify | `python3 -I specs/125-bee-pairing/scripts/checks.py verify` | passed；`VERIFIED: after` | 不单独留日志 |

固定清单覆盖 1566 个文件（包含 `bee_pair` token 匹配到的 connect 侧源码），保护清单覆盖 1726 个文件。测试期间固定与保护文件均未漂移。

**覆盖边界**：本片没有 Bee pairing 的直接测试覆盖。结构保持仅由编译期类型检查与同一 lib 的 `connections_api::` 99 项回归证明；不声称 Bee 配对协议、真实路由行为或凭据写入已验证。

## 历史尝试与处理

首次 `rehearse` 的编译发现，父级 router 注册 `post(bee_pair_poll)` 时需要 poll 请求体类型在父级作用域可见，初次仅提升两个 handler 会导致编译器报 `type BeePairPollBody is private`。依照相邻私有模块 handler 的签名可见性先例，将 poll 请求体也提升为 `pub(super)`；spec、plan、investigation、tasks 与 runner 同步后，重新 `selfcheck` 与 `rehearse` 均通过。冻结只执行一次，冻结后未改 runner。另有一次在 rehearse 临时替换父文件期间并发执行的只读 `selfcheck` 报基线不同；演练结束已自动还原，随后串行 selfcheck、before 与 verify 均通过，未产生额外改动。

测试构建输出含若干既有 warning；Cargo 进程 exit 0，所有指定测试通过。无失败或忽略测试。

## 未运行与整体状态

- 未运行真实 Bee 配对/API、真实凭据、App/native、多平台、性能、真实录制或负载测试。
- 本局部 slice 只证明模块移动后的编译结构与既有 99 项回归未退化；不提升 R10 或 SDD 039 顶层状态，不宣称 R10 或 039 完成。
