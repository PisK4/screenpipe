# 044 既有分类兼容合同

基线：`d8ec4486da76568522231104c291e06afc9d12e1`。

- 四ID精确值及顺序：`["github", "gitlab", "hackernews", "wikipedia"]`；不新增、重排、删减。
- 每ID路由到`app.<id>.web_content`，App scope、parser_version=1、schema_version=1、priority=120；平台Macos/Windows/Linux，Title/Description/Value/Children/DomIdentifier/DomClasses顺序保持；kind顺序Conversation/Message/Document保持；app_ids/executables为空，URL pattern取对应catalog profile原值。
- 注册四专用parser的相对顺序不变；随后ChatGpt、Claude、Obsidian、native、family注册原文不变。registry自身排序规则不改，不能只看排序后结果推断注册顺序。
- catalog两处family排除同一名单；专用parser的NotHandled不进入family。其它60目标、27parser和公开导出不变。
- 无新公开Interface、额外wrapper、数据迁移或运行分配；web_content构造、parse及helper逐字不变。
- 真实网站/OS采集不在本次常量归属验收面；URL fixture只是输入文本，不发网络请求。
