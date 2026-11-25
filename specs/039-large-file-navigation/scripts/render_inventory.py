# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""把 039 的机器分类账渲染为可阅读清单；不读取工作树产品源码。"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
data = json.loads((ROOT / "evidence/inventory.json").read_text())
history_path = ROOT / "evidence/history.json"
history = json.loads(history_path.read_text()) if history_path.exists() else None
selection_path = ROOT / "evidence/selection.json"
selection = json.loads(selection_path.read_text()) if selection_path.exists() else []
selected = {r["path"]: r for r in selection}


def test_note(row):
    value = row["tests"]
    if value["lines"] is None:
        return "内嵌未识别/未知；总行非净逻辑"
    ranges = ",".join(f"{a}–{b}" for a,b in value["ranges"]) or "未识别严格 cfg(test) item"
    return f"测试≈{value['lines']}；非已识别测试≈{row['lines']-value['lines']}；区间 {ranges}；词法近似"


def group(path):
    parts = path.split("/")
    if path.startswith("apps/screenpipe-app-tauri/src-tauri/"):
        return "桌面原生/" + (parts[4] if len(parts)>4 else parts[-1])
    if parts[0] == "apps":
        return "桌面UI/" + "/".join(parts[2:4])
    if parts[0] in ("crates", "packages"):
        return parts[1] + "/" + "/".join(parts[3:-1])
    return "/".join(parts[:-1])


def candidates_table():
    out = ["| 基线路径 | module / 职责线索 | 总行数 | 测试统计与精度 | 200提交触碰 | 分类依据 | 深入状态 / 未知项 |", "|---|---|---:|---|---:|---|---|"]
    for row in data["rows"]:
        if row["category"] != "production" or row["lines"] <= 800:
            continue
        path = row["path"]
        item = selected.get(path)
        status = f"{item['id']}：{item['tier']}层，见深入地图；仅静态证据" if item else "待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认"
        heat = history["counts"].get(path,0) if history else "待 T005"
        out.append(f"| `{path}` | {group(path)} | {row['lines']} | {test_note(row)} | {heat} | 第一方 implementation/脚本，非已证排除类别 | {status} |")
    return "\n".join(out)


lines = ["# 039 基线分类账与轻量清单", "", f"基线：`{data['baseline']}`；tree：`{data['tree']}`。方法与完整命令见 [method.md](method.md)。本文件是中间证据；正式地图在 [research.md](../research.md)。", "", "## 互斥合计", "", "| 主类别 | 源码型路径数 | 生产入选 | 排除 | 待核 |", "|---|---:|---:|---:|---:|"]
for cat in ("vendor","generated","locale","fixture-example","test","docs-agent","production","unknown"):
    n = data["counts"].get(cat,0)
    lines.append(f"| {cat} | {n} | {n if cat=='production' else 0} | {0 if cat in ('production','unknown') else n} | {n if cat=='unknown' else 0} |")
lines += ["",f"受管 tree 共 {data['tracked']} 路径；源码型 {len(data['rows'])}，非源码 {sum(data['non_source_counts'].values())}；互斥合计 {sum(data['counts'].values())}，路径唯一。读取失败/非法 UTF-8/二进制源码候选：{sum(r['error'] is not None for r in data['rows'])}；待核分类 {data['counts'].get('unknown',0)}。", "", "## 严格 >800 生产文件", "", candidates_table(), "", "## 独立测试单列", ""]
tests = [r for r in data["rows"] if r["category"]=="test"]
lines += [f"独立测试/eval/harness 共 {len(tests)} 文件、{sum(r['lines'] for r in tests)} 物理行，其中严格 >800 为 {sum(r['lines']>800 for r in tests)} 文件。样例/fixture 按优先级另计，不混入该测试分母。所有产品测试均已定位未运行。", "", "| >800 独立测试路径 | 总行数 |", "|---|---:|"]
for r in tests:
    if r["lines"]>800: lines.append(f"| `{r['path']}` | {r['lines']} |")
if history:
    commits=history["commits"]
    lines += ["", "## 热度窗口", "", f"最近 {len(commits)} 个非 merge 提交，最新 `{commits[0]}`，最旧 `{commits[-1]}`。一次批量日志原文见 [history.numstat](history.numstat)，解析后路径计数见 [history.json](history.json)。路径触碰不继承改名前历史，不是缺陷率。"]
lines += ["", "## 逐路径主分类账", "", "完整机器记录含 blob id、读取错误与 Rust 区间，见 [inventory.json](inventory.json)。下表每条源码型路径恰好一次，顺序与 Git tree 一致；同类路径遵循 method 的已核用途规则。", "", "| 基线路径 | 主类别 | 总行数 | 分类依据 |", "|---|---|---:|---|"]
for r in data["rows"]:
    lines.append(f"| `{r['path']}` | {r['category']} | {r['lines']} | {r['reason']} |")
(ROOT / "evidence/inventory.md").write_text("\n".join(lines)+"\n")
(ROOT / "evidence/candidates.md").write_text(candidates_table()+"\n")
print(f"rendered {len(data['rows'])} ledger rows; {sum(r['category']=='production' and r['lines']>800 for r in data['rows'])} candidates")
