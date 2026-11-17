# 外部怎么读数据 {#data-contract-guide}

先按入口看实际返回的格式，再把时间、来源、分页和失败分别定下来。

- HTTP 搜索返回 JSON 外壳；MCP 搜索会整理成文本。
- CLI search 每行输出一个记录，没有 HTTP 分页外壳。
- 空结果不保证历史完整，隐私状态需要单独读取。

@answer scope="现状 c16ac155a · 静态核对 · 字段节选 · 建议单列"
@meta locale=zh-CN style=clean quality_profile=showcase
@source search-query title="HTTP 搜索参数与时间窗" path=crates/screenpipe-engine/src/routes/search.rs lines=123:165
@source pagination title="HTTP 搜索分页参数" path=crates/screenpipe-engine/src/routes/search.rs lines=240:248
@source search-body title="HTTP 默认 JSON 返回及完整性状态" path=crates/screenpipe-engine/src/routes/search.rs lines=399:451
@source paging-result title="分页响应字段" path=crates/screenpipe-engine/src/routes/content.rs lines=220:232
@source content-type title="记录类型与内容外壳" path=crates/screenpipe-engine/src/routes/content.rs lines=32:45
@source screen-fields title="画面文字及来源字段" path=crates/screenpipe-engine/src/routes/content.rs lines=122:146
@source audio-fields title="转录与音频引用字段" path=crates/screenpipe-engine/src/routes/content.rs lines=148:176
@source other-fields title="输入与旧 UI 记录字段" path=crates/screenpipe-engine/src/routes/content.rs lines=178:218
@source parsed-fields title="结构记录与版本字段" path=crates/screenpipe-engine/src/routes/content.rs lines=47:87
@source memory-fields title="Memory 时间与可选帧引用" path=crates/screenpipe-engine/src/routes/content.rs lines=99:113
@source order title="当前默认排序为 descending" path=crates/screenpipe-db/src/types.rs lines=710:717
@source format title="默认 JSON 与字段投影分支" path=crates/screenpipe-engine/src/routes/search.rs lines=947:965
@source mcp-search title="stdio MCP 读取 HTTP 并格式化" path=packages/screenpipe-mcp/src/index.ts lines=1616:1695
@source http-mcp-search title="HTTP MCP 同样返回格式化文本" path=packages/screenpipe-mcp/src/http-server.ts lines=253:292
@source mcp-error title="stdio MCP 用 isError 和文本报告失败" path=packages/screenpipe-mcp/src/index.ts lines=2404:2415
@source cli title="CLI 直读活动存储并输出 JSONL" path=crates/screenpipe-engine/src/cli/search.rs lines=29:104
@source cli-types title="CLI 支持的内容类型" path=crates/screenpipe-engine/src/cli/search.rs lines=107:119
@source history title="商业历史策略只裁查询范围" path=crates/screenpipe-engine/src/history_access.rs lines=49:68
@source privacy title="隐私等待与接口不支持" path=crates/screenpipe-engine/src/routes/privacy_release.rs lines=14:59
@source overload title="搜索繁忙与超时响应" path=crates/screenpipe-engine/src/routes/search.rs lines=975:1000
@source ledger-query title="Ledger 时间窗和默认 refresh" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=31:53
@source ledger-fields title="Ledger 时间与证据字段" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=55:118
@source ledger-write title="Ledger 查询可触发派生写入" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=125:149
@source ledger-status title="Ledger 当前数据状态" path=crates/screenpipe-engine/src/routes/activity_ledger.rs lines=177:195

## 调用方实际收到哪种东西？ {#output-map}

@architecture id=contract-outputs title="三个入口，三种输出"
| http | HTTP search | backend | source:search-body |
| json | JSON 分页外壳 | external | source:search-body |
| mcp | MCP 搜索工具 | backend | source:mcp-search |
| text | 文本与可选图片 | external | source:mcp-search |
| cli | CLI search | backend | source:cli |
| jsonl | 每行一个记录 | external | source:cli |
| mcp > http | 调用 |
| http > json | 默认 |
| mcp > text | 格式化 |
| cli > jsonl | --json |

| 入口 | 实际输出 | 不能直接假设 |
| --- | --- | --- |
| HTTP `GET /search` | `data[]`、`pagination`，可带 `privacy`、`cloud`、`related` | 所有接口都用此外壳 |
| MCP stdio `search-content` | `content[]`，搜索结果整理为文本，可附图片 | 完整透传 JSON 字段与响应头 |
| MCP HTTP `search_content` | 独立工具，当前搜索返回文本 | 与 stdio 工具和图片支持完全相同 |
| CLI `search --json` | JSONL，每行一个 `ContentItem` | 带 `pagination.total`、`privacy` 或 HTTP 状态 |

本页 HTTP 外壳指默认 JSON。请求 CSV、TSV 或 `fields` 投影时，另按对应输出读取。[](source:format)

## 一条上下文记录长什么样？ {#record-fields}

@tree id=record-shape title="先辨类型，再读内容"
| record | 一条 ContentItem | - | source:content-type |
| kind | type 记录类型 | record | source:content-type |
| body | content 类型内容 | record | source:content-type |
| when | 时间字段 | body |
| origin | 帧、音频或记录 ID | body |
| payload | 文字与证据引用 | body |

| 类型 | 时间与主要 ID | 文字与证据字段 |
| --- | --- | --- |
| `OCR` | `timestamp`、`frame_id` | `text`、`app_name`、`window_name`、`file_path`、`offset_index` |
| `Audio` | `timestamp`、`chunk_id` | `transcription`、同值 `text`、设备、可选 speaker 与音频区间 |
| `UI`、`Input` | `timestamp`、`id` | UI 的 `text`；Input 的 `text_content`、元素及可选 `frame_id` |
| `Parsed` | `timestamp`、`frame_id`、`run_id` | `text`、`items`、`actors`、parser 和 schema 版本 |
| `Memory` | `created_at`、`updated_at`、`id` | `content`、`source_context`、可空 `frame_id` |

