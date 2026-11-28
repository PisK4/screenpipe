# 133 合成验证入口

所有命令从本worktree根执行。不得运行旧runner、App/native、真实设备或模型。日志独占创建，重跑必须新名，不能覆盖旧失败。

1. `python3 -I specs/133-central-restart-budget/scripts/preflight.py specs/133-central-restart-budget/evidence/preflight.log`
   预检Seatbelt/toolchain/target/ORT与现行4226共享缓存；全部活跃worktree bases必须在stats中。任一步不可用则blocked，不进入产品写入。
2. 环境通过才补齐本片checks.py并自检、freeze完整基线、运行before；精确命令为：
   `python3 -I specs/133-central-restart-budget/scripts/checks.py selfcheck`
   `python3 -I specs/133-central-restart-budget/scripts/checks.py freeze`
   `python3 -I specs/133-central-restart-budget/scripts/checks.py before specs/133-central-restart-budget/evidence/before.log`
   原44项必须逐名全部ok，0 failed/ignored；T001完成后立即commit。尚未存在的runner不得声称已运行。
3. T002只应用冻结许可替换并创建子Module；after使用40项原名、四项映射名与新增测试，manifest明确数量。运行after和verify：
   `python3 -I specs/133-central-restart-budget/scripts/checks.py after specs/133-central-restart-budget/evidence/after.log`
   `python3 -I specs/133-central-restart-budget/scripts/checks.py verify`
4. 日志记录实际sandbox-exec前缀、env和命令。编译入口为 `cargo test --offline --locked -p screenpipe-audio --lib --no-run --message-format=json`；严格解析唯一audio lib测试binary，先scope list、exact list及ignored空名单，再仅执行exact全名且单线程，不运行全库测试。

FR/SC对照：FR001–004/SC001–002由真实预算测试、独立基线状态序列和四调用点接线检查证明；FR005/SC003由完整许可逆转/公开面/日志/非许可文件与主WIP身份证明；FR006–007/SC004由原始日志、逐Task提交和局部登记证明。

before/after共同使用Seatbelt隔离、临时HOME/TMPDIR/data、白名单env、offline/locked与4226；不启动第二端口，不停止已有共享服务，不下载、不宿主回退。target仅复用已存在缓存；真实HOME除源码/工具链/依赖/明确缓存白名单不可读，Keychain不可读写。

这些检查不证明真实音频连续性、App/native、多平台、完整故障/取消/PII矩阵或性能；它们保持not-run。blocked时保留规格/日志和未完成任务，不以静态检查替代必需运行验收。
