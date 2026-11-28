<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C173 元素路由剩余职责复核

日期：2026-11-28。本次为完整静态调查与账本登记，不改产品，不运行 Cargo、测试、HTTP、App、真实数据库或模型。

## 基线、范围与结论

- 基线：`fb55dca678fb69190af1f8c26398cc86840cb11a`；分支：`feature/refactor-c173-remaining-review`。
- 完整阅读当前父装配层、查询端点与视图实现/测试三个文件，并核对 server 注册、MCP 消费、DB 元素读取、历史窗口、读取快照与隐私读取适配关系。相邻文件只按所述调用合同阅读，不据此关闭其他候选。
- **077/095 之后的剩余结构判 keep，不新增产品 slice**。C173 investigation 推进 reviewed，decision 保持 refactor，以保留两项历史重构事实；顶层 implementation / acceptance / integration 仍为 not-started / not-run / not-integrated。
- 077/095 的规格、runner、manifest、原始日志、Task commit 和局部状态不改、不重跑。两片历史通过不能累加为 C173 整体验收；本报告不是行为等价或安全验收证明。

| 当前路径（相对仓库根） | 行数 / 字节 | Git blob | SHA-256 |
|---|---:|---|---|
| `crates/screenpipe-engine/src/routes/elements.rs` | 16 / 566 | `6aaebb01648baba2571b3354adc290ee8f1fd0bf` | `3ad1f9cecb9f7430449821a1e48be98b64f49e032215c818832ce90ed59d3c89` |
| `crates/screenpipe-engine/src/routes/elements/query.rs` | 249 / 8490 | `f6600f88d2004de46e408d1aff25741568fa8851` | `8eef8dedc2e9da097fcdab57e338161e28ce22e112fad600ca5de47c1fdb644b` |
| `crates/screenpipe-engine/src/routes/elements/element_views.rs` | 1391 / 49087 | `f96d8190b7c12088503074a4becc794755f14a8b` | `c8806baf10d8b5c908cc1317ac8ae09054c8b82462f630de9b72bbd30b989eaa` |

当前三个 blob 与 095 集成后的对应路径一致。queue 的 origin 与旧 current.baseline/blob 保留历史比较口径，新增 reviewed_against/reviewed_blob 指向本次基线与父文件，不把 Git blob 当作 SHA-256。

## 完整职责分区与 Interface

| 文件与当前行区间 | 内容与合同 |
|---|---|
| `elements.rs:1–16` | header、两个私有 mod、视图名字的私有 use / pub(crate) use、两个 handler 的 pub(crate) use；无执行流程或测试 |
| `elements/query.rs:1–81` | 导入、ElementsQuery 与 default_limit=50；FTS、frame/source/role/time/app/on_screen、分页、format/fields |
| 同文件 `:83–156` | search_elements：协商投影、历史开始时间 clamp、一次 DB 搜索、错误映射、响应构造 |
| 同文件 `:158–235` | get_frame_elements：请求帧历史检查、取元素、同组响应投影；与搜索的分页/历史流程不同 |
| 同文件 `:237–249` | FrameElementsQuery：source/format/fields |
| `elements/element_views.rs:1–120` | 导入、五个响应类型、properties 到交互 state 的解析、From<Element> |
| 同文件 `:121–347` | outline 常量/格式判定、preferred 选择与配置读取、字符裁剪、分帧/相邻去重/状态文本及响应 |
| 同文件 `:348–710` | automation 常量、properties/name/actions/key/revision、候选选择、文本及响应 |
| 同文件 `:711` | 分隔空行 |
| 同文件 `:712–1391` | cfg(test) 模块，680 行；fixture、26 项同步测试与 ignored 样本输出函数 |

`routes` 与 `routes::elements` 的 Module 路径公开可达，不等于内部名字对外 crate 公开。两个 handler 与五个响应类型、wants_outline/wants_automation 维持 pub(crate)；四个跨层视图 helper 为 pub(super)，子 Module 私有。当前全仓源码检索未发现该簇以外的响应类型 consumer；不为“当前未见外部使用”缩减既有可见性。

## caller、查询与相邻 owner

