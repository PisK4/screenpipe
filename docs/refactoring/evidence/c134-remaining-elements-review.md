<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C134 elements.rs 剩余元素读取职责复核

日期：2026-11-28。静态复核，不改产品，不运行 Cargo、测试、App 或真实数据查询。

## 基线与范围决定

- 复核基线：`20a862bccfc376c69350730088523ac9f1568e89`，独立分支 `feature/refactor-c134-remaining-review`。
- 当前 `crates/screenpipe-db/src/db/elements.rs`：306 行 / 12208 字节，Git blob `f8c1b0599bdec47c86317255fcd3de544b4bb7d6`，SHA-256 `94360d0bb8465e0b9f32c5e697255ff96cb5eb2a5244b5216e360aacbd967b93`。
- 当前父 blob 与 049 merge `364ba6db5` 中该路径完全相同；已迁出的 `db/keyword_search.rs` 当前及该 merge 的 blob 均为 `33c733994ddab14d6c0d247aa9bc07aa179a2168`。049 产品和历史证据均不重做、不重跑或修改。
- **剩余元素查询判 keep，不再开产品 slice**。C134 整体记 reviewed + refactor（049 帧搜索已交付，剩余经复核保留）；implementation / acceptance / integration 顶层仍 not-started / not-run / not-integrated。
- 旧批次报告 `g03-g07-g08-elements-onboarding-renderer-batch-review.md` 的 B1–B8 与 843 行快照保持；本次 B9 起，不能把旧时点“planned / 未实施”回填改写。

## 完整剩余 Interface 与职责

| 当前行区间 | 内容 | 归属与判断 |
|---|---|---|
| 1–6 | header、`use super::*;` | 无新导入、类型或公开 Module |
| 7–215 | 一个 `impl DatabaseManager` | 两个公开读取方法及文档/装配，共 209 行 |
| 16–177 | `search_elements` 方法区间 | 162 行；同一套过滤条件/绑定、SQLite/Hybrid 选路、结果分页与总数计算 |
| 184–213 | `get_frame_elements` 方法区间 | 30 行；解析单个引用帧、source 可选过滤、稳定排序与行转换 |
| 216–217 | 分隔空行 | 不为格式化单独改动 |
| 218–306 | 内联 tests | 89 行；两个测试、两个 fixture 函数及一个 INSERT 常量 |

两个方法区间是 impl 的子区间，不重复累计。文件没有生产私有 helper，两个公开方法不相互调用。`search_elements` 返回 `(Vec<Element>, i64)`，`get_frame_elements` 返回 `Vec<Element>`；两个结果都由 `ElementRow` 转换。

## SQLite / Hybrid 关系与 caller

- `search_elements:35–76,124–165` 同序构建 where 条件并给 data/count 绑定：FTS、frame、source、role、start/end、app、on_screen；limit/offset 只绑定 data。非空原 query 才选 FTS，实际 FTS 文本经过 `sanitize_fts5_query`，不在本次改其归一化语义。
- `:78–122` 的 `has_bulk()` 选择不是新 storage 实现：SQLite 走 elements + COUNT；bulk 非 FTS 从 frames/逻辑 elements 选页、由 `_bulk_element_counts` 的 `SUM(rows)` 计数；bulk FTS 先用 `_bulk_element_search` 索引选页，再回逻辑 elements 取完整行。`MATERIALIZED`、排序、where 与 bind 必须一起维护。
- 物理 schema/解码已经归 storage owner：`storage/read_schema.rs:26–34,67–76` 定义 lookup view/触发器；`storage/bulk/elements.rs:193–213` 定义 groups/counts/逻辑 elements/FTS。这里消费逻辑读合同，不复制迁移、Parquet 解码或 writer。
- 两方法均包在既有 `consistent_read` 内。`storage/reader.rs:100–123` 无 storage 时直接读，Hybrid 则进入有重试预算的 snapshot；`storage/snapshot.rs:25–33,64–99,237–239` 用对应 pool 的 task-local snapshot 串行借同一连接。`try_join!` 两个分支不等于 Hybrid 中开两个独立快照。共享机制不归本候选再切分。
- `types.rs:1038–1091` 统一声明 ElementRow 并转换 bounds/source/properties，不需要为这两个方法新建 DTO 或 trait。

| 直接消费者 | 当前源码位置 | 合同 |
|---|---|---|
| engine 元素搜索 handler | `routes/elements/query.rs:85–156`，DB 调用 `:111` | 历史时间 clamp、传过滤/分页、转换输出；错误映射在 handler |
| engine 单帧元素 handler | 同文件 `:160–220`，DB 调用 `:200` | 先单帧历史门，再取元素；与 DB 引用帧读取不是同一职责 |
| engine 路由装配 | `server.rs:40,833–834`、`routes/elements.rs:16` | `/elements` 与 `/frames/:frame_id/elements`，旧路径保持 |
| storage 对拍实现 | `storage/validation.rs:48–134` | `:60/65` 搜索比对 SQLite/Hybrid，`:124/125` 比较完整树，返回序列化数据相等是调用方合同 |
| capture 中的直接方法引用 | `screenpipe-capture/src/paired_capture.rs:2130,2184` | 均在 `#[cfg(test)]`（`:1138`）内同一非焦点屏测试，不误记成生产采集 caller |

