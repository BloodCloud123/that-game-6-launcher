# That Game 6 Launcher

A Windows launcher and setup wizard for running **That Game 6** (Xbox Series build) through the
VIctory-NVIDIA compatibility layer.

The interface follows the miHoYo launcher layout — full-bleed cover, information column on the
left, tabbed card at the bottom, one big button bottom-right, settings in a slide-out drawer —
with a neon-sunset skin and a frameless custom title bar.

- **English by default, 中文 switchable** at runtime. Product names stay English in both languages.
- **Nothing hard-coded**: the game folder, emulator source and every launch option live in a config
  file, so the installer ships empty and asks on first run.
- **Made for people who only own the game files**: install the emulator (SHA-256 verified), fetch
  the DLSS/FSR/MFG runtimes and pre-build shaders — all as buttons.
- **Update checker** against the author's GitHub releases, with hash verification and a one-click
  rollback copy.
- **No game assets are redistributed.** The cover is a gradient by default; the game's own splash
  art is only read locally from your install.

---

## 1. What you need

| Requirement | Notes |
| --- | --- |
| Windows 10 or 11, 64-bit | WebView2 runtime (the installer downloads it if missing) |
| Your own copy of the game files | A folder containing `game_scarlett_master.exe` and the `.rpf` archives |
| A DirectX 12 GPU | NVIDIA RTX recommended for the frame-generation options |
| ~4 GB of disk for caches | Shader and pipeline caches live outside the game folder |

The launcher never downloads the game. It only sets up the compatibility layer around files you
already have.

---

## 2. Quick start (first run)

Install with `That Game 6 Launcher_1.0.0_x64-setup.exe` (per-user, no admin rights needed) or run
the portable `that-game-6-launcher.exe`.

**Step 1 — open the settings drawer.** Click `Settings` in the middle of the screen, or the gear
at the bottom of the left rail.

**Step 2 — point it at your game folder.** Under *Paths → Game folder*, paste the folder that holds
`game_scarlett_master.exe`, then press `Detect`. You should see
`game_scarlett_master.exe: present · .rpf: <n>`.

**Step 3 — derive the cache and data folders.** Press `Derive from game folder` under *Data folder*.
It fills in two sibling folders next to your game:

```
<parent of your game folder>\ThatGame6Launcher\cache    <- shaders and pipelines, several GB
<parent of your game folder>\ThatGame6Launcher\data     <- saves, logs, emulator settings
```

You can pick any other location; keeping them off the system drive is the point.

**Step 4 — install the emulator.** Under *Emulator*, press `Download latest` — it fetches the
newest `victory.exe` from the configured release URL and writes it next to
`game_scarlett_master.exe`. If you already have the file, use `Copy & verify` with its path
instead; both check SHA-256 when an expected hash is configured.

The panel underneath should read `victory.exe: present` with its SHA-256.

**Step 5 — fetch the runtimes.** Press `Download DLSS`, `Download FSR 3` and `Download MFG` once.
They land in the data folder and only need refreshing after a driver or emulator update.

**Step 6 — build the shader cache.** Press `Rebuild shaders`. This takes a few minutes and makes
the first launch far less stuttery. `Full preload` afterwards is slower but pre-builds the GPU
pipelines too — worth running once if you have the patience.

**Step 7 — press `Play`.** The emulator window appears after a few tens of seconds. Use a
**controller**: the launcher deliberately leaves keyboard mapping off.

> After the first boots the cache is warm; later starts are much faster.

---

## 3. Everyday use

| What you want | Where |
| --- | --- |
| Play | the big `Play` button, bottom right |
| Stop a running game | `☰` → `Stop process` |
| Change resolution / console / frame generation | `Settings` → *Launch* → `Save config` |
| See whether the game is running | the `Status` tab, or the chip next to the title |
| Read the last log lines | the `Log` tab |
| Open the config file's folder | `☰` → `Open config folder` |
| Rebuild caches after an update | `☰` → `Rebuild cache` |

Launch options map to the emulator's own settings file (`victory-settings.txt` in the data
folder). The launcher rewrites it on every start, so edit them here, not there.

### Update check

The `Update` tab asks GitHub for the newest release and compares **the author's published SHA-256**
with your local `victory.exe`:

```
Latest     : v2026.11.29.01
Published  : 2026-11-29T08:27:17Z
Asset      : victory.exe (15.05 MB)
Latest SHA : 0d3dae51...
Local SHA  : 1039c044...
Verdict    : update available
```

`Download & install` only replaces the file when the hash matches; the previous build is kept as
`victory.exe.bak-<tag>`, so you can always copy it back. The launcher never upgrades silently —
read the release notes first, some builds regress performance.

### The cache prompt

Caches belong to a specific emulator build. The launcher remembers which build the cache was made
for, and shows a banner when they no longer match:

- **Rebuild now** runs `victory.exe shaders` with live output in the drawer
- **Later** hides the banner for this session
- The status tab shows `Cache: Matches version` once they line up again

---

## 4. Language

Use the `EN` / `中` button in the title bar. The choice is saved to the config and applied at the
next start. Product names — *That Game 6* — are never translated.

