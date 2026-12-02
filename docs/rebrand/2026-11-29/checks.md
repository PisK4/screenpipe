# 本轮评估检查记录

## 2026-12-03 复核：区分旧评估、已合入实现与未完成验收

固定产品基线为 `f928bab7f4f9d297081f80024f34e9909774b18d`；评估输入为 `4f4af3f2565f295ac90bb1ee3fa8f64ad748c0ef`。本轮只补评估现状与归档证据，不改产品代码或旧历史正文。下方 2026-12-01 的“合入条件”、N3 失败与旧估时继续保留当时含义，不用新结论覆盖。

| 检查 | 命令／方法 | 结果与边界 |
|---|---|---|
| 两个盘点脚本自检 | `python3 -I docs/rebrand/2026-11-29/inventory.py --self-test`；`python3 -I docs/rebrand/2026-11-29/trace_scan.py --self-test` | 各 exit 0；本轮未改词典、白名单或脚本 |
| 旧基线可复现性 | 上述两脚本分别以 `--revision 8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6` 输出至全新临时目录，与已有归档按字节比较 | 两命令 exit 0；inventory SHA-256 `dd480f376e720163f202a56d10b435113c471719a97a801e8ce8e8d1b8d01ad9`、trace `f347e94f0d759a88cfa431707e43f986cbd38852579ffbaacbe82d21409bc74b`，均与已有归档一致 |
| 当前固定基线盘点 | `python3 -I docs/rebrand/2026-11-29/trace_scan.py --revision f928bab7f4f9d297081f80024f34e9909774b18d` | exit 0；3,891 文件，原始输出归档为 [trace-f928bab7f.json](evidence/trace-f928bab7f.json)，SHA-256 `ef8c38a2147d6b22d706dd048639435a834b1c06f7c5da59c1c3660d87a116fc`；有命中仍 exit 0，不是清理门禁或产品缺陷总数 |
| 原评估合成树 | `git merge-tree --write-tree f928bab7f4f9d297081f80024f34e9909774b18d 4f4af3f2565f295ac90bb1ee3fa8f64ad748c0ef` | exit 0，无冲突，候选树 `a5a0e0559ba4fa6b0bb4f37bba070c11043825a6`；未移动分支或改 index。只代表补记前输入，不能用它证明本轮提交后的合并结果 |
| 相对文件链接 | 一次性 Python 标准库检查脚本：从候选 Git 树读取 Markdown，以平衡括号解析行内目标，分别执行 `git cat-file -e <候选树>:<路径>` 与 `git cat-file -e 8e988da80:<路径>` | parser 四项断言通过；148 处链接中 137 处在候选树存在，11 处／9 路径仅历史基线存在，两边均缺失为 0。旧正则误截断 `(main)` 的 1 个假阳性保留在 [v1 收据](evidence/relative-links-v1-f928bab7f.json)，纠正结果见 [v2 收据](evidence/relative-links-v2-f928bab7f.json)。脚本未入库，不冒充通用 Markdown 校验器，不验证锚点或引用语义 |
| 实现与验收分态 | `git merge-base --is-ancestor <提交> f928bab7f`；固定提交读取 `specs/140-rebrand-ab-cleanup/tasks.md` | 主实现、Provider／CI、CLI／Pipe 证据已在基线；T020、T021 仍 `[ ]`，不是整体验收完成。旧 Provider／CI 分支与主线补丁等价性沿用前序核验，本轮不重复合并 |
| 截图旁支与编译收据 | 读取既有 `official-compile-results.json` 并校验 SHA-256；核对 `aed6bd3fc` 不是产品基线祖先 | 编译收据 `298d26e248e454b244cf064739341b5bf28d8dd9d2ef426462ac373f447e1cfc` 记录 `9efc51e34` 上官方离线 `--no-run` exit 0；本轮未重跑。成功轮 screen 复用前轮产物、engine／app 重新编译并链接；没有执行测试或 App，不解除安装阻塞 |

归档的[复核收据](evidence/refresh-f928bab7f.json)保留输入提交、原临时收据哈希与本轮取得的结果摘要，不含本机个人绝对路径。旧 18 个文件除 assessment／checks 的新补记及阅读提示外保持字节不变；两个文档的旧历史正文另做字节断言。新补记后的合成树、链接与提交检查以该提交的最终检查为准，不复用上方旧候选树结论。

本轮不重跑 N3、许可打包检查、产品测试或 App 验收；不检查远端权限，不读取真实录制／设置／凭据，不合并、不安装、不 push。C／D 的 SDD141 由另一会话规划，不修改其未跟踪规格；主 checkout 的未跟踪研究文档与其他 worktree 保持原样。

## 2026-12-01 复核：唯一社区开源版本与整体改名

