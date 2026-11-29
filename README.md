# That Game 6 Launcher (Tauri 2)

A launcher/setup wizard for the Xbox Series build of **That Game 6** (the title is never
abbreviated with its real branding anywhere in the app). Layout follows the miHoYo launcher:
**full-bleed cover + left information layer + bottom info card + bottom-right big button + right settings drawer**,
with a frameless custom title bar.

Nothing is hard-coded: paths, emulator source and every launch option live in the config file, so a
freshly installed copy is empty and asks on first run. Built and verified locally (release exe + NSIS, see `dist\`).

**Interface language: English by default, 中文 available.** The brand names — *That Game 6* and *GTA6* —
stay in English in both languages.

## Interface

```
┌─ 6 ───────────────────────────────────────────────── EN – ▢ ✕ ─────────┐
│                                                                         │
│   VICTORY · XBOX SERIES COMPATIBILITY LAYER                             │
│   THAT GAME 6                              ┌──── cover (xbs_splash) ──┐ │
│   [Not running] [victory 1039c044…] [Cache ✓]                          │ │
│   [Update notes] [Settings]                │   (slow drift animation) │ │
│                                             │                          │ │
│   ┌ Status │ Update │ Log ┐                │                          │ │
│   │ Game files   Ready · 12 .rpf           │       ( ☰ ) [ PLAY ]     │ │
│   │ Emulator     In place                   │                          │ │
│   │ Cache        Matches version            │                          │ │
│   └ Process      Not running ┘              │                          │ │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Left rail**: `6` badge on top, settings gear at the bottom
- **Bottom-right**: big `PLAY` button (gold gradient) + `☰` menu (stop / rebuild cache / config folder / settings)
- **Bottom info card**: tabs `Status` (4 live rows), `Update` (GitHub check + install), `Log` (last 30 lines)
- **Right drawer**: everything configurable (cover, paths, emulator, launch, prepare)
- **Top bar**: language switch (`EN` ⇄ `中`), minimize, maximize, close

## Languages

| `language` | UI | Brand |
|---|---|---|
| `"en"` (default) | English | *That Game 6* / *GTA6* stay English |
| `"zh"` | 中文 | *That Game 6* / *GTA6* stay English |

The `EN`/`中` button in the title bar switches instantly and persists to the config. Rust-side
diagnostics come back as stable codes (`no_game_dir`, `game_exe_missing|<exe>`, …) and are rendered
through the dictionary, so nothing is baked into one language.

## Cover (switchable, gradient by default)

| Mode | `cover_image` | Behaviour |
|---|---|---|
| **Automatic** (default) | `""` | Uses `xbs_splash.png` from the game folder (`xbs_splash.png/jpg`, `cover.png/jpg`, `splash.png` tried in order); falls back to the gradient |
| **Gradient** | `"none"` | Pure neon gradient, no picture at all |
| **Custom picture** | absolute path | png/jpg/jpeg/webp/bmp/gif, max 32 MB |

- `Choose…` opens the native Windows file dialog (PowerShell `OpenFileDialog`, no extra crate)
- `Use game folder image` switches back to Automatic
- The picture is read by the backend as a `data:` URL (`cover_data_url`) and cached by "mtime + size",
  so the 2.4 MB file is not re-read every 3 seconds
- Missing/corrupt pictures fall back to the gradient with a note instead of a blank window

> Distributing with the default gradient means the installer ships **no game assets at all**.

## Installing from game files only

A recipient who owns the dump (`GTA6.Xbox.v1.0.2.1` + `game_scarlett_master.exe`) is missing three things:
the emulator `victory.exe`, the shader cache, and DLSS/FSR/MFG runtimes. All are buttons:

```
1) pick the game folder → Detect confirms game_scarlett_master.exe and .rpf files
2) install emulator     → Download latest (config runner_url) or Copy & verify (SHA-256)
3) fetch runtimes       → Download DLSS / FSR 3 / MFG
4) optional             → Rebuild shaders / Full preload
5) Play                 → writes victory-settings.txt, injects env vars, launches
```

## Update check / one-click upgrade

`Update` tab:

- **Check for updates** — calls `release_api` (GitHub Releases `latest`), reads tag, publish date,
  asset size and **the author's published SHA-256**, compares with the local `victory.exe`
- **Download & install** — downloads the asset, **requires the SHA-256 to equal GitHub's digest**,
  backs the old exe up as `victory.exe.bak-<tag>`, then replaces it; a mismatch is discarded

Only `curl.exe` + `serde_json` are used, no extra networking crates.

> Upstream v2026.11.29.01 has a confirmed memory regression (issue #2385); the author recommends
> staying on v2026.11.28.03 until the fix lands. The launcher therefore never upgrades by itself.

## Cache rebuild prompt after an update

Caches are tied to the exe build, tracked with `built_sha`:

| When | What happens |
|---|---|
| `built_sha` ≠ current SHA | Banner: **Cache rebuild needed**, with *Rebuild now* / *Later* |
| *Rebuild now* | Runs `victory.exe shaders`, output streamed into the drawer's Prepare box |
| `shaders` / `preload` succeed | Current SHA is written to `built_sha`; banner disappears, chip shows `Cache ✓` |
| No cache yet | Same prompt, so a fresh install never starts with a stutter festival |

`Save config` never overwrites `built_sha` (the backend preserves it).

## Config file (single source of truth)

`%APPDATA%\ThatGame6Launcher\config.json` (older `GTA6Launcher` configs are migrated automatically):

```json
{
  "game_dir": "F:\\GTA6\\GTA6.Xbox.v1.0.2.1",
  "cache_dir": "F:\\GTA6\\VIctory\\cache",
  "home_dir": "F:\\GTA6\\VIctory\\victory-home",
  "log_level": "warn",
  "console": "series-s",
  "fg_type": "dlss",
  "framegen": 3,
  "mfg": true,
  "menu_res": "1080to1440",
  "runner_url": "https://github.com/trustno1-coder/VIctory-NVIDIA/releases/latest/download/victory.exe",
  "runner_sha256": "",
  "release_api": "https://api.github.com/repos/trustno1-coder/VIctory-NVIDIA/releases/latest",
  "built_sha": "1039c044...",
  "cover_image": "",
  "language": "en"
}
```

- Every widget maps to a key here; **no absolute path is baked into the binary**; missing keys fall back
  to defaults (`#[serde(default)]`)
- `cache_dir` / `home_dir` can be derived from the game folder (`<parent>\ThatGame6Launcher\{cache,data}`)
- Keyboard mapping (`VICTORY_MNK`) is deliberately never written: gamepad first

Injected at launch: `VICTORY_CACHE_DIR`, `VICTORY_HOME`, `VICTORY_LOG`.

## Commands (Rust side)

| Command | Purpose |
|---|---|
| `state` | config + status + running + `needs_rebuild` |
| `save_config` | writes `config.json` (preserves `built_sha`) |
| `probe_game` / `derive_dirs` | validate the game folder / derive cache+data folders |
| `install_runner` | `download` (curl + SHA-256) or `copy` |
| `check_update` / `install_update` | latest release / verify + install with backup |
| `cover_data_url` / `pick_cover` | cover as `data:` URL / native file dialog |
| `prepare` | `get-dlss` `get-fsr` `get-mfg` `shaders` `preload`; records `built_sha` |
| `launch` / `stop` | start / taskkill |
| `open_path` / `tail_log` | open a folder / read the log tail |

## Build

```powershell
cd F:\GTA6\Launcher
.\build.ps1            # release + NSIS
.\build.ps1 -ExeOnly
.\build.ps1 -Dev
```

Artifacts:

```
F:\tauri-target\gta6-launcher\release\that-game-6-launcher.exe
F:\tauri-target\gta6-launcher\release\bundle\nsis\That Game 6 Launcher_1.0.0_x64-setup.exe
```

> The output directory is pinned by `src-tauri\.cargo\config.toml` to `F:/tauri-target/...`:
> MinGW's `windres` cannot handle paths with spaces.

## GNU toolchain notes

1. **`crate-type` must not include `cdylib`** — MinGW `ld` fails with `export ordinal too large: 89459`. Ours is `["rlib"]`.
2. `.rsrc merge failure: multiple non-default manifests` at link time is harmless.
3. No MSVC here, so only **NSIS** is produced.

## Distribution

```
that-game-6-launcher.exe                      ← portable (3.4 MB; WebView2 required)
That Game 6 Launcher_1.0.0_x64-setup.exe      ← NSIS installer (1.26 MB, per-user, no admin)
SHA256SUMS.txt
```

1. **Signing** — unsigned exes trip SmartScreen. Azure Trusted Signing or an OV/EV certificate; set the
   thumbprint under `bundle.windows` and Tauri signs automatically.
2. **WebView2** — currently `downloadBootstrapper` (~2 MB online); use `offlineInstaller` (~120 MB) for
   offline installs.
3. **Auto-update** — the launcher already has its own checker; for silent updates add
   `tauri-plugin-updater` + `latest.json`.

### Never bundle

- The game itself (`.rpf`, `game_scarlett_master.exe`), `victory.exe`, DLSS/FSR DLLs.
- Game artwork — the default cover is a gradient, so nothing copyrighted ships.
- Saves, logs or caches.

## Local verification

- Build: `tauri build` ≈ 1 min, NSIS bundle OK (exe 3.39 MB / installer 1.26 MB)
- Branding: window title, product name, exe name, AppData folder and all UI text say *That Game 6*;
  the wordmark is `THAT GAME 6` with the `6` in the pink→orange gradient
- Languages: English screenshot and 中文 screenshot both captured; brand stays English in both
- Cover: Automatic loads `xbs_splash.png` from the game folder (verified); `none` falls back to gradient (verified)
- Update check: returns `v2026.11.29.01`, asset 15.05 MB, latest SHA `0d3dae51…`, local `1039c044…`
- Cache prompt: appears when `built_sha` is empty, disappears within 3 s once it matches
- Fixed seven issues: MinGW `cdylib` export overflow, BOM in `config.json`, update buttons squeezed by flex,
  `save_config` overwriting `built_sha`, `GTAVI` reading as one word, CSP blocking `data:` covers,
  and PowerShell-mangled UTF-8 when patching files
