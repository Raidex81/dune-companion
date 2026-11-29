// Dune Companion — your choices and builds, kept by the app in prefs.json
// (loaded once at start; each change is saved at once).
import { call } from "./api.js";

let prefs = {};
export async function load() { prefs = (await call("dc-prefs-get")) || {}; return prefs; }
export function pref(name, fallback) { return name in prefs ? prefs[name] : fallback; }
export async function setPref(name, value) {
    if (value === null || value === undefined) delete prefs[name]; else prefs[name] = value;
    return call("dc-prefs-set", { key: name, value: value === undefined ? null : value });
}