| 调用位置 | 实际关系与范围 |
|---|---|
| `crates/screenpipe-engine/src/server.rs:40,833–834` | 导入两个 handler，注册 GET `/elements` 与 `/frames/:frame_id/elements`；Rust 直接生产 handler caller 为此装配 |
| `elements/query.rs:133,212` | 两个 handler 各调用一次 automation_context_response |
| 同文件 `:144,223` | 两个 handler 各调用一次 elements_outline_response；父文件 use 不是额外执行 caller |
| 同文件 `:111,200` | 调用 DatabaseManager::search_elements/get_frame_elements；SQL、SQLite/Hybrid 分支、稳定排序与引用帧解析归 DB owner，不迁入路由 |
| `packages/screenpipe-mcp/src/index.ts:1189–1219,1713–1732` | search-elements / get-frame-elements 通过 HTTP 请求并读文本；element-format.ts 将 read 映射 outline、automation/computer-use 映射 automation、其他映射 preferred |
| 同文件 `:1221–1230`、`routes/frames/context.rs:65–149`、`packages/screenpipe-mcp/src/workflow-tools.ts:55–72` | frame-context 走独立 `/frames/:id/context?include_empty=true` 和 MCP 节点分页，不调用 element_views 的 automation 响应函数；不能把相似用途当作同一 Interface |

查询合同细节：

- `query.rs:91–107,184–196`：显式 automation / outline 优先，preferred 根据 vision_manager 的配置选择；其余 format 交既有 response_format，未知值走该 owner 的 400。fields 会被解析，但两种文本提前返回分支不应用字段投影。
- source 仅接受 ElementSource 的精确 `ocr` / `accessibility`；解析失败转为 None，即不加 source 条件，不是 400。limit 是 u32、默认 50；该查询类型没有另设最大值或开始/结束顺序校验。本次不改变这些合同。
- search 的 start_time 经 history_access.clamp_start；单帧 handler 只在受限时查请求 frame 的 timestamp，Some 且过期才 403，None 继续；lookup 错误返回固定 500 文案。元素读取失败则 500 含 e.to_string()。
- `screenpipe-db/src/db/elements.rs:184–213` 只解析一次 COALESCE(elements_ref_frame_id,id)，请求帧不存在则回退请求 id；返回 Element.frame_id 可以是 anchor。请求帧历史检查与 DB anchor 解析是不同步骤，不把两者混写为同一帧的再次检查。

## 隐私、快照与读取门

以下是源码关系，不是运行安全保证，也不是新增修复：

- `server.rs:585–590,634` 在 router 装配时获取 protected_reads() 并放入 AppState.db。`screenpipe-db/src/db/privacy_release.rs:78–82,791–846,862–915` 将 elements 登记为含 text/properties 的 surface；策略无需 text/images 保护时可返回原 adapter，否则用独立读取 pool 的 TEMP VIEW 形成 consumer 读取投影，并共享既有 writer。
- **elements 的该 TEMP VIEW 主要按 text_required 与释放凭据过滤整行**，不是把未释放行的 text/properties 换成占位串再交给 renderer。不能从其他 surface 的 CASE 投影推导 elements 的字段遮蔽；也不能据此宣称所有返回内容已经完成完整脱敏验收。
- `routes/privacy_release.rs:1–61` 的元素 GET 不在固定拒绝路径名单中，但仍受请求前后 release_revocation 检查影响；撤销或检查失败可以 503 privacy_pending，响应 completeness 为 unknown。这不是逐对象内容释放的独立证明。
- `routes/search/middleware.rs:1–34` 将两个元素 GET 纳入 read_snapshot；DB 两方法又用 consistent_read。`storage/reader.rs:100–123` 在已有 snapshot 时复用，无 storage 时的独立 DB 调用可直接读取，不把 try_join! 一概解释为跨连接无快照或物理并行。
- server 的可选认证、Pipe endpoint 权限、Vault locked、search-only 白名单、历史窗口与 release 是不同门；认证可配置关闭，Pipe 细粒度内容投影不能由 endpoint 准入替代。两个 handler 未读取 Pipe extensions，不证明外围 middleware 无效，也不证明元素结果已完成全部细粒度过滤。

## 测试形态：26 项声明，全部未在本轮执行

