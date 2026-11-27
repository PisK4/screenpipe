# R10 Browser registry 局部调查

- **日期**：2026-11-28
- **基线**：`911478863fe791418d4141cbb17eb13b98f7b4f7`（125 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，3338 行。
- **范围**：R10 第十三个局部切片，仅 Browser registry；不关闭 R10 或 SDD 039。

## 块、引用与可见性

682–1075 共 394 行，含分区注释、13 个顶层符号及尾空行；1076 是父 router。全文盘点命令：

```text
rg -n --glob '*.rs' '\b(format_browser_description|BrowserEvalBody|list_browsers|browser_get_status|BrowserNavigateBody|browser_run_navigate|SNAPSHOT_SCRIPT|browser_run_snapshot|ACT_ACTIONS|browser_act_script|BrowserActBody|browser_run_act|browser_run_eval)\b' crates apps
```

除父文件外无这些 13 个符号的直接引用；同名 browser 类型在 connect crate 与其他 routes 的定义/引用不属于本块。

| 符号 | 基线行 | 块外引用 | 目标 |
|---|---|---|---|
| `format_browser_description` | 694 | 576、605；测试 2704、2716、2725、3005 | `pub(super)`，父生产导入 |
| `BrowserEvalBody` | 707 | 无直接构造；父 router handler 签名必需 | `pub(super)` 类型，字段私有 |
| `list_browsers` | 718 | router 1102 | `pub(super)` |
| `browser_get_status` | 731 | router 1103 | `pub(super)` |
| `BrowserNavigateBody` | 768 | 无直接构造；父 router handler 签名必需 | `pub(super)` 类型，字段私有 |
| `browser_run_navigate` | 778 | router 1104 | `pub(super)` |
| `SNAPSHOT_SCRIPT` | 847 | 父测试 2863–2960 | `pub(super)`，父 tests-only 导入 |
| `browser_run_snapshot` | 852 | router 1105 | `pub(super)` |
| `ACT_ACTIONS` | 890 | 无；仅块内 934、939 | 私有 |
| `browser_act_script` | 900 | 父测试 2967、2980、2991；块内 970 | `pub(super)`，父 tests-only 导入 |
| `BrowserActBody` | 911 | 无直接构造；父 router handler 签名必需 | `pub(super)` 类型，字段私有 |
| `browser_run_act` | 927 | router 1106 | `pub(super)` |
| `browser_run_eval` | 1019 | router 1107 | `pub(super)` |

三种请求体须随 handler 提升为父可见，沿用已验证的 125 先例；不新增 `allow` 压制可见性问题。9 个函数/常量加 3 个类型，共 12 处改写。

## 导入和 caller

父级第 30 行从三类型组导入改为仅导入 `BrowserRegistry`；`BrowserSummary`（722）与 `EvalError`（824–1070）只用于迁移块，移到子级显式导入。父测试 3045、3064 使用 `EvalError` 全限定路径，不依赖父导入。`BrowserRegistry` 的 state、router 与测试继续留父级。

`HeaderMap` 在父测试 2821 和既有 `browser_pairing.rs` sibling 中仍使用，保留；其他 State/Path/StatusCode/Json/Deserialize/json/Value/ConnectionsState 由 `use super::*` 取得。既有 sibling 模块已有同样的父导入经 glob 使用形状。

`lib.rs` 无 crate 级 lint 属性；root/crate Cargo.toml 无 warnings deny，`.cargo/config.toml` 的 rustflags 未设置 `-D warnings`；CI 搜索只发现 sqlite-chaos 对旧 warnings 的说明。本片不靠容忍新 warning 验收，不改 lint 设置。

## 脚本路径例外

原两处为 `include_str!("browser_scripts/snapshot.js")`（847）、`include_str!("browser_scripts/act.js")`（906）。Rust 相对当前源文件解析；新子文件需变为 `include_str!("../browser_scripts/snapshot.js")` 和 `include_str!("../browser_scripts/act.js")`。两个 JS 保持 `src/browser_scripts/` 原位、原字节。runner 分别断言两种相对路径解析到同一文件并固定哈希；逆向断言明确撤销这两处改写。

## 接线与行数

在现有私有子模块接线之后追加：

```rust
mod browser_registry;
use browser_registry::{
    browser_get_status, browser_run_act, browser_run_eval, browser_run_navigate,
    browser_run_snapshot, format_browser_description, list_browsers,
};
#[cfg(test)]
use browser_registry::{browser_act_script, SNAPSHOT_SCRIPT};

```

净增 8 行；3338 − 394 + 8 = 2952 行。子文件含标准 header 4 行、`use super::*` 2 行、类型导入与空行 2 行、去掉尾空行的正文 393 行，共 401 行。先前单行导入估算得到 2949；正式合同固定上述 8 行形状后校准为 2952，不使用旧估算。

## 验证与限制

四个父级测试模块共 99 项，0 ignored，名称沿用 125 冻结名单；父级 tests 正文与模块路径不移动。description、snapshot、act 测试检查说明/脚本字符串，navigate 测试只调用 URL parser；browser eval owner 测试用合成 browser。只用编译检查、原文/可逆合同和这 99 项回归证明结构保持；不声称 JS DOM、六路由完整行为或真实浏览器已验证。

使用已有 offline target、ORT cache、sccache、临时 HOME/TMPDIR/data 与 Seatbelt（禁外网，允许 loopback mock/sccache），不读取真实活动、录制、凭据或 Keychains，不启动 App、真实浏览器或外部服务。旧 slice evidence 与依赖文件固定不改。
