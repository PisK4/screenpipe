# 131 调查：连接存储与实例规则

日期：2026-11-28。基线 `4492fda0e5843d35d3439d11a218af69a917d572`；源父1415行/49813字节，SHA-256 `74e6f07b3b2c1050f166e77e75700c599b0ae63dc337bbf05c83bb8889bec13e`。前序职责证据为 `docs/refactoring/evidence/c114-remaining-review.md`，不能当作本片运行结果。

## 职责与范围

原381–456的凭据类型、归一、legacy读写和读取回落76行，488–529的保存/删除42行，830–901的实例key与实例加载72行，共190行；有序移入私有store。它集中既有两种存储来源的优先级、错误与实例组合规则，不新增可替换抽象或包装层。删除该职责只会让同一规则回到manager及调用方，收益是维护Locality，不声称Interface缩小或Depth增长。

父六行接线；子标准header4+父级导入2+190减尾空行1=195行，父1415−190+6=1231行。只五个声明增加`pub(super)`：normalize_credentials、save_connection、remove_connection、make_key、load_all_instances。store_path仍私有。新子与父必须可逆，不重新格式化正文、不翻译已有注释。

## 已核实的调用方

- 父manager在原600/765调用normalize_credentials，605/692/771调用save_connection，683/803调用remove_connection，630/766/801调用make_key，796调用load_all_instances。
- `context.rs:24`使用父作用域的load_all_instances；父私有use能否通过兄弟`use super::*`维持解析，需本片演练实际编译，不以静态推测作为结果。
- `external_memory_sync.rs:33`导入父路径load_connection/SavedConnection，原244/315/323附近使用；五个旧公开名字由父pub use保留：SavedConnection、load_store、save_store、load_connection、parse_connection_key。仓内未找到调用不等于可收窄pub。
- is_connection_configured留父，仍组合registry/OAuth与load_connection；manager/tombstone、registry/trait/类型、require_str/safe_connection_config及所有旧tests/caller、129client和130context原文不动。

## 不能借迁移改变的语义

load_store读取或解析失败为空map；save_store现有pretty JSON+非原子write；load_connection只在SecretStore读取成功Some时优先返回，否则legacy；save_connection存在SecretStore时失败直接传播，不回落legacy；remove_connection先delete，失败提前返回，再清legacy，仅实际移除才写回，非两处事务。normalize_credentials移除已声明的空白字符串字段，不新增required校验。parse_connection_key只首冒号拆；load_all_instances先SecretStore后legacy，按Option<String>去重并排序。字节与范围核对用于证明这些实现不变，不声称完整故障矩阵已运行。

## 回归和保护

原样复用130的connect21（父18+Bee离线CA2+Trello渲染1）与engine99；profile AST相同。实际binary先列父18/engine99，再精确名单列表、所选ignored交集空、exact单线程逐项运行。独立runner在selfcheck实际通过：76/42/72、6接线、5可见性、1231/195、完整逆变换、名单相同、拒绝错误输出与列表、日志捕获去尾空白。

本片不补双存储矩阵或扩大名单。Bee离线CA不等于pairing协议；现有120不覆盖全部存储/渲染/路由分支。既有target/ORT/sccache和隔离不可用即blocked，不换入口。真实数据/凭据/服务、App/native、多平台、性能not-run；043blocked不重试。主九WIP与129/130历史证据不改，不push/PR/发布/安装，不关闭C114/039。

## 前置辅助检查说明

一个通用ignore探针要求任意`.env.*`，但本仓只明确忽略`.env`/`.env.local`，断言因此失败；未创建环境文件，不为此扩大本片修改.gitignore。后续按实际涉及的target/node_modules/.env/.env.local核验通过。新runner和日志精确纳入证据，可能需要force add受全局忽略的本片文件，不使用宽泛暂存。

一条派生runner复合Bash被worktree隔离检查拒绝，未执行；遵照提示拆分为目录创建、单文件复制、专用Edit及单独selfcheck，没有更改权限或隔离策略。
