# 045 设计核对

## 私有转换 Module

- **Decision**：采用 `runtime/event_projection.rs` 私有 Module；13 个父模块消费函数 `pub(super)`，三个内部辅助函数私有。函数原文（含已有注释）迁移，不加 Adapter 或 wrapper。
- **Rationale**：这 16 个函数只读取传入的 `serde_json::Value`；相互调用也只涉及文本/JSON 转换。原调用者负责状态和发送，因此不需要新的抽象或依赖。
- **Alternatives considered**：整块迁移会误带能力注册与发送；重新定义事件类型会改变 Interface；保留旧转发函数增加重复位置。均不采用。

## 行为保持证据

- **Decision**：六个新增 characterization 先在基线产品代码运行；迁移后使用同一源文测试，并运行 17 个已审查的既有纯内存测试。另比对固定基线的 16 个函数及剩余产品原文。
- **Rationale**：断言固定关键 JSON 结果；原文对照补充样例无法穷尽的分支与调用者保护。不能用新旧实现同时留存的双实现比较取代单一事实源。
- **Alternatives considered**：只编译不证明断言执行；运行整个 runtime 测试会带入终端、文件、凭据隔离和协议 I/O，不符合本切片限制。

## 已有离线入口

- **Decision**：复用 C119 预检的 `cargo test --offline --locked -p screenpipe-core --features acp --lib` 和现有 target；从 045 worktree 运行，在 Seatbelt 禁网、白名单环境与临时 HOME 下选择测试。不读取旧日志作为 045 通过证据。
- **Rationale**：ACP 是已有可选 feature；旧日志证明依赖曾离线解析并编译成功，但本切片必须实际运行。stable rustc/cargo 路径在本机已存在，实际版本单独记录；仓库 pin 为 1.94.0，不混淆两者。
- **Alternatives considered**：新下载依赖、真实模型/数据/凭据、放开沙箱、裸跑 src-tauri 均不采用；条件不满足记 blocked。

## 排除与未决项

能力注册 `subagent_transcript_capability` 依赖 schedule extension，`finish_tool` 发送事件，均保留。所有原调用者、权限、进程、终端、session 与 turn 所有者不动。没有数据模型或外部 Interface 变化，不新增 data-model.md。设计无待澄清项。
