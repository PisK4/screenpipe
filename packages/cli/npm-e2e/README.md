# npm e2e

End-to-end tests for the screenpipe npm package surface. Runs any CLI command via a local Verdaccio registry — no real publish needed.

## Manual dev flow

### 1) Build the native binary

```bash
cd packages/cli
bun run build
```

Prints the binary path, e.g. `target/aarch64-apple-darwin/release/screenpipe`.

### 2) Stage npm packages

```bash
bun run stage
```

Auto-detects the binary from `target/<host-target>/release/screenpipe`. Pass `--binary <path>` to override. Copies wrapper + platform packages into `.work/stage`, injects the real binary, writes placeholder payloads for other platforms, validates the result.

### MCP 本地供给校验

`stage` 会先检查输入 binary 同目录的 `mcp/`，有供给时还要求版本与仓内 `packages/screenpipe-mcp/package.json` 一致，通过后复制到 host 平台包的 `bin/mcp/`；复制模板时排除其中的旧 MCP，只使用本次 binary 相邻供给。其他平台仍是 smoke 占位包，不为其生成假 MCP。四个平台已有的 MCP 都必须通过共同校验，`serve` 和 e2e setup 会等待校验完成后才继续。本地开发 binary 没有 MCP 时仍可使用原 smoke 流程，这不代表正式含 MCP 出包已完整。显式 `validate-mcp-package` 也会按同一仓内版本合同校验。

校验复用桌面 `verifyMcpBundle()` 的文件集合、size／SHA-256、版本、入口与无运行期依赖合同，另要求必需文件非空、通知末尾只有一个标准 `Distribution blocked` 段且明确无缺项。损坏／链接／许可缺项会失败，不下载或补写第三方声明。源供给预检失败不会清除上次 stage 或状态；这不是对复制期间磁盘失败或外部并发改写的完整事务保护。

以下命令显式要求平台包存在 MCP，可在本地归档或 npm tarball 解包后运行；它不会发布、安装或执行包内代码：

```bash
bun --no-install --no-env-file npm-e2e/cli.ts validate-mcp-package --package-root <platform-package-root>
bun --no-install --no-env-file npm-e2e/cli.ts validate-mcp-package \
  --package-root <platform-package-root> \
  --expect-mcp-manifest-sha256 <expected-lowercase-sha256> \
  --expect-mcp-version <expected-version>
bun --no-install --no-env-file run test:payload
```

预期身份的两个参数必须同时提供；摘要须为 64 位小写 SHA-256，版本不能为空白。校验比较 manifest 原始字节，不对 JSON 重新序列化；同版本内容重封或只改 JSON 格式也须匹配调用方独立持有的摘要。不传参数时保留原内容与许可缺项检查。不要从待验 bundle 自己计算一个期望值来冒充外部信任；调用方期望值匹配也不等于已核实宿主二进制的编译身份。显式命令会从当前仓库读取 `packages/screenpipe-mcp/package.json`，因此适用于仓内 stage／解包验证；脱离仓库的独立 tarball 校验不应使用这条版本合同。

`prepare-linux-release`／`validate-linux-package` 也会检查已提供的 MCP，不改变既有 OCR 三项清单。prepare 在验证源并拒绝目标 bin 符号链接和重叠路径后，先移除目标旧 MCP 再复制，不合并不同版本；源无 MCP 时也不保留目标残留，其他 sidecar 保持原复制合同。源 bundle 及直接父目录均不得是符号链接（例如直接使用父目录为链接的 `/tmp/mcp` 会被拒绝）；此处未放宽路径别名边界。当前真实 T009 bundle 因 `@hono/node-server@1.19.9` 缺 LICENSE／NOTICE 正文会被拒绝；不得改通知文件求通过。此门禁核对内容、可选调用方期望及已收集许可的缺项，不验证 CLI 的编译身份、目标平台 Bun 或完整分发权利。固定 Bun、release workflow 供给与发布前必需门禁、四平台真实运行仍待 T025 后续完成。

### 3) Serve the local registry

```bash
bun run serve
```

Starts Verdaccio, publishes staged packages, prints the registry URL and the exact command to run. Keep this terminal open.

### 4) Run any command yourself

```bash
bun run screenpipe <command> [flags]
```

Example (CI-safe, no screen/audio permissions needed):

```bash
bun run screenpipe record \
  --disable-audio \
  --disable-vision \
  --disable-meeting-detector
```

## Full e2e (CI)

```bash
bun run build
bun run test
```

`test` auto-stages — no need to run `stage` separately. `stage` is only needed for the manual `serve` flow.

## Logs

All logs under `npm-e2e/.work/logs`:

- `verdaccio.log`
- `npm-publish.log`
- `npx-record.log`

