# That Game 6 Launcher v1.0.1

Fixes the title-bar buttons (minimize / maximize / close) — they were inert because the Tauri
capability file only granted read-only window permissions. The window can now also be maximized by
double-clicking the drag strip.

Upgrade from 1.0.0 is recommended: the 1.0.0 window buttons did nothing.

---
## v1.0.0 highlights

A Windows launcher and setup wizard for That Game 6 (Xbox Series build) running through the
VIctory-NVIDIA compatibility layer. miHoYo-launcher-style layout, neon-sunset skin,
frameless window.

## Highlights

- **English by default, 中文 switchable** from the title bar; product names stay English in both.
- **Zero hard-coded paths** — the game folder, emulator source and every launch option live in
  `%APPDATA%\ThatGame6Launcher\config.json`; the installer starts empty and asks on first run.
- **Built for people who only own the game files**: install the emulator (SHA-256 verified),
  fetch DLSS / FSR 3 / MFG runtimes, pre-build shaders — all as buttons.
- **Update checker** against the author's GitHub releases, comparing the published hash with the
  local `victory.exe`; installing keeps the previous build as `victory.exe.bak-<tag>`.
- **Cache rebuild prompt** — remembers which emulator build the cache belongs to and offers a
  one-click `shaders` rebuild after an update.
- **Switchable cover** — gradient by default (no third-party artwork ships), the game's own splash
  read locally, or any custom picture.
- **No game files, emulator binaries, DLLs or saves are redistributed.**

## Install

1. Run `That Game 6 Launcher_1.0.0_x64-setup.exe` (per-user, no admin) or the portable exe.
2. Windows 10/11 x64; the installer fetches WebView2 when it is missing.
3. Open `Settings`, set the game folder, press `Detect`, then `Download latest` for the emulator,
   then `Play`. The full walkthrough is in `README.md`.

## Notes

- The default cover is a gradient; splash artwork is only read from your own installation.
- The launcher reports updates but never installs them without a click — some upstream builds
  regress performance, so read the release notes first.

## Checksums

See `SHA256SUMS.txt` among the release assets.
