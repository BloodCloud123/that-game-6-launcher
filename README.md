# That Game 6 Launcher

A launcher that starts That Game 6 (Xbox Series build) on Windows through the VIctory-NVIDIA
compatibility layer, and sets everything up for you the first time.

---

## Before you start

- Windows 10 or 11, 64-bit.
- A folder with your own copy of the game files: `game_scarlett_master.exe` plus the `.rpf` archives.
- About 4 GB of free disk space for caches.
- A controller. The launcher keeps keyboard mapping off.

---

## First run

Launch `That Game 6 Launcher_1.0.1_x64-setup.exe` and start the app, or run the portable
`that-game-6-launcher.exe`.

**1. Open the settings drawer**
Click `Settings` in the middle of the screen. The gear at the bottom of the left rail does the same.

**2. Choose your game folder**
Under *Paths*, paste the folder that contains `game_scarlett_master.exe`, then press `Detect`.
It should answer `game_scarlett_master.exe: present` with the number of `.rpf` files.

**3. Choose where the caches go**
Press `Derive from game folder`. Two folders are filled in next to your game folder:

```
ThatGame6Launcher\cache   shaders and pipelines, several GB
ThatGame6Launcher\data    saves, logs, emulator settings
```

Any other location works too. Keeping them off the Windows drive is the point.

**4. Install the emulator**
Under *Emulator*, press `Download latest`. It downloads `victory.exe` and places it next to
`game_scarlett_master.exe`. If you already have the file, use `Copy & verify` and give its path.

The line below should then read `victory.exe: present` with a SHA-256 value.

**5. Download the runtimes**
Press `Download DLSS`, `Download FSR 3` and `Download MFG` once each.

**6. Build the caches**
Press `Rebuild shaders` and wait a few minutes. This is what keeps the first launch from stuttering.
You can also press `Full preload` afterwards; it takes longer but prepares the GPU pipelines too.

**7. Play**
Press the big `Play` button at the bottom right. The game window appears after a short wait.

You only do steps 1 to 6 once. After that, `Play` is all you need.

---

## Playing

| To do this | Click |
| --- | --- |
| Start the game | `Play`, bottom right |
| Stop the game | `☰` then `Stop process` |
| Open settings | `Settings`, or the gear in the left rail |
| Close the launcher | `✕` in the top right corner |
| Maximize or restore | the square button, or double-click the top bar |

Inside the game, the emulator has its own panels:

| Key | Panel |
| --- | --- |
| `F1` | Emulator settings (resolution, frame generation, ray tracing) |
| `F3` | Frame rate and statistics |

Use a controller for the game itself. If nothing reacts, check that the controller was connected
before the game started.

---

## Changing the graphics

Open `Settings` and look at *Launch*:

| Setting | Meaning |
| --- | --- |
| Console | `Series S` runs faster, `Series X` looks better |
| Picture size | `1080p render to 1440p output` is the balanced default; `720p` is the fastest |
| Frame generation | `DLSS` or `FSR 3`, and how many extra frames to insert (2x to 6x) |
| Log level | Leave on `warn`; `info` only when something is wrong |
| MFG Unlocker | Leave on; it enables DLSS frame generation on older RTX cards |

Press `Save config`, then start the game again. Frame generation multiplies displayed frames, not
game logic: if the controls feel heavy, lower the multiplier.

---

## Language

The `EN` / `中` button in the top right corner switches between English and Chinese. The choice is
remembered.

---

## Cover picture

`Settings`, top section *Cover*:

- `Automatic` uses the splash image from your game folder.
- `Gradient` shows the neon background only.
- `Custom picture` lets you pick your own image with `Choose…`.

Changes apply immediately.

---

## When an update is available

Open the `Update` tab and press `Check for updates`. If a newer emulator exists, press
`Download & install`.

After a successful install the banner `Cache rebuild needed` appears: press `Rebuild now` and wait
for it to finish before playing. Installing keeps the previous version as
`victory.exe.bak-<tag>` next to the game, so you can copy it back if a new build misbehaves.

---

## When the game misbehaves

**It freezes or the screen goes black right after starting.**
Press `☰` then `Rebuild cache`, then start again. If it keeps happening, reboot, then try a lower
*Picture size* and the `Series S` console profile.

**The cache banner will not go away.**
Press `Rebuild now` and let it complete. The status tab shows `Cache: Matches version` when it is
done.

**It says `victory.exe` is missing.**
Go to `Settings`, set the game folder, then press `Download latest` under *Emulator*.

**Nothing happens when you press Play.**
Look at the `Log` tab for the last lines. Most problems are a wrong game folder or a missing
emulator file, and both are fixed in `Settings`.
