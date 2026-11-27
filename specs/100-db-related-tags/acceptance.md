# Acceptance: 数据库相关标签聚合职责归位

- 基线：`eaebb25fb69e5523e4d14f1d9627be866d0884c0`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-db/src/db/search.rs` 425 行，blob `9b0b0014e94a734b5d9c4d7821f04c079d4eaad1`，SHA256 `f8ef2c1aff1ab61ee51780829a2d37c9486d66e119c1a4958c7465f0064cdeaa`；待迁块 326–424 行（99 行，含方法 doc 注释与函数体），父 327 行 / 子 107 行；方法保持 `pub`，零正文调整；可逆性逐字节通过；父级 `related_tags` 调用计数 0（调用方为 engine search route）。
- 生产源码零改动；`selfcheck` 输出 42 declared / 42 runnable / 0 ignored、父 327 / 子 107 行。
- 演练修正：首轮 rehearsal 的产品迁移与 42 项测试均已通过（42 passed / 0 ignored），但 runner 期望名单按源码顺序而实测输出按字母序；按实测字母序修正名单后复演通过，两轮均未留证据，冻结后无勘误。
- `rehearse` 通过：写入父子后跑 42 项（0 failed / 0 ignored），verify after 与恢复基线断言均通过。
- `freeze`：`evidence/manifest.json` SHA256 `717d07da0833de618b280a3549adbbfa405cb722bd97367276726aa464b0fdd6`，runner SHA256 `721cdc87326859e1e089f43cf5613f7b55495f247c1df7115c737973989c0975`，1542 fixed / 1399 protected，42 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `ef5b1a8efcf93f8dcf79f052023d47d5f2e6db9b3bdc32e8c596ae10501ff949`、`evidence/before.log` SHA256 `30834ebfdf04ff360bd8ee12c3279ad979cece626ccb90eae38c8d506af80548`，均 42 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4239` sccache；不启动 App/engine。

## T002（机械迁移后）

- 父 `crates/screenpipe-db/src/db/search.rs`：327 行，blob `9763ec5a4e5453066514719a2a1a0bed3f6e0d41`，SHA256 `19077ee24c3b05ba07c95663634f772f7a00a54866bfd0ea5a4985510962c3f4`；新增 `mod related_tags;`，删除方法 doc 与函数体。
- 子 `crates/screenpipe-db/src/db/search/related_tags.rs`：107 行，blob `b35895010922f5ded80994641ad7b94442316ff7`，SHA256 `94f3254c3989f4a454f8ca71fd04783049ec7e2a006dcacb85bfcbb5bc6decd4`；`use super::*` + `impl DatabaseManager` 包裹，方法保持 `pub`。
- `after`：`evidence/after.log` SHA256 `48feafd669b544676d2ca795e28bd15f6082fc4a5ef6db8b54beae12e64a7dcd`，42 passed / 0 failed / 0 ignored，与 before 名单一致。
- `verify`：父子全文逐字节等于 manifest、runner 与 1542 fixed/1399 protected 哈希未变、42 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径外无产品改动。
- 未覆盖范围：未运行全量 `screenpipe-db` 测试、`tag_filter_bench` ignored 基准、engine route 测试、App/engine、真实录制或凭据；C140 顶层四维状态不因本片提升。
