// Dune Companion — starts the page: your saved choices first, then the
// companion itself, the update banner and the credits.

import { h, icon, clear } from "./app/dom.js";
import { call, on, openExternal } from "./app/api.js";
import * as store from "./app/store.js";
import { localize } from "./app/i18n.js";
import view from "./companion.js";

const lang = () => store.pref("dune:lang", null) || (/^pt/i.test(navigator.language || "") ? "pt" : "en");

// a new version installs by itself when the Companion closes (on a Mac: a link to the download)
function updateBanner() {
    const bar = document.getElementById("update");
    const show = (...kids) => { clear(bar).append(...kids); bar.hidden = false; localize(bar, lang()).catch(() => {}); };
    on("dc-update-available", ({ version }) => show(icon("download"), h("span.grow", null, `Version ${version} of the Companion is out.`),
        h("button.btn.primary", { type: "button", onclick: () => openExternal("https://github.com/Raidex81/dune-companion/releases/latest") }, "Download"),
        h("button.btn.ghost", { type: "button", onclick: () => { bar.hidden = true; } }, "Later")));
    const ready = (v) => show(icon("check"), h("span.grow", null, v ? `Version ${v} is ready. It installs by itself when you close the Companion.` : "The update is ready. It installs by itself when you close the Companion."),
        h("button.btn.primary", { type: "button", onclick: () => call("dc-update-install") }, "Restart now"),
        h("button.btn.ghost", { type: "button", onclick: () => { bar.hidden = true; } }, "Close"));
    on("dc-update-ready", (p) => ready(p && p.version));
    call("dc-update-ready-get").then((v) => { if (v) ready(v); }).catch(() => {});
}

(async function start() {
    await store.load();
    updateBanner();
    const root = document.getElementById("view");
    root.classList.add("dn-app");
    await view.render(root);
    const v = await call("dc-version").catch(() => "");
    const foot = document.getElementById("foot");
    foot.append(h("span", null, "An unofficial companion for Dune: Awakening, made from the Dune: Awakening Community Wiki (CC BY-NC-SA 4.0). Not made or endorsed by Funcom."),
        h("button.linkish", { type: "button", onclick: () => openExternal("https://github.com/Raidex81/dune-companion") }, `Dune Companion ${v}`));
    localize(foot, lang()).catch(() => {});
})();
