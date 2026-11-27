<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 130 调查：连接上下文渲染的独占职责

日期：2026-11-28。固定本地基线 `2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5`。这是 C114 第二个局部，不是 R10 切片；不裁决完整候选，不修改 039 或 129 历史记录。

## 阅读与现状证据

当前 `crates/screenpipe-connect/src/connections/mod.rs` 全文 1590 行/56713 字节，SHA-256 `ce82b395c1e9c91b89aca987e16858b4022848d8105cf216122824296235bc2c`，blob `83f5207aaa61211f20369fa5de930d3aef2028be`。已分段读完全文；读取不是运行验收。

| 基线位置 | 职责与依赖 | 本局部决定 |
|---|---|---|
| 11–95 | 68 个公开 provider Module、旧 imports、129 私有 client 接线 | 不动 |
| 96–301 | 静态类型、代理配置、Integration trait 与 OAuth helper | 不动；是 provider 和外部 caller 共用的 Interface，无须为本片改变公开路径 |
| 303–376 | 66 项注册 | 不动；没有本片重复规则需要归并 |
| 378–525 | SavedConnection、normalize、旧文件存取、SecretStore 优先/回落、配置检查、保存/删除 | 片外，保留现有顺序及保存/删除不对称语义；是否另拆留后续判断 |
| 527–825 | ConnectionManager 与 ConnectionInfo | 片外；生命周期、墓碑、外部记忆清理及失败恢复不夹带 |
| 827–977 | CredentialConnection、Pi context 标题和 render_context | 原文区段一，151 行，随职责迁移 |
| 978–1049 | Multi-instance helpers 标题、parse_connection_key/make_key/load_all_instances | 原位保留；manager 与 renderer 共用加载，不属于独占格式化 |
| 1050–1076 | connection_context_header、instance_query、percent_encode_query_value | 原文区段二，27 行，随渲染迁移 |
| 1077–1103 | require_str、safe_connection_config | 原位保留；不能将读取接口的默认拒绝规则混入纯格式化职责 |
| 1104–1590 | tests 全文，18 个父测试 | 不移动、不改正文或全名，不靠测试搬家降行数 |

两个区段按原顺序拼接，第一块包含 Pi context 分节标题，不留下孤立标题。第二块前三个函数均私有，没有外部 caller；其中编码函数只由 instance_query 使用。

全仓受管产品名字检查（排除 specs/docs，按完整单词查找）实际仅命中本父文件：

```text
git grep -n -w -e CredentialConnection -e connection_context_header -e instance_query -e percent_encode_query_value -- ':!specs' ':!docs'
```

公开调用检查：

```text
git grep -n -E 'connections::render_context|connections::\{.*render_context|super::super::render_context' -- ':!specs' ':!docs'
```

定位并定点阅读：

- `crates/screenpipe-engine/src/pipes_api.rs:354–367`：运行前刷新连接上下文，与 MCP context 合并；本片不改 Pipe 调度或权限。
- `apps/screenpipe-app-tauri/src-tauri/src/pi.rs:5430–5441`：现有 foreground caller 打开 store 后调用原入口；只静态读取，不运行此真实凭据入口，不改 Tauri/绑定。
- `crates/screenpipe-connect/src/connections/trello.rs:79–106`：合成临时目录内保存命名实例，经 `super::super::render_context` 检查代理说明且不含凭据。129 的 119 白名单没有该测试，本片必须新增它而不是冒称历史已覆盖。
- 父 `tests` 的 8 个渲染测试：命名手工实例、手工 webhook 不释放、内存 SecretStore webhook 不释放、所有 webhook 同合同、所有声明 secret 字段不释放、Teams 手工/OAuth 共存、混合命名实例去重、Telegram 不释放。另保留全部其余 10 个父测试及 Bee 2 项离线 CA 测试。

