# 051 时间线读侧局部验收

## 基线与范围

- 产品基线：`15d5a6bad291681cfc777c59712d2aea6267bf52`（T001/T002均从该基线移出同一实现；Task提交SHA由Git读取）。
- 实际环境：独立worktree `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+db-timeline-read`，分支 `feature/refactor-051-db-timeline-read`；稳定Rust/Cargo 1.98.0，offline/locked，复用已存在target/cache；runner使用显式env、临时HOME/TMPDIR/data和050已核SHA的Seatbelt profile，禁网络并保护真实HOME与Keychains。
- 唯一产品范围为 `frames.rs` 时间线helper/两个读取入口及私有module声明；C135完整候选、039整轮不因此关闭。
- 证据界限：内存/临时SQLite与临时Parquet，媒体仅fixture路径字符串；没有App/native/真实用户库、录制、媒体解码、服务、凭据或OS权限访问。

## T001 — 合成合同与迁移前固定（已完成）

| 检查 | 精确命令 | 结果 | 证据 |
|---|---|---|---|
| 自检（未冻结） | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py self-check` | exit 0；验证基线blob、原文可逆迁移、18项清单及坏输出拒绝 | 命令stdout；不计测试轮次 |
| preflight | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py preflight specs/051-db-timeline-read/evidence/preflight-01.log` | exit 0；18指定项/18 exit0/单RESULT，仅为冻结前单轮 | `evidence/preflight-01.log`；SHA256=`13c3e067fefea8a5c2352210ec4e281f553d4f1eb5b05ae09013daaa8b2d5b19` |
| freeze | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py freeze` | 完成一次；18名顺序固定，353条固定文件，三份完整源文件目标已存manifest | `evidence/manifest.json`；SHA256=`7ec53d5e1f4de752aeaa460634990b0da159d4f63ea7acbb96ae886ab0aa2c3d` |
| 正式before | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py before specs/051-db-timeline-read/evidence/before.log` | exit 0；18 exact、18/18通过，单轮，不与preflight相加 | `evidence/before.log`；SHA256=`f03220a081fecec1c47051f78fc7dd403e8e4dbbf1db68e5a1a365f1d1af13b6` |
| before日志审计 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py audit-log specs/051-db-timeline-read/evidence/before.log` | exit 0；名称顺序、18条exit0、单RESULT、无Traceback/FAILED | 原始日志与冻结审计器 |

T001新增合同：范围/时间与offset排序/空请求；limit 0/1/10,001/`usize::MAX`与默认10,000；辅助live预算独立于最终总条数；媒体优先级、cloud过滤、空/null文字及Unicode 200字符；音频±15秒吸附；live/background ±15秒去重。保留既有frameless音频6项、live timeline 3项、live index 2项及临时Parquet预览1项，正式每轮合计18项。Rust警告只记录既有 `block v0.1.6` future-incompatibility，不做warning-free宣称。

T001产品源码未改。runner `checks.py` SHA256=`9bf2ffd7f7f7cc7a0eea8f746d35117a82f96daf7bfc51677344df59a935a7ea`；050 profile生成源SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`。runner因仓库 `*.py` 忽略规则精确强制加入版本控制；全量暂存diff check exit 0。T001 commit=`63647c24d4caa02abfa51487f18d7217b6716040`。

## T002 — 私有Module原文归位（已完成）

| 检查 | 精确命令 | 结果 | 证据 |
|---|---|---|---|
| 完整全文/固定集合 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py verify` | exit 0；父、子、mod三全文逐字等于manifest；353固定文件和runner/profile/preflight hash一致 | 冻结manifest与命令stdout |
| 正式after | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py after specs/051-db-timeline-read/evidence/after.log` | exit 0；与正式before相同18项，18/18通过，单轮 | `evidence/after.log`；80,821 bytes；SHA256=`594d2a8d91a859c853203914f7b4732aa6b9b0576a54f451d9ddec1e91f0faf5` |
| before日志复审 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py audit-log specs/051-db-timeline-read/evidence/before.log` | exit 0；18 exact/18条exit0/单RESULT | `evidence/before.log`，未重跑 |
| after日志审计 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py audit-log specs/051-db-timeline-read/evidence/after.log` | exit 0；18 exact/18条exit0/单RESULT/无Traceback或FAILED | `evidence/after.log` |

T001正式before日志为79,912 bytes，SHA256=`f03220a081fecec1c47051f78fc7dd403e8e4dbbf1db68e5a1a365f1d1af13b6`。preflight、before、after是独立单轮结果；不得合并计作54/54或宣称多轮稳定。每条Cargo调用均出现既有 `block v0.1.6` future-incompatibility警告；不做warning-free宣称。T001完整SHA=`63647c24d4caa02abfa51487f18d7217b6716040`；T002提交SHA在提交后由Git读取。

产品源码只有 `frames.rs`原文移出、私有 `timeline.rs`原文及 `mod.rs`单行声明；调用方、写侧、依赖、schema与migration均未改。T002产品slice的实现与局部验收可记录为implemented/passed；C135完整调查pending，候选顶层implementation/acceptance/integration不提升。

## 明确未运行

`timeline_performance_test`（含挂钟断言）、`memory_pressure_test`（ignored、混合多轮/RSS）、完整性能/负载检查未运行。真实Hybrid数据库/用户录制、媒体解码、App/native、多平台、故障重启、低盘、完整隐私/PII/OS权限链均not-run。临时Parquet一项只证明特定fixture预览一致，不是完整Hybrid或真实用户数据库验收。C135剩余帧写入/OCR/AX职责仍待独立调查；候选顶层状态不提升。
