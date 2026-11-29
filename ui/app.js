const invoke = window.__TAURI__.core.invoke;
const $ = (id) => document.getElementById(id);

/* Brand is never translated: the product name stays English in every language. */
const BRAND = "That Game 6";

const I18N = {
  en: {
    kicker: "VICTORY · XBOX SERIES COMPATIBILITY LAYER",
    "btn.notes": "Update notes",
    "btn.settings": "Settings",
    "tab.status": "Status",
    "tab.update": "Update",
    "tab.log": "Log",
    "row.game": "Game files",
    "row.emulator": "Emulator",
    "row.cache": "Cache",
    "row.process": "Process",
    "update.notChecked": "Not checked yet.",
    "update.check": "Check for updates",
    "update.install": "Download & install",
    "update.notesSummary": "Release notes (first 600 chars)",
    "update.checking": "Asking GitHub Releases…",
    "update.downloading": "Downloading and verifying… (tens of MB)",
    "update.failed": "Check failed: ",
    "update.installFailed": "Install failed: ",
    "update.nextStep": "Next: rebuild the shader cache.",
    "log.none": "(no log yet)",
    "log.refresh": "Refresh",
    "play.play": "Play",
    "play.inGame": "In game",
    "menu.stop": "Stop process",
    "menu.rebuild": "Rebuild cache",
    "menu.openConfig": "Open config folder",
    "menu.settings": "Settings…",
    "banner.title": "Cache rebuild needed",
    "banner.text.sha": "This victory.exe ({sha}…) has no matching cache yet; rebuild so the first visit is not a slideshow.",
    "banner.text.none": "No shader/pipeline cache yet.",
    "banner.rebuild": "Rebuild now",
    "banner.later": "Later",
    "drawer.title": "Settings",
    "sec.cover": "Cover",
    "cover.source": "Source",
    "cover.auto": "Automatic (xbs_splash.png in the game folder)",
    "cover.gradient": "Gradient (default)",
    "cover.file": "Custom picture…",
    "cover.path": "Image path",
    "cover.choose": "Choose…",
    "cover.useGame": "Use game folder image",
    "cover.current": "Current cover: ",
    "cover.gradientShort": "gradient (no picture found)",
    "cover.fail": "Cover could not be shown, back to gradient",
    "sec.paths": "Paths",
    "paths.game": "Game folder (contains game_scarlett_master.exe and .rpf)",
    "paths.gamePh": "e.g. D:\\Games\\ThatGame6.Xbox.v1.0.2.1",
    "paths.cache": "Cache folder (VICTORY_CACHE_DIR)",
    "paths.home": "Data folder (VICTORY_HOME)",
    "paths.emptyPh": "empty = derived",
    "paths.detect": "Detect",
    "paths.open": "Open",
    "paths.derive": "Derive from game folder",
    "sec.emulator": "Emulator",
    "emu.copyLabel": "Copy victory.exe from disk",
    "emu.srcPh": "Full path to victory.exe",
    "emu.copyBtn": "Copy & verify",
    "emu.dlBtn": "Download latest",
    "emu.adv": "Advanced: download URL, release API, expected hash",
    "emu.url": "Download URL (runner_url)",
    "emu.api": "Release API (release_api)",
    "emu.sha": "Expected SHA-256 (empty = no check)",
    "sec.launch": "Launch",
    "launch.console": "Console",
    "launch.s": "Series S (faster)",
    "launch.x": "Series X (higher quality)",
    "launch.res": "Picture size",
    "res.1080": "1080p render → 1440p output",
    "res.1440": "1440p",
    "res.4k": "4K",
    "res.720": "720p",
    "launch.fg": "Frame generation",
    "fg.dlss": "DLSS frame generation",
    "fg.fsr": "FSR 3 frame generation (max 2×)",
    "launch.mult": "Multiplier",
    "launch.log": "Log level",
    "log.warn": "warn (less CPU)",
    "log.info": "info (diagnostics)",
    "launch.mfg": "Load (DLSS frame gen on RTX 20/30)",
    "sec.prepare": "Prepare",
    "prep.dlss": "Download DLSS",
    "prep.fsr": "Download FSR 3",
    "prep.mfg": "Download MFG",
    "prep.shaders": "Rebuild shaders",
    "prep.preload": "Full preload",
    "prep.none": "(not run yet)",
    "prep.running": "Running {k} … (may take minutes)",
    "foot.save": "Save config",
    "status.notRunning": "Not running",
    "status.running": "Running · PID {pids}",
    "chip.noRunner": "victory not installed",
    "chip.cacheOk": "Cache ✓",
    "chip.cacheStale": "Cache stale",
    "game.ready": "Ready · {n} .rpf",
    "game.no": "Game not found",
    "emu.inPlace": "In place",
    "emu.missing": "Missing",
    "cache.match": "Matches version",
    "cache.stale": "Needs rebuild",
    "cache.forCurrent": "current version ✓",
    "cache.forOld": "old build",
    "cache.unknown": "unknown",
    "proc.none": "Not running",
    "key.config": "config file",
    "key.sha": "SHA-256",
    "key.cacheFor": "cache built for",
    "detail.present": "present",
    "detail.absent": "missing",
    "update.latest": "Latest",
    "update.published": "Published",
    "update.asset": "Asset",
    "update.shaLatest": "Latest SHA",
    "update.shaLocal": "Local SHA",
    "update.verdict": "Verdict",
    "update.verdictNew": "update available",
    "update.verdictSame": "already up to date",
    "update.page": "Release page",
    "update.none": "(not provided)",
    "update.notInstalled": "(not installed)",
    "hint.noGame": "Set the game folder first",
    "hint.detected": "Detected: {n} .rpf files",
    "hint.notGame": "game_scarlett_master.exe is not in that folder",
    "hint.detectFail": "Detect failed: ",
    "hint.saved": "Configuration saved",
    "hint.saveFail": "Save failed: ",
    "hint.derived": "Cache and data folders derived from the game folder",
    "hint.deriveFail": "Derive failed: ",
    "hint.launching": "Starting…",
    "hint.launched": "Started (the window takes a while to appear)",
    "hint.launchFail": "Launch failed: ",
    "hint.stopped": "Stopped",
    "hint.stopFail": "Stop failed: ",
    "hint.copying": "Copying…",
    "hint.downloading": "Downloading…",
    "hint.runnerReady": "victory.exe in place, SHA-256 {sha}…",
    "hint.runnerFail": "Failed: ",
    "hint.pickFail": "Picker failed: ",
    "hint.rebuilt": "Cache rebuilt for the current build",
    "hint.rebuildFail": "Rebuild failed: ",
    "hint.chooseCancelled": "",
    "problems.no_game_dir": "No game folder chosen yet",
    "problems.game_exe_missing": "{0} is not in the game folder",
    "problems.runner_missing": "victory.exe (the emulator) is not in the game folder",
    "problems.runner_sha_mismatch": "victory.exe SHA-256 does not match the expected one",
    "problems.dirs_empty": "Cache or data folder is empty",
    windowTitle: "Minimize",
  },
  zh: {
    kicker: "VICTORY · XBOX SERIES COMPATIBILITY LAYER",
    "btn.notes": "更新说明",
    "btn.settings": "设置",
    "tab.status": "状态",
    "tab.update": "更新",
    "tab.log": "日志",
    "row.game": "游戏文件",
    "row.emulator": "模拟器",
    "row.cache": "缓存",
    "row.process": "进程",
    "update.notChecked": "还没检查过。",
    "update.check": "检查作者更新",
    "update.install": "下载并安装",
    "update.notesSummary": "发布说明（前 600 字）",
    "update.checking": "正在查询 GitHub Releases…",
    "update.downloading": "正在下载并校验…（几十 MB）",
    "update.failed": "检查失败：",
    "update.installFailed": "安装失败：",
    "update.nextStep": "下一步：重建着色器缓存。",
    "log.none": "（还没有日志）",
    "log.refresh": "刷新",
    "play.play": "开始游戏",
    "play.inGame": "游戏中",
    "menu.stop": "结束进程",
    "menu.rebuild": "重建缓存",
    "menu.openConfig": "打开配置目录",
    "menu.settings": "设置…",
    "banner.title": "缓存需要重建",
    "banner.text.sha": "当前 victory.exe（{sha}…）还没有对应的缓存，重建后第一次进游戏才不卡。",
    "banner.text.none": "还没有可用的着色器/管线缓存。",
    "banner.rebuild": "立即重建",
    "banner.later": "稍后",
    "drawer.title": "设置",
    "sec.cover": "封面",
    "cover.source": "来源",
    "cover.auto": "自动（游戏目录里的 xbs_splash.png）",
    "cover.gradient": "渐变（默认）",
    "cover.file": "自选图片…",
    "cover.path": "图片路径",
    "cover.choose": "选择…",
    "cover.useGame": "用游戏目录的图",
    "cover.current": "当前封面：",
    "cover.gradientShort": "渐变（未找到图片）",
    "cover.fail": "封面图片无法显示，已退回渐变",
    "sec.paths": "路径",
    "paths.game": "游戏目录（含 game_scarlett_master.exe 与 .rpf）",
    "paths.gamePh": "例如 D:\\Games\\ThatGame6.Xbox.v1.0.2.1",
    "paths.cache": "缓存目录（VICTORY_CACHE_DIR）",
    "paths.home": "数据目录（VICTORY_HOME）",
    "paths.emptyPh": "留空则自动推导",
    "paths.detect": "探测",
    "paths.open": "打开",
    "paths.derive": "按游戏目录推导",
    "sec.emulator": "模拟器",
    "emu.copyLabel": "从本地复制 victory.exe",
    "emu.srcPh": "victory.exe 的完整路径",
    "emu.copyBtn": "复制并校验",
    "emu.dlBtn": "下载最新版",
    "emu.adv": "高级：下载地址、版本接口与期望哈希",
    "emu.url": "下载地址（runner_url）",
    "emu.api": "版本接口（release_api）",
    "emu.sha": "期望 SHA-256（留空表示不校验）",
    "sec.launch": "启动设置",
    "launch.console": "控制台档位",
    "launch.s": "Series S（更快）",
    "launch.x": "Series X（画质更高）",
    "launch.res": "画面尺寸",
    "res.1080": "1080p 渲染 → 1440p 输出",
    "res.1440": "1440p",
    "res.4k": "4K",
    "res.720": "720p",
    "launch.fg": "帧生成类型",
    "fg.dlss": "DLSS 帧生成",
    "fg.fsr": "FSR 3 帧生成（最多 2×）",
    "launch.mult": "倍数",
    "launch.log": "日志级别",
    "log.warn": "warn（省 CPU）",
    "log.info": "info（诊断）",
    "launch.mfg": "加载（RTX 20/30 上开 DLSS 帧生成）",
    "sec.prepare": "准备",
    "prep.dlss": "下载 DLSS",
    "prep.fsr": "下载 FSR 3",
    "prep.mfg": "下载 MFG",
    "prep.shaders": "重建着色器",
    "prep.preload": "完整预载",
    "prep.none": "（尚未执行）",
    "prep.running": "执行 {k} …（可能需要几分钟）",
    "foot.save": "保存配置",
    "status.notRunning": "未运行",
    "status.running": "运行中 · PID {pids}",
    "chip.noRunner": "victory 未安装",
    "chip.cacheOk": "缓存 ✓",
    "chip.cacheStale": "缓存需重建",
    "game.ready": "就绪 · {n} 个 .rpf",
    "game.no": "未找到游戏",
    "emu.inPlace": "已就位",
    "emu.missing": "缺失",
    "cache.match": "与当前版本匹配",
    "cache.stale": "需重建",
    "cache.forCurrent": "当前版本 ✓",
    "cache.forOld": "旧版",
    "cache.unknown": "未知",
    "proc.none": "未运行",
    "key.config": "配置文件",
    "key.sha": "SHA-256",
    "key.cacheFor": "缓存对应版本",
    "detail.present": "存在",
    "detail.absent": "缺失",
    "update.latest": "最新发布",
    "update.published": "发布时间",
    "update.asset": "资产",
    "update.shaLatest": "最新 SHA",
    "update.shaLocal": "本地 SHA",
    "update.verdict": "结论",
    "update.verdictNew": "有更新，可以下载",
    "update.verdictSame": "已是最新",
    "update.page": "发布页",
    "update.none": "（发布未提供）",
    "update.notInstalled": "（未安装）",
    "hint.noGame": "先填游戏目录",
    "hint.detected": "探测成功：{n} 个 .rpf",
    "hint.notGame": "该目录没有 game_scarlett_master.exe",
    "hint.detectFail": "探测失败：",
    "hint.saved": "配置已保存",
    "hint.saveFail": "保存失败：",
    "hint.derived": "已按游戏目录推导缓存与数据目录",
    "hint.deriveFail": "推导失败：",
    "hint.launching": "启动中…",
    "hint.launched": "已启动（窗口出现前需要几十秒载入）",
    "hint.launchFail": "启动失败：",
    "hint.stopped": "已结束",
    "hint.stopFail": "结束失败：",
    "hint.copying": "复制中…",
    "hint.downloading": "下载中…",
    "hint.runnerReady": "victory.exe 就位，SHA-256 {sha}…",
    "hint.runnerFail": "失败：",
    "hint.pickFail": "选择失败：",
    "hint.rebuilt": "缓存已按当前版本重建",
    "hint.rebuildFail": "重建失败：",
    "hint.chooseCancelled": "",
    "problems.no_game_dir": "还没有选择游戏目录",
    "problems.game_exe_missing": "游戏目录里没有 {0}",
    "problems.runner_missing": "游戏目录里没有 victory.exe（模拟器本体）",
    "problems.runner_sha_mismatch": "victory.exe 的 SHA-256 与配置中的期望值不一致",
    "problems.dirs_empty": "缓存目录或数据目录为空",
  },
};

