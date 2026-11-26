# 047 设计核实

基线：`5c1f06e25c071491dcb9612809f85432446445cf`，Pi blob `f406860e2b38c1f2a8860e6d10ec40647c1a9810`。不派Agent、不启Workflow、不查询真实数据。

## 1. 方法归属无需wrapper

- Decision：把原 `ensure_pi_config` 方法置于私有子Module的 `impl PiExecutor`，保留 `PiExecutor::ensure_pi_config`。
- Rationale：本机 stable rustc 对下述最小fixture执行 `rustc --edition=2021 --crate-type=lib <temp>/lib.rs -o <temp>/libmodule_check.rlib`，临时HOME/PATH，exit0；只编译、不执行。证明类型定义与inherent impl可分文件/Module，不需要转发层。真实产品仍须T001/T002编译验证。
- Fixture：`pub mod parent { pub struct Executor; mod config { use super::Executor; impl Executor { pub fn config() -> u32 { 7 } } } } pub fn caller() -> u32 { parent::Executor::config() }`
- Alternatives：父方法委托子helper会新增wrapper，拒绝；改pi.rs为pi/mod.rs会扩大移动，拒绝。

## 2. 配置测试没有父tests共享helper

- Decision：19项原文迁入子Module tests，只需 `use super::*`。
- Rationale：逐项读取4853–5812之间的19段正文并以函数同缩进闭合行切出；依赖只有配置helper、PiExecutor、版本常量、json/std/tempfile。没有父tests的fake_agent_output或with_shared_user_token调用。
- Diagnostics：初次以“下一项测试声明”作为区段尾，最后一项误纳后续token测试，显示with_shared_user_token；改用同缩进函数闭合后排除该伪依赖。首次公共签名regex强求`->`，漏隐式unit返回；随后允许无箭头并取得全部8+1。这是只读盘点校验问题，不是产品测试失败。
- Alternatives：`super::super::tests`可见性桥或复制helper均无必要。

## 3. 私有闭包与doc链接

- Decision：按plan五生产原文区段与19测试移位，PI_SETTINGS_LOCK及两个compat常量随owner。除一个intra-doc目标限定外不改原文。
- Rationale：get_pi_config_dir只供配置方法/测试；其余私有函数均闭合。子Module依赖父Bun发现、类型、扩展版本；isolation env留父并复用公开re-export。`pi_config_dir` doc指向留父的isolation env，使用显式父路径保持渲染文字，不引入仅供doc的unused import。
- Alternatives：迁入isolation env会带入C121后台刷新职责，拒绝；新增trait/Adapter不对应真实变化点，拒绝。

## 4. 新证据而非复用历史结果

- Decision：047新runner/manifest/独占baseline/after/verify日志，前后66逻辑名，19路径映射；example单独离线compile。
- Rationale：C122--lib运行未编译example，历史HEAD/日志不能当047baseline。Rust module改路径需要精确新名称而非模糊filter。
- Alternatives：只跑19配置测试会丢失相邻回归；重跑C122或修改历史PREFIX破坏证据，拒绝。

## 5. 非目标和风险

保持models/auth并发、seed DONE/marker、streaming资源、retry PID及App/core分叉线索原样。没有真实Pi/Provider、App、其他平台与完整隐私链证明；无数据模型变更、无新data-model工件。既有warning如实保留，不借结构切片修复。