固定产品基线：`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`。本轮仅更新本目录的评估、扫描脚本与证据，不修改产品代码。下方 2026-11-29 检查保留原证据时点，不将旧许可检查冒充本轮复跑。

| 检查 | 命令／方法 | 结果与边界 |
|---|---|---|
| 提交时间与落地点 | `git show -s --format='%H %P %cI' 42c739291 7daa9ef9f`；核对 `138234646` 与 `6fb76d260..abd95b011` | 42c 于 2026-12-01 11:55:44 提交，真实父提交 `abd95b011cd05fca752363e63295c38c3a28fc89`；7daa 于 11:56:46 合入，相距 1 分 2 秒，均为 UTC+08:00；区间另有 6 个合并、11 个产品源码／测试文件变化，另含 specs 变更 |
| 固定基线品牌盘点 | `python3 -I docs/rebrand/2026-11-29/inventory.py --revision 8e988da80 > "$OUT/inventory.json"`；`cmp` 对照 [归档 JSON](evidence/inventory-8e988da80.json) | 退出 0，逐字节一致；8,486 tracked blobs，edition 162 文件／658 次，agent 宣传指令 2,872 文件／3,083 次；全仓数字包含历史材料，不是待改功能数 |
| 盘点与痕迹脚本自检 | `python3 -I docs/rebrand/2026-11-29/inventory.py --self-test`；`python3 -I docs/rebrand/2026-11-29/trace_scan.py --self-test` | 均退出 0，分别输出“自检通过：目录分类、大小写、版本称谓及宣传头过滤。”和 `self-test ok` |
| 现行痕迹扫描 | `python3 -I docs/rebrand/2026-11-29/trace_scan.py --revision 8e988da80 > "$OUT/trace.json"`；`cmp` 对照 [归档 JSON](evidence/trace-8e988da80.json) | 退出 0，逐字节一致；扫描 3,909 文件；7 组计数、测试分类及白名单见评估 G 包和脚本。此脚本有命中仍退出 0，只是盘点器，不是已通过的 CI 清理门禁 |
| N3 文档检查 | 在 `8e988da80` 隔离工作树根执行 `python3 -I docs/features/user-context/evidence/2026-11-26-batch-03/check_docs.py` | 退出 1：`files=34 links=708 source_refs=915 fence_pairs=57 trailing_whitespace=0`，`FAIL: 57 issue(s)`；54 个源码范围越界、2 个坏链接、1 个引用已删除文件，完整 [失败日志](evidence/docs-check-8e988da80.log) 已入库；不是本轮全部文档检查通过 |
| 旧版引用漂移复跑 | `git show 42c739291:docs/rebrand/2026-11-29/assessment.md > "$OUT/old-assessment.md"`；`python3 -I "$DRIFT_SCRIPT" "$OUT/old-assessment.md" d40a77e1f 8e988da80` | 实测 `refs=115 base=d40a77e1f`，`8e988da80: 原位=93 偏移或失效=22`；其中 7 处“内容移到”、15 处内容变化或文件删除。输入必须是改前旧文档，不能拿重排后的新文档套旧行号区间 |
| 更新后评估完整性 | Python 标准库校验相对链接、固定基线源码行号范围、A–I 两端求和，以及与基线的历史快照／受保护凭据占位行比较 | 链接与 164 处编号引用范围通过，涉及 95 个源码文件；A–I 合计 59–98 人日，加 20% 为 70.8–117.6，预算取整约 71–118 人日；历史快照和受保护行逐字节未变。范围有效不等于自动证明每条语义 |
| 全目录提交检查 | `git diff --check`、`git diff --cached --check`；JSON 解析、行尾空白／冲突标记／个人绝对路径扫描 | 覆盖全部 18 个文件（15 个顶层文件及 evidence 下 3 个），6 个 JSON 可解析；无个人绝对路径、行尾空白或冲突标记；变更仅限本目录 |
| 合入条件 | 在主 checkout 检查 `git status --short` 与 HEAD | `Master-2@8e988da80` 存在未跟踪的 `docs/research/beayy-capture-research.md`；不触碰该文件，不执行 `--no-ff` 合入，不 push；本轮提交留在 `fix/rebrand-assessment-refresh` |

复跑说明：从报告 worktree 的仓库根执行；`OUT` 是 `mktemp -d` 新建的临时目录。`DRIFT_SCRIPT` 指本次一次性核验脚本，未入库，仅读取旧更新段第 5–291 行并按 Git blob 比较；这里保留输入提交、方法与实测结果，不将临时脚本伪装成受控工具。它不是更新后文档的校验器；更新后引用另按上表范围检查。N3 旧 checker 直接读取 checkout，不能仅给命令标上 revision 就声称已固定基线。修复其 revision 语义属于后续 G 包，本轮只记录失败。

