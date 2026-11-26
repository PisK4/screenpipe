# Implementation Plan: OCR/AX 元素写入职责归位

**Branch**: `feature/refactor-052-db-element-write` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/052-db-element-write/spec.md`
**代码基线**: `ee38bf9b9c276eed0a284810be0cef4d41bcaa30`；与spec相同，尚无产品diff。

## Summary

仅集中目前横跨`frames.rs`和`db/mod.rs`的元素写入Implementation：两个关联入口和四个专用类型/helper原文放入私有`element_write.rs`。保留既有DatabaseManager Interface、事务和writer；不把全部帧写入搬入新Module。先固定六个缺口合同及十个既有回归，再机械移动，两个Task逐个提交。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/db/{frames,mod,element_write}.rs`；私有lib测试接线在`db/tests.rs`及新`db/tests/element_write_contract.rs`。
- **语言与依赖**：现有Rust、SQLx、serde_json、Tokio、tempfile；无新增依赖。稳定Rust/Cargo 1.98，offline/locked，复用`.claude/worktrees/feature+atomic-text-writer/target`；无原生构建。
- **Interface**：`pub(crate) async fn insert_ocr_elements(tx: &mut sqlx::pool::PoolConnection<Sqlite>, frame_id: i64, text_json: &str)`及同形`insert_accessibility_elements(..., tree_json: &str)`，返回`()`, 日志后吞并元素错误。关联路径仍为`DatabaseManager::...`，不改可见性。
- **调用方**：`write_queue.rs`的deferred与InsertFramesBatch；`frames.rs`的multi-frame；`storage/validation.rs`重放；`db/tests.rs`直接AX测试。`insert_snapshot_frame_with_ocr`仍先提交主帧、spawn延后元素；其capture/App/engine调用方固定原文。所有专用行类型/helper全仓引用只落在当前两个文件。
- **数据与部署**：无schema/migration/部署变化。测试只内存或临时SQLite；既有generation测试使用temp Hybrid/Parquet。媒体路径不读写媒体；不运行真实服务、OS授权、用户库或Keychains。
- **验证工具**：本片独立Python runner的纯文本核验及16个Cargo exact；不调用旧runner main，不改历史冻结材料。
- **性能与资源约束**：OCR80/AX70分块、SQL/bind和调度原文保持，无新资源或后台工作。不新设性能SLA；墙钟/RSS、实际积压/故障盘/硬件仍not-run，不能外推通过。

## Constitution Check

规划前与设计完成后两次自查结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec固定SHA和产品三路径；全轮授权只覆盖行为保持、本地Task提交与有界no-ff |
| 复用/兼容/恢复 | 原关联函数与连接/事务；只原文归位，不引入trait/wrapper/公开导出 |
| 录制/单writer/隐私/资源 | 帧先提交、spawn、generation和writer字节固定；补充失败/前缀/回滚/重开合成合同；不接触真实隐私链 |
| 本地eval/平台 | stable1.98、禁网临时根、现有缓存；本片无需App/native，真实平台检查明确not-run；043仍blocked |
| 需求/任务/验收 | T001冻结16项before；T002相同16项after；精确日志与全文验证，局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/052-db-element-write/`仅spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py和evidence/manifest与独占日志。没有新数据模型或外部合同，不生成research/data-model/contracts空壳；独立源码调查与备选判断直接记在本计划。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/src/db/tests.rs` | T001仅追加`mod element_write_contract;` | 既有测试保持原字节前缀 |
| `crates/screenpipe-db/src/db/tests/element_write_contract.rs` | T001新增 | 六个lib合同，直接跨原关联Interface，共用实际writer事务 |
| `crates/screenpipe-db/src/db/frames.rs` | T002删一个连续原块 | 两入口与元素段注释移出，其他帧处理原样 |
| `crates/screenpipe-db/src/db/mod.rs` | T002删一个连续原块并加私有声明 | 行类型/helper归子Module；无pub re-export |
| `crates/screenpipe-db/src/db/element_write.rs` | T002新增 | 原header、`use super::*;`、原两行类型/两helper、inherent impl原两方法 |

## Implementation & Dependencies