let LANG = "en";
let last = null;

function t(key, vars) {
  const dict = I18N[LANG] || I18N.en;
  let s = dict[key];
  if (s === undefined) s = I18N.en[key] !== undefined ? I18N.en[key] : key;
  if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
}

function applyLang(lang, persist) {
  LANG = lang === "zh" ? "zh" : "en";
  document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
  $("btnLang").textContent = LANG === "en" ? "EN" : "中";
  $("btnLang").title = LANG === "en" ? "Switch to 中文" : "Switch to English";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });

  if (persist) {
    invoke("save_config", { config: formConfig() }).catch(() => {});
  }
  if (last) render(last);
  applyCoverLabels();
}

/* ---------------- window chrome ---------------- */

function appWindow() {
  try {
    return window.__TAURI__.window.getCurrentWindow();
  } catch (_) {
    return null;
  }
}
$("btnMin").addEventListener("click", () => appWindow()?.minimize());
$("btnMax").addEventListener("click", async () => {
  try {
    await appWindow()?.toggleMaximize();
  } catch (e) {
    console.error("maximize failed", e);
  }
});
$("btnClose").addEventListener("click", () => appWindow()?.close());
// Double-clicking the drag strip toggles maximize, like a normal title bar.
document.querySelector(".titlebar")?.addEventListener("dblclick", () => {
  try { appWindow()?.toggleMaximize(); } catch (e) {}
});