本轮未重跑 `check_license_packaging.py` 与 `check_license_followup.py`；I 包沿用已有许可评估及固定证据，不宣称新发布物已通过。137 的 FR-010、SC-005 和代码回退仍未执行；真实构建、安装及其他运行验收也未执行。

## 2026-11-29 历史检查

固定产品基线：`ee4c766b3b37615989be8ef42a0ecc715906716a`。以下命令的 HEAD、文件数及产品状态均指当时。

### 已执行

| 检查 | 命令／方法 | 结果与边界 |
|---|---|---|
| 主 checkout 状态 | `git status --short; git branch --show-current; git rev-parse HEAD` | License follow-up 合入后 `Master-2@508af576c455d382affefe14ec6619980f86e45b` 干净；follow-up 产品 worktree 亦干净；评估产物由本目录记录的独立 docs commit 纳入主线 |
| 独立报告位置 | `git worktree add ../screenpipe-worktrees/feature-rebrand-assessment -b feature/rebrand-assessment ee4c766b3b37615989be8ef42a0ecc715906716a` | 成功；评估文档先在该 worktree 形成，再通过独立 docs commit 纳入 `Master-2`；未推送 |
| 许可历史 | `git log --follow --date=short -- LICENSE.md`；`git log --all --date=short -S 'Commercial License' -- LICENSE.md LICENSE` | 找到 2026-06-10 的 `81e412ff5`；不是从记忆推断 |
| MIT 父版本文本 | `git show 81e412ff5^:LICENSE.md; git rev-parse 81e412ff5^` | 父为 `892199f742e46d0c5d9e8c06687b35ca7c2b6547`；当时 MIT 文本带 `ee/` 例外 |
| 祖先关系 | `git merge-base --is-ancestor 81e412ff5 HEAD` | 退出码 0 |
| 历史差异规模 | `git diff --shortstat 81e412ff5^ HEAD -- apps crates packages; git rev-list --count 81e412ff5..HEAD` | 3,494 文件，849,785 additions，149,386 deletions；5,166 commits；不是权利分类结果 |
| 品牌静态统计 | `python3 -I docs/rebrand/2026-11-29/inventory.py --revision ee4c766b3b37615989be8ef42a0ecc715906716a` | 退出码 0；JSON 见 `inventory.json`，固定 Git blob，不含未跟踪产物／用户数据 |
| 统计纯函数自检 | `python3 -I docs/rebrand/2026-11-29/inventory.py --self-test` | 退出码 0；覆盖目录分组、大小写、edition 词典、宣传头过滤与前 12 行范围 |
| 数字交叉核对 | Python 标准库独立校验统计总数、区域加总、W0–W10／S1 与 C1／C2 算术 | 8,401 受控文件；5,353／205,122 品牌命中；162／513 edition 命中；49–82 核心、68–116 完整；修正一次“其他区域域名文件数”为 159；S1 供给脱钩单列增加 3–6 人日 |
| migration 数量 | 固定路径 `git ls-files` 结果按扩展名分类 | 120 个受控文件 = 119 SQL + README；纠正专项粗计的“120 SQL” |
| 调用链核查 | 两项独立只读专项 + 主评估者查源码／配置 | 产品账户／OAuth／Composio／身份／数据／安装／公共包／自过滤／文档／发布；无真实联网或授权 |
| 争议证据纠正 | 实看 `keychain.rs:19–20,229–280` 和 `engine/src/server.rs:1200–1210` | bundle id 不等于 keychain service；cloud proxy 旧注释不证明现存路由；Composio 按保留改接；未相加专项重叠估算 |
| 关键引用范围 | 对十个关键路径及最大行号做文件存在与行数校验 | 通过；这不是所有行内容的自动语义验证，正文仍基于实际阅读 |
| 格式检查 | 报告 worktree `git diff --check`，并对未跟踪评估产物显式检查行尾空白与 merge 冲突标记 | 两项均通过；显式扫描覆盖尚未跟踪文件，不把空 diff 检查冒充新增文件已检查 |
| 一般许可背景 | 仅以不含项目／用户私人信息的通用词查询 Copyright Office Circular 14 与 OSI MIT 正文 | 已取得官方来源用于一般背景；项目本身仍以本地 LICENSE／Git 来源取证为限，不对授权范围与法律效力作裁决 |
| License follow-up Cargo 归档 | `python3 -I docs/rebrand/2026-11-29/check_license_followup.py --repo . --cargo /opt/homebrew/opt/rustup/bin/cargo --toolchains 1.94.0 1.98.0 --output docs/rebrand/2026-11-29/license-packaging-followup-f7bbb9c83.json` | 退出 0，8/8 case；`screenpipe-cpu-features` 与 `screenpipe-fs` 的基线／follow-up `.crate` 对比只新增与根文件一致的 `LICENSE.md`；使用现有 `~/.cargo` 缓存且 Cargo offline，不编译／发布；完整归档成员、警告、manifest 与字节比对见结果 JSON |
| License follow-up 静态检查 | 固定提交 `git grep` 搜索旧许可字段；`cargo metadata --no-deps --offline --format-version 1` 检查独立 Tauri manifest | 无残留 `SEE LICENSE IN LICENSE.md`；OCR fixture 唯一命中是样本文本；Tauri `screenpipe-app` 为 MIT、无 `license_file`、`publish=null`；未做 Cargo archive；MCP schema／测试未运行 |
| 合入后真实 Cargo 归档 | 主 checkout 以 `CARGO_TARGET_DIR` 指向临时目录，执行 `/opt/homebrew/opt/rustup/bin/cargo +1.98.0 package -p screenpipe-cpu-features --offline --no-verify` | 退出 0，6 个成员；许可证与根文件逐字节一致，SHA-256 为 `fe1c65fe3787b1b3ac9f110afc2be3374d9925c81b3b49965b166b0fdc05ccc1`；生成 manifest 含 `license-file = "LICENSE.md"`；比隔离夹具多出的文件仅为 `.cargo_vcs_info.json` |
| 主 checkout 复跑 follow-up | `python3 -I docs/rebrand/2026-11-29/check_license_followup.py --repo . --cargo /opt/homebrew/opt/rustup/bin/cargo --toolchains 1.98.0 --output /tmp/license-followup-master2.json` | 退出 0，4/4 case；固定提交结果与原双工具链证据一致 |
| 主 checkout 复跑初次许可检查 | `python3 -I docs/rebrand/2026-11-29/check_license_packaging.py --repo . --cargo /opt/homebrew/opt/rustup/bin/cargo --toolchains 1.98.0 --output /tmp/license-packaging-master2.json` | 退出 0，3 个 Cargo 对照和 2 个 npm 文本收录检查符合预期；这不是 MCP schema 或运行测试 |
| 主 checkout 复跑盘点 | `python3 -I docs/rebrand/2026-11-29/inventory.py --self-test`；`python3 -I docs/rebrand/2026-11-29/inventory.py --revision ee4c766b3b37615989be8ef42a0ecc715906716a > /tmp/rebrand-inventory-master2.json` | 均退出 0；解析 JSON 后与受控证据 `inventory.json` 逐项一致 |
| 文档提交检查 | 相对链接检查、JSON 解析、行尾空白／冲突标记／个人绝对路径扫描、`git diff --cached --check` | 检查本目录全部 14 个文件；`.gitignore` 只为本目录 Python 证据脚本新增例外，不改产品代码 |