---

## 5. Cover picture

*Settings → Cover*:

| Mode | Effect |
| --- | --- |
| Automatic | Uses the splash image inside your game folder (`xbs_splash.png`, `cover.png`, …) |
| Gradient | Neon gradient, no picture at all (default, and what a fresh install shows) |
| Custom | `Choose…` opens a file dialog; png/jpg/webp/bmp up to 32 MB |

Because the default is a gradient, the installer contains no artwork belonging to anyone else.

---

## 6. Troubleshooting

**`0x8007000e` / “out of memory” in the log, or a frozen picture.**
The emulator asked for more video memory than the card has free. Close browsers, overlays and
recording tools, then retry. On 12 GB cards also lower *Launch → Picture size* and prefer the
Series S profile. The `Log` tab shows the failing pipeline stages.

**The screen stays black or grey.**
Almost always a cache or shader problem: `☰` → `Rebuild cache`, then start again. If the log shows
a driver error right after launch, reboot — a previous run may have left the GPU in a bad state.

**Nothing reacts to the controller.**
Start the game with the controller already connected. Check that `victory.exe` in the log lists
your pad; the launcher keeps keyboard mapping off on purpose, so a gamepad is required.

**It refuses to start / `victory.exe` missing.**
Set the game folder, then `Download latest` (or `Copy & verify`) under *Emulator*.

**Frame rate is fine but controls feel laggy.**
Frame generation multiplies displayed frames, not game logic. Lower the multiplier under
*Launch → Multiplier* if input feels heavy.

---

## 7. Config reference

`%APPDATA%\ThatGame6Launcher\config.json` — every widget in the UI writes here.

```json
{
  "game_dir": "D:\\Games\\ThatGame6.Xbox.v1.0.2.1",
  "cache_dir": "D:\\Games\\ThatGame6Launcher\\cache",
  "home_dir": "D:\\Games\\ThatGame6Launcher\\data",
  "log_level": "warn",
  "console": "series-s",
  "fg_type": "dlss",
  "framegen": 3,
  "mfg": true,
  "menu_res": "1080to1440",
  "runner_url": "https://github.com/<author>/<repo>/releases/latest/download/victory.exe",
  "runner_sha256": "",
  "release_api": "https://api.github.com/repos/<author>/<repo>/releases/latest",
  "built_sha": "1039c044...",
  "cover_image": "",
  "language": "en"
}
```

| Key | Meaning |
| --- | --- |
| `game_dir` | Folder holding `game_scarlett_master.exe` |
| `cache_dir` / `home_dir` | Shader/pipeline cache and saves/logs/settings |
| `log_level` | `warn` (quiet, less CPU) or `info` (diagnostics) |
| `console` | `series-s` (faster) or `series-x` (higher quality) |
| `menu_res` | `720`, `1080to1440`, `1440`, `4k` |
| `fg_type` / `framegen` / `mfg` | Frame generation type, multiplier, unlocker |
| `runner_url` / `runner_sha256` | Where to get `victory.exe` and its expected hash |
| `release_api` | GitHub "latest release" endpoint used by the update checker |
| `built_sha` | Which emulator build the cache was made for (maintained by the app) |
| `cover_image` | `""` = automatic, `"none"` = gradient, otherwise an image path |
| `language` | `en` or `zh` |

Missing keys fall back to defaults, so hand-editing is safe.

Injected into the emulator at launch: `VICTORY_CACHE_DIR`, `VICTORY_HOME`, `VICTORY_LOG`.

---

## 8. Build from source

Rust + the Tauri 2 CLI are all that is needed; the frontend is plain HTML/CSS/JS with no bundler.

```powershell
cargo install tauri-cli --version "^2"
cd src-tauri
cargo build --release          # or: tauri build
```

Artifacts land in the directory pinned by `src-tauri/.cargo/config.toml`
(`build.target-dir`) — a path without spaces, because MinGW's `windres` chokes on spaces.

GNU toolchain notes:

1. `crate-type` must not include `cdylib`, otherwise MinGW's `ld` fails with
   `export ordinal too large`.
2. `.rsrc merge failure: multiple non-default manifests` at link time is harmless.
3. Without MSVC only the NSIS installer is produced.

---

## 9. Distributing

```
that-game-6-launcher.exe                   portable build
That Game 6 Launcher_1.0.0_x64-setup.exe   NSIS installer, per-user
SHA256SUMS.txt                             hashes for both
```

- Sign the binaries if you ship them widely — unsigned executables trip SmartScreen.
- `WebView2` is fetched on demand (`downloadBootstrapper`); switch to `offlineInstaller` for
  offline distribution at the cost of ~120 MB.
- **Never bundle** the game files, the emulator binary, or DLSS/FSR DLLs. The launcher is a
  downloader/settings UI; it redistributes none of that.

---

## 10. Licence

MIT for this launcher (see `LICENSE`). The compatibility layer it launches is a separate,
GPL-3.0-or-later project and is not included here; if you modify and redistribute that emulator,
its licence applies to it.

No game code, assets, DLLs or saves are part of this repository.
