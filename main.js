// Dune Companion — an unofficial companion for Dune: Awakening. Builds on an
// equipment screen like the game's, weapons and armour ranked with every Mk
// level and the best augments, where each piece drops, dungeons and their
// bosses (with a guide to the fight on video), and the best skills for what
// you're doing. Everything comes from the Dune: Awakening Community Wiki
// (awakening.wiki, CC BY-NC-SA 4.0).
//
// It updates itself from its GitHub releases, like Riftgate (you choose when
// to install), and answers dune-companion:// links, so Riftgate can open it.
"use strict";
const { app, BrowserWindow, ipcMain, shell, Menu } = require("electron");
const http = require("http");
const { autoUpdater } = require("electron-updater");
const path = require("path");
const fs = require("fs");
const data = require("./engine/core/data");
const { mediaProxyGetJson } = require("./services/proxy");

const PROTOCOL = "dune-companion";
let win = null;

// One window: opening it again (or a dune-companion:// link) brings it to the front
if (!app.requestSingleInstanceLock()) { app.quit(); }
else app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
// Riftgate opens the Companion with dune-companion://open, and can tell it's installed
if (process.defaultApp) { if (process.argv.length >= 2) app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [path.resolve(process.argv[1])]); }
else app.setAsDefaultProtocolClient(PROTOCOL);

// ---- Who may ask: only the Companion's own page (main frame, served on 127.0.0.1) ----
let port = 0;
const PAGE = () => `http://127.0.0.1:${port}/`;
function fromPage(event) {
    const f = event && event.senderFrame;
    return !!(port && f && f.parent === null && typeof f.url === "string" && f.url.startsWith(PAGE()));
}
// every handler, the Companion's own and the shared engine's, refuses anything else
const ipc = {
    handle: (channel, fn) => ipcMain.handle(channel, (event, ...args) => {
        if (!fromPage(event)) throw new Error(`Not allowed: ${channel}`);
        return fn(event, ...args);
    })
};

// ---- Your settings and builds (prefs.json in the data folder) ----------------------
const PREFS = () => data.file("prefs.json");
function readPrefs() {
    const p = data.readJson(PREFS(), null);
    if (p) return p;
    // first start: bring over the builds and choices made in Riftgate's companion page
    const out = {};
    try {
        const r = JSON.parse(fs.readFileSync(path.join(app.getPath("appData"), "Riftgate", "r2-data.json"), "utf8"));
        for (const [k, v] of Object.entries((r && r.prefs) || {})) {
            const name = k.replace(/^pref:/, "");
            if (/^dune:/.test(name) && v && "value" in v) out[name] = v.value;
        }
        if (r && r.prefs && r.prefs["pref:language"]) out.language = r.prefs["pref:language"].value;
    } catch (e) { /* no Riftgate on this PC */ }
    data.writeJson(PREFS(), out);
    return out;
}
ipc.handle("dc-prefs-get", () => readPrefs());
ipc.handle("dc-prefs-set", (event, { key, value } = {}) => {
    if (typeof key !== "string" || !/^[\w:.-]{1,60}$/.test(key)) return false;
    const json = JSON.stringify(value === undefined ? null : value);
    if (json.length > 200000) return false;
    const p = readPrefs();
    if (value === null || value === undefined) delete p[key]; else p[key] = value;
    return data.writeJson(PREFS(), p);
});
ipc.handle("dc-open-external", (event, url) => {
    if (typeof url === "string" && /^https:\/\//i.test(url)) shell.openExternal(url);
    return true;
});
ipc.handle("dc-version", () => app.getVersion());

// ---- The companion: the wiki's data and the boss videos ----------------------------
require("./engine/dune").register(ipc, {
    // { duration: "medium" } keeps to 4-20 minute videos (guides, not hours-long streams); { order: "viewCount" } the most watched first
    youtubeSearch: async (q, { duration, order } = {}) => {
        const params = { part: "snippet", maxResults: "10", type: "video", videoEmbeddable: "true", q };
        if (duration) params.videoDuration = duration;
        if (order) params.order = order;
        const r = await mediaProxyGetJson("youtube", "/search", params).catch(() => null);
        if (!r || r.error || !Array.isArray(r.items)) return [];
        return r.items.map((i) => ({ id: i.id && i.id.videoId, title: (i.snippet && i.snippet.title) || "", description: (i.snippet && i.snippet.description) || "",
            channel: (i.snippet && i.snippet.channelTitle) || "", live: (i.snippet && i.snippet.liveBroadcastContent) || "none" })).filter((v) => v.id);
    }
});

// ---- Updates from GitHub releases ----
// Like Riftgate and Yliop: on Windows the update downloads in the background and installs itself,
// silently, when the Companion closes (or straight away with "Restart now"). A Mac build isn't
// signed, so macOS won't let it replace itself: there the banner links to the download.
const MANUAL = process.platform === "darwin";
autoUpdater.autoDownload = !MANUAL;
autoUpdater.autoInstallOnAppQuit = !MANUAL;
const tell = (channel, payload) => { if (win && !win.isDestroyed()) win.webContents.send(channel, payload); };
let updateReady = null;
autoUpdater.on("update-available", (info) => { if (MANUAL) tell("dc-update-available", { version: info.version, manual: true }); });
autoUpdater.on("download-progress", (p) => tell("dc-update-progress", Math.round(p.percent)));
autoUpdater.on("update-downloaded", (info) => { updateReady = info.version; tell("dc-update-ready", { version: info.version }); });
autoUpdater.on("error", (err) => { console.error("[updater]", err.message || err); });
ipc.handle("dc-update-ready-get", () => updateReady);
ipc.handle("dc-update-download", () => autoUpdater.downloadUpdate().then(() => true).catch(() => false));
ipc.handle("dc-update-install", () => { autoUpdater.quitAndInstall(true, true); return true; });
function checkForUpdates(attempt = 1) {
    if (!app.isPackaged) return;
    autoUpdater.checkForUpdates().catch(() => { if (attempt < 3) setTimeout(() => checkForUpdates(attempt + 1), 15000 * attempt); });
}

// ---- The page, from a small server on this PC only ------------------------------------------
// YouTube's player refuses pages opened from a file (error 153), so the Companion is served
// on 127.0.0.1, like Riftgate. Only the page's own files (index.html, src/, assets/) are served.
// the same policy as index.html, sent as a header too, which also keeps other sites from framing the page
const CSP = "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src https://www.youtube.com https://www.youtube-nocookie.com; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2" };
function startServer() {
    return new Promise((resolve) => {
        const server = http.createServer((req, res) => {
            // only the Companion's own address (no DNS rebinding from a web page), only reading
            if (req.headers.host !== `127.0.0.1:${server.address().port}` || (req.method !== "GET" && req.method !== "HEAD")) { res.writeHead(403); return res.end(); }
            let p = "/";
            try { p = decodeURIComponent(String(req.url || "/").split("?")[0]); } catch (e) { /* bad path */ }
            if (p === "/") p = "/index.html";
            if (!(p === "/index.html" || /^\/(src|assets)\/[\w\-./]+$/.test(p)) || p.includes("..")) { res.writeHead(404); return res.end(); }
            const file = path.join(__dirname, p);
            if (!file.startsWith(__dirname + path.sep)) { res.writeHead(403); return res.end(); }
            fs.readFile(file, (err, body) => {
                if (err) { res.writeHead(404); return res.end(); }
                res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin", "Referrer-Policy": "strict-origin-when-cross-origin",
                    "Content-Security-Policy": CSP });
                res.end(body);
            });
        });
        server.listen(0, "127.0.0.1", () => resolve(server.address().port));
    });
}