行首属性核对为 **26 sync / 0 async，25 常规 + 1 ignored**；不能把注释中的 `#[ignore]` 再计一次。父装配层与 query.rs 无测试块，两个端点没有该簇的专属 HTTP/DB 测试。

| 分组 | 项数 | 当前测试内容 |
|---|---:|---|
| state 解析 | 1 | parse_element_state_extracts_flags_and_inverts_enabled |
| outline 格式判定 | 1 | wants_outline_matches_outline_and_tree_only |
| automation / preferred 别名判定 | 1 | wants_automation_accepts_explicit_computer_use_aliases |
| automation 文本 | 7 | response_local_refs_and_action_metadata；strong_stable_key_survives_sibling_insertion_and_database_id_changes；duplicate_weak_keys_are_marked_ambiguous；password_text_and_value；native_windows_and_linux_control_roles；bounded_and_smaller_than_raw_rows；exact_token_eval_preserves_actions_with_major_savings |
| outline 文本 | 15 | 状态/引号、空文本、相邻折叠、off_screen、分帧、行数上限、空白/裁剪、相对 JSON 长度、无文本、Unicode、缩进上限、相邻结构样本、交错帧、换行/引号保行 |
| ignored 样本 | 1 | dump_token_samples，可能写临时 sp_elem_samples.json；未执行 |

测试范围不能夸大：

- outline_dedup_is_adjacent_only_preserving_structure 的具体样本是 A、A、B、A，并不保证不同 parent/depth/state 的相同 role/text 不被折叠。
- Windows/Linux control role 是合成字符串，不是对应 OS 真实能力或权限；strong key 只有给定祖先/标识符样本，不证明跨应用全局稳定。
- 密码测试只覆盖 is_password=true 的 automation 命名；不证明 JSON/outline 或全链路 PII 安全。exact token 项是既有合成断言，历史百分比注释不是本轮测量。
- 077/095 acceptance 记录的各轮 25 passed / 1 ignored 是历史局部证据；本轮不重跑旧 runner，不据此填 passed。response headers、真实 router/OpenAPI、历史/释放/Pipe 等门未由这些纯 renderer 测试覆盖。

## 结构判断：Depth、Locality、deletion test 与代价

**保留当前结构不是技术上不可拆。** 077 已集中响应/视图及其测试，095 已把 transport 查询与权限/DB 编排归位；本轮检查的是这两个 slice 之后是否仍有足够净收益，而非用父文件行数代替调查。

| 可选 Seam | 能做什么 | 当前代价与结论 |
|---|---|---|
| 父装配层再拆 | 移动 16 行 mod/use | 只多一层名字转发，无新行为封装；keep |
| outline 与 automation 分文件 | 两个投影的私有实现分别定位 | 技术可行；outline_clip 当前被两者复用，类型/判定/测试需重新布置共享访问或保留父层 helper。规则现已在同一视图 owner、调用面仅两个 handler，尚未发现分散策略可收拢；不为文件大小迁测试或增加装配 |
| 抽两个 handler 的格式协商/响应尾部 | 减少两处相似语句 | 会引入携带格式/fields/total/limit/offset 的约定，同时仍要区分 raw Element automation 与 ElementResponse 输出；历史检查、DB 形态与分页不同。重复已局限在一个 query owner，未见足够净 Leverage，当前 keep |
| 把 DB/历史/隐私并入新 Module | 统一读取入口 | 已有 DatabaseManager、history_access、snapshot、protected_reads owner；路由是 transport Adapter。新增 trait 或转调层不能凭空封装完整隐私链，反而重复既有合同；不做 |
| 测试单独外移 | 缩短视图文件 | 技术可行但多数测试跨私有 renderer/helper；只换位置不增加 Depth/Locality，还需维护私有访问关系；不做 |

删除 element_views 会把命名/动作/身份/裁剪/分帧规则重新摊回两个 handler 或替代实现，说明当前 Module 有实际 Depth；删除 query 则把 transport 参数、历史与错误/输出编排摊回 server。再切文件只有在减少 Interface 必知约束或集中新的分散知识时才值得，不以单 caller、测试位置或未做 native 验收作为单独的 keep 理由。

## 仅登记的行为线索（不修复）

