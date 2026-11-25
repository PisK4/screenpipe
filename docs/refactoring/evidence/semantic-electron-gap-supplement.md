# R17／C094 缺口补充：函数体与递归上限证据

## 范围与基线核对

- 工作树 `feature/refactor-control`，HEAD=`72a6daa11c6ce34d4b3940bcd7499e8071c973a6`；对比基线 I=`e7203685b6f933116be7a5f9f825b653c775f163`。
- 两目标 blob 与 I 逐字相同：`families.rs`=`9abb35e4c00a9bf90c199789b162ec0fad694ee8`；`electron_docs.rs`=`9b3b43f940cd193d5af030774b74343c88d484e2`。HEAD 相对 I 的差异不落在本项产品文件。
- 本轮只做静态阅读，未运行 cargo／bun／构建／安装，未启动采集或读取真实 editor 状态／SQLite，未访问外网，未改产品源码，未 commit，未改 README／queue。
- 本文件只补两项指定缺口，不重开全仓调查，也不改写 `keep-and-core-review.md` 的历史结论。

## 1. R17：251–449 与 1088–1676 两段补读

### 实际读取范围

本轮逐行读 `crates/screenpipe-semantic/src/parsers/families.rs:251–449` 与 `:1088–1676`；加上既有报告的 1–250、450–1087、1677–2207，函数体已覆盖全文 2207 行。caller（`parsers/mod.rs`、`registry.rs`、`semantic_worker.rs`）本轮未重读，沿用既有报告在 I 上的核对；本轮新增核对的是同文件分派顺序与测试 fixture。

### 补读段的结构结论（当前路径行号）

- `251–266` 是 `parse_conversation` 的装配尾部：重复键 ordinal 按 `family_message_duplicate_key` 递增，native id 由 `family_native_message_id` 提供，`conversation_id` 取标题或 profile id。身份依据与排序仍在同一 owner 内，没有泄露给 caller。
- `macos_codex_surface`（274–408）：只有 profile 为 chatgpt／chatgptlegacy 才进入（278–280）；必须命中 Codex mode／scaffold／`Chat actions` 且（有 Chat actions 或有 composer）（344–348）；标题取紧邻前一内容节点并限制非空、≤240、无换行（314–317）；执行上下文按 “标签→下一条 static text” 顺序配对（319–339）；输出单 conversation 加可选 draft，draft 跳过 “Do anything” 占位（387–392）。这是 app 专属语义，放在 family 内合理。
- `macos_codex_composer`（413–448）：只接受 `AXTextArea`，并要求其后 6 个节点内出现 `Send`／`Stop` 才认作 composer（416–443）；避免把 artifact viewer／侧栏 textarea 当输入框。该判断依赖扁平捕获顺序，属于启发式，但已由 `persisted_tree_regressions.rs:98–195` 的两个 macOS fixture 固定。
- `labeled_uia_turns`（1097–1209）：先对整棵 Chromium 文档硬门禁 `Good response`＋`Bad response`＋user 锚点（1100–1110），再按锚点切分轮次；消息数受 `MAX_STRUCTURAL_CANDIDATES`（1139、1156），buffer 受 `MAX_UIA_BUFFER_NODES`（1197）约束；ListItem 子文本通过 `skip_under` 去重（1119–1123、1200–1203）。
- Fluent 路径：锚点前缀与纯数字后缀校验（1212、1260–1266）；sender 必须是容器名开头且 ≤120 的 button 文本（1268–1283）；每条消息走 `collect_descendant_text`，受 48 KiB 字节上限（1468–1491，1484）；消息数到 256 即停（1252）。`fluent_chat_list` 先以“存在消息锚点则放弃”防止列表遮蔽已打开会话（1296–1299），并受同一候选上限（1328）。
- `parse_fluent_chat_row`（1381–1434）只接受 `Meeting chat `／`Chat ` 前缀、` Last message ` 分隔、标题 ≤240，再拆日期／状态／sender；`split_last_token`（1436–1441）、`is_simple_slash_date`（1443–1458）是纯函数。
- `chromium_chat_list`（1499–1584）：同样以“出现会话锚点即返回 None”防止侧栏遮蔽（1511–1521），要求 `New chat` 与每行 archive 控件（1522、1534–1537），候选上限在 1531。
- `chat_list_title`／`split_trailing_age`／`collapse_repeated_tail`（1590–1675）：均为纯字符串解析；年龄单位与上限表在 1607–1615，取 1–2 位数字并校验范围（1629–1648）；重复尾部折叠从半长起找字符边界（1663–1675），未发现越界切片：索引均先经 `is_char_boundary` 或只切 ASCII 数字。
- 分派顺序仍是 162–189：结构 marker → labeled UIA → Fluent turns → Fluent chat list → Discord 动作锚点 → macOS Codex → Chromium chat list；每条只在上一路为空时执行，`chromium_chat_list` 以空 vec 收尾使 family 回到 `NotHandled`。

### 对 keep-provisional 的判定

两段补读没有出现需要改变模块边界的证据：识别、身份、顺序、预算和 app 专属启发式仍集中在同一 module，公开面仍是 `SemanticParser::manifest/parse`。原先“缺 251–449、1088–1676 函数体”的证据缺口已经关闭，结构层面足以支撑从 `keep-provisional` 改为证据充分的 **keep**；是否改队列状态属于后续决定，本轮不动 queue。

