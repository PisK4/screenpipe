# 039 固定基线研究方法

## 输入、工具与边界

- B = `c8f42f664c8faf112195da96a0ffc2f297475315`；tree = `1d9ffd4c6547f5a37dfaf8ddcf87e7f73da599f7`。
- 执行分支已按用户授权 rebase 到本地 `e7203685b6f933116be7a5f9f825b653c775f163`，但**源码、行号、分类和热度一律读取 B**，不用工作树产品文件。
- Python 3.14.7 标准库、Git 2.55.0、ripgrep 15.2.0；不导入产品代码，不联网，不访问用户数据。
- 纯 shell 无法可靠同时处理 NUL tree、UTF-8、Git C quote、Rust 多测试区和互斥分类。因此创建最小一次性工具 [scan.py](../scripts/scan.py)，仅位于本规格内，不新增依赖或产品构建入口。输出是可重建研究证据，不是长期统计框架。

## 完整可重放命令

从本仓库 worktree 根执行。输出仅在本规格目录；`rebuild-*` 可留在调用者自己创建的空临时目录，非交付依赖。

```bash
B=c8f42f664c8faf112195da96a0ffc2f297475315
S=specs/039-large-file-navigation
python3 -I "$S/scripts/scan.py" self-test
python3 -I "$S/scripts/scan.py" inventory --output "$S/evidence/inventory.json"
git log --no-merges --no-renames --numstat -n 200 --format='@@%H' "$B" > "$S/evidence/history.numstat"
python3 -I "$S/scripts/scan.py" history --input "$S/evidence/history.numstat" --output "$S/evidence/history.json"
# 两个新进程分别重新读取 tree/blob，不共享 Python 缓存；重复副本不是交付依赖
TMP=$(mktemp -d -t screenpipe-039-rebuild)
python3 -I "$S/scripts/scan.py" inventory --output "$TMP/rebuild-a.json"
python3 -I "$S/scripts/scan.py" inventory --output "$TMP/rebuild-b.json"
shasum -a 256 "$S/evidence/inventory.json" "$TMP/rebuild-a.json" "$TMP/rebuild-b.json"
cmp "$S/evidence/inventory.json" "$TMP/rebuild-a.json"
cmp "$TMP/rebuild-a.json" "$TMP/rebuild-b.json"
python3 -I "$S/scripts/collect_evidence.py"
python3 -I "$S/scripts/render_inventory.py"
python3 -I "$S/scripts/assemble_research.py"
python3 -I "$S/scripts/validate.py"
# 只有统计、内容审阅、FR/SC 和范围检查全部通过后才使用 --accepted
python3 -I "$S/scripts/assemble_research.py" --accepted
python3 -I "$S/scripts/validate.py"
```

T003/T004 的完整枚举为 `git ls-tree -r -z B`；逐记录分离 mode/type/blob/path，按 blob id 输入 `git cat-file --batch` 并按 Git 返回的字节长度读取，不执行文件。与 `git cat-file blob B:path` 内容等价，避免数千子进程。读取/UTF-8/NUL 失败保留 unknown 或直接失败，不跳过。脚本不写产品目录。统计 JSON 是完整机器分类账，Markdown 是阅读视图。

## 分类口径 v1

互斥优先顺序：`vendor → generated → locale → fixture-example → test → docs-agent → production → unknown`。每个源码型路径恰好一个主类别；各类别之和必须等于源码型全集，production 中严格 `>800` 是轻量候选。非源码资产不进分母。

### 源码识别与扩展名完整复核

allowlist：`.rs .ts .tsx .js .jsx .mjs .cjs .py .sh .bash .zsh .swift .go .ps1 .c .h .hpp .cpp .m .mm .java .cs .html .css .sql .bicep .nsh`。实际 tree 各后缀和数量写在 inventory.json 的 `suffix_audit`，未列入的在 `non_source_counts`。JSON/JSONL/TOML/YAML/XML/plist/pbxproj/xcworkspacedata/storyboard/lock 是配置、fixture 数据或工程资产；MD/MDX 是文字；SVG/图像/音视频/模型/归档/二进制/日志等非源码。未发现需要扩充的代码语言后缀。

