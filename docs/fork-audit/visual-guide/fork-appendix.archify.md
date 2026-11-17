# 旧分支迁移附录 {#fork-appendix-guide}

旧 fork 按子项提供参考，当前 main 上的 Infra 改造另走主线。

- 去门禁需求按上游真实调用链重做。
- 中文译文迁入上游 GT／gt-react。
- 品牌、Intent Card 和目录改名不迁入新版。

@answer scope="历史审计附录 · 旧 fork 8a290007e · 统计沿用原审计"
@meta locale=zh-CN style=clean quality_profile=showcase

## 旧个人分支哪些迁，哪些不迁？ {#fork-map}

@tree id=fork-tree title="历史改动包的新版去向"
| fork | F01–F12 历史改动 | - |
| adopt | 已定迁移方向 | fork |
| f01 | F01 去门禁需求重做 | adopt |
| f05 | F05 中文迁入上游 i18n | adopt |
| evaluate | 单独评估 | fork |
| f03 | F03 错误呈现修复 | evaluate |
| f06 | F06 Soft-light 后续候选 | evaluate |
| cjk | F09.4 CJK 全局检索 | evaluate |
| tools | F10 构建工具按需参考 | evaluate |
| skip | 已定不迁入 | fork |
| f04 | F04 默认目录改名 | skip |
| f07 | F07 Cue 品牌 | skip |
| f08 | F08 Intent Card | skip |
| f09 | F09.1–3 Pi 定制 | skip |
| archive | 保留历史与独立核对 | fork |
| f02 | F02 模型默认值作参考 | archive |
| f11 | F11 合同与调优资产 | archive |
| f12 | F12 许可证单独核对 | archive |

| 改动包 | 新版处理 | 具体边界 |
| --- | --- | --- |
| F01 本地个人版模式 | 需求重做 | 修改上游真实调用链，不复刻旧双模式 |
| F02 本地模型与日报 | 旧实现供参考 | 现有本地／BYOK 功能仍受开放目标覆盖 |
| F03 错误呈现 | 按新版对照 | 可以独立迁，先比较上游逻辑 |
| F04 默认 ~/.cue | 不迁入 | 真实用户数据另定路径，不移动旧目录 |
| F05 中文 | 迁译文 | 使用上游 GT／gt-react，避免两套语言机制 |
| F06 Soft-light | 后续候选 | 当前未定整套视觉重做 |
| F07 Cue 品牌 | 不迁入 | 用户文案与协议标识分开 |
| F08 Intent Card | 不迁入 | 旧表、迁移和运行资产按历史保留 |
| F09.1–3 Pi 定制 | 不迁入 | 技能装载、prompt、输出预算分别看 |
| F09.4 CJK 检索 | 单独评估 | 全局搜索修复，不随 Pi 一起删 |
| F10 构建工具 | 按需参考 | 使用当前官方构建入口和队列 |
| F11 文档资产 | 保留或归档 | 规划与合同不冒充已实现功能 |
| F12 LICENSE 删除 | 独立核对 | 删除文件不会改变既有许可条件 |

## 三个基线怎样分开读？ {#baseline-map}

| 基线 | 回答的问题 | 读取方式 |
| --- | --- | --- |
| 上游 main c16ac155a | 当前产品有什么 | 当前架构、功能面与源码证据 |
| 旧 fork 8a290007e | 个人分支改了什么 | F01–F12 与原始统计附录 |
| 目标形态 | 下一步要怎样改 | 不做登录的版本要求与 Infra 建议 |

@callout level=note title="历史统计只说明当时增量"
| 111 个提交、370 个净变更文件、170 个模拟合并冲突路径来自旧审计。 |
| 新版改造工作量需按当前依赖另行估算。 |

## 哪些操作容易破坏迁移？ {#migration-checks}

- [ ] 不整条合并旧 fork，也不整批反向回退 intent 提交。
- [ ] 不全局替换 .cue、.screenpipe 或协议名称。
- [ ] 不删除或改写已经执行的 migration。
- [ ] 共享文件按具体改动核对，不整文件取一侧。
- [ ] 确认 ~/.cue 现有数据的继续读取方案。
- [ ] 不移动、清空或覆盖真实用户数据来验证新版本。
- [ ] 删除功能后清理失效文档和技能入口。
