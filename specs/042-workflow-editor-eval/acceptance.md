# 042 实际验收记录

## 基线与状态

- worktree `.claude/worktrees/fix+workflow-editor-eval`，branch `fix/workflow-editor-eval`，产品基线 `e7203685b6f933116be7a5f9f825b653c775f163`。
- macOS arm64、Node24.19.0/Bun1.4.4、Playwright1.58.2、系统Chrome；仅合成新context/temp/loopback。无真实数据、引擎、模型、采集、安装、外部业务、push或集成。
- **T001 passed（安全复现交付）；T002 not-run；整片未通过，040:T004仍blocked。**

## T001 实际结果

2026-11-25本地20:07:43完成版本核对。被测HEAD为上述e720，加两个隔离测试文件及本片SDD；原eval、共享UI/fixture、preview、manifest/lock无diff。

全部命令cwd本片 `apps/screenpipe-workflows-web`，外层 `set -o pipefail`：

```sh
bun install --frozen-lockfile --ignore-scripts --offline
node --test scripts/editor-eval-isolation.test.cjs
```

安装exit0/168包/555ms，无锁差异。首次自检exit1，Module未创建，MODULE_NOT_FOUND，预期Interface红测，未启动浏览器。[t001-red.log](evidence/t001-red.log)。实现后：

```sh
node --check scripts/editor-eval-isolation.cjs
node --check scripts/editor-eval-isolation.test.cjs
node --test scripts/editor-eval-isolation.test.cjs
bun run typecheck
diff -qr ../../packages/workflows-ui node_modules/@screenpipe/workflows-ui
git diff --exit-code -- scripts/eval-workflow-editor.cjs package.json bun.lock
git diff --check
```

均exit0，自检2条passed/1.286s：两个context共6HTTP+6WS被拒，第二本地目标HTTP/upgrade计数0，指定源可达，合成pageerror被检出。日志[t001-isolation.log](evidence/t001-isolation.log)、[t001-typecheck.log](evidence/t001-typecheck.log)。只证明页面级网络限制，不是OS全局沙箱。

自检通过后1431无listener，启动本会话后台task `blvfz40yv`：

```sh
NEXT_TELEMETRY_DISABLED=1 bun run dev --hostname 127.0.0.1 --port 1431
NODE_OPTIONS="--require=$PWD/scripts/editor-eval-isolation.cjs" WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1431/preview WORKFLOW_EDITOR_ARTIFACTS="$(mktemp -d /private/tmp/sdd042-baseline.XXXXXX)" bun run test:editor
```

实际exit1：原脚本第21行等待article内Research synthesis/Open map，10000ms超时；与当前整体card button不符。后续全部场景not-run，不称产品失败或通过。[t001-baseline-failed.log](evidence/t001-baseline-failed.log)。浏览器由原脚本finally关闭；本片dev保留给紧接T002，完成后停止。

原脚本SHA256 `dfaa40690bed75ec67541da7ecbcc5396be0b893bfa9191f75fb7a36c9be1b12`，仍同e720。隔离Module `d4924e56797805e3f24e974cacfa76c6221ca12b1553b37248ee328c8dd95080`；self-check `81e5fc4c681ab3b79d545082e7a9163035be1f190dc335942fe6e896d9fe5472`。

spec16/16、analyze10/10无阻塞，仅静态质量。T001与本记录同行提交，其SHA由后续记录，不虚构自身SHA。所有分支not-integrated。
