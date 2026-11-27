<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 129 规格一致性分析

日期：2026-11-28。基线 `de6958848370740a57cc8be8cda6c17811aed6c9`。在实施前只读核对spec、plan、tasks和constitution；本记录持久化该次结论，不是运行验收。

## 发现

无CRITICAL/HIGH/MEDIUM/LOW一致性问题，无未定需求、未映射Task或constitution偏离。只生成一个US1和两个严格串行Task，不加空setup/polish，不分派。

| 需求 | 任务 | 核对点 |
|---|---|---|
| FR-001 | T001/T002 | 五函数单处实现、两pub父路径保留、父测试路径不动 |
| FR-002 | T001/T002 | CA/timeout/redirect/error/warning原文、代理内联CA不归并 |
| FR-003 | T001/T002 | 91/5/1/1590/96合同、Registry至EOF、固定保护与字节可逆 |
| FR-004 | T001/T002 | 真实binary名单/ignored交集与同20+99精确before/after |
| FR-005 | T001/T002 | stable1.98/离线/既有缓存/Seatbelt/temp及真实HOME-Keychains保护 |
| FR-006 | T001/T002 | 每Task完成立即提交、局部与完整候选状态分开 |
| SC-001 | T001/T002 | 维护集中及旧路径兼容 |
| SC-002 | T001/T002 | 同119全名逐项结果 |
| SC-003 | T001/T002 | 原文/范围/集合/哈希与WIP保护 |
| SC-004 | T001/T002 | 两提交及后续独立集成登记 |

总需求6 FR +4 SC，覆盖10/10（100%），Task2，无并行项。需求质量清单16/16仅是质量门槛；没有据此预写测试passed。

## 实施前校正

- 子文件使用use super::*，保留Integration与doc链接ProxyAuth::Header名字作用域；只导入Integration的初步设想已修正，不改变产品或正式证据。
- ignored只针对所选白名单交集，不能要求整个crate不存在ignored；不执行Bee live API/Keychain测试。
- 实际名单由--list核对，不以正则数#[test]替代运行发现。

## 实际只读命令与后续

`SPECIFY_FEATURE_DIRECTORY=specs/129-connections-client SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks` exit0，FEATURE_DIR正确。会话python3 -I断言6/4/2、串行Task、无占位/并行、完整基线一致、无产品diff。extensions.yml不存在，前后无hooks可运行。

后续执行T001及T002，以evidence/acceptance.md及实际独占日志为准；本报告不声称119项已运行、不关闭C114或039。
