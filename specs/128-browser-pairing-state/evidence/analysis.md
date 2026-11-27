<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 128 实施前只读分析

日期：2026-11-28；基线 `49a5b621da3c209a898d53cb866d0c5e83feb863`。此文件在分析结束后由 implement 保存，不代表分析阶段写文件。

## 结论

spec/plan/tasks 与 constitution 1.0.0 无阻断、歧义、重复或冲突；未映射 Task 为0。六FR、四SC共10项，两Task严格串行，覆盖100%；requirements 16/16仅为需求质量门槛。

| 项 | Task | 实际实现前要求 |
|---|---|---|
| FR-001/002、SC-001 | T001/T002 | 188/2458/193、16可见性、6接线、公开State路径、旧handler不动 |
| FR-003、SC-003 | T001/T002 | 全文/逆变换/固定保护集合哈希、router/tests后缀 |
| FR-004、SC-002 | T001/T002 | 五负例、同组99精确全名，0failed/ignored |
| FR-005 | T001/T002 | 白名单env、离线缓存、Seatbelt、临时HOME与真实HOME-Keychains保护 |
| FR-006、SC-004 | T001/T002 | 每Task实测后即时提交，版本/命令/结果及未测项 |

三个输入类型须父私有重绑定供旧sibling使用；返回类型及Response.id同样须最小pub(super)，不能误判为私有。State保持pub并在父pub use，不是新增公共Interface。原imports被旧子模块复用，暂不变；编译必须由演练证明。

精确前提命令：

```text
SPECIFY_FEATURE_DIRECTORY=specs/128-browser-pairing-state SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
```

exit0，返回本片绝对FEATURE_DIR，AVAILABLE_DOCS包含quickstart.md/tasks.md。hooks配置不存在；feature.json未持久化。分析未改产品或其他文件、未分派/联网。

无需要用户再次决策的修订，衔接implement。分析不是运行验收；真实挂钟TTL、HTTP/扩展端到端及真实服务/凭据/App/native等仍需保留not-run。