额外纳入无后缀的 `.github/scripts/dmgbuild-settings`（Python 赋值/调用代码）和 `scripts/dev/{pr-evidence,sp-dev-app,sp-dev-cli,sp-update-src}`（第一方 executable+shebang shell）。完整 39 个无后缀路径均检查 blob 头与 mode，结果在 `no_suffix_audit`：两份 ui_monitor 是 Mach-O；`.agents/skills` 是符号链接；Dockerfile 是容器配置，ignore/LICENSE/占位不是源码。没有仅因 executable mode 就纳入 `.gitignore`。所有有后缀文件先按完整后缀集合复核，shebang 不用于排除已识别源码。

### 正面证据与人工判类

- `vendor/cpal/**` 与 `crates/screenpipe-sqlite-recovery/vendor/**`：CPAL/SQLite 第三方副本，按完整 `vendor` 目录段；用各许可证/Cargo patch 与 SQLite 源文件头确认。
- 生成物不是按 `generated` 名称猜测：`apps/screenpipe-app-tauri/lib/utils/tauri.ts:5` 有 tauri-specta 生成声明；`lib/generated/screenpipe-skills.ts:1` 与 `packages/screenpipe-mcp/src/generated/bundled-skills.ts:1` 有生成声明及对应脚本；`packages/sdk/index.js:5`、`packages/sdk/index.d.ts:4` 有 NAPI-RS 声明；浏览器扩展 dist 的三个 JS 由 `packages/browser-extension/package.json:6` 明确生成。dist 的 HTML 没有生成合同，**保留 production**，不把目录整体排除。
- `.specify/scripts/**` 与 `.claude/skills/speckit-*/**`：`AGENTS.md`、`docs/sdd.md:15-18,121-124` 明确为受管生成资产；按优先级归 generated，再说明实际用途是开发工具。
- `.d.ts` 手写声明保留：`apps/screenpipe-app-tauri/lib/i18n/generated-json.d.ts:4-9` 是为生成 JSON 补类型的手写声明，不是生成文件；`types/css-modules.d.ts`、`packages/sdk/{electron,session,tauri}/**/*.d.ts` 也是手写 interface。文件名出现 generated 不足以排除。
- i18n 的 definitions/format/locale/message/provider 等是运行时 implementation，不是翻译 catalog，**保留 production**；实际翻译内容主要是 JSON，不在源码分母，locale 源码类别允许为 0。
- examples 的 Rust main、Swift/JS SDK 示例入口等不被产品构建当库导入；fixture 用于合成环境，例如 `e2e/fixtures/workflow-video-preview.tsx:3-11`、`scripts/native-test-fixtures/macos/README.md:3-7`。按完整目录段归 fixture-example，不对含有 example 字符串的普通产品路径作排除。
- tests/e2e/evals/benches 和 `.test.`/`.spec.`/`_test.`/`test_*`/`test-*` 先作为线索，再核对测试框架/断言/Cargo eval manifest 与导入方向。`crates/screenpipe-audio-eval/Cargo.toml:9,24–32` 与 `crates/screenpipe-meeting-eval/Cargo.toml:9,21–26` 明确是只消费生产库的 eval；不是生产 implementation，全部源码归 test。`lib/i18n/test-utils.tsx:5-14` 仅测试 helper；`scripts/eval-*` 和 PipeWire smoke C 程序归 test。
- `build.rs`、`src-tauri`、发布/诊断/i18n 构建脚本、数据库 migrations、infra Bicep 及 `.github` 中真正的构建/维护代码保留 production；不把“不在 workspace”或 build 名称当排除依据。
- 最终读取失败、无法判类项单列；unknown 不能消失在总账外。

## 行数与内嵌测试

