<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05 批次一：CLI 状态、Pipe CLI 与日志滚动职责复核

基线：当前分支 HEAD `109400b2436869550c17b366d62f512bfdc27d1f`；下列三个路径的产品 blob 与 `Master-2@e81e5e300` 相同（逐个 `git hash-object` 核对）。结论为 **C154 / C155 / C161 reviewed + keep**；候选 acceptance 仍 not-run。本次是静态结构复核，未运行 Cargo 测试、真实 CLI/DB/日志、网络或平台流程。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/cli/pipe.rs` 825 行、`cli/status.rs` 820 行（含 12 项测试）、`logging.rs` 812 行（含 18 项测试）。
- caller 用 `rg` 核对；测试数量只证明覆盖意图，不证明当前通过；没有修改产品代码。
- 三个候选的 `current.blob` 与工作树一致，`drift` 均为 `unchanged`。

## C154 `cli/pipe.rs` — reviewed + keep

**Interface 与调用方**

- 公共入口 `handle_pipe_command(&PipeCommand)`（`crates/screenpipe-engine/src/cli/pipe.rs:16`），唯一生产 caller 是 `src/bin/screenpipe-engine.rs:358`。
- `handle_agent_command`、`api_base_url`、`get_cloud_auth_token` 虽为 `pub`，实际只在本模块内调用；`PipeCommand` 定义在 `cli/mod.rs:1709`。
- 本文件没有 `#[cfg(test)]` 测试；CLI 解析/命令枚举的覆盖在别处，本项不把无测试当作行为已验收。

**职责**

- 本地 Pipe 生命周期：`PipeManager` 的 list/install/enable/disable/run/logs/delete/set-agent，含 executor 装配（Pi/ACP）、数据目录与 token 解析。
- registry HTTP：publish/search/info/status 四个子命令，自行拼 URL、解析 JSON 字段与格式化输出。
- agent CLI 呈现：实际 store IO/校验在 `super::agents`，本文件只做参数到调用的投影与输出。

**Depth / deletion test**

- 单一 `handle_pipe_command` 隐藏 manager 装配、executor 构造、token 解析、HTTP 与输出细节；删除它会把这些问题推回 `bin/screenpipe-engine.rs` 或各子命令 caller，属于深 adapter。
- registry HTTP 组与本地 Pipe 命令共享同一个 CLI 入口，但知识面不同；若抽成独立模块，只有在与 `routes/pipe_store.rs` 形成共享客户端时才有第二个 Adapter，否则只是把 adapter 再切薄。

**保持理由**

- 当前 825 行是多个 CLI 子命令的并列投影，不是同一个职责被重复实现；按行数拆会制造浅 Module。
- registry 与 routes 确有重复（下），但统一会改变默认 base URL，属于产品/行为决定，不应夹带在纯结构整理里。

**Behavior clues（不在本项修复）**

- C154-B1：CLI 的默认 registry base 是 `https://screenpipe.com`（`cli/pipe.rs:176`），HTTP routes 的默认是 `https://screenpi.pe`（`routes/pipe_store.rs:31`），同一 registry 存在两个默认值；环境变量 `SCREENPIPE_API_BASE_URL` 可覆盖。
- C154-B2：registry 的 search/info/status/publish 请求与 `data`/`slug`/`install_count`/`rating` 字段兼容解析在 `cli/pipe.rs` 与 `routes/pipe_store.rs` 各有一份；auth 来源不同（CLI 用 SecretStore/JWT，routes 用请求 Bearer），不能直接合并成无参数的同一实现。
- C154-B3：`api_base_url` 与 `get_cloud_auth_token` 目前没有模块外 caller，`pub` 面可收紧；这是清理线索，不是功能缺陷。

**风险与下一步**

- 真实 registry、网络、cloud session、凭据与错误路径均未运行；keep 不是 CLI 端到端验收。
- 保持当前单 adapter。若后续要统一 registry 客户端，另立有界切片，同时覆盖 CLI 与 routes 两个 caller，并先确认 base URL 的产品决定；B1..B3 不在本项顺手修。