$("btnLang").addEventListener("click", () => applyLang(LANG === "en" ? "zh" : "en", true));

/* ---------------- drawer / menu / tabs ---------------- */

const drawer = $("drawer");
const scrim = $("drawerScrim");

function openDrawer() {
  drawer.classList.add("open");
  scrim.classList.remove("hidden");
}
function closeDrawer() {
  drawer.classList.remove("open");
  scrim.classList.add("hidden");
}
["btnSettings", "railSettings", "btnSettings2"].forEach((id) => {
  $(id).addEventListener("click", () => {
    $("menu").classList.add("hidden");
    openDrawer();
  });
});
$("drawerClose").addEventListener("click", closeDrawer);
scrim.addEventListener("click", closeDrawer);

$("btnMenu").addEventListener("click", (e) => {
  e.stopPropagation();
  $("menu").classList.toggle("hidden");
});
document.addEventListener("click", (e) => {
  if (!$("menu").contains(e.target) && e.target !== $("btnMenu")) {
    $("menu").classList.add("hidden");
  }
});

$("btnNotes").addEventListener("click", () => selectTab("update"));

function selectTab(name) {
  document.querySelectorAll(".tabs button").forEach((b) => {
    b.classList.toggle("on", b.dataset.tab === name);
  });
  document.querySelectorAll(".pane").forEach((p) => p.classList.add("hidden"));
  $("pane-" + name)?.classList.remove("hidden");
  if (name === "log") refreshLog();
}
document.querySelectorAll(".tabs button").forEach((b) => {
  b.addEventListener("click", () => selectTab(b.dataset.tab));
});

