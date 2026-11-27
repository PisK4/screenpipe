<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 批次四十一：C195 national_id 复核

日期：2026-11-27。复核基线：`8912a5982038716dfc24d216ad65da43c9721da3`（本分支批次四十校正后）；产品源码 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`。

## 结论

- **C195 `crates/screenpipe-redact/src/adapters/national_id.rs`：reviewed + keep**。文件是结构化证件/金融/加密地址的**纯校验函数目录**：98 个 `pub fn(&str) -> bool`、13 个私有 helper、5 个顶层常量表，无状态、无 I/O 编排、无共享检测或渲染管线。2289 行中 1–1780 是校验实现，1782–2289 是 28 项内联测试。
- 不写切片、不建 worktree。拆分只能按国家/地区/币种做分类学切分，或迁出加密地址子集；前者不减少调用方要学的 Interface，后者要改公共路径或加 re-export 浅层，均不符合 Depth/Locality 收益。
- G02 组本候选后 pending 归零（此前 G02 已 reviewed 31 项）。queue 顶层计数：investigation pending 110 / reviewed 130；decision undecided 110 / keep 112 / refactor 18；implementation not-started 235 / implemented 5；acceptance not-run 235 / passed 4 / blocked 1；integration not-integrated 236 / integrated 4。
- **本批仅静态复核**。未运行 Cargo、测试、`pii_eval`、真实录制、redact 集成或任何 PII 数据；acceptance 仍 not-run。keep 只表示结构决策，不表示功能验收通过。

## 版本与限制

- `origin.blob`、`current.blob` 与 `git ls-tree` 的 `Master-2`/本分支 blob 均为 `60e5e1d3ac928ae674963b9610193361e4af3168`；`drift: unchanged` 不是本轮职责结论，完整读文件后才能确认。
- 全文阅读（2289 行）并静态核对 caller、测试、公共导出；未编译、未跑测试、未跑 example。
- 未读取真实录制、凭据、用户 PII；未调用付费模型或外部业务；未改 OS 授权、采集、暂停/过滤、PII 释放或 SQLite writer 合同。
- 测试计数是静态声明数（`#[test]`/`#[ignore]`），不是运行结果。

## 职责与分区

模块文档（`:5-20`）明确：这些函数只做 checksum 校验，服务于 `super::regex` 的确定性检测器。单纯“12 位数字”形状不足以成为检测器；校验位把形状变成检测器（Aadhaar 随机 12 位约 10% 通过 Verhoeff，IBAN 约 1% 通过 mod-97），弱校验项再由 `regex.rs` 的上下文关键词兜底。每个 validator 接收**原始 regex 匹配文本**（含分隔符、字母、大小写），自己归一化。

| 行区间 | 内容 |
|---|---|
| `:22-28` | `digits`：只保留 ASCII 数字 |
| `:30-146` | Luhn、IBAN、西班牙 DNI、巴西 CPF |
| `:148-206` | Verhoeff 表、Aadhaar |
| `:208-301` | 支付卡 IIN+长度+Luhn、西班牙 NIE、美国 ABA/NPI/DEA |
| `:303-453` | ISIN、CUSIP、SEDOL、VIN |
| `:455-750` | 欧洲证件：BSN、TFN、德国税号、中国身份证、PESEL、瑞典/南非/土耳其/芬兰/法国/比利时/挪威/意大利等 |
| `:752-944` | IPv6、ICCID、Base58Check、XRP/BTC/LTC/ETH、bech32/bech32m |
| `:946-1247` | 欧盟 VAT 批：德/法/意/比/奥/波/丹/希/克/葡/芬/卢/瑞典/爱尔兰/瑞士等 |
| `:1249-1541` | 亚洲/美洲/中东证件 |
| `:1543-1626` | NHS、LEI、IHI、eSIM EID、ABHA、Medicare MBI |
| `:1628-1780` | 第二批欧盟 VAT/个人码 |
| `:1782-2289` | `#[cfg(test)] mod tests`，28 项测试，0 ignored |

顶层常量：`VERHOEFF_D`、`VERHOEFF_P`、`VERHOEFF_INV`（`:150-176`）、`BASE58_BTC`（`:815`）、`IE_ALPHABET`（`:1094`）。其余表是函数内 `const`（西班牙字母表、Ripple 字典、bech32 charset、BCH 生成多项式），不跨函数共享。

## Interface 与调用方

