// Dune Companion — talking to the app (main.js) through the short list in preload.js.
const bridge = window.companion;

export const call = (channel, ...args) => bridge.invoke(channel, ...args);
export const on = (channel, fn) => bridge.on(channel, fn);
export const openExternal = (url) => call("dc-open-external", url);
// what i18n.js asks for: the language you chose (the system's until then)
export async function settings() { const p = await call("dc-prefs-get"); return { language: (p && p.language) || "auto" }; }
