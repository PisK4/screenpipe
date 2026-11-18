<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: 后台资源只读诊断计数

**输入**：[spec.md](spec.md)、[plan.md](plan.md)  
**基线**：`ef68cc116e842bf1513685231f5ffdcc05c2d0a7`

- [x] **T1**（FR-002）`hot_frame_cache.rs`：新增 `HotFrameCacheStats`、`stats_uncached()`、15s memo 的 `stats()`；`new()` 初始化 memo 字段；补 3 个单元测试（计数/不泄露正文/memo）。
- [x] **T2**（FR-004）`screenshot_privacy.rs`：新增 `ScreenshotRenderStats` 与 `screenshot_render_stats()`；macOS 转发，非 macOS 返回零。
- [x] **T3**（FR-004）`screenshot_privacy/macos.rs`：新增 14 个 `AtomicU64`、`render_stats()`、克隆/字节辅助函数与全部埋点（prepare、publish、probe/capture render、render 总计、base 复制、coverage、restore 分支与克隆、采样字节）。
- [x] **T4**（FR-004）`macos.rs` 测试：`render_counters_account_for_composition_allocations`，差值下界断言；保留既有像素断言。
- [x] **T5**（FR-003）`screenpipe-db/src/db/setup.rs`：新增 `pool_limits() -> (u32, u32)`。
- [x] **T6**（FR-001/FR-003/FR-005/FR-006）`routes/diagnostics.rs` 新文件 + `routes/mod.rs` + `server.rs` 注册；响应含五组字段；PRAGMA 300ms best-effort；不加 `#[oasgen]`、不进 search-only/auth 豁免。
- [x] **T7**（SC-001/SC-003）`endpoint_test.rs` 新增 `diagnostics_resources_reports_shapes`；运行全部定向 check/test 与 `cargo fmt --check`，结果写入 [acceptance.md](acceptance.md)。

## 边界

- 不改录制、隐私、写入、查询、缓存淘汰、连接池配置。
- 不构建/安装/重启 App；测量为后续独立确认。
