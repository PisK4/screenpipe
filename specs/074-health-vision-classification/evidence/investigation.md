# 074 调查证据：vision 健康分类职责

日期：2026-11-27。调查基线：本地 `Master-2@e697cd4b2c82504ccc96da8140691dae69318646`（C175 候选文件 blob `fd9bf29432bcd24708daa51216c29031b6c1abf8`，3627 行 / 148374 字节）。只读源码、Git 与静态测试清单；未启动真实 App/engine 服务。

## 文件职责

`crates/screenpipe-engine/src/routes/health.rs` 是 `/health` 路由的组合点，混有以下互不共享 helper 的职责：

1. 健康缓存与 single-flight 刷新（`HEALTH_CACHE`、`HEALTH_REFRESH`、`cached_health_or_refresh`）。
2. 音频积压/转录进度与设备状态分类（`audio_backlog_is_stalled`、`classify_audio_status`、`capture_status`、timeout 关联）。
3. 响应结构（`HealthCheckResponse`、`CaptureStatusInfo`、`PipelineHealthInfo`、`AudioPipelineHealthInfo` 等）与 handler（`health_check`、`health_check_inner`、`add_health_reasons`、metrics/monitor handlers）。
4. **vision 健康分类簇**：vision 持久化停摆谓词、停摆原因归因、`VisionReason` 判定/文案与对应测试（本次切片）。
5. 音频对账 backlog 查询与纯展示 helper（`get_audio_reconciliation_backlog`、`transcription_mode_label`、`ocr_cache_hit_rate`）。

## 本切片的生产范围

连续区域一（100-153 行）：`vision_persistence_stalled` 与 `#[cfg(test)] mod persistence_startup_regression`（3 项测试）。

连续区域二（171-445 行）：

- `VisionStallCause`（`SilentLoss` / `CapturePaused` / `DbWritesNotLanding`）与 `detail`；
- `CAPTURE_BACKEND_FALLBACK_RECENT_SECS`、`VISION_DB_SLOW_MS`、`NO_VISION_STALL`、`VISION_STALL_CAUSE`；
- `current_vision_stall_cause`、`classify_vision_stall`；
- `VisionReason`（10 个 variant）与 `as_str`/`is_fault`/`instruction`；
- `#[cfg(test)] classify_vision_reason`、`classify_vision_reason_with_ocr`。

测试范围（2345-2704 行）：`vision_stall_classification_tests`（7 项）与 `vision_reason_tests`（12 项）。合计迁移 22 项测试，父文件保留 `mod tests` 的 37 项；当前 health 过滤集合共 59 项，0 ignored。

## interface 与 caller

| 项 | 可见性（迁移前） | 使用者 |
|---|---|---|
| `vision_persistence_stalled` | 私有 fn | `health_check_inner`(1398)、`persistence_startup_regression` 测试 |
| `classify_vision_stall` | `pub(crate)` | `health_check_inner`(1424)、`vision_stall_classification_tests` |
| `VisionStallCause::{detail, variants}` | `pub(crate) enum` | `health_check_inner`(1478-1482, 1839)、测试 |
| `current_vision_stall_cause` | 私有 fn | `health_check_inner`(1838)、测试 |
| `VISION_STALL_CAUSE` / `NO_VISION_STALL` | 私有 static/const | `health_check_inner`(1419/1435)、测试 |
| `classify_vision_reason_with_ocr` | `pub(crate)` fn | `health_check_inner`(1581)、`vision_reason_tests` |
| `classify_vision_reason` | `#[cfg(test)] pub(crate)` | `vision_reason_tests` |
| `VisionReason::{as_str,is_fault,instruction}` | `pub(crate) enum` | `get_verbose_instructions`(2246)、handler 响应、测试 |
| `get_verbose_instructions` | `pub(crate)` fn | `health_check_inner`(1891)、`vision_reason_tests` |

全仓 `git grep`（基线）只命中本文件与 `crates/screenpipe-engine/src/vision_manager/watchdog.rs`。后者有一个同名的**独立** `classify_vision_stall`（watchdog 配置判定），不属于本簇、不共享类型，保持不动。`routes/mod.rs` 只声明 `pub mod health;`；`routes/vision.rs` 是无关的 `/vision` 路由。

父文件对静态槽的使用只有两处写入：清空（`VISION_STALL_CAUSE.store(NO_VISION_STALL, …)`）与记录分类（`…store(cause as u8, …)`）。因此切片把槽的编码/哨兵留在新模块内，对父模块只暴露 `set_vision_stall_cause(Option<VisionStallCause>)` 与既有 getter，不把 `AtomicU8`/哨兵泄漏给父模块。

## deletion test

删掉本簇后，父文件仍要保留 handler 调用点，但停摆原因字符串、分类顺序、reason 文案与权限例外会散落在 `health_check_inner`、`add_health_reasons`、`get_verbose_instructions` 与测试之间；复杂度不会消失，只会回到大文件。迁入私有 `routes/health/vision.rs` 后，调用方仍只跨一个小接口，22 项行为合同随实现同址，符合 Locality/Depth 收益。

## 为什么这是纯搬运

- 不改 `health_check_inner` 的判定顺序、阈值、字符串、响应字段或 `get_verbose_instructions` 的音频分支。
- 不改 `VisionReason` 的 wire 名、fault 集合、instruction 文案与顺序。
- 不改 `VISION_STALL_CAUSE` 的 `Relaxed` 语义、哨兵值与分类规则。
- 不新增依赖、trait、wrapper、配置或测试；除把两个函数改为 `pub(super)` 与新增一个 `pub(super)` setter 外，不扩大可见性。
- 22 项测试整簇搬移、同名同结果，只改变模块路径前缀。

## 未取证与风险

- 未启动真实 engine/App、真实 `/health` HTTP 轮询、真实 ScreenCaptureKit/TCC/显示休眠或真实数据库；22 项测试是纯参数化/静态槽测试。
- 未覆盖 Windows/Linux、真实网络/端口、性能/RSS、打包或完整隐私链。
- 父文件其余 37 项测试与音频/缓存职责不在本片，保持原位；C175 的完整候选不因本片关闭。