// ---- The window ---------------------------------------------------------------------------
function createWindow() {
    win = new BrowserWindow({
        width: 1440, height: 900, minWidth: 1000, minHeight: 640,
        backgroundColor: "#0d0a07", title: "Dune Companion", show: false, autoHideMenuBar: true,
        icon: path.join(__dirname, "build", process.platform === "win32" ? "icon.ico" : "icon.png"),
        webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    win.loadURL(PAGE());
    win.once("ready-to-show", () => win.show());
    // DC_SMOKE=1 (the release check on GitHub): open the page, and quit with 1 if it has an error
    if (process.env.DC_SMOKE) {
        const errors = [];
        win.webContents.on("console-message", (e, level, message) => { if (level >= 3 && !/Failed to load resource|net::ERR/.test(message)) errors.push(message); });
        win.webContents.on("render-process-gone", () => { errors.push("the page crashed"); });
        win.webContents.once("did-finish-load", () => setTimeout(async () => {
            const text = await win.webContents.executeJavaScript("document.querySelector('.dn-tabs') ? 'tabs' : document.body.innerText.slice(0, 200)").catch((e) => String(e));
            if (text !== "tabs") errors.push(`no companion on the page: ${text}`);
            console.log(errors.length ? `SMOKE FAILED\n${errors.join("\n")}` : "SMOKE OK: the Companion opened without an error");
            app.exit(errors.length ? 1 : 0);
        }, 8000));
    }
    // links open in the browser, never inside the Companion
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); return { action: "deny" }; });
    win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith(PAGE())) { e.preventDefault(); if (/^https:\/\//i.test(url)) shell.openExternal(url); } });
    win.on("closed", () => { win = null; });
}

// The page asks for nothing: no camera, microphone, location, notifications...; only the video player's full screen and protected playback
const ALLOWED_PERMISSIONS = new Set(["fullscreen", "mediaKeySystem"]);
app.on("web-contents-created", (e, contents) => {
    contents.on("will-attach-webview", (ev) => ev.preventDefault());   // no <webview> ever
});

app.whenReady().then(async () => {
    port = await startServer();
    const ses = require("electron").session.defaultSession;
    ses.setPermissionRequestHandler((wc, permission, callback) => callback(ALLOWED_PERMISSIONS.has(permission)));
    ses.setPermissionCheckHandler((wc, permission) => ALLOWED_PERMISSIONS.has(permission));
    if (process.platform === "win32") app.setAppUserModelId(app.isPackaged ? "com.raidex81.dunecompanion" : "com.raidex81.dunecompanion.dev");
    if (process.platform !== "darwin") Menu.setApplicationMenu(null);
    createWindow();
    setTimeout(checkForUpdates, 5000);
    setInterval(checkForUpdates, 6 * 3600e3);
    app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
