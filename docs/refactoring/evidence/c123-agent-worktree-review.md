<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C123 Agent worktree 职责复核

基线：`4183b8fef74792be23fb386cb1f8a27eb9d37025`；产品 blob `a235e3d07983be86adf5f75edca250b2fe54c5d6`。结论 **reviewed + keep**，候选运行验收仍not-run。本次完整阅读1241行生产/测试及Tauri适配器，未改产品。

## Interface 与调用方

- `AgentWorktree` 持有版本、owner、repo/common-dir/worktree路径、branch/base、source_dirty与创建时间；`AgentWorktreeStore` 提供new、create_or_resume/get的async与blocking形式、path_if_owned（原文件:40–135）。
- 三个自由函数：portable_path（:153）、default_repository_search_roots（:332）、discover_repositories（:358）。旧模块公开路径不变。
- `apps/screenpipe-app-tauri/src-tauri/src/coding_workspace.rs` 是store与发现的实际适配器：:109–114创建store；:147–184校验或创建；:208–245发现候选后登记TTL/会话授权。候选不等于授权，工作树创建与会话投影不移入core。
- App `pi.rs:3988,4846` 消费portable_path；未找到其他生产发现策略实现。

## Implementation、Locality 与删除测试

父Module集中Git执行（禁prompt/hooks/fsmonitor）、路径规范化、确定性身份、原子不覆盖记录、owner marker、恢复与创建失败清理；22项测试用temp Git仓库跨相同Interface验证。删掉整个Module，这些知识会回流Tauri适配器及Pi启动路径，因此Module本身是深owner，不能视为转发层。

发现规则确为可枚举的内部职责组：候选结构、两个常量、add/is_pruned/collect、两个public函数及四项测试。历史 `8200f3ec29f989ca0192cb20f38915a59cd0b0eb` 新增该组，但并无后续独立策略演化证据。曾评估私有discovery子Module；**本次不采纳**：现有规则已连续集中，唯一消费者不变，没有第二种Adapter/策略的实际变化点；文件移动的Locality收益不足以证明新增结构必要。保留搜索与持久化同文件的导航代价，未来不以行数触发拆分。

精确依赖：发现组只直接调用父级 `resolve_repository`，不直接使用run_git/git_command/portable_path/stable_key/canonical_git_path。Rust子Module可访问父私有项，拆分并不需要放宽可见性；不把错误的“必然扩大私有面”作为keep理由。删除假想子Module只会恢复当前连续分组，不会改变caller需要了解的Interface或降低其复杂度。

重新打开条件：出现第二种发现策略/消费者、搜索根或平台策略需要独立演化，或实际变更反复跨越发现与生命周期知识；届时以具体变化和回归证据重新定seam，不沿用本次keep作为永久豁免。

## 实际窄回归

入口 `c123-agent-worktree-checks.py`；独占日志 `c123-agent-worktree-checks.log`。命令：

```sh
python3 -I <worktree>/docs/refactoring/evidence/c123-agent-worktree-checks.py <worktree>/docs/refactoring/evidence/c123-agent-worktree-checks.log
```

精确枚举全部 **22** 项（不是先前口头推算24），`cargo test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1 <22个名称>`，**22 passed / 0 failed / 0 ignored，exit0**。stable1.98、既有target/cache、临时HOME/TMPDIR/数据根、禁系统/用户Git配置、显式env、Seatbelt禁网与真实HOME/Keychains读保护。包含unix symlink/hook、并发同owner创建、dirty源保护与篡改拒绝。生产源码摘要运行前后不变。

未运行真实仓库扫描、真实用户worktree操作、App native、Windows/Linux、跨进程竞态、ENOSPC/EIO/掉电及完整权限/PII链；保留既有warning。22项合成通过不等于候选完整验收passed；keep不是新增产品重构交付。