- 唯一总行数：UTF-8 解码后 `len(text.splitlines())`；空行和注释包含在内。空字符串 0，CRLF 一次换行，无末尾换行仍计该行；800 不入选，801 入选。
- Rust：用屏蔽字符串/raw string/字符/行注释/嵌套块注释但保留偏移的词法扫描，枚举每一个严格 `#[cfg(test)]` 的后继 item，按平衡花括号/分号找结束。attribute 与声明计测试；相邻/重叠区间合并，测试后生产代码不截断。报告的是**词法近似行数**，不是净生产逻辑：`cfg(any/all(...test...))`、宏展开及未标 cfg 的测试逻辑可能遗漏；前置独立 attribute/doc comment 可能不计。无法匹配的 attribute 行号在 `unknown_attributes`，必须复核。
- 其他语言未识别到内嵌测试时标“未识别/未知”，不把 0 当精确不存在。Rust 总数减已识别测试区段只能叫“非已识别测试行”，不能叫净生产逻辑。
- 自检覆盖：空、CRLF、无末尾换行、800/801；两个 Rust 测试区之间与之后有生产代码；raw string 中假括号、嵌套注释、字符括号；截断 item；名称不证明 generated；vendor 优先；build 保留；Git C quote 非 ASCII+tab、二进制 numstat、同提交重复路径去重。

## 历史热度

一次批量执行上述固定 `git log`，原始完整输出落 `history.numstat`；严格按 `@@40位sha` 分段，每段不同路径算一次，二进制 `-` 也算。Git 的 C quote 八进制按 UTF-8 字节解码，不能用字符串替换造成路径损坏。窗口首尾与实际提交数进 inventory/research。后续复验重放原始日志解析，并用独立 NUL numstat/不同实现交叉检查；不逐文件 git log。

`--no-renames` 仅表示路径热度：新路径不继承旧路径历史，不代表 module 年龄、缺陷率或改造收益。统计只来自 B 可达的最多 200 个非 merge 提交，rebase 后新增主线变化不混入。

最终静态复验入口为 [validate.py](../scripts/validate.py)：它不导入 scan.py，独立重建源码集合与行数，检查全部3481个非源码路径的 shebang/executable 漏项，以 NUL numstat 解析交叉核验200提交/1162路径热度，重放实际符号查询，并校验完整地图、来源行号、表格、链接与变更范围。分类16样本按人工正面证据复核；检查器断言和两份重建相等均不能替代内容审阅。实际结果与工具失败/修正在 acceptance.md 记录。

## 口径复核与变更记录

1. 首次启发式输出为 245 候选；T003 人工检查生产目录中的 test/eval/mock/fixture 命名与 caller 后修正：browser mocks 仅开发合成环境使用；macOS click attribution e2e/eval 和 failpoint VFS 被 `cfg(test)` 引入；独立 eval 脚本/Swift `Tests`/SDK `__test__` 属测试，fixture-platform 属样例。重算后为 240 候选。`chat-test-body.ts` 实际被 AI connection 的连接测试消费、`automation-pipe-evals.ts` 的类型被产品 summary 消费，仍保留 production；不按名字一刀切。
2. T004 对 175 个 Rust 候选额外审计所有含 test 的 cfg，发现 `cfg(all(test,...))` 也应计入测试区。工具 v2 增加严格 `cfg(test)` 和递归 `all` 中必要 test 条件；`any(test, windows)` 等共享代码与 `not(test)` 不能算纯测试，行号另列 `shared_or_non_test_cfg_lines`。增加 2 个 assert 并重算所有行数/区间；候选集合和总物理行数未变。范围和主类别优先级未变。前述严格 cfg(test) 限制说明应连同本条阅读：当前以 v2 为准。
3. 完成主分类后再对 production 的测试框架导入/文件头作内容交叉审计，发现 `src-tauri/livetext-stress/Cargo.toml:1-3` 明确为不进入 App 构建的独立压力测试；将该包另外 6 个源码从 production 改为 test（包内 tests/stress.rs 原已归 test）。新增 1289 测试行；240 个大文件候选与深入名单完全不变。保留此纠正，避免用候选集合不变掩盖分母错误。
4. 最终源码型分母 3507，production 1975、test 1301、fixture-example 95、generated 14、vendor 66、docs-agent 56；locale/unknown 0。独立测试305983物理行。无读取错误。生成名/测试名人工纠正已进入工具显式表和逐路径分类账。

## 取证命令合同

每个入选主文件用 `git show B:路径` 完整阅读；调用方用 `git grep -n -F -e 符号 B --`，记录实际路径、符号及基线行号。实际使用的符号和命令保存 review-notes 及研究取证记录。测试只有“已定位未运行/未找到”，不借旧结果声称本轮运行通过。建议不设计新函数/interface；结构与可能改变语义的规则归并分开。