/* ---------------- config <-> form ---------------- */

function coverModeValue() {
  return $("coverMode").value;
}

function formConfig() {
  const mode = coverModeValue();
  return {
    game_dir: $("gameDir").value.trim(),
    cache_dir: $("cacheDir").value.trim(),
    home_dir: $("homeDir").value.trim(),
    log_level: $("logLevel").value,
    console: $("console").value,
    fg_type: $("fgType").value,
    framegen: parseInt($("framegen").value, 10),
    mfg: $("mfg").checked,
    menu_res: $("menuRes").value,
    runner_url: $("runnerUrl").value.trim(),
    runner_sha256: $("runnerSha").value.trim(),
    release_api: $("releaseApi").value.trim(),
    cover_image: mode === "gradient" ? "none" : mode === "file" ? $("coverPath").value.trim() : "",
    language: LANG,
  };
}

function syncCoverFields() {
  $("coverPathField").classList.toggle("hidden", coverModeValue() !== "file");
}

function fill(cfg) {
  $("gameDir").value = cfg.game_dir || "";
  $("cacheDir").value = cfg.cache_dir || "";
  $("homeDir").value = cfg.home_dir || "";
  $("logLevel").value = cfg.log_level || "warn";
  $("console").value = cfg.console || "series-s";
  $("fgType").value = cfg.fg_type || "dlss";
  $("framegen").value = String(cfg.framegen || 3);
  $("mfg").checked = !!cfg.mfg;
  $("menuRes").value = cfg.menu_res || "1080to1440";
  $("runnerUrl").value = cfg.runner_url || "";
  $("runnerSha").value = cfg.runner_sha256 || "";
  $("releaseApi").value = cfg.release_api || "";

  const cover = (cfg.cover_image || "").trim();
  const mode = !cover ? "auto" : /^(none|gradient)$/i.test(cover) ? "gradient" : "file";
  $("coverMode").value = mode;
  $("coverPath").value = mode === "file" ? cover : "";
  syncCoverFields();
}

