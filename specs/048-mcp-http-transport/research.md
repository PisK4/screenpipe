# C115 当前职责判断

基线 `9ec950403659c46c60347b615a4bb898610780e2`；完整阅读2895行及engine/App实际caller。

- **Decision**：只归位HTTP传输及其测试。现有store管理配置身份、凭据、OAuth和调用锁；HTTP包含session、JSON-RPC/SSE、分页与错误消费；stdio另有真实子进程/平台生命周期，不能混成一种实现。
- **Rationale**：四个生产HTTP调用点（OAuth完成后probe、已存probe、ad-hoc probe、call）只需两个小入口。当前测试与协议分离且和OAuth、存储验证混排；一起归位后，HTTP变更可在同一Module审查。删除该Module会把协议知识与测试恢复到混合owner，不是删除一层透传。收益是内部Locality，不是公共Interface或Depth数字提升。
- **Alternatives considered**：不动有最低迁移成本，但继续混合HTTP/stdio/OAuth的变更和验证；全拆transport需要验证Windows/子进程，本片没有这种必要；统一trait/公共transport是假想扩展，拒绝。
- **精确代价**：新增私有文件、两项pub(super)入口与父use；共享truncate仍由父持有，子显式引用，不能复制。只HTTP使用的NotContains迁子，OAuth的CodeVerifierWithinSpec留父。父级tests共享假服务器helper是测试fixture，不是产品接口。
- **测试隔离**：25原测试无真实stdio spawn。SecretStore两项使用SqlitePool `:memory:`与显式None key；store::new只建表，不打开keychain。HTTP全部wiremock随机loopback。为避免泛放行127.0.0.1，runner预留端口并令fixture显式bind；沙箱只允许这些端口。被抢占时绑定失败，不能重用服务或退回宽泛权限。
- **历史行为线索，不修复**：JSON/SSE id不匹配仍接受；initialize失败仍继续；SSE第一非notification数据可被接受；完整body先读取再截断。均由机械原文及新增合同固定，不借迁移修正。
- **未覆盖**：真实服务/认证/CLI/子进程、App native、Windows/Linux、负载与完整权限链，均不在此局部验收范围。C115剩余职责仍须独立判断，不以此关闭整候选。
