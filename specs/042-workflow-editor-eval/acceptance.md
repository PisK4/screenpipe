# 042 实际验收记录

## 基线与状态

- worktree `.claude/worktrees/fix+workflow-editor-eval`，branch `fix/workflow-editor-eval`，产品基线 `e7203685b6f933116be7a5f9f825b653c775f163`。
- macOS arm64、Node24.19.0/Bun1.4.4、Playwright1.58.2、系统Chrome；仅合成新context/temp/loopback。无真实数据、引擎、模型、采集、安装、外部业务、push或集成。
- **T001 passed（安全复现交付）；T002 passed（双基线完整editor验收）；042本地验收完成但未集成。040:T004仍需独立收尾，不能由本片自动标记完成。**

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

## T002 实际结果

### 工具修复与真实失配证据

保留原有 `test:editor` caller，修复仅在测试工具及测试专用隔离Module中完成：

- 目标入口改为现行唯一heading所在card button，显式点Steps；稳定id从实际localStorage catalog读取，改名后目录用持久title重开。
- 现行问卷、内联figure、截图modal、recording replay、breadcrumb、legacy fallback和touch合同按contracts执行；历史已替换交互保留具体提交映射。
- 不修改产品、fixture、manifest或lock；不使用force click，不把真实产品失败改成宽松断言。
- attempt1–4均保留失败日志：attempt1为modal中的SVG与真实`img`角色冲突，改为精确图片accessible name；attempt2确认宽屏modal保持原图自然尺寸、不能要求大于已上采样内联图，改在720px视口验证实际放大；attempt3在前六项通过后，1100px视口下真实pointer drag目标滚动使source移出，临时2400px视口验证成功，正式检查提高视口并恢复；attempt4在touch CSS的120ms opacity过渡中间值处取样，正式检查等待过渡完成并断言`opacity=1`/`pointer-events=auto`。对应日志：[attempt1](evidence/t002-baseline-attempt1.log)、[attempt2](evidence/t002-baseline-attempt2.log)、[attempt3](evidence/t002-baseline-attempt3.log)、[attempt4](evidence/t002-baseline-attempt4.log)。attempt5是修正后的完整通过日志，但随后为收紧最终清理结构又生成了最终同内容的`baseline.log`/`040-final.log`；前者仍保留作迭代轨迹，最终结论只引用后两者。`t002-040.log`、`t002-validation.log`和` t002-validation-final.log`为中间验证日志，其中前两者使用最终清理前脚本，最后一者的宽路径产品diff命令把042新增测试文件也计入diff而返回1；它们不作为最终通过依据。

### 双基线完整运行

最终工具路径为本片 `apps/screenpipe-workflows-web/scripts/eval-workflow-editor.cjs`，隔离Module为 `scripts/editor-eval-isolation.cjs`。最终SHA256：

```text
1432795582a3a8e1bc9f42c46cc912d8ca5077cc80094935f533f2f9ce1d5841  scripts/eval-workflow-editor.cjs
d4924e56797805e3f24e974cacfa76c6221ca12b1553b37248ee328c8dd95080  scripts/editor-eval-isolation.cjs
```

本片产品基线：worktree HEAD `892d302bd852dfa2fe40264bf35e32a00855e4d6`（产品仍为e720，新增仅042测试工具/SDD），1431预览；最终命令：

```sh
WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1431/preview WORKFLOW_EDITOR_ARTIFACTS="$(mktemp -d /private/tmp/sdd042-final-baseline.XXXXXX)" bun run test:editor
```

结果：exit0；22项editor检查全部 `PASS`，主/legacy/touch context均完成，末尾`PASS no browser exceptions or unexpected requests in any context`。完整日志：[t002-baseline.log](evidence/t002-baseline.log)。最终确认日志另记node syntax、隔离self-check、typecheck、包源码`diff -qr`、工具指纹和产品路径零差异：[t002-validation-confirmed.log](evidence/t002-validation-confirmed.log)。

040产品基线：worktree最终HEAD `8217f9b0f145b4531078eefe5179f1b5dd48cdc3`，040源码相对其T003 `35e4c013ac92f9ae76577b86e18db4264eaf1676`仅验收文档/证据，无产品差异；Web预览1432，源码与file:包副本`diff -qr`退出0。最终命令：

```sh
WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1432/preview WORKFLOW_EDITOR_ARTIFACTS="$(mktemp -d /private/tmp/sdd042-final-ui040.XXXXXX)" node scripts/eval-workflow-editor.cjs
```

结果：exit0；同一工具指纹下22项editor检查全部`PASS`，主/legacy/touch context均完成，末尾同样通过全context异常/网络审计。完整日志：[t002-040-final.log](evidence/t002-040-final.log)。两侧没有产品源码、fixture、manifest或lock变更。

截图产物保存在临时目录：本片最终目录为`/private/tmp/sdd042-final-baseline.XFwZJQ`，040最终目录为`/private/tmp/sdd042-final-ui040.yMYWgJ`。实际查看了两侧`inline-390.png`、040 `screenshot-expanded.png`和本片`question-form.png`，确认触屏布局、截图modal和问卷表单可见；未将截图文件名作为尺寸证据，尺寸以脚本内`innerWidth`断言为准。未逐张人工查看所有自动截图。

## 交付前复核

```sh
node --check scripts/eval-workflow-editor.cjs
node --check scripts/editor-eval-isolation.cjs
node --test scripts/editor-eval-isolation.test.cjs
bun run typecheck
diff -qr ../../packages/workflows-ui node_modules/@screenpipe/workflows-ui
shasum -a 256 scripts/eval-workflow-editor.cjs scripts/editor-eval-isolation.cjs
git diff --check
```

上述命令均exit0；隔离自检为2条passed/约1.24s，typecheck exit0，最终工具指纹与双基线日志一致。042只改变测试工具与SDD证据文件，产品路径零差异。040的App/Web回归、双宿主build、专项Browser Mock、结构审查和advisor结果仍由040自己的T004决定；042通过不自动替代这些检查，也不代表任何分支已集成Master-2。

## 范围外与剩余

- 真实录制/模型/native/Windows/安装/集成均not-run；网络护栏是测试进程/页面级，不是OS级沙箱。
- 042本地T001/T002均通过，分支仍not-integrated；040仍需更新自己的T004状态。没有push、merge、安装或真实数据操作。
