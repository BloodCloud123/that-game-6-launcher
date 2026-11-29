//! GTA6 Launcher: setup + launcher for VIctory-NVIDIA.
//!
//! Nothing about the machine is compiled in: every path and every option comes
//! from `config.json` (%APPDATA%\GTA6Launcher\config.json). The defaults below
//! only describe the machine this was written on; the UI lets a new user change
//! all of them before anything is started.

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use tauri::State;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

const GAME_EXE: &str = "game_scarlett_master.exe";
const RUNNER_EXE: &str = "victory.exe";
const SETTINGS_NAME: &str = "victory-settings.txt";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

#[derive(Serialize, Deserialize, Clone, Debug)]
// Older config files have no `release_api`; missing keys fall back to Default
// instead of discarding the whole file.
#[serde(default)]
pub struct Config {
    /// Folder that holds game_scarlett_master.exe and the .rpf archives.
    pub game_dir: String,
    /// VICTORY_CACHE_DIR: translated shaders and host pipelines.
    pub cache_dir: String,
    /// VICTORY_HOME: saves, logs, downloads and victory-settings.txt.
    pub home_dir: String,
    /// VICTORY_LOG: "warn" (cheaper) or "info".
    pub log_level: String,
    /// VICTORY_MENU_CONSOLE: "series-s" (faster) or "series-x".
    pub console: String,
    /// VICTORY_MENU_FG_TYPE: "dlss" or "fsr".
    pub fg_type: String,
    /// VICTORY_MENU_FRAMEGEN: 2..=6.
    pub framegen: u32,
    /// Write VICTORY_MFG_UNLOCKER=1 (DLSS frame generation on RTX 20/30).
    pub mfg: bool,
    /// VICTORY_MENU_RES: "1080to1440", "1440", "4k" ...
    pub menu_res: String,
    /// Where to fetch victory.exe from when it is missing.
    pub runner_url: String,
    /// Expected SHA-256 of victory.exe (empty string: do not check).
    pub runner_sha256: String,
    /// GitHub "latest release" API for the update check.
    pub release_api: String,
    /// SHA-256 of the exe the shader/pipeline cache was last built for.
    pub built_sha: String,
    /// Cover picture: "" = automatic (the game folder's splash), "none" = gradient,
    /// anything else = absolute path to an image.
    pub cover_image: String,
    /// Interface language: "en" (default) or "zh".
    pub language: String,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            game_dir: String::new(),
            cache_dir: String::new(),
            home_dir: String::new(),
            log_level: "warn".into(),
            console: "series-s".into(),
            fg_type: "dlss".into(),
            framegen: 3,
            mfg: true,
            menu_res: "1080to1440".into(),
            runner_url: "https://github.com/trustno1-coder/VIctory-NVIDIA/releases/latest/download/victory.exe".into(),
            runner_sha256: String::new(),
            release_api: "https://api.github.com/repos/trustno1-coder/VIctory-NVIDIA/releases/latest".into(),
            built_sha: String::new(),
            cover_image: String::new(),
            language: "en".into(),
        }
    }
}