/* ---------------- cover ---------------- */

let coverState = { version: null, url: false };

function applyCoverLabels() {
  if (!coverState.url) $("coverInfo").textContent = t("cover.current") + t("cover.gradientShort");
}

async function applyCover(force) {
  try {
    const c = await invoke("cover_data_url");
    coverState.url = !!c.url;
    $("coverInfo").textContent = c.url ? t("cover.current") + c.source : t("cover.current") + t("cover.gradientShort");
    if (!c.url) {
      document.body.classList.remove("has-cover");
      $("splash").removeAttribute("src");
      coverState.version = null;
      return;
    }
    if (!force && c.version === coverState.version) return;
    coverState.version = c.version;
    $("splash").src = c.url;
    document.body.classList.add("has-cover");
  } catch (e) {
    document.body.classList.remove("has-cover");
    coverState.url = false;
    $("coverInfo").textContent = t("cover.fail") + " " + e;
  }
}

$("coverMode").addEventListener("change", async () => {
  syncCoverFields();
  try {
    await invoke("save_config", { config: formConfig() });
    await applyCover(true);
  } catch (e) {
    $("coverInfo").textContent = String(e);
  }
});

$("pickCover").addEventListener("click", async () => {
  try {
    const path = await invoke("pick_cover");
    $("coverPath").value = path;
    $("coverMode").value = "file";
    syncCoverFields();
    await invoke("save_config", { config: formConfig() });
    await applyCover(true);
  } catch (e) {
    const msg = String(e);
    if (!/没有选择|no file/i.test(msg)) $("coverInfo").textContent = t("hint.pickFail") + msg;
  }
});