复跑说明：上述命令从仓库根目录执行。此机器的 `cargo` 不在 PATH；直接传 `--cargo cargo` 曾因 `FileNotFoundError` 在启动前失败，改用已存在的显式入口后通过，不属于产品回归。其他机器应将 `--cargo` 替换为其 rustup Cargo 入口，并预先安装工具链及缓存所需依赖。证据中的临时目录和命令入口已做路径归一化，测试结果、归档成员与摘要值未改；日志仅移除本机 checkout 绝对路径和末尾多余空行。

## 未执行／不宣称

- 未编译、未跑产品单测或 e2e、未安装或重启录制；本轮是工作量评估，不是产品验收。
- 未做真实 OAuth／Composio 授权、provider 后台注册、token 迁移或网络抓包。
- 未访问实际 SecretStore／keychain／录制库，未验证真实大库复制和 OS 权限迁移。
- 未登录发布账号、检查远端 secrets／证书所有权、触发 workflow 或发布 npm／Registry／商店；仅按用户要求本地合入 License 切片并单独提交评估文档，未 push。
- 未为新名做商标／域名查重；没有新名也不虚构一个。
- 未逐行完审全部 8,401 文件；品牌盘点为全量静态词典扫描，行为结论限于核查调用链。
- memmy-memory 指定安装路径不存在；尝试读取失败后，仅参考用户提供的记忆索引及已有 `infra-keeps-built-in-ai.md`，并以现行源码／文档核实，不宣称加载了该缺失技能。
- 本请求环境未提供 Trace Canvas 工具；工具发现也未找到 trace_tasks／trace_log，未伪造任务记录。

## 复验范围

`inventory.py` 是新写的标准库只读脚本；执行时用 `python3 -I`，不导入或执行仓库模块。其输出固定在产品基线，报告文件自身不计入。新报告修改不会改变该基线 JSON。
