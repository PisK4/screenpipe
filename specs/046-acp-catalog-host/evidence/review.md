# 046 主线程 connected-code 复核

2026-11-26，T002未提交工作树，HEAD `0a7dd9d7085657b9d5e5419a659207203bafcb50`。本次将catalog驱动的宿主职责与12项测试归入私有Module；父保留原导出，协议状态owner不变。不派Agent，不运行workflow。

## 负载与范围

假设现行单用户本地App，可有多个ACP会话和后台Pipe；不假设云端多租户。没有新增进程、锁、I/O、缓存、数据写入或每回合工作；本片不以性能数字证明重构收益。

## 已读及真实流程

- 读父runtime diff、新 `runtime/catalog.rs:1–965`全部Implementation与测试，逐项对照基线四个生产块、五组测试及T001 manifest；所有cfg/doc/错误保持，只有六项可见性、一处include路径、固定mod/use/test imports变化。未迁移文本由完整字符串比较约束。
- `runtime.rs:12–20`→`acp/mod.rs:23–28`维持公共面；`executor.rs:94–138`与App `pi.rs:4359–4424`仍用成对cloud set/clear，不认识catalog schema。`pi.rs:6333–6387`四个commands仍调用原安装状态、显式安装、显式登录、缓存提示入口；ID校验位置不变。
- `RuntimeConfig`在`runtime.rs:337`使用相同`builtin_agent`；catalog的Npx/Binary命令、args顺序、未知ID回退与静态资产保持。`include_str!`解析仍指向原资产，pin与内容摘要不变。
- 登录提示`external_auth_command`只生成展示字符串；App外部登录用catalog静态argv，协议terminal-auth在`runtime.rs:2970–2980`继续提供advertised argv。两种来源未混淆；300秒wait/kill、错误、no-window helper及默认data-dir helper原样。已读`paths.rs:1–22`与`no_window.rs:1–61`确认调用仍是原实现。
- `catalog.rs:5,215–217`复用父`runtime.rs:83–99`唯一`RUNTIME_ONLY_ENV`；未复制清理名单。adapter在`runtime.rs:4254–4274`仍先scrub/envs后覆盖profile；与catalog login用同一隔离Implementation，覆盖两项变量但不读取/seed外部凭据。
- installer `catalog.rs:286–447`完整读取：精确URL/最终response URL、输入上限与shebang、下载/执行预算、env_clear/白名单、kill_on_drop、错误尾部及平台cfg保持。PATH/cache `:450–622`完整读取，仍是原best-effort与可能执行login shell的语义，没有重排成纯查询。
- 父`runtime.rs:563–599`保留stderr映射与supervised command；`:4220–4446`保留HTTP MCP启动、adapter准备、四路退出、tree terminate→child wait→HTTP children→terminal清理。catalog只提供HTTP MCP选择，不持其进程。
- 已读App `main.rs:378–386` observer注入、`provider_automations.rs:600–704`宿主投影、engine bin`:280–309`hidden mode与engine `cli/pipe.rs:1–42`装配。它们均为字节不变的相邻链，不声称整份大文件完成新职责调查。

## 结果与限制

没有确认的Must fix/Should fix行为缺陷；本切片可交付。原有C119-B1..6仍只是历史线索，不在此修复，也不把既有弱URL检查或PATH并发风险记为新回归。

after命令实际外层/Cargo exit0，80 passed/0 failed/0 ignored；11项路径映射及其余69项完整名称均逐项ok。verify原文、cfg、全部测试、依赖/资产/caller/pointer/保护日志通过。

新增`runtime.rs:14`的`cloud_provider_base_url` unused-import warning如实保留：该函数原为父public、未经acp/mod对外转出；按已审合同保持同名re-export，不为消warning删除入口、改测试调用或加全局抑制。实际编译/测试通过，但不宣称warning-free或`-D warnings`验收。原`block v0.1.6` future-incompat warning也保留。

未检查：真实安装/登录/Provider/MCP/Keychain、App native、Windows/Linux、pin1.94、性能/压力及完整隐私链；install_status只编译未运行。合成结果不等于平台或真实业务证明。043 blocked不变。