字段按类型读取。`Memory` 没有统一 `timestamp`；可选引用可能为空。[](source:screen-fields) [](source:audio-fields) [](source:memory-fields) [](source:other-fields) [](source:parsed-fields)

@callout level=note title="OCR 名称不等于文字来源"
| `OCR` 是历史类型名。实际文字来源看 `content.text_source`：accessibility 或 ocr，旧记录可能为空。[](source:screen-fields) |
| Audio 的 `chunk_id` 指音频块。定位具体片段时，还要带时间与区间。[](source:audio-fields) |
| HTTP 搜索可额外附 `starred`。CLI 直接输出记录，不带这个 HTTP 注解。[](source:search-body) [](source:cli) |

## 时间、分页和来源现在约定到哪？ {#paging-contract}

| 项目 | 当前实现 | 后续固定项 |
| --- | --- | --- |
| HTTP 时间窗 | `start_time`、`end_time` | 时区、端点是否包含、同时间戳排序 |
| HTTP 分页 | `offset`、`limit`；返回 `total` | 录制持续增长时，跨页重复与遗漏规则 |
| HTTP 排序 | `order=ascending/descending`；默认 descending | 稳定的第二排序键与恢复位置 |
| CLI 分页 | 接收 limit／offset，输出 JSONL | 与 HTTP 的内容类型和排序差异 |
| 数据版本 | Parsed 有 parser／schema 字段 | 整体查询契约版本和能力发现 |
| 来源 ID | 类型各有 frame／chunk／记录 ID | 跨设备、跨库和迁移后的标识范围 |

搜索参数见对应定义。当前 `GET /search` 未提供统一 cursor；不能把它画成已有能力。[](source:search-query) [](source:pagination) [](source:paging-result) [](source:order)

CLI 不经过 HTTP token 和桌面历史窗口策略。它仍用 DB manager，不能推导为绕过全部存储保护。[](source:cli) [](source:history)

CLI 当前类型列表没有 `parsed`。入口共用部分转换逻辑，不表示能力完全等价。[](source:cli-types)

## 没结果、等待和不支持，如何区分？ {#failure-contract}

| 当前结果 | 实际含义 | 调用方处理 |
| --- | --- | --- |
| HTTP 成功，`data=[]` | 本次无返回项；不证明历史完整 | 核对筛选、历史窗口与 privacy |
| `privacy.completeness=unknown` | 没有给出时间窗完整性保证 | 查 `status_url`，保留缺失信息 |
| HTTP 503，`privacy_pending` | 隐私处理或释放检查尚未就绪 | 读取 `retryable`；中间件给 Retry-After: 5 |
| HTTP 503，`privacy_surface_unavailable` | protected reads 下，该接口无释放适配器 | `retryable=false`，换支持的接口 |
| 搜索繁忙 HTTP 503 | 查询资源暂不可用 | 按 Retry-After 和 retry_after_ms 重试 |
| 搜索超时 HTTP 408 | 当前查询未完成 | 缩小范围或增加筛选 |
| MCP stdio `isError=true` | 工具执行失败，细节在文本 | 不能当作成功返回的上下文 |

隐私中间件只在 protected reads 启用时拦截对应接口。`raw_sql`、`export` 等不能借用普通文本释放凭据。[](source:privacy)

搜索繁忙与超时响应各有格式。MCP stdio 的失败外壳另行处理。[](source:overload) [](source:mcp-error)

@callout level=warning title="MCP 会丢失部分机器可读状态"
| 当前两个 MCP 搜索工具都格式化 `data` 和分页，没有完整透传 `privacy`。空结果会变成 No results found。[](source:mcp-search) [](source:http-mcp-search) |
| 需要判断历史完整性时，直接核对 HTTP 状态；适配层保留这些状态属于待补工作。 |
| 当前没有全路由统一的 partial 外壳。附加字段缺失与主查询失败要逐路由区分。 |

## 规则台账和普通搜索有什么不同？ {#ledger-contract}

| 项目 | Activity Ledger 当前行为 |
| --- | --- |
| 请求 | `start_time`、`end_time`；时间窗最多 31 天 |
| 粒度 | `depth=category/task/action`，默认 task |
| 写入 | `refresh` 默认 true，可先生成并写回规则台账 |
| 返回 | `intervals`、`depth`、`data_status`、`time_range`、`generated_at` |
| 数据状态 | `ok`、`empty`、`privacy_processing` |
| 证据 | `source_type`、`source_id`、`occurred_at`；部分上下文需显式请求 |
| 分页 | 不是搜索的 offset／limit 外壳，用时间窗控制范围 |

证据和动作是否返回由 depth 与 include_artifacts 控制。`generated_at` 是响应生成时间，不能代替证据发生时间。[](source:ledger-query) [](source:ledger-fields) [](source:ledger-write) [](source:ledger-status)

## 接入前先固定哪些约定？ {#contract-checks}

- [ ] 各入口分别记录样例，禁止把 MCP 文本当 HTTP JSON。
- [ ] 按 type 读取时间、来源 ID 和可空字段。
- [ ] 对空结果保留历史完整性未知这一状态。
- [ ] 区分可重试等待、接口不支持、超时与查询失败。
- [ ] 用持续录制场景检查跨页重复与遗漏。
- [ ] 将 cursor、统一版本和完整性外壳标为待实现。
- [ ] 不让外部 Agent 绑定 db.sqlite 或内部存储布局。
