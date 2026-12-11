# 合成检查快速说明

**未验证真实 provider 授权、未做真实模型下载、未跑原生 App。** 以下只是实现后的本地合成检查设计；所有 SecretStore、HOME、HTTP 和供给内容必须来自临时夹具，不读取用户真实密钥、配置或录制内容。

## 合成 OAuth 与配置保真

1. 使用临时 HOME 和临时 SecretStore，预置合成 OAuth token/instance 记录。
2. 用受控 HTTP server 记录请求目标并返回固定授权响应；测试正确 state、缺失/不匹配/重复 state、交换/刷新失败及 token 轮换失败。
3. 断言错误回调不写入 connected，失败不覆盖原 token/instance，日志不包含合成 code/token/secret；请求目的地与 `contracts/oauth-provider-routes.md` 一致。
4. 用假 MCP server 列表与 Composio probe response 验证探测失败不保存、保存使用实际 server id、用户旧条目和修改不变。

## 合成供给与离线场景

1. 在隔离 HOME 配置假 registry/下载源和临时缓存；不访问真实远端。
2. 分别提供成功内容、空/坏 JSON、离线、错误 checksum、截断下载和 timeout 响应。
3. 断言已有可用文件/用户配置不变，残缺内容不进入可用缓存，失败不回退旧发行方，启动/录制路径不等待供给工作。
4. D2 供给按选定路径用离线 fixture：随包路径用仓内固定 MCP 包做离线构建 fixture，断言 ACP、CLI 与 UI 生成的入口都解析为同一随包版本，不调用 npm registry；上游路径断言解析为同一经确认的固定版本（非 `@latest`／`main`），并记录来源与认证边界。

## 执行边界

具体 Rust/App 测试过滤器须在实现后用相应测试列表检查（Rust 使用 `cargo test -p <crate> <filter> -- --list` 后收窄；Tauri 使用项目官方封装 `bun run test:tauri <filter>`，且只在与 AB 构建协调人确认机器级时段后运行）。这些是**实现后才有意义**的检查，不表示当前存在同名测试，也不表示已执行。真实授权、真实模型下载、外部配置、许可结论和跨平台原生行为需另行获批与验收。
