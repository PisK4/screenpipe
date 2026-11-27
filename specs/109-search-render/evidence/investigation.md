# R11 搜索渲染簇局部调查

- **日期**：2026-11-27
- **基线**：`0f85297ef`（本地 `Master-2`，108 读快照 middleware 切片登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `abea9f0adf84994e667a65fae704bb81087f6b18`，2208 行，SHA256 `a91ca5fbaee30e379c159673decbf5fa5e94b6c6ec56e3f64f94bef0b9ce6fa0`。
- **候选**：R11。本片只处理“搜索响应渲染簇”职责组，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 308–319 | `captured_at` | 把六类 `ContentItem` 的时间戳统一为搜索命中时间字符串；`Memory` 无时间戳时返回空串 |
| B | 342–348 | `search_privacy` | 受保护读取时返回 `completeness: "unknown"` 与 `/privacy/status` 的隐私摘要 |
| C | 349–358 | `is_screenpipe_app` 及 doc | 大小写不敏感的 screenpipe 自身应用名过滤 |
| D | 359–386 | `render_search` 及 doc、`render_cached_search` | 默认 JSON 直通；`format`/`fields` 走列式渲染；缓存命中原样返回 `json_body`，构造失败回退 500 |
| E | 387–408 | `empty_search_response` | 时间范围裁剪为空时返回带隐私摘要、空 `data` 与请求分页的响应 |

五块共 79 行（含接缝空行）。块间 320–341 的 `SearchResponse`、`SearchPrivacy` 是公开响应类型，留在父级；两个 handler、缓存、权限、历史访问、admission、middleware 与 tests 亦留在父级。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `captured_at` | `pub(super) fn` | 父 `search` handler（1014，`content_items.iter().map(captured_at)`）；子无 |
| `search_privacy` | 保持 `pub(crate) fn`，父级 `pub(crate) use` | 父 `search` handler（1036）；子 `empty_search_response`；`routes/activity_summary.rs:461`、`routes/activity_ledger.rs:186` |
| `is_screenpipe_app` | 保持 `pub fn`，父级 `pub use` | 父 handler/tests（841/843/847/854/1123/1150、2186–2189）；`hot_frame_cache.rs:17`、`cli/search.rs:26`、`routes/streaming.rs:25` |
| `render_search` | `pub(super) fn` | 父 `search` handler（1072）；子 `empty_search_response`（393） |
| `render_cached_search` | `pub(super) fn` | 父 `search` handler（584/1070） |
| `empty_search_response` | `pub(super) fn` | 父 `search` handler（507/518） |

外部路径 `crate::routes::search::{search_privacy, is_screenpipe_app}` 经父级复导出保持不变；其余四个符号只放宽到 `pub(super)`。

## 测试

`routes::search::tests` 29 项（0 ignored），直接覆盖本组的是 `test_is_screenpipe_app_case_insensitive`（大小写与子串匹配）。其余测试覆盖权限、缓存键与缓存守卫、内容投影、历史访问、相关标签与空结果，作为同二进制回归基线。

## 结构判断

- 六个符号是同一职责：把内部搜索结果翻译成对外的 HTTP 响应（时间戳、隐私、过滤、格式、缓存、空结果）。删掉它，两个 handler 会重新携带渲染分支与缓存回退，属于响应渲染知识扩散。
- 与父级只共享响应类型、格式类型与 `json!`；子模块 `use super::*` 均被实际使用。
- 不把 `SearchResponse`/`SearchPrivacy` 一起迁出：它们是公开序列化契约，留在父级保持“响应类型”与“响应渲染”的分界；`captured_at` 随渲染簇迁移是因为它只服务搜索命中。
- `captured_at` 内部 `super::starred::stamp` 在子模块需改为 `super::super::starred::stamp`；仅此一处路径改写。

## 风险与未运行

- 未运行真实 `/search` HTTP、App/native、多平台、性能/负载；测试为合成内容。
- 渲染函数无专属单测；29 项同二进制测试与父子逐字节、外部调用方固定哈希共同证明编译期接线不破坏响应形状，不构成 HTTP 端到端验收。
- R11 的查询参数反序列化簇、`search` handler 与 `keyword_search_handler` 未在本片调查；R11 顶层状态不提升。