保留历史 C173-B1–B9；以下续号描述当前基线，不覆盖旧时点：

- **C173-B10 — 协商与过滤降级**：preferred 依配置，fields 对两文本分支无效；非法 source 退 None，默认 limit 50、无额外上限。未来改动要同时检查两个 handler 与 MCP purpose 映射，不能当作当前输入校验已更严格。
- **C173-B11 — 请求帧与锚帧不同**：历史门查请求帧，DB 只追一次引用；timestamp None 继续而非 403，返回 frame_id 可为 anchor。静态描述不等于已证明越权或安全，也不在本片调整。
- **C173-B12 — 读取保护是多层合同**：AppState 使用 protected adapter，elements TEMP VIEW 按凭据过滤整行，release_revocation 前后准入与 snapshot 另有 owner；不能称为字段占位脱敏、完整 Pipe 结果投影或全链路验证。
- **C173-B13 — outline 压缩会丢信息**：只保留非空 text，按 first-seen 帧分组；相邻 role 与裁剪后 text 相等即可折叠，不逐项比较 parent/depth/state，首项 id/state 留下。total>emitted 的提示也可能由过滤/去重触发，不只代表分页丢失。
- **C173-B14 — automation 身份有范围**：eN 为响应内 ref；key 为规范化自身材料/最多八层祖先标识符的 SHA-256 前六字节，不含 app/frame/source/bounds；strong 是自身有 automation_id 的标记，不是全局唯一性证明。重复判断覆盖候选集，revision 仅哈希选定字段，不是完整屏幕快照。
- **C173-B15 — 动作与密码只属文本投影**：候选仅 Accessibility 且 on_screen!=Some(false)，None 仍保留；动作按 role/properties 启发式生成，disabled 可无动作但有名仍输出；显式密码标记才改用 placeholder/password field。输出不是 OS 可执行能力、实时目标或行动授权。
- **C173-B16 — 输出上限不是输入预算**：outline 最多 200 emitted 行、字符裁剪 120；automation 最多 250 项、名称裁剪 100；组装/候选与重复检测仍可扫描已读全部行。不能据文本短宣称 DB 读取、CPU/RSS 或大输入已受同等上限保护。
- **C173-B17 — 名单与运行证据分开**：26 项为源码声明，ignored 样本有文件 I/O，端点无本簇专属测试；历史 077/095 的局部结果不能替代当前 HTTP/OAS、权限、快照或多平台运行验收。

## 账本登记与未运行

C173 investigation 从 pending 变 reviewed，decision 仍 refactor 并注明“077/095 已交付、剩余 keep”。仅更正 C173 当前职责/风险/下一步并补本报告；slice、additional_slices、origin、顶层 implementation/acceptance/integration/task_commits 保持原样。Python3 -I 静态断言实际通过：240 项中仅 C173 变化，其他 239 项及队列顶层字段原样；全部候选 origin/slice/additional_slices/三维运行状态/Task commit 不变；145 项 reviewed_against:path 均复算等于 reviewed_blob。实算 investigation 为 95 pending / 145 reviewed，decision 为 92 undecided / 123 keep / 25 refactor；implementation 为 235 not-started / 5 implemented，acceptance 为 235 not-run / 1 blocked / 4 passed，integration 为 236 not-integrated / 4 integrated。

同次校验确认三个源码身份、26 sync/1 ignored 声明、恰好四条文档路径、无产品/spec/旧证据差异及四文件无行尾空白；`git diff --check` exit0。主 checkout 的 Master-2/HEAD/index、九条 WIP 的状态/逐文件 SHA-256/完整 binary diff 均与保护快照一致。以上是身份、文档范围与保护检查，不是测试执行或行为验收。

本轮无 Cargo、测试、构建、HTTP/真实数据库查询、App/native、真实活动/录制/会议、凭据/Keychain、Provider/模型或业务网络。未验收真实 `/elements` / `/frames/:id/elements`、运行时 OpenAPI、SQLite/Hybrid、完整权限/隐私链、ignored token harness、Windows/Linux、性能/负载及故障矩阵。133 保持 blocked，不启动/诊断 sccache，不换端口/放宽隔离/宿主回退；043/C125 不重试，039 未完成。
