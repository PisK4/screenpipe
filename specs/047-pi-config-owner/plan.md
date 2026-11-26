# Implementation Plan: Pi 配置职责归位

**Branch**: `feature/pi-config-owner` | **Date**: 2026-11-26 | **Spec**: [spec.md](spec.md)
**Input**: `specs/047-pi-config-owner/spec.md`
**代码基线**: `5c1f06e25c071491dcb9612809f85432446445cf`；产品无 diff，Pi blob `f406860e2b38c1f2a8860e6d10ec40647c1a9810`。setup-plan 输出的 `BRANCH=047-pi-config-owner` 是由目录推导的 context，不是实际 Git 分支；已现场核对真实分支如上。

## Summary

只把配置 Implementation、锁/常量和 19 项配置测试迁入私有 `pi/config.rs`，不将 `pi.rs` 改名为 `mod.rs`。父级显式 re-export 原 8 个公共函数；`impl PiExecutor { ensure_pi_config }` 原文置于子 Module，方法路径不变，无 stub/转发 wrapper。收益仅为配置协议与测试的 Locality，不宣称 Interface 缩小或 Depth 提升。

## Technical Context

- **模块与路径**：`crates/screenpipe-core/src/agents/pi.rs`、新 `crates/screenpipe-core/src/agents/pi/config.rs`；固定核心调用方与 example，不修改 App/engine。
- **语言与依赖**：既有 Rust、anyhow/serde_json/tempfile/tracing/std；Tokio 测试。stable Rust/Cargo 1.98，offline/locked；不新增依赖。
- **接口与调用方**：8 个 free functions + 1 inherent method，详见 [兼容合同](contracts/config-owner.md)。调用方搜索包含纯文档提及，T001 清单区分实际消费和文字引用；既有 caller 逐文件 hash 固定。
- **数据与部署**：不操作真实配置或数据，无部署/安装；全是内部分组。Unix chmod、seed 锁/DONE、错误与文件发布方式原样。
- **验证工具**：新 `scripts/checks.py` 的 baseline/after/verify，使用 sandbox-exec + Cargo，单独 example compile；不编 App native。
- **性能与资源约束**：不改变执行路径和算法，不添加锁/缓存/队列/间接调用，不编造吞吐或负载验收。B1..B5 不修。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | spec 固定完整 SHA，C122 仅资料，039/整候选不随本片关闭 |
| 复用与兼容 | 原文迁移，显式旧导出与原方法，无新 Interface/Adapter/trait |
| 录制/单 writer/隐私/资源 | 不接触采集/DB/权限；测试临时根、禁网、真实 HOME 读保护；无真实业务 |
| 本地 eval/平台 | 前后66项+example compile；App/Windows/Linux/真实Pi明确not-run；043不变 |
| 需求/任务/验收 | T001→T002，两次立即commit；真实失败保留，验收矩阵逐FR |

规划前及设计完成后均通过；无原则偏离、无 NEEDS CLARIFICATION。

## Project Structure

### Documentation (this feature)

```text
specs/047-pi-config-owner/
├── spec.md / plan.md / research.md / quickstart.md
├── checklists/requirements.md
├── contracts/config-owner.md
├── tasks.md / acceptance.md
├── scripts/checks.py
└── evidence/manifest.json + baseline.log + after.log + verify.log
```