## C155 `cli/status.rs` — reviewed + keep

**Interface 与调用方**

- 唯一公共入口 `handle_status_command(json_output, data_dir, port)`（`cli/status.rs:37`），生产 caller 是 `src/bin/screenpipe-engine.rs:339`；`cli/pipe.rs` 另有同名函数但位于不同模块，二者无关。
- 文件内 12 项 `#[test]`/`#[tokio::test]`：健康报告优先级、screen lock/degraded/stopped、JSON legacy keys、离线 WAL 只读、运行中不打开 DB、health identity、年龄/计数格式化。

**职责与关键不变量**

- 解析数据目录与端口；loopback `/health` 探测并校验 screenpipe 身份；在不运行 recorder 时读取 DB 计数/时间戳；统计 media/DB 大小；生成 JSON 与人类可读两种输出。
- 关键安全不变量：daemon 可能运行时**不**以第二进程默认 VFS 打开 DB；macOS 使用 `unix-excl` + `query_only`，其他平台 `read_only`。该协议与 health 探测共享 `StatusSnapshot`，不能拆散。

**Depth / deletion test**

- 一个公共 async 函数隐藏 health 探测、DB 锁协议、大小统计与两种格式；删除会把 DB 打开顺序/进程锁与 JSON schema 复制到 CLI binary 或其他 caller。当前只有一个 caller，但模块内聚的是危险协议，不是可随手内联的薄层。
- 内部拆分 health/DB/format 只会让它们围绕同一个 `StatusSnapshot` 传递，增加浅层；没有第二种探测或读取策略。

**保持理由**

- 保持唯一 owner，避免未来新增 status 消费者时重复实现 WAL 安全读取。
- JSON 的 legacy keys 与 schema_version 是外部脚本契约，不能因结构整理改变。

**风险与下一步**

- 真实 recorder/daemon、跨进程 WAL 并发、Windows/Linux、磁盘错误未运行；12 项测试为静态核对，acceptance 仍 not-run。
- 保持现状；若出现第二个消费者或 health/DB 读取策略独立演化，再定私有子模块 seam。

## C161 `logging.rs` — reviewed + keep

**Interface 与调用方**

- 公共 `SizedRollingWriter` 与 `Builder`；唯一生产 caller 是 `src/bin/screenpipe-engine.rs:146`，作为 `tracing_appender::non_blocking` 的 writer。
- 文件内 18 项测试：基本写入、按大小/日期滚动、总大小清理、active file 不删、启动恢复、命名/索引解析、旧格式清理、并发 Send 约束。

**职责与关键不变量**

- 按日期与文件大小滚动，维护 `{prefix}.{date}.{index}.{suffix}` 命名；总大小上限按最旧文件清理，active file 永不删除；启动扫描恢复当天最大 index 与估算总量；实现 `std::io::Write` 热路径。
- 热路径与 cleanup 共享同一 writer 状态；日期边界用 `SystemTime` 比较，避免每次写入分配。

**Depth / deletion test**

- 一个公共类型隐藏滚动、清理、恢复与命名协议；删除会把相同逻辑复制到每个日志初始化点，并留下无界增长风险。没有第二种轮转策略或第二个 Adapter。
- 内部已按 write/rotate/cleanup/helpers 分区，结构可读；再拆文件只会分散共享状态。

**保持理由**

- 保持单 owner；尺寸上限与 active-file 保护是运行安全合同，不应为了文件行数拆分。
- Builder 的默认值与文件名格式是既有行为，未发现需要改的产品决定。

**风险与下一步**

- 真实 tracing 非阻塞 worker、Windows 文件语义、磁盘满/权限失败未运行；18 项测试为静态核对，acceptance 仍 not-run。
- 保持；若出现多种轮转策略或外部消费者，再定 seam。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划；不改变产品代码、依赖或配置。
- 本次只把“为什么保持”和“重新打开条件”落账；真实 CLI/DB/日志/平台验收仍未运行。
- C154-B1..B3 作为行为/清理线索保留，不并入本批修复；如后续决定统一 registry 客户端，应另立有界切片并同时覆盖 CLI 与 routes。
