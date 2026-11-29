# That Game 6 Launcher v1.0.0

A Tauri 2 launcher and setup wizard for the Xbox Series compatibility layer, with a
miHoYo-launcher-style layout and a GTA VI neon skin.

## Highlights

- **English by default, 中文 switchable** at runtime (`EN`/`中` in the title bar). Brand names
  (*That Game 6* / *GTA6*) stay English in both languages.
- **Nothing hard-coded** — game folder, emulator source and every launch option live in
  `%APPDATA%\ThatGame6Launcher\config.json`; the installer starts empty and asks on first run.
- **Built for people who only own the game files**: install the emulator (SHA-256 verified),
  fetch DLSS / FSR 3 / MFG, pre-build shaders — all as buttons.
- **Update checker** against the author's GitHub Releases, comparing the published SHA-256 with
  the local `victory.exe`; installing keeps the old build as `victory.exe.bak-<tag>`.
- **Cache rebuild prompt** — remembers which exe the shader cache was built for (`built_sha`)
  and offers a one-click `shaders` rebuild right after an update.
- **Switchable cover** — gradient by default (so the installer ships no game art), automatic
  `xbs_splash.png` from the game folder, or any custom picture.
- **Frameless window** with custom drag area and controls; GTA VI inspired typography and glow.

## Install

1. Run `That Game 6 Launcher_1.0.0_x64-setup.exe` (per-user, no admin) or use the portable exe.
2. Requires **Windows 10/11 x64** and WebView2 (the installer fetches it if missing).
3. Open the drawer, set the game folder, hit **Download latest** for the emulator, then **Play**.

## Notes

- No game files, DLLs, artwork or saves are included or redistributed.
- Default cover is a gradient — the game's own splash is only read locally from your install.
- Upstream v2026.11.29.01 currently has a memory regression (upstream issue #2385); the launcher
  reports updates but never installs them without your click.

## Checksums

See `SHA256SUMS.txt` in the release assets.
