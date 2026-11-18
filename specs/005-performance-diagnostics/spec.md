<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Spec: 后台资源只读诊断计数

**分支**：`feature/performance-diagnostics`  
**源码基线**：`ef68cc116e842bf1513685231f5ffdcc05c2d0a7`（`Master-2`）  
**日期**：2026-11-18  
**状态**：已批准实施（仅观测切片）

## 背景

`specs/004-performance-research`（research worktree，未提交）完成了报告核验与候选清单，但"当天缓存、数据库连接、截图合成复制实际占多少"只能靠运行时计数回答。本规格只补三组只读计数，不优化、不调参。

## 目标

新增只读 `GET /diagnostics/resources`，一次采样回答：

1. 当天帧/转写热缓存保留多少条、估算多少字节。
2. 数据库读/写池实际开了多少连接、配置上限多少、每连接 `cache_size` 配置值。
3. 截图合成路径累计发生多少次 prepare/render、整图复制、restore/coverage 采样与深拷贝。

## 非目标

- 不改变录制、隐私遮罩、写入、查询、缓存淘汰或连接池行为。
- 不缩减缓存、不降帧率、不改 retention、不新增 DB writer。
- 不记录窗口标题、转写、路径或屏幕内容；只记录数值。
- 不加入 OpenAPI、search-only 白名单或 API auth 豁免。
- 不做实际 malloc 归属、SQLite page cache 实际用量、per-monitor 拆分（保持 blocked）。

## 用户故事

1. 作为性能调查者，我能在不重启、不改变负载的情况下轮询该端点，得到三组累计计数。
2. 作为评审者，我能从代码看到计数只做 `Relaxed` 原子累加与只读扫描，不改变任何控制流。
3. 作为隐私负责人，我能确认响应与日志不含任何用户内容。

## 功能需求

- **FR-001**：`GET /diagnostics/resources` 返回 `schema_version`、`generated_at`、`hot_cache`、`db`、`screenshot` 五组字段；局部失败仍返回 200。
- **FR-002**：热缓存统计含条目数、结构体字节、字符串字节与估算总字节，15s memo，不触发 rollover。
- **FR-003**：数据库统计复用 `pool_stats()` 并新增 `pool_limits()`；`PRAGMA cache_size` best-effort（300ms 超时），`cache_size_unit` 只在成功时给出 `kib`/`pages`。
- **FR-004**：截图计数覆盖 prepare 尝试、成功发布、probe/capture render、render 总次数、base RGBA 复制、render/prepare 字节、restore 复用/跳过/采样/克隆、coverage 采样/克隆；全部为进程启动以来累计值。
- **FR-005**：非 macOS 编译通过，`screenshot.supported=false` 且计数全零。
- **FR-006**：端点不进 OpenAPI、不进 `search_only` 白名单、不豁免 API auth；新增注释为中文，新文件带项目头。

## 成功标准

- **SC-001**：定向 `cargo check`/`cargo test` 通过，`cargo fmt --check` 通过。
- **SC-002**：`git diff` 仅涉及本规格列出的文件；无行为路径改动。
- **SC-003**：sentinel 测试证明统计序列化不含缓存正文。
- **SC-004**：测量阶段（另行确认）能按差分计算每秒速率与每帧复制次数；未执行前记为 not-run。

## 合同

| 项目 | 当前 | 本切片后 |
|---|---|---|
| 端点集合 | 无资源诊断端点 | 新增只读 `GET /diagnostics/resources`（本地、非 OpenAPI） |
| `/health`、`/vision/metrics` | 既有合同 | 不变 |
| search-only 白名单 | 既有集合 | 不新增 |
| 数据/写入路径 | 单 writer、WAL、隐私遮罩 | 不变 |
| 计数开销 | — | 每条一次 `Relaxed` 原子加；stats 按需 O(n) 扫描 + 15s memo |
