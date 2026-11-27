# 101 调查：数据库帧读侧与时间戳职责边界（C140 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@2cdba0a0f12ae3af3db167c1e642fd52dfba61f9`（100 登记后）；`crates/screenpipe-db/src/db/search.rs` 327 行，blob `9763ec5a4e5453066514719a2a1a0bed3f6e0d41`，SHA256 `19077ee24c3b05ba07c95663634f772f7a00a54866bfd0ea5a4985510962c3f4`。
- 050/096/097/098/099/100 已分别交付帧媒体定位、音频搜索、OCR 搜索、计数、投影分发与相关标签；本片处理余下四个公开读方法。

## 本次边界

`search.rs` 中部连续块（228–324 行，97 行）：

- `get_frame_ocr_text_json`：storage 已配置时经 `frame_payloads(Projection::Detail)` 取 `text_json`；否则查 `frames.text_json`；外包 `consistent_read`。
- `get_frame_accessibility_data`：storage 路径用 `Projection::All` 返回 `(accessibility_text, accessibility_tree_json)`；否则单行 SQL，缺行返回 `(None, None)`。
- `get_frame_text_positions`：调用同块 `get_frame_ocr_text_json`，把 `text_json` 解析为 `Vec<OcrTextBlock>` 后经 `parse_all_text_positions` 生成 `Vec<TextPosition>`；解析失败降级为空块。
- `get_latest_timestamps`：分别查 `frames` 与 `audio_chunks` 的最新非空 timestamp，返回 `(frame, audio, None)`。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `screenpipe-engine/src/routes/frames/data.rs` | `get_frame_ocr_text_json`、`get_frame_accessibility_data` | 方法仍 `pub`，路径不变 |
| `screenpipe-engine/src/routes/frames/context.rs` | `get_frame_accessibility_data`、`get_frame_text_positions` | 同上 |
| `screenpipe-engine/src/routes/frames/ocr.rs` | `get_frame_text_positions`、`get_frame_accessibility_data` | 同上 |
| `screenpipe-capture/src/paired_capture.rs` | `get_frame_accessibility_data`（测试） | 同上 |
| `tests/memory_pressure_test.rs` | `get_frame_ocr_text_json`、`get_frame_accessibility_data`（ignored 压力测试） | 不运行，不改 |
| `get_latest_timestamps` | 仓库内无调用者 | 保持 `pub` |

## import 与路径

- `search.rs` 顶部只有 `use super::*;` 与五个 `mod`；子模块同样以 `use super::*;` 取得 `serde_json`、`sqlx`、`DateTime`、`Utc`、`TextPosition`、`OcrTextBlock`、`parse_all_text_positions` 与 `DatabaseManager`。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 私有字段与方法；`consistent_read`、`frame_payloads`、`acquire_read` 均保持原可见性。
- 四个方法全部已是 `pub`，父模块不调用任何一个，因此**零正文调整、零可见性调整**；父级新增 `mod frame_reads;`，不新增 `pub use`。
- 迁移块位于 impl 中部、前后均为已迁出的相邻职责，无前后交叉引用；块内第三个方法调用第一个方法，仍在同一 impl。

## 同组验证

`crates/screenpipe-db/tests/db.rs` 集成测试二进制（临时 SQLite，无模型/网络）：

- 42 项声明、42 常规、0 ignored；该二进制不直接调用这四个方法，作为同文件回归基线。
- 直接覆盖在 engine 路由测试（lib 单测）与 `memory_pressure_test` ignored 压力测试中，本 runner 不运行。
- 命令 `cargo test --offline --locked -p screenpipe-db --test db -- --test-threads=1`。

## 边界结论

零产品交叉：被迁块只依赖 `use super::*` 带入的既有名字与 `DatabaseManager` 既有方法；父文件只保留四个公开检索入口与 `mod` 声明（230 行）；`db/mod.rs`、其他子模块、storage、engine/capture 调用方与 SQL 均不改。迁移后子文件 105 行；撤销 `mod frame_reads;` 并合回块可逐字节还原基线。
