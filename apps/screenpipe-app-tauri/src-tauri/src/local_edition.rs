// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! 本地个人版的编译边界；组织管理配置仍使用既有授权策略。

pub(crate) const ENABLED: bool = cfg!(screenpipe_local_edition);

pub(crate) fn personal_access(settings: &crate::store::SettingsStore) -> bool {
    personal_mode(crate::app_mode::for_settings(settings))
}

pub(crate) fn personal_access_for_app(app: &tauri::AppHandle) -> bool {
    ENABLED && !crate::app_mode::is_managed(app)
}

fn personal_mode(managed: bool) -> bool {
    ENABLED && !managed
}

pub(crate) fn initialize() {
    if ENABLED {
        // 复用所有原生遥测发送方已有的环境保护，包括 engine 和子进程。
        std::env::set_var("SCREENPIPE_DISABLE_TELEMETRY", "1");
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn local_edition_does_not_grant_organization_access() {
        assert_eq!(super::personal_mode(false), super::ENABLED);
        assert!(!super::personal_mode(true));
    }
}