$("useGameCover").addEventListener("click", async () => {
  const dir = $("gameDir").value.trim();
  if (!dir) return ($("coverInfo").textContent = t("hint.noGame"));
  $("coverMode").value = "auto";
  syncCoverFields();
  try {
    await invoke("save_config", { config: formConfig() });
    await applyCover(true);
  } catch (e) {
    $("coverInfo").textContent = String(e);
  }
});

$("splash").addEventListener("error", () => {
  document.body.classList.remove("has-cover");
  coverState.url = false;
  $("coverInfo").textContent = t("cover.fail");
});

/* ---------------- render ---------------- */

function localizeProblems(list) {
  return (list || []).map((raw) => {
    const [code, arg] = String(raw).split("|");
    const key = "problems." + code;
    if (I18N.en[key] === undefined && I18N.zh[key] === undefined) {
      // Older builds returned plain sentences; show them as they are.
      return raw;
    }
    return arg ? t(key, { 0: arg }) : t(key);
  });
}

function renderBanner(st) {
  const b = $("banner");
  if (st.needs_rebuild && !b.dataset.dismissed) {
    b.classList.remove("hidden");
    $("bannerText").textContent = st.runner_sha
      ? t("banner.text.sha", { sha: st.runner_sha.slice(0, 10) })
      : t("banner.text.none");
  } else {
    b.classList.add("hidden");
  }
}

function render(st) {
  last = st;
  const running = st.running;

  $("status").textContent = running
    ? t("status.running", { pids: st.pids.join(", ") })
    : t("status.notRunning");
  $("status").classList.toggle("on", running);
  $("play").disabled = running;
  $("play").textContent = running ? t("play.inGame") : t("play.play");
  $("stop").disabled = !running;

  $("verChip").textContent = st.runner_sha
    ? `victory ${st.runner_sha.slice(0, 8)}…`
    : t("chip.noRunner");

  const cacheFresh = !!(st.config && st.config.built_sha && st.config.built_sha === st.runner_sha);
  $("cacheChip").textContent = cacheFresh ? t("chip.cacheOk") : t("chip.cacheStale");
  $("cacheChip").style.color = cacheFresh ? "#8ef7c8" : "#ffb27a";

  const probs = localizeProblems(st.problems);
  $("problems").innerHTML = probs.map((p) => `<div>${p}</div>`).join("");
  $("problems").style.display = probs.length ? "" : "none";

  $("gameInfo").textContent = st.game_ok ? t("game.ready", { n: st.rpf_count }) : t("game.no");
  $("runnerShort").textContent = st.runner_ok ? t("emu.inPlace") : t("emu.missing");
  $("cacheShort").textContent = cacheFresh ? t("cache.match") : t("cache.stale");
  $("procShort").textContent = running ? `PID ${st.pids.join(", ")}` : t("proc.none");

  $("gameDetail").textContent =
    `game_scarlett_master.exe: ${st.game_ok ? t("detail.present") : t("detail.absent")} · .rpf: ${st.rpf_count}`;

  const cacheLine = st.config && st.config.built_sha
    ? `${t("key.cacheFor")}: ${cacheFresh ? t("cache.forCurrent") : st.config.built_sha.slice(0, 10) + "… (" + t("cache.forOld") + ")"}`
    : `${t("key.cacheFor")}: ${t("cache.unknown")}`;

  $("runnerInfo").textContent =
    `victory.exe: ${st.runner_ok ? t("detail.present") : t("detail.absent")}` +
    (st.runner_sha
      ? `\n${t("key.sha")}: ${st.runner_sha}${st.runner_sha_ok ? "" : "  ← !="}`
      : "") +
    "\n" + cacheLine +
    `\n${t("key.config")}: ${st.config_file}`;
  $("settingsPath").textContent = st.settings_file;

  renderBanner(st);
}

