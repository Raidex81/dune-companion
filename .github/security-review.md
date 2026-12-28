# Security review log

Kept by the weekly security upkeep. Each CodeQL finding (or deeper-review item) is listed once with the decision, so later weeks do not redo the same work. Findings are identified by rule + file (line numbers move).

| Date | Finding | Decision |
|---|---|---|
| 2026-12-07 | js/overly-large-range services/dune.js (effectOf, [+-−]) | Real bug (not exploitable): the class was a range from + to − matching almost any character. Fixed to [+\-−] in 1.0.4. |
| 2026-12-07 | js/identity-replacement services/dune.js (pretty) | Real but harmless: redundant .replace(/^SMG$/, "SMG") removed in 1.0.4. |
| 2026-12-07 | js/incomplete-multi-character-sanitization services/dune.js (plain, obtainOf) | False alarm: wiki text is reduced to plain text that the page only ever shows through text nodes (dom.js h()); the only innerHTML in src/ is a constant SVG. CSP blocks inline scripts anyway. |
| 2026-12-07 | js/xss-through-dom src/app/dom.js (append) | False alarm: that line appends existing DOM nodes; every string becomes a text node (createTextNode), nothing is parsed as HTML. |
| 2026-12-18 | CodeQL (week 51): same 4 findings as on 2026-12-07 (dom.js append, dune.js plain/obtainOf) | Already decided above (false alarms); nothing new. |
| 2026-12-18 | Deeper review (main.js, preload, CSP, fuses, links, local page server) | Improved in 1.0.7: every IPC handler (the Companion's and the shared engine's) answers only the Companion's own page in the main frame; the local page server answers only its own Host (no DNS rebinding) and only GET/HEAD, and sends the CSP as a header (adds frame-ancestors 'none', object-src/base-uri/form-action 'none') with nosniff and CORP; all permission requests denied except full screen and protected playback for the video player; &lt;webview&gt; never attached. Already fine: contextIsolation + sandbox, no nodeIntegration, preload allowlist, https-only external links, fuses (runAsNode off, asar integrity, only from asar), dune-companion:// links carry no data that is read. |
| 2026-12-21 | npm audit: semver < 7.8.6 (ReDoS in range parsing, GHSA-rfgr-cjwv-66j6), pulled in by electron-updater 6.8.11 (pins ~7.7.3) | Fixed: package.json "overrides" gives electron-updater semver ^7.8.6 (same API); npm audit of what ships: 0. Remove the override once electron-updater moves on by itself. |
| 2026-12-21 | CodeQL week 52: same 4 findings (dom.js append, dune.js plain/obtainOf) | Already decided (false alarms); nothing new. |
| 2026-12-28 | CodeQL week 53: same 4 findings (dom.js append, dune.js plain/obtainOf) | Already decided (false alarms); nothing new. |
| 2026-12-28 | Hardening: workflow permissions | codeql.yml, release.yml and security-upkeep.yml had their write permissions at the top level; now the top level is "contents: read" and only the jobs that need it get more (release: the check job stays read-only). |