不新建 data-model：没有新实体/格式/状态机。既有配置合同只在 contracts 记录，完整名单/原文指纹只在 T001 manifest 固定。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-core/src/agents/pi.rs` | 修改 | 加私有module与显式8项re-export；仅删除已迁移原文，其他生产/测试保持字节 |
| `crates/screenpipe-core/src/agents/pi/config.rs` | 新增 | 唯一配置owner；原私有helper、锁/常量、8函数、inherent method与19测试 |
| `specs/047-pi-config-owner/**` | 新增/更新 | 本片SDD、工具、固定manifest与独占证据 |
| `docs/refactoring/README.md`、`queue.json` | 验收后独立登记 | 仅局部切片；不把C122顶层提升为passed/integrated |

其他产品、依赖、资产、构建、feature文档不改；没有用户行为变化，不伪造feature文档的行为更新。

## Implementation & Dependencies

### 固定迁移闭包

以基线函数/常量为锚，由 T001 机械保存原文区段范围/hash；以下行号只是核对提示，不作为可漂移规则：

1. `PI_SETTINGS_LOCK`（:22）；`USER_SKILL_SYNC_LOCK` 留父。
2. compat 两私有常量与 `apply_custom_provider_compat`（:105–186）。
3. `PiExecutor::ensure_pi_config` 连同 doc（:1088–1285）；新增一个子 Module 内的 `impl PiExecutor` 外壳，不改方法文本。
4. 配置根至 `get_pi_config_dir`（:2110–2412）：包含 `pi_config_dir`、`managed_bun_command_to_repair`、`apply_pi_package_manager_settings`、`write_pi_settings_atomic`、`ensure_pi_package_manager_settings`、`ensure_pi_settings_defaults`、`ensure_pi_startup_settings`、`ensure_pi_startup_settings_inner`、`pi_extension_package_source`、`is_required_pi_extension_source`、`normalize_required_pi_extension_setting`、`pi_package_source_matches`、`pi_settings_enable_package`、`pi_package_enabled`、`get_pi_config_dir`。
5. `PI_MIGRATION_MARKER`、`seed_pi_config_from_global`、`seed_from_global`、`api_key_credential`、`upgrade_legacy_pi_credential`、`upgrade_legacy_pi_credentials`、`upgrade_legacy_pi_credentials_at_path`、`write_auth_json`（:2449–2724）。

子 Module 显式依赖 `super::{find_bun_executable, PiExecutor, REQUIRED_PI_EXTENSION_PACKAGE}`，以及既有 std/anyhow/json/tracing/tempfile/dirs 和 `crate::paths`。私有项保持私有，不为测试增加 pub(super)。`get_pi_config_dir` 的调用只在迁移方法/测试内，无父级新增私有导入。父 `apply_pi_isolation_env` 经原名 re-export 调 `pi_config_dir`，C121后台刷新责任留父。其余调用继续原路径。

唯一允许的 doc 文本例外：`pi_config_dir` 的 intra-doc 目标 `apply_pi_isolation_env` 改为显式 `super::apply_pi_isolation_env`，显示文字不变；不为文档链接引入 unused import。其余 doc/cfg/ignore/错误/字符串/顺序保持原文。新文件 header、中文模块说明、imports、impl/test外壳与父module/re-export是全部允许新增结构。

### 测试归属与映射

19项名单见 contracts；T001 manifest逐项保存属性、doc、函数原文hash。它们都只依赖配置helper、`PiExecutor`、固定扩展版本、`json!`、std/tempfile；没有父 `tests` 的共享helper。子 `#[cfg(test)] mod tests { use super::*; }` 已能访问 `get_pi_config_dir`、`PI_MIGRATION_MARKER` 以及从父导入的 `PiExecutor`/`REQUIRED_PI_EXTENSION_PACKAGE`。无需复制测试工具或放宽可见性。

75项声明分成：19迁移，56留父。66项实际白名单分成：19新前缀 + 47旧前缀；9排除仍留父。逻辑名/属性/断言不变：

- before：`agents::pi::tests::<name>`（66项）。
- after：19项 `agents::pi::config::tests::<name>`；其余47项保持旧前缀。
- ignored `pi_subagents_parent_child_e2e` 留父，不运行；平台/ignore排除集合沿C122核定的9项，但本片独立manifest与日志。

### 两个顺序实施Task

T001：固定基线原文/8+1签名/75属性/66逻辑名及19映射、依赖/资产/caller/全部worktree指针与历史证据；写新runner并跑隔离baseline（66测试+example compile），通过即单独commit。

T002：严格按固定原文生成两产品文件，after（66+example）、verify、主线程connected review与acceptance；通过立即单独commit。之后状态登记与本地no-ff集成是总控交付，不挤进T001/T002，不改历史039或C122日志。

## Migration & Recovery

没有真实数据迁移。T001保留未改产品版本；T002失败保留diff和独占失败日志，不reset、不覆盖、不放宽沙箱、不下载。需要重试必须先说明原因、固定新日志名，不原地重跑覆盖。任意范围扩大先修规格/计划并重新analyze。

## Validation Plan

执行从PRIMARY发起，子进程cwd为047；每次SDD脚本显式 `SPECIFY_FEATURE_DIRECTORY=specs/047-pi-config-owner SPECIFY_FEATURE_NO_PERSIST=1`。新runner使用绝对自身路径定位ROOT。

| 需求 | 精确命令/操作 | 环境 | 预期 | 证据 |
|---|---|---|---|---|
| FR-001/002/003/005 | `python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py verify` | 只读Git基线与工作区 | 迁移原文、预期父子完整内容、8+1、75属性/19映射、未动caller/依赖/资产/指针/历史证据匹配 | `evidence/verify.log` |
| FR-004/006 | `python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py baseline` | stable1.98、禁网/temp、既有缓存 | 66 passed/0failed/0ignored；example compile exit0 | `evidence/baseline.log` |
| FR-004/006 | `python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py after` | 同上，精确映射 | 相同66逻辑名通过，19新路径；example compile exit0 | `evidence/after.log` |
| FR-007 | `git diff --check`；逐Task commit与connected-code主线程review | 本地 | 仅批准路径；无stub/重复owner/夹带；状态保守 | acceptance、Git |

两侧Cargo子命令（runner记录实际完整argv/env/profile）：

```text
cargo test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1 <manifest内66个完整名称>
cargo check --offline --locked -p screenpipe-core --features acp --example pi-settings-migrate
```

稳定toolchain、既有 `feature+atomic-text-writer/target`、缓存必须存在；不下载。临时HOME/TMPDIR与新数据根，白名单env；不继承真实token/PI_AGENT_DIR。Bun PATH及四绝对探测位置不存在。Seatbelt禁network、真实HOME内容读（仅toolchain/cache/本worktree/target例外）、Keychains读。不是全面HOME写拒绝，写隔离依赖临时根与已审白名单。保护当前19个注册worktree指针的hash/不存在状态；T001按现场重算数量，变动即停。保护C119/C120/C121及C122既有证据，不导入执行历史runner。

只检查example，不执行其main。App native/Windows/Linux/真实Pi/Bun/Provider及完整权限/负载链not-run；043blocked不变。
