# Acceptance: MCP HTTP 传输职责归位

- 基线：`9ec950403659c46c60347b615a4bb898610780e2`。T001记录迁移前事实与历史尝试；T002机械迁移已完成。
- T001新增六项HTTP合同测试，生产实现前缀与基线逐字节相同。稳定Rust 1.98、offline/locked、临时HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享target；真实HOME与Keychains读保护，内存合成凭据，loopback fixture限定随机预留端口。
- 第一次尝试：runner `evidence/attempt1-checks.py` SHA256=`0a0c7351caf6d8d2b03f7bf9f6332128741fdddccd3d68f7f68ce66310981a38`；日志 `evidence/attempt1-before.log` SHA256=`55ec08da0f4d122933488d42cde615b80a2c3fecba13da23b3a038ad15664b50`。Cargo测试编译 exit0，Seatbelt因`127.0.0.1:PORT`地址格式在启动测试binary前 exit65，0项测试执行。日志及runner以原始字节保留。
- 第二次尝试：runner `evidence/attempt2-checks.py` SHA256=`20e925eff44df08b22f0e8c820a881a813a16fabf9c2b6940fbddb1a8252b22b`；manifest `evidence/attempt2-manifest.json` SHA256=`c7c5cb97cbb1772dd9bb120c3675101e7f5ca98b897dbf0288954f9a8f7a6ab9`；日志 `evidence/attempt2-before.log` SHA256=`8011f8b222e23dbae54dc687a344b75cd265899b8e8215aabd0dfbec4dc7b354`。31项测试通过，但helper在环境变量缺失时回退到Wiremock任意端口，与最小loopback授权不符；因此该通过结果只作历史尝试，不作为最终基线。
- 最终基线：最终 runner SHA256=`20e925eff44df08b22f0e8c820a881a813a16fabf9c2b6940fbddb1a8252b22b`；最终 manifest SHA256=`0bd8fc7cdac86cdc01ecfe0eafab47447038347c180bafc0c3274adc90794ae8`。manifest保护10个相关caller/依赖文件和811项历史规格/总控事实源；其中明确排除后续要修改的`docs/refactoring/README.md`与`docs/refactoring/queue.json`。
- 精确端口探针：Seatbelt仅放行`localhost:预留端口`，该端口bind/connect成功；未预留的随机端口bind被拒绝。最终helper在环境变量缺失、数量不足或端口无效时fail-closed，不执行宽泛回退。
- Before命令：`python3 -I specs/048-mcp-http-transport/scripts/checks.py before specs/048-mcp-http-transport/evidence/before.log`，exit0；31 exact passed / 0 failed / 0 ignored，来自原25项和新增6项。`evidence/before-final.log`与正式`evidence/before.log`逐字节相同，只是文件副本，不代表第二次独立测试。
- After命令：`python3 -I specs/048-mcp-http-transport/scripts/checks.py after specs/048-mcp-http-transport/evidence/after.log`，在T001提交`676c2280442ef941f43f997e92507ecad9acb1c5`之上运行，exit0；31 exact passed / 0 failed / 0 ignored。日志SHA256=`6975f97520ae4b41b1938cdde4ab19ef1cae34e41cf3e9033fc275ea0a3b3ba5`。随后 `python3 -I specs/048-mcp-http-transport/scripts/checks.py verify` exit0；父子全文、14/17测试归属、caller/依赖/历史快照和runner摘要一致。
- 结构自检：父仅新增私有`mod http;`与两个入口use；`truncate`一份留父；`NotContains`在子、`CodeVerifierWithinSpec`留父。子文件严格等于manifest期望，仅`probe_mcp_server`与`call_mcp_tool`为`pub(super)`，含14项HTTP测试；父17项。
- 未运行真实MCP/OAuth端点、stdio用户命令、真实SecretStore凭据、App native、其他平台、外部网络或真实录制。C115其他职责及039整轮仍未关闭。