保留的非结构缺口（不阻止上述判断，但不应写成已验收）：
- 无 `MAX_UIA_BUFFER_NODES` 溢出、`split_trailing_age` 的 0／超上限边界、`collapse_repeated_tail` 短文本的独立测试；现有覆盖是 `family_parsers.rs:465–495、565–614、617–660、662–707` 与 `persisted_tree_regressions.rs:98–195` 的 fixture 级回归。
- 所有测试未运行；macOS Codex 与 Chromium 真实捕获形状只由合成 fixture 与注释声明支撑，未做宿主复核。

## 2. C094：VS Code `find_group_by_id` 的递归深度防御

### 实际读取与调用面

- `electron_docs.rs` 全文 1–807（含测试）。VS Code 递归 helper 是 `find_group_by_id`（403–424），对 `branch.data` 数组逐子节点递归，自身没有 depth 参数。
- 输入来源：`read_vscode_memento` 从 `state.vscdb` 的 `ItemTable` 读字符串（323–340），`serde_json::from_str` 解析（339）；`editor.value` 是二次 JSON 字符串，另一次 `from_str`（389–390）。Obsidian 路径由 `read_cached` 的 `from_slice`（449–462）解析，并另有显式 `MAX_JSON_DEPTH=64`（44、162–196）。
- caller：`tree/mod.rs:17` 私有模块；`tree/macos.rs:184–190`、`tree/windows.rs:657–661`、`tree/linux.rs:1375–1380` 在各自 walk 后调用；入口整体包在 `catch_unwind`（68–80）。
- 依赖：`crates/screenpipe-a11y/Cargo.toml:26` 使用 workspace `serde_json`；根 `Cargo.toml:62` 声明 `"1.0"`；`Cargo.lock:8114–8117` 锁定 `serde_json 1.0.149`（单一版本）。

### 递归限制的结构结论（当前路径行号）

- serde_json 1.0.149 的默认 `remaining_depth` 为 128（`~/.cargo/registry/.../serde_json-1.0.149/src/de.rs:34,63`），每进入一层数组／对象递减，到 0 返回 `RecursionLimitExceeded`（宏 `de.rs:1372–1387`，数组／对象分支使用于 `de.rs:1434–1450`）。
- `Value` 的反序列化走 `deserialize_any` → `ValueVisitor`（`serde_json-1.0.149/src/value/de.rs:22–34`），因此 `from_str`／`from_slice` 在构造出 `Value` 之前就会拒绝超过 128 层嵌套。
- 仓库内没有任何 `Cargo.toml` 启用 `serde_json/unbounded_depth`；`crates`／`apps` 中也没有 `disable_recursion_limit` 调用。即使某个传递依赖打开了 `unbounded_depth` feature，`check_recursion` 在该 feature 下仍只在 `disable_recursion_limit == true` 时跳过（`de.rs:1363–1371`），而 `Deserializer::new` 默认置 false（`de.rs:67`）且本模块从不调用该 API。故在当前锁定的 serde_json 上，递归上限对两个入口都生效，不依赖调用方显式配置。
- 由此推断：`find_group_by_id` 能看到的 `Value` 深度 ≤128，递归帧数随之有界；这与树的宽度无关。二次解析的 `editor.value` 同样受 128 层约束。`catch_unwind` 不能捕获栈溢出 abort，但此处不需要依赖它兜底——上限来自解析阶段。
- 限制成立的前提是解析入口始终是 `from_str`／`from_slice` 这类默认配置构造器；若未来改用自定义 `Deserializer` 并调用 `disable_recursion_limit`，该结论失效。这是代码约束，不是运行时已证。

### 现有 fixture 与仍未确认的部分

- 深 fixture：没有。测试最深嵌套约 3–4 层（`electron_docs.rs:518–539`、`682–706`、`716–742`），没有 64 层、128 层或超限用例，也没有针对 Obsidian `MAX_JSON_DEPTH` 边界的用例。因此“超限输入被拒绝而非崩溃”只有库源码依据，没有本仓库回归测试。
- 未确认：`state.vscdb` 与 Obsidian 文件无字节大小上限，`std::fs::read`（449–455）整文件读入；这属于资源／耗时风险，不是栈深度风险，未做故障注入或大文件测量。
- 未确认：任何真实 editor 写入的 memento 实际深度；未读取用户 editor 状态，未执行 resolver，未跑测试。

### 对“递归一定安全／一定 bug”的处置

两句话都不成立。可以静态确认的是：在 serde_json 1.0.149 默认构造器下，解析阶段把嵌套限制在 128 层，`find_group_by_id` 缺少显式 depth guard 并不会形成无界递归；模块头 29–32 的 depth-bounded 说法对 VS Code 路径是**间接成立**，但依赖 serde_json 默认值而非本模块自己的保证。剩余的是测试与资源证据缺口，不是已确认缺陷，也不是运行验收。

## 3. 证据分级汇总

| 项 | 本轮实际读取 | 可下的结论 | 不可下的结论 |
|---|---|---|---|
| R17 函数体缺口 | families.rs 251–449、1088–1676；相关 fixture 定位 | 结构证据已覆盖全文，支撑 keep | 未运行测试，未做真实捕获验收 |
| C094 递归防御 | electron_docs.rs 全文；serde_json 1.0.149 源码；Cargo/lock；三 OS caller 行号（沿用既有核对） | 解析层 128 层上限对当前入口生效，递归有界 | 无深 fixture；未测大文件；未跑 resolver |