- 公共路径：`crates/screenpipe-redact/src/adapters/mod.rs:33` 的 `pub mod national_id;`，即 `screenpipe_redact::adapters::national_id::*` 是 crate 公共 API。
- 公共面：98 个 `pub fn`，统一签名 `fn(&str) -> bool`；另有 `verhoeff_check_digit(payload: &[u8]) -> u8` / `verhoeff_valid(&[u8]) -> bool` 两个显式参数函数。私有面：13 个 helper（`digits`、`to_digits_str`、`expand_alnum`、`luhn_slice`、`cf_odd`、`base58check_alpha_ok`、`base58check_ok`、`bech32_polymod`、`digits_mod`、`iso7064_mod11_10`、`wsum`、`alnum_mod97`、`two_pass_mod11`），无私有类型、无私有 trait、无状态。
- 生产 caller：`src/adapters/regex.rs:27` 导入 `adapters::national_id`，并在静态 `DetectorSpec` 表里以 `Some(national_id::...)` 函数指针挂载 97 个 validator（如 `:210` IBAN、`:226` VIN、`:252` 信用卡、`:698` 泰国、`:1019` 多米尼加）。`regex.rs` 的模式顺序、subtype、上下文关键词与校验指针是另一个 owner（C197 keep），本文件不复制这些语义。
- example caller：`examples/pii_eval.rs:24` 导入 `nid`，使用 92 个 validator 构造/评估测试向量。移动函数会改变 example 的公共路径或迫使新增 re-export。
- `verhoeff_valid` 在文件外没有引用，只在 `aadhaar`、`india_abha` 与本文件测试中使用；它是公开 API，删除/私有化是产品 API 变更，不是本次重构。
- 测试：本文件 28 项 `#[test]`，0 ignored，覆盖已知公开向量、构造向量、往返稳定性和负例；`regex.rs` 另有使用 `national_id::verhoeff_check_digit` 的测试。crate 的 `tests/` 目录（`privacy_stress.rs`、`privacy_release.rs`、`worker_integration.rs` 等）不直接按名字引用本模块，只通过 `RegexRedactor` 间接覆盖。

## Depth / deletion test

- 单个 validator 是深 Module：Interface 只有 `&str -> bool`（以及“接受原始匹配文本、自己做归一化”的约定），内部隐藏长度/前缀门、字符归一化、加权表、校验位、特殊拒绝规则（CPF 全同数字、VIN 必含字母、ETH/bech32 大小写规则等）。调用方不需要知道任何算法。
- 98 个函数共享同一种 Interface 形状，正好可被 `regex.rs` 当作函数指针表使用；这是 Leverage，不是浅层。
- 删除本 Module 会把 98 类 checksum/归一化规则推回 `regex.rs` 或每个 caller，PII 检测的假阳性/假阴性知识随之扩散；deletion test 明确判定“保留”。
- Locality：每个格式的算法、边界和测试在同一文件；改一个国家的校验规则只需动一个函数和对应测试，不会跨多个模块。
- 文件大是**格式广度**造成，不是多个不相关 job 共置：没有 I/O、没有状态机、没有 detect/render/policy 管线。把“国家证件”“VAT”“加密地址”拆成子模块只会复制同一 `fn(&str)->bool` 形状，并增加模块路径/可见性维护；没有第二种实现或第二个 adapter 需要通过 seam 替换。
- 加密地址子集（Base58/bech32/ETH，约 `:774-944`）确实有独立依赖（`sha2`/`sha3`）与独立领域，但迁出约 170 行会改公共路径或加 re-export，且这些函数同样被 `regex.rs` 以函数指针直接使用；收益不足以抵消 API/路径代价。保留是当前最小完整结构。

## 为什么不 refactor

- 没有“检测引擎 + 渲染管线”可拆：本文件只有纯校验函数；`regex.rs` 的 `Engine`/`detect`/`render_redacted` 在另一个文件（C197 keep），不能把两者混为一次拆分。
- 按国家/地区拆是分类学切分，不是职责切分；每个函数的 Interface 不变，调用方仍要学同样多的名字，Depth 不增加。
- 公共路径被 97 处 `regex.rs` 函数指针与 92 处 example 引用；拆分要么改这些路径，要么新增 `pub use` 浅层，两者都违反“不改 caller/公共面”的 keep 边界。
- 28 项测试直接覆盖本文件 Interface；拆走后测试路径/可见性要跟着改，收益只是文件变小。

## Behavior clues（不在本项修复）

