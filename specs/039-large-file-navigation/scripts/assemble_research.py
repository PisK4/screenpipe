# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""将已经完成的 039 证据汇成独立 Markdown 地图，不生成 HTML。"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
data = json.loads((ROOT / "evidence/inventory.json").read_text())
history = json.loads((ROOT / "evidence/history.json").read_text())
selection = json.loads((ROOT / "evidence/selection.json").read_text())
rows = {r["path"]: r for r in data["rows"]}
EXECUTION_BASE = "e7203685b6f933116be7a5f9f825b653c775f163"
assert len(selection) == 20 and all(rows[r["path"]]["category"] == "production" for r in selection)
accepted = "--accepted" in sys.argv
status = "已完成静态研究验收；产品运行检查未执行" if accepted else "待验收（T015–T017 未全部通过）"
report = f"""# 大文件职责地图与可导航性规划

**状态：{status}**

## 先看结论

本轮不是拆代码，而是固定基线的可复验职责地图。**240 个严格 >800 行生产文件**全部进入轻量清单；**20 个主文件**完成有界静态取证，**220 个明确待调查**，不宣称全仓已深读。

- **可优先评审**：R16 共享 workflow UI、R09 连接面板、R08 前端设置，再考虑 R13 的一个 IPC 小域和 R10 的一个连接路由域。保持已有 interface 的内部文件化即可改善定位，不先发明新抽象。
- **先补合同再切**：MCP、search、Pipe/Agent、SDK。权限、queue、数据目录与过滤含未确认语义，不在纯移动中顺手统一。
- **高风险延后**：设置耐久恢复、健康轮询、音频、AX/隐私截图、采集 loop、单 writer。近期热度 0 不代表无风险，7/8 次触碰也不自动意味着先改。
- **明确保持**：R17 家族 parser、R18 脱敏 pipeline、R19 凭据 store。大不等于 interface 浅；删除它们会让复杂规则回流多个 caller。
- **约600行只是软目标**。每个预计 >800 的被评估文件都有职责、保留理由和代价；不迁测试造瘦身。建议路径未创建，产品行为零变化。
- B01–B11 全为源码线索，无产品合成复现或运行复现。结构与行为分开；**用户尚未选择源码首批**，本轮不自动进入改码。

## 版本、范围与复验入口

- 固定研究 B：`{data['baseline']}`；tree：`{data['tree']}`。源码路径/行号/热度均属 B。
- 执行分支按用户授权 rebase 到 `{EXECUTION_BASE}`，不混用其内容。7项已提交主线漂移见 [acceptance.md](acceptance.md)，其中 App pi 的 BYOK 修复须在未来切片重新核对。
- Git 2.55.0 / Python 3.14.7 / ripgrep 15.2.0，离线读取 Git 对象；没有产品构建/测试、真实采集、用户数据、凭据或模型请求，无 HTML。
- 复验命令和口径完整附在文末；原始账在 [inventory.json](evidence/inventory.json)，逐路径可读账在 [inventory.md](evidence/inventory.md)，实际命令/符号/退出状态在 [source-evidence.json](evidence/source-evidence.json)，实际验收在 [acceptance.md](acceptance.md)。本文件自身包含完整轻量清单、20条深入记录、布局、例外、行为项与排序，不以链接代替地图。
- 用户授权先完成研究再统一本地 commit 一次；不 push、merge、发布。

## 覆盖与互斥分类

| 主类别 | 源码型路径 | 纳入第一方生产 | 排除出生产 | 待核 |
|---|---:|---:|---:|---:|
"""
for category in ("vendor", "generated", "locale", "fixture-example", "test", "docs-agent", "production", "unknown"):
    n = data["counts"].get(category, 0)
    report += f"| {category} | {n} | {n if category=='production' else 0} | {0 if category in ('production','unknown') else n} | {n if category=='unknown' else 0} |\n"
tests = [r for r in data["rows"] if r["category"] == "test"]
report += f"""
受管路径 {data['tracked']} = 源码型 {len(rows)} + 非源码 {sum(data['non_source_counts'].values())}；源码型互斥计数之和 {sum(data['counts'].values())}，每路径唯一。读取失败/非文本源码/未知分类均0。`src-tauri`纳入；`.d.ts`按正面生成证据区分，browser mock/eval/fixture不冒充生产。完整后缀、无后缀脚本与人工纠正见文末方法。

独立测试/eval/harness共{len(tests)}文件、{sum(r['lines'] for r in tests)}物理行，严格>800为{sum(r['lines']>800 for r in tests)}项；不和production/Rust内嵌测试混算。fixture-example优先单列，非测试数字不是净逻辑行。

热度为B可达最近{len(history['commits'])}个非merge提交，最新`{history['commits'][0]}`、最旧`{history['commits'][-1]}`；一次批量numstat计不同提交触碰，改名不继承旧路径热度，不是缺陷率。

## 完整 >800 生产轻量清单

测试范围是词法近似，非Rust未识别内嵌测试标未知；非已识别测试部分不叫净生产逻辑。未深入项只是待调查，不因体量推定缺陷。

"""
report += (ROOT / "evidence/candidates.md").read_text()
report += "\n## >800 独立测试单列\n\n| 路径 | 物理总行数 |\n|---|---:|\n"
for row in tests:
    if row["lines"] > 800:
        report += f"| `{row['path']}` | {row['lines']} |\n"
report += "\n## 深入名单总览\n\n| 编号 | 主文件 | 分层/职责群 | 总行/测试估计 | 热度 | 入选证据 |\n|---|---|---|---|---:|---|\n"
for item in selection:
    row = rows[item["path"]]
    count = row["tests"]["lines"]
    report += f"| {item['id']} | `{item['path']}` | {item['tier']} / {item['group']} | {row['lines']} / {count if count is not None else '未知'} | {history['counts'].get(item['path'],0)} | {item['reason']} |\n"
notes = (ROOT / "evidence/review-notes.md").read_text().replace("# 039 深入取证笔记", "## 深入地图、建议布局与排序", 1)
for before, after in (("(selection.json)", "(evidence/selection.json)"), ("(source-evidence.json)", "(evidence/source-evidence.json)"), ("(../scripts/", "(scripts/")):
    notes = notes.replace(before, after)
report += "\n" + notes
method = (ROOT / "evidence/method.md").read_text().replace("# 039 固定基线研究方法", "## 附录：完整复验方法与口径变更", 1).replace("(../scripts/", "(scripts/")
report += "\n" + method
report += "\n## 交付与后续决策\n\n本研究只交付规划快照。最终静态验收的命令、哈希、引用/表格/相对链接/范围检查与FR/SC逐项结果见[acceptance.md](acceptance.md)，自动复验摘要见[validation.json](evidence/validation.json)；产品测试未运行不是passed。下一步由用户评审地图选择首批，然后另立有界源码规格，固定新基线、公共合同、恢复边界和本地eval。本轮不自动开始重构，不建立持续导航/行数门禁。\n"
(ROOT / "research.md").write_text(report)
print(f"assembled research.md: {len(report.splitlines())} lines, {len(report.encode())} bytes; {status}")
