<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 128 实施前调查：配对内存态

日期：2026-11-28。代码基线 `49a5b621da3c209a898d53cb866d0c5e83feb863`。

## 实际源码和调用面

- 父 `crates/screenpipe-engine/src/connections_api.rs` 共 2640 行，blob `6f2e9ad50ba38fb227b0fb96f38dfcc0a9ccc429`，SHA-256 `5a3ec994ebbca35b8a6eb6aba37ce59fac5e308b392edaba0aaf76381bebcb96`。
- 119–306 连续 188 行，从 `#[derive(Clone, Default)]\npub struct BrowserPairingState` 起，至 `#[derive(Deserialize)]\npub struct ConnectRequest` 前，末尾恰两个换行。
- 含七类型（State、Request、Status、StartBody、StatusQuery、ApproveBody、PendingResponse）、TTL、两个 impl。生产职责是创建/去重、查询/批准、最早待批读取、过期清理与显示投影，不是纯共享声明。
- `rg -n --glob '*.rs' 'BrowserPairingState|BrowserPairingRequest|BrowserPairingStatus|BrowserPairStartBody|BrowserPairStatusQuery|BrowserPairApproveBody|BrowserPairPendingResponse|BROWSER_PAIRING_TTL' crates apps/screenpipe-app-tauri/src-tauri/src packages`：直接类型引用只在父文件及既有 browser_pairing.rs；公开 ConnectionsState 字段仍要求保留名义公共路径，不以仓内无额外 caller 为理由收窄。
- 已完整读旧 `connections_api/browser_pairing.rs`，113 行，SHA-256 `807890e2b9c1c40522512eaec8452e9e3c49a496e6e969ce1866afb007a2f645`。四 handler 经父 `use super::*` 使用三个输入类型及四状态方法。该文件和全部旧子模块保持逐字不动。
- 父 tests 2033–2137：四状态测试直接构造 StartBody、调用 start/status/pending/approve、读取响应 id，并按名比较 Status；第五项调用旧 loopback/Origin guard。全部留父原文。
- `HashMap`、`Duration`、`Instant` 被旧 bee_pairing.rs 经父 glob 继续使用；`Serialize` 被 google_calendar.rs derive 继续使用。不顺手删除或搬原 import。实际编译仍由演练核验。
- 已读 `docs/features/user-context/browser-context.md` 及 039 的软行数/Locality/不搬测试原则；功能文档是静态历史说明，不是本轮真实运行授权。

## 结构选择与收益

新增私有 `connections_api/browser_pairing_state.rs`，不更改既有 handler Module。状态生命周期集中为一个 Module；删掉它会使去重、TTL、状态投递与清理规则回到父级，因此不是 pass-through。只改善维护 Locality，不声称 Depth 增长或公共 Interface 缩小，不新增 wrapper/trait/分支/依赖。

父接线六行：mod、公开复导出 State、三个输入类型的私有 use、cfg(test) Status use、尾空行；放于 SharedConnectionManager 前。原 State 保持 pub 与父级原公开路径；没有新增公共方法。

| 必要 pub(super) | 数量 | 依据 |
|---|---|---|
| Status、StartBody、StatusQuery、ApproveBody、PendingResponse 五类型 | 5 | 跨 sibling 的输入/返回类型可达；父测试命名 Status |
| StartBody 三字段、StatusQuery.id、ApproveBody.id/approved、PendingResponse.id | 7 | 原 handler 读字段，父测试构造输入与读取 id |
| start/status/pending/approve | 4 | 原 handler 及父测试调用 |

总计 16。State.pending、Request 及全部字段、TTL、cleanup_expired、pending_response 和 Response 非 id 字段保持私有。枚举变体随枚举可见性，无单独字段改动。

父 2640−188+6=2458；子 4 行既有标准 header + 2 行 use/空行 + 去一个尾空行的 187 行正文 =193。父 diff +6/−188；零路径/原 import 调整。

TTL 的两分钟、空浏览器回退、uuid/六位码、同扩展或无扩展同 origin/browser 去重、非 Pending 保留、未知 Expired、仅 Approved 投递 token、最早 Pending、拒绝重复批准、elapsed 清理与 saturating_sub 全文保留。

## 验证设计及限制

由 127 runner 派生本片独立 runner，sandbox_profile/check_output AST 与 99 全名名单相同。冻结前允许自动复原的演练；稳定后单次 manifest、preflight/before/after 独占日志。仅从 manifest 写完整父/子，实际字节独立逆变换回基线；router 起至 EOF 和四 tests 后缀保持。

固定全部其他产品、依赖与 caller，保护此前 specs 和 refactoring 证据（除三份当前总账），包含 127 runner/manifest/三日志/集成记录。旧证据是历史，不要求旧 runner 能在新基线重跑，不回填其哈希。

99 项中五项 browser_pairing 名称不变；四项状态测试不覆盖真实挂钟 TTL、全部空值/无扩展去重分支或完整 HTTP。guard 是直接 helper 测试，不等于扩展端到端。结构保持还由编译与全文/可逆审计证明。

不运行真实活动、录制、凭据、外部服务、App/native、多平台或性能。043 保持 blocked。R10 剩余职责另做实测复核，当前不预写 keep 或整轮完成。