async function refresh() {
  try {
    const st = await invoke("state");
    if (!last || !st.running) fill(st.config);
    render(st);
  } catch (e) {
    $("status").textContent = "backend: " + e;
  }
}

async function refreshLog() {
  try {
    const out = await invoke("tail_log", { n: 30 });
    $("log").textContent = `# ${out.file}\n` + out.lines.join("\n");
    $("log").scrollTop = $("log").scrollHeight;
  } catch (_) {
    $("log").textContent = t("log.none");
  }
}

/* ---------------- actions ---------------- */

async function runPrep(kind) {
  openDrawer();
  $("prepOut").textContent = t("prep.running", { k: kind });
  await invoke("save_config", { config: formConfig() });
  const out = await invoke("prepare", { kind });
  $("prepOut").textContent = out || "(no output)";
  await refresh();
}

$("rebuildNow").addEventListener("click", async () => {
  const btn = $("rebuildNow");
  btn.disabled = true;
  try {
    await runPrep("shaders");
    $("hint").textContent = t("hint.rebuilt");
  } catch (e) {
    $("prepOut").textContent = t("hint.rebuildFail") + e;
  } finally {
    btn.disabled = false;
  }
});

$("btnRebuild").addEventListener("click", () => {
  $("menu").classList.add("hidden");
  $("rebuildNow").click();
});

$("bannerLater").addEventListener("click", () => {
  $("banner").dataset.dismissed = "1";
  $("banner").classList.add("hidden");
});

$("save").addEventListener("click", async () => {
  try {
    const st = await invoke("save_config", { config: formConfig() });
    delete $("banner").dataset.dismissed;
    render(st);
    await applyCover(true);
    $("hint").textContent = t("hint.saved");
  } catch (e) {
    $("hint").textContent = t("hint.saveFail") + e;
  }
});

$("checkUpdate").addEventListener("click", async () => {
  const btn = $("checkUpdate");
  btn.disabled = true;
  $("updateInfo").textContent = t("update.checking");
  try {
    await invoke("save_config", { config: formConfig() });
    const u = await invoke("check_update");
    const sizeMb = (u.asset_size / 1024 / 1024).toFixed(2);
    $("updateInfo").textContent =
      `${t("update.latest")}: ${u.latest_tag}\n` +
      `${t("update.published")}: ${u.published}\n` +
      `${t("update.asset")}: ${u.asset_name} (${sizeMb} MB)\n` +
      `${t("update.shaLatest")}: ${u.latest_sha256 || t("update.none")}\n` +
      `${t("update.shaLocal")}: ${u.installed_sha256 || t("update.notInstalled")}\n` +
      `${t("update.verdict")}: ${u.update_available ? t("update.verdictNew") : t("update.verdictSame")}\n` +
      `${t("update.page")}: ${u.page}`;
    $("updateNotes").textContent = u.notes || "—";
    $("installUpdate").disabled = !u.update_available;
  } catch (e) {
    $("updateInfo").textContent = t("update.failed") + e;
    $("installUpdate").disabled = true;
  } finally {
    btn.disabled = false;
  }
});