已读 `docs/features/agent.md`、`docs/features/pipes.md` 对应现行能力；主 checkout 未提交的 `docs/features/data-connector.md` 只作旁证，未作为规格授权，不复制、不修改或暂存。

## 选择与替代方案

- **Module / Interface**：公开 `render_context` 一个入口，隐藏筛选、分节、代理说明、混合去重和编码；caller 只需现有目录、端口和可选 SecretStore。保持原 Interface，不增加 wrapper/trait/配置或第二个 Adapter。
- **Locality**：三个独占格式化 helper 目前被 72 行多实例区段与渲染隔开；归位后维护输出规则只需读取私有 `context.rs`。不声称 Depth 增长或性能收益。
- **deletion test**：删掉文件并不能消除渲染规则；原 caller 仍需要同一公开入口及完整规则。选择原文归位，不给 caller 新学习负担。
- **依赖方向**：私有子 Module 用 `use super::*;` 可调用父私有 `load_all_instances`，无需将加载 helper 改 pub(super)，也无需先迁存储。这是可编译方案，仍须演练实际证明。
- **评审差异**：首轮评审建议 store 先行，基于渲染依赖加载 helper。复核源码和 Rust 子模块作用域后，二次评审接受只迁渲染、零可见性变化，并要求两块逆转、标题随迁及补 Trello 测试。本片据此缩小范围，不捆绑 store。
- **保持原样**：可避免一个新文件，但维持输出职责跨区段跳转；本片收益仅是独占规则集中，不以 1590 行为拆分原因。
- **扩大到 store/manager**：增加跨职责变化和验收面，不是本片前提，拒绝夹带。

## 机械与验证合同

- 唯一新增私有 `connections/context.rs`；父增加 `mod context;`、`pub use context::render_context;` 及一个空行，共三行。
- 原两块 151+27=178 行按原顺序归位。子标准 header 四行、`use super::*;` 与空行两行，加两块原文仅去最后一个尾空行，实际核算父 1415 行、子 183 行；这只是身份核对，不是质量目标。
- 可见性零改动，render_context 仍 pub，类型别名和三个 helper 仍私有；不新增 pub(super)。原 imports、client.rs、存储/manager/加载/其他 helper、所有旧 tests 与 caller 逐字保持。
- 产品只由本片独立 runner 的冻结 manifest 机械写出；两块有序变换和逆变换自检，另从实际父/子 bytes 独立重建基线，不用 expected 或 manifest 目标全文替代独立审计。
- 120 项 = 129 原 connect 20 + Trello 渲染 1（connect 21）+ 原 engine 99。先实际 binary scoped --list 核父 18/engine 99，再精确白名单 --list、白名单 --ignored 交集为空，最后 --exact --test-threads=1 逐项执行；不运行宽泛 provider 过滤。
- 沿用 129 Seatbelt profile AST 和原 engine 99 名单；新片独立 base/branch/runner/manifest。冻结固定/历史集合数量重新计算，不能照抄 129 的 1570/1782。
- 临时 HOME/TMPDIR/data、显式环境、stable 1.98、offline/locked、既有 target/ORT/sccache 4266，仅 localhost 合成 mock；真实 HOME/Keychains 保护。不可用停止，不下载、不裸 native 回退。
- 新日志在捕获时逐行去尾空白（包含 sccache），保留原命令、内容和状态；旧日志一字不改。提交前全量检查失败必须短路，不重复 129 外层 shell 串接错误。

## 证据限制

本调查是静态证据，尚未执行本片 120 项。现有测试不直接覆盖全部空配置/加载失败、每个编码输入、ICS 渲染、所有文案和排序错误分支；机械原文及可逆检查补结构证明，但不等同所有行为运行覆盖。engine 99 覆盖不均，不代表完整连接路由或 provider 验收。

不运行真实服务、凭据/Keychain、活动/录制、App/native、多平台或性能；043 保持 blocked、不重试。只交付本局部，完整 C114/039 不关闭。
