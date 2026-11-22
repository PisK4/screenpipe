<h1 align="center">screenpipe · Master-2 本地个人版</h1>

<p align="center">
  本地优先的上下文层：采集屏幕与音频、建立本地索引，供内置 AI 与外部 Agent 使用。
  <strong>本地个人模式下，启动、录制与历史查询无需 Screenpipe 产品账号或订阅授权。</strong>
  内置 AI 保留并逐步接入用户自己的 Provider。商业/团队/企业产品线及上游产品说明见文末「关于上游」。
</p>

<p align="center">
  <a href="https://discord.gg/screenpipe">
    <img src="https://img.shields.io/discord/823813159592001537?style=for-the-badge&logo=discord&logoColor=white" alt="discord">
  </a>
  <a href="https://github.com/screenpipe/screenpipe">上游仓库</a> ·
  <a href="AGENTS.md">Agent 规则</a> ·
  <a href="CONTRIBUTING.md">贡献指南</a>
</p>

---

## 这是什么

screenpipe 事件驱动地采集屏幕（无障碍树优先、OCR 兜底）和音频，转写后写入本地 SQLite（含 FTS 索引），再通过 HTTP / CLI / MCP 提供查询；桌面应用内置 Chat、摘要、建议和 Pipe 等能力，可接入用户自己的 LLM Provider。采集默认留在本地，云端转录、同步和集成有各自独立的数据路径。

```
屏幕 + 音频 → 本地采集与持久写入 → 本地索引 → 内置 AI / HTTP / CLI / MCP
```

免产品账号是当前方向：登录、套餐、credits 和企业 entitlement 不应拦截本地启动、录制、历史或查询。OS 采集授权、用户暂停/过滤、PII 释放、单写者持久化和真实磁盘保护与商业门禁无关，始终保留。当前实现状态以代码和 `docs/fork-audit/` 的边界记录为准；未落地事项见 [fork-audit 遗留清单](docs/fork-audit/REMAINING-WORK.md)。

## 本地运行

本仓库是源码版；上游桌面安装包与下面的 npm 包不包含本 fork 的源码改动。先按 [CONTRIBUTING.md](CONTRIBUTING.md) 准备开发环境，再从仓库根目录进入 App 目录。以下启动方式按需选择，前台服务退出后再运行下一条：

```bash
cd apps/screenpipe-app-tauri
bun install --frozen-lockfile

# 浏览器 mock（仅前端布局和 React，最快）
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web

# 原生桌面开发循环（需要本机原生构建队列与 sccache）
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:tauri

# 一次性构建原生测试二进制，不生成或安装 .app bundle
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:dev
```

