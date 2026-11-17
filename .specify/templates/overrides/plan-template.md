# Implementation Plan: [迭代名称]

**Branch**: `[实际分支名]` | **Date**: [YYYY-MM-DD] | **Spec**: [spec.md](spec.md)
**Input**: `specs/[本轮目录]/spec.md`
**代码基线**: [完整 SHA；说明自 spec 基线以来的相关差异]

## Summary

[本轮目标、最小实现方式和为什么复用现有边界；不重复整个 spec。]

## Technical Context

- **模块与路径**：[实际 crate / app / package 路径]
- **语言与依赖**：[按当前代码核对的版本和既有依赖；新增依赖必须有理由]
- **接口与调用方**：[输入输出、共享类型、生成绑定、配置及所有受影响调用方]
- **数据与部署**：[存储、平台、权限、服务依赖；不适用则明确写无]
- **验证工具**：[Bun / Cargo / 浏览器 mock / 官方 native 入口等适用工具]
- **性能与资源约束**：[已有约束及测量方式；没有依据不编造目标数字]

## Constitution Check

规划前和设计完成后都按 `.specify/memory/constitution.md` 与 `AGENTS.md` 核对。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | [依据] |
| 复用现有模块；兼容、迁移和恢复路径明确 | [依据] |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | [依据] |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | [依据] |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | [依据] |

## Project Structure

### Documentation (this feature)

```text
specs/[本轮目录]/
├── spec.md
├── plan.md
├── tasks.md
└── acceptance.md
```

`research.md`、`data-model.md`、`contracts/`、`quickstart.md` 仅按本轮实际需要生成，
不得为填目录重复已有事实源。

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| [准确路径] | [操作] | [为什么需要，以及调用方/测试/生成物如何同步] |

## Implementation & Dependencies

[按可独立验证的交付单元描述实现，列明共享接口的准确名称、依赖顺序和可并行边界。
沿用项目结构，不重新初始化已有工程；同文件或共享状态变更不标成可并行。]

## Migration & Recovery

[列出具体迁移/启停顺序、兼容窗口、恢复命令或恢复步骤、数据备份和不可逆边界。
无数据迁移时写明为什么；不得删除或改写已执行 migration，不把清空用户目录当作测试回退。]

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| [FR/SC/US] | [可执行命令；涉及 App native 时使用官方脚本] | [隔离数据/真实设备/平台] | [明确断言] | [acceptance.md 中的条目及可复现附件] |

按实际风险选择已有回归、合同、集成、性能或实机验证，不盲跑全仓库。
相关 eval 必须本地执行；队列/缓存不可用记录 blocked，不用裸 Cargo/Tauri 绕过。
`acceptance.md` 记录被测 SHA、相关未提交 diff、执行时间、退出状态和剩余缺口。

## Complexity Tracking

[只有确有原则偏离或新增复杂度时保留：说明必要性、替代方案和影响；否则删除本节。]
