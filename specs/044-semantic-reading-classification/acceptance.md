# 044 实际验收记录

## 基线、环境与状态

- 基线：`d8ec4486da76568522231104c291e06afc9d12e1`，创建时最新本地Master-2。
- 实际cwd：`screenpipe/.claude/worktrees/feature+semantic-reading-classification`；Git分支`feature/semantic-reading-classification`。未在原checkout实施。
- 本机macOS arm64，stable rustc/cargo 1.98.0；不改1.94 pin，不联网补依赖。
- 只用内存树/仓库合成fixture；无真实录制/凭据、采集/模型/外部业务或OS授权变更。
- 当前：**T001 passed；T002未实施；整片未完成、未集成**。039整轮仍进行中，043原生blocked不变。

## 前置规格与门禁

spec/plan/tasks经受管resolver/setup生成，固定`SPECIFY_FEATURE_DIRECTORY=specs/044-semantic-reading-classification`、`SPECIFY_FEATURE_NO_PERSIST=1`；不修改其他feature pointer。规格质量16/16、未勾选0，implement只读清单。5FR/3SC均有Task覆盖，详见analysis.md。无extensions.yml，specify/plan/tasks/analyze/implement钩子均不适用。

根忽略规则已有target、.env/.env.local、Python缓存；没有更改共享ignore（`.env.probe`不被忽略，但本片不创建环境凭据文件）。Rust普通crate不涉及Docker/lint/npm发布，不新增无关ignore。计划中的单个专项`.py`会按既有039惯例精确`git add -f`，不改全仓`*.py`规则。

## T001 — 原产品characterization（passed）

被测HEAD等于上述基线，相关未提交差异仅`crates/screenpipe-semantic/tests/builtin_catalog.rs`新增一个test；本目录规格文档未提交。三产品catalog/mod/web_content与基线逐字相同，`git diff --stat -- crates/screenpipe-semantic/src`为空。

新增测试通过公开registry Interface固定四目标在Macos/Windows/Linux的唯一候选、完整专用manifest、capture plan、空树的1次attempt/无failure/无selected parser/NotHandled。测试不读取移动后的常量，避免实现与期望共享同一名单；注册先后由T002原文核对保护，不将registry排序后的结果冒充注册顺序证明。

2026-11-26本地02:31–02:32核对，实际从本044 worktree根运行（外层`set -o pipefail`及tee不掩盖退出码）：

```sh
PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$HOME/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+atomic-text-writer/target" \
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)' \
cargo test --offline --locked -p screenpipe-semantic --test builtin_catalog -- --test-threads=1
```

**exit0，6 passed / 0 failed**，测试0.02s、编译5.71s。日志显示screenpipe-semantic及本地依赖从**044路径实际重编译**；043 target只是缓存/产物目录，不是测试源码cwd。未并发运行043 Cargo，不修改043受管文件。

证据：[t001-baseline.log](evidence/t001-baseline.log)，SHA256=`751bcf19a283d515b5de0ba592f385c59097d0d4c95f0109953116eb1e5363d4`。原始future-incompat `block v0.1.6` warning保留；末尾空行保留，不清理raw日志后继续沿用原SHA。

产品blob核对：catalog=`63ef175c790aa08f38e1202c7cc67e67a1895301`，mod=`fcad27041d8990c7dc54fc9c256df1a16309007c`，web_content=`2123f85310ecfdaad59ddddcd7bf19c76d95361e`。`git status`只含新测试与本规格目录。限定Rust/Markdown/JSON staged diff check exit0；完整staged diff check exit2，仅raw日志第21行末尾空行，保留原始输出，不声称完整check通过。T001完成即单独提交，实际提交SHA由后续Task记录，不虚构自身SHA。

## T002 — 分类归属与改后验收

未执行；不得用T001或此前043树33条通过代替改后验证。

## 保留边界

真实平台采集、DB/PII端到端、App运行、安装、push、发布均未执行。此常量切片不要求或证明这些路径通过；六组目标回归与原文核对是本片必需项，未完成不合入。
