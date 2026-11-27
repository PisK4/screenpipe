<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 130 局部验证入口

仅在本片独立 worktree、`feature/refactor-130-connections-context`、基线 `2df1bb9ba1131cdc98b0ff78fdff99139cb0d2a5` 上执行。旧129 runner不运行、不修改。

## 前提

- 原父1590行/SHA ce82b395c1e9c91b89aca987e16858b4022848d8105cf216122824296235bc2c，context.rs不存在。
- stable rustc1.98.x、既有feature+atomic-text-writer/target、ORT与sccache4266可用；只offline/locked，无下载或入口回退。
- 临时HOME/TMPDIR/data、显式环境、Seatbelt profile与129相同，禁外网仅localhost mock/sccache、真实HOME/Keychains保护。禁止真实活动/录制/凭据、App/native或provider服务。
- 仅本spec与两产品允许变化；主九条WIP不动。需求清单16/16为质量门槛，实施时只读。

## T001：严格串行

```bash
python3 -I specs/130-connections-context/scripts/checks.py selfcheck
python3 -I specs/130-connections-context/scripts/checks.py rehearse
python3 -I specs/130-connections-context/scripts/checks.py freeze
python3 -I specs/130-connections-context/scripts/checks.py before specs/130-connections-context/evidence/before.log
```

rehearse输出独占保存为evidence/rehearsal.log；失败另存新日志，不覆盖旧日志。演练成功和失败均须实际核父已恢复、child不存在。freeze只创建一次。正式before/after日志由runner独占创建。

预期：实际两binary名单、选中ignored交集0，connect21/engine99全名逐项passed；父产品仍基线、child不存在。核对固定/历史集合、范围、主九WIP与全量空白，更新acceptance/T001后**立即单独commit**，不等待T002。所有门槛失败须短路，不能外层shell继续commit。

## T002：T001提交后执行

```bash
python3 -I specs/130-connections-context/scripts/checks.py write
python3 -I specs/130-connections-context/scripts/checks.py after specs/130-connections-context/evidence/after.log
python3 -I specs/130-connections-context/scripts/checks.py verify
git diff --check
```

产品只由manifest生成。预期父1415行、child183行、零可见性变化；同120项全名、顺序与结果通过；实际父/子bytes独立逆转完整重建原56713字节；全部片外/历史/WIP不变。对新文件另跑no-index空白检查，精确stage后全量`git diff --cached --check`通过，更新acceptance/tasks/spec后**立即单独commit**。

## 实际测试执行合同

隔离包装的Cargo命令：

```text
cargo test --offline --locked -p screenpipe-connect -p screenpipe-engine --lib --no-run --message-format=json
```

实际compiler-artifact定位两个lib binary，各自依次：

1. scoped `--list`核父18或engine99。
2. `--list --exact <全部白名单全名>`核connect21/engine99。
3. `--list --ignored --exact <同白名单>`核选中ignored为空。
4. `--exact --test-threads=1 <全部白名单全名>`核每项ok、0failed/0ignored。

完整名单与命令在runner和日志，不宽泛运行connections/provider，不把Trello仅编译当已执行。固定/保护数量由本片freeze实际计算。

## 集成及限制

本地no-ff后核双父/tree/精确路径/产品/WIP，干净且已合并才非force移除源worktree，保留branch；独立登记不回填历史spec。集成后历史runner绑定已失效，不在Master-2重跑。

不push/PR/发布/安装、不真实服务/TLS/凭据/Keychain/活动/录制、不App/native/多平台/性能；043blocked不重试。空配置/失败/全部编码和ICS分支非全面直接覆盖；本局部passed不关闭完整C114或039。
