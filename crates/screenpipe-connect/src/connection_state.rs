// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! 本地连接状态：删除墓碑与 OAuth 刷新代次高水位。
//!
//! 这两类状态原本和跨设备合并实现放在 `screenpipe-core::connections::sync`，
//! 但本地 OAuth/连接管理本身依赖它们：墓碑记录本机删过哪个连接，高水位保证
//! 刷新令牌轮转代数在断开重连或钥匙串暂时读不到时不回退。文件名与 JSON 格式
//! 保持与旧实现一致，已有用户数据可以直接读取。

use std::collections::HashMap;
use std::path::Path;
use tracing::warn;

const CONNECTION_TOMBSTONES_FILE: &str = ".connection_sync_tombstones.json";
const OAUTH_GEN_HIGHWATER_FILE: &str = ".oauth_gen_highwater.json";

/// OAuth 令牌 JSON 中记录刷新令牌轮转代数的字段名。
pub const OAUTH_REFRESH_GEN_FIELD: &str = "screenpipe_refresh_gen";

fn now_rfc3339() -> String {
    chrono::Utc::now().to_rfc3339()
}

fn read_connection_tombstones(screenpipe_dir: &Path) -> HashMap<String, String> {
    let path = screenpipe_dir.join(CONNECTION_TOMBSTONES_FILE);
    match std::fs::read_to_string(&path) {
        Ok(content) => serde_json::from_str(&content).unwrap_or_else(|e| {
            warn!("connection state: tombstones file corrupt {:?}: {}", path, e);
            HashMap::new()
        }),
        Err(_) => HashMap::new(),
    }
}

/// 原子写入墓碑表（临时文件 + rename）。
fn write_connection_tombstones(
    screenpipe_dir: &Path,
    tombstones: &HashMap<String, String>,
) -> Result<(), String> {
    let path = screenpipe_dir.join(CONNECTION_TOMBSTONES_FILE);
    let tmp = path.with_extension("tmp");
    let json = serde_json::to_string_pretty(tombstones).map_err(|e| format!("serialize: {e}"))?;
    std::fs::write(&tmp, &json).map_err(|e| format!("write tmp {:?}: {}", tmp, e))?;
    std::fs::rename(&tmp, &path).map_err(|e| format!("rename {:?}: {}", path, e))?;
    Ok(())
}

/// 记录一次连接删除，供本地读取与清理使用。
pub fn record_connection_tombstone(screenpipe_dir: &Path, key: &str) {
    let mut tombstones = read_connection_tombstones(screenpipe_dir);
    tombstones.insert(key.to_string(), now_rfc3339());
    if let Err(e) = write_connection_tombstones(screenpipe_dir, &tombstones) {
        warn!(
            "connection state: failed to record tombstone for {}: {}",
            key, e
        );
    }
}

/// 连接重新建立后清除对应墓碑。
pub fn clear_connection_tombstone(screenpipe_dir: &Path, key: &str) {
    let mut tombstones = read_connection_tombstones(screenpipe_dir);
    if tombstones.remove(key).is_some() {
        if let Err(e) = write_connection_tombstones(screenpipe_dir, &tombstones) {
            warn!(
                "connection state: failed to clear tombstone for {}: {}",
                key, e
            );
        }
    }
}

fn read_oauth_gen_highwater_map(screenpipe_dir: &Path) -> HashMap<String, u64> {
    let path = screenpipe_dir.join(OAUTH_GEN_HIGHWATER_FILE);
    std::fs::read_to_string(&path)
        .ok()
        .and_then(|c| serde_json::from_str(&c).ok())
        .unwrap_or_default()
}

/// 本机为 `key` 签发或观察到的最高刷新令牌轮转代数；未知时为 `0`。
pub fn read_oauth_gen_highwater(screenpipe_dir: &Path, key: &str) -> u64 {
    read_oauth_gen_highwater_map(screenpipe_dir)
        .get(key)
        .copied()
        .unwrap_or(0)
}

/// 把 `key` 的高水位抬到至少 `gen`；已不低于 `gen` 时不做任何事。
/// 尽力而为：并发下丢失一次更新只会留下略低的水位，下次 bump 会修正。
pub fn bump_oauth_gen_highwater(screenpipe_dir: &Path, key: &str, gen: u64) {
    if gen == 0 {
        return;
    }
    let mut map = read_oauth_gen_highwater_map(screenpipe_dir);
    if map.get(key).copied().unwrap_or(0) >= gen {
        return;
    }
    map.insert(key.to_string(), gen);

    let path = screenpipe_dir.join(OAUTH_GEN_HIGHWATER_FILE);
    let tmp = path.with_extension("tmp");
    let json = match serde_json::to_string_pretty(&map) {
        Ok(j) => j,
        Err(e) => {
            warn!("connection state: serialize oauth gen high-water: {}", e);
            return;
        }
    };
    if let Err(e) = std::fs::write(&tmp, &json).and_then(|()| std::fs::rename(&tmp, &path)) {
        warn!(
            "connection state: failed to persist oauth gen high-water for {}: {}",
            key, e
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn oauth_gen_highwater_is_monotonic() {
        let dir = TempDir::new().unwrap();
        assert_eq!(read_oauth_gen_highwater(dir.path(), "google-calendar"), 0);

        bump_oauth_gen_highwater(dir.path(), "google-calendar", 3);
        assert_eq!(read_oauth_gen_highwater(dir.path(), "google-calendar"), 3);

        // 更低或相同的 bump 不会让水位回退。
        bump_oauth_gen_highwater(dir.path(), "google-calendar", 2);
        bump_oauth_gen_highwater(dir.path(), "google-calendar", 3);
        assert_eq!(read_oauth_gen_highwater(dir.path(), "google-calendar"), 3);

        // 不同 key 独立记录；0 是空操作。
        bump_oauth_gen_highwater(dir.path(), "google-calendar", 5);
        bump_oauth_gen_highwater(dir.path(), "slack", 0);
        assert_eq!(read_oauth_gen_highwater(dir.path(), "google-calendar"), 5);
        assert_eq!(read_oauth_gen_highwater(dir.path(), "slack"), 0);
    }

    #[test]
    fn tombstone_round_trips_and_clears() {
        let dir = TempDir::new().unwrap();
        assert!(read_connection_tombstones(dir.path()).is_empty());

        record_connection_tombstone(dir.path(), "google-calendar");
        record_connection_tombstone(dir.path(), "slack:work");
        let tombstones = read_connection_tombstones(dir.path());
        assert_eq!(tombstones.len(), 2);
        assert!(tombstones.contains_key("google-calendar"));
        assert!(tombstones.contains_key("slack:work"));

        clear_connection_tombstone(dir.path(), "google-calendar");
        let tombstones = read_connection_tombstones(dir.path());
        assert!(!tombstones.contains_key("google-calendar"));
        assert!(tombstones.contains_key("slack:work"));
    }
}
