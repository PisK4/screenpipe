// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! 本地个人版的编译期标识；不承担产品门禁，也不注入遥测环境变量。

pub(crate) const ENABLED: bool = cfg!(screenpipe_local_edition);