### 结构判断与替代

当前两个入口已隐藏OCR层级/AX属性/批量细节，却依赖父Module中不被其他代码消费的专用类型和SQL helper。删除拟集中Module后，这些实现知识仍须重新分散到原两文件，因此不是pass-through；归位只改善Locality，不宣称Interface缩小或Depth提升。拒绝另造writer/trait、合并查询Module、移动所有帧方法或分成OCR/AX两个浅Module。调用方持有连接和事务，不外移所有权。

### T001：同一组16项合同与冻结before

六项新增lib测试的完整名称前缀为`db::tests::element_write_contract::`：

| 后缀 | 输入及明确断言 |
|---|---|
| `ocr_mixed_hierarchy_preserves_order_and_numeric_fallbacks` | level0前后夹page/block/paragraph/line/word，重复祖先跳过、空白跳过、未知level跳过；混排sort_order连续、父链和角色/深度正确，坏level回退0、坏bounds/conf为NULL、有效值不改 |
| `ax_properties_nulls_visibility_and_parent_stack_are_preserved` | 多根/深度回退/缺父、空text、缺bounds、on_screen三态；全空properties为NULL，全部现有可选属性含false/空串原样，parent栈与sort_order保持 |
| `malformed_elements_do_not_prevent_primary_frame_commit` | 空/坏/错误形状OCR与AX依次调用后主帧仍提交且无元素；之后有效输入可写；原入口返回形状不变 |
| `failed_bulk_statements_preserve_prefix_and_allow_frame_progress` | 临时BEFORE INSERT trigger对OCR sort_order80或AX70执行RAISE(ABORT)；只前80/70行存活，尾批不写，主帧和后续主帧均能提交；移除trigger后有效元素仍写入 |
| `element_writes_follow_the_callers_rollback` | 同ImmediateTx里写主帧/OCR/AX后显式rollback，三者不出现；另一次同Interface正常commit成功 |
| `committed_elements_survive_temporary_database_reopen` | temp SQLite里写主帧和OCR/AX，commit后close/reopen；完整元素投影（含id/parent/properties/NULL）和帧一致，无真实媒体 |

十项既有测试保持原字节：

- `--test ocr_elements_bulk_test`：`tests::bulk_insert_level0_under_chunk`、`tests::bulk_insert_level0_exactly_chunk`、`tests::bulk_insert_level0_spans_multiple_chunks`、`tests::bulk_insert_level0_skips_empty_text`。
- `--lib`：`db::tests::ax_bulk_insert_preserves_tree_shape_across_chunks`。
- `--test on_screen_filter_test`：`tests::search_elements_no_filter_returns_all_three_states`、`tests::search_elements_on_screen_true_keeps_only_visible`、`tests::search_elements_on_screen_false_keeps_only_off_screen`、`tests::search_elements_filter_excludes_null_legacy_rows`。
- `--lib`：`write_queue::tests::deferred_elements_survive_sealing_and_retire_after_replacement`；只证明该临时generation fixture，不是完整Hybrid。

`on_screen_filter_test`还有第五项`search_accessibility_visible_collapses_to_one_row_per_frame`，属于未改动查询入口的帧级去重，不列入本片固定16项；runner明确核对它的存在但不运行，不把只选四项说成整binary全跑。冻结前首个self-check曾因误把所选四项等同该binary全部测试而失败，Cargo未启动；修正自检的精确排除规则，未改变测试或产品行为。

每项命令为`cargo test --offline --locked -p screenpipe-db <selector> <完整名称> -- --exact --test-threads=1`，外层用Seatbelt；输出必须恰有该名称一次成功、1passed/0failed/0ignored。拒绝零测试、错名、ignored、重复summary、伪造RESULT和Traceback。

Runner基于自身绝对path解析ROOT、断言baseline HEAD/branch/两原文件blob，允许T001只增加测试及接线。固定全部已跟踪DB源码/tests/migrations、所有workspace manifest/build.rs/根Cargo.lock/.cargo/toolchain、相关caller以及049/050/051全部材料；不固定无关worktree集合以免重复047漂移陷阱。manifest保存完整原frames/mod、完整expected parent/child/mod、测试及接线hash、runner/profile/preflight hash和16项精确名单。先同组preflight以独占日志运行，成功后一次freeze，再正式before。冻结后不改runner、manifest、测试或固定材料，立即提交T001（同时更新tasks/acceptance，不伪填自身SHA）。

