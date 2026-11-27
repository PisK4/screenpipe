# 084 调查：C187 配置生产簇

基线 `f8f9d8e3f6e720cf69f01c163a27c9193f52e099`，源 `crates/screenpipe-engine/src/ui_recorder.rs`（1778 行，blob `7e4241bda40d9f28bd91c8590b197a03dd55eec9`）。只读调查，不修改产品。

## 候选切分

两段连续文本：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A | 46-198 | `UiRecorderConfig` 文档/struct（29 字段）、`impl Default`、`impl UiRecorderConfig::to_ui_config`、行尾空行（153 行） | `/// Configuration for UI event capture` / `/// Coarse-grained UI-recorder state` |
| B | 1508-1561 | 父 `tests` 开头 4 项配置测试与分隔空行（54 行） | `    #[test]\n    fn window_focus_capture_is_always_enabled()` / `    #[test]\n    fn test_stop_flag_sets_on_stop()` 前 |

A 前接 `SCROLL_CAPTURE_SETTLE_DELAY` 常量与空行；A 后接 `UiRecorderMode` 文档。B 前接 `mod tests { use super::*; }`，B 后接 `test_stop_flag_sets_on_stop`。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| `UiRecorderConfig`/`Default`/`to_ui_config` | `screenpipe_a11y::{ExtractionThreadPriority, UiCaptureConfig}`、`std::sync::Arc` | 父热循环参数与 `config.to_ui_config()`（447）；`recording_config.rs`/`cli/mod.rs` struct literal；`lib.rs` 重导出 |
| 4 项配置测试 | 仅 `UiRecorderConfig` 与其转换结果 | 无其他测试引用配置字段/默认值 |

配置区不依赖 `DomainRule`/`UrlRule`/`WindowPattern`；三者仍被父热循环的 URL 过滤、忽略窗口匹配使用，import 不收缩。迁移后父生产不再使用 `ExtractionThreadPriority`/`UiCaptureConfig`，`screenpipe_a11y` import 必须收缩为仅 `UiRecorder`。

## 跨文件引用

`git grep -n UiRecorderConfig -- '*.rs'` 在 `crates/` 命中：`ui_recorder.rs`（本片源）、`recording_config.rs`（450-456 `to_ui_recorder_config` 构造）、`cli/mod.rs`（1124-1129 同构构造）、`lib.rs`（121 重导出）、`screenpipe-config/src/recording.rs`（594 注释）。父 `pub use` 保持 `crate::ui_recorder::UiRecorderConfig` 后这些路径与产品字节不变。无 TS 绑定直接引用。

## 测试覆盖合同

`ui_recorder::` 过滤集合：

| 模块 | 迁移前 | 迁移后 |
|---|---|---|
| `ui_recorder::event_batch_tests` | 15 | 15 |
| `ui_recorder::capture_trigger_kind_tests` | 20 | 20 |
| `ui_recorder::tests` | 17 | 10 |
| `ui_recorder::config::tests` | — | 4（原名多一层前缀） |
| `ui_recorder::tree_walker::tests` | 3 | 3 |
| `ui_recorder::scroll_burst::scroll_burst_tests`（本片不改） | 13 | 13 |
| 合计 | 65；0 ignored | 65；0 ignored |

迁移的 4 项：

- `ui_recorder::tests::window_focus_capture_is_always_enabled` → `ui_recorder::config::tests::...`
- `ui_recorder::tests::tree_walks_disabled_by_default_through_to_ui_config` → 同上
- `ui_recorder::tests::clipboard_trigger_detection_does_not_require_clipboard_storage` → 同上
- `ui_recorder::tests::to_ui_config_refreshes_filter_caches` → 同上

其余 61 项全名不变。测试正文、断言与顺序逐字迁移，不新增/删除/改写。

## 可见性与文档结论

- 子模块私有；`UiRecorderConfig`、`Default`、`to_ui_config` 保持 `pub`；零 `pub(super)`/`pub(crate)`；父无 getter/wrapper。
- 父接线：`mod config;` + `pub use config::UiRecorderConfig;`，插在 `use crate::frame_linker_actor::...` 后、`mod scroll_burst;` 前。
- 子 imports：`use screenpipe_a11y::{ExtractionThreadPriority, UiCaptureConfig};`、`use std::sync::Arc;`。
- 子文件头沿用既有私有模块格式；模块文档一行中文；配置区与测试正文不改一字。
- 不改文档文字，不新增/删除注释；字段顺序与 derive 保持原样。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证父 `pub use` 路径、子模块编译与 65 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未验证采集权限/事件、Windows/Linux 默认差异、性能/RSS。