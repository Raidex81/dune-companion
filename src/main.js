// Dune Companion — starts the page: your saved choices first, then the
// companion itself, the update banner and the credits.

import { h, icon, clear } from "./app/dom.js";
import { call, on, openExternal } from "./app/api.js";
import * as store from "./app/store.js";
import { localize } from "./app/i18n.js";
import view from "./companion.js";

const lang = () => store.pref("dune:lang", null) || (/^pt/i.test(navigator.language || "") ? "pt" : "en");

// a new version: you choose when it downloads and when it installs (the Companion restarts)
function updateBanner() {
    const bar = document.getElementById("update");
    const show = (...kids) => { clear(bar).append(...kids); bar.hidden = false; localize(bar, lang()).catch(() => {}); };
    on("dc-update-available", ({ version, manual }) => show(icon("download"), h("span.grow", null, `Version ${version} of the Companion is out.`),
        manual ? h("button.btn.primary", { type: "button", onclick: () => openExternal("https://github.com/Raidex81/dune-companion/releases/latest") }, "Download")
            : h("button.btn.primary", { type: "button", onclick: () => { show(h("span.grow", null, "Downloading the update… 0%")); call("dc-update-download"); } }, "Update"),
        h("button.btn.ghost", { type: "button", onclick: () => { bar.hidden = true; } }, "Later")));
    on("dc-update-progress", (n) => { const s = bar.querySelector(".grow"); if (s && !bar.hidden) s.textContent = `Downloading the update… ${n}%`; });
    on("dc-update-ready", () => show(icon("check"), h("span.grow", null, "The update is ready. The Companion restarts to install it."),
        h("button.btn.primary", { type: "button", onclick: () => call("dc-update-install") }, "Restart and update"),
        h("button.btn.ghost", { type: "button", onclick: () => { bar.hidden = true; } }, "Later")));
    on("dc-update-error", () => { if (!bar.hidden) show(icon("alert"), h("span.grow", null, "The update couldn't be downloaded. It will be offered again later.")); });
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