fn app_data_dir() -> PathBuf {
    let base = std::env::var("APPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("."));
    let dir = base.join("ThatGame6Launcher");
    // Keep the settings of older builds that stored them under GTA6Launcher.
    let legacy = base.join("GTA6Launcher");
    if !dir.exists() && legacy.is_dir() {
        let _ = fs::create_dir_all(&dir);
        let _ = fs::copy(legacy.join("config.json"), dir.join("config.json"));
    }
    dir
}

fn config_path() -> PathBuf {
    app_data_dir().join("config.json")
}

fn load_config() -> Config {
    match fs::read_to_string(config_path()) {
        // Notepad and PowerShell like to prepend a UTF-8 BOM; serde_json chokes on it.
        Ok(t) => serde_json::from_str::<Config>(t.trim_start_matches('\u{feff}').trim())
            .unwrap_or_default(),
        Err(_) => Config::default(),
    }
}

fn save_config_file(cfg: &Config) -> Result<PathBuf, String> {
    let dir = app_data_dir();
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let text = serde_json::to_string_pretty(cfg).map_err(|e| e.to_string())?;
    let path = config_path();
    fs::write(&path, text).map_err(|e| e.to_string())?;
    Ok(path)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

fn game_exe_path(cfg: &Config) -> PathBuf {
    PathBuf::from(&cfg.game_dir).join(GAME_EXE)
}

fn runner_path(cfg: &Config) -> PathBuf {
    PathBuf::from(&cfg.game_dir).join(RUNNER_EXE)
}

fn settings_path(cfg: &Config) -> PathBuf {
    PathBuf::from(&cfg.home_dir).join(SETTINGS_NAME)
}

fn pids_of(image: &str) -> Vec<u32> {
    let mut cmd = Command::new("tasklist");
    cmd.args(["/FI", &format!("IMAGENAME eq {}", image), "/FO", "CSV", "/NH"]);
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);
    let out = match cmd.output() {
        Ok(o) => o,
        Err(_) => return Vec::new(),
    };
    let text = String::from_utf8_lossy(&out.stdout);
    let mut pids = Vec::new();
    for line in text.lines() {
        let parts: Vec<&str> = line.split(',').collect();
        if parts.len() > 1 {
            let pid = parts[1].trim().trim_matches('"');
            if let Ok(n) = pid.parse::<u32>() {
                pids.push(n);
            }
        }
    }
    pids
}

fn sha256_file(path: &Path) -> Result<String, String> {
    let mut f = fs::File::open(path).map_err(|e| e.to_string())?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 64 * 1024];
    loop {
        let n = f.read(&mut buf).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    Ok(format!("{:x}", hasher.finalize()))
}

/// Counts the .rpf archives so the UI can tell "this is really the game folder".
fn rpf_count(dir: &Path) -> usize {
    fs::read_dir(dir)
        .map(|rd| {
            rd.flatten()
                .filter(|e| {
                    e.path()
                        .extension()
                        .and_then(|x| x.to_str())
                        .map(|x| x.eq_ignore_ascii_case("rpf"))
                        .unwrap_or(false)
                })
                .count()
        })
        .unwrap_or(0)
}

fn newest_log(home: &str) -> Option<PathBuf> {
    let dir = Path::new(home).join("logs");
    let mut best: Option<(std::time::SystemTime, PathBuf)> = None;
    for entry in fs::read_dir(dir).ok()?.flatten() {
        let p = entry.path();
        if p.extension().and_then(|e| e.to_str()) != Some("log") {
            continue;
        }
        let m = entry
            .metadata()
            .and_then(|md| md.modified())
            .unwrap_or(std::time::UNIX_EPOCH);
        if best.as_ref().map(|(t, _)| m > *t).unwrap_or(true) {
            best = Some((m, p));
        }
    }
    best.map(|(_, p)| p)
}

/// The KEY=VALUE file the emulator's F1 menu writes; we own it here.
fn write_emulator_settings(cfg: &Config) -> Result<(), String> {
    let mut lines = vec!["# Written by GTA6 Launcher. Applied at the next start.".to_string()];
    lines.push("VICTORY_MOUSE_CAPTURE=".to_string());
    lines.push(format!("VICTORY_MENU_CONSOLE={}", cfg.console));
    lines.push(format!("VICTORY_MENU_RES={}", cfg.menu_res));
    lines.push(format!("VICTORY_MENU_FRAMEGEN={}", cfg.framegen.clamp(2, 6)));
    lines.push(format!("VICTORY_MENU_FG_TYPE={}", cfg.fg_type));
    if cfg.mfg && cfg.fg_type == "dlss" {
        lines.push("VICTORY_MFG_UNLOCKER=1".to_string());
    }
    fs::create_dir_all(&cfg.home_dir).map_err(|e| e.to_string())?;
    fs::write(settings_path(cfg), lines.join("\n") + "\n").map_err(|e| e.to_string())
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

struct AppState {
    child: Mutex<Option<Child>>,
}

#[derive(Serialize)]
pub struct Status {
    config: Config,
    config_file: String,
    game_ok: bool,
    runner_ok: bool,
    runner_sha: String,
    runner_sha_ok: bool,
    rpf_count: usize,
    cache_ok: bool,
    settings_file: String,
    running: bool,
    pids: Vec<u32>,
    problems: Vec<String>,
    /// The shader/pipeline cache was built for a different victory.exe.
    needs_rebuild: bool,
}

fn build_status(cfg: &Config) -> Status {
    let game_dir = Path::new(&cfg.game_dir);
    let runner = runner_path(cfg);
    let game_ok = !cfg.game_dir.is_empty() && game_exe_path(cfg).is_file();
    let runner_ok = runner.is_file();
    let sha = if runner_ok {
        sha256_file(&runner).unwrap_or_default()
    } else {
        String::new()
    };
    let sha_ok = if cfg.runner_sha256.is_empty() {
        true
    } else {
        sha.eq_ignore_ascii_case(&cfg.runner_sha256)
    };
    let rpf = if cfg.game_dir.is_empty() {
        0
    } else {
        rpf_count(game_dir)
    };
    let cache_ok = !cfg.cache_dir.is_empty() && Path::new(&cfg.cache_dir).is_dir();

    let mut problems = Vec::new();
    if cfg.game_dir.is_empty() {
        problems.push("no_game_dir".into());
    } else if !game_ok {
        problems.push(format!("game_exe_missing|{}", GAME_EXE));
    }
    if !runner_ok {
        problems.push("runner_missing".into());
    } else if !sha_ok {
        problems.push("runner_sha_mismatch".into());
    }
    if cfg.cache_dir.is_empty() || cfg.home_dir.is_empty() {
        problems.push("dirs_empty".into());
    }

    let pids = pids_of("victory.exe");
    let needs_rebuild = !sha.is_empty() && !cfg.built_sha.eq_ignore_ascii_case(&sha);
    Status {
        config: cfg.clone(),
        config_file: config_path().display().to_string(),
        game_ok,
        runner_ok,
        runner_sha: sha,
        runner_sha_ok: sha_ok,
        rpf_count: rpf,
        cache_ok,
        settings_file: settings_path(cfg).display().to_string(),
        running: !pids.is_empty(),
        pids,
        problems,
        needs_rebuild,
    }
}

#[tauri::command]
fn state(state: State<'_, AppState>) -> Status {
    if let Ok(mut guard) = state.child.lock() {
        if let Some(child) = guard.as_mut() {
            if let Ok(Some(_)) = child.try_wait() {
                *guard = None;
            }
        }
    }
    build_status(&load_config())
}

#[tauri::command]
fn save_config(mut config: Config) -> Result<Status, String> {
    // Keys the UI does not edit must survive a save: `built_sha` records which
    // exe the cache belongs to, and an empty release_api falls back to default.
    let cur = load_config();
    config.built_sha = cur.built_sha;
    if config.release_api.trim().is_empty() {
        config.release_api = cur.release_api;
    }    save_config_file(&config)?;
    Ok(build_status(&config))
}

/// Checks a candidate folder before the user commits to it.
#[derive(Serialize)]
pub struct Probe {
    game_exe: bool,
    rpf: usize,
    ok: bool,
}

#[tauri::command]
fn probe_game(dir: String) -> Probe {
    let p = Path::new(&dir);
    let exe = p.join(GAME_EXE).is_file();
    let rpf = if p.is_dir() { rpf_count(p) } else { 0 };
    Probe {
        game_exe: exe,
        rpf,
        ok: exe,
    }
}

/// Fills cache/home from the game folder (sibling folder, so nothing lands on C:).
#[tauri::command]
fn derive_dirs(game_dir: String) -> Result<(String, String), String> {
    let p = PathBuf::from(&game_dir);
    let parent = p
        .parent()
        .ok_or_else(|| "游戏目录没有父目录".to_string())?;
    let base = parent.join("ThatGame6Launcher");
    Ok((
        base.join("cache").display().to_string(),
        base.join("data").display().to_string(),
    ))
}

/// Installs victory.exe: "download" from runner_url, or "copy" from a local path.
#[tauri::command]
async fn install_runner(
    state: State<'_, AppState>,
    mode: String,
    source: String,
) -> Result<String, String> {
    let _ = &state;
    let cfg = load_config();
    if cfg.game_dir.is_empty() {
        return Err("先设置游戏目录".into());
    }
    let dst = runner_path(&cfg);
    let tmp = dst.with_extension("part");
    let _ = fs::remove_file(&tmp);

    if mode == "download" {
        let mut cmd = Command::new("curl.exe");
        cmd.args(["-L", "--fail", "--silent", "--show-error", "-o"])
            .arg(&tmp)
            .arg(&cfg.runner_url);
        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);
        let out = cmd.output().map_err(|e| format!("无法运行 curl: {e}"))?;
        if !out.status.success() {
            let _ = fs::remove_file(&tmp);
            return Err(format!(
                "下载失败: {}",
                String::from_utf8_lossy(&out.stderr).trim()
            ));
        }
    } else {
        fs::copy(&source, &tmp).map_err(|e| format!("复制失败: {e}"))?;
    }

    if !cfg.runner_sha256.is_empty() {
        let got = sha256_file(&tmp)?;
        if !got.eq_ignore_ascii_case(&cfg.runner_sha256) {
            let _ = fs::remove_file(&tmp);
            return Err(format!("SHA-256 不匹配，已丢弃\n期望 {}\n实际 {}", cfg.runner_sha256, got));
        }
    }
    fs::rename(&tmp, &dst).map_err(|e| format!("写入失败: {e}"))?;
    Ok(sha256_file(&dst)?)
}

/// Runs one of the emulator's own setup commands and returns the tail of its output.
#[tauri::command]
async fn prepare(kind: String) -> Result<String, String> {
    let cfg = load_config();
    let runner = runner_path(&cfg);
    if !runner.is_file() {
        return Err("victory.exe 还没就位".into());
    }
    let allowed = ["get-dlss", "get-fsr", "get-mfg", "shaders", "preload"];
    if !allowed.contains(&kind.as_str()) {
        return Err(format!("不支持的命令: {kind}"));
    }
    tauri::async_runtime::spawn_blocking(move || {
        let mut cmd = Command::new(&runner);
        cmd.arg(&kind);
        if kind == "shaders" || kind == "preload" {
            cmd.arg(&cfg.game_dir);
        }
        cmd.current_dir(&cfg.game_dir)
            .env("VICTORY_CACHE_DIR", &cfg.cache_dir)
            .env("VICTORY_HOME", &cfg.home_dir)
            .env("VICTORY_LOG", &cfg.log_level)
            .stdin(Stdio::null());
        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);
        let out = cmd.output().map_err(|e| e.to_string())?;
        let text = String::from_utf8_lossy(&out.stdout).to_string()
            + &String::from_utf8_lossy(&out.stderr);
        // A finished shader/pipeline build is only valid for this exact exe:
        // record it so an update shows the "rebuild the cache" prompt.
        if out.status.success() && (kind == "shaders" || kind == "preload") {
            if let Ok(sha) = sha256_file(&runner) {
                let mut fresh = load_config();
                if fresh.cache_dir == cfg.cache_dir && fresh.home_dir == cfg.home_dir {
                    fresh.built_sha = sha;
                    let _ = save_config_file(&fresh);
                }
            }
        }
        let tail: Vec<&str> = text.lines().rev().take(25).collect();
        let tail: Vec<String> = tail.into_iter().rev().map(|s| s.to_string()).collect();
        Ok(tail.join("\n"))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
fn launch(state: State<'_, AppState>) -> Result<u32, String> {
    let cfg = load_config();
    let runner = runner_path(&cfg);
    if !game_exe_path(&cfg).is_file() {
        return Err(format!("{} 不在游戏目录里", GAME_EXE));
    }
    if !runner.is_file() {
        return Err("victory.exe 还没就位".into());
    }
    if !pids_of("victory.exe").is_empty() {
        return Err("已经在运行了".into());
    }
    fs::create_dir_all(&cfg.cache_dir).map_err(|e| e.to_string())?;
    fs::create_dir_all(&cfg.home_dir).map_err(|e| e.to_string())?;
    write_emulator_settings(&cfg)?;

    let mut cmd = Command::new(&runner);
    cmd.arg("play")
        .current_dir(&cfg.game_dir)
        .env("VICTORY_CACHE_DIR", &cfg.cache_dir)
        .env("VICTORY_HOME", &cfg.home_dir)
        .env("VICTORY_LOG", &cfg.log_level)
        .stdin(Stdio::null());
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let child = cmd.spawn().map_err(|e| e.to_string())?;
    let pid = child.id();
    if let Ok(mut guard) = state.child.lock() {
        *guard = Some(child);
    }
    Ok(pid)
}

#[tauri::command]
fn stop(state: State<'_, AppState>) -> Result<(), String> {
    if let Ok(mut guard) = state.child.lock() {
        if let Some(mut child) = guard.take() {
            let _ = child.kill();
            let _ = child.wait();
        }
    }
    if !pids_of("victory.exe").is_empty() {
        let mut cmd = Command::new("taskkill");
        cmd.args(["/IM", "victory.exe", "/F"]);
        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);
        let _ = cmd.status();
    }
    Ok(())
}

#[tauri::command]
fn open_path(which: String) -> Result<(), String> {
    let cfg = load_config();
    let p = match which.as_str() {
        "game" => PathBuf::from(&cfg.game_dir),
        "cache" => PathBuf::from(&cfg.cache_dir),
        "home" => PathBuf::from(&cfg.home_dir),
        "logs" => PathBuf::from(&cfg.home_dir).join("logs"),
        "config" => app_data_dir(),
        other => PathBuf::from(other),
    };
    if !p.exists() {
        return Err(format!("不存在: {}", p.display()));
    }
    let mut cmd = Command::new("explorer.exe");
    cmd.arg(p.as_os_str());
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);
    let _ = cmd.spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[derive(Serialize)]
pub struct LogOut {
    file: String,
    lines: Vec<String>,
}

#[tauri::command]
fn tail_log(n: usize) -> Result<LogOut, String> {
    let cfg = load_config();
    let path = newest_log(&cfg.home_dir).ok_or_else(|| "还没有日志".to_string())?;
    let text = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    let all: Vec<&str> = text.lines().collect();
    let start = all.len().saturating_sub(n);
    Ok(LogOut {
        file: path
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("")
            .to_string(),
        lines: all[start..].iter().map(|s| s.to_string()).collect(),
    })
}

// ---------------------------------------------------------------------------
// Update check against the author's GitHub releases
// ---------------------------------------------------------------------------

const UA: &str = "ThatGame6Launcher/1.0";

fn curl_to_file(url: &str, to: &Path) -> Result<(), String> {
    let mut cmd = Command::new("curl.exe");
    cmd.arg("-L")
        .arg("--fail")
        .arg("--silent")
        .arg("--show-error")
        .arg("-H")
        .arg(format!("User-Agent: {UA}"))
        .arg("-o")
        .arg(to)
        .arg(url);
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);
    let out = cmd.output().map_err(|e| format!("无法运行 curl: {e}"))?;
    if !out.status.success() {
        return Err(String::from_utf8_lossy(&out.stderr).trim().to_string());
    }
    Ok(())
}

fn normalise_sha(s: &str) -> String {
    s.trim()
        .trim_start_matches("sha256:")
        .chars()
        .filter(|c| c.is_ascii_hexdigit())
        .collect::<String>()
        .to_lowercase()
}

#[derive(Serialize)]
pub struct UpdateInfo {
    latest_tag: String,
    published: String,
    asset_name: String,
    asset_size: u64,
    asset_url: String,
    latest_sha256: String,
    installed_sha256: String,
    update_available: bool,
    notes: String,
    page: String,
}

fn fetch_release(cfg: &Config) -> Result<serde_json::Value, String> {
    let tmp = std::env::temp_dir().join("gta6launcher-release.json");
    let _ = fs::remove_file(&tmp);
    curl_to_file(&cfg.release_api, &tmp)?;
    let text = fs::read_to_string(&tmp).map_err(|e| e.to_string())?;
    let _ = fs::remove_file(&tmp);
    serde_json::from_str(&text).map_err(|e| format!("GitHub 返回的内容无法解析: {e}"))
}

fn update_from_json(cfg: &Config, v: &serde_json::Value) -> UpdateInfo {
    let tag = v["tag_name"].as_str().unwrap_or("").to_string();
    let published = v["published_at"].as_str().unwrap_or("").to_string();
    let page = v["html_url"].as_str().unwrap_or("").to_string();
    let body = v["body"].as_str().unwrap_or("");
    let notes: String = body.chars().take(600).collect();

    let assets = v["assets"].as_array().cloned().unwrap_or_default();
    let pick = assets
        .iter()
        .find(|a| a["name"].as_str() == Some(RUNNER_EXE))
        .or_else(|| assets.first());

    let (name, size, url, sha) = match pick {
        Some(a) => (
            a["name"].as_str().unwrap_or("").to_string(),
            a["size"].as_u64().unwrap_or(0),
            a["browser_download_url"].as_str().unwrap_or("").to_string(),
            normalise_sha(a["digest"].as_str().unwrap_or("")),
        ),
        None => (String::new(), 0, String::new(), String::new()),
    };

    let runner = runner_path(cfg);
    let installed = if runner.is_file() {
        sha256_file(&runner).unwrap_or_default()
    } else {
        String::new()
    };
    let update_available = !sha.is_empty() && sha != installed;

    UpdateInfo {
        latest_tag: tag,
        published,
        asset_name: name,
        asset_size: size,
        asset_url: url,
        latest_sha256: sha,
        installed_sha256: installed,
        update_available,
        notes,
        page,
    }
}

/// Asks GitHub for the newest release and compares it with the installed exe.
#[tauri::command]
fn check_update() -> Result<UpdateInfo, String> {
    let cfg = load_config();
    let v = fetch_release(&cfg)?;
    Ok(update_from_json(&cfg, &v))
}

/// Downloads the newest release, verifies its SHA-256 against GitHub's digest,
/// backs the old exe up as victory.exe.bak-<tag> and replaces it.
#[tauri::command]
fn install_update() -> Result<String, String> {
    let cfg = load_config();
    if cfg.game_dir.is_empty() {
        return Err("先设置游戏目录".into());
    }
    let v = fetch_release(&cfg)?;
    let info = update_from_json(&cfg, &v);
    if info.latest_sha256.is_empty() {
        return Err("这次发布没有附带 SHA-256，拒绝安装".into());
    }
    if !info.update_available {
        return Ok(format!("已经是最新版本（{}）", info.latest_tag));
    }
    if info.asset_url.is_empty() {
        return Err("发布里找不到 victory.exe 资产".into());
    }

    let dst = runner_path(&cfg);
    let part = dst.with_extension("part");
    let _ = fs::remove_file(&part);
    curl_to_file(&info.asset_url, &part)?;

    let got = sha256_file(&part)?;
    if got != info.latest_sha256 {
        let _ = fs::remove_file(&part);
        return Err(format!(
            "SHA-256 不匹配，已丢弃\n期望 {}\n实际 {}",
            info.latest_sha256, got
        ));
    }

    let safe_tag: String = info
        .latest_tag
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' { c } else { '_' })
        .collect();
    if dst.is_file() {
        let backup = dst.with_file_name(format!("{}.bak-{}", RUNNER_EXE, safe_tag));
        fs::copy(&dst, &backup).map_err(|e| format!("备份旧版失败: {e}"))?;
    }
    fs::rename(&part, &dst).map_err(|e| format!("替换失败: {e}"))?;
    Ok(format!(
        "已安装 {}（{} MB），旧版备份为 {}.bak-{}",
        info.latest_tag,
        info.asset_size / 1024 / 1024,
        RUNNER_EXE,
        safe_tag
    ))
}

// ---------------------------------------------------------------------------
// Cover picture
// ---------------------------------------------------------------------------

const SPLASH_CANDIDATES: [&str; 5] = [
    "xbs_splash.png",
    "xbs_splash.jpg",
    "cover.png",
    "cover.jpg",
    "splash.png",
];

fn resolve_cover(cfg: &Config) -> Option<PathBuf> {
    let setting = cfg.cover_image.trim();
    if setting.eq_ignore_ascii_case("none") || setting.eq_ignore_ascii_case("gradient") {
        return None;
    }
    if !setting.is_empty() {
        let p = PathBuf::from(setting);
        return if p.is_file() { Some(p) } else { None };
    }
    // Automatic: the splash that ships with the game itself.
    if cfg.game_dir.trim().is_empty() {
        return None;
    }
    let dir = Path::new(&cfg.game_dir);
    SPLASH_CANDIDATES
        .iter()
        .map(|n| dir.join(n))
        .find(|p| p.is_file())
}

fn base64(data: &[u8]) -> String {
    const T: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity((data.len() + 2) / 3 * 4);
    for chunk in data.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = *chunk.get(1).unwrap_or(&0) as u32;
        let b2 = *chunk.get(2).unwrap_or(&0) as u32;
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(T[(n >> 18) as usize & 63] as char);
        out.push(T[(n >> 12) as usize & 63] as char);
        out.push(if chunk.len() > 1 { T[(n >> 6) as usize & 63] as char } else { '=' });
        out.push(if chunk.len() > 2 { T[n as usize & 63] as char } else { '=' });
    }
    out
}