$("installUpdate").addEventListener("click", async () => {
  const btn = $("installUpdate");
  btn.disabled = true;
  $("updateInfo").textContent = t("update.downloading");
  try {
    const msg = await invoke("install_update");
    $("updateInfo").textContent = msg + "\n\n" + t("update.nextStep");
    delete $("banner").dataset.dismissed;
    await refresh();
  } catch (e) {
    $("updateInfo").textContent = t("update.installFailed") + e;
  } finally {
    btn.disabled = false;
  }
});

document.querySelectorAll("[data-pick]").forEach((b) => {
  b.addEventListener("click", async () => {
    const dir = $("gameDir").value.trim();
    if (!dir) return ($("hint").textContent = t("hint.noGame"));
    try {
      const p = await invoke("probe_game", { dir });
      $("hint").textContent = p.ok ? t("hint.detected", { n: p.rpf }) : t("hint.notGame");
    } catch (e) {
      $("hint").textContent = t("hint.detectFail") + e;
    }
  });
});

$("derive").addEventListener("click", async () => {
  const dir = $("gameDir").value.trim();
  if (!dir) return ($("hint").textContent = t("hint.noGame"));
  try {
    const [cache, home] = await invoke("derive_dirs", { gameDir: dir });
    $("cacheDir").value = cache;
    $("homeDir").value = home;
    $("hint").textContent = t("hint.derived");
  } catch (e) {
    $("hint").textContent = t("hint.deriveFail") + e;
  }
});

document.querySelectorAll("[data-open]").forEach((b) => {
  b.addEventListener("click", async () => {
    try {
      await invoke("open_path", { which: b.dataset.open });
    } catch (e) {
      $("hint").textContent = String(e);
    }
  });
});
$("openConfig").addEventListener("click", async () => {
  $("menu").classList.add("hidden");
  try {
    await invoke("open_path", { which: "config" });
  } catch (e) {
    $("hint").textContent = String(e);
  }
});

async function installRunner(mode) {
  $("hint").textContent = mode === "download" ? t("hint.downloading") : t("hint.copying");
  try {
    await invoke("save_config", { config: formConfig() });
    const sha = await invoke("install_runner", { mode, source: $("runnerSrc").value.trim() });
    $("hint").textContent = t("hint.runnerReady", { sha: sha.slice(0, 16) });
    delete $("banner").dataset.dismissed;
    await refresh();
  } catch (e) {
    $("hint").textContent = t("hint.runnerFail") + e;
  }
}
$("dlRunner").addEventListener("click", () => installRunner("download"));
$("copyRunner").addEventListener("click", () => installRunner("copy"));

document.querySelectorAll("[data-prep]").forEach((b) => {
  b.addEventListener("click", async () => {
    const kind = b.dataset.prep;
    b.disabled = true;
    try {
      await runPrep(kind);
    } catch (e) {
      $("prepOut").textContent = t("hint.runnerFail") + e;
    } finally {
      b.disabled = false;
    }
  });
});

$("play").addEventListener("click", async () => {
  try {
    $("hint").textContent = t("hint.launching");
    await invoke("save_config", { config: formConfig() });
    await invoke("launch");
    $("hint").textContent = t("hint.launched");
    setTimeout(refresh, 1500);
  } catch (e) {
    $("hint").textContent = t("hint.launchFail") + e;
    openDrawer();
  }
});

$("stop").addEventListener("click", async () => {
  $("menu").classList.add("hidden");
  try {
    await invoke("stop");
    $("hint").textContent = t("hint.stopped");
    setTimeout(refresh, 800);
  } catch (e) {
    $("hint").textContent = t("hint.stopFail") + e;
  }
});

$("refreshLog").addEventListener("click", refreshLog);

(async function boot() {
  await refresh();
  const cfg = last ? last.config : null;
  applyLang((cfg && cfg.language) || "en", false);
  await applyCover(true);
  await refreshLog();
  setInterval(refresh, 3000);
})();
