# 044 有界设计依据

基线：`d8ec4486da76568522231104c291e06afc9d12e1`。主线程已亲读catalog、web_content全部生产主体及注册/registry/validation/worker关键合同。

- **Decision**：`IDS`移归catalog并命名`READING_SURFACE_IDS`，不新增Module；pub(super)只供parsers父模块。四值按`github, gitlab, hackernews, wikipedia`顺序保持。
- **Rationale**：web_content.rs:13原定义同时服务catalog.rs:740/753的family排除和mod.rs:26的注册；web_content.rs:26又取catalog profile。classification与profiles同owner消除反向依赖，parser仍只消费catalog。
- **Alternatives**：六项一律keep会遗漏这处知识环；新建classifier只放一个常量为shallow Module；给每profile增字段会触及60项和公开结构，远超需要；复制列表制造两份知识。均拒绝。
- **Depth/Locality**：不声称减小公开Interface；只减少一个反向知识依赖。删除新归属后仍须在注册和family排除共享同一分类，不能消失；保留代价是四ID依然必须与具体parser能力一致，未来新增目标要显式验收，不由本片解决。
- **已验证事实**：此前在043干净树跑builtin_catalog5、messaging4、robustness3、web_content21共33项通过；与总控semantic及根manifest/lock/config逐字核对。该历史不是044改后验收，044两Task在本worktree重跑。
- **行为线索不修**：新添未知ID可能注册但parser默认NotHandled且已排除family；source_nodes上限、Claude公告key seed、ChatGPT属性声明等另记。normalize_email/e164实际由DB semantic.rs:1165–1168消费，PersonResolver仅公开再导出/自身测试；不要把二者都称无生产消费。

未决设计问题：无。无真实数据、外网查询或额外调研Agent需求。
