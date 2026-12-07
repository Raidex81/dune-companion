# Security review log

Kept by the weekly security upkeep. Each CodeQL finding (or deeper-review item) is listed once with the decision, so later weeks do not redo the same work. Findings are identified by rule + file (line numbers move).

| Date | Finding | Decision |
|---|---|---|
| 2026-12-07 | js/overly-large-range services/dune.js (effectOf, [+-−]) | Real bug (not exploitable): the class was a range from + to − matching almost any character. Fixed to [+\-−] in 1.0.4. |
| 2026-12-07 | js/identity-replacement services/dune.js (pretty) | Real but harmless: redundant .replace(/^SMG$/, "SMG") removed in 1.0.4. |
| 2026-12-07 | js/incomplete-multi-character-sanitization services/dune.js (plain, obtainOf) | False alarm: wiki text is reduced to plain text that the page only ever shows through text nodes (dom.js h()); the only innerHTML in src/ is a constant SVG. CSP blocks inline scripts anyway. |
| 2026-12-07 | js/xss-through-dom src/app/dom.js (append) | False alarm: that line appends existing DOM nodes; every string becomes a text node (createTextNode), nothing is parsed as HTML. |
