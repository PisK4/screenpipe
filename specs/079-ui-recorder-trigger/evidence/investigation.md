# 079 调查：C187 即时触发判定生产簇

基线 `b159f590631d72ba1ba8820f490dd35e833139b9`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（2404 行，blob `d13b73a0309eb5c12f3ea8e5dce15ae8e99e50cd`）。只读调查，不修改产品。

## 候选切分

第 1237-1306 行是连续生产块，边界由两个唯一锚点确定：

- 起点：`/// Marker for legacy trigger-side gates. Key and clipboard events are`（1237 行）
- 终点：`#[cfg(test)]\nfn capture_trigger_kind(`（1307 行）

块内依次为：

| 项 | 行 | 依赖 |
|---|---|---|
| `TriggerGates` 文档 + `#[derive(Debug, Clone, Copy, Default)] struct TriggerGates;` | 1237-1242 | 无 |
| `event_target_point` | 1244-1246 | `InsertUiEvent` |
| `capture_trigger_kind_with_ignored` 文档 + 函数 | 1248-1306 | `InsertUiEvent`、`TriggerGates`、函数内 `crate::event_driven_capture::CaptureTrigger`、`screenpipe_db::UiEventType` |

块后紧接 `#[cfg(test)] fn capture_trigger_kind`，属于测试包装，不是生产簇；其后再接三个测试模块。

## 父文件保留与调用点

- 热循环 845 行 `let trigger_gates = TriggerGates;`，940 行调用 `capture_trigger_kind_with_ignored(&db_event, is_ignored, trigger_gates)`；调用顺序与参数不变。
- `#[cfg(test)] fn capture_trigger_kind`（1307-1329 行）留在父文件：它先对忽略模式做 `window_pattern::matches_any`，再调用迁出函数；20 项 `capture_trigger_kind_tests` 通过 `use super::*` 使用它。
- `event_batch_tests`（15）与 `tests`（17）不调用触发判定；只有 `capture_trigger_kind_tests` 间接覆盖迁出函数。
- `WindowPattern`/`window_pattern` 还被父生产（654、663、873）使用，import 保留；`InsertUiEvent` 被 `EventBatch`、flush 与热循环使用，父 import 保留。
- 父文件 `ScrollBurstTracker` import 保留（父热循环直接使用），子模块文档链接通过 `super::scroll_burst::ScrollBurstTracker` 解析。

## 跨文件引用

`git grep -E` 对 `TriggerGates|capture_trigger_kind_with_ignored|event_target_point|capture_trigger_kind` 检索 `*.rs`：仅 `ui_recorder.rs`（以及本片新建子文件在冻结后才会出现）。`event_driven_capture.rs` 只定义 `CaptureTrigger`，不引用这些名字。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 项数 |
|---|---|
| `ui_recorder::event_batch_tests` | 15 |
| `ui_recorder::capture_trigger_kind_tests` | 20 |
| `ui_recorder::tests` | 17 |
| `ui_recorder::scroll_burst::scroll_burst_tests`（`scroll_burst.rs`，本片不改） | 13 |
| 合计 | 65；0 ignored |

测试全部留在原位，迁移前后全名与结果必须完全一致。

## 可见性、导入与文档结论

- 子模块私有；2 处 `pub(super)`：`TriggerGates` 与 `capture_trigger_kind_with_ignored`；`event_target_point` 保持私有。
- 子 imports：`use screenpipe_db::InsertUiEvent;`；`CaptureTrigger` 与 `UiEventType` 的完全限定路径随原文迁移。
- 父接线：空行 + `mod trigger;` + `use trigger::{capture_trigger_kind_with_ignored, TriggerGates};`，插在 `scroll_burst` use 块后。
- 迁出文档中的 `[`ScrollBurstTracker`]` 机械改为 `[`ScrollBurstTracker`](super::scroll_burst::ScrollBurstTracker)`；不改文案。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证 import/可见性目标可编译且 65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未产生真实 UI 事件/截图/数据库写入。