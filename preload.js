// The only file with Electron access on the page's side: a short, fixed list
// of what the page may ask the Companion for.
"use strict";
const { contextBridge, ipcRenderer } = require("electron");

const INVOKE = new Set(["r2-dune-data", "r2-dune-craft", "r2-dune-video", "r2-dune-video-wrong",
    "dc-prefs-get", "dc-prefs-set", "dc-open-external", "dc-version", "dc-update-download", "dc-update-install", "dc-update-ready-get"]);
const LISTEN = new Set(["dc-update-available", "dc-update-progress", "dc-update-ready", "dc-update-error"]);

contextBridge.exposeInMainWorld("companion", {
    invoke: (ch, ...args) => (INVOKE.has(ch) ? ipcRenderer.invoke(ch, ...args) : Promise.reject(new Error(`Not allowed: ${ch}`))),
    on: (ch, fn) => { if (LISTEN.has(ch)) ipcRenderer.on(ch, (e, payload) => fn(payload)); }
});