这些命令均在 `apps/screenpipe-app-tauri` 执行。受管组织模式仍使用原有授权流程，详见 [App README](apps/screenpipe-app-tauri/README.md#中文本地个人版)。macOS 替换已安装 App 是独立操作，会重新构建、签名并主动交接当前录制；获得本机替换授权后，按 [macOS 构建说明](docs/macos-dev-builds.md#本地个人版构建并替换已安装-app)先预检再安装。

以下 CLI 命令使用 npm registry 的上游发行包，不会运行当前 checkout 中的修改：

```bash
npx screenpipe record
npx screenpipe setup
```

给编码 Agent 配 MCP（同样使用上游发布包；验证本 fork 的 MCP 改动时，按 [MCP 源码构建说明](packages/screenpipe-mcp/README.md#option-4-from-source)运行本地构建）：

```bash
claude mcp add screenpipe -- npx -y screenpipe-mcp@latest
```

详细的原生构建命令与 TCC 路径见 [docs/macos-dev-builds.md](docs/macos-dev-builds.md)；编码 Agent 的 CLI 操作说明见 [screenpipe CLI skill](crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md)。

## 仓库导航

从 [CONTRIBUTING.md](CONTRIBUTING.md) 开始了解开发环境和贡献要求；Agent 还应遵循 [AGENTS.md](AGENTS.md)，[CLAUDE.md](CLAUDE.md) 指向同一份规则。

| 目录 | 内容 |
| --- | --- |
| `apps/` | 桌面应用与 Workflows web 宿主 |
| `crates/` | Rust 采集、存储、引擎和服务 crate |
| `packages/` | SDK、CLI 分发、MCP server、浏览器扩展与共享 UI |
| `docs/` | 贡献指南、产品/设计指引、测试与架构规格 |
| `evals/` | 编码 Agent 回归评测 |
| `infra/` | 构建 runner 与部署基础设施 |
| `scripts/` | 仓库开发与维护工具 |

### 文档

- [Onboarding](docs/ONBOARDING.md)：从环境搭建到第一次贡献。
- [Vision](docs/VISION.md)：产品优先级与范围。
- [Design](docs/DESIGN.md)：界面原则与视觉规范。
- [Testing](docs/TESTING.md)：回归清单与验证指引。
- [Native builds](docs/macos-dev-builds.md)：受支持的构建与测试命令。
- [App publication](docs/human-only-app-publication.md)：发布边界。
- [SDD 使用说明](docs/sdd.md)、`.specify/`、[specs](specs/README.md)：Spec Kit 1.4.1 已接入，有界改造按 `specs/<编号>-<名称>/` 迭代，流程见该说明。
- [fork-audit](docs/fork-audit/README.md)：当前产品边界与[未落地事项](docs/fork-audit/REMAINING-WORK.md)。历史审计与统计在本轮收敛中移出主分支，按 README 的固定提交取回；具体删除以本轮规格为准。

根 [package.json](package.json) 暴露的 `@screenpipe/workflows-ui` 供以 Git 依赖方式安装本仓库的项目使用；它不是根级 JS workspace 或应用。仓库内应用直接依赖 `packages/workflows-ui`，两个 manifest 的 exports 与 dependencies 需保持一致。

## 贡献

见 [CONTRIBUTING.md](CONTRIBUTING.md)。AI 辅助贡献须按其中的披露与证据要求执行。

感谢所有贡献者：

<a href="https://github.com/screenpipe/screenpipe/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=screenpipe/screenpipe" />
</a>

## 关于上游

本项目基于 [screenpipe](https://github.com/screenpipe/screenpipe)（screenpipe / Negentropy Labs, Inc.，2024 年成立，旧金山）。上游是 source-available 产品，设有 Free/Basic/Business 及 Enterprise 等商业化层级；本 fork 的方向是取消本地功能上的产品账号与商业门禁、保留内置 AI 并开放用户 Provider。上游的定价、团队/企业销售页和 SOC 2 / HIPAA 合规材料只适用于其官方发行与托管服务，不代表本 fork；以各自的官方文档和协议为准。源码许可见 [LICENSE.md](LICENSE.md)，不在此复述条款。

## Translations

以下为上游译文副本，描述的是上游产品，可能不反映本 fork 的差异：

- [日本語 (Japanese)](docs/translations/README-ja.md)
- [简体中文 (Simplified Chinese)](docs/translations/README-zh_CN.md)
- [Français (French)](docs/translations/README-fr.md)
- [Español (Spanish)](docs/translations/README-es.md)
- [Português BR (Brazilian Portuguese)](docs/translations/README-pt_BR.md)
- [Deutsch (German)](docs/translations/README-de.md)
- [Українська (Ukrainian)](docs/translations/README-uk.md)
- [한국어 (Korean)](docs/translations/README-ko.md)
- [Русский (Russian)](docs/translations/README-ru.md)

想翻译 screenpipe，见 [`docs/translations/`](docs/translations/README.md)。

<details>
<summary>📖 LLM reference</summary>

screenpipe is a source-available local context layer: it captures screen text
(accessibility tree with OCR fallback) and audio, stores them locally, and
serves typed queries over HTTP, CLI, and MCP. This fork is the `Master-2` local
edition: local functionality is intended to work without a product account,
with built-in AI driven by user-supplied providers. Capture, durable storage,
typed query APIs, user pause/privacy controls, and recovery are the contract;
product login, plans, credits, and enterprise entitlement are not local gates
in this fork. Upstream commercial plans, hosted services, team/enterprise
offerings, and compliance reports belong to the upstream product and are not
described here. See `AGENTS.md`, `docs/fork-audit/` and [LICENSE.md](LICENSE.md).

</details>
