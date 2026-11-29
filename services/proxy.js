// Boss videos are searched on YouTube through Riftgate's media proxy (a
// Supabase Edge Function that holds the YouTube key, so no key is in this
// app). The publishable key below is meant to be in client apps: it can only
// do what the server allows.
"use strict";
const https = require("https");

const SUPABASE_URL = "https://hblndwtdksnxlzlhiqir.supabase.co";
const SUPABASE_KEY = "sb_publishable_y8RbQHAV0rlHmkOLXz5iUw_5OdyUnpT";

function mediaProxyGetJson(vendor, proxyPath, query) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify({ vendor, path: proxyPath, query: query || {} });
        const req = https.request(new URL(`${SUPABASE_URL}/functions/v1/media-proxy`), {
            method: "POST",
            headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) },
            timeout: 20000
        }, (res) => {
            let text = "";
            res.on("data", (c) => { text += c; });
            res.on("end", () => { try { resolve(JSON.parse(text)); } catch (e) { reject(new Error("The video search didn't answer")); } });
        });
        req.on("timeout", () => req.destroy(new Error("The video search took too long")));
        req.on("error", reject);
        req.end(body);
    });
}

module.exports = { mediaProxyGetJson };