### T002：原文归位与同组after

四个独占marker：frames的`    // Elements helpers`所在完整段起点（包含分隔线）至`    /// Insert a snapshot frame AND optional OCR text positions in a single transaction.`；mod的`/// One level-0 OCR element row, buffered for bulk insertion.`至`mod accessibility;`。每个count必须为1，按位置切片；断言将被删原块按原位插回可完整还原各基线文件。mod声明在`mod elements;`前插入`mod element_write;`，并独立可逆检查。

仅从manifest将三份完整目标写入。新子Module用与原frames同样的`use super::*;`继承父私有导入，两个类型/helper保持私有、两关联方法保持pub(crate)；不格式化迁移源码、不翻译既有英文注释。同级私有模块的inherent impl不改变调用路径；实际编译以after确认，如失败保留失败日志并停下，不临时扩大可见性。

执行verify → after → audit before/after，原16项全部通过后更新acceptance/task/spec并立即提交T002。产品相对基线仅frames/mod/child及T001测试两路径，其他材料固定。之后在既有本地集成授权内no-ff合入，再从新主线另建登记worktree，只改总账和集成报告。C135的051记录保留，新052记additional slice；mod.rs所属候选只登记本片真实局部，不推定完整候选reviewed或passed。

## Migration & Recovery

无用户数据或配置迁移，无daemon/安装/启停。仅有源代码归位，原存储/读写恢复实现不变。合成trigger是临时测试库中的RAISE(ABORT)，不是物理故障模拟；显式rollback与close/reopen不证明断电恢复。不得修改043环境、全局构建设置或既有migration。

## Validation Plan

所有命令由Python subprocess显式`cwd=<本片绝对根>`启动；不依赖默认shell cwd。

| 需求/场景 | 精确命令或操作 | 环境与fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..008 | `python3 -I -B specs/052-db-element-write/scripts/checks.py self-check` | 原实现与六项新测试 | marker/可逆/接线/16项/拒绝伪输出自检通过 | acceptance |
| 预检 | 同runner `preflight specs/052-db-element-write/evidence/preflight-01.log` | 原实现，禁网临时根 | 16 exact单轮成功，独占日志 | preflight-01.log |
| 冻结 | 同runner `freeze` | 原完整两文件及固定集合 | manifest只创建一次，拒绝覆盖 | manifest.json |
| FR-001..006 | 同runner `before specs/052-db-element-write/evidence/before.log` | 原实现，manifest不变 | 同16 exact单轮成功 | before.log |
| FR-001/007 | 同runner `verify` | 三目标全文、固定文件 | 精确匹配、caller/旧证据无漂移 | acceptance |
| FR-001..006 | 同runner `after specs/052-db-element-write/evidence/after.log` | 三文件归位后的实现 | 同16 exact单轮成功 | after.log |
| FR-008 | 同runner `audit-log <before或after绝对日志路径>` | 只读历史本片日志 | 完整名单/顺序/唯一RESULT，0失败/忽略 | acceptance |
| 集成 | 双父/tree/merge-tree/限定路径与主checkout WIP状态及hash | 实际主线，仅Git/文件 | 产品树与已验收feature一致，WIP不变 | 后续独立登记 |

隔离生成器来自050，先校验SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`；只import其函数，不执行其main/freeze/tests，将其内存ROOT绑定为本片ROOT生成profile，不改文件。禁所有网络，真实HOME/Keychains保护；只放行本片/既有target/cache/toolchain及必要祖先元数据。env白名单不继承provider或服务凭据。每轮临时HOME/TMPDIR/SCREENPIPE_DATA_DIR。日志独占`open('x')`、单句柄，超时/异常保留原输出。

未运行：App/native/真实用户库/完整Hybrid、真实capture与权限/PII链、Windows/Linux、性能/RSS/积压/物理低盘/断电。not-run不冒充blocked或passed；043必需native仍blocked。