fn mime_of(p: &Path) -> &'static str {
    match p
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase()
        .as_str()
    {
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "bmp" => "image/bmp",
        "gif" => "image/gif",
        _ => "image/png",
    }
}

#[derive(Serialize)]
pub struct CoverInfo {
    /// data: URL, empty when the gradient should be used.
    url: String,
    /// What the picture is ("渐变" / a file path).
    source: String,
    /// Changes when the file changes, so the UI can cache the URL.
    version: String,
}

#[tauri::command]
fn cover_data_url() -> Result<CoverInfo, String> {
    let cfg = load_config();
    let Some(path) = resolve_cover(&cfg) else {
        return Ok(CoverInfo {
            url: String::new(),
            source: "渐变（未找到图片）".into(),
            version: String::new(),
        });
    };
    let meta = fs::metadata(&path).map_err(|e| e.to_string())?;
    if meta.len() > 32 * 1024 * 1024 {
        return Err("封面图片超过 32 MB".into());
    }
    let bytes = fs::read(&path).map_err(|e| e.to_string())?;
    let mtime = meta
        .modified()
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| d.as_secs())
        .unwrap_or(0);
    Ok(CoverInfo {
        url: format!("data:{};base64,{}", mime_of(&path), base64(&bytes)),
        source: path.display().to_string(),
        version: format!("{}-{}", mtime, meta.len()),
    })
}

/// Native "pick a picture" dialog (PowerShell, so no extra crate).
#[tauri::command]
async fn pick_cover() -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let script = r#"
Add-Type -AssemblyName System.Windows.Forms | Out-Null
$d = New-Object System.Windows.Forms.OpenFileDialog
$d.Title = '选择封面图片'
$d.Filter = '图片|*.png;*.jpg;*.jpeg;*.webp;*.bmp|所有文件|*.*'
$d.CheckFileExists = $true
if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { Write-Output $d.FileName }
"#;
        let mut cmd = Command::new("powershell.exe");
        cmd.args(["-NoProfile", "-STA", "-Command", script])
            .stdin(Stdio::null());
        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);
        let out = cmd.output().map_err(|e| e.to_string())?;
        let text = String::from_utf8_lossy(&out.stdout).trim().to_string();
        if text.is_empty() {
            return Err("没有选择文件".into());
        }
        Ok(text)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            child: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            state,
            save_config,
            probe_game,
            derive_dirs,
            install_runner,
            prepare,
            launch,
            stop,
            open_path,
            tail_log,
            check_update,
            install_update,
            cover_data_url,
            pick_cover
        ])
        .run(tauri::generate_context!())
        .expect("error while running GTA6 Launcher");
}