全仓 Rust 方法调用检索未见 App/CLI 直接调用这两个 DB 方法；MCP 名字字符串不是 DB caller。HTTP/MCP/CLI 完整适配与隐私链不是本次静态复核的运行证明。

## 测试形态（只读静态核对）

| 位置 | 文件测试属性数 | 直接调用本两方法的具名测试数 | 已读关注点 |
|---|---:|---:|---|
| `db/elements.rs` | 2 | 2 | properties roundtrip、空库真实 schema 查询 |
| `tests/bulk_storage.rs` | 8 | 4 | 完整范围/查询计数、mutation/reopen、延后元素、损坏检查读取 |
| `tests/storage_snapshots.rs` | 5 | 2 | lookup 升级/变化与快照读取 |
| `tests/on_screen_filter_test.rs` | 5 | 4 | None / true / false / legacy NULL 过滤；第五项测其他搜索入口 |
| `db/tests/element_write_contract.rs` | 6 | 5 | OCR/AX 属性与顺序、失败前缀/主帧、临时库重开；rollback 项不是直接调用 |
| `paired_capture.rs` 的一个测试 | 不统计该大文件全部测试 | 1 | 非焦点屏不可留下文字或元素引用 |

上述直接调用测试合计 18 项，均为源码定位，不是 binary 实际名单、执行结果或完整覆盖。两个内联测试同时跨两个公开方法，保留近旁；迁移测试技术上可以保持公开调用，但不能仅为降低行数搬走它们。049 的 13 项 historical before/after 不是本次重跑，也不能替代这 18 项的运行证据。

## 结构判断：Depth、Locality 与 deletion test

**保留两个方法，不等于两方法完全相同。** 搜索负责跨帧过滤/分页/计数，单帧负责锚帧解析和完整树读取；当前文件名、返回对象与 consumer 已一致。重的物理存储和一致性机制早有各自 owner，没有第三个职责簇滞留在这里。

删除这两个方法会使 engine 与 storage 对拍 caller 各自重写过滤、排序、计数、引用帧解析，说明它们在 DatabaseManager 的 Interface 后有实际价值。仅再换两个文件不缩小 Interface、不增加 Depth，也不会把分散的业务知识重新集中；当前知识已经集中。把 where/bind 或 data/count 分离则额外暴露顺序约束。也不新建 SQLite/Hybrid trait，真实差异已经由现有逻辑 schema 与 storage owner 承担。

不能以“测试不能迁”作为技术禁令；现有公开方法足以被外部测试调用。当前保留的依据是没有额外结构收益，而非必须扩大可见性。无新增 slice、依赖、Interface、caller 修改或行为修复。

## 仅登记的行为线索

- **C134-B9 — 结果与总数的成对绑定**：`:35–76,124–172` data/count 共用条件顺序，仅 data 另有 limit/offset；维护任一过滤时都须同时核两份绑定，不在本次抽 SQL builder。
- **C134-B10 — Hybrid FTS 与浏览不是同一路来源**：`:78–122` 非空 query 决定 FTS，bulk FTS 用 lookup，bulk 浏览用 counts 分组计数；只看 `self.storage.is_some()` 不足以复述 `has_bulk()` 条件。
- **C134-B11 — 两查询的一致性来自既有 reader**：`:34,169–176` 本文件不新开 writer 或自行创建整体事务；storage reader/snapshot 的作用域/重试/连接复用必须保持，不以 `try_join!` 推断真实并行或无 storage 路径的快照保证。
- **C134-B12 — 引用帧仅解析一次**：`:191–205` 用 `COALESCE(elements_ref_frame_id,id)`，找不到请求帧则回退传入 id；不是递归追引用，返回元素的 frame_id 可以是 anchor，未在本次改变或补循环检测。
- **C134-B13 — 可见性和字段输出保持**：`:59–64,158–165` `Some(bool)` 排除 legacy NULL，None 不筛；`:95–106,199–211` 保留 properties/on_screen，bounds/source 的降级转换归 `types.rs`，不是本文件新增校验。

这些是维护线索，不是确认缺陷，不在本次修复。B5–B7 的旧合同仍有效，本次不改旧报告。

## 结论与未运行

C134 investigation 推进为 reviewed，decision 保持 refactor 并明确“049 已交付、剩余 keep”。原 slice 全文及顶层实施/验收/集成状态保留；真实计数变为 103 pending / 137 reviewed，G03 无 pending，但 G03/C134/039 不因此验收完成。

本次只静态阅读/检索、复算 Git blob/哈希与检查文档/账本，无 Cargo、测试、构建、真实库或网络请求。真实 SQLite/Hybrid 行为、FTS/分页极限、完整隐私/持久化链、真实录制、App/native、其他平台、性能/负载、低盘/断电/故障矩阵均 not-run。043/C125 保持 blocked，不重试。
