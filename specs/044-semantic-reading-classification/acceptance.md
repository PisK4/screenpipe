# 044 实际验收记录

## 基线、环境与状态

- 基线：`d8ec4486da76568522231104c291e06afc9d12e1`，创建时最新本地Master-2。
- 实际cwd：`screenpipe/.claude/worktrees/feature+semantic-reading-classification`；Git分支`feature/semantic-reading-classification`。未在原checkout实施。
- 本机macOS arm64，stable rustc/cargo 1.98.0；不改1.94 pin，不联网补依赖。
- 只用内存树/仓库合成fixture；无真实录制/凭据、采集/模型/外部业务或OS授权变更。
- 当前：**T001/T002均passed；本片本地合成验收通过，待单独提交及实际集成回执**。039整轮仍进行中，043原生blocked不变。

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

## T002 — 分类归属与改后验收（passed）

被测HEAD=`1f99a6e1ced6b56c10166270581265445930197c`（T001）；未提交产品diff精确为catalog常量新增及两引用、web_content原常量删除、mod一引用。T001测试内容不变，无其它产品文件变更；另新增本规格专项脚本和日志。

2026-11-26本地02:35–02:37，从**本044 worktree根**实际执行：

```sh
python3 -I specs/044-semantic-reading-classification/evidence/verify-move.py
PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$HOME/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+atomic-text-writer/target" \
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)' \
cargo test --offline --locked -p screenpipe-semantic \
  --test builtin_catalog --test messaging_contract --test web_content \
  --test parser_robustness --test family_parsers --test editor_family \
  -- --test-threads=1
```

全部**exit0**：builtin_catalog **6**、editor_family **5**、family_parsers **30**、messaging_contract **4**、parser_robustness **3**、web_content **21**，合计**69 passed / 0 failed**。编译2.73s，robustness5.59s；其余耗时见raw日志。输出明确本044路径screenpipe-semantic重编译，target目录仅复用缓存；不能写作043改后验收。warning `block v0.1.6`保持，未因warning修改依赖。

证据：

- [t002-regression.log](evidence/t002-regression.log)，SHA256=`e9d9b6dea1e9e438f652fdf49e2a90e985bc3a4b3055c8d4cad644b4cbc73689`。
- [t002-structure.log](evidence/t002-structure.log)，SHA256=`e8036e5372c5906eeec0ef8a3b7bcc64206442789e9ce5e73a1203a146932ac5`。
- [verify-move.py](evidence/verify-move.py)：固定完整基线逐字比较三文件，只允许已声明的四值/顺序不变移动及三引用替换；catalog无web_content反向引用，源目录只有三个文件不同。通过精确`git add -f specs/044-semantic-reading-classification/evidence/verify-move.py`纳入，不改共享ignore。用标准库compile检查语法，不生成bytecode。

### Connected-code复核与FR/SC结论

- FR001/SC002：catalog现唯一拥有`READING_SURFACE_IDS`；mod注册及catalog两排除直接消费；web_content继续从catalog取profile，依赖方向单向。未新增Module/Interface/wrapper。
- FR002/SC001：四目标值和顺序原样，新增测试完整manifest/三平台唯一candidate/capture-plan通过；已有60目标/27parser合同通过；注册其余原文逐字保持，不只看registry排序后结果。
- FR003/场景1–2：原草稿/marker缺失/恶意origin/路径与family/editor回归通过，未增加family fallback。registry错误继续/Empty停止、validation预算、worker/DB/PII原文均未改。
- FR004/场景3：web_content构造、parse、helper、catalog profiles/URL pattern及其它parser逐字保持；原有identity/time/多字节预算/robustness69项覆盖中的相关项通过。没有把两个actor/标题/源节点行为疑点夹带修复。
- FR005/SC003：两Task串行，T001先提交；本Task全部门禁通过后立即提交；实际集成SHA须由Git后续核验，不能自造。

主线程审阅diff及真实caller：catalog的FamilyParser/EditorFamilyParser消费、WebContentParser::new和parsers注册、registry/validation/后台worker均已沿connected-code核对；未发现本次三文件变更引入合同回归。保留既有四ID需与parser能力一致的维护代价，不宣称消除未来分类错误。

Rust/Markdown/JSON/Python限定staged diff check exit0；完整staged diff check exit2，仅t002-regression.log第109行末尾空行，保留raw日志不清理。无产品格式化、manifest/lock/依赖/配置、公开导出或生成文件变化；无hooks需执行。

## 保留边界

真实平台采集、DB/PII端到端、App运行、安装、push、发布均未执行。此常量切片不要求或证明这些路径通过；六组目标回归与原文核对是本片必需项，未完成不合入。
