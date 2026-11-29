<#
    build.ps1 - 构建 That Game 6 Launcher（Tauri 2）

    用法:
      .\build.ps1               # release + NSIS 安装包
      .\build.ps1 -Dev          # 开发模式（tauri dev）
      .\build.ps1 -ExeOnly      # 只出 exe，不打安装包

    前置（本机已装）:
      Rust (GNU 目标)  F:\Program Files\Tauri\{rustup,cargo}
      MinGW-w64        F:\Tauri-MinGW\mingw64
      Tauri CLI 2.13   F:\Program Files\Tauri\npm-global\tauri.cmd
#>
param([switch]$Dev, [switch]$ExeOnly)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# --- 环境（免管理员绿色安装的路径；已装到别处时按需修改）---
if (-not $env:RUSTUP_HOME) { $env:RUSTUP_HOME = 'F:\Program Files\Tauri\rustup' }
if (-not $env:CARGO_HOME)  { $env:CARGO_HOME  = 'F:\Program Files\Tauri\cargo' }
if (-not $env:CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER) {
    $env:CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER = 'F:\Tauri-MinGW\mingw64\bin\gcc.exe'
}
foreach ($p in @(
    (Join-Path $env:CARGO_HOME 'bin'),
    'F:\Tauri-MinGW\mingw64\bin',
    'F:\Program Files\Tauri\npm-global'
)) {
    if ($p -and (Test-Path $p) -and (($env:Path -split ';') -notcontains $p)) {
        $env:Path = "$p;$env:Path"
    }
}

function Need($cmd, $hint) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { Write-Host $hint -ForegroundColor Yellow; exit 1 }
}
Need cargo '缺少 cargo：先安装 Rust 工具链并设置 CARGO_HOME。'
$tauri = (Get-Command tauri -ErrorAction SilentlyContinue).Source
if (-not $tauri) { Need tauri '缺少 tauri CLI：npm i -g @tauri-apps/cli@^2' }

Push-Location $root
try {
    if ($Dev) { & $tauri dev; return }
    if ($ExeOnly) { & $tauri build --no-bundle }
    else { & $tauri build }
}
finally { Pop-Location }

$target = 'F:/tauri-target/that-game-6-launcher/release'
Write-Host "`n产物:" -ForegroundColor Green
$exe = Join-Path $target 'that-game-6-launcher.exe'
if (Test-Path $exe) { "  exe      : $exe  ({0:N2} MB)" -f ((Get-Item $exe).Length / 1MB) }
Get-ChildItem (Join-Path $target 'bundle\nsis') -Filter *.exe -ErrorAction SilentlyContinue |
    ForEach-Object { "  安装包   : $($_.FullName)  ({0:N2} MB)" -f ($_.Length / 1MB) }
