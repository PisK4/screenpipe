# Implementation Plan: 专用阅读面分类职责归属

**Branch**: `feature/semantic-reading-classification` | **Date**: 2026-11-26 | **Spec**: [spec.md](spec.md)
**Input**: `specs/044-semantic-reading-classification/spec.md`
**代码基线**: `d8ec4486da76568522231104c291e06afc9d12e1`；无产品差异。

## Summary

只移动既有四ID常量到catalog，改三个直接引用，不增加Module、wrapper、类型或配置。保持web_content构造函数通过catalog取URL profile；去掉catalog对具体parser的反向知识。先用现有公开Interface补characterization，再迁移真实知识，逐Task提交。

**执行状态**：T001已独立提交；T002原文assert及六组69项合成测试实际通过，详见acceptance.md。以下为执行方法，不以计划替代通过证据。

## Technical Context

- **模块与路径**：screenpipe-semantic，parsers/catalog.rs、web_content.rs、mod.rs；测试tests/builtin_catalog.rs。
- **语言与依赖**：现有Rust/regex/chrono，无新依赖；本机stable rustc/cargo 1.98.0，pin保持1.94。依赖离线，不触发下载。
- **接口与调用方**：旧`web_content::IDS`只有mod注册和catalog两处family排除消费。新`catalog::READING_SURFACE_IDS`为pub(super)，同一slice值/顺序。WebContentParser::new、全部public re-exports、manifest与parser主体不变。catalog其它caller为FamilyParser、EditorFamilyParser；registry、worker和DB无需修改。
- **数据与部署**：无schema、migration、运行配置、权限、数据或部署变更。
- **验证工具**：普通workspace crate Cargo，禁外网沙箱；不是App src-tauri，不调用native封装或真实capture。实际cwd必须是044 worktree。允许命令级复用既有043 target目录作为构建缓存，Cargo锁串行，不能把043旧二进制结果当044通过；输出须显示本044源码重编译并记录被测版本。
- **性能与资源约束**：常量和值原样，不新增运行分配、I/O或计算；用逐块等价和既有robustness覆盖，而不虚构性能收益。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 有界、基线与授权 | 仅四ID归属；来源039与动态账分开；授权本地行为保持及验收后merge |
| 复用与兼容 | 使用现有catalog，无新增抽象；公开Interface不变，无数据迁移 |
| 录制/隐私/单writer | 不改capture/worker/DB/PII，不运行真实数据；原拒绝与family排除保留 |
| 实际本地eval | T001先characterization；T002改后合同/解析/robustness及逐块检查 |
| 状态与追溯 | FR/SC映射Tasks，失败保留、门禁未过不勾完成，每Task单独commit |

设计前后均通过，无原则偏离。无新增实体，data-model.md不适用；contracts记录既有caller兼容，而非新外部Interface。

## Project Structure

规格材料：spec、plan、tasks、analysis、research、contracts/classification.md、quickstart、acceptance及原始evidence日志。

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| crates/screenpipe-semantic/tests/builtin_catalog.rs | 局部增加一个characterization test | 固定四专用manifest、三平台唯一候选及空树NotHandled |
| crates/screenpipe-semantic/src/parsers/catalog.rs | 增加移动来的常量，替换两处引用 | 唯一分类owner；值/顺序不变 |
| crates/screenpipe-semantic/src/parsers/mod.rs | 一处直接引用替换 | 注册顺序不变 |
| crates/screenpipe-semantic/src/parsers/web_content.rs | 删除原常量定义 | 构造与parse主体不变 |
| specs/044-semantic-reading-classification/evidence/verify-move.py | 固定基线专项assert | 精确比较三文件只允许上述差异，无通用统计框架 |

## Implementation & Dependencies

T001：在不改产品时增加单个公开Interface测试，实际运行builtin_catalog；提交规格/测试及基线日志。

T002：仅移动常量及接线，运行全部下列窄回归；结构脚本从完整固定SHA比较预期三文件原文、检查值/顺序与不存在反向引用，保持完整parser/manifest/顺序。验收与任务状态同提交；总控另提交。无并行写共享文件。

## Migration & Recovery

无数据或配置迁移，用户App无需安装。任一测试/编译失败记录原始输出，不能改parser主体或断言语义来求绿；原因超片即blocked。保留分支与提交，必要时另立恢复提交，不reset或改写历史，不删除worktree。

## Validation Plan

在本worktree根运行，先`export PATH="$(dirname "$(rustup which --toolchain stable rustc)"):$PATH"`，`export CARGO_NET_OFFLINE=true`。如使用既有缓存，命令级`CARGO_TARGET_DIR`显式指向已存在043的target，记录准确绝对位置；不改持久配置。

| 需求/场景 | 精确命令/检查 | 环境/fixture | 预期/证据 |
|---|---|---|---|
| FR002/003；T001 | `/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)' cargo test --offline --locked -p screenpipe-semantic --test builtin_catalog -- --test-threads=1` | 原产品+新测试；纯合成身份/树 | 6项通过；evidence/t001-baseline.log |
| FR002–004；T002 | 同沙箱下`cargo test --offline --locked -p screenpipe-semantic --test builtin_catalog --test messaging_contract --test web_content --test parser_robustness --test family_parsers --test editor_family -- --test-threads=1` | 同044实际树；静态fixture/内存树；tokenizer禁止外网 | 全部通过，原始evidence/t002-regression.log |
| FR001/002/004 | `python3 -I specs/044-semantic-reading-classification/evidence/verify-move.py` | 固定基线Git blob及当前三文件 | 只允许常量移动/三引用，注册顺序与parser原文不变 |
| FR005/SC003 | `git diff --check`；限定Markdown/JSON检查；`git status --short`与完整diff范围复核 | raw日志不清理，不假称完整空白检查通过 | 状态、路径、失败/限制如实记录 |

不跑全workspace、不跑真实平台/采集/模型；本片合成验证不能证明全仓或真实隐私安全。