- **C195-B1**：模块文档说明校验位是检测器的核心：随机 Aadhaar 约 10% 通过 Verhoeff、IBAN 约 1% 通过 mod-97；弱校验项由 `regex.rs` 的上下文关键词兜底。任何“放宽校验”的改动都会直接提高 PII 假阳性。
- **C195-B2**：每个 validator 接受原始 regex 匹配文本，自己过滤非字母数字/空白并做大小写归一化；caller 不预清洗。改变归一化会改变所有 detector 的命中边界。
- **C195-B3**：`regex.rs` 用 `Option<fn(&str) -> bool>` 静态挂载 validator；函数签名/可见性/路径是跨文件合同。顺序上这些详细检测器排在 catch-all 卡模式之前，避免 15 位 IMEI 被当 Amex。
- **C195-B4**：Verhoeff 的 `VERHOEFF_D`/`VERHOEFF_P`/`VERHOEFF_INV` 与 `verhoeff_check_digit`/`verhoeff_valid` 是 Aadhaar、ABHA 及测试构造向量的共同基础；`verhoeff_check_digit` 还被 `regex.rs` 测试使用。
- **C195-B5**：加密地址校验依赖 `sha2`/`sha3`：Base58Check 做双 SHA-256 前 4 字节比对；EIP-55 混合大小写做 Keccak-256 nibble 校验；bech32/bech32m 按 witness version 选常量，hrp 只允许 `bc`/`tb`。全小写/全大写 ETH 被当作“无 checksum”接受，混合大小写必须精确。
- **C195-B6**：弱校验/软校验项保留在目录中但由 `regex.rs` 的上下文门控：`denmark_cpr` 注释明确现代号码可能失败、只应与上下文一起用；`us_medicare_mbi` 没有 checksum，只做位置字符集掩码。
- **C195-B7**：明确不发布的算法留有注释：墨西哥 CURP 与 FIGI 只做格式/上下文检测，因为没有可信公开向量，不能编造 checksum（`:752-755`、`:1594-1596`）。
- **C195-B8**：新加坡 NRIC 的 M 系列表未验证，validator 直接拒绝（`:1265` 注释“M-series table unverified; skip”）；这不是 bug，是保守的 PII 合同。
- **C195-B9**：`china_resident_id` 用 ISO 7064 MOD 11-2 映射 `['1','0','X',...]`；`sweden_personnummer` 接受 10/12 位并丢弃世纪前缀；这类格式差异由各自函数承担，不能合并成通用权重表。
- **C195-B10**：28 项测试混合公开向量与构造向量；无公开向量时用确定性 xorshift 搜索一个被接受的值并验证一编辑拒绝，避免落入真实个人号码。测试不是完整算法正确性证明，但能防“永远 false”与不稳定性。
- **C195-B11**：`luhn`/`iban`/`cpf` 等函数被多个 detector 复用（`regex.rs` 中 `luhn` 出现在多个函数指针位置），函数行为变化会跨多个 subtype 传播。
- **C195-B12**：`digits` 只保留 ASCII `0-9`，不是 Unicode 数字；`finland_hetu`、`france_nir`、`ireland_pps` 等对分隔符/字母位置有各自规则；保持逐函数差异。

## Invariants

- 公共路径 `screenpipe_redact::adapters::national_id`、98 个 `pub fn` 的名称、`fn(&str) -> bool` 签名、`verhoeff_check_digit`/`verhoeff_valid` 的参数与返回值不变。
- 每个函数的长度/前缀/字符集门、归一化、权重、校验位、特殊拒绝规则、大小写行为逐字保持。
- 函数对任意 UTF-8 输入不 panic（空串、短串、非 ASCII、混合分隔符均由长度/字符检查拒绝或安全处理）。
- 不改变 `regex.rs` 的模式表、顺序、subtype、上下文关键词、policy 语义或 `REGEX_REDACTOR_VERSION`；不改变 PII 释放、采集、暂停/过滤、凭据处理合同。
- 不新增/删除依赖；不改 `sha2`/`sha3` 使用；不读真实录制/凭据；不运行真实 redact 处理。
- 28 项内联测试保持可发现；`verhoeff_valid` 不因“文件外无引用”被删除或私有化（那是 API 变更，另开决定）。

## 验收前置（接手 Agent 执行，本会话未运行）

```sh
cargo test -p screenpipe-redact --lib
cargo test -p screenpipe-redact --test privacy_stress
cargo test -p screenpipe-redact --test privacy_release
cargo test -p screenpipe-redact --test worker_integration
cargo check -p screenpipe-redact --example pii_eval
git diff --check
```

- 本候选判 keep，没有实施切片；以上命令是若未来触碰本文件时的最小回归集，不代表当前已通过。
- 未运行任何真实录制/凭据/PII 数据；`privacy_stress` 与 example 的隔离前提、eval fixture 可信度仍需接手方核对。

## 风险

- 这是 PII 检测的校验层；任何“顺手修正则/改表/放宽检查”的改动都可能改变脱敏输出，keep 是当前最安全的边界。
- 静态复核不能证明 28 项测试全部通过，也不能证明 `regex.rs` 的 97 个函数指针在运行时都命中预期；acceptance 仍 not-run。
- 98 个公共函数是广目录的固有 Interface；未来若新增格式，应继续放在本文件并用表格测试，不要为单格式新建浅模块。
- `regex.rs` 的上下文门控/顺序是独立 owner（C197 keep）；本文件的 keep 不覆盖 C197 的 PII 行为验收。
- `verhoeff_valid` 文件外无引用但为公共 API；若未来要清理，必须按 API 变更流程，不得在重构切片里删除。

## 下一步

- C195 keep，G02 组 pending 归零；不建 spec/branch/worktree，implementation/acceptance/integration 保持 not-started/not-run/not-integrated。
- 继续按 queue 选择其他组的小候选；本批不 push、不 install、不增删 worktree。
- 若接手方未来要改本文件，先按上面的验收前置跑 redact lib/隔离测试与 example 编译，并把结果写入 PR/evidence，不能把本报告的静态计数当运行通过